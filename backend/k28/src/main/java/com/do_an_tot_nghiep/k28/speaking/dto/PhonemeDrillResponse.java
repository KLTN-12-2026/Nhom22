package com.do_an_tot_nghiep.k28.speaking.dto;

import java.time.Instant;
import java.util.List;

public record PhonemeDrillResponse(String amVi, String meo, List<Tu> tu) {

    public record Tu(String theId, String tu, double diemThapNhat, double diemTrungBinh, Instant lanCuoiAt) {
    }
}
