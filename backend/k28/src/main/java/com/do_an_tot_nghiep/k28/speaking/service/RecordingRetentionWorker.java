package com.do_an_tot_nghiep.k28.speaking.service;

import java.time.Clock;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.dao.DataAccessException;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

@Slf4j
@Component
@RequiredArgsConstructor
@ConditionalOnProperty(name = "app.speech.recording-cleanup.enabled", havingValue = "true", matchIfMissing = true)
public class RecordingRetentionWorker {

    static final int BATCH = 100;

    private final PronunciationService pronunciation;
    private final Clock clock;

    @Scheduled(initialDelayString = "${app.speech.recording-cleanup.initial-delay-ms:120000}",
            fixedDelayString = "${app.speech.recording-cleanup.interval-ms:3600000}")
    public void run() {
        try {
            int deleted = pronunciation.expireRecordings(clock.instant(), BATCH);
            if (deleted > 0) {
                log.info("Expired pronunciation recordings deleted: {}", deleted);
            }
        } catch (DataAccessException e) {
            log.warn("Recording retention will be retried");
        }
    }
}
