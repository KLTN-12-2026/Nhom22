package com.do_an_tot_nghiep.k28.content.entity;

import com.do_an_tot_nghiep.k28.content.service.CardText;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record ViDuThem(
        @NotBlank(message = "Nhập câu ví dụ tiếng Anh")
        @Size(max = 300, message = "Ví dụ tối đa 300 ký tự")
        String viDuEn,

        @Size(max = 300, message = "Bản dịch tối đa 300 ký tự")
        String dichVi
) {

    public ViDuThem {
        viDuEn = CardText.text(viDuEn);
        dichVi = CardText.nullable(CardText.text(dichVi));
    }
}
