package com.do_an_tot_nghiep.k28.billing;

import com.do_an_tot_nghiep.k28.account.entity.NguoiDung;
import com.do_an_tot_nghiep.k28.account.repository.NguoiDungRepository;
import com.do_an_tot_nghiep.k28.account.repository.VaiTroRepository;
import com.do_an_tot_nghiep.k28.billing.gateway.VnpaySigner;
import com.do_an_tot_nghiep.k28.support.AbstractIntegrationTest;
import jakarta.servlet.http.Cookie;
import java.net.URLDecoder;
import java.nio.charset.StandardCharsets;
import java.time.Instant;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.UUID;
import java.util.concurrent.Executors;
import java.util.concurrent.TimeUnit;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.MediaType;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.test.context.TestPropertySource;
import org.springframework.test.web.servlet.ResultActions;
import org.springframework.test.web.servlet.request.MockHttpServletRequestBuilder;
import org.springframework.web.util.UriComponentsBuilder;
import tools.jackson.databind.JsonNode;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.header;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@TestPropertySource(properties = {
        "app.billing.provider=vnpay", "app.billing.vnpay.tmn-code=TESTTMN1",
        "app.billing.vnpay.hash-secret=test-vnpay-secret"
})
class FR15VnpayTest extends AbstractIntegrationTest {

    private static final VnpaySigner SIGNER = new VnpaySigner("test-vnpay-secret");
    private static final String PAYMENT_DATE = "20261210130012";
    private static final String TRANSACTION_NO = "14653001";
    private static final String REDIRECT = "http://localhost:3000/thanh-toan-ket-qua";
    private static final Map<String, String> CHECKOUT = Map.of("goiMa", "PRO", "chuKy", "THANG");

    @Autowired JdbcTemplate jdbc;
    @Autowired NguoiDungRepository users;
    @Autowired VaiTroRepository roles;
    @Autowired PasswordEncoder passwords;

    @Test
    void tc21_returnOnlyReadsAndConcurrentIpnActivatesExactlyOnce() throws Exception {
        Actor actor = actor(false);
        JsonNode order = checkout(actor);
        String orderId = order.path("maDon").asString();
        Map<String, String> fields = fields(order);
        assertThat(order.path("paymentUrl").asString()).startsWith("https://sandbox.vnpaytest.vn/");
        callback("return", fields).andExpect(status().isFound())
                .andExpect(header().string("Location", REDIRECT + "?maDon=" + orderId));
        mockMvc.perform(get("/api/v1/billing/transactions/" + orderId).cookie(actor.session()))
                .andExpect(jsonPath("$.trangThai").value("CHO_THANH_TOAN"));
        assertThat(subscriptionCount(actor)).isZero();

        try (var executor = Executors.newFixedThreadPool(2)) {
            var first = executor.submit(() -> ipnCode(fields));
            var second = executor.submit(() -> ipnCode(fields));
            assertThat(List.of(first.get(10, TimeUnit.SECONDS), second.get(10, TimeUnit.SECONDS)))
                    .containsExactlyInAnyOrder("00", "02");
        }
        assertThat(subscriptionCount(actor)).isEqualTo(1);
        assertThat(orderStatus(orderId)).isEqualTo("THANH_CONG");
        mockMvc.perform(get("/api/v1/billing/transactions/" + orderId + "/receipt").cookie(actor.session()))
                .andExpect(status().isOk());
    }

    @Test
    void tc21_ipnCanConfirmWithoutBrowserAndRejectsInvalidCallbacks() throws Exception {
        Actor actor = actor(false);
        JsonNode order = checkout(actor);
        String orderId = order.path("maDon").asString();
        Map<String, String> fields = fields(order);

        assertThat(ipnCode(fields, Map.of("vnp_SecureHash", "incorrect"))).isEqualTo("97");
        assertThat(ipnCode(changed(fields, "vnp_TmnCode", "OTHER001"))).isEqualTo("97");
        assertThat(ipnCode(changed(fields, "vnp_Amount", "100"))).isEqualTo("04");
        assertThat(ipnCode(changed(fields, "vnp_PayDate", "20261131130012"))).isEqualTo("99");
        assertThat(ipnCode(changed(fields, "vnp_TxnRef", "MISSING"))).isEqualTo("01");
        callback("return", changed(fields, "vnp_Amount", "100")).andExpect(status().isFound())
                .andExpect(header().string("Location", REDIRECT + "?loi=SAI_SO_TIEN"));
        assertThat(subscriptionCount(actor)).isZero();

        jdbc.update("UPDATE giao_dich_thanh_toan SET cong = 'MO_PHONG' WHERE ma_don = ?", orderId);
        assertThat(ipnCode(fields)).isEqualTo("01");
        assertThat(orderStatus(orderId)).isEqualTo("CHO_THANH_TOAN");
        jdbc.update("UPDATE giao_dich_thanh_toan SET cong = 'VNPAY' WHERE ma_don = ?", orderId);
        assertThat(ipnCode(fields)).isEqualTo("00");
        assertThat(orderStatus(orderId)).isEqualTo("THANH_CONG");
    }

    @Test
    void tc21_cancelIsRecordedOnlyByIpn() throws Exception {
        Actor actor = actor(false);
        JsonNode order = checkout(actor);
        String orderId = order.path("maDon").asString();
        Map<String, String> cancelled = changed(fields(order), "vnp_ResponseCode", "24");
        cancelled.put("vnp_TransactionStatus", "02");
        callback("return", cancelled).andExpect(status().isFound());
        assertThat(orderStatus(orderId)).isEqualTo("CHO_THANH_TOAN");
        assertThat(ipnCode(cancelled)).isEqualTo("00");
        assertThat(ipnCode(cancelled)).isEqualTo("02");
        assertThat(orderStatus(orderId)).isEqualTo("THAT_BAI");
        assertThat(subscriptionCount(actor)).isZero();
    }

    @Test
    void tc21_lateSuccessRecordsProviderDataOnceWithOrWithoutPriorExpiration() throws Exception {
        for (boolean alreadyExpired : List.of(false, true)) {
            Actor actor = actor(false);
            JsonNode order = checkout(actor);
            String orderId = order.path("maDon").asString();
            jdbc.update("UPDATE giao_dich_thanh_toan SET tao_at = UTC_TIMESTAMP(3) - INTERVAL 16 MINUTE WHERE ma_don = ?",
                    orderId);
            assertThat(orderStatus(orderId)).isEqualTo("CHO_THANH_TOAN");
            if (alreadyExpired) {
                mockMvc.perform(get("/api/v1/billing/transactions/" + orderId).cookie(actor.session()))
                        .andExpect(jsonPath("$.trangThai").value("HET_HAN"));
            }

            assertThat(ipnCode(fields(order))).isEqualTo("00");
            assertThat(ipnCode(changed(fields(order), "vnp_TransactionNo", "14653002"))).isEqualTo("02");
            assertThat(subscriptionCount(actor)).isZero();
            assertThat(orderStatus(orderId)).isEqualTo("HET_HAN");
            assertThat(jdbc.queryForObject("SELECT ma_giao_dich_cong FROM giao_dich_thanh_toan WHERE ma_don = ?",
                    String.class, orderId)).isEqualTo(TRANSACTION_NO);
            assertThat(jdbc.queryForObject("""
                    SELECT JSON_UNQUOTE(JSON_EXTRACT(du_lieu_cong_json, '$.vnp_PayDate'))
                      FROM giao_dich_thanh_toan WHERE ma_don = ?
                    """, String.class, orderId)).isEqualTo(PAYMENT_DATE);
            assertThat(jdbc.queryForObject("SELECT hoan_tat_at FROM giao_dich_thanh_toan WHERE ma_don = ?",
                    java.sql.Timestamp.class, orderId)).isNull();
        }
    }

    @Test
    void tc21_minimumAppliesToBothAdminPricesAndLegacyCheckout() throws Exception {
        Actor admin = actor(true);
        long version = jdbc.queryForObject("SELECT version FROM goi_dich_vu WHERE ma = 'PRO'", Long.class);
        for (String field : List.of("giaThang", "giaNam")) {
            Map<String, Object> body = new HashMap<>(Map.of("ten", "Pro", "giaThang", 5000, "giaNam", 5000,
                    "hoatDong", true, "phatAm", true, "lyDo", "Kiểm tra giá tối thiểu",
                    "version", version));
            body.put(field, 4999);
            mockMvc.perform(put("/api/v1/admin/plans/PRO").cookie(admin.session()).with(xsrf())
                            .contentType(MediaType.APPLICATION_JSON).content(toJson(body)))
                    .andExpect(status().isUnprocessableContent())
                    .andExpect(jsonPath("$.fieldErrors[0].field").value(field));
        }

        Actor learner = actor(false);
        long price = jdbc.queryForObject("SELECT gia_thang FROM goi_dich_vu WHERE ma = 'PRO'", Long.class);
        try {
            jdbc.update("UPDATE goi_dich_vu SET gia_thang = 4999 WHERE ma = 'PRO'");
            for (String endpoint : List.of("quotes", "checkouts")) {
                mockMvc.perform(post("/api/v1/billing/" + endpoint).cookie(learner.session()).with(xsrf())
                                .contentType(MediaType.APPLICATION_JSON).content(toJson(CHECKOUT)))
                        .andExpect(status().isUnprocessableContent())
                        .andExpect(jsonPath("$.fieldErrors[0].field").value("chuKy"));
            }
            assertThat(jdbc.queryForObject("SELECT COUNT(*) FROM giao_dich_thanh_toan WHERE nguoi_dung_id = ?",
                    Integer.class, learner.id())).isZero();
            jdbc.update("UPDATE goi_dich_vu SET gia_thang = 5000 WHERE ma = 'PRO'");
            assertThat(checkout(learner).path("soTien").asLong()).isEqualTo(5000);
        } finally {
            jdbc.update("UPDATE goi_dich_vu SET gia_thang = ? WHERE ma = 'PRO'", price);
        }
    }

    @Test
    void tc21_replayRejectsAUrlSignedWithPreviousCredentials() throws Exception {
        Actor learner = actor(false);
        JsonNode order = checkout(learner);
        String paymentUrl = order.path("paymentUrl").asString();
        assertThat(checkout(learner).path("paymentUrl").asString()).isEqualTo(paymentUrl);

        Map<String, String> fields = new HashMap<>();
        UriComponentsBuilder.fromUriString(paymentUrl).build().getQueryParams().forEach((key, values) ->
                fields.put(key, URLDecoder.decode(values.getFirst(), StandardCharsets.US_ASCII)));
        fields.remove("vnp_SecureHash");
        String oldUrl = paymentUrl.split("\\?", 2)[0] + "?" + new VnpaySigner("previous-vnpay-secret").query(fields);
        jdbc.update("UPDATE giao_dich_thanh_toan SET payment_url = ? WHERE ma_don = ?",
                oldUrl, order.path("maDon").asString());

        mockMvc.perform(post("/api/v1/billing/checkouts").cookie(learner.session()).with(xsrf())
                        .contentType(MediaType.APPLICATION_JSON).content(toJson(CHECKOUT)))
                .andExpect(status().isConflict());
    }

    @Test
    void tc21_pendingOrderFromPreviousGatewayDoesNotReturnItsSavedUrl() throws Exception {
        Actor learner = actor(false);
        String expiredOrder = checkout(learner).path("maDon").asString();
        jdbc.update("UPDATE giao_dich_thanh_toan SET cong = 'MO_PHONG' WHERE ma_don = ?", expiredOrder);

        mockMvc.perform(post("/api/v1/billing/checkouts").cookie(learner.session()).with(xsrf())
                        .contentType(MediaType.APPLICATION_JSON).content(toJson(CHECKOUT)))
                .andExpect(status().isConflict());
        assertThat(jdbc.queryForObject("SELECT COUNT(*) FROM giao_dich_thanh_toan WHERE nguoi_dung_id = ?",
                Integer.class, learner.id())).isEqualTo(1);

        jdbc.update("UPDATE giao_dich_thanh_toan SET tao_at = UTC_TIMESTAMP(3) - INTERVAL 16 MINUTE WHERE ma_don = ?",
                expiredOrder);
        JsonNode replacement = checkout(learner);
        assertThat(replacement.path("maDon").asString()).isNotEqualTo(expiredOrder);
        assertThat(replacement.path("paymentUrl").asString()).startsWith("https://sandbox.vnpaytest.vn/");
        assertThat(replacement.path("moPhong").asBoolean()).isFalse();
    }

    private Actor actor(boolean admin) throws Exception {
        String email = UUID.randomUUID() + "@test.local";
        String password = "matkhau123";
        var userRole = roles.findByMa("USER").orElseThrow();
        var user = NguoiDung.register(email, "VNPAY tester", passwords.encode(password), "Asia/Ho_Chi_Minh", userRole);
        if (admin) {
            user.replaceRoles(Set.of(userRole, roles.findByMa("ADMIN").orElseThrow()));
        }
        user.verifyEmail(Instant.now());
        Long id = users.saveAndFlush(user).getId();
        Cookie session = mockMvc.perform(post("/api/v1/auth/login").with(xsrf()).with(randomIp())
                        .contentType(MediaType.APPLICATION_JSON).content(toJson(Map.of("email", email, "password", password))))
                .andExpect(status().isOk()).andReturn().getResponse().getCookie("SESSION");
        assertThat(session).isNotNull();
        return new Actor(id, session);
    }

    private JsonNode checkout(Actor actor) throws Exception {
        return jsonMapper.readTree(mockMvc.perform(post("/api/v1/billing/checkouts").cookie(actor.session()).with(xsrf())
                        .contentType(MediaType.APPLICATION_JSON).content(toJson(CHECKOUT)))
                .andExpect(status().isCreated()).andReturn().getResponse().getContentAsString());
    }

    private ResultActions callback(String endpoint, Map<String, String> fields) throws Exception {
        return callback(endpoint, fields, Map.of());
    }

    private ResultActions callback(String endpoint, Map<String, String> fields, Map<String, String> tampered) throws Exception {
        Map<String, String> signed = new HashMap<>();
        UriComponentsBuilder.fromUriString("http://localhost/?" + SIGNER.query(fields)).build().getQueryParams()
                .forEach((key, values) -> signed.put(key, URLDecoder.decode(values.getFirst(), StandardCharsets.US_ASCII)));
        signed.putAll(tampered);
        MockHttpServletRequestBuilder request = get("/api/v1/billing/vnpay/" + endpoint);
        signed.forEach(request::param);
        return mockMvc.perform(request);
    }

    private String ipnCode(Map<String, String> fields) throws Exception {
        return ipnCode(fields, Map.of());
    }

    private String ipnCode(Map<String, String> fields, Map<String, String> tampered) throws Exception {
        return jsonMapper.readTree(callback("ipn", fields, tampered).andExpect(status().isOk())
                .andReturn().getResponse().getContentAsString()).path("RspCode").asString();
    }

    private static Map<String, String> fields(JsonNode order) {
        return Map.of("vnp_TmnCode", "TESTTMN1", "vnp_TxnRef", order.path("maDon").asString(),
                "vnp_Amount", Long.toString(order.path("soTien").asLong() * 100),
                "vnp_TransactionNo", TRANSACTION_NO, "vnp_PayDate", PAYMENT_DATE,
                "vnp_ResponseCode", "00", "vnp_TransactionStatus", "00");
    }

    private static Map<String, String> changed(Map<String, String> fields, String field, String value) {
        Map<String, String> copy = new HashMap<>(fields);
        copy.put(field, value);
        return copy;
    }

    private int subscriptionCount(Actor actor) {
        return jdbc.queryForObject("SELECT COUNT(*) FROM dang_ky_goi WHERE nguoi_dung_id = ?", Integer.class, actor.id());
    }

    private String orderStatus(String id) {
        return jdbc.queryForObject("SELECT trang_thai FROM giao_dich_thanh_toan WHERE ma_don = ?", String.class, id);
    }

    private record Actor(Long id, Cookie session) {
    }
}
