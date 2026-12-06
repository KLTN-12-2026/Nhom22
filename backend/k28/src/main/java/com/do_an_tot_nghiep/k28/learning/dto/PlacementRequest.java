package com.do_an_tot_nghiep.k28.learning.dto;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import java.util.List;

public record PlacementRequest(
        @NotEmpty(message = "Chưa có câu trả lời nào")
        @Size(max = 10, message = "Tối đa 10 câu")
        List<@NotNull(message = "Trường này là bắt buộc") @Valid PlacementAnswerRequest> traLoi
) {
}
