package com.do_an_tot_nghiep.k28.ai.dto;

import com.do_an_tot_nghiep.k28.ai.entity.enums.VaiHoiThoai;
import java.time.Instant;
import java.util.List;

public record ConversationTurnResponse(
        int thuTu,
        VaiHoiThoai vai,
        String noiDung,
        String ngonNgu,
        String nhanXet,
        List<String> tuDaDung,
        List<String> tuDungSai,
        Instant createdAt
) {
}
