package com.do_an_tot_nghiep.k28.account.dto;

import java.time.LocalTime;
import java.util.List;

public record ReminderTarget(
        Long id,
        String email,
        String tenHienThi,
        String muiGio,
        LocalTime gioNhac,
        List<Integer> mocNhac,
        boolean nhanTrongUngDung,
        boolean nhanEmail
) {
}
