package com.do_an_tot_nghiep.k28.speaking.client;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.hamcrest.Matchers.allOf;
import static org.hamcrest.Matchers.containsString;
import static org.springframework.test.web.client.match.MockRestRequestMatchers.content;
import static org.springframework.test.web.client.match.MockRestRequestMatchers.header;
import static org.springframework.test.web.client.match.MockRestRequestMatchers.method;
import static org.springframework.test.web.client.match.MockRestRequestMatchers.requestTo;
import static org.springframework.test.web.client.response.MockRestResponseCreators.withStatus;
import static org.springframework.test.web.client.response.MockRestResponseCreators.withSuccess;

import com.do_an_tot_nghiep.k28.speaking.config.TtsConfig;
import com.do_an_tot_nghiep.k28.speaking.config.TtsProperties;
import java.time.Duration;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.boot.test.context.runner.ApplicationContextRunner;
import org.springframework.http.HttpMethod;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.test.web.client.MockRestServiceServer;
import org.springframework.web.client.RestClient;

class AzureTtsClientTest {

    private static final String URL = "https://southeastasia.tts.speech.microsoft.com/cognitiveservices/v1";
    private static final byte[] MP3 = {'I', 'D', '3', 4, 0, 0, 0, 0};

    private MockRestServiceServer server;
    private AzureTtsClient client;

    @BeforeEach
    void setUp() {
        RestClient.Builder builder = RestClient.builder()
                .baseUrl("https://southeastasia.tts.speech.microsoft.com")
                .defaultHeader("Ocp-Apim-Subscription-Key", "test-key");
        server = MockRestServiceServer.bindTo(builder).build();
        client = new AzureTtsClient(builder.build(), props("test-key"));
    }

    @Test
    void tc14_sendsEscapedSsmlAndReturnsMp3() {
        server.expect(requestTo(URL))
                .andExpect(method(HttpMethod.POST))
                .andExpect(header("Ocp-Apim-Subscription-Key", "test-key"))
                .andExpect(header("X-Microsoft-OutputFormat", "audio-24khz-48kbitrate-mono-mp3"))
                .andExpect(header("Content-Type", "application/ssml+xml"))
                .andExpect(content().string(allOf(
                        containsString("xml:lang=\"en-US\""),
                        containsString("<voice name=\"en-US-AvaNeural\">"),
                        containsString("Tom &amp; Jerry &lt;3 don&apos;t</voice>"))))
                .andRespond(withSuccess(MP3, MediaType.parseMediaType("audio/mpeg")));

        TtsResult result = client.docVanBan("Tom & Jerry <3 don't");

        assertThat(result.noiDung()).isEqualTo(MP3);
        assertThat(result.mimeType()).isEqualTo("audio/mpeg");
        assertThat(result.moPhong()).isFalse();
        assertThat(client.nhaCungCap()).isEqualTo("azure");
        assertThat(client.giong()).isEqualTo("en-US-AvaNeural");
        assertThat(client.model()).isEqualTo("audio-24khz-48kbitrate-mono-mp3");
        server.verify();
    }

    @Test
    void tc14_errorsAndBadAudioAreMapped() {
        expect(HttpStatus.TOO_MANY_REQUESTS);
        assertFails("NCC_GIOI_HAN");
        expect(HttpStatus.SERVICE_UNAVAILABLE);
        assertFails("NCC_LOI_5XX");
        expect(HttpStatus.UNAUTHORIZED);
        assertFails("NCC_TU_CHOI");

        server.reset();
        server.expect(requestTo(URL)).andRespond(withSuccess("not audio", MediaType.TEXT_PLAIN));
        assertFails("SAI_DINH_DANG");
    }

    @Test
    void tc14_controlCharactersAreDropped() {
        assertThat(AzureTtsClient.escape("a\u0000b\u0007c\nd")).isEqualTo("abc\nd");
    }

    @Test
    void azureProviderWiresClientAndValidatesSettings() {
        ApplicationContextRunner runner = new ApplicationContextRunner()
                .withUserConfiguration(TtsConfig.class, AzureTtsClient.class)
                .withPropertyValues(
                        "app.tts.provider=azure",
                        "app.tts.max-bytes=2097152",
                        "app.tts.connect-timeout=5s",
                        "app.tts.read-timeout=20s",
                        "app.tts.azure.region=southeastasia",
                        "app.tts.azure.dinh-dang=audio-24khz-48kbitrate-mono-mp3");
        runner.withPropertyValues("app.tts.azure.api-key=test-key", "app.tts.azure.giong=en-US-AvaNeural")
                .run(ctx -> assertThat(ctx).getBean(TtsClient.class).isInstanceOf(AzureTtsClient.class));
        runner.withPropertyValues("app.tts.azure.giong=en-US-AvaNeural")
                .run(ctx -> assertThat(ctx).hasFailed());
        runner.withPropertyValues("app.tts.azure.api-key=test-key", "app.tts.azure.giong=alloy")
                .run(ctx -> assertThat(ctx).hasFailed());
    }

    @Test
    void propertiesNeverPrintKey() {
        assertThat(props("secret-key").toString()).doesNotContain("secret-key");
    }

    private void expect(HttpStatus status) {
        server.reset();
        server.expect(requestTo(URL)).andRespond(withStatus(status));
    }

    private void assertFails(String maLoi) {
        assertThatThrownBy(() -> client.docVanBan("hello"))
                .isInstanceOfSatisfying(TtsException.class, e -> assertThat(e.getMaLoi()).isEqualTo(maLoi));
    }

    private static TtsProperties props(String key) {
        return new TtsProperties("azure", null, null, null, null, "en", "tts-v1", 300, 2_097_152,
                Duration.ofSeconds(5), Duration.ofSeconds(20),
                new TtsProperties.Azure("southeastasia", key, "en-US-AvaNeural", "audio-24khz-48kbitrate-mono-mp3"),
                null);
    }
}
