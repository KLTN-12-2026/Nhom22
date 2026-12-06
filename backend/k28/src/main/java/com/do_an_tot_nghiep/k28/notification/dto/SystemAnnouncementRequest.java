package com.do_an_tot_nghiep.k28.notification.dto;

import com.do_an_tot_nghiep.k28.notification.entity.enums.MucDoThongBao;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import java.time.Instant;

public record SystemAnnouncementRequest(
        @NotBlank(message = "Không được để trống") @Size(max = 200, message = "Độ dài hoặc số lượng không hợp lệ ({min}–{max})") String tieuDe,
        @NotBlank(message = "Không được để trống") @Size(max = 2000, message = "Độ dài hoặc số lượng không hợp lệ ({min}–{max})") String noiDung,
        @NotNull(message = "Trường này là bắt buộc") MucDoThongBao mucDo,
        @Size(max = 300, message = "Độ dài hoặc số lượng không hợp lệ ({min}–{max})") @Pattern(regexp = "^/(?!/).*", message = "Liên kết phải là đường dẫn nội bộ bắt đầu bằng /")
        String lienKet,
        @NotNull(message = "Trường này là bắt buộc") Instant batDauAt,
        Instant ketThucAt,
        @NotNull(message = "Chọn trạng thái hiển thị") Boolean hienThi,
        Long version
) {
}
