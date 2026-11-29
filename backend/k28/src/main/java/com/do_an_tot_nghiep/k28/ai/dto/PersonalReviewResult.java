package com.do_an_tot_nghiep.k28.ai.dto;

import java.util.List;

public record PersonalReviewResult(
        String nhanXet,
        List<TrongTam> trongTam,
        List<BaiTap> baiTap,
        String loiKhuyen
) {

    public record TrongTam(String tu, String vanDe, String cachOn) {
    }

    public record BaiTap(String cauHoi, String dapAn, String giaiThich) {
    }
}
