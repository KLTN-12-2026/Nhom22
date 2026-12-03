package com.do_an_tot_nghiep.k28.notification.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record PushSubscriptionRequest(
        @NotBlank(message = "Thiếu địa chỉ nhận thông báo")
        @Size(max = 1000, message = "Địa chỉ nhận thông báo quá dài")
        String endpoint
) {
}
