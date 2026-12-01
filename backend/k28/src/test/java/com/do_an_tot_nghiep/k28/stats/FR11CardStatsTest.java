package com.do_an_tot_nghiep.k28.stats;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.do_an_tot_nghiep.k28.account.entity.NguoiDung;
import com.do_an_tot_nghiep.k28.account.repository.NguoiDungRepository;
import com.do_an_tot_nghiep.k28.account.repository.VaiTroRepository;
import com.do_an_tot_nghiep.k28.account.service.AccountService;
import com.do_an_tot_nghiep.k28.account.service.SettingsService;
import com.do_an_tot_nghiep.k28.billing.service.EntitlementService;
import com.do_an_tot_nghiep.k28.common.exception.ApiException;
import com.do_an_tot_nghiep.k28.learning.dto.DuBaoNgayResponse;
import com.do_an_tot_nghiep.k28.learning.service.LearningPlanService;
import com.do_an_tot_nghiep.k28.learning.service.StudyTimeService;
import com.do_an_tot_nghiep.k28.stats.dto.CardStatsQuery;
import com.do_an_tot_nghiep.k28.stats.dto.CardStatsResponse;
import com.do_an_tot_nghiep.k28.stats.dto.OverviewQuery;
import com.do_an_tot_nghiep.k28.stats.dto.StatisticsOverviewResponse;
import com.do_an_tot_nghiep.k28.stats.dto.TheoDanhGiaResponse;
import com.do_an_tot_nghiep.k28.stats.dto.TheoTrangThaiResponse;
import com.do_an_tot_nghiep.k28.stats.dto.TuHayQuenResponse;
import com.do_an_tot_nghiep.k28.stats.repository.StatisticsRepository;
import com.do_an_tot_nghiep.k28.stats.service.CardStatisticsService;
import com.do_an_tot_nghiep.k28.stats.service.StatisticsService;
import com.do_an_tot_nghiep.k28.support.AbstractIntegrationTest;
import jakarta.servlet.http.Cookie;
import java.sql.PreparedStatement;
import java.sql.Statement;
import java.time.Clock;
import java.time.Instant;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.ZoneOffset;
import java.util.Map;
import java.util.UUID;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.MediaType;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.jdbc.support.GeneratedKeyHolder;
import org.springframework.jdbc.support.KeyHolder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.test.context.TestPropertySource;
import org.springframework.test.web.servlet.MvcResult;

@TestPropertySource(properties = "app.billing.enforce=true")
class FR11CardStatsTest extends AbstractIntegrationTest {

    private static final String PASSWORD = "matkhau123";
    private static final String HCM = "Asia/Ho_Chi_Minh";
    private static final String NOW = "2026-10-19T05:00:00Z";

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
    AccountService accountService;
    @Autowired
    SettingsService settingsService;
    @Autowired
    LearningPlanService learningPlanService;
    @Autowired
    StudyTimeService studyTime;
    @Autowired
    StatisticsRepository statistics;
    @Autowired
    EntitlementService entitlements;

    @Test
    void cardsSplitStatesDueDaysAndHideForgottenWordsOnFree() throws Exception {
        Learner learner = learner(null);
        Learner stranger = learner(null);
        long a = card(learner, "a");
        long b = card(learner, "b");
        long c = card(learner, "c");
        long d = card(learner, "d");
        card(learner, "e");
        long gone = card(learner, "gone");
        progress(learner, a, "EN_VI", "ON_TAP", 30, 3, "2026-10-18T16:00:00Z");
        progress(learner, a, "VI_EN", "HOC_LAI", 0, 2, "2026-10-19T10:00:00Z");
        progress(learner, b, "EN_VI", "ON_TAP", 5, 0, "2026-10-20T01:00:00Z");
        progress(learner, c, "EN_VI", "TAM_NGUNG", 10, 1, "2026-10-18T00:00:00Z");
        progress(learner, d, "EN_VI", "DANG_HOC", 0, 0, "2026-10-26T16:59:00Z");
        progress(learner, d, "VI_EN", "DANG_HOC", 0, 0, "2026-10-26T17:00:00Z");
        progress(learner, gone, "EN_VI", "ON_TAP", 40, 9, "2026-10-18T00:00:00Z");
        jdbc.update("UPDATE the_tu_vung SET xoa_at = UTC_TIMESTAMP(3) WHERE id = ?", gone);
        progress(stranger, card(stranger, "x"), "EN_VI", "ON_TAP", 40, 4, "2026-10-18T00:00:00Z");

        CardStatsResponse stats = cardsAt(learner, null, null);

        assertThat(stats.muiGio()).isEqualTo(HCM);
        assertThat(stats.tongThe()).isEqualTo(5);
        assertThat(stats.nguongThuocLau()).isEqualTo(21);
        assertThat(stats.theoTrangThai()).isEqualTo(new TheoTrangThaiResponse(0, 2, 1, 1, 1, 1));
        assertThat(stats.quaHan()).isEqualTo(1);
        assertThat(stats.denHanHomNay()).isEqualTo(1);
        assertThat(stats.duBao()).extracting(DuBaoNgayResponse::ngay)
                .containsExactly(LocalDate.parse("2026-10-20"), LocalDate.parse("2026-10-21"),
                        LocalDate.parse("2026-10-22"), LocalDate.parse("2026-10-23"),
                        LocalDate.parse("2026-10-24"), LocalDate.parse("2026-10-25"),
                        LocalDate.parse("2026-10-26"));
        assertThat(stats.duBao()).extracting(DuBaoNgayResponse::soCanOn).containsExactly(1, 0, 0, 0, 0, 0, 1);
        assertThat(stats.tuHayQuen()).isNull();

        assertThatThrownBy(() -> cardsAt(learner, null, 30)).isInstanceOf(ApiException.class);
        assertThatThrownBy(() -> cardsAt(learner, learner.deckId(), null)).isInstanceOf(ApiException.class);
        assertThatThrownBy(() -> cardsAt(learner, stranger.deckId(), null)).isInstanceOf(ApiException.class);

        mockMvc.perform(get("/api/v1/statistics/cards").cookie(learner.session()).param("soNgay", "31"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.fieldErrors[0].field").value("soNgay"));
        mockMvc.perform(get("/api/v1/statistics/cards").cookie(learner.session()).param("soNgay", "30"))
                .andExpect(status().isUnprocessableContent())
                .andExpect(jsonPath("$.details.quyenLoi").value("THONG_KE_NANG_CAO"));
        mockMvc.perform(get("/api/v1/statistics/cards").cookie(learner.session()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.tongThe").value(5));
    }

    @Test
    void proSeesForgottenWordsLongForecastAndDeckFilter() throws Exception {
        Learner learner = learner("PRO");
        long a = card(learner, "a");
        long b = card(learner, "b");
        long c = card(learner, "c");
        progress(learner, a, "EN_VI", "ON_TAP", 30, 1, "2026-11-10T00:00:00Z");
        progress(learner, a, "VI_EN", "ON_TAP", 30, 1, "2026-11-10T00:00:00Z");
        progress(learner, b, "EN_VI", "HOC_LAI", 0, 4, "2026-10-19T10:00:00Z");
        progress(learner, c, "EN_VI", "DANG_HOC", 0, 0, "2026-10-19T10:00:00Z");

        CardStatsResponse stats = cardsAt(learner, learner.deckId(), 30);

        assertThat(stats.boTheId()).isEqualTo(learner.deckId());
        assertThat(stats.duBao()).hasSize(30);
        assertThat(stats.tuHayQuen()).extracting(TuHayQuenResponse::theId, TuHayQuenResponse::soLanQuen)
                .containsExactly(
                        org.assertj.core.groups.Tuple.tuple(String.valueOf(b), 4),
                        org.assertj.core.groups.Tuple.tuple(String.valueOf(a), 2));
        assertThat(stats.tuHayQuen().get(0).tenBo()).startsWith("Card stats deck");
    }

    @Test
    void overviewCountsNewCardsAndRatings() throws Exception {
        Learner learner = learner(null);
        long a = card(learner, "a");
        long b = card(learner, "b");
        long aEnVi = progress(learner, a, "EN_VI", "ON_TAP", 1, 0, "2026-10-25T00:00:00Z");
        long bEnVi = progress(learner, b, "EN_VI", "ON_TAP", 1, 0, "2026-10-25T00:00:00Z");
        long session = session(learner, "2026-10-01T00:00:00Z");
        review(learner, session, aEnVi, "NHO", "2026-10-01T01:00:00Z");
        review(learner, session, aEnVi, "QUEN", "2026-10-18T01:00:00Z");
        review(learner, session, bEnVi, "DE", "2026-10-18T02:00:00Z");
        review(learner, session, bEnVi, "KHO", "2026-10-19T01:00:00Z");

        StatisticsOverviewResponse overview = new StatisticsService(fixedClock(), accountService, settingsService,
                learningPlanService, studyTime, statistics, entitlements)
                .overview(learner.id(), new OverviewQuery("2026-10-13", "2026-10-19", null));

        assertThat(overview.soTuDaHoc()).isEqualTo(2);
        assertThat(overview.soTuMoi()).isEqualTo(1);
        assertThat(overview.theoDanhGia()).isEqualTo(new TheoDanhGiaResponse(1, 1, 0, 1));
    }

    private CardStatsResponse cardsAt(Learner learner, String deckId, Integer soNgay) {
        return new CardStatisticsService(fixedClock(), accountService, statistics, entitlements)
                .cards(learner.id(), new CardStatsQuery(deckId, soNgay));
    }

    private Clock fixedClock() {
        return Clock.fixed(Instant.parse(NOW), ZoneOffset.UTC);
    }

    private long progress(Learner learner, long cardId, String direction, String state, int interval,
                          int lapses, String dueAt) {
        return insert("INSERT INTO tien_do_the (nguoi_dung_id, the_id, chieu_hoc, trang_thai, khoang_on_ngay, "
                        + "so_lan_quen, han_on_at) VALUES (?, ?, ?, ?, ?, ?, ?)",
                learner.id(), cardId, direction, state, interval, lapses, utc(dueAt));
    }

    private long session(Learner learner, String startedAt) {
        return insert("INSERT INTO phien_hoc (nguoi_dung_id, chieu_hoc, mui_gio, bat_dau_at, ket_thuc_at, "
                        + "trang_thai, quy_thoi_gian) VALUES (?, 'EN_VI', ?, ?, ?, 'KET_THUC', 10)",
                learner.id(), HCM, utc(startedAt), utc(startedAt));
    }

    private void review(Learner learner, long sessionId, long progressId, String rating, String at) {
        jdbc.update("INSERT INTO lich_su_on (nguoi_dung_id, client_event_id, phien_id, tien_do_id, danh_gia, "
                        + "thoi_gian, truoc_json, sau_json, phien_ban_thuat_toan, created_at) "
                        + "VALUES (?, ?, ?, ?, ?, 30000, '{}', '{}', 'SM2-VN-2', ?)",
                learner.id(), UUID.randomUUID().toString(), sessionId, progressId, rating, utc(at));
    }

    private LocalDateTime utc(String instant) {
        return LocalDateTime.ofInstant(Instant.parse(instant), ZoneOffset.UTC);
    }

    private long insert(String sql, Object... args) {
        KeyHolder key = new GeneratedKeyHolder();
        jdbc.update(connection -> {
            PreparedStatement statement = connection.prepareStatement(sql, Statement.RETURN_GENERATED_KEYS);
            for (int i = 0; i < args.length; i++) {
                statement.setObject(i + 1, args[i]);
            }
            return statement;
        }, key);
        return key.getKey().longValue();
    }

    private Learner learner(String goiMa) throws Exception {
        String email = UUID.randomUUID() + "@test.local";
        NguoiDung user = NguoiDung.register(email, "Card stats tester", passwords.encode(PASSWORD),
                HCM, roles.findByMa("USER").orElseThrow());
        user.verifyEmail(clock.instant());
        Long userId = users.saveAndFlush(user).getId();
        if (goiMa != null) {
            jdbc.update("""
                    INSERT INTO dang_ky_goi (nguoi_dung_id, goi_ma, bat_dau_at, het_han_at, trang_thai)
                    VALUES (?, ?, UTC_TIMESTAMP(3) - INTERVAL 1 DAY, UTC_TIMESTAMP(3) + INTERVAL 30 DAY, 'HIEU_LUC')
                    """, userId, goiMa);
        }
        Cookie session = mockMvc.perform(post("/api/v1/auth/login").with(xsrf()).with(randomIp())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(toJson(Map.of("email", email, "password", PASSWORD))))
                .andExpect(status().isOk()).andReturn().getResponse().getCookie("SESSION");
        assertThat(session).isNotNull();
        MvcResult deck = mockMvc.perform(post("/api/v1/decks").cookie(session).with(xsrf())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(toJson(Map.of("ten", "Card stats deck " + UUID.randomUUID(),
                                "trinhDo", "CO_BAN", "quyenTruyCap", "RIENG_TU"))))
                .andExpect(status().isCreated()).andReturn();
        return new Learner(userId, session, idOf(deck));
    }

    private long card(Learner learner, String word) throws Exception {
        MvcResult result = mockMvc.perform(post("/api/v1/decks/" + learner.deckId() + "/cards")
                        .cookie(learner.session()).with(xsrf())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(toJson(Map.of("tu", word + "-" + UUID.randomUUID(), "nghiaVi", "nghĩa"))))
                .andExpect(status().isCreated()).andReturn();
        return Long.parseLong(idOf(result));
    }

    private String idOf(MvcResult result) throws Exception {
        return jsonMapper.readTree(result.getResponse().getContentAsString()).get("id").asText();
    }

    private record Learner(Long id, Cookie session, String deckId) {
    }
}
