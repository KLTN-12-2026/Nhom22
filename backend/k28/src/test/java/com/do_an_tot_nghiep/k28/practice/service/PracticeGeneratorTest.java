package com.do_an_tot_nghiep.k28.practice.service;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import com.do_an_tot_nghiep.k28.common.exception.ApiException;
import com.do_an_tot_nghiep.k28.content.dto.StudyCardResponse;
import com.do_an_tot_nghiep.k28.practice.entity.enums.LoaiBai;
import java.util.ArrayList;
import java.util.List;
import java.util.Random;
import org.junit.jupiter.api.Test;

class PracticeGeneratorTest {

    private final PracticeGenerator generator = new PracticeGenerator(new Random(7));

    @Test
    void tc11_blankHidesEveryOccurrenceOfTheWord() {
        StudyCardResponse card = card("1", "art", "Art lovers buy art at the art fair.");

        PracticeGenerator.Draft draft = generator.generate(
                LoaiBai.DIEN_CHO_TRONG, 5, List.of(card), List.of(card), List.of()).getFirst();

        assertThat((String) draft.deBai().get("cau")).isEqualTo("_____ lovers buy _____ at the _____ fair.");
        assertThat(draft.dapAn().get("noiDung")).isEqualTo("Art");
    }

    @Test
    void tc11_blankAcceptsInflectionButNotOtherWordsWithSamePrefix() {
        StudyCardResponse plural = card("1", "art", "This article is about modern arts.");

        PracticeGenerator.Draft draft = generator.generate(
                LoaiBai.DIEN_CHO_TRONG, 5, List.of(plural), List.of(plural), List.of()).getFirst();

        assertThat((String) draft.deBai().get("cau")).isEqualTo("This article is about modern _____.");
        assertThat(draft.dapAn().get("noiDung")).isEqualTo("arts");
    }

    @Test
    void tc11_prefixOfAnotherWordIsNotABlank() {
        StudyCardResponse card = card("1", "art", "This article is long.");

        assertThatThrownBy(() -> generator.generate(
                LoaiBai.DIEN_CHO_TRONG, 5, List.of(card), List.of(card), List.of()))
                .isInstanceOf(ApiException.class);
    }

    @Test
    void fr07_distractorsPreferSamePartOfSpeech() {
        List<StudyCardResponse> distract = new ArrayList<>();
        for (int i = 1; i <= 4; i++) {
            distract.add(typed(String.valueOf(i), "verb" + i, "verb"));
        }
        for (int i = 5; i <= 24; i++) {
            distract.add(typed(String.valueOf(i), "noun" + i, "noun"));
        }

        PracticeGenerator.Draft draft = generator.generate(
                LoaiBai.CHON_TU, 5, List.of(distract.getFirst()), distract, List.of()).getFirst();

        assertThat(draft.phuongAn()).extracting(option -> option.get("noiDung"))
                .containsExactlyInAnyOrder("verb1", "verb2", "verb3", "verb4");
    }

    private StudyCardResponse typed(String id, String tu, String tuLoai) {
        return new StudyCardResponse(id, "10", tu, tuLoai, null, "nghĩa " + id, null, null, null, null, null, 0L);
    }

    private StudyCardResponse card(String id, String tu, String viDuEn) {
        return new StudyCardResponse(id, "10", tu, "noun", null, "nghệ thuật", viDuEn, null,
                null, null, null, 0L);
    }
}
