package com.do_an_tot_nghiep.k28.speaking.dto;

import com.do_an_tot_nghiep.k28.speaking.entity.enums.LoiPhatAm;
import java.util.List;

public record ChiSoTu(String tu, Double doChinhXac, LoiPhatAm loi, List<ChiSoAmVi> amVi) {

    public ChiSoTu {
        amVi = amVi == null ? List.of() : List.copyOf(amVi);
    }

    public ChiSoTu(String tu, Double doChinhXac, LoiPhatAm loi) {
        this(tu, doChinhXac, loi, List.of());
    }
}
