package com.do_an_tot_nghiep.k28.content.service;

import com.do_an_tot_nghiep.k28.content.dto.ExcelPreviewResponse;
import java.time.Instant;
import java.util.List;

public record ExcelImportSnapshot(Long ownerId, Long deckId, String importId,
                                Instant expiresAt, List<String> ignoredColumns,
                                List<ExcelPreviewResponse.Row> rows) {
    public ExcelImportSnapshot {
        ignoredColumns = List.copyOf(ignoredColumns);
        rows = List.copyOf(rows);
    }

    public ExcelPreviewResponse toResponse() {
        int valid = (int) rows.stream().filter(ExcelPreviewResponse.Row::valid).count();
        return new ExcelPreviewResponse(importId, deckId.toString(), expiresAt,
                rows.size(), valid, rows.size() - valid, ignoredColumns, rows);
    }
}
