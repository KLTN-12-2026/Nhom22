package com.do_an_tot_nghiep.k28.speaking.config;

import java.net.http.HttpClient;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.boot.context.properties.EnableConfigurationProperties;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpHeaders;
import org.springframework.http.client.JdkClientHttpRequestFactory;
import org.springframework.web.client.RestClient;

@Configuration
@EnableConfigurationProperties(TtsProperties.class)
public class TtsConfig {

    @Bean
    @ConditionalOnProperty(name = "app.tts.provider", havingValue = "openai")
    RestClient openAiTtsRestClient(TtsProperties tts) {
        if (tts.apiKey() == null || tts.apiKey().isBlank()) {
            throw new IllegalStateException("OPENAI_API_KEY is required when app.tts.provider=openai");
        }
        return RestClient.builder()
                .baseUrl(tts.baseUrl())
                .requestFactory(factory(tts))
                .defaultHeader(HttpHeaders.AUTHORIZATION, "Bearer " + tts.apiKey())
                .build();
    }

    @Bean
    @ConditionalOnProperty(name = "app.tts.provider", havingValue = "azure")
    RestClient azureTtsRestClient(TtsProperties tts) {
        TtsProperties.Azure azure = tts.azure();
        if (azure == null || azure.apiKey() == null || azure.apiKey().isBlank()) {
            throw new IllegalStateException("AZURE_SPEECH_KEY is required when app.tts.provider=azure");
        }
        if (azure.region() == null || !azure.region().matches("[a-z0-9]+")) {
            throw new IllegalStateException("AZURE_SPEECH_REGION must be an Azure region name");
        }
        if (azure.giong() == null || !azure.giong().matches("[a-z]{2}-[A-Z]{2}-[A-Za-z0-9]+Neural")) {
            throw new IllegalStateException("AZURE_TTS_VOICE must be an Azure neural voice name such as en-US-AvaNeural");
        }
        return RestClient.builder()
                .baseUrl("https://" + azure.region() + ".tts.speech.microsoft.com")
                .requestFactory(factory(tts))
                .defaultHeader("Ocp-Apim-Subscription-Key", azure.apiKey())
                .defaultHeader(HttpHeaders.USER_AGENT, "vocab-learning")
                .build();
    }

    private static JdkClientHttpRequestFactory factory(TtsProperties tts) {
        HttpClient http = HttpClient.newBuilder()
                .connectTimeout(tts.connectTimeout())
                .followRedirects(HttpClient.Redirect.NEVER)
                .build();
        JdkClientHttpRequestFactory factory = new JdkClientHttpRequestFactory(http);
        factory.setReadTimeout(tts.readTimeout());
        return factory;
    }
}
