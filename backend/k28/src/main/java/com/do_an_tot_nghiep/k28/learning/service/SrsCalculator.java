package com.do_an_tot_nghiep.k28.learning.service;

import com.do_an_tot_nghiep.k28.learning.entity.enums.DanhGia;
import com.do_an_tot_nghiep.k28.learning.entity.enums.TrangThaiTienDo;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.Duration;
import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.EnumMap;
import java.util.Map;
import java.util.Objects;

public final class SrsCalculator {

    public static final String VERSION = "SM2-VN-7";

    private static final BigDecimal EF_BONUS = new BigDecimal("0.10");
    private static final BigDecimal EF_BASE = new BigDecimal("0.08");
    private static final BigDecimal EF_STEP = new BigDecimal("0.02");
    private static final BigDecimal HARD_FACTOR = new BigDecimal("1.2");
    private static final BigDecimal EASY_FACTOR = new BigDecimal("1.3");
    private static final int SECOND_REVIEW_DAYS = 6;
    public static final int KNOWN_INTERVAL_DAYS = 30;
    private static final int KNOWN_STREAK = 2;
    static final Duration EARLY_TOLERANCE = Duration.ofHours(12);
    private static final Duration STEP_TOLERANCE = Duration.ofMinutes(9);

    public SrsState calculate(SrsState previous, DanhGia rating, Instant now) {
        Objects.requireNonNull(previous, "Trạng thái tiến độ cũ không được null");
        Objects.requireNonNull(rating, "Mức đánh giá không được null");
        Objects.requireNonNull(now, "Thời điểm trả lời không được null");
        return switch (previous.trangThai()) {
            case MOI, DANG_HOC -> isTooSoon(previous, rating, now) ? previous : learn(previous, rating, now);
            case ON_TAP -> review(previous, rating, now);
            case HOC_LAI -> isTooSoon(previous, rating, now) ? previous : relearn(previous, rating, now);
            case TAM_NGUNG -> throw new IllegalArgumentException("Không thể đánh giá thẻ đang tạm ngưng");
        };
    }

    public SrsState alreadyKnown(SrsState previous, Instant now) {
        return new SrsState(
                TrangThaiTienDo.ON_TAP, 0, previous.ef(), KNOWN_INTERVAL_DAYS,
                Math.max(KNOWN_STREAK, previous.chuoiThanhCong()), previous.soLanQuen(),
                now.plus(Duration.ofDays(KNOWN_INTERVAL_DAYS)));
    }

    public SrsState calculateSelfAccepted(SrsState previous, Instant now) {
        if (previous.trangThai() == TrangThaiTienDo.DANG_HOC && !isTooSoon(previous, DanhGia.KHO, now)) {
            return learning(previous, previous.buocHoc(), afterMinutes(now, previous.buocHoc() == 1 ? 10 : 5));
        }
        if (previous.trangThai() != TrangThaiTienDo.ON_TAP || isEarly(previous, now)) {
            return calculate(previous, DanhGia.KHO, now);
        }
        return new SrsState(
                TrangThaiTienDo.ON_TAP, 0, previous.ef(), previous.khoangOnNgay(), previous.chuoiThanhCong(),
                previous.soLanQuen(), afterDays(now, previous.khoangOnNgay()));
    }

    public boolean isTooSoon(SrsState previous, DanhGia rating, Instant now) {
        return (previous.trangThai() == TrangThaiTienDo.DANG_HOC || previous.trangThai() == TrangThaiTienDo.HOC_LAI)
                && rating != DanhGia.QUEN
                && previous.hanOnAt() != null
                && now.isBefore(stepOpensAt(previous.hanOnAt()));
    }

    public Instant stepOpensAt(Instant hanOnAt) {
        return hanOnAt.minus(STEP_TOLERANCE);
    }

    public Map<DanhGia, Long> preview(SrsState state, Instant now) {
        if (state.trangThai() == TrangThaiTienDo.TAM_NGUNG) {
            return Map.of();
        }
        Instant at = state.trangThai() != TrangThaiTienDo.ON_TAP && state.hanOnAt() != null && state.hanOnAt().isAfter(now)
                ? state.hanOnAt()
                : now;
        Map<DanhGia, Long> seconds = new EnumMap<>(DanhGia.class);
        for (DanhGia rating : DanhGia.values()) {
            seconds.put(rating, Duration.between(at, calculate(state, rating, at).hanOnAt()).toSeconds());
        }
        return seconds;
    }

    private SrsState learn(SrsState previous, DanhGia rating, Instant now) {
        boolean secondStep = previous.buocHoc() == 1;
        return switch (rating) {
            case QUEN -> learning(previous, 0, afterMinutes(now, 1));
            case KHO -> hard(previous, now);
            case NHO -> secondStep
                    ? graduated(previous, 1, now)
                    : learning(previous, 1, afterMinutes(now, 10));
            case DE -> graduated(previous, 4, now);
        };
    }

    private SrsState hard(SrsState previous, Instant now) {
        if (previous.trangThai() == TrangThaiTienDo.MOI) {
            return learning(previous, 0, afterMinutes(now, 5));
        }
        return previous.buocHoc() == 1
                ? graduated(previous, 1, now)
                : learning(previous, 1, afterMinutes(now, 10));
    }

    private SrsState review(SrsState previous, DanhGia rating, Instant now) {
        if (rating != DanhGia.QUEN && isEarly(previous, now)) {
            return previous;
        }
        BigDecimal ef = nextEf(previous.ef(), rating);
        int interval = previous.khoangOnNgay();
        return switch (rating) {
            case QUEN -> new SrsState(
                    TrangThaiTienDo.HOC_LAI, 0, ef, 0, 0,
                    previous.soLanQuen() + 1, afterMinutes(now, 10));
            case KHO -> scheduled(previous, ef, grow(interval, HARD_FACTOR), now);
            case NHO -> scheduled(previous, ef,
                    previous.chuoiThanhCong() == 1 ? SECOND_REVIEW_DAYS : grow(interval, ef), now);
            case DE -> scheduled(previous, ef,
                    previous.chuoiThanhCong() == 1
                            ? grow(SECOND_REVIEW_DAYS, EASY_FACTOR)
                            : grow(interval, ef.multiply(EASY_FACTOR)), now);
        };
    }

    private boolean isEarly(SrsState previous, Instant now) {
        return now.plus(EARLY_TOLERANCE).isBefore(previous.hanOnAt());
    }

    private SrsState relearn(SrsState previous, DanhGia rating, Instant now) {
        return switch (rating) {
            case QUEN -> relearning(previous, afterMinutes(now, 1));
            case KHO -> relearning(previous, afterMinutes(now, 10));
            case NHO -> graduated(previous, 1, now);
            case DE -> graduated(previous, 2, now);
        };
    }

    private SrsState learning(SrsState previous, int step, Instant due) {
        return new SrsState(
                TrangThaiTienDo.DANG_HOC, step, previous.ef(), 0, 0, previous.soLanQuen(), due);
    }

    private SrsState relearning(SrsState previous, Instant due) {
        return new SrsState(
                TrangThaiTienDo.HOC_LAI, 0, previous.ef(), 0, 0, previous.soLanQuen(), due);
    }

    private SrsState graduated(SrsState previous, int days, Instant now) {
        return new SrsState(
                TrangThaiTienDo.ON_TAP, 0, previous.ef(), days, 1,
                previous.soLanQuen(), afterDays(now, days));
    }

    private SrsState scheduled(SrsState previous, BigDecimal ef, int days, Instant now) {
        return new SrsState(
                TrangThaiTienDo.ON_TAP, 0, ef, days, previous.chuoiThanhCong() + 1,
                previous.soLanQuen(), afterDays(now, days));
    }

    private BigDecimal nextEf(BigDecimal ef, DanhGia rating) {
        BigDecimal gap = BigDecimal.valueOf(5 - quality(rating));
        BigDecimal penalty = gap.multiply(EF_BASE.add(gap.multiply(EF_STEP)));
        BigDecimal next = ef.add(EF_BONUS).subtract(penalty).setScale(2, RoundingMode.HALF_UP);
        return next.max(SrsState.MIN_EF);
    }

    private int quality(DanhGia rating) {
        return switch (rating) {
            case QUEN -> 1;
            case KHO -> 3;
            case NHO -> 4;
            case DE -> 5;
        };
    }

    private int grow(int interval, BigDecimal factor) {
        int rounded = BigDecimal.valueOf(interval)
                .multiply(factor)
                .setScale(0, RoundingMode.HALF_UP)
                .intValueExact();
        return Math.min(SrsState.MAX_INTERVAL_DAYS, Math.max(interval + 1, rounded));
    }

    private Instant afterMinutes(Instant now, long minutes) {
        return now.plus(Duration.ofMinutes(minutes));
    }

    private Instant afterDays(Instant now, long days) {
        return now.plus(days, ChronoUnit.DAYS);
    }
}