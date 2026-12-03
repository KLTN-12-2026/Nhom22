package com.do_an_tot_nghiep.k28.ai.entity.enums;

import java.util.List;
import lombok.Getter;
import lombok.RequiredArgsConstructor;

@Getter
@RequiredArgsConstructor
public enum TinhHuong {
    PHONG_VAN("Phỏng vấn xin việc", "a friendly job interviewer",
            List.of("Giới thiệu bản thân", "Nói về một điểm mạnh của bạn", "Hỏi lại nhà tuyển dụng một câu")),
    GOI_MON("Gọi món ở nhà hàng", "a waiter in a restaurant",
            List.of("Gọi một món ăn", "Hỏi về một món trong thực đơn", "Xin hóa đơn")),
    NHAN_PHONG("Nhận phòng khách sạn", "a hotel receptionist",
            List.of("Nói bạn đã đặt phòng", "Hỏi giờ ăn sáng", "Nhờ lễ tân giúp một việc")),
    HOI_DUONG("Hỏi đường", "a local person on the street",
            List.of("Hỏi đường đến một nơi", "Hỏi đi mất bao lâu", "Cảm ơn và chào tạm biệt")),
    DOI_HANG("Đổi trả hàng", "a shop assistant at the returns desk",
            List.of("Nói món hàng bị gì", "Đề nghị đổi hoặc hoàn tiền", "Hỏi điều kiện đổi trả"));

    private final String ten;
    private final String vaiAi;
    private final List<String> nhiemVu;
}
