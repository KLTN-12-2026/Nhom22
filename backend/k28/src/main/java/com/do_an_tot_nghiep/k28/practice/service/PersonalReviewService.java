package com.do_an_tot_nghiep.k28.practice.service;

import com.do_an_tot_nghiep.k28.account.service.AccountService;
import com.do_an_tot_nghiep.k28.ai.dto.AiRequestAcceptedResponse;
import com.do_an_tot_nghiep.k28.ai.entity.enums.LoaiYeuCauAi;
import com.do_an_tot_nghiep.k28.ai.service.AiTaskService;
import com.do_an_tot_nghiep.k28.billing.service.EntitlementService;
import com.do_an_tot_nghiep.k28.common.exception.ApiException;
import com.do_an_tot_nghiep.k28.common.exception.ErrorCode;
import com.do_an_tot_nghiep.k28.content.dto.StudyCardResponse;
import com.do_an_tot_nghiep.k28.content.service.CardService;
import com.do_an_tot_nghiep.k28.practice.dto.ConfusingPairResponse;
import com.do_an_tot_nghiep.k28.practice.dto.NhomLoiCountResponse;
import com.do_an_tot_nghiep.k28.practice.dto.PersonalReviewResponse;
import com.do_an_tot_nghiep.k28.practice.dto.WeakCardResponse;
import com.do_an_tot_nghiep.k28.practice.entity.enums.NhomLoi;
import com.do_an_tot_nghiep.k28.practice.repository.LoiHocTapRepository;
import java.time.Clock;
import java.time.DayOfWeek;
import java.time.Instant;
import java.time.LocalDate;
import java.time.ZoneId;
import java.time.temporal.TemporalAdjusters;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.HashMap;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.Set;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class PersonalReviewService {

    public static final int SO_NGAY = 28;
    static final int SO_THE_YEU = 10;
    static final int SO_THE_LUYEN = 20;
    static final int SO_CAP = 5;

    private final LoiHocTapRepository mistakes;
    private final NotebookService notebook;
    private final CardService cardService;
    private final AccountService accounts;
    private final EntitlementService entitlements;
    private final AiTaskService aiTasks;
    private final Clock clock;

    @Transactional(readOnly = true)
    public PersonalReviewResponse profile(Long userId) {
        Profile profile = load(userId, SO_THE_YEU);
        boolean coQuyen = entitlements.hasPersonalization(userId);
        Optional<AiTaskService.AiRequestSummary> keHoach = aiTasks.latest(userId, LoaiYeuCauAi.ON_TAP_CA_NHAN,
                profile.tuanBatDau());
        boolean daCo = keHoach.filter(k -> !k.thatBai()).isPresent();
        return new PersonalReviewResponse(SO_NGAY, profile.tuNgay(), profile.tuanBatDau(), profile.nhomLoi(),
                profile.theYeu(), profile.capNham(), coQuyen,
                keHoach.map(k -> k.id().toString()).orElse(null),
                keHoach.map(AiTaskService.AiRequestSummary::trangThai).orElse(null),
                coQuyen && !daCo && !profile.theYeu().isEmpty());
    }

    @Transactional
    public Plan plan(Long userId) {
        entitlements.requirePersonalization(userId, "bài ôn riêng từ hồ sơ lỗi");
        Profile profile = load(userId, SO_THE_YEU);
        if (profile.theYeu().isEmpty()) {
            throw new ApiException(ErrorCode.BUSINESS_RULE,
                    "Chưa có lỗi nào trong " + SO_NGAY + " ngày qua để AI soạn bài ôn riêng");
        }
        Optional<AiTaskService.AiRequestSummary> keHoach = aiTasks.latest(userId, LoaiYeuCauAi.ON_TAP_CA_NHAN,
                profile.tuanBatDau()).filter(k -> !k.thatBai());
        if (keHoach.isPresent()) {
            return new Plan(new AiRequestAcceptedResponse(keHoach.get().id().toString(), keHoach.get().trangThai()),
                    false);
        }
        String inputRef = "Tuần " + LocalDate.ofInstant(profile.tuanBatDau(), accounts.zoneOf(userId));
        return new Plan(aiTasks.personalReview(userId, hoSo(profile), inputRef), true);
    }

    @Transactional(readOnly = true)
    public List<Long> cardIds(Long userId) {
        Profile profile = load(userId, SO_THE_LUYEN);
        Set<Long> ids = new LinkedHashSet<>();
        profile.theYeu().forEach(card -> ids.add(Long.valueOf(card.theId())));
        profile.capNham().forEach(pair -> {
            ids.add(Long.valueOf(pair.the1().id()));
            ids.add(Long.valueOf(pair.the2().id()));
        });
        return List.copyOf(ids);
    }

    public record Plan(AiRequestAcceptedResponse body, boolean created) {
    }

    private Profile load(Long userId, int soThe) {
        ZoneId zone = accounts.zoneOf(userId);
        Instant now = clock.instant();
        LocalDate homNay = LocalDate.ofInstant(now, zone);
        Instant tuNgay = homNay.minusDays(SO_NGAY - 1L).atStartOfDay(zone).toInstant();
        Instant tuanBatDau = homNay.with(TemporalAdjusters.previousOrSame(DayOfWeek.MONDAY)).atStartOfDay(zone).toInstant();
        List<NhomLoiCountResponse> nhomLoi = mistakes.groups(userId, tuNgay).stream()
                .map(row -> new NhomLoiCountResponse(row.getNhomLoi(), row.getSoLoi()))
                .toList();
        List<LoiHocTapRepository.WeakCardRow> rows = mistakes.weakCards(userId, tuNgay, PageRequest.of(0, soThe * 2));
        List<Long> ids = rows.stream().map(LoiHocTapRepository.WeakCardRow::getTheId).toList();
        Map<Long, StudyCardResponse> cards = cardService.studyCards(userId, ids);
        Map<Long, NhomLoi> chinh = mainGroups(userId, tuNgay, ids);
        List<WeakCardResponse> theYeu = new ArrayList<>();
        for (LoiHocTapRepository.WeakCardRow row : rows) {
            StudyCardResponse card = cards.get(row.getTheId());
            if (card != null && theYeu.size() < soThe) {
                theYeu.add(new WeakCardResponse(card.id(), card.tu(), card.nghiaVi(), row.getSoLoi(),
                        chinh.get(row.getTheId()), row.getLanCuoiAt()));
            }
        }
        List<ConfusingPairResponse> capNham = notebook.confusingPairs(userId).stream().limit(SO_CAP).toList();
        return new Profile(tuNgay, tuanBatDau, nhomLoi, theYeu, capNham);
    }

    private Map<Long, NhomLoi> mainGroups(Long userId, Instant since, List<Long> ids) {
        Map<Long, LoiHocTapRepository.CardGroupRow> best = new HashMap<>();
        if (!ids.isEmpty()) {
            mistakes.cardGroups(userId, since, ids).forEach(row -> best.merge(row.getTheId(), row,
                    (a, b) -> Comparator.comparingLong(LoiHocTapRepository.CardGroupRow::getSoLoi)
                            .thenComparing(r -> r.getNhomLoi().name(), Comparator.reverseOrder())
                            .compare(a, b) >= 0 ? a : b));
        }
        Map<Long, NhomLoi> result = new HashMap<>();
        best.forEach((id, row) -> result.put(id, row.getNhomLoi()));
        return result;
    }

    static String hoSo(Profile profile) {
        StringBuilder text = new StringBuilder("Nhóm lỗi:");
        profile.nhomLoi().forEach(item -> text.append(' ').append(item.nhomLoi()).append(' ').append(item.soLan()).append(';'));
        text.append("\nTừ hay sai:");
        profile.theYeu().forEach(card -> text.append("\n- ").append(oneLine(card.tu())).append(" | ")
                .append(oneLine(card.nghiaVi())).append(" | ").append(card.soLoi()).append(" | ")
                .append(card.nhomLoiChinh()));
        if (!profile.capNham().isEmpty()) {
            text.append("\nCặp hay nhầm:");
            profile.capNham().forEach(pair -> text.append("\n* ").append(oneLine(pair.the1().tu())).append(" / ")
                    .append(oneLine(pair.the2().tu())).append(" (").append(pair.soLanNham()).append(" lần)"));
        }
        return text.toString();
    }

    private static String oneLine(String value) {
        if (value == null) {
            return "";
        }
        String text = value.replace('\n', ' ').replace('|', '/').strip();
        return text.length() <= 120 ? text : text.substring(0, 120);
    }

    record Profile(Instant tuNgay, Instant tuanBatDau, List<NhomLoiCountResponse> nhomLoi,
                   List<WeakCardResponse> theYeu, List<ConfusingPairResponse> capNham) {
    }
}
