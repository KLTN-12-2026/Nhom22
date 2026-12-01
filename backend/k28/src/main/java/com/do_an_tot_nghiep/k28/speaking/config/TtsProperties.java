package com.do_an_tot_nghiep.k28.speaking.config;

import java.time.Duration;
import org.springframework.boot.context.properties.ConfigurationProperties;

@ConfigurationProperties("app.tts")
public record TtsProperties(
        String provider,
        String baseUrl,
        String apiKey,
        String model,
        String giong,
        String ngonNgu,
        String phienBan,
        int maxKyTu,
        int maxBytes,
        Duration connectTimeout,
        Duration readTimeout,
        Azure azure,
        Fake fake
) {

    @Override
    public String toString() {
        return "TtsProperties[provider=" + provider + ", baseUrl=" + baseUrl + ", model=" + model + ", azure=" + azure + "]";
    }

    public record Azure(String region, String apiKey, String giong, String dinhDang) {

        @Override
        public String toString() {
            return "Azure[region=" + region + ", giong=" + giong + ", dinhDang=" + dinhDang + "]";
        }
    }

    public record Fake(String cheDo, Duration doTre) {
    }
}
