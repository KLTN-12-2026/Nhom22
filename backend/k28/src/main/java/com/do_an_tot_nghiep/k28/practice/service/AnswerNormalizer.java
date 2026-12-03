package com.do_an_tot_nghiep.k28.practice.service;

import java.text.Normalizer;
import java.util.Arrays;
import java.util.Locale;
import java.util.regex.Pattern;
import java.util.stream.Stream;

public final class AnswerNormalizer {

    private static final int TOI_THIEU_KY_TU = 5;

    private static final Pattern NHAY = Pattern.compile("[\\u2018\\u2019\\u0060\\u00B4]");
    private static final Pattern GACH_NOI = Pattern.compile("[\\u2010\\u2011]");
    private static final Pattern NGOAC = Pattern.compile("\\([^)]*\\)");
    private static final Pattern DAU_CUOI = Pattern.compile("[\\s.!?]+$");
    private static final Pattern KHOANG_TRANG = Pattern.compile("\\s+", Pattern.UNICODE_CHARACTER_CLASS);

    private AnswerNormalizer() {
    }

    public static boolean matches(String expected, String given) {
        return distance(expected, given) == 0;
    }

    public static boolean nearMiss(String expected, String given) {
        String got = bare(given);
        return !got.isEmpty() && variants(expected)
                .anyMatch(value -> value.equals(got) || isTypo(value, got));
    }

    private static boolean isTypo(String expected, String got) {
        return expected.length() >= TOI_THIEU_KY_TU
                && expected.charAt(0) == got.charAt(0)
                && PracticeGrader.distance(got, expected) == 1;
    }

    private static int distance(String expected, String given) {
        String got = bare(given);
        if (got.isEmpty()) {
            return Integer.MAX_VALUE;
        }
        return variants(expected)
                .mapToInt(value -> PracticeGrader.distance(got, value))
                .min()
                .orElse(Integer.MAX_VALUE);
    }

    private static Stream<String> variants(String expected) {
        return Stream.concat(Stream.of(expected), Arrays.stream(expected.split("[/;]")))
                .flatMap(value -> Stream.of(value, NGOAC.matcher(value).replaceAll(" ")))
                .map(AnswerNormalizer::bare)
                .filter(value -> !value.isEmpty());
    }

    private static String bare(String value) {
        return DAU_CUOI.matcher(normalize(value)).replaceAll("");
    }

    static String normalize(String value) {
        if (value == null) {
            return "";
        }
        String text = Normalizer.normalize(value, Normalizer.Form.NFC);
        text = NHAY.matcher(text).replaceAll("'");
        text = GACH_NOI.matcher(text).replaceAll("-");
        return KHOANG_TRANG.matcher(text).replaceAll(" ").strip().toLowerCase(Locale.ROOT);
    }
}
