package com.do_an_tot_nghiep.k28.ai.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record MucQuestionRequest(
        @NotBlank(message = "Không được để trống") @Size(max = 500, message = "Độ dài hoặc số lượng không hợp lệ ({min}–{max})") String cauHoi,
        @Size(max = 100, message = "Độ dài hoặc số lượng không hợp lệ ({min}–{max})") String tu,
        @Size(max = 1000, message = "Độ dài hoặc số lượng không hợp lệ ({min}–{max})") String nguCanh
) {
}
