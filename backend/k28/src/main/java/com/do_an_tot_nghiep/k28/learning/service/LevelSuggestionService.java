package com.do_an_tot_nghiep.k28.learning.service;

import com.do_an_tot_nghiep.k28.account.dto.LevelState;
import com.do_an_tot_nghiep.k28.account.entity.enums.TrinhDo;
import com.do_an_tot_nghiep.k28.account.service.SettingsService;
import com.do_an_tot_nghiep.k28.common.exception.ApiException;
import com.do_an_tot_nghiep.k28.common.exception.ErrorCode;
import com.do_an_tot_nghiep.k28.learning.dto.GoiYTrinhDoResponse;
import com.do_an_tot_nghiep.k28.learning.dto.LevelDecisionRequest;
import com.do_an_tot_nghiep.k28.learning.entity.enums.DanhGia;
import com.do_an_tot_nghiep.k28.learning.repository.LichSuOnRepository;
import java.time.Clock;
import java.time.Duration;
import java.time.Instant;
import java.util.Optional;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class LevelSuggestionService {

    static final int SO_NGAY = 14;
    static final int LUOT_TOI_THIEU = 30;
    static final int PHAN_TRAM_TANG = 90;
    static final int PHAN_TRAM_GIAM = 60;

    private final Clock clock;
    private final SettingsService settingsService;
    private final LichSuOnRepository history;

    @Transactional
    public Optional<GoiYTrinhDoResponse> suggest(Long userId) {
        Instant now = clock.instant();
        LevelState state = settingsService.levelState(userId);
        Duration window = Duration.ofDays(SO_NGAY);
        if (state.trinhDo() == null
                || state.tuChoiDeXuatAt() != null && now.isBefore(state.tuChoiDeXuatAt().plus(window))) {
            return Optional.empty();
        }
        Instant since = now.minus(window);
        if (state.trinhDoDoiAt() != null && state.trinhDoDoiAt().isAfter(since)) {
            since = state.trinhDoDoiAt();
        }
        long total = history.countSince(userId, since);
        if (total < LUOT_TOI_THIEU) {
            return Optional.empty();
        }
        long remembered = total - history.countRatedSince(userId, since, DanhGia.QUEN);
        return propose(state.trinhDo(), total, remembered)
                .map(next -> new GoiYTrinhDoResponse(
                        state.trinhDo(), next, (int) total, (int) remembered, SO_NGAY));
    }

    @Transactional
    public void decide(Long userId, LevelDecisionRequest request) {
        GoiYTrinhDoResponse current = suggest(userId)
                .filter(found -> found.trinhDoDeXuat() == request.trinhDoDeXuat())
                .orElseThrow(() -> new ApiException(
                        ErrorCode.BUSINESS_RULE, "Gợi ý này không còn hiệu lực, hãy tải lại trang"));
        if (request.dongY()) {
            settingsService.changeLevel(userId, current.trinhDoDeXuat());
        } else {
            settingsService.declineLevelSuggestion(userId);
        }
    }

    static Optional<TrinhDo> propose(TrinhDo current, long total, long remembered) {
        TrinhDo[] levels = TrinhDo.values();
        if (remembered * 100 > total * PHAN_TRAM_TANG && current.ordinal() < levels.length - 1) {
            return Optional.of(levels[current.ordinal() + 1]);
        }
        if (remembered * 100 < total * PHAN_TRAM_GIAM && current.ordinal() > 0) {
            return Optional.of(levels[current.ordinal() - 1]);
        }
        return Optional.empty();
    }
}
