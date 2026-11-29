package com.do_an_tot_nghiep.k28.privacy.service;

import com.do_an_tot_nghiep.k28.common.security.RateLimiter;
import com.do_an_tot_nghiep.k28.privacy.dto.DataExportResponse;
import java.time.Clock;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

@Slf4j
@Service
@RequiredArgsConstructor
public class DataExportService {

    public static final int PHIEN_BAN = 1;

    private final AccountDataExporter exporter;
    private final RateLimiter rateLimiter;
    private final Clock clock;

    public DataExportResponse export(Long userId) {
        rateLimiter.check(RateLimiter.Policy.DATA_EXPORT, String.valueOf(userId));
        AccountDataExporter.Export export = exporter.export(userId);
        log.info("Personal data exported: sections {} truncated {}", export.soDong().size(), export.catBot().size());
        return new DataExportResponse(PHIEN_BAN, String.valueOf(userId), clock.instant(),
                AccountDataExporter.MAX_ROWS, export.soDong(), export.catBot(), export.data());
    }
}
