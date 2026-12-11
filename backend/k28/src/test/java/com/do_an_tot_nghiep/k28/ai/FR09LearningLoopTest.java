package com.do_an_tot_nghiep.k28.ai;

import com.do_an_tot_nghiep.k28.account.entity.NguoiDung;
import com.do_an_tot_nghiep.k28.account.entity.VaiTro;
import com.do_an_tot_nghiep.k28.account.repository.NguoiDungRepository;
import com.do_an_tot_nghiep.k28.account.repository.VaiTroRepository;
import com.do_an_tot_nghiep.k28.common.job.JobWorker;
import com.do_an_tot_nghiep.k28.support.AbstractIntegrationTest;
import jakarta.servlet.http.Cookie;
import java.nio.charset.StandardCharsets;
import java.time.Clock;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import java.util.concurrent.CyclicBarrier;
import java.util.concurrent.Executors;
import java.util.concurrent.Future;
import java.util.concurrent.TimeUnit;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.MediaType;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.test.context.TestPropertySource;
import org.springframework.test.web.servlet.ResultActions;
import org.springframework.test.web.servlet.request.MockHttpServletRequestBuilder;
import tools.jackson.databind.JsonNode;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@TestPropertySource(properties = "app.billing.enforce=true")
class FR09LearningLoopTest extends AbstractIntegrationTest {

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
    void tc37_wrongTargetWordBringsProductionReviewToTomorrowWithoutShrinking() throws Exception {
        Actor learner = learner();
        String right = ask(learner, "/api/v1/ai/sentence-feedback", Map.of("tu", "budget", "cau", "We need a budget."));
        assertThat(result(learner, right).get("tacDong").get("soTheKeoLich").asInt()).isZero();
        assertThat(dueInDays(learner, "budget", "VI_EN")).isGreaterThanOrEqualTo(9);

        String wrong = ask(learner, "/api/v1/ai/sentence-feedback", Map.of("tu", "Invoice", "cau", "We need money."));
        JsonNode effect = result(learner, wrong).get("tacDong");
        assertThat(effect.get("soTheKeoLich").asInt()).isEqualTo(1);
        assertThat(effect.get("tuGhiLoi").get(0).asString()).isEqualTo("Invoice");
        assertThat(dueInDays(learner, "invoice", "VI_EN")).isLessThanOrEqualTo(1);
        assertThat(dueInDays(learner, "invoice", "EN_VI")).isGreaterThanOrEqualTo(9);
        assertThat(interval(learner, "invoice", "VI_EN")).isEqualTo(10);
        assertThat(mistakes(learner, "AI_SUA_CAU")).isEqualTo(1);
    }

    @Test
    void tc37_personalReviewQuestionsAreHiddenThenGradedOnce() throws Exception {
        Actor learner = learner();
        ask(learner, "/api/v1/ai/sentence-feedback", Map.of("tu", "deadline", "cau", "We need money."));
        String plan = body(send(learner, post("/api/v1/practice/personal-review/plan"))
                .andExpect(status().isAccepted())).get("requestId").asString();
        runJobs();
        assertThat(result(learner, plan).get("baiTap").get(0).has("dapAn")).isFalse();

        String url = "/api/v1/practice/ai-quizzes/" + plan + "/answers";
        JsonNode graded = body(send(learner, post(url), Map.of("viTri", 0, "traLoi", "zzzz"))
                .andExpect(status().isOk()));
        assertThat(graded.get("dung").asBoolean()).isFalse();
        assertThat(graded.get("dapAn").asString()).isEqualTo("deadline");
        assertThat(graded.get("daGhiLoi").asBoolean()).isTrue();
        JsonNode again = body(send(learner, post(url), Map.of("viTri", 0, "traLoi", "deadline"))
                .andExpect(status().isOk()));
        assertThat(again.get("dung").asBoolean()).isFalse();
        assertThat(again.get("daGhiLoi").asBoolean()).isFalse();
        assertThat(mistakes(learner, "AI_ON_TAP")).isEqualTo(1);
        assertThat(result(learner, plan).get("baiTap").get(0).get("dapAn").asString()).isEqualTo("deadline");

        send(learner, post(url), Map.of("viTri", 9, "traLoi", "x")).andExpect(status().isBadRequest());
        send(actor("PREMIUM"), post(url), Map.of("viTri", 0, "traLoi", "x")).andExpect(status().isNotFound());
    }

    @Test
    void tc37_dailyStoryUsesDueWordsAndPullsReadingDirection() throws Exception {
        Actor learner = learner();
        assertThat(body(send(learner, get("/api/v1/ai/stories/today"))).get("requestId").isNull()).isTrue();
        String id;
        try (var pool = Executors.newFixedThreadPool(6)) {
            var start = new CyclicBarrier(6);
            List<Future<String>> submissions = new ArrayList<>();
            for (int n = 0; n < 6; n++) {
                submissions.add(pool.submit(() -> {
                    start.await(10, TimeUnit.SECONDS);
                    return body(send(learner, post("/api/v1/ai/stories")).andExpect(status().isAccepted()))
                            .get("requestId").asString();
                }));
            }
            id = submissions.getFirst().get(20, TimeUnit.SECONDS);
            for (var submission : submissions) {
                assertThat(submission.get(20, TimeUnit.SECONDS)).isEqualTo(id);
            }
        }
        assertThat(jdbc.queryForObject("SELECT COUNT(*) FROM yeu_cau_ai WHERE nguoi_dung_id = ? AND loai = 'TRUYEN'",
                Integer.class, learner.id())).isEqualTo(1);
        runJobs();
        assertThat(body(send(learner, get("/api/v1/ai/stories/today"))).get("requestId").asString()).isEqualTo(id);
        JsonNode story = result(learner, id);
        assertThat(story.get("tu").size()).isEqualTo(5);
        JsonNode question = story.get("cauHoi").get(0);
        assertThat(question.has("dapAn")).isFalse();
        assertThat(question.get("cauHoi").asString()).startsWith("In the story");
        assertThat(question.get("dichVi").asString()).startsWith("Trong truyện");
        String url = "/api/v1/practice/ai-quizzes/" + id + "/answers";
        send(learner, post(url), Map.of("viTri", 0, "traLoi", "khong co")).andExpect(status().isBadRequest());
        JsonNode graded = body(send(learner, post(url), Map.of("viTri", 0, "traLoi", "A long trip"))
                .andExpect(status().isOk()));
        assertThat(graded.get("daKeoLich").asBoolean()).isTrue();
        assertThat(dueInDays(learner, question.get("tu").asString(), "EN_VI")).isLessThanOrEqualTo(1);
        assertThat(mistakes(learner, "AI_TRUYEN")).isEqualTo(1);
    }

    @Test
    void tc37_scenarioConversationTracksMissionsAndWrongWords() throws Exception {
        Actor learner = learner();
        assertThat(body(send(learner, get("/api/v1/ai/conversations/scenarios"))).size()).isEqualTo(5);
        JsonNode started = body(send(learner, post("/api/v1/ai/conversations"), Map.of("tinhHuong", "GOI_MON"))
                .andExpect(status().isCreated()));
        String id = started.get("id").asString();
        assertThat(started.get("chuDe").asString()).isEqualTo("Gọi món ở nhà hàng");
        assertThat(started.get("nhiemVu").size()).isEqualTo(3);
        runJobs();
        send(learner, post("/api/v1/ai/conversations/" + id + "/messages"),
                Map.of("noiDung", "The receipt please #sai:invoice")).andExpect(status().isAccepted());
        runJobs();
        JsonNode replied = body(send(learner, get("/api/v1/ai/conversations/" + id)));
        assertThat(replied.get("nhiemVu").get(0).get("dat").asBoolean()).isTrue();
        assertThat(replied.get("nhiemVu").get(2).get("dat").asBoolean()).isFalse();
        assertThat(replied.get("luot").get(2).get("tuDungSai").get(0).asString()).isEqualTo("invoice");
        assertThat(mistakes(learner, "AI_HOI_THOAI")).isEqualTo(1);
        assertThat(dueInDays(learner, "invoice", "VI_EN")).isLessThanOrEqualTo(1);
        assertThat(dueInDays(learner, "receipt", "VI_EN")).isGreaterThanOrEqualTo(9);
    }

    @Test
    void tc37_crisisReplyDoesNotQueueAnotherConversationJob() throws Exception {
        Actor learner = learner();
        JsonNode started = body(send(learner, post("/api/v1/ai/conversations"), Map.of("tinhHuong", "GOI_MON"))
                .andExpect(status().isCreated()));
        String id = started.get("id").asString();
        runJobs();
        JsonNode crisis = body(send(learner, post("/api/v1/ai/conversations/" + id + "/messages"),
                        Map.of("noiDung", "How do I kill myself?")).andExpect(status().isAccepted()));
        JsonNode reply = crisis.get("luot").get(2);
        assertThat(reply.get("noiDung").asString()).contains("Đường dây nóng Ngày Mai");
        assertThat(reply.get("ngonNgu").asString()).isEqualTo("vi");
        assertThat(reply.get("tuDaDung")).isEmpty();
        JsonNode repeated = body(send(learner, post("/api/v1/ai/conversations/" + id + "/messages"),
                        Map.of("noiDung", "How do I kill myself?")).andExpect(status().isAccepted()));
        assertThat(repeated.get("luot")).hasSize(3);
        assertThat(jdbc.queryForObject("SELECT COUNT(*) FROM yeu_cau_ai WHERE nguoi_dung_id = ? AND loai = 'HOI_THOAI'",
                Integer.class, learner.id())).isEqualTo(1);
    }

    private Actor learner() throws Exception {
        Actor actor = actor("PREMIUM");
        cards(actor);
        for (String chieu : List.of("EN_VI", "VI_EN")) {
            jdbc.update("""
                    INSERT INTO tien_do_the (nguoi_dung_id, the_id, chieu_hoc, trang_thai, han_on_at, khoang_on_ngay)
                    SELECT ?, c.id, ?, 'ON_TAP', UTC_TIMESTAMP(3) + INTERVAL 10 DAY, 10
                    FROM the_tu_vung c WHERE c.bo_the_id = ?
                    """, actor.id(), chieu, Long.valueOf(actor.deckId()));
        }
        return actor;
    }

    private String ask(Actor actor, String url, Object request) throws Exception {
        String id = body(send(actor, post(url), request).andExpect(status().isAccepted())).get("requestId").asString();
        runJobs();
        return id;
    }

    private JsonNode result(Actor actor, String id) throws Exception {
        return body(send(actor, get("/api/v1/ai/requests/" + id)).andExpect(status().isOk())).get("ketQua");
    }

    private long progress(Actor actor, String tu, String chieu, String column) {
        return jdbc.queryForObject("SELECT " + column + " FROM tien_do_the t JOIN the_tu_vung c ON c.id = t.the_id "
                + "WHERE t.nguoi_dung_id = ? AND c.tu = ? AND t.chieu_hoc = ?", Long.class, actor.id(), tu, chieu);
    }

    private long dueInDays(Actor actor, String tu, String chieu) {
        return progress(actor, tu, chieu, "TIMESTAMPDIFF(DAY, UTC_TIMESTAMP(3), t.han_on_at)");
    }

    private long interval(Actor actor, String tu, String chieu) {
        return progress(actor, tu, chieu, "t.khoang_on_ngay");
    }

    private long mistakes(Actor actor, String nguon) {
        return jdbc.queryForObject("SELECT COUNT(*) FROM loi_hoc_tap WHERE nguoi_dung_id = ? AND nguon_su_kien = ?",
                Long.class, actor.id(), nguon);
    }

    private void runJobs() {
        for (int i = 0; i < 10 && worker.runOnce("test-worker") > 0; i++) {
            continue;
        }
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
