package com.do_an_tot_nghiep.k28.speaking.dto;

import java.util.List;

public record PhonemeProgressResponse(int soNgay, boolean moPhong, List<PhonemeStatResponse> amVi) {
}
