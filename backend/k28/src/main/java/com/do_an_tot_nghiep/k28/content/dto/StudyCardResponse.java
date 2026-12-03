package com.do_an_tot_nghiep.k28.content.dto;

import com.do_an_tot_nghiep.k28.content.entity.ViDuThem;
import java.util.List;

public record StudyCardResponse(
        String id,
        String boTheId,
        String tu,
        String tuLoai,
        String phienAm,
        String nghiaVi,
        String viDuEn,
        String dichVi,
        String anhId,
        String amTuId,
        String amCauId,
        Long version,
        List<ViDuThem> viDuThem
) {

    public StudyCardResponse(
            String id,
            String boTheId,
            String tu,
            String tuLoai,
            String phienAm,
            String nghiaVi,
            String viDuEn,
            String dichVi,
            String anhId,
            String amTuId,
            String amCauId,
            Long version
    ) {
        this(id, boTheId, tu, tuLoai, phienAm, nghiaVi, viDuEn, dichVi, anhId, amTuId, amCauId, version, List.of());
    }
}