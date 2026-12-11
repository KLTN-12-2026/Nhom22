package com.do_an_tot_nghiep.k28.ai.service;

import com.do_an_tot_nghiep.k28.ai.client.AiClient;
import com.do_an_tot_nghiep.k28.ai.dto.AiHistoryItem;
import com.do_an_tot_nghiep.k28.ai.dto.AiHistoryQuery;
import com.do_an_tot_nghiep.k28.ai.dto.AiRequestAcceptedResponse;
import com.do_an_tot_nghiep.k28.ai.dto.ContextExplanationRequest;
import com.do_an_tot_nghiep.k28.ai.dto.MistakeExplanationInput;
import com.do_an_tot_nghiep.k28.ai.dto.MucQuestionRequest;
import com.do_an_tot_nghiep.k28.ai.dto.SentenceFeedbackRequest;
import com.do_an_tot_nghiep.k28.ai.entity.YeuCauAi;
import com.do_an_tot_nghiep.k28.ai.entity.enums.LoaiYeuCauAi;
import com.do_an_tot_nghiep.k28.ai.entity.enums.TrangThaiYeuCauAi;
import com.do_an_tot_nghiep.k28.ai.mapper.AiRequestMapper;
import com.do_an_tot_nghiep.k28.ai.repository.YeuCauAiRepository;
import com.do_an_tot_nghiep.k28.common.job.JobService;
import com.do_an_tot_nghiep.k28.common.quota.GiuCho;
import com.do_an_tot_nghiep.k28.common.quota.QuotaService;
import com.do_an_tot_nghiep.k28.common.quota.entity.enums.LoaiDichVu;
import com.do_an_tot_nghiep.k28.common.web.PageResponse;
import com.do_an_tot_nghiep.k28.ai.dto.AiFailureCount;
import com.do_an_tot_nghiep.k28.billing.service.EntitlementService;
import com.do_an_tot_nghiep.k28.common.exception.ApiException;
import com.do_an_tot_nghiep.k28.common.exception.ErrorCode;
import com.do_an_tot_nghiep.k28.common.safety.ContentSafetyService;
import java.time.Instant;
import java.time.LocalDate;
import java.util.Optional;
import java.util.Collection;
import java.util.stream.Collectors;
import java.util.EnumMap;
import java.util.List;
import java.util.Map;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Propagation;
import org.springframework.transaction.annotation.Transactional;
import tools.jackson.databind.json.JsonMapper;

@Service
@RequiredArgsConstructor
public class AiTaskService {

    private final YeuCauAiRepository requests;
    private final QuotaService quota;
    private final JobService jobs;
    private final AiClient aiClient;
    private final AiRequestMapper mapper;
    private final EntitlementService entitlements;
    private final SentenceMemory memory;
    private final ContentSafetyService safety;
    private final JsonMapper json;

    @Transactional
    public AiRequestAcceptedResponse explain(Long userId, ContextExplanationRequest request) {
        safety.requireSuitable("tu", request.tu());
        safety.requireSuitable("nguCanh", request.nguCanh());
        String nguCanh = request.nguCanh() == null || request.nguCanh().isBlank() ? null : request.nguCanh();
        return enqueue(userId, LoaiYeuCauAi.NGU_CANH, LoaiDichVu.AI_GIAI_THICH, AiTaskPrompt.PHIEN_BAN_NGU_CANH,
                aiClient.nhaCungCap(), AiTaskJobHandler.LOAI,
                request.tu().strip(), nguCanh, null);
    }

    @Transactional
    public AiRequestAcceptedResponse askMuc(Long userId, MucQuestionRequest request) {
        safety.requireSuitable("cauHoi", request.cauHoi());
        safety.requireSuitable("tu", request.tu());
        safety.requireSuitable("nguCanh", request.nguCanh());
        String cauHoi = request.cauHoi().strip();
        String tu = blankToNull(request.tu());
        String nguCanh = blankToNull(request.nguCanh());
        String inputRef = tu != null ? tu : cauHoi.substring(0, Math.min(100, cauHoi.length()));
        GiuCho giuCho = quota.giuCho(userId, LoaiDichVu.AI_GIAI_THICH);
        YeuCauAi yeuCau = requests.saveAndFlush(YeuCauAi.moi(userId, LoaiYeuCauAi.HOI_MUC, inputRef,
                AiTaskPrompt.PHIEN_BAN_HOI_MUC, aiClient.nhaCungCap(), giuCho));
        jobs.enqueue(AiTaskJobHandler.LOAI, new AiTaskPayload(yeuCau.getId(), tu, nguCanh, cauHoi, null, null, null));
        return new AiRequestAcceptedResponse(yeuCau.getId().toString(), yeuCau.getTrangThai());
    }

    private static String blankToNull(String value) {
        return value == null || value.isBlank() ? null : value.strip();
    }

    @Transactional
    public AiRequestAcceptedResponse feedback(Long userId, SentenceFeedbackRequest request) {
        safety.requireSuitable("cau", request.cau());
        safety.requireSuitable("tu", request.tu());
        String loiHayGap = entitlements.hasPersonalization(userId) ? memory.summary(userId) : null;
        return enqueue(userId, LoaiYeuCauAi.SUA_CAU, LoaiDichVu.AI_SUA_CAU,
                loiHayGap == null ? AiTaskPrompt.PHIEN_BAN_SUA_CAU : AiTaskPrompt.PHIEN_BAN_SUA_CAU_NHO_LOI,
                aiClient.nhaCungCap(), AiTaskJobHandler.LOAI,
                request.tu().strip(), loiHayGap, request.cau().strip());
    }

    @Transactional
    public AiRequestAcceptedResponse personalReview(Long userId, String hoSo, String inputRef) {
        safety.requireSuitable(null, inputRef, hoSo);
        return enqueue(userId, LoaiYeuCauAi.ON_TAP_CA_NHAN, LoaiDichVu.AI_GIAI_THICH,
                AiTaskPrompt.PHIEN_BAN_ON_TAP_CA_NHAN, aiClient.nhaCungCap(), AiTaskJobHandler.LOAI,
                inputRef, hoSo, null);
    }

    @Transactional
    public AiRequestAcceptedResponse story(Long userId, String tuMucTieu, String words, String inputRef) {
        safety.requireSuitable(null, tuMucTieu);
        GiuCho giuCho = quota.giuCho(userId, LoaiDichVu.AI_GIAI_THICH);
        YeuCauAi yeuCau = requests.saveAndFlush(YeuCauAi.moi(userId, LoaiYeuCauAi.TRUYEN, inputRef,
                AiTaskPrompt.PHIEN_BAN_TRUYEN, aiClient.nhaCungCap(), giuCho));
        jobs.enqueue(AiTaskJobHandler.LOAI,
                new AiTaskPayload(yeuCau.getId(), null, tuMucTieu, null, null, null, words));
        return new AiRequestAcceptedResponse(yeuCau.getId().toString(), yeuCau.getTrangThai());
    }

    @Transactional(readOnly = true)
    public Optional<AiRequestAcceptedResponse> pendingStory(Long userId, Instant since) {
        return requests.findFirstByNguoiDungIdAndLoaiAndCreatedAtGreaterThanEqualAndTrangThaiInOrderByIdDesc(
                        userId, LoaiYeuCauAi.TRUYEN, since,
                        List.of(TrangThaiYeuCauAi.CHO, TrangThaiYeuCauAi.DANG_XU_LY))
                .map(found -> new AiRequestAcceptedResponse(found.getId().toString(), found.getTrangThai()));
    }

    @Transactional(propagation = Propagation.MANDATORY)
    public QuizResult lockQuiz(Long userId, Long id) {
        YeuCauAi yeuCau = requests.findForUpdate(id)
                .filter(found -> found.getNguoiDungId().equals(userId))
                .orElseThrow(() -> new ApiException(ErrorCode.NOT_FOUND, "Không tìm thấy yêu cầu AI"));
        boolean quiz = yeuCau.getLoai() == LoaiYeuCauAi.ON_TAP_CA_NHAN || yeuCau.getLoai() == LoaiYeuCauAi.TRUYEN;
        if (!quiz || yeuCau.getTrangThai() != TrangThaiYeuCauAi.HOAN_TAT || yeuCau.isAnKiemDuyet()
                || yeuCau.getKetQuaJson() == null || safety.isUnsafeAiOutput(json.readTree(yeuCau.getKetQuaJson()))) {
            throw new ApiException(ErrorCode.BUSINESS_RULE, "Yêu cầu này không có câu hỏi để trả lời");
        }
        return new QuizResult(yeuCau.getLoai(), yeuCau.getKetQuaJson());
    }

    @Transactional(propagation = Propagation.MANDATORY)
    public void saveQuiz(Long id, String ketQuaJson) {
        requests.findForUpdate(id).ifPresent(yeuCau -> yeuCau.luuKetQua(ketQuaJson));
    }

    public record QuizResult(LoaiYeuCauAi loai, String ketQuaJson) {
    }

    @Transactional(readOnly = true)
    public Optional<AiRequestSummary> latest(Long userId, LoaiYeuCauAi loai, Instant since) {
        return requests.findFirstByNguoiDungIdAndLoaiAndCreatedAtGreaterThanEqualOrderByIdDesc(userId, loai, since)
                .map(y -> new AiRequestSummary(y.getId(), y.getTrangThai()));
    }

    public record AiRequestSummary(Long id, TrangThaiYeuCauAi trangThai) {

        public boolean thatBai() {
            return trangThai == TrangThaiYeuCauAi.LOI || trangThai == TrangThaiYeuCauAi.KHONG_XAC_DINH;
        }
    }

    @Transactional
    public AiRequestAcceptedResponse explainMistake(Long userId, MistakeExplanationInput input) {
        safety.requireSuitable(null, input.tu(), input.nghia(), input.deBai(), input.dapAn(), input.traLoi());
        GiuCho giuCho = quota.giuCho(userId, LoaiDichVu.AI_GIAI_THICH);
        String inputRef = input.tu() == null ? null : input.tu().substring(0, Math.min(100, input.tu().length()));
        YeuCauAi yeuCau = requests.saveAndFlush(YeuCauAi.moi(userId, LoaiYeuCauAi.GIAI_THICH_LOI, inputRef,
                AiTaskPrompt.PHIEN_BAN_GIAI_THICH_LOI, aiClient.nhaCungCap(), giuCho));
        jobs.enqueue(AiTaskJobHandler.LOAI, new AiTaskPayload(yeuCau.getId(), input.tu(), input.deBai(),
                input.traLoi(), input.nghia(), input.loaiCau(), input.dapAn()));
        return new AiRequestAcceptedResponse(yeuCau.getId().toString(), yeuCau.getTrangThai());
    }

    @Transactional(readOnly = true)
    public Map<Long, TrangThaiYeuCauAi> statuses(Long userId, Collection<Long> ids) {
        if (ids.isEmpty()) {
            return Map.of();
        }
        return requests.findByNguoiDungIdAndIdIn(userId, ids).stream()
                .collect(Collectors.toMap(YeuCauAi::getId, YeuCauAi::getTrangThai));
    }

    @Transactional(readOnly = true)
    public PageResponse<AiHistoryItem> history(Long userId, AiHistoryQuery query) {
        LoaiYeuCauAi loai = query.loai();
        PageRequest pageable = PageRequest.of(query.page(), query.size(),
                Sort.by(Sort.Order.desc("createdAt"), Sort.Order.desc("id")));
        return PageResponse.of((loai == null
                ? requests.findByNguoiDungId(userId, pageable)
                : requests.findByNguoiDungIdAndLoai(userId, loai, pageable)).map(mapper::toHistory));
    }

    @Transactional(readOnly = true)
    public Map<LoaiDichVu, AiFailureCount> failures(LocalDate tuNgay, LocalDate denNgay) {
        Map<LoaiDichVu, AiFailureCount> result = new EnumMap<>(LoaiDichVu.class);
        requests.failures(tuNgay, denNgay).forEach(row -> result.put(row.getLoai(),
                new AiFailureCount(row.getSoLoi(), row.getSoKhongXacDinh())));
        return result;
    }

    private AiRequestAcceptedResponse enqueue(Long userId, LoaiYeuCauAi loai, LoaiDichVu hanMuc, String phienBan,
                                              String nhaCungCap, String jobLoai,
                                              String tu, String nguCanh, String cau) {
        GiuCho giuCho = quota.giuCho(userId, hanMuc);
        YeuCauAi yeuCau = requests.saveAndFlush(YeuCauAi.moi(userId, loai, tu, phienBan, nhaCungCap, giuCho));
        jobs.enqueue(jobLoai, new AiTaskPayload(yeuCau.getId(), tu, nguCanh, cau, null, null, null));
        return new AiRequestAcceptedResponse(yeuCau.getId().toString(), yeuCau.getTrangThai());
    }
}
