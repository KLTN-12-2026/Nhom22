package com.do_an_tot_nghiep.k28.common.config;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.context.event.ApplicationReadyEvent;
import org.springframework.context.event.EventListener;
import org.springframework.core.env.Environment;
import org.springframework.stereotype.Component;

@Slf4j
@Component
@RequiredArgsConstructor
public class ProviderStartupLog {

    private final Environment environment;

    @EventListener(ApplicationReadyEvent.class)
    void report() {
        log.info("External providers: ai={}, tts={}, speech={}, payment={}",
                environment.getProperty("app.ai.provider"),
                environment.getProperty("app.tts.provider"),
                environment.getProperty("app.speech.provider"),
                environment.getProperty("app.billing.provider"));
    }
}
