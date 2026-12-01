package com.do_an_tot_nghiep.k28.stats.dto;

import jakarta.validation.constraints.DecimalMax;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.Pattern;

public record CardStatsQuery(
        @Pattern(regexp = "[1-9][0-9]{0,18}", message = "ID bộ thẻ không hợp lệ")
        @DecimalMax(value = "9223372036854775807", message = "ID bộ thẻ không hợp lệ")
        String boTheId,

        @Min(value = 1, message = "Số ngày dự báo từ 1 đến 30")
        @Max(value = 30, message = "Số ngày dự báo từ 1 đến 30")
        Integer soNgay
) {

    public CardStatsQuery {
        boTheId = boTheId == null || boTheId.isBlank() ? null : boTheId.strip();
    }

    public Long deckId() {
        return boTheId == null ? null : Long.valueOf(boTheId);
    }
}
