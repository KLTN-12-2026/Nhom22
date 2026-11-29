package com.do_an_tot_nghiep.k28.ai.dto;

import jakarta.validation.constraints.Size;

public record StartConversationRequest(
        @Size(max = 100, message = "Chủ đề tối đa 100 ký tự")
        String chuDe
) {
}
