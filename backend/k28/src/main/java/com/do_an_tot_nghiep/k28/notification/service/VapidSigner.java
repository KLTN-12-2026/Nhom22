package com.do_an_tot_nghiep.k28.notification.service;

import com.do_an_tot_nghiep.k28.notification.config.PushProperties;
import java.math.BigInteger;
import java.net.URI;
import java.nio.charset.StandardCharsets;
import java.security.AlgorithmParameters;
import java.security.GeneralSecurityException;
import java.security.KeyFactory;
import java.security.PrivateKey;
import java.security.Signature;
import java.security.spec.ECGenParameterSpec;
import java.security.spec.ECParameterSpec;
import java.security.spec.ECPrivateKeySpec;
import java.time.Duration;
import java.time.Instant;
import java.util.Base64;

final class VapidSigner {

    private static final Duration HIEU_LUC = Duration.ofHours(12);
    private static final Base64.Encoder URL = Base64.getUrlEncoder().withoutPadding();

    private final PushProperties properties;

    VapidSigner(PushProperties properties) {
        this.properties = properties;
    }

    String authorization(URI endpoint, Instant now) {
        String header = encode("{\"typ\":\"JWT\",\"alg\":\"ES256\"}");
        String claims = encode("{\"aud\":\"" + endpoint.getScheme() + "://" + endpoint.getAuthority()
                + "\",\"exp\":" + now.plus(HIEU_LUC).getEpochSecond()
                + ",\"sub\":\"" + properties.subject() + "\"}");
        String unsigned = header + "." + claims;
        try {
            Signature signature = Signature.getInstance("SHA256withECDSAinP1363Format");
            signature.initSign(privateKey());
            signature.update(unsigned.getBytes(StandardCharsets.US_ASCII));
            return "vapid t=" + unsigned + "." + URL.encodeToString(signature.sign()) + ", k=" + properties.publicKey();
        } catch (GeneralSecurityException e) {
            throw new IllegalStateException("VAPID keys are invalid", e);
        }
    }

    private PrivateKey privateKey() throws GeneralSecurityException {
        AlgorithmParameters parameters = AlgorithmParameters.getInstance("EC");
        parameters.init(new ECGenParameterSpec("secp256r1"));
        BigInteger value = new BigInteger(1, Base64.getUrlDecoder().decode(properties.privateKey()));
        return KeyFactory.getInstance("EC").generatePrivate(
                new ECPrivateKeySpec(value, parameters.getParameterSpec(ECParameterSpec.class)));
    }

    private static String encode(String json) {
        return URL.encodeToString(json.getBytes(StandardCharsets.UTF_8));
    }
}
