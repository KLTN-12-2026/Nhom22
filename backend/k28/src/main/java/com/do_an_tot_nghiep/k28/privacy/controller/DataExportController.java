package com.do_an_tot_nghiep.k28.privacy.controller;

import com.do_an_tot_nghiep.k28.common.security.CurrentUser;
import com.do_an_tot_nghiep.k28.privacy.dto.DataExportResponse;
import com.do_an_tot_nghiep.k28.privacy.service.DataExportService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.CacheControl;
import org.springframework.http.ContentDisposition;
import org.springframework.http.HttpHeaders;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequiredArgsConstructor
public class DataExportController {

    private final DataExportService service;
    private final CurrentUser currentUser;

    @GetMapping("/api/v1/me/data-export")
    public ResponseEntity<DataExportResponse> export() {
        DataExportResponse body = service.export(currentUser.id());
        String filename = "vocablearning-du-lieu-" + body.xuatAt().toString().substring(0, 10) + ".json";
        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION, ContentDisposition.attachment().filename(filename).build().toString())
                .cacheControl(CacheControl.noStore())
                .body(body);
    }
}
