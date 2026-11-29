package com.do_an_tot_nghiep.k28.billing;

import com.do_an_tot_nghiep.k28.account.entity.NguoiDung;
import com.do_an_tot_nghiep.k28.account.entity.VaiTro;
import com.do_an_tot_nghiep.k28.account.repository.NguoiDungRepository;
import com.do_an_tot_nghiep.k28.account.repository.VaiTroRepository;
import com.do_an_tot_nghiep.k28.common.job.JobWorker;
import com.do_an_tot_nghiep.k28.support.AbstractIntegrationTest;
import jakarta.servlet.http.Cookie;
import java.nio.ByteBuffer;
import java.nio.ByteOrder;
import java.nio.charset.StandardCharsets;
import java.time.Clock;
import java.time.LocalDate;
import java.time.ZoneId;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.MediaType;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.mock.web.MockMultipartFile;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.test.context.TestPropertySource;
import org.springframework.test.web.servlet.ResultActions;
import org.springframework.test.web.servlet.request.MockHttpServletRequestBuilder;
import tools.jackson.databind.JsonNode;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.multipart;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@TestPropertySource(properties = "app.billing.enforce=true")
class FR15PersonalizationTest extends AbstractIntegrationTest {

    private static final String PASSWORD = "matkhau123";
    private static final String HCM = "Asia/Ho_Chi_Minh";
    private static final String[][] WORDS = {
            {"receipt", "biên lai"},
            {"invoice", "hóa đơn"},
            {"deadline", "hạn chót"},
            {"schedule", "lịch trình"},
            {"budget", "ngân sách"}
    };

    @Autowired NguoiDungRepository users;
    @Autowired VaiTroRepository roles;
    @Autowired PasswordEncoder passwords;
    @Autowired JdbcTemplate jdbc;
    @Autowired JobWorker worker;
    @Autowired Clock clock;

    @Test
    void tc32_personalReviewUsesOwnMistakesOncePerWeek() throws Exception {
        Actor free = actor(null);
        cards(free);
        String freePractice = body(practice(free, null).andExpect(status().isCreated())).get("id").asString();
        submitWrong(free, freePractice).andExpect(status().isCreated());
        JsonNode freeProfile = body(send(free, get("/api/v1/practice/personal-review")).andExpect(status().isOk()));
        assertThat(freeProfile.get("theYeu").size()).isPositive();
        assertThat(freeProfile.get("coQuyen").asBoolean()).isFalse();
        assertThat(freeProfile.get("coTheTaoKeHoach").asBoolean()).isFalse();
        send(free, post("/api/v1/practice/personal-review/plan"))
                .andExpect(status().isUnprocessableContent())
                .andExpect(jsonPath("$.details.quyenLoi").value("CA_NHAN_HOA"))
                .andExpect(jsonPath("$.details.goiCanNangCap").value("PRO"));
        practice(free, "HO_SO_LOI")
                .andExpect(status().isUnprocessableContent())
                .andExpect(jsonPath("$.details.quyenLoi").value("CA_NHAN_HOA"));

        Actor pro = actor("PRO");
        cards(pro);
        practice(pro, "HO_SO_LOI").andExpect(status().isUnprocessableContent());
        send(pro, post("/api/v1/practice/personal-review/plan")).andExpect(status().isUnprocessableContent());
        String proPractice = body(practice(pro, null).andExpect(status().isCreated())).get("id").asString();
        submitWrong(pro, proPractice).andExpect(status().isCreated());

        JsonNode profile = body(send(pro, get("/api/v1/practice/personal-review")).andExpect(status().isOk()));
        assertThat(profile.get("coTheTaoKeHoach").asBoolean()).isTrue();
        assertThat(profile.get("nhomLoi").size()).isPositive();
        JsonNode accepted = body(send(pro, post("/api/v1/practice/personal-review/plan")).andExpect(status().isAccepted()));
        String requestId = accepted.get("requestId").asString();
        runJobs();
        JsonNode plan = body(send(pro, get("/api/v1/ai/requests/" + requestId)).andExpect(status().isOk()));
        assertThat(plan.get("loai").asString()).isEqualTo("ON_TAP_CA_NHAN");
        assertThat(plan.get("trangThai").asString()).isEqualTo("HOAN_TAT");
        assertThat(plan.get("ketQua").get("trongTam").size()).isPositive();
        assertThat(plan.get("ketQua").get("baiTap").size()).isPositive();
        JsonNode again = body(send(pro, post("/api/v1/practice/personal-review/plan")).andExpect(status().isOk()));
        assertThat(again.get("requestId").asString()).isEqualTo(requestId);
        assertThat(body(send(pro, get("/api/v1/practice/personal-review"))).get("keHoachId").asString())
                .isEqualTo(requestId);

        JsonNode session = body(practice(pro, "HO_SO_LOI").andExpect(status().isCreated()));
        assertThat(session.get("nguon").asString()).isEqualTo("HO_SO_LOI");
    }

    @Test
    void tc32_sentenceFeedbackRemembersRepeatedMistakesForPaidPlans() throws Exception {
        Actor pro = actor("PRO");
        String first = body(send(pro, post("/api/v1/ai/sentence-feedback"),
                Map.of("tu", "budget", "cau", "we need a budget")).andExpect(status().isAccepted()))
                .get("requestId").asString();
        runJobs();
        jdbc.update("""
                UPDATE yeu_cau_ai SET ket_qua_json = JSON_SET(ket_qua_json, '$.loi', JSON_ARRAY(JSON_OBJECT(
                    'loai', 'NGU_PHAP', 'doanGoc', 'we need', 'doanSua', 'We need', 'giaiThich', 'Viết hoa đầu câu')))
                WHERE id = ?
                """, Long.valueOf(first));
        String second = body(send(pro, post("/api/v1/ai/sentence-feedback"),
                Map.of("tu", "invoice", "cau", "send the invoice")).andExpect(status().isAccepted()))
                .get("requestId").asString();
        runJobs();
        JsonNode result = body(send(pro, get("/api/v1/ai/requests/" + second)).andExpect(status().isOk()));
        assertThat(result.get("phienBanPrompt").asString()).isEqualTo("sentence-v2");
        assertThat(result.get("ketQua").get("loiLapLai").size()).isEqualTo(1);

        Actor free = actor(null);
        String freeRequest = body(send(free, post("/api/v1/ai/sentence-feedback"),
                Map.of("tu", "budget", "cau", "we need a budget")).andExpect(status().isAccepted()))
                .get("requestId").asString();
        runJobs();
        JsonNode freeResult = body(send(free, get("/api/v1/ai/requests/" + freeRequest)));
        assertThat(freeResult.get("phienBanPrompt").asString()).isEqualTo("sentence-v1");
        assertThat(freeResult.get("ketQua").get("loiLapLai").size()).isZero();
    }

    @Test
    void tc33_examGoalShowsDailyTargetAndForecastOnlyForPaidPlans() throws Exception {
        Actor free = actor(null);
        cards(free);
        learned(free);
        send(free, get("/api/v1/me/exam-goal")).andExpect(status().isNoContent());
        LocalDate homNay = LocalDate.now(clock.withZone(ZoneId.of(HCM)));
        send(free, put("/api/v1/me/exam-goal"), goal(homNay, 0)).andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.fieldErrors[?(@.field == 'ngayThi')]").exists());
        JsonNode freeGoal = body(send(free, put("/api/v1/me/exam-goal"), goal(homNay, 100)).andExpect(status().isOk()));
        assertThat(freeGoal.get("soTuDaHoc").asLong()).isEqualTo(5);
        assertThat(freeGoal.get("soTuConLai").asLong()).isEqualTo(995);
        assertThat(freeGoal.get("soNgayConLai").asLong()).isEqualTo(100);
        assertThat(freeGoal.get("soTuMoiNgayCan").asInt()).isEqualTo(10);
        assertThat(freeGoal.get("coDuBao").asBoolean()).isFalse();
        assertThat(freeGoal.get("tocDoHienTai").isNull()).isTrue();
        assertThat(freeGoal.get("kipHan").isNull()).isTrue();

        Actor pro = actor("PRO");
        cards(pro);
        learned(pro);
        JsonNode proGoal = body(send(pro, put("/api/v1/me/exam-goal"), goal(homNay, 100)).andExpect(status().isOk()));
        assertThat(proGoal.get("coDuBao").asBoolean()).isTrue();
        assertThat(proGoal.get("tocDoHienTai").asDouble()).isZero();
        assertThat(proGoal.get("kipHan").asBoolean()).isFalse();
        send(pro, delete("/api/v1/me/exam-goal")).andExpect(status().isNoContent());
        send(pro, get("/api/v1/me/exam-goal")).andExpect(status().isNoContent());
    }

    @Test
    void tc34_phonemeProgressIsPremiumAndBuiltFromAssessments() throws Exception {
        Actor pro = actor("PRO");
        cards(pro);
        send(pro, get("/api/v1/pronunciation/phonemes"))
                .andExpect(status().isUnprocessableContent())
                .andExpect(jsonPath("$.details.quyenLoi").value("PHAT_AM_CHUYEN_SAU"))
                .andExpect(jsonPath("$.details.goiCanNangCap").value("PREMIUM"));

        Actor premium = actor("PREMIUM");
        cards(premium);
        long card = cardId(premium, "deadline");
        JsonNode assessed = body(mockMvc.perform(multipart("/api/v1/pronunciation/assessments")
                        .file(new MockMultipartFile("file", "ghi-am.wav", "audio/wav", wav(1000, 3)))
                        .param("theId", String.valueOf(card)).cookie(premium.session()).with(xsrf()))
                .andExpect(status().isCreated()));
        assertThat(assessed.get("chiSo").get("tu").get(0).get("amVi").size()).isPositive();
        Integer saved = jdbc.queryForObject("SELECT COUNT(*) FROM diem_am_vi WHERE nguoi_dung_id = ?",
                Integer.class, premium.id());
        assertThat(saved).isPositive();

        send(premium, get("/api/v1/pronunciation/phonemes?soNgay=5")).andExpect(status().isBadRequest());
        JsonNode progress = body(send(premium, get("/api/v1/pronunciation/phonemes?soNgay=30")).andExpect(status().isOk()));
        assertThat(progress.get("moPhong").asBoolean()).isTrue();
        assertThat(progress.get("amVi").size()).isPositive();
        String amVi = progress.get("amVi").get(0).get("amVi").asString();
        JsonNode drill = body(send(premium, get("/api/v1/pronunciation/phonemes/drill?amVi=" + amVi))
                .andExpect(status().isOk()));
        assertThat(drill.get("tu").get(0).get("theId").asString()).isEqualTo(String.valueOf(card));
    }

    @Test
    void tc35_conversationUsesLearningWordsForPremiumOnly() throws Exception {
        Actor pro = actor("PRO");
        cards(pro);
        learned(pro);
        send(pro, post("/api/v1/ai/conversations"), Map.of())
                .andExpect(status().isUnprocessableContent())
                .andExpect(jsonPath("$.details.quyenLoi").value("HOI_THOAI_AI"))
                .andExpect(jsonPath("$.details.goiCanNangCap").value("PREMIUM"));

        Actor premium = actor("PREMIUM");
        send(premium, post("/api/v1/ai/conversations"), Map.of()).andExpect(status().isUnprocessableContent());
        cards(premium);
        learned(premium);
        JsonNode started = body(send(premium, post("/api/v1/ai/conversations"), Map.of("chuDe", "Công việc"))
                .andExpect(status().isCreated()));
        String id = started.get("id").asString();
        assertThat(started.get("tuMucTieu").size()).isEqualTo(5);
        assertThat(started.get("trangThaiCho").asString()).isEqualTo("CHO");
        send(premium, post("/api/v1/ai/conversations/" + id + "/messages"), Map.of("noiDung", "Hello"))
                .andExpect(status().isConflict());
        runJobs();
        JsonNode opened = body(send(premium, get("/api/v1/ai/conversations/" + id)).andExpect(status().isOk()));
        assertThat(opened.get("luot").size()).isEqualTo(1);
        assertThat(opened.get("luot").get(0).get("vai").asString()).isEqualTo("AI");

        String word = started.get("tuMucTieu").get(0).get("tu").asString();
        send(premium, post("/api/v1/ai/conversations/" + id + "/messages"),
                Map.of("noiDung", "I always check the " + word + " first."))
                .andExpect(status().isAccepted());
        runJobs();
        JsonNode replied = body(send(premium, get("/api/v1/ai/conversations/" + id)));
        assertThat(replied.get("luot").size()).isEqualTo(3);
        assertThat(replied.get("luot").get(2).get("nhanXet").asString()).isNotBlank();
        assertThat(replied.get("tuDaDung").get(0).asString()).isEqualTo(word);
        assertThat(replied.get("soLuotNguoiHoc").asInt()).isEqualTo(1);

        Actor other = actor("PREMIUM");
        send(other, get("/api/v1/ai/conversations/" + id)).andExpect(status().isNotFound());
        JsonNode quota = body(send(premium, get("/api/v1/me/service-quota"))).get("hanMuc");
        JsonNode hoiThoai = null;
        for (JsonNode item : quota) {
            if ("HOI_THOAI".equals(item.get("loai").asString())) {
                hoiThoai = item;
            }
        }
        assertThat(hoiThoai).isNotNull();
        assertThat(hoiThoai.get("soDung").asInt()).isEqualTo(2);
        JsonNode plans = body(send(premium, get("/api/v1/billing/plans")));
        for (JsonNode plan : plans) {
            boolean isPremium = "PREMIUM".equals(plan.get("ma").asString());
            assertThat(plan.get("hoiThoaiAi").asBoolean()).isEqualTo(isPremium);
            assertThat(plan.get("phatAmChuyenSau").asBoolean()).isEqualTo(isPremium);
            assertThat(plan.get("caNhanHoa").asBoolean()).isEqualTo(!"FREE".equals(plan.get("ma").asString()));
        }
    }

    private Map<String, Object> goal(LocalDate homNay, int soNgay) {
        return Map.of("kyThi", "IELTS", "diemMucTieu", "6.5", "ngayThi", homNay.plusDays(soNgay).toString(),
                "soTuMucTieu", 1000);
    }

    private void learned(Actor actor) {
        jdbc.update("""
                INSERT INTO tien_do_the (nguoi_dung_id, the_id, chieu_hoc, trang_thai, han_on_at)
                SELECT ?, c.id, 'EN_VI', 'DANG_HOC', UTC_TIMESTAMP(3) + INTERVAL c.id SECOND
                FROM the_tu_vung c WHERE c.bo_the_id = ?
                """, actor.id(), Long.valueOf(actor.deckId()));
    }

    private long cardId(Actor actor, String tu) {
        return jdbc.queryForObject("SELECT id FROM the_tu_vung WHERE bo_the_id = ? AND tu = ?", Long.class,
                Long.valueOf(actor.deckId()), tu);
    }

    private void runJobs() {
        for (int i = 0; i < 10 && worker.runOnce("test-worker") > 0; i++) {
            continue;
        }
    }

    private ResultActions practice(Actor actor, String nguon) throws Exception {
        return nguon == null
                ? send(actor, post("/api/v1/practice/sessions"), Map.of("loaiBai", "NHAP_TU_THEO_NGHIA", "soCau", 5))
                : send(actor, post("/api/v1/practice/sessions"),
                        Map.of("loaiBai", "NHAP_TU_THEO_NGHIA", "soCau", 5, "nguon", nguon));
    }

    private ResultActions submitWrong(Actor actor, String id) throws Exception {
        jdbc.update("UPDATE bai_luyen SET created_at = TIMESTAMPADD(SECOND, -600, created_at) WHERE id = ?",
                Long.valueOf(id));
        List<Map<String, Object>> traLoi = new ArrayList<>();
        jdbc.query("SELECT id FROM cau_hoi_bai_luyen WHERE bai_id = ? ORDER BY thu_tu",
                rs -> {
                    traLoi.add(Map.of("cauHoiId", rs.getString("id"), "noiDung", "zzzz"));
                }, Long.valueOf(id));
        return send(actor, post("/api/v1/practice/sessions/" + id + "/submissions"), Map.of(
                "submitKey", "k-" + UUID.randomUUID(), "thoiGian", 60000, "traLoi", traLoi));
    }

    private void cards(Actor actor) throws Exception {
        for (String[] word : WORDS) {
            send(actor, post("/api/v1/decks/" + actor.deckId() + "/cards"), Map.of("tu", word[0], "nghiaVi", word[1]))
                    .andExpect(status().isCreated());
        }
    }

    private ResultActions send(Actor actor, MockHttpServletRequestBuilder request) throws Exception {
        return mockMvc.perform(request.cookie(actor.session()).with(xsrf()));
    }

    private ResultActions send(Actor actor, MockHttpServletRequestBuilder request, Object body) throws Exception {
        return mockMvc.perform(request.cookie(actor.session()).with(xsrf())
                .contentType(MediaType.APPLICATION_JSON).content(toJson(body)));
    }

    private JsonNode body(ResultActions result) throws Exception {
        return jsonMapper.readTree(result.andReturn().getResponse().getContentAsString(StandardCharsets.UTF_8));
    }

    private byte[] wav(int millis, int seed) {
        int dataBytes = 16000 * millis / 1000 * 2;
        ByteBuffer buffer = ByteBuffer.allocate(44 + dataBytes).order(ByteOrder.LITTLE_ENDIAN);
        buffer.put("RIFF".getBytes()).putInt(36 + dataBytes).put("WAVE".getBytes());
        buffer.put("fmt ".getBytes()).putInt(16).putShort((short) 1).putShort((short) 1)
                .putInt(16000).putInt(32000).putShort((short) 2).putShort((short) 16);
        buffer.put("data".getBytes()).putInt(dataBytes);
        for (int i = 0; buffer.remaining() >= 2; i++) {
            buffer.putShort((short) (Math.sin(i * (seed + 1) / 10.0) * 4000));
        }
        return buffer.array();
    }

    private Actor actor(String goiMa) throws Exception {
        String email = UUID.randomUUID() + "@test.local";
        NguoiDung user = NguoiDung.register(email, "Personalization tester", passwords.encode(PASSWORD),
                HCM, roles.findByMa(VaiTro.USER).orElseThrow());
        user.verifyEmail(clock.instant());
        Long id = users.saveAndFlush(user).getId();
        if (goiMa != null) {
            jdbc.update("""
                    INSERT INTO dang_ky_goi (nguoi_dung_id, goi_ma, bat_dau_at, het_han_at, trang_thai)
                    VALUES (?, ?, UTC_TIMESTAMP(3) - INTERVAL 1 DAY, UTC_TIMESTAMP(3) + INTERVAL 30 DAY, 'HIEU_LUC')
                    """, id, goiMa);
        }
        Cookie session = mockMvc.perform(post("/api/v1/auth/login").with(xsrf()).with(randomIp())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(toJson(Map.of("email", email, "password", PASSWORD))))
                .andExpect(status().isOk()).andReturn().getResponse().getCookie("SESSION");
        assertThat(session).isNotNull();
        String deckId = jsonMapper.readTree(mockMvc.perform(post("/api/v1/decks").cookie(session).with(xsrf())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(toJson(Map.of("ten", "Bộ " + UUID.randomUUID(), "trinhDo", "CO_BAN"))))
                .andExpect(status().isCreated()).andReturn().getResponse().getContentAsString(StandardCharsets.UTF_8))
                .get("id").asString();
        return new Actor(id, session, deckId);
    }

    private record Actor(Long id, Cookie session, String deckId) {
    }
}
