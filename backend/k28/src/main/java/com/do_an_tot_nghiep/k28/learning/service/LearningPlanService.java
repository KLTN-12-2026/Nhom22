package com.do_an_tot_nghiep.k28.learning.service;

import com.do_an_tot_nghiep.k28.learning.entity.enums.ThuTuTuMoi;
import com.do_an_tot_nghiep.k28.learning.dto.TuMoiTheoTrinhDoResponse;
import com.do_an_tot_nghiep.k28.account.entity.enums.TrinhDo;
import com.do_an_tot_nghiep.k28.account.dto.LearningSettingsResponse;
import com.do_an_tot_nghiep.k28.account.service.AccountService;
import com.do_an_tot_nghiep.k28.account.service.SettingsService;
import com.do_an_tot_nghiep.k28.learning.dto.CuuLichOnResponse;
import com.do_an_tot_nghiep.k28.learning.dto.DaHocHomNayResponse;
import com.do_an_tot_nghiep.k28.learning.dto.DeckPlanResponse;
import com.do_an_tot_nghiep.k28.learning.dto.DuBaoNgayResponse;
import com.do_an_tot_nghiep.k28.learning.dto.KeHoachNgayResponse;
import com.do_an_tot_nghiep.k28.learning.dto.PhienDangDoResponse;
import com.do_an_tot_nghiep.k28.learning.dto.TodayPlanResponse;
import com.do_an_tot_nghiep.k28.learning.dto.TodayQuery;
import com.do_an_tot_nghiep.k28.learning.entity.SuDungHocNgay;
import com.do_an_tot_nghiep.k28.learning.entity.enums.ChieuHoc;
import com.do_an_tot_nghiep.k28.learning.entity.enums.TrangThaiPhienHoc;
import com.do_an_tot_nghiep.k28.learning.entity.enums.TrangThaiPhienHocThe;
import com.do_an_tot_nghiep.k28.learning.entity.enums.TrangThaiTienDo;
import com.do_an_tot_nghiep.k28.learning.repository.DeckCardRow;
import com.do_an_tot_nghiep.k28.learning.repository.DeckDueRow;
import com.do_an_tot_nghiep.k28.learning.repository.PhienHocRepository;
import com.do_an_tot_nghiep.k28.learning.repository.PhienHocTheRepository;
import com.do_an_tot_nghiep.k28.learning.repository.SuDungHocNgayRepository;
import com.do_an_tot_nghiep.k28.learning.repository.TienDoTheRepository;
import java.time.Clock;
import java.time.Instant;
import java.time.LocalDate;
import java.time.ZoneId;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.function.Function;
import java.util.stream.Collectors;
import java.util.stream.IntStream;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class LearningPlanService {

    static final int GIAY_MOI_LUOT = 20;
    static final int SO_NGAY_KE_HOACH_TOI_DA = 14;
    static final int SO_NGAY_DU_BAO = 7;

    private static final List<TrangThaiTienDo> TRANG_THAI_CO_HAN = List.of(
            TrangThaiTienDo.DANG_HOC,
            TrangThaiTienDo.ON_TAP,
            TrangThaiTienDo.HOC_LAI
    );

    private final Clock clock;
    private final AccountService accountService;
    private final SettingsService settingsService;
    private final TienDoTheRepository progress;
    private final SuDungHocNgayRepository usage;
    private final PhienHocRepository sessions;
    private final PhienHocTheRepository queue;
    private final StudyTimeService studyTime;
    private final StreakService streakService;
    private final LevelSuggestionService levelSuggestions;

    @Transactional
    public TodayPlanResponse today(Long userId, TodayQuery query) {
        ZoneId zone = accountService.zoneOf(userId);
        LocalDate homNay = LocalDate.ofInstant(clock.instant(), zone);
        Instant batDau = homNay.atStartOfDay(zone).toInstant();
        Instant ketThuc = homNay.plusDays(1).atStartOfDay(zone).toInstant();
        LearningSettingsResponse settings = settingsService.learning(userId);

        List<DeckDueRow> dueRows = progress.dueByDeck(userId, TRANG_THAI_CO_HAN, batDau, ketThuc);
        Map<Long, DeckDueRow> dueByDeck = dueRows.stream()
                .collect(Collectors.toMap(DeckDueRow::boTheId, Function.identity()));
        List<DeckCardRow> deckRows = progress.deckCards(userId, TrangThaiTienDo.MOI);

        int soQuaHan = Math.toIntExact(dueRows.stream().mapToLong(DeckDueRow::soQuaHan).sum());
        int soDenHan = Math.toIntExact(dueRows.stream().mapToLong(DeckDueRow::soDenHan).sum());
        int tongSoThe = Math.toIntExact(deckRows.stream().mapToLong(DeckCardRow::tongSoThe).sum());
        int soMoiKhaDung = Math.toIntExact(deckRows.stream().mapToLong(DeckCardRow::soMoi).sum());

        SuDungHocNgay homNayDung = usage.findByNguoiDungIdAndNgayDiaPhuong(userId, homNay).orElse(null);
        int soTheMoiDaHoc = homNayDung == null ? 0 : homNayDung.getSoTheMoi();
        int soLuot = homNayDung == null ? 0 : homNayDung.getSoLuotHopLe();
        StudyTimeService.StudyTime thoiGian = studyTime.day(userId, homNay, zone);

        int luotMoiNgayCaiDat = settings.phutMoiNgay() * 60 / GIAY_MOI_LUOT;
        CuuLichOnResponse cuuLichOn = soQuaHan > luotMoiNgayCaiDat
                ? rescuePlan(
                        homNay,
                        soQuaHan,
                        soDenHan,
                        query.minutes() == null ? settings.phutMoiNgay() : query.minutes(),
                        query.keepNewCards())
                : null;

        int soMoiConLai = cuuLichOn != null && cuuLichOn.tamDungTuMoi()
                ? 0
                : Math.min(Math.max(0, settings.tuMoiMoiNgay() - soTheMoiDaHoc), soMoiKhaDung);
        int uocTinhPhut = Math.ceilDiv((soQuaHan + soDenHan + soMoiConLai) * GIAY_MOI_LUOT, 60);

        StreakCalculator.Result chuoi = streakService.of(userId, homNay);

        List<DeckPlanResponse> boThe = deckRows.stream()
                .map(row -> {
                    DeckDueRow due = dueByDeck.get(row.boTheId());
                    int soCanOn = due == null ? 0 : Math.toIntExact(due.soQuaHan() + due.soDenHan());
                    return new DeckPlanResponse(
                            String.valueOf(row.boTheId()), row.ten(), soCanOn, Math.toIntExact(row.soMoi()));
                })
                .toList();

        return new TodayPlanResponse(
                homNay,
                soQuaHan,
                soDenHan,
                soTheMoiDaHoc,
                settings.tuMoiMoiNgay(),
                soMoiConLai,
                GIAY_MOI_LUOT,
                uocTinhPhut,
                settings.phutMoiNgay(),
                chuoi.chuoiNgay(),
                chuoi.homNayDaTinhChuoi(),
                StreakService.LUOT_TOI_THIEU_CHUOI,
                new DaHocHomNayResponse(soLuot, thoiGian.thoiGian(), thoiGian.soPhut()),
                tongSoThe,
                boThe,
                cuuLichOn,
                openSession(userId, batDau),
                forecast(userId, homNay, zone, ketThuc),
                chuoi.daDungNgayNghiTuanNay(),
                chuoi.ngayNghiTuanNay(),
                suggestedDirection(userId),
                newCardsByLevel(userId, settings.trinhDo(), soMoiConLai),
                levelSuggestions.suggest(userId).orElse(null)
        );
    }

    private TuMoiTheoTrinhDoResponse newCardsByLevel(Long userId, TrinhDo trinhDo, int soMoiConLai) {
        if (trinhDo == null || soMoiConLai == 0) {
            return null;
        }
        Map<NewCardSelector.Tam, Long> counts = NewCardSelector.select(
                        progress.physicallyNewCards(userId, null, TrangThaiTienDo.MOI),
                        trinhDo, soMoiConLai, ThuTuTuMoi.THEO_TRINH_DO)
                .stream()
                .collect(Collectors.groupingBy(NewCardSelector.Picked::tam, Collectors.counting()));
        return new TuMoiTheoTrinhDoResponse(
                trinhDo,
                counts.getOrDefault(NewCardSelector.Tam.DUNG_TAM, 0L).intValue(),
                counts.getOrDefault(NewCardSelector.Tam.THU_THACH, 0L).intValue(),
                counts.getOrDefault(NewCardSelector.Tam.ON_NHE, 0L).intValue(),
                counts.getOrDefault(NewCardSelector.Tam.BU_MUC, 0L).intValue());
    }

    @Transactional
    public Optional<OverdueSummary> overdue(Long userId, int limit) {
        ZoneId zone = accountService.zoneOf(userId);
        LocalDate homNay = LocalDate.ofInstant(clock.instant(), zone);
        Instant batDau = homNay.atStartOfDay(zone).toInstant();
        Instant ketThuc = homNay.plusDays(1).atStartOfDay(zone).toInstant();
        int phut = settingsService.learning(userId).phutMoiNgay();

        List<DeckDueRow> dueRows = progress.dueByDeck(userId, TRANG_THAI_CO_HAN, batDau, ketThuc);
        int soQuaHan = Math.toIntExact(dueRows.stream().mapToLong(DeckDueRow::soQuaHan).sum());
        int soDenHan = Math.toIntExact(dueRows.stream().mapToLong(DeckDueRow::soDenHan).sum());
        int luotMoiNgay = phut * 60 / GIAY_MOI_LUOT;
        if (soQuaHan <= luotMoiNgay) {
            return Optional.empty();
        }
        CuuLichOnResponse plan = rescuePlan(homNay, soQuaHan, soDenHan, phut, false);
        List<Long> theIds = progress.overdueCardIds(userId, TRANG_THAI_CO_HAN, batDau, PageRequest.of(0, limit));
        return Optional.of(new OverdueSummary(soQuaHan, soDenHan, phut, luotMoiNgay, plan.soNgay(), theIds));
    }

    @Transactional(readOnly = true)
    public int streak(Long userId, LocalDate homNay) {
        return streakService.of(userId, homNay).chuoiNgay();
    }

    private ChieuHoc suggestedDirection(Long userId) {
        Instant now = clock.instant();
        long enVi = progress.dueNow(userId, ChieuHoc.EN_VI, TRANG_THAI_CO_HAN, now);
        long viEn = progress.dueNow(userId, ChieuHoc.VI_EN, TRANG_THAI_CO_HAN, now);
        return viEn > enVi ? ChieuHoc.VI_EN : ChieuHoc.EN_VI;
    }

    private PhienDangDoResponse openSession(Long userId, Instant batDau) {
        return sessions
                .findFirstByNguoiDungIdAndTrangThaiAndBatDauAtGreaterThanEqualOrderByBatDauAtDescIdDesc(
                        userId, TrangThaiPhienHoc.DANG_HOC, batDau)
                .map(session -> new PhienDangDoResponse(
                        String.valueOf(session.getId()),
                        session.getBoTheId() == null ? null : String.valueOf(session.getBoTheId()),
                        session.getBoTheId() == null
                                ? StudySessionService.TAT_CA_BO
                                : sessions.deckName(session.getBoTheId()).orElse(StudySessionService.TAT_CA_BO),
                        session.getChieuHoc(),
                        session.getQuyThoiGian(),
                        session.getBatDauAt(),
                        session.hetGioAt(),
                        Math.toIntExact(queue.countByPhienIdAndTrangThai(
                                session.getId(), TrangThaiPhienHocThe.DA_TRA_LOI)),
                        Math.toIntExact(queue.countAnswerable(
                                session.getId(), TrangThaiPhienHocThe.CHUA_TRA_LOI, TrangThaiTienDo.TAM_NGUNG))))
                .orElse(null);
    }

    private List<DuBaoNgayResponse> forecast(Long userId, LocalDate homNay, ZoneId zone, Instant ngayMai) {
        Instant ketThuc = homNay.plusDays(SO_NGAY_DU_BAO + 1L).atStartOfDay(zone).toInstant();
        Map<LocalDate, Long> soTheoNgay = progress.dueTimes(userId, TRANG_THAI_CO_HAN, ngayMai, ketThuc)
                .stream()
                .collect(Collectors.groupingBy(hanOnAt -> LocalDate.ofInstant(hanOnAt, zone), Collectors.counting()));
        return IntStream.rangeClosed(1, SO_NGAY_DU_BAO)
                .mapToObj(homNay::plusDays)
                .map(ngay -> new DuBaoNgayResponse(ngay, Math.toIntExact(soTheoNgay.getOrDefault(ngay, 0L))))
                .toList();
    }

    static CuuLichOnResponse rescuePlan(
            LocalDate homNay,
            int soQuaHan,
            int soDenHan,
            int phut,
            boolean giuTuMoi
    ) {
        int soTheCanOn = soQuaHan + soDenHan;
        int luotMoiNgay = phut * 60 / GIAY_MOI_LUOT;
        int soNgay = Math.ceilDiv(soTheCanOn, luotMoiNgay);

        List<KeHoachNgayResponse> keHoach = IntStream
                .range(0, Math.min(soNgay, SO_NGAY_KE_HOACH_TOI_DA))
                .mapToObj(i -> {
                    int soThe = Math.min(luotMoiNgay, soTheCanOn - i * luotMoiNgay);
                    return new KeHoachNgayResponse(
                            homNay.plusDays(i),
                            soThe,
                            Math.ceilDiv(soThe * GIAY_MOI_LUOT, 60));
                })
                .toList();

        return new CuuLichOnResponse(
                soTheCanOn,
                soQuaHan,
                phut,
                luotMoiNgay,
                soNgay,
                keHoach,
                !giuTuMoi
        );
    }
}
