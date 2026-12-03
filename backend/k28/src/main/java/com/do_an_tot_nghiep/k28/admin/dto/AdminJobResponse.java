package com.do_an_tot_nghiep.k28.admin.dto;

import com.do_an_tot_nghiep.k28.common.job.entity.enums.TrangThaiTacVu;
import java.time.Instant;
import java.util.Map;

public record AdminJobResponse(
        String id,
        String loai,
        TrangThaiTacVu trangThai,
        int retryCount,
        int maxRetry,
        Instant nextRunAt,
        String khoaBoi,
        Instant khoaDenAt,
        boolean quaHanKhoa,
        String maLoi,
        Map<String, String> thamChieu,
        Instant createdAt,
        Instant updatedAt,
        boolean chayLaiDuoc
) {
}
