package com.do_an_tot_nghiep.k28.ai;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.hamcrest.Matchers.allOf;
import static org.hamcrest.Matchers.containsString;
import static org.hamcrest.Matchers.not;
import static org.springframework.test.web.client.match.MockRestRequestMatchers.content;
import static org.springframework.test.web.client.match.MockRestRequestMatchers.header;
import static org.springframework.test.web.client.match.MockRestRequestMatchers.method;
import static org.springframework.test.web.client.match.MockRestRequestMatchers.requestTo;
import static org.springframework.test.web.client.response.MockRestResponseCreators.withStatus;
import static org.springframework.test.web.client.response.MockRestResponseCreators.withSuccess;

import com.do_an_tot_nghiep.k28.ai.client.AiClient;
import com.do_an_tot_nghiep.k28.ai.client.AiRequest;
import com.do_an_tot_nghiep.k28.ai.client.AiResponse;
import com.do_an_tot_nghiep.k28.ai.client.DeepSeekClient;
import com.do_an_tot_nghiep.k28.ai.config.AiConfig;
import com.do_an_tot_nghiep.k28.ai.config.AiProperties;
import com.do_an_tot_nghiep.k28.common.job.JobException;
import java.time.Duration;
import java.util.List;
import java.util.Map;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.boot.test.context.runner.ApplicationContextRunner;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpMethod;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.test.web.client.MockRestServiceServer;
import org.springframework.web.client.RestClient;
import tools.jackson.databind.json.JsonMapper;

class DeepSeekClientTest {

    private static final String URL = "https://deepseek.test/chat/completions";
    private static final AiRequest REQUEST = new AiRequest("Bạn là trợ lý.", "<tu>apple</tu>", "context_explanation",
            Map.of("type", "object", "required", List.of("giaiThich"),
                    "properties", Map.of("giaiThich", Map.of("type", "string"))), 1);

    private MockRestServiceServer server;
    private DeepSeekClient client;

    @BeforeEach
    void setUp() {
        RestClient.Builder builder = RestClient.builder()
                .baseUrl("https://deepseek.test")
                .defaultHeader(HttpHeaders.AUTHORIZATION, "Bearer test-key");
        server = MockRestServiceServer.bindTo(builder).build();
        client = new DeepSeekClient(builder.build(), props("test-key"), JsonMapper.builder().build());
    }

    @Test
    void tc12_requestUsesFlashJsonModeWithoutThinking() {
        server.expect(requestTo(URL))
                .andExpect(method(HttpMethod.POST))
                .andExpect(header(HttpHeaders.AUTHORIZATION, "Bearer test-key"))
                .andExpect(content().string(allOf(
                        containsString("\"model\":\"deepseek-flash\""),
                        containsString("\"max_tokens\":6000"),
                        containsString("\"thinking\":{\"type\":\"disabled\"}"),
                        containsString("\"response_format\":{\"type\":\"json_object\"}"),
                        containsString("JSON Schema context_explanation"),
                        containsString("giaiThich"),
                        not(containsString("json_schema")),
                        not(containsString("max_completion_tokens")))))
                .andRespond(withSuccess("""
                        {"id":"r-1","model":"deepseek-flash","choices":[{"finish_reason":"stop",
                        "message":{"role":"assistant","content":"{\\"giaiThich\\":\\"quả táo\\"}"}}],
                        "usage":{"prompt_tokens":120,"completion_tokens":30}}
                        """, MediaType.APPLICATION_JSON));

        AiResponse response = client.taoNoiDung(REQUEST);

        assertThat(response.noiDung()).isEqualTo("{\"giaiThich\":\"quả táo\"}");
        assertThat(response.model()).isEqualTo("deepseek-flash");
        assertThat(response.providerRequestId()).isEqualTo("r-1");
        assertThat(response.tokenVao()).isEqualTo(120);
        assertThat(response.tokenRa()).isEqualTo(30);
        assertThat(client.nhaCungCap()).isEqualTo("deepseek");
        server.verify();
    }

    @Test
    void tc12_badOrCutOutputIsMapped() {
        expectBody("not json");
        assertFails(JobException.Kieu.LOI, "SAI_SCHEMA");

        expectBody("{\"choices\":[{\"finish_reason\":\"length\",\"message\":{\"content\":\"{\\\"a\\\":\"}}]}");
        assertFails(JobException.Kieu.LOI, "SAI_SCHEMA");

        expectBody("{\"choices\":[{\"finish_reason\":\"content_filter\",\"message\":{\"content\":\"\"}}]}");
        assertFails(JobException.Kieu.LOI, "NCC_TU_CHOI_ND");

        expectBody("{\"choices\":[{\"finish_reason\":\"stop\",\"message\":{\"content\":\"   \"}}]}");
        assertFails(JobException.Kieu.THU_LAI, "NCC_RONG");

        expectBody("{\"choices\":[{\"finish_reason\":\"insufficient_system_resource\",\"message\":{\"content\":\"\"}}]}");
        assertFails(JobException.Kieu.THU_LAI, "NCC_LOI_5XX");
    }

    @Test
    void tc12_httpErrorsMapToRetryOrFailure() {
        expectStatus(HttpStatus.TOO_MANY_REQUESTS);
        assertFails(JobException.Kieu.THU_LAI, "NCC_GIOI_HAN");

        expectStatus(HttpStatus.SERVICE_UNAVAILABLE);
        assertFails(JobException.Kieu.THU_LAI, "NCC_LOI_5XX");

        expectStatus(HttpStatus.UNAUTHORIZED);
        assertFails(JobException.Kieu.LOI, "NCC_XAC_THUC");

        expectStatus(HttpStatus.PAYMENT_REQUIRED);
        assertFails(JobException.Kieu.LOI, "NCC_HET_SO_DU");

        expectStatus(HttpStatus.UNPROCESSABLE_CONTENT);
        assertFails(JobException.Kieu.LOI, "NCC_TU_CHOI");
    }

    @Test
    void deepseekProviderWiresClientAndRequiresKey() {
        ApplicationContextRunner runner = new ApplicationContextRunner()
                .withUserConfiguration(AiConfig.class, DeepSeekClient.class)
                .withBean(JsonMapper.class, () -> JsonMapper.builder().build())
                .withPropertyValues(
                        "app.ai.provider=deepseek",
                        "app.ai.deepseek.base-url=https://deepseek.test",
                        "app.ai.deepseek.model=deepseek-flash",
                        "app.ai.deepseek.connect-timeout=5s",
                        "app.ai.deepseek.read-timeout=90s",
                        "app.ai.deepseek.max-output-tokens=6000",
                        "app.ai.deepseek.temperature=0.2");
        runner.withPropertyValues("app.ai.deepseek.api-key=test-key").run(ctx ->
                assertThat(ctx).getBean(AiClient.class).isInstanceOf(DeepSeekClient.class));
        runner.run(ctx -> assertThat(ctx).hasFailed());
    }

    @Test
    void propertiesNeverPrintKey() {
        assertThat(props("secret-key").toString()).doesNotContain("secret-key");
    }

    private void expectBody(String body) {
        server.reset();
        server.expect(requestTo(URL)).andRespond(withSuccess(body, MediaType.APPLICATION_JSON));
    }

    private void expectStatus(HttpStatus status) {
        server.reset();
        server.expect(requestTo(URL)).andRespond(withStatus(status));
    }

    private void assertFails(JobException.Kieu kieu, String maLoi) {
        assertThatThrownBy(() -> client.taoNoiDung(REQUEST)).isInstanceOfSatisfying(JobException.class, e -> {
            assertThat(e.getKieu()).isEqualTo(kieu);
            assertThat(e.getMaLoi()).isEqualTo(maLoi);
        });
    }

    private static AiProperties props(String key) {
        return new AiProperties("deepseek", new AiProperties.DeepSeek("https://deepseek.test", key, "deepseek-flash",
                Duration.ofSeconds(5), Duration.ofSeconds(90), 6000, 0.2), null, null);
    }
}
