package com.do_an_tot_nghiep.k28.learning.dto;

import com.do_an_tot_nghiep.k28.account.entity.enums.TrinhDo;

public record GoiYTrinhDoResponse(
        TrinhDo trinhDo,
        TrinhDo trinhDoDeXuat,
        int soLuot,
        int soNho,
        int soNgay
) {
}
