package com.do_an_tot_nghiep.k28.learning.service;

import com.do_an_tot_nghiep.k28.account.service.AccountService;
import com.do_an_tot_nghiep.k28.billing.service.EntitlementService;
import com.do_an_tot_nghiep.k28.common.exception.ApiException;
import com.do_an_tot_nghiep.k28.common.exception.ErrorCode;
import com.do_an_tot_nghiep.k28.learning.dto.ExamGoalRequest;
import com.do_an_tot_nghiep.k28.learning.dto.ExamGoalResponse;
import com.do_an_tot_nghiep.k28.learning.entity.MucTieuThi;
import com.do_an_tot_nghiep.k28.learning.entity.enums.KyThi;
import com.do_an_tot_nghiep.k28.learning.repository.MucTieuThiRepository;
import java.time.Clock;
import java.time.LocalDate;
import java.time.ZoneId;
import java.time.temporal.ChronoUnit;
import java.util.Optional;
import lombok.RequiredArgsConstructor;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class ExamGoalService {

    public static final int SO_NGAY_TOC_DO = 14;
    static final int SO_NAM_TOI_DA = 3;

    private final MucTieuThiRepository goals;
    private final CardProgressService progress;
    private final AccountService accounts;
    private final EntitlementService entitlements;
    private final Clock clock;

    @Transactional(readOnly = true)
    public Optional<ExamGoalResponse> get(Long userId) {
        return goals.findByNguoiDungId(userId).map(goal -> toResponse(userId, goal));
    }

    @Transactional
    public ExamGoalResponse put(Long userId, ExamGoalRequest request) {
        ZoneId zone = accounts.zoneOf(userId);
        LocalDate homNay = LocalDate.now(clock.withZone(zone));
        if (!request.ngayThi().isAfter(homNay)) {
            throw new ApiException(ErrorCode.VALIDATION_FAILED, "ngayThi", "Ngày thi phải sau hôm nay");
        }
        if (request.ngayThi().isAfter(homNay.plusYears(SO_NAM_TOI_DA))) {
            throw new ApiException(ErrorCode.VALIDATION_FAILED, "ngayThi",
                    "Ngày thi tối đa " + SO_NAM_TOI_DA + " năm kể từ hôm nay");
        }
        MucTieuThi goal = goals.findByNguoiDungId(userId).orElseGet(() -> MucTieuThi.moi(userId));
        goal.datLai(KyThi.valueOf(request.kyThi()), request.diemMucTieu(), request.ngayThi(), request.soTuMucTieu());
        try {
            goal = goals.saveAndFlush(goal);
        } catch (DataIntegrityViolationException e) {
            throw new ApiException(ErrorCode.CONFLICT, "Mục tiêu vừa được cập nhật ở nơi khác, hãy tải lại");
        }
        return toResponse(userId, goal);
    }

    @Transactional
    public void delete(Long userId) {
        goals.findByNguoiDungId(userId).ifPresent(goals::delete);
    }

    private ExamGoalResponse toResponse(Long userId, MucTieuThi goal) {
        ZoneId zone = accounts.zoneOf(userId);
        LocalDate homNay = LocalDate.now(clock.withZone(zone));
        long daHoc = progress.learnedCardCount(userId);
        long conLai = Math.max(0, goal.getSoTuMucTieu() - daHoc);
        long soNgay = ChronoUnit.DAYS.between(homNay, goal.getNgayThi());
        boolean daQua = soNgay <= 0;
        Integer moiNgay = daQua ? null : (int) Math.ceil((double) conLai / soNgay);
        boolean coDuBao = entitlements.hasPersonalization(userId);
        Double tocDo = null;
        LocalDate duKien = null;
        Boolean kipHan = null;
        if (coDuBao) {
            long moi = progress.firstReviewedSince(userId,
                    homNay.minusDays(SO_NGAY_TOC_DO - 1L).atStartOfDay(zone).toInstant());
            double perDay = (double) moi / SO_NGAY_TOC_DO;
            tocDo = Math.round(perDay * 10) / 10.0;
            if (conLai == 0) {
                duKien = homNay;
            } else if (perDay > 0) {
                duKien = homNay.plusDays((long) Math.ceil(conLai / perDay));
            }
            kipHan = conLai == 0 || (duKien != null && !duKien.isAfter(goal.getNgayThi()));
        }
        return new ExamGoalResponse(goal.getKyThi(), goal.getDiemMucTieu(), goal.getNgayThi(), goal.getSoTuMucTieu(),
                daHoc, conLai, Math.max(0, soNgay), daQua, moiNgay, coDuBao, tocDo, duKien, kipHan, goal.getVersion());
    }
}
