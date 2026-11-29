package com.do_an_tot_nghiep.k28.learning.dto;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import java.time.LocalDate;

public record ExamGoalRequest(
        @NotNull(message = "Chọn kỳ thi")
        @Pattern(regexp = "IELTS|TOEIC|KHAC", message = "Kỳ thi phải là IELTS, TOEIC hoặc KHAC")
        String kyThi,

        @Size(max = 10, message = "Điểm mục tiêu tối đa 10 ký tự")
        String diemMucTieu,

        @NotNull(message = "Chọn ngày thi")
        LocalDate ngayThi,

        @NotNull(message = "Nhập số từ mục tiêu")
        @Min(value = 100, message = "Số từ mục tiêu từ 100 đến 20.000")
        @Max(value = 20000, message = "Số từ mục tiêu từ 100 đến 20.000")
        Integer soTuMucTieu
) {

    public ExamGoalRequest {
        diemMucTieu = diemMucTieu == null || diemMucTieu.isBlank() ? null : diemMucTieu.strip();
    }
}
