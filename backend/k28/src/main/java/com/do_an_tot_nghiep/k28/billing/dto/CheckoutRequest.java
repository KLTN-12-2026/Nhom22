package com.do_an_tot_nghiep.k28.billing.dto;

import com.do_an_tot_nghiep.k28.billing.entity.enums.ChuKy;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record CheckoutRequest(
        @NotBlank(message = "Không được để trống") @Size(max = 20, message = "Độ dài hoặc số lượng không hợp lệ ({min}–{max})") String goiMa,
        @NotNull(message = "Trường này là bắt buộc") ChuKy chuKy,
        @Size(max = 30, message = "Độ dài hoặc số lượng không hợp lệ ({min}–{max})") String maKhuyenMai
) {
}
