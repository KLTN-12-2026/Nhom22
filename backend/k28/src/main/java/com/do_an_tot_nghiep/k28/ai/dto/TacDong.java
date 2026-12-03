package com.do_an_tot_nghiep.k28.ai.dto;

import java.util.List;

public record TacDong(List<String> tuGhiLoi, int soTheKeoLich) {

    public static final TacDong KHONG = new TacDong(List.of(), 0);
}
