package com.do_an_tot_nghiep.k28.learning.service;

import static org.assertj.core.api.Assertions.assertThat;

import com.do_an_tot_nghiep.k28.account.entity.enums.TrinhDo;
import com.do_an_tot_nghiep.k28.learning.entity.enums.ThuTuTuMoi;
import com.do_an_tot_nghiep.k28.learning.repository.NewCardRow;
import java.util.List;
import java.util.stream.IntStream;
import org.junit.jupiter.api.Test;

class NewCardSelectorTest {

    @Test
    void quotaFollowsSeventyTwentyTen() {
        assertThat(NewCardSelector.quota(10, NewCardSelector.band(TrinhDo.TRUNG_CAP))).containsExactly(7, 2, 1);
        assertThat(NewCardSelector.quota(10, NewCardSelector.band(TrinhDo.MOI_BAT_DAU))).containsExactly(8, 2, 0);
        assertThat(NewCardSelector.quota(10, NewCardSelector.band(TrinhDo.NANG_CAO))).containsExactly(9, 0, 1);
        assertThat(NewCardSelector.quota(5, NewCardSelector.band(TrinhDo.CO_BAN))).containsExactly(4, 1, 0);
        assertThat(NewCardSelector.quota(1, NewCardSelector.band(TrinhDo.CO_BAN))).containsExactly(1, 0, 0);
    }

    @Test
    void neverReturnsFewerCardsThanAvailableForAnyLevel() {
        List<NewCardRow> onlyEasy = IntStream.range(0, 6).mapToObj(i -> new NewCardRow((long) i, 1)).toList();

        for (TrinhDo trinhDo : TrinhDo.values()) {
            assertThat(NewCardSelector.select(onlyEasy, trinhDo, 4, ThuTuTuMoi.THEO_TRINH_DO)).hasSize(4);
        }
    }

    @Test
    void zeroLimitSelectsNothingAndMissingLevelKeepsDeckOrder() {
        List<NewCardRow> rows = List.of(new NewCardRow(1L, 5), new NewCardRow(2L, 1));

        assertThat(NewCardSelector.select(rows, TrinhDo.CO_BAN, 0, ThuTuTuMoi.THEO_TRINH_DO)).isEmpty();
        assertThat(NewCardSelector.select(rows, null, 2, ThuTuTuMoi.THEO_TRINH_DO))
                .extracting(NewCardSelector.Picked::theId).containsExactly(1L, 2L);
    }

    @Test
    void levelSuggestionNeedsStrictThresholds() {
        assertThat(LevelSuggestionService.propose(TrinhDo.CO_BAN, 30, 28)).contains(TrinhDo.TRUNG_CAP);
        assertThat(LevelSuggestionService.propose(TrinhDo.CO_BAN, 30, 27)).isEmpty();
        assertThat(LevelSuggestionService.propose(TrinhDo.CO_BAN, 30, 18)).isEmpty();
        assertThat(LevelSuggestionService.propose(TrinhDo.CO_BAN, 30, 17)).contains(TrinhDo.MOI_BAT_DAU);
        assertThat(LevelSuggestionService.propose(TrinhDo.NANG_CAO, 30, 30)).isEmpty();
        assertThat(LevelSuggestionService.propose(TrinhDo.MOI_BAT_DAU, 30, 0)).isEmpty();
    }
}
