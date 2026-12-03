package com.do_an_tot_nghiep.k28.notification.service;

import static org.assertj.core.api.Assertions.assertThat;

import com.do_an_tot_nghiep.k28.notification.config.PushProperties;
import java.math.BigInteger;
import java.net.URI;
import java.nio.charset.StandardCharsets;
import java.security.KeyPair;
import java.security.KeyPairGenerator;
import java.security.Signature;
import java.security.interfaces.ECPrivateKey;
import java.security.spec.ECGenParameterSpec;
import java.time.Instant;
import java.util.Arrays;
import java.util.Base64;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.CsvSource;

class VapidSignerTest {

    @Test
    void authorizationIsSignedForThePushServiceOrigin() throws Exception {
        KeyPairGenerator generator = KeyPairGenerator.getInstance("EC");
        generator.initialize(new ECGenParameterSpec("secp256r1"));
        KeyPair pair = generator.generateKeyPair();
        String privateKey = Base64.getUrlEncoder().withoutPadding()
                .encodeToString(raw(((ECPrivateKey) pair.getPrivate()).getS()));
        VapidSigner signer = new VapidSigner(new PushProperties("public", privateKey, "mailto:a@b.local"));
        Instant now = Instant.parse("2026-12-03T10:00:00Z");

        String value = signer.authorization(URI.create("https://fcm.googleapis.com/fcm/send/abc"), now);

        assertThat(value).startsWith("vapid t=").endsWith(", k=public");
        String[] jwt = value.substring(8, value.indexOf(',')).split("\\.");
        String claims = new String(Base64.getUrlDecoder().decode(jwt[1]), StandardCharsets.UTF_8);
        assertThat(claims).contains("\"aud\":\"https://fcm.googleapis.com\"")
                .contains("\"exp\":" + now.plusSeconds(43_200).getEpochSecond());
        Signature signature = Signature.getInstance("SHA256withECDSAinP1363Format");
        signature.initVerify(pair.getPublic());
        signature.update((jwt[0] + "." + jwt[1]).getBytes(StandardCharsets.US_ASCII));
        assertThat(signature.verify(Base64.getUrlDecoder().decode(jwt[2]))).isTrue();
    }

    @ParameterizedTest
    @CsvSource({
            "https://fcm.googleapis.com/fcm/send/abc,true",
            "https://updates.push.services.mozilla.com/wpush/v2/abc,true",
            "https://wns2-sg2p.notify.windows.com/w/?token=abc,true",
            "http://fcm.googleapis.com/fcm/send/abc,false",
            "https://fcm.googleapis.com.evil.test/abc,false",
            "https://user@fcm.googleapis.com/abc,false",
            "https://localhost/abc,false",
            "https://169.254.169.254/latest,false",
            "not a url,false"
    })
    void onlyKnownPushServicesAreAccepted(String endpoint, boolean allowed) {
        assertThat(PushService.allowed(endpoint)).isEqualTo(allowed);
    }

    private static byte[] raw(BigInteger value) {
        byte[] bytes = value.toByteArray();
        if (bytes.length > 32) {
            return Arrays.copyOfRange(bytes, bytes.length - 32, bytes.length);
        }
        byte[] padded = new byte[32];
        System.arraycopy(bytes, 0, padded, 32 - bytes.length, bytes.length);
        return padded;
    }
}
