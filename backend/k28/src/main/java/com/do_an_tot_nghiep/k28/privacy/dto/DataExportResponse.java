package com.do_an_tot_nghiep.k28.privacy.dto;

import java.time.Instant;
import java.util.List;
import java.util.Map;

public record DataExportResponse(
        int phienBan,
        String nguoiDungId,
        Instant xuatAt,
        int gioiHanDongMoiMuc,
        Map<String, Integer> soDong,
        List<String> catBot,
        Map<String, List<Map<String, Object>>> duLieu
) {
}
