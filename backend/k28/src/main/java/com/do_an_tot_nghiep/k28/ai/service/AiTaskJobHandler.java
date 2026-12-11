package com.do_an_tot_nghiep.k28.ai.service;

import com.do_an_tot_nghiep.k28.ai.client.AiClient;
import com.do_an_tot_nghiep.k28.ai.client.AiRequest;
import com.do_an_tot_nghiep.k28.ai.client.AiResponse;
import com.do_an_tot_nghiep.k28.ai.dto.ConversationTurnResult;
import com.do_an_tot_nghiep.k28.ai.entity.YeuCauAi;
import com.do_an_tot_nghiep.k28.ai.entity.enums.LoaiYeuCauAi;
import com.do_an_tot_nghiep.k28.ai.repository.YeuCauAiRepository;
import com.do_an_tot_nghiep.k28.common.job.JobException;
import com.do_an_tot_nghiep.k28.common.job.JobException.Kieu;
import com.do_an_tot_nghiep.k28.common.job.JobHandler;
import com.do_an_tot_nghiep.k28.common.job.KetQuaTacVu;
import com.do_an_tot_nghiep.k28.common.job.entity.TacVuNen;
import com.do_an_tot_nghiep.k28.common.safety.ContentSafetyService;
import java.time.Clock;
import java.time.Duration;
import java.time.Instant;
import com.do_an_tot_nghiep.k28.ai.dto.SentenceFeedbackResult;
import com.do_an_tot_nghiep.k28.ai.dto.TacDong;
import com.do_an_tot_nghiep.k28.ai.dto.TuMucTieu;
import com.do_an_tot_nghiep.k28.ai.dto.TuSai;
import java.util.List;
import java.util.Map;
import tools.jackson.core.type.TypeReference;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;
import org.springframework.transaction.support.TransactionTemplate;
import tools.jackson.databind.json.JsonMapper;

@Component
@RequiredArgsConstructor
public class AiTaskJobHandler implements JobHandler {

    public static final String LOAI = "AI_TAC_VU";
    private static final TypeReference<List<TuMucTieu>> TU_MUC_TIEU = new TypeReference<>() {
    };

    private final YeuCauAiRepository requests;
    private final AiClient client;
    private final AiTaskPrompt prompt;
    private final AiTaskParser parser;
    private final AiRequestFinisher finisher;
    private final ConversationService conversations;
    private final AiMistakeSink mistakes;
    private final TransactionTemplate tx;
    private final JsonMapper json;
    private final Clock clock;
    private final ContentSafetyService safety;

    @Override
    public String loai() {
        return LOAI;
    }

    @Override
    public void xuLy(TacVuNen job) {
        AiTaskPayload payload = payload(job);
        Long yeuCauId = payload.yeuCauId();
        LoaiYeuCauAi loai = tx.execute(status -> {
            YeuCauAi request = requests.findForUpdate(yeuCauId)
                    .orElseThrow(() -> new JobException(Kieu.LOI, "KHONG_TIM_THAY"));
            if (request.daKetThuc()) {
                throw new JobException(Kieu.LOI, "DA_KET_THUC");
            }
            request.batDauXuLy();
            return request.getLoai();
        });
        ConversationService.PromptInput hoiThoai = loai == LoaiYeuCauAi.HOI_THOAI
                ? tx.execute(status -> conversations.promptInput(payload.hoiThoaiId()))
                : null;
        AiRequest request = switch (loai) {
            case NGU_CANH -> prompt.nguCanh(payload.tu(), payload.nguCanh());
            case SUA_CAU -> prompt.suaCau(payload.tu(), payload.cau(), payload.nguCanh());
            case GIAI_THICH_LOI -> prompt.giaiThichLoi(payload.tu(), payload.nghia(), payload.loaiCau(),
                    payload.nguCanh(), payload.dapAn(), payload.cau());
            case ON_TAP_CA_NHAN -> prompt.onTapCaNhan(payload.nguCanh());
            case HOI_MUC -> prompt.hoiMuc(payload.cau(), payload.tu(), payload.nguCanh());
            case HOI_THOAI -> prompt.hoiThoai(hoiThoai.chuDe(), hoiThoai.tuMucTieu(), hoiThoai.lichSu(),
                    hoiThoai.tinhHuong(), hoiThoai.nhiemVu());
            case TRUYEN -> prompt.truyen(payload.nguCanh());
            default -> throw new JobException(Kieu.LOI, "LOAI_KHONG_HO_TRO");
        };
        if (safety.isUnsuitable(request.userPrompt())) {
            throw new JobException(Kieu.LOI, ContentSafetyService.CODE);
        }
        Instant start = clock.instant();
        AiResponse response;
        try {
            response = client.taoNoiDung(request);
        } catch (JobException e) {
            int thoiLuong = elapsed(start);
            tx.executeWithoutResult(status -> requests.findForUpdate(yeuCauId).ifPresent(y -> y.ghiThoiLuong(thoiLuong)));
            throw e;
        }
        int thoiLuong = elapsed(start);
        tx.executeWithoutResult(status -> requests.findForUpdate(yeuCauId).ifPresent(y -> y.ghiCuocGoi(
                client.nhaCungCap(), response.model(), response.providerRequestId(), thoiLuong, response.tokenVao(), response.tokenRa())));
        if (safety.isUnsafeAiOutput(parser.root(response.noiDung()))) {
            tx.executeWithoutResult(status -> requests.findForUpdate(yeuCauId).ifPresent(YeuCauAi::hideByModeration));
            throw new JobException(Kieu.LOI, ContentSafetyService.CODE);
        }
        Object ketQua = switch (loai) {
            case NGU_CANH -> parser.nguCanh(response.noiDung());
            case GIAI_THICH_LOI -> parser.giaiThichLoi(response.noiDung());
            case ON_TAP_CA_NHAN -> parser.onTapCaNhan(response.noiDung());
            case HOI_MUC -> parser.hoiMuc(response.noiDung());
            case HOI_THOAI -> parser.hoiThoai(response.noiDung(), hoiThoai.tu(), hoiThoai.soNhiemVu());
            case TRUYEN -> parser.truyen(response.noiDung()).withTu(json.readValue(payload.dapAn(), TU_MUC_TIEU));
            default -> parser.suaCau(response.noiDung());
        };
        tx.executeWithoutResult(status -> requests.findForUpdate(yeuCauId).ifPresent(y -> {
            Object luu = ketQua instanceof SentenceFeedbackResult cau ? withEffect(y, payload.tu(), cau) : ketQua;
            y.luuKetQua(json.writeValueAsString(luu));
            if (ketQua instanceof ConversationTurnResult turn) {
                conversations.appendAi(payload.hoiThoaiId(), yeuCauId, turn);
            }
        }));
    }

    private SentenceFeedbackResult withEffect(YeuCauAi yeuCau, String tu, SentenceFeedbackResult ketQua) {
        if (ketQua.dungTuMucTieu()) {
            return ketQua.withTacDong(TacDong.KHONG);
        }
        return ketQua.withTacDong(mistakes.record(yeuCau.getNguoiDungId(), yeuCau.getId(), LoaiYeuCauAi.SUA_CAU,
                List.of(new TuSai(null, tu, Map.of("traLoi", ketQua.cauGoc(), "dapAn", ketQua.cauSua())))));
    }

    @Override
    public void khiKetThuc(TacVuNen job, KetQuaTacVu ketQua) {
        finisher.finish(payload(job).yeuCauId(), ketQua);
    }

    private int elapsed(Instant start) {
        return (int) Math.min(Integer.MAX_VALUE, Math.max(0, Duration.between(start, clock.instant()).toMillis()));
    }

    private AiTaskPayload payload(TacVuNen job) {
        return json.readValue(job.getPayloadJson(), AiTaskPayload.class);
    }
}
