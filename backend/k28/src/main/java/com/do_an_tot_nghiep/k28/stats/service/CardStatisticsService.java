package com.do_an_tot_nghiep.k28.stats.service;

import com.do_an_tot_nghiep.k28.account.service.AccountService;
import com.do_an_tot_nghiep.k28.billing.service.EntitlementService;
import com.do_an_tot_nghiep.k28.common.exception.ApiException;
import com.do_an_tot_nghiep.k28.common.exception.ErrorCode;
import com.do_an_tot_nghiep.k28.learning.dto.DuBaoNgayResponse;
import com.do_an_tot_nghiep.k28.learning.entity.enums.TrangThaiTienDo;
import com.do_an_tot_nghiep.k28.stats.dto.CardStatsQuery;
import com.do_an_tot_nghiep.k28.stats.dto.CardStatsResponse;
import com.do_an_tot_nghiep.k28.stats.dto.TheoTrangThaiResponse;
import com.do_an_tot_nghiep.k28.stats.dto.TuHayQuenResponse;
import com.do_an_tot_nghiep.k28.stats.repository.CardStateCountRow;
import com.do_an_tot_nghiep.k28.stats.repository.StatisticsRepository;
import java.time.Clock;
import java.time.Instant;
import java.time.LocalDate;
import java.time.ZoneId;
import java.util.ArrayList;
import java.util.EnumMap;
import java.util.List;
import java.util.Map;
import java.util.TreeMap;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class CardStatisticsService {

    static final int NGUONG_THUOC_LAU = 21;
    static final int SO_NGAY_DU_BAO = 7;
    static final int SO_TU_HAY_QUEN = 10;
    private static final List<TrangThaiTienDo> TRANG_THAI_CO_HAN = List.of(
            TrangThaiTienDo.DANG_HOC, TrangThaiTienDo.ON_TAP, TrangThaiTienDo.HOC_LAI);

    private final Clock clock;
    private final AccountService accountService;
    private final StatisticsRepository statistics;
    private final EntitlementService entitlements;

    @Transactional(readOnly = true)
    public CardStatsResponse cards(Long userId, CardStatsQuery query) {
        Long boTheId = query.deckId();
        int soNgay = query.soNgay() == null ? SO_NGAY_DU_BAO : query.soNgay();
        if (boTheId != null && !statistics.ownsDeck(userId, boTheId)) {
            throw new ApiException(ErrorCode.NOT_FOUND, "Không tìm thấy bộ thẻ");
        }
        if (boTheId != null || soNgay > SO_NGAY_DU_BAO) {
            entitlements.requireAdvancedStats(userId);
        }

        ZoneId zone = accountService.zoneOf(userId);
        LocalDate homNay = LocalDate.ofInstant(clock.instant(), zone);
        Instant batDau = homNay.atStartOfDay(zone).toInstant();
        Instant ngayMai = homNay.plusDays(1).atStartOfDay(zone).toInstant();
        Instant ketThuc = homNay.plusDays(soNgay + 1L).atStartOfDay(zone).toInstant();

        Map<LocalDate, Integer> theoNgay = new TreeMap<>();
        int quaHan = 0;
        int denHanHomNay = 0;
        for (Instant han : statistics.dueBefore(userId, boTheId, TRANG_THAI_CO_HAN, ketThuc)) {
            if (han.isBefore(batDau)) {
                quaHan++;
            } else if (han.isBefore(ngayMai)) {
                denHanHomNay++;
            } else {
                theoNgay.merge(LocalDate.ofInstant(han, zone), 1, Integer::sum);
            }
        }
        List<DuBaoNgayResponse> duBao = new ArrayList<>();
        for (int i = 1; i <= soNgay; i++) {
            LocalDate ngay = homNay.plusDays(i);
            duBao.add(new DuBaoNgayResponse(ngay, theoNgay.getOrDefault(ngay, 0)));
        }

        List<TuHayQuenResponse> tuHayQuen = entitlements.hasAdvancedStats(userId)
                ? statistics.forgottenCards(userId, boTheId, PageRequest.ofSize(SO_TU_HAY_QUEN)).stream()
                        .map(row -> new TuHayQuenResponse(String.valueOf(row.theId()), row.tu(), row.nghiaVi(),
                                String.valueOf(row.boTheId()), row.tenBo(), Math.toIntExact(row.soLanQuen())))
                        .toList()
                : null;

        return new CardStatsResponse(
                zone.getId(),
                boTheId == null ? null : String.valueOf(boTheId),
                Math.toIntExact(statistics.countCards(userId, boTheId)),
                NGUONG_THUOC_LAU,
                states(statistics.cardStates(userId, boTheId, NGUONG_THUOC_LAU)),
                quaHan,
                denHanHomNay,
                duBao,
                tuHayQuen);
    }

    private TheoTrangThaiResponse states(List<CardStateCountRow> rows) {
        Map<TrangThaiTienDo, CardStateCountRow> byState = new EnumMap<>(TrangThaiTienDo.class);
        rows.forEach(row -> byState.put(row.trangThai(), row));
        CardStateCountRow onTap = byState.get(TrangThaiTienDo.ON_TAP);
        int thuocLau = onTap == null ? 0 : Math.toIntExact(onTap.soThuocLau());
        return new TheoTrangThaiResponse(
                count(byState, TrangThaiTienDo.MOI),
                count(byState, TrangThaiTienDo.DANG_HOC),
                count(byState, TrangThaiTienDo.HOC_LAI),
                count(byState, TrangThaiTienDo.ON_TAP) - thuocLau,
                thuocLau,
                count(byState, TrangThaiTienDo.TAM_NGUNG));
    }

    private int count(Map<TrangThaiTienDo, CardStateCountRow> byState, TrangThaiTienDo trangThai) {
        CardStateCountRow row = byState.get(trangThai);
        return row == null ? 0 : Math.toIntExact(row.soThe());
    }
}
