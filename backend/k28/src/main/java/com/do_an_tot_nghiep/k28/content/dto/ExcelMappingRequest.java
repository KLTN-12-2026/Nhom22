package com.do_an_tot_nghiep.k28.content.dto;

import com.fasterxml.jackson.annotation.JsonCreator;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.util.Map;

public record ExcelMappingRequest(
        @NotNull(message = "Trường này là bắt buộc")
        @Size(min = 2, max = 13, message = "Độ dài hoặc số lượng không hợp lệ ({min}–{max})")
        Map<@NotBlank(message = "Không được để trống") String, @NotBlank(message = "Không được để trống") @Size(max = 200, message = "Độ dài hoặc số lượng không hợp lệ ({min}–{max})") String> columns
) {

    @JsonCreator(mode = JsonCreator.Mode.DELEGATING)
    public ExcelMappingRequest {
    }
}
