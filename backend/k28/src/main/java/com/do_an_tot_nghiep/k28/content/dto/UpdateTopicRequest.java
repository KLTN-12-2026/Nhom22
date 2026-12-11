package com.do_an_tot_nghiep.k28.content.dto;

import com.do_an_tot_nghiep.k28.content.service.CardText;
import com.do_an_tot_nghiep.k28.common.web.StrictStringDeserializer;
import jakarta.validation.constraints.*;
import tools.jackson.databind.annotation.JsonDeserialize;

public record UpdateTopicRequest(
        @NotBlank(message = "Nhập tên chủ đề")
        @Size(max = 100, message = "Tên chủ đề tối đa 100 ký tự")
        @JsonDeserialize(using = StrictStringDeserializer.class)
        String ten,
        @Size(max = 500, message = "Mô tả tối đa 500 ký tự")
        String moTa,
        @NotNull(message = "Thiếu phiên bản, vui lòng tải lại")
        @PositiveOrZero(message = "Phiên bản không hợp lệ")
        Long version
) {
    public UpdateTopicRequest {
        ten = ten == null ? null : CardText.text(ten);
        moTa = moTa == null ? null : CardText.text(moTa);
    }
}