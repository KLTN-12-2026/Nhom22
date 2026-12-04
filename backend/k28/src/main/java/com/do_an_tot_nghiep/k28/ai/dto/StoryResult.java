package com.do_an_tot_nghiep.k28.ai.dto;

import java.util.List;

public record StoryResult(
        String tieuDe,
        String doanVan,
        String dichVi,
        List<TuMucTieu> tu,
        List<CauHoi> cauHoi
) {

    public record CauHoi(String cauHoi, String dichVi, String tu, List<String> luaChon, String dapAn, String giaiThich,
                         String traLoi, Boolean dung) {

        public CauHoi answered(String traLoi, boolean dung) {
            return new CauHoi(cauHoi, dichVi, tu, luaChon, dapAn, giaiThich, traLoi, dung);
        }
    }

    public StoryResult withTu(List<TuMucTieu> words) {
        return new StoryResult(tieuDe, doanVan, dichVi, words, cauHoi);
    }

    public StoryResult withCauHoi(List<CauHoi> items) {
        return new StoryResult(tieuDe, doanVan, dichVi, tu, items);
    }
}
