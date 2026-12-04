package com.do_an_tot_nghiep.k28.content.service;

import com.do_an_tot_nghiep.k28.content.dto.ExcelMappingRequest;
import com.do_an_tot_nghiep.k28.content.dto.ExcelPreviewResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

@Service
@RequiredArgsConstructor
public class ExcelPreviewService {
    private final ExcelImportParser parser;
    private final ExcelRowValidator validator;
    private final ExcelPreviewRulesService rules;
    private final ExcelImportSnapshotStore snapshots;

    public ExcelPreviewResponse preview(Long userId, Long deckId, MultipartFile file,
                                      ExcelMappingRequest mapping) {
        rules.requireOwnedDeck(userId, deckId);
        var parsed = parser.parse(file, mapping);
        var rows = parsed.rows().stream().map(validator::validate).toList();
        return snapshots.create(userId, deckId, parsed.ignoredColumns(),
                rules.evaluate(userId, deckId, rows)).toResponse();
    }
}
