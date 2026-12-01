package com.do_an_tot_nghiep.k28.ai.client;

import com.do_an_tot_nghiep.k28.ai.config.AiProperties;
import com.do_an_tot_nghiep.k28.common.job.JobException;
import com.do_an_tot_nghiep.k28.common.job.JobException.Kieu;
import java.net.ConnectException;
import java.net.SocketTimeoutException;
import java.net.UnknownHostException;
import java.net.http.HttpConnectTimeoutException;
import java.net.http.HttpTimeoutException;
import java.nio.channels.UnresolvedAddressException;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Qualifier;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Component;
import org.springframework.web.client.ResourceAccessException;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.RestClientException;
import org.springframework.web.client.RestClientResponseException;
import tools.jackson.core.JacksonException;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.json.JsonMapper;

@Slf4j
@Component
@ConditionalOnProperty(name = "app.ai.provider", havingValue = "deepseek")
public class DeepSeekClient implements AiClient {

    private final RestClient rest;
    private final AiProperties.DeepSeek props;
    private final JsonMapper json;

    public DeepSeekClient(@Qualifier("deepSeekRestClient") RestClient rest, AiProperties props, JsonMapper json) {
        this.rest = rest;
        this.props = props.deepseek();
        this.json = json;
    }

    @Override
    public String nhaCungCap() {
        return "deepseek";
    }

    @Override
    public AiResponse taoNoiDung(AiRequest request) {
        String raw;
        try {
            raw = rest.post()
                    .uri("/chat/completions")
                    .contentType(MediaType.APPLICATION_JSON)
                    .body(json.writeValueAsString(body(request)))
                    .retrieve()
                    .body(String.class);
        } catch (RestClientResponseException e) {
            throw statusError(e.getStatusCode().value());
        } catch (ResourceAccessException e) {
            throw accessError(e);
        } catch (RestClientException e) {
            log.warn("DeepSeek call ended without a readable result: {}", e.getClass().getSimpleName());
            throw new JobException(Kieu.KHONG_XAC_DINH, "MAT_KET_NOI");
        }
        return parse(raw);
    }

    Map<String, Object> body(AiRequest request) {
        Map<String, Object> body = new LinkedHashMap<>();
        body.put("model", props.model());
        body.put("temperature", props.temperature());
        body.put("max_tokens", props.maxOutputTokens());
        body.put("thinking", Map.of("type", "disabled"));
        body.put("messages", List.of(
                Map.of("role", "system", "content", systemPrompt(request)),
                Map.of("role", "user", "content", request.userPrompt())));
        body.put("response_format", Map.of("type", "json_object"));
        return body;
    }

    private String systemPrompt(AiRequest request) {
        return request.systemPrompt()
                + "\n\nChỉ trả về đúng một đối tượng JSON hợp lệ, không markdown, không văn bản ngoài JSON."
                + "\nJSON phải khớp JSON Schema " + request.schemaName() + " sau, đủ mọi khóa bắt buộc:\n"
                + json.writeValueAsString(request.schema());
    }

    AiResponse parse(String raw) {
        JsonNode root;
        try {
            root = json.readTree(raw == null ? "" : raw);
        } catch (JacksonException e) {
            throw new JobException(Kieu.LOI, "SAI_SCHEMA");
        }
        JsonNode choice = root.path("choices").path(0);
        String finishReason = choice.path("finish_reason").isString() ? choice.path("finish_reason").asString() : "";
        if ("content_filter".equals(finishReason)) {
            throw new JobException(Kieu.LOI, "NCC_TU_CHOI_ND");
        }
        if ("insufficient_system_resource".equals(finishReason)) {
            throw new JobException(Kieu.THU_LAI, "NCC_LOI_5XX");
        }
        if ("length".equals(finishReason)) {
            throw new JobException(Kieu.LOI, "SAI_SCHEMA");
        }
        JsonNode content = choice.path("message").path("content");
        if (!content.isString()) {
            throw new JobException(Kieu.LOI, "SAI_SCHEMA");
        }
        if (content.asString().isBlank()) {
            throw new JobException(Kieu.THU_LAI, "NCC_RONG");
        }
        JsonNode usage = root.path("usage");
        return new AiResponse(
                content.asString(),
                root.path("model").isString() ? root.path("model").asString() : props.model(),
                root.path("id").isString() ? root.path("id").asString() : null,
                usage.path("prompt_tokens").isIntegralNumber() ? usage.path("prompt_tokens").asInt() : null,
                usage.path("completion_tokens").isIntegralNumber() ? usage.path("completion_tokens").asInt() : null);
    }

    static JobException statusError(int status) {
        log.warn("DeepSeek returned HTTP {}", status);
        if (status == 429 || status == 408 || status == 409) {
            return new JobException(Kieu.THU_LAI, "NCC_GIOI_HAN");
        }
        if (status >= 500) {
            return new JobException(Kieu.THU_LAI, "NCC_LOI_5XX");
        }
        if (status == 401 || status == 403) {
            return new JobException(Kieu.LOI, "NCC_XAC_THUC");
        }
        if (status == 402) {
            return new JobException(Kieu.LOI, "NCC_HET_SO_DU");
        }
        return new JobException(Kieu.LOI, "NCC_TU_CHOI");
    }

    private JobException accessError(ResourceAccessException e) {
        for (Throwable cause = e; cause != null; cause = cause.getCause()) {
            if (cause instanceof HttpConnectTimeoutException || cause instanceof ConnectException
                    || cause instanceof UnknownHostException || cause instanceof UnresolvedAddressException) {
                return new JobException(Kieu.THU_LAI, "KET_NOI");
            }
            if (cause instanceof HttpTimeoutException || cause instanceof SocketTimeoutException) {
                return new JobException(Kieu.KHONG_XAC_DINH, "TIMEOUT");
            }
        }
        log.warn("DeepSeek connection broke: {}", e.getClass().getSimpleName());
        return new JobException(Kieu.KHONG_XAC_DINH, "MAT_KET_NOI");
    }
}
