package com.do_an_tot_nghiep.k28.content.entity;

import jakarta.persistence.AttributeConverter;
import jakarta.persistence.Converter;
import java.util.List;
import tools.jackson.databind.json.JsonMapper;

@Converter
public class ViDuThemConverter implements AttributeConverter<List<ViDuThem>, String> {

    private static final JsonMapper JSON = JsonMapper.builder().build();

    @Override
    public String convertToDatabaseColumn(List<ViDuThem> value) {
        return value == null || value.isEmpty() ? null : JSON.writeValueAsString(value);
    }

    @Override
    public List<ViDuThem> convertToEntityAttribute(String value) {
        return value == null || value.isBlank() ? List.of() : List.of(JSON.readValue(value, ViDuThem[].class));
    }
}
