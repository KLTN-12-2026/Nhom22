package com.do_an_tot_nghiep.k28.admin.dto;

import com.do_an_tot_nghiep.k28.common.job.entity.enums.TrangThaiTacVu;
import java.time.Instant;
import java.util.List;

public record AdminJobSummaryResponse(
        List<TrangThaiCount> theoTrangThai,
        List<LoaiCount> theoLoai,
        long quaHanKhoa,
        Instant capNhatAt
) {

    public record TrangThaiCount(TrangThaiTacVu trangThai, long soLuong) {
    }

    public record LoaiCount(String loai, long tong, long loi, long khongXacDinh) {
    }
}
