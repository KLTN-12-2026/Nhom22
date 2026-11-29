package com.do_an_tot_nghiep.k28.practice.dto;

import com.do_an_tot_nghiep.k28.ai.entity.enums.TrangThaiYeuCauAi;
import java.time.Instant;
import java.util.List;

public record PersonalReviewResponse(
        int soNgay,
        Instant tuNgay,
        Instant tuanBatDau,
        List<NhomLoiCountResponse> nhomLoi,
        List<WeakCardResponse> theYeu,
        List<ConfusingPairResponse> capNham,
        boolean coQuyen,
        String keHoachId,
        TrangThaiYeuCauAi keHoachTrangThai,
        boolean coTheTaoKeHoach
) {
}
