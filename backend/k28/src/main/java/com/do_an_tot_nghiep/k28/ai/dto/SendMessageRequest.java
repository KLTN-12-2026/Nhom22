package com.do_an_tot_nghiep.k28.ai.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record SendMessageRequest(
        @NotBlank(message = "Nhập tin nhắn")
        @Size(max = 500, message = "Tin nhắn tối đa 500 ký tự")
        String noiDung
) {
}
