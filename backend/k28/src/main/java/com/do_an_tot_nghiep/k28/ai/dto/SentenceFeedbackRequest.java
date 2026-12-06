package com.do_an_tot_nghiep.k28.ai.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record SentenceFeedbackRequest(
        @NotBlank(message = "Không được để trống") @Size(max = 100, message = "Độ dài hoặc số lượng không hợp lệ ({min}–{max})") String tu,
        @NotBlank(message = "Không được để trống") @Size(max = 500, message = "Độ dài hoặc số lượng không hợp lệ ({min}–{max})") String cau
) {
}
