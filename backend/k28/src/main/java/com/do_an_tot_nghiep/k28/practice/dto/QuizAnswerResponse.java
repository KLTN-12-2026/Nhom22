package com.do_an_tot_nghiep.k28.practice.dto;

public record QuizAnswerResponse(int viTri, String traLoi, boolean dung, String dapAn, String giaiThich,
                                 boolean daGhiLoi, boolean daKeoLich) {
}
