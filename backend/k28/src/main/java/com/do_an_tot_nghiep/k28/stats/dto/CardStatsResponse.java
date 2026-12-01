package com.do_an_tot_nghiep.k28.stats.dto;

import com.do_an_tot_nghiep.k28.learning.dto.DuBaoNgayResponse;
import java.util.List;

public record CardStatsResponse(
        String muiGio,
        String boTheId,
        int tongThe,
        int nguongThuocLau,
        TheoTrangThaiResponse theoTrangThai,
        int quaHan,
        int denHanHomNay,
        List<DuBaoNgayResponse> duBao,
        List<TuHayQuenResponse> tuHayQuen
) {
}
