package com.do_an_tot_nghiep.k28.learning.dto;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

public record PlacementAnswerRequest(
        @NotNull(message = "Thiếu thẻ")
        @Pattern(regexp = "[1-9][0-9]{0,17}", message = "ID thẻ không hợp lệ")
        String theId,
        @Size(max = 500, message = "Nghĩa tối đa 500 ký tự")
        String nghiaVi
) {
}
