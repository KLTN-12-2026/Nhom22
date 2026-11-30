package com.do_an_tot_nghiep.k28.ai.dto;

import java.util.List;

public record MucAnswerResult(String traLoi, List<ViDu> viDu, List<String> tuLienQuan) {

    public record ViDu(String viDuEn, String dichVi) {
    }
}
