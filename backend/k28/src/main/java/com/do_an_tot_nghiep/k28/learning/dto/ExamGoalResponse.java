package com.do_an_tot_nghiep.k28.learning.dto;

import com.do_an_tot_nghiep.k28.learning.entity.enums.KyThi;
import java.time.LocalDate;

public record ExamGoalResponse(
        KyThi kyThi,
        String diemMucTieu,
        LocalDate ngayThi,
        int soTuMucTieu,
        long soTuDaHoc,
        long soTuConLai,
        long soNgayConLai,
        boolean daQuaNgayThi,
        Integer soTuMoiNgayCan,
        boolean coDuBao,
        Double tocDoHienTai,
        LocalDate ngayDuKienDat,
        Boolean kipHan,
        Long version
) {
}
