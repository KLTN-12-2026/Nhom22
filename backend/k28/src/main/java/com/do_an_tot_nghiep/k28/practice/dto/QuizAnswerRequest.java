package com.do_an_tot_nghiep.k28.practice.dto;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record QuizAnswerRequest(
        @NotNull(message = "Trường này là bắt buộc") @Min(value = 0, message = "Giá trị tối thiểu là {value}") Integer viTri,
        @NotBlank(message = "Không được để trống") @Size(max = 200, message = "Độ dài hoặc số lượng không hợp lệ ({min}–{max})") String traLoi
) {
}
