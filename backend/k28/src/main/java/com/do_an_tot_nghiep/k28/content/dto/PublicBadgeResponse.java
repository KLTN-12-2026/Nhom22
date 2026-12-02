package com.do_an_tot_nghiep.k28.content.dto;

import com.do_an_tot_nghiep.k28.engagement.entity.enums.BieuTuong;
import com.do_an_tot_nghiep.k28.engagement.entity.enums.MauSac;
import java.time.Instant;

public record PublicBadgeResponse(
        String ma,
        String ten,
        String moTa,
        BieuTuong bieuTuong,
        MauSac mauSac,
        Instant nhanAt
) {
}
