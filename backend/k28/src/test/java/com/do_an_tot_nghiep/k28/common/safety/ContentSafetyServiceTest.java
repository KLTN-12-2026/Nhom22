package com.do_an_tot_nghiep.k28.common.safety;

import static org.assertj.core.api.Assertions.assertThat;

import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.ValueSource;

class ContentSafetyServiceTest {

    private final ContentSafetyService safety = new ContentSafetyService();

    @ParameterizedTest
    @ValueSource(strings = {"đ.m", "d!t", "dmmmm", "vcl", "f*ck", "f**k", "What the fuck!", "Đụ Má Mày", "\u200Badmin"})
    void detectsProfanityAndFormatControls(String input) {
        assertThat(safety.isUnsuitable(input)).isTrue();
    }

    @ParameterizedTest
    @ValueSource(strings = {"assassin", "class assignment", "a can = cái lon", "Các em đóng góp", "Trần Minh Anh"})
    void allowsOrdinaryWordsAndNames(String input) {
        assertThat(safety.isUnsuitable(input)).isFalse();
    }
}
