package com.do_an_tot_nghiep.k28.learning.dto;

import com.do_an_tot_nghiep.k28.account.entity.enums.TrinhDo;
import jakarta.validation.constraints.NotNull;

public record LevelDecisionRequest(
        @NotNull(message = "Thiếu trình độ được gợi ý") TrinhDo trinhDoDeXuat,
        @NotNull(message = "Chọn đồng ý hoặc từ chối") Boolean dongY
) {
}
