package com.do_an_tot_nghiep.k28.admin.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record RetryJobRequest(

        @NotBlank(message = "Nhập lý do từ 10 đến 500 ký tự")
        @Size(min = 10, max = 500, message = "Nhập lý do từ 10 đến 500 ký tự")
        String lyDo
) {

    public RetryJobRequest {
        lyDo = lyDo == null ? null : lyDo.strip();
    }
}
