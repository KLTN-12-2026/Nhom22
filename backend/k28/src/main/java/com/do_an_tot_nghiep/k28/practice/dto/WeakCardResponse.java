package com.do_an_tot_nghiep.k28.practice.dto;

import com.do_an_tot_nghiep.k28.practice.entity.enums.NhomLoi;
import java.time.Instant;

public record WeakCardResponse(
        String theId,
        String tu,
        String nghiaVi,
        long soLoi,
        NhomLoi nhomLoiChinh,
        Instant lanCuoiAt
) {
}
