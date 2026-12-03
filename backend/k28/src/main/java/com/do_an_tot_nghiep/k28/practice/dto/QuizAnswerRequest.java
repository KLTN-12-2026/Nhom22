package com.do_an_tot_nghiep.k28.practice.dto;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record QuizAnswerRequest(
        @NotNull @Min(0) Integer viTri,
        @NotBlank @Size(max = 200) String traLoi
) {
}
