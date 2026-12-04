package com.do_an_tot_nghiep.k28.learning;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.patch;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.do_an_tot_nghiep.k28.account.entity.NguoiDung;
import com.do_an_tot_nghiep.k28.account.entity.VaiTro;
import com.do_an_tot_nghiep.k28.account.repository.NguoiDungRepository;
import com.do_an_tot_nghiep.k28.account.repository.VaiTroRepository;
import com.do_an_tot_nghiep.k28.account.service.SettingsService;
import com.do_an_tot_nghiep.k28.support.AbstractIntegrationTest;
import jakarta.servlet.http.Cookie;
import java.time.Clock;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.TreeMap;
import java.util.UUID;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.MediaType;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.test.web.servlet.MvcResult;
import org.springframework.test.web.servlet.ResultActions;
import tools.jackson.databind.JsonNode;

class FR02LevelPathTest extends AbstractIntegrationTest {

    private static final String PASSWORD = "matkhau123";

    @Autowired
    NguoiDungRepository users;
    @Autowired
    VaiTroRepository roles;
    @Autowired
    PasswordEncoder passwords;
    @Autowired
    Clock clock;
    @Autowired
    JdbcTemplate jdbc;
    @Autowired
    SettingsService settings;

    @Test
    void fr02_fourLevelsGetDifferentNewCardsWithinTheSameQuota() throws Exception {
        Map<String, Map<Integer, Integer>> table = new LinkedHashMap<>();
        for (String level : List.of("MOI_BAT_DAU", "CO_BAN", "TRUNG_CAP", "NANG_CAO")) {
            Learner learner = learner(level, 10, "USER");
            for (int round = 0; round < 10; round++) {
                for (int doKho = 1; doKho <= 5; doKho++) {
                    card(learner, "w" + doKho + "x" + round, doKho);
                }
            }
            table.put(level, levels(create(learner, null, null)));
        }
        System.out.println("BANG_TRINH_DO (doKho=so the moi, han muc 10)");
        table.forEach((level, counts) -> System.out.println("BANG_TRINH_DO " + level + " " + counts));

        assertThat(table.get("MOI_BAT_DAU")).isEqualTo(Map.of(1, 4, 2, 4, 3, 2));
        assertThat(table.get("CO_BAN")).isEqualTo(Map.of(1, 1, 2, 7, 3, 2));
        assertThat(table.get("TRUNG_CAP")).isEqualTo(Map.of(2, 1, 3, 7, 4, 2));
        assertThat(table.get("NANG_CAO")).isEqualTo(Map.of(3, 1, 4, 5, 5, 4));
    }

    @Test
    void fr02_missingLevelsAreFilledAndDailyQuotaStillApplies() throws Exception {
        Learner learner = learner("MOI_BAT_DAU", 4, "USER");
        for (int i = 0; i < 8; i++) {
            card(learner, "hard" + i, 5);
        }

        assertThat(levels(create(learner, null, null))).isEqualTo(Map.of(5, 4));
    }

    @Test
    void fr02_singleDeckCanKeepDeckOrderOrStartWithHardCards() throws Exception {
        Learner learner = learner("MOI_BAT_DAU", 2, "USER");
        long hard = card(learner, "hard", 5);
        long middle = card(learner, "middle", 3);
        long easy = card(learner, "easy", 1);

        assertThat(ids(create(learner, learner.deckId(), "THEO_BO")).subList(0, 2))
                .containsExactly(String.valueOf(hard), String.valueOf(middle));
        assertThat(ids(create(learner, learner.deckId(), "KHO_TRUOC")).subList(0, 2))
                .containsExactly(String.valueOf(hard), String.valueOf(middle));
        assertThat(ids(create(learner, learner.deckId(), null)).getFirst()).isIn(
                String.valueOf(easy), String.valueOf(middle));
    }

    @Test
    void fr02_todayExplainsNewCardsAndSuggestsNextLevelOnlyAfterThirtyGoodReviews() throws Exception {
        Learner learner = learner("TRUNG_CAP", 10, "USER");
        long reviewed = card(learner, "seen", 3);
        for (int i = 0; i < 10; i++) {
            card(learner, "t" + i, i < 8 ? 3 : 4);
        }
        JsonNode session = create(learner, learner.deckId(), null);
        long sessionId = session.get("id").asLong();
        jdbc.update("INSERT INTO tien_do_the (nguoi_dung_id, the_id, chieu_hoc, trang_thai) VALUES (?, ?, 'VI_EN', 'MOI')",
                learner.id(), reviewed);
        long progressId = jdbc.queryForObject("SELECT id FROM tien_do_the WHERE nguoi_dung_id = ? AND the_id = ? AND chieu_hoc = 'VI_EN'",
                Long.class, learner.id(), reviewed);
        history(learner, sessionId, progressId, 29);

        today(learner).andExpect(jsonPath("$.goiYTrinhDo").doesNotExist())
                .andExpect(jsonPath("$.tuMoiTheoTrinhDo.trinhDo").value("TRUNG_CAP"))
                .andExpect(jsonPath("$.tuMoiTheoTrinhDo.soThuThach").value(2));
        history(learner, sessionId, progressId, 1);
        today(learner).andExpect(jsonPath("$.goiYTrinhDo.trinhDoDeXuat").value("NANG_CAO"))
                .andExpect(jsonPath("$.goiYTrinhDo.soLuot").value(30));

        send(learner, "/api/v1/learning/level-suggestion", Map.of("trinhDoDeXuat", "NANG_CAO", "dongY", false))
                .andExpect(status().isNoContent());
        today(learner).andExpect(jsonPath("$.goiYTrinhDo").doesNotExist());
        jdbc.update("UPDATE ho_so_hoc_tap SET tu_choi_de_xuat_at = DATE_SUB(tu_choi_de_xuat_at, INTERVAL 15 DAY) WHERE nguoi_dung_id = ?",
                learner.id());
        send(learner, "/api/v1/learning/level-suggestion", Map.of("trinhDoDeXuat", "NANG_CAO", "dongY", true))
                .andExpect(status().isNoContent());

        assertThat(settings.learning(learner.id()).trinhDo().name()).isEqualTo("NANG_CAO");
        today(learner).andExpect(jsonPath("$.goiYTrinhDo").doesNotExist());
    }

    @Test
    void fr06_knownCardIsScheduledInThirtyDaysWithoutCountingAndCanBeUndone() throws Exception {
        Learner learner = learner("CO_BAN", 5, "USER");
        long known = card(learner, "known", 2);
        card(learner, "other", 2);
        JsonNode session = create(learner, learner.deckId(), null);
        String base = "/api/v1/learning/sessions/" + session.get("id").asString() + "/known";

        send(learner, base, Map.of("theId", String.valueOf(known)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.tienDo.trangThai").value("ON_TAP"))
                .andExpect(jsonPath("$.tienDo.khoangOnNgay").value(30));
        assertThat(count("lich_su_on", learner)).isZero();
        assertThat(count("su_dung_hoc_ngay", learner)).isZero();

        mockMvc.perform(delete(base + "/" + known).cookie(learner.session()).with(xsrf()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.tienDo.trangThai").value("MOI"));
        assertThat(jdbc.queryForObject("SELECT trang_thai FROM phien_hoc_the WHERE phien_id = ? AND the_id = ?",
                String.class, session.get("id").asLong(), known)).isEqualTo("CHUA_TRA_LOI");
    }

    @Test
    void fr06_cardGradedInSessionCannotBeMarkedKnown() throws Exception {
        Learner learner = learner("CO_BAN", 5, "USER");
        long word = card(learner, "graded", 2);
        String sessionId = create(learner, learner.deckId(), null).get("id").asString();
        send(learner, "/api/v1/learning/sessions/" + sessionId + "/reviews", Map.of(
                "clientEventId", UUID.randomUUID().toString(), "theId", String.valueOf(word),
                "chieuHoc", "EN_VI", "danhGia", "QUEN", "expectedVersion", 0,
                "thoiGianTraLoiMs", 1500)).andExpect(status().isCreated());

        send(learner, "/api/v1/learning/sessions/" + sessionId + "/known", Map.of("theId", String.valueOf(word)))
                .andExpect(status().isUnprocessableContent());
        assertThat(jdbc.queryForObject("SELECT khoang_on_ngay FROM tien_do_the WHERE nguoi_dung_id = ? AND the_id = ?",
                Integer.class, learner.id(), word)).isLessThan(30);
    }

    @Test
    void fr12_newWordForgottenThreeTimesEntersNotebookAndRecommendations() throws Exception {
        Learner learner = learner("CO_BAN", 5, "USER");
        long word = card(learner, "forgot", 2);
        String sessionId = create(learner, learner.deckId(), null).get("id").asString();
        for (int version = 0; version < 3; version++) {
            send(learner, "/api/v1/learning/sessions/" + sessionId + "/reviews", Map.of(
                    "clientEventId", UUID.randomUUID().toString(), "theId", String.valueOf(word),
                    "chieuHoc", "EN_VI", "danhGia", "QUEN",
                    "expectedVersion", version == 0 ? 0 : progressVersion(learner, word),
                    "thoiGianTraLoiMs", 1000)).andExpect(status().isCreated());
        }

        mockMvc.perform(get("/api/v1/notebook").cookie(learner.session()))
                .andExpect(jsonPath("$.items[0].theId").value(String.valueOf(word)));
        mockMvc.perform(get("/api/v1/learning/recommendations").cookie(learner.session()))
                .andExpect(jsonPath("$[0].reasonCode").value("QUEN_NHIEU"));
    }

    @Test
    void fr07_wrongAnswersProduceRecommendationButBlankOnesStayOutOfNotebook() throws Exception {
        Learner learner = learner("CO_BAN", 5, "USER");
        for (int i = 0; i < 5; i++) {
            card(learner, "p" + i, 2);
        }
        JsonNode practice = json(send(learner, "/api/v1/practice/sessions", Map.of(
                "loaiBai", "NHAP_TU_THEO_NGHIA", "soCau", 5, "boTheId", learner.deckId()))
                .andExpect(status().isCreated()).andReturn());
        List<Map<String, Object>> answers = new ArrayList<>();
        for (int i = 0; i < 4; i++) {
            answers.add(Map.of("cauHoiId", practice.get("cauHoi").get(i).get("id").asString(), "noiDung", "zzz"));
        }
        send(learner, "/api/v1/practice/sessions/" + practice.get("id").asString() + "/submissions",
                Map.of("submitKey", UUID.randomUUID().toString(), "thoiGian", 1000, "traLoi", answers))
                .andExpect(status().is2xxSuccessful());

        mockMvc.perform(get("/api/v1/notebook").cookie(learner.session()))
                .andExpect(jsonPath("$.totalElements").value(4));
        mockMvc.perform(get("/api/v1/learning/recommendations").cookie(learner.session()))
                .andExpect(jsonPath("$[?(@.reasonCode == 'SAI_BAI_LUYEN')].cardIds.length()").value(4));
    }

    @Test
    void tc25_selfMadeDeckNeedsAdminApprovalBeforeGoingPublic() throws Exception {
        Learner author = learner("CO_BAN", 5, "USER");
        Learner admin = learner("CO_BAN", 5, "ADMIN");
        card(author, "shared", 2);
        send(author, "/api/v1/decks", Map.of("ten", "Public " + UUID.randomUUID(), "trinhDo", "CO_BAN",
                "quyenTruyCap", "CONG_KHAI"))
                .andExpect(status().isUnprocessableEntity())
                .andExpect(jsonPath("$.code").value("BUSINESS_RULE"));
        mockMvc.perform(patch("/api/v1/decks/" + author.deckId()).cookie(author.session()).with(xsrf())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(toJson(Map.of("quyenTruyCap", "CONG_KHAI", "version", 0))))
                .andExpect(status().isUnprocessableEntity());

        send(author, "/api/v1/decks/" + author.deckId() + "/publish-requests", Map.of())
                .andExpect(status().is2xxSuccessful());
        JsonNode queue = json(mockMvc.perform(get("/api/v1/admin/publish-requests?size=100").cookie(admin.session()))
                .andExpect(status().isOk()).andReturn());
        JsonNode mine = null;
        for (JsonNode item : queue.get("items")) {
            if (item.get("boTheId").asString().equals(author.deckId())) {
                mine = item;
            }
        }
        assertThat(mine).isNotNull();
        send(admin, "/api/v1/admin/publish-requests/" + mine.get("id").asString() + "/decision",
                Map.of("quyetDinh", "DUYET", "version", mine.get("version").asLong()))
                .andExpect(status().isOk());

        mockMvc.perform(get("/api/v1/library/decks/" + author.deckId())).andExpect(status().isOk());
        send(admin, "/api/v1/admin/publish-requests/" + mine.get("id").asString() + "/decision",
                Map.of("quyetDinh", "THU_HOI", "lyDo", "thu hồi để kiểm thử",
                        "version", mine.get("version").asLong() + 1))
                .andExpect(status().isOk());
        mockMvc.perform(get("/api/v1/library/decks/" + author.deckId())).andExpect(status().isNotFound());
    }

    @Test
    void fr02_placementAsksTenWordsAndProposesALevel() throws Exception {
        Learner learner = learner("MOI_BAT_DAU", 5, "USER");
        for (int doKho = 1; doKho <= 5; doKho++) {
            for (int i = 0; i < 3; i++) {
                long id = card(learner, "q" + doKho + i, doKho);
                jdbc.update("UPDATE the_tu_vung SET nghia_vi = ? WHERE id = ?", "nghĩa " + id, id);
            }
        }
        jdbc.update("UPDATE bo_the SET bo_mau = TRUE, quyen_truy_cap = 'CONG_KHAI' WHERE id = ?", learner.deckId());
        try {
            JsonNode questions = json(mockMvc.perform(get("/api/v1/learning/placement").cookie(learner.session()))
                    .andExpect(status().isOk()).andReturn());
            assertThat(questions.size()).isEqualTo(10);
            List<Map<String, Object>> answers = new ArrayList<>();
            for (JsonNode question : questions) {
                assertThat(question.get("phuongAn").size()).isEqualTo(4);
                String right = jdbc.queryForObject("SELECT nghia_vi FROM the_tu_vung WHERE id = ?",
                        String.class, question.get("theId").asLong());
                answers.add(Map.of("theId", question.get("theId").asString(), "nghiaVi", right));
            }
            send(learner, "/api/v1/learning/placement", Map.of("traLoi", answers))
                    .andExpect(jsonPath("$.soDung").value(10))
                    .andExpect(jsonPath("$.trinhDoDeXuat").value("NANG_CAO"));
        } finally {
            jdbc.update("UPDATE bo_the SET bo_mau = FALSE, quyen_truy_cap = 'RIENG_TU' WHERE id = ?", learner.deckId());
        }
    }

    private void history(Learner learner, long sessionId, long progressId, int rows) {
        for (int i = 0; i < rows; i++) {
            jdbc.update("INSERT INTO lich_su_on (nguoi_dung_id, client_event_id, phien_id, tien_do_id, danh_gia, "
                            + "thoi_gian, truoc_json, sau_json, phien_ban_thuat_toan, created_at, updated_at) "
                            + "VALUES (?, ?, ?, ?, 'NHO', 1000, '{}', '{}', 'TEST', UTC_TIMESTAMP(3), UTC_TIMESTAMP(3))",
                    learner.id(), UUID.randomUUID().toString(), sessionId, progressId);
        }
    }

    private long progressVersion(Learner learner, long cardId) {
        return jdbc.queryForObject("SELECT version FROM tien_do_the WHERE nguoi_dung_id = ? AND the_id = ?",
                Long.class, learner.id(), cardId);
    }

    private int count(String table, Learner learner) {
        return jdbc.queryForObject("SELECT COUNT(*) FROM " + table + " WHERE nguoi_dung_id = ?",
                Integer.class, learner.id());
    }

    private ResultActions today(Learner learner) throws Exception {
        return mockMvc.perform(get("/api/v1/learning/today").cookie(learner.session())).andExpect(status().isOk());
    }

    private JsonNode create(Learner learner, String deckId, String order) throws Exception {
        Map<String, Object> body = new LinkedHashMap<>();
        body.put("chieuHoc", "EN_VI");
        body.put("quyThoiGian", 10);
        if (deckId != null) {
            body.put("boTheId", deckId);
            body.put("thuTuTuMoi", order);
        }
        return json(send(learner, "/api/v1/learning/sessions", body).andExpect(status().isCreated()).andReturn());
    }

    private List<String> ids(JsonNode session) {
        List<String> ids = new ArrayList<>();
        session.get("hangDoi").forEach(item -> ids.add(item.get("theId").asString()));
        return ids;
    }

    private Map<Integer, Integer> levels(JsonNode session) {
        Map<Integer, Integer> counts = new TreeMap<>();
        ids(session).forEach(id -> counts.merge(jdbc.queryForObject(
                "SELECT do_kho FROM the_tu_vung WHERE id = ?", Integer.class, Long.valueOf(id)), 1, Integer::sum));
        return counts;
    }

    private Learner learner(String level, int newPerDay, String role) throws Exception {
        String email = UUID.randomUUID() + "@test.local";
        NguoiDung user = NguoiDung.register(email, "Level tester", passwords.encode(PASSWORD),
                "Asia/Ho_Chi_Minh", roles.findByMa(role.equals("ADMIN") ? VaiTro.ADMIN : "USER").orElseThrow());
        user.verifyEmail(clock.instant());
        Long userId = users.saveAndFlush(user).getId();
        Cookie session = mockMvc.perform(post("/api/v1/auth/login").with(xsrf()).with(randomIp())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(toJson(Map.of("email", email, "password", PASSWORD))))
                .andExpect(status().isOk()).andReturn().getResponse().getCookie("SESSION");
        settings.learning(userId);
        jdbc.update("UPDATE ho_so_hoc_tap SET trinh_do = ?, tu_moi_moi_ngay = ? WHERE nguoi_dung_id = ?",
                level, newPerDay, userId);
        Learner partial = new Learner(userId, session, null);
        String deckId = json(send(partial, "/api/v1/decks", Map.of(
                "ten", "Level deck " + UUID.randomUUID(), "trinhDo", "CO_BAN", "quyenTruyCap", "RIENG_TU"))
                .andExpect(status().isCreated()).andReturn()).get("id").asString();
        return new Learner(userId, session, deckId);
    }

    private long card(Learner learner, String word, int doKho) throws Exception {
        return json(send(learner, "/api/v1/decks/" + learner.deckId() + "/cards", Map.of(
                "tu", word + "-" + UUID.randomUUID(), "nghiaVi", "nghĩa " + word, "doKho", doKho))
                .andExpect(status().isCreated()).andReturn()).get("id").asLong();
    }

    private ResultActions send(Learner learner, String path, Object body) throws Exception {
        return mockMvc.perform(post(path).cookie(learner.session()).with(xsrf())
                .contentType(MediaType.APPLICATION_JSON).content(toJson(body)));
    }

    private JsonNode json(MvcResult result) throws Exception {
        return jsonMapper.readTree(result.getResponse().getContentAsString());
    }

    private record Learner(Long id, Cookie session, String deckId) {
    }
}
