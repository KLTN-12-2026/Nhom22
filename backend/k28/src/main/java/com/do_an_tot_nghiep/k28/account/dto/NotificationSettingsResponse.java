package com.do_an_tot_nghiep.k28.account.dto;

import com.fasterxml.jackson.annotation.JsonFormat;
import java.time.LocalTime;
import java.util.List;

public record NotificationSettingsResponse(
        boolean nhanTrongUngDung,
        boolean nhanEmail,
        boolean nhacHoc,
        @JsonFormat(pattern = "HH:mm")
        LocalTime gioNhac,
        List<Integer> mocNhac,
        Long version
) {
}
