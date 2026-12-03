package com.do_an_tot_nghiep.k28.learning.dto;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;

public record KnownCardRequest(
        @NotNull(message = "Thiếu thẻ")
        @Pattern(regexp = "[1-9][0-9]{0,17}", message = "ID thẻ không hợp lệ")
        String theId
) {
}
