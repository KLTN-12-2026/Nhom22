package com.do_an_tot_nghiep.k28.speaking.client;

import com.do_an_tot_nghiep.k28.speaking.config.TtsProperties;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Qualifier;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Component;
import org.springframework.web.client.ResourceAccessException;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.RestClientException;
import org.springframework.web.client.RestClientResponseException;

@Slf4j
@Component
@ConditionalOnProperty(name = "app.tts.provider", havingValue = "azure")
public class AzureTtsClient implements TtsClient {

    private static final String MIME_TYPE = "audio/mpeg";
    private static final MediaType SSML = MediaType.parseMediaType("application/ssml+xml");

    private final RestClient rest;
    private final TtsProperties props;

    public AzureTtsClient(@Qualifier("azureTtsRestClient") RestClient rest, TtsProperties props) {
        this.rest = rest;
        this.props = props;
    }

    @Override
    public String nhaCungCap() {
        return "azure";
    }

    @Override
    public String model() {
        return props.azure().dinhDang();
    }

    @Override
    public String giong() {
        return props.azure().giong();
    }

    @Override
    public TtsResult docVanBan(String vanBan) {
        byte[] audio;
        try {
            audio = rest.post()
                    .uri("/cognitiveservices/v1")
                    .contentType(SSML)
                    .accept(MediaType.ALL)
                    .header("X-Microsoft-OutputFormat", props.azure().dinhDang())
                    .body(ssml(giong(), vanBan))
                    .retrieve()
                    .body(byte[].class);
        } catch (RestClientResponseException e) {
            log.warn("Azure TTS returned HTTP {}", e.getStatusCode().value());
            throw new TtsException(e.getStatusCode().is5xxServerError() ? "NCC_LOI_5XX"
                    : e.getStatusCode().value() == 429 ? "NCC_GIOI_HAN" : "NCC_TU_CHOI");
        } catch (ResourceAccessException e) {
            log.warn("Azure TTS connection failed: {}", e.getClass().getSimpleName());
            throw new TtsException("TIMEOUT");
        } catch (RestClientException e) {
            log.warn("Azure TTS call ended without a readable result: {}", e.getClass().getSimpleName());
            throw new TtsException("MAT_KET_NOI");
        }
        if (!TtsResult.laMp3(audio) || audio.length > props.maxBytes()) {
            throw new TtsException("SAI_DINH_DANG");
        }
        return new TtsResult(audio, MIME_TYPE, false);
    }

    static String ssml(String giong, String vanBan) {
        String[] parts = giong.split("-");
        String locale = parts[0] + "-" + parts[1];
        return "<speak version=\"1.0\" xmlns=\"http://www.w3.org/2001/10/synthesis\" xml:lang=\"" + locale + "\">"
                + "<voice name=\"" + giong + "\">" + escape(vanBan) + "</voice></speak>";
    }

    static String escape(String text) {
        StringBuilder out = new StringBuilder(text.length() + 16);
        for (int i = 0; i < text.length(); i++) {
            char c = text.charAt(i);
            switch (c) {
                case '&' -> out.append("&amp;");
                case '<' -> out.append("&lt;");
                case '>' -> out.append("&gt;");
                case '"' -> out.append("&quot;");
                case '\'' -> out.append("&apos;");
                default -> {
                    if (c >= 0x20 || c == '\t' || c == '\n' || c == '\r') {
                        out.append(c);
                    }
                }
            }
        }
        return out.toString();
    }
}
