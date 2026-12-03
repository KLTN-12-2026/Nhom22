package com.do_an_tot_nghiep.k28.learning.dto;

import com.do_an_tot_nghiep.k28.learning.entity.enums.ThuTuTuMoi;
import com.do_an_tot_nghiep.k28.learning.entity.enums.CheDoPhien;
import com.do_an_tot_nghiep.k28.learning.entity.enums.ChieuHoc;
import jakarta.validation.constraints.DecimalMax;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;

public record CreateSessionRequest(

        @Pattern(regexp = "[1-9][0-9]{0,18}", message = "ID bộ thẻ không hợp lệ")
        @DecimalMax(value = "9223372036854775807", message = "ID bộ thẻ không hợp lệ")
        String boTheId,

        @NotNull(message = "Chọn chiều học Anh → Việt hoặc Việt → Anh")
        ChieuHoc chieuHoc,

        @NotNull(message = "Chọn 3, 5, 10 hoặc 20 phút")
        Integer quyThoiGian,

        @Pattern(regexp = "THUONG|CUU_LICH", message = "Chế độ học phải là THUONG hoặc CUU_LICH")
        String cheDo,

        Boolean hocTuDo,

        @Pattern(regexp = "THEO_TRINH_DO|THEO_BO|KHO_TRUOC", message = "Thứ tự từ mới không hợp lệ")
        String thuTuTuMoi
) {

    public CreateSessionRequest(String boTheId, ChieuHoc chieuHoc, Integer quyThoiGian, String cheDo) {
        this(boTheId, chieuHoc, quyThoiGian, cheDo, null);
    }

    public CreateSessionRequest(
            String boTheId, ChieuHoc chieuHoc, Integer quyThoiGian, String cheDo, Boolean hocTuDo
    ) {
        this(boTheId, chieuHoc, quyThoiGian, cheDo, hocTuDo, null);
    }

    public ThuTuTuMoi newCardOrder() {
        if (boTheId == null || thuTuTuMoi == null) {
            return ThuTuTuMoi.THEO_TRINH_DO;
        }
        return ThuTuTuMoi.valueOf(thuTuTuMoi);
    }

    public CheDoPhien mode() {
        return cheDo == null ? CheDoPhien.THUONG : CheDoPhien.valueOf(cheDo);
    }

    public boolean isHocTuDo() {
        return Boolean.TRUE.equals(hocTuDo);
    }
}
