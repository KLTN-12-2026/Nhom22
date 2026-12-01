package com.do_an_tot_nghiep.k28.ai.config;

import java.net.http.HttpClient;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.boot.context.properties.EnableConfigurationProperties;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpHeaders;
import org.springframework.http.client.JdkClientHttpRequestFactory;
import org.springframework.web.client.RestClient;

@Configuration
@EnableConfigurationProperties(AiProperties.class)
public class AiConfig {

    @Bean
    @ConditionalOnProperty(name = "app.ai.provider", havingValue = "deepseek")
    RestClient deepSeekRestClient(AiProperties props) {
        AiProperties.DeepSeek deepseek = props.deepseek();
        if (deepseek == null || deepseek.apiKey() == null || deepseek.apiKey().isBlank()) {
            throw new IllegalStateException("DEEPSEEK_API_KEY is required when app.ai.provider=deepseek");
        }
        HttpClient http = HttpClient.newBuilder()
                .connectTimeout(deepseek.connectTimeout())
                .followRedirects(HttpClient.Redirect.NEVER)
                .build();
        JdkClientHttpRequestFactory factory = new JdkClientHttpRequestFactory(http);
        factory.setReadTimeout(deepseek.readTimeout());
        return RestClient.builder()
                .baseUrl(deepseek.baseUrl())
                .requestFactory(factory)
                .defaultHeader(HttpHeaders.AUTHORIZATION, "Bearer " + deepseek.apiKey())
                .build();
    }
}
