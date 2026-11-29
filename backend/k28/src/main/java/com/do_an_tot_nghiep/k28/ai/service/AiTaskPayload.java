package com.do_an_tot_nghiep.k28.ai.service;

public record AiTaskPayload(Long yeuCauId, String tu, String nguCanh, String cau, String nghia,
                            String loaiCau, String dapAn, Long hoiThoaiId) {

    public AiTaskPayload(Long yeuCauId, String tu, String nguCanh, String cau, String nghia,
                         String loaiCau, String dapAn) {
        this(yeuCauId, tu, nguCanh, cau, nghia, loaiCau, dapAn, null);
    }
}
