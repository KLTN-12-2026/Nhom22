package com.do_an_tot_nghiep.k28.ai.dto;

import com.do_an_tot_nghiep.k28.ai.entity.enums.TinhHuong;
import com.do_an_tot_nghiep.k28.ai.entity.enums.TrangThaiYeuCauAi;
import java.time.Instant;
import java.util.List;

public record ConversationResponse(
        String id,
        String chuDe,
        TinhHuong tinhHuong,
        List<NhiemVuResponse> nhiemVu,
        List<TuMucTieu> tuMucTieu,
        List<String> tuDaDung,
        List<ConversationTurnResponse> luot,
        int soLuotNguoiHoc,
        int soLuotToiDa,
        String yeuCauChoId,
        TrangThaiYeuCauAi trangThaiCho,
        String maLoiCho,
        boolean moPhong,
        Instant createdAt
) {
}
