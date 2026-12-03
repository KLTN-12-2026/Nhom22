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

    public record BaiTap(String cauHoi, String dapAn, String giaiThich, String traLoi, Boolean dung) {

        public BaiTap answered(String traLoi, boolean dung) {
            return new BaiTap(cauHoi, dapAn, giaiThich, traLoi, dung);
        }
    }

    public PersonalReviewResult withBaiTap(List<BaiTap> items) {
        return new PersonalReviewResult(nhanXet, trongTam, items, loiKhuyen);
    }
}
