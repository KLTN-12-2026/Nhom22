package com.do_an_tot_nghiep.k28.notification.service;

import com.do_an_tot_nghiep.k28.common.exception.ApiException;
import com.do_an_tot_nghiep.k28.common.exception.ErrorCode;
import com.do_an_tot_nghiep.k28.notification.config.PushProperties;
import com.do_an_tot_nghiep.k28.notification.dto.PushConfigResponse;
import com.do_an_tot_nghiep.k28.notification.repository.DangKyDayRepository;
import java.net.URI;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.time.Clock;
import java.util.HexFormat;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class PushService {

    private static final List<String> MAY_CHU_DAY = List.of(
            "fcm.googleapis.com",
            ".push.services.mozilla.com",
            ".notify.windows.com",
            ".push.apple.com"
    );

    private final Clock clock;
    private final PushProperties properties;
    private final DangKyDayRepository subscriptions;
    private final ApplicationEventPublisher events;

    public PushConfigResponse config() {
        return new PushConfigResponse(properties.enabled(), properties.enabled() ? properties.publicKey() : null);
    }

    @Transactional
    public void subscribe(Long userId, String endpoint) {
        if (!properties.enabled()) {
            throw new ApiException(ErrorCode.BUSINESS_RULE, "Máy chủ chưa bật thông báo đẩy");
        }
        if (!allowed(endpoint)) {
            throw new ApiException(ErrorCode.VALIDATION_FAILED, "endpoint", "Địa chỉ nhận thông báo không hợp lệ");
        }
        subscriptions.upsert(userId, endpoint, hash(endpoint), clock.instant());
    }

    @Transactional
    public void unsubscribe(Long userId, String endpoint) {
        subscriptions.remove(userId, hash(endpoint));
    }

    void requestReminder(Long userId) {
        if (properties.enabled()) {
            events.publishEvent(new PushRequestedEvent(userId));
        }
    }

    static boolean allowed(String endpoint) {
        try {
            URI uri = URI.create(endpoint);
            String host = uri.getHost();
            return "https".equals(uri.getScheme())
                    && host != null
                    && uri.getUserInfo() == null
                    && (uri.getPort() == -1 || uri.getPort() == 443)
                    && MAY_CHU_DAY.stream().anyMatch(name -> name.startsWith(".") ? host.endsWith(name) : host.equals(name));
        } catch (IllegalArgumentException e) {
            return false;
        }
    }

    private static String hash(String endpoint) {
        try {
            return HexFormat.of().formatHex(MessageDigest.getInstance("SHA-256")
                    .digest(endpoint.getBytes(StandardCharsets.UTF_8)));
        } catch (NoSuchAlgorithmException e) {
            throw new IllegalStateException(e);
        }
    }
}
