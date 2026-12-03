package com.do_an_tot_nghiep.k28.ai.service;

import com.do_an_tot_nghiep.k28.ai.client.AiClient;
import com.do_an_tot_nghiep.k28.ai.dto.ConversationResponse;
import com.do_an_tot_nghiep.k28.ai.dto.ConversationSummaryResponse;
import com.do_an_tot_nghiep.k28.ai.dto.ConversationTurnResponse;
import com.do_an_tot_nghiep.k28.ai.dto.ConversationTurnResult;
import com.do_an_tot_nghiep.k28.ai.dto.NhiemVuResponse;
import com.do_an_tot_nghiep.k28.ai.dto.ScenarioResponse;
import com.do_an_tot_nghiep.k28.ai.dto.TacDong;
import com.do_an_tot_nghiep.k28.ai.dto.TuSai;
import com.do_an_tot_nghiep.k28.ai.entity.enums.TinhHuong;
import com.do_an_tot_nghiep.k28.ai.dto.SendMessageRequest;
import com.do_an_tot_nghiep.k28.ai.dto.StartConversationRequest;
import com.do_an_tot_nghiep.k28.ai.dto.TuMucTieu;
import com.do_an_tot_nghiep.k28.ai.entity.HoiThoaiAi;
import com.do_an_tot_nghiep.k28.ai.entity.LuotHoiThoai;
import com.do_an_tot_nghiep.k28.ai.entity.YeuCauAi;
import com.do_an_tot_nghiep.k28.ai.entity.enums.LoaiYeuCauAi;
import com.do_an_tot_nghiep.k28.ai.entity.enums.VaiHoiThoai;
import com.do_an_tot_nghiep.k28.ai.repository.HoiThoaiAiRepository;
import com.do_an_tot_nghiep.k28.ai.repository.LuotHoiThoaiRepository;
import com.do_an_tot_nghiep.k28.ai.repository.YeuCauAiRepository;
import com.do_an_tot_nghiep.k28.billing.service.EntitlementService;
import com.do_an_tot_nghiep.k28.common.exception.ApiException;
import com.do_an_tot_nghiep.k28.common.exception.ErrorCode;
import com.do_an_tot_nghiep.k28.common.job.JobService;
import com.do_an_tot_nghiep.k28.common.quota.GiuCho;
import com.do_an_tot_nghiep.k28.common.quota.QuotaService;
import com.do_an_tot_nghiep.k28.common.quota.entity.enums.LoaiDichVu;
import com.do_an_tot_nghiep.k28.content.dto.StudyCardResponse;
import com.do_an_tot_nghiep.k28.content.service.CardService;
import com.do_an_tot_nghiep.k28.learning.service.CardProgressService;
import java.util.Arrays;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.Optional;
import java.util.Set;
import java.util.stream.Collectors;
import java.util.stream.IntStream;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import tools.jackson.core.type.TypeReference;
import tools.jackson.databind.json.JsonMapper;

@Service
@RequiredArgsConstructor
public class ConversationService {

    public static final int SO_LUOT_TOI_DA = 20;
    static final int SO_TU = 6;
    static final int SO_LUOT_NGU_CANH = 12;
    static final String CHU_DE_MAC_DINH = "Trò chuyện hằng ngày";
    private static final TypeReference<List<TuMucTieu>> TU_MUC_TIEU = new TypeReference<>() {
    };
    private static final TypeReference<List<String>> DANH_SACH = new TypeReference<>() {
    };

    private static final TypeReference<List<Integer>> SO_THU_TU = new TypeReference<>() {
    };

    private final HoiThoaiAiRepository conversations;
    private final LuotHoiThoaiRepository turns;
    private final YeuCauAiRepository requests;
    private final QuotaService quota;
    private final JobService jobs;
    private final AiClient aiClient;
    private final EntitlementService entitlements;
    private final CardProgressService progress;
    private final CardService cards;
    private final AiMistakeSink mistakes;
    private final JsonMapper json;

    @Transactional
    public ConversationResponse start(Long userId, StartConversationRequest request) {
        entitlements.requireConversation(userId);
        List<Long> ids = progress.learningCardIds(userId, 30);
        Map<Long, StudyCardResponse> found = cards.studyCards(userId, ids);
        List<TuMucTieu> words = ids.stream()
                .map(found::get)
                .filter(Objects::nonNull)
                .filter(card -> card.tu() != null && !card.tu().isBlank())
                .limit(SO_TU)
                .map(card -> new TuMucTieu(card.id(), card.tu().strip(), card.nghiaVi()))
                .toList();
        if (words.isEmpty()) {
            throw new ApiException(ErrorCode.BUSINESS_RULE,
                    "Hãy học vài từ trước, AI sẽ trò chuyện bằng chính các từ bạn đang học");
        }
        TinhHuong tinhHuong = request == null ? null : request.tinhHuong();
        String chuDe = request == null || request.chuDe() == null || request.chuDe().isBlank()
                ? tinhHuong == null ? CHU_DE_MAC_DINH : tinhHuong.getTen()
                : request.chuDe().strip();
        HoiThoaiAi hoiThoai = conversations.saveAndFlush(
                HoiThoaiAi.moi(userId, chuDe, json.writeValueAsString(words), tinhHuong));
        enqueueAi(userId, hoiThoai);
        return toResponse(hoiThoai);
    }

    @Transactional
    public ConversationResponse send(Long userId, Long id, SendMessageRequest request) {
        entitlements.requireConversation(userId);
        HoiThoaiAi hoiThoai = conversations.findOwnedForUpdate(id, userId).orElseThrow(this::notFound);
        if (pending(hoiThoai).isPresent()) {
            throw new ApiException(ErrorCode.CONFLICT, "AI đang trả lời, chờ một chút rồi gửi tiếp");
        }
        if (turns.countByHoiThoaiIdAndVai(id, VaiHoiThoai.NGUOI_HOC) >= SO_LUOT_TOI_DA) {
            throw new ApiException(ErrorCode.BUSINESS_RULE,
                    "Cuộc trò chuyện đã đủ " + SO_LUOT_TOI_DA + " lượt, hãy bắt đầu cuộc mới");
        }
        turns.save(LuotHoiThoai.nguoiHoc(id, hoiThoai.luotTiepTheo(), request.noiDung().strip()));
        enqueueAi(userId, hoiThoai);
        return toResponse(hoiThoai);
    }

    @Transactional(readOnly = true)
    public ConversationResponse get(Long userId, Long id) {
        return toResponse(conversations.findByIdAndNguoiDungId(id, userId).orElseThrow(this::notFound));
    }

    @Transactional(readOnly = true)
    public List<ConversationSummaryResponse> list(Long userId) {
        return conversations.findByNguoiDungIdOrderByIdDesc(userId, PageRequest.of(0, 20)).stream()
                .map(h -> new ConversationSummaryResponse(h.getId().toString(), h.getChuDe(), h.getSoLuot(),
                        h.getCreatedAt(), h.getUpdatedAt()))
                .toList();
    }

    public List<ScenarioResponse> scenarios() {
        return Arrays.stream(TinhHuong.values())
                .map(t -> new ScenarioResponse(t, t.getTen(), t.getNhiemVu()))
                .toList();
    }

    @Transactional(readOnly = true)
    public PromptInput promptInput(Long hoiThoaiId) {
        HoiThoaiAi hoiThoai = conversations.findById(hoiThoaiId).orElseThrow(this::notFound);
        List<TuMucTieu> words = words(hoiThoai);
        List<LuotHoiThoai> all = turns.findByHoiThoaiIdOrderByThuTu(hoiThoaiId);
        String lichSu = all.subList(Math.max(0, all.size() - SO_LUOT_NGU_CANH), all.size()).stream()
                .map(turn -> turn.getVai().name() + ": " + turn.getNoiDung().replace('\n', ' '))
                .collect(Collectors.joining("\n"));
        String tuMucTieu = words.stream()
                .map(word -> word.tu() + " - " + (word.nghiaVi() == null ? "" : word.nghiaVi()))
                .collect(Collectors.joining("\n"));
        TinhHuong tinhHuong = hoiThoai.getTinhHuong();
        List<String> nhiemVu = tinhHuong == null ? List.of() : tinhHuong.getNhiemVu();
        return new PromptInput(hoiThoai.getChuDe(), tuMucTieu, lichSu, words.stream().map(TuMucTieu::tu).toList(),
                tinhHuong == null ? null : tinhHuong.getVaiAi(),
                IntStream.range(0, nhiemVu.size())
                        .mapToObj(i -> (i + 1) + ". " + nhiemVu.get(i))
                        .collect(Collectors.joining("\n")),
                nhiemVu.size());
    }

    @Transactional
    public void appendAi(Long hoiThoaiId, Long yeuCauId, ConversationTurnResult ketQua) {
        conversations.findForUpdate(hoiThoaiId)
                .filter(hoiThoai -> yeuCauId.equals(hoiThoai.getYeuCauChoId()))
                .ifPresent(hoiThoai -> {
                    TacDong tacDong = recordWrong(hoiThoai, yeuCauId, ketQua.tuDungSai());
                    turns.save(LuotHoiThoai.ai(hoiThoaiId, hoiThoai.luotTiepTheo(),
                            ketQua.traLoi(), ketQua.nhanXet(), write(ketQua.tuDaDung()), write(tacDong.tuGhiLoi()),
                            write(ketQua.nhiemVuDat()), yeuCauId));
                });
    }

    private TacDong recordWrong(HoiThoaiAi hoiThoai, Long yeuCauId, List<String> tuDungSai) {
        if (tuDungSai.isEmpty()) {
            return TacDong.KHONG;
        }
        String cau = turns.findByHoiThoaiIdOrderByThuTu(hoiThoai.getId()).stream()
                .filter(turn -> turn.getVai() == VaiHoiThoai.NGUOI_HOC)
                .reduce((first, second) -> second)
                .map(LuotHoiThoai::getNoiDung)
                .orElse("");
        List<TuSai> wrong = words(hoiThoai).stream()
                .filter(word -> tuDungSai.stream().anyMatch(word.tu()::equalsIgnoreCase))
                .map(word -> new TuSai(Long.valueOf(word.theId()), word.tu(), Map.of("traLoi", cau, "dapAn", word.tu())))
                .toList();
        return mistakes.record(hoiThoai.getNguoiDungId(), yeuCauId, LoaiYeuCauAi.HOI_THOAI, wrong);
    }

    private String write(List<?> items) {
        return items.isEmpty() ? null : json.writeValueAsString(items);
    }

    public record PromptInput(String chuDe, String tuMucTieu, String lichSu, List<String> tu, String tinhHuong,
                              String nhiemVu, int soNhiemVu) {
    }

    private void enqueueAi(Long userId, HoiThoaiAi hoiThoai) {
        GiuCho giuCho = quota.giuCho(userId, LoaiDichVu.HOI_THOAI);
        String inputRef = hoiThoai.getChuDe();
        YeuCauAi yeuCau = requests.saveAndFlush(YeuCauAi.moi(userId, LoaiYeuCauAi.HOI_THOAI, inputRef,
                AiTaskPrompt.PHIEN_BAN_HOI_THOAI, aiClient.nhaCungCap(), giuCho));
        hoiThoai.choYeuCau(yeuCau.getId());
        conversations.saveAndFlush(hoiThoai);
        jobs.enqueue(AiTaskJobHandler.LOAI,
                new AiTaskPayload(yeuCau.getId(), null, null, null, null, null, null, hoiThoai.getId()));
    }

    private Optional<YeuCauAi> pending(HoiThoaiAi hoiThoai) {
        return Optional.ofNullable(hoiThoai.getYeuCauChoId())
                .flatMap(requests::findById)
                .filter(yeuCau -> !yeuCau.daKetThuc());
    }

    private ConversationResponse toResponse(HoiThoaiAi hoiThoai) {
        List<LuotHoiThoai> all = turns.findByHoiThoaiIdOrderByThuTu(hoiThoai.getId());
        Set<String> daDung = new LinkedHashSet<>();
        Set<Integer> daDat = new LinkedHashSet<>();
        List<ConversationTurnResponse> luot = all.stream().map(turn -> {
            List<String> tu = read(turn.getTuDaDung());
            daDung.addAll(tu);
            if (turn.getNhiemVuDat() != null) {
                daDat.addAll(json.readValue(turn.getNhiemVuDat(), SO_THU_TU));
            }
            return new ConversationTurnResponse(turn.getThuTu(), turn.getVai(), turn.getNoiDung(), turn.getNhanXet(),
                    tu, read(turn.getTuDungSai()), turn.getCreatedAt());
        }).toList();
        TinhHuong tinhHuong = hoiThoai.getTinhHuong();
        List<NhiemVuResponse> nhiemVu = tinhHuong == null ? List.of() : IntStream.range(0, tinhHuong.getNhiemVu().size())
                .mapToObj(i -> new NhiemVuResponse(tinhHuong.getNhiemVu().get(i), daDat.contains(i + 1)))
                .toList();
        int soLuotNguoiHoc = (int) all.stream().filter(turn -> turn.getVai() == VaiHoiThoai.NGUOI_HOC).count();
        Optional<YeuCauAi> cho = Optional.ofNullable(hoiThoai.getYeuCauChoId()).flatMap(requests::findById);
        return new ConversationResponse(
                hoiThoai.getId().toString(),
                hoiThoai.getChuDe(),
                tinhHuong,
                nhiemVu,
                words(hoiThoai),
                List.copyOf(daDung),
                luot,
                soLuotNguoiHoc,
                SO_LUOT_TOI_DA,
                cho.map(y -> y.getId().toString()).orElse(null),
                cho.map(YeuCauAi::getTrangThai).orElse(null),
                cho.map(YeuCauAi::getMaLoi).orElse(null),
                cho.map(YeuCauAi::isMoPhong).orElse(false),
                hoiThoai.getCreatedAt());
    }

    private List<String> read(String value) {
        return value == null ? List.of() : json.readValue(value, DANH_SACH);
    }

    private List<TuMucTieu> words(HoiThoaiAi hoiThoai) {
        return json.readValue(hoiThoai.getTuMucTieu(), TU_MUC_TIEU);
    }

    private ApiException notFound() {
        return new ApiException(ErrorCode.NOT_FOUND, "Không tìm thấy cuộc trò chuyện");
    }
}
