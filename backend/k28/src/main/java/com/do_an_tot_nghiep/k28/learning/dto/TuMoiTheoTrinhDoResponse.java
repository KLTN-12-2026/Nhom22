package com.do_an_tot_nghiep.k28.learning.dto;

import com.do_an_tot_nghiep.k28.account.entity.enums.TrinhDo;

public record TuMoiTheoTrinhDoResponse(
        TrinhDo trinhDo,
        int soDungTam,
        int soThuThach,
        int soOnNhe,
        int soBuMuc
) {
}
