package com.do_an_tot_nghiep.k28.admin.dto;

import com.do_an_tot_nghiep.k28.common.job.entity.enums.TrangThaiTacVu;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.Pattern;

public record AdminJobQuery(
        TrangThaiTacVu trangThai,

        @Pattern(regexp = "[A-Z0-9_]{1,30}", message = "Loại tác vụ không hợp lệ")
        String loai,

        @Min(value = 0, message = "page phải không âm")
        Integer page,

        @Min(value = 1, message = "size tối thiểu là 1")
        @Max(value = 100, message = "size tối đa là 100")
        Integer size
) {

    public AdminJobQuery {
        loai = loai == null || loai.isBlank() ? null : loai.strip();
        page = page == null ? 0 : page;
        size = size == null ? 20 : size;
    }
}
