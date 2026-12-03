package com.do_an_tot_nghiep.k28.notification.service;

import com.do_an_tot_nghiep.k28.notification.config.PushProperties;
import com.do_an_tot_nghiep.k28.notification.entity.DangKyDay;
import com.do_an_tot_nghiep.k28.notification.repository.DangKyDayRepository;
import java.io.IOException;
import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.time.Clock;
import java.time.Duration;
import lombok.extern.slf4j.Slf4j;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Component;
import org.springframework.transaction.event.TransactionPhase;
import org.springframework.transaction.event.TransactionalEventListener;

@Slf4j
@Component
public class PushDispatcher {

    private static final Duration CHO_TOI_DA = Duration.ofSeconds(10);

    private final Clock clock;
    private final DangKyDayRepository subscriptions;
    private final VapidSigner signer;
    private final HttpClient http = HttpClient.newBuilder()
            .connectTimeout(CHO_TOI_DA)
            .followRedirects(HttpClient.Redirect.NEVER)
            .build();

    public PushDispatcher(Clock clock, DangKyDayRepository subscriptions, PushProperties properties) {
        this.clock = clock;
        this.subscriptions = subscriptions;
        this.signer = new VapidSigner(properties);
    }

    @Async
    @TransactionalEventListener(phase = TransactionPhase.AFTER_COMMIT, fallbackExecution = true)
    public void on(PushRequestedEvent event) {
        for (DangKyDay subscription : subscriptions.findTop10ByNguoiDungIdOrderByUpdatedAtDesc(event.nguoiDungId())) {
            try {
                if (!send(subscription)) {
                    return;
                }
            } catch (IOException | IllegalStateException e) {
                log.warn("Push failed for subscription {} ({})", subscription.getId(), e.getClass().getSimpleName());
            }
        }
    }

    private boolean send(DangKyDay subscription) throws IOException {
        URI endpoint = URI.create(subscription.getEndpoint());
        HttpRequest request = HttpRequest.newBuilder(endpoint)
                .timeout(CHO_TOI_DA)
                .header("Authorization", signer.authorization(endpoint, clock.instant()))
                .header("TTL", "3600")
                .header("Urgency", "normal")
                .POST(HttpRequest.BodyPublishers.noBody())
                .build();
        try {
            int status = http.send(request, HttpResponse.BodyHandlers.discarding()).statusCode();
            if (status == 404 || status == 410) {
                subscriptions.removeExpired(subscription.getId());
            } else if (status >= 300) {
                log.warn("Push rejected for subscription {} with status {}", subscription.getId(), status);
            }
            return true;
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
            return false;
        }
    }
}
