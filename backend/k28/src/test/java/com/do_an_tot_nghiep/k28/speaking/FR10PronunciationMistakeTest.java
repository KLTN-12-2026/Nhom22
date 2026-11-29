package com.do_an_tot_nghiep.k28.speaking;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.multipart;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.do_an_tot_nghiep.k28.account.entity.NguoiDung;
import com.do_an_tot_nghiep.k28.account.repository.NguoiDungRepository;
import com.do_an_tot_nghiep.k28.account.repository.VaiTroRepository;
import com.do_an_tot_nghiep.k28.speaking.service.PronunciationService;
import com.do_an_tot_nghiep.k28.support.AbstractIntegrationTest;
import jakarta.servlet.http.Cookie;
import java.nio.ByteBuffer;
import java.nio.ByteOrder;
import java.time.Clock;
import java.time.Duration;
import java.time.LocalDate;
import java.time.ZoneId;
import java.util.Map;
import java.util.UUID;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.MediaType;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.mock.web.MockMultipartFile;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.test.context.TestPropertySource;
import org.springframework.test.web.servlet.MvcResult;
import org.springframework.test.web.servlet.ResultActions;
import tools.jackson.databind.JsonNode;

@TestPropertySource(properties = {"app.speech.nguong-loi=101", "app.speech.ghi-loi-mo-phong=true"})
class FR10PronunciationMistakeTest extends AbstractIntegrationTest {

    private static final String PASSWORD = "matkhau123";
    private static final String HCM = "Asia/Ho_Chi_Minh";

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
    PronunciationService pronunciation;

    @Test
    void tc14_lowScoreWritesPhatAmMistakeVisibleInNotebookAndPersonalReview() throws Exception {
        Learner learner = learner("RIENG_TU");
        String tu = word();
        long card = card(learner, tu);

        JsonNode result = body(assess(learner, card, wav(16000, 1, 16, 1000, 3)).andExpect(status().isCreated()));

        Map<String, Object> row = jdbc.queryForMap("SELECT nhom_loi, nguon_su_kien, su_kien_id, the_id, "
                + "JSON_UNQUOTE(JSON_EXTRACT(bang_chung_json, '$.dapAn')) AS dap_an FROM loi_hoc_tap "
                + "WHERE nguoi_dung_id = ?", learner.id());
        assertThat(row.get("nhom_loi")).isEqualTo("PHAT_AM");
        assertThat(row.get("nguon_su_kien")).isEqualTo("PHAT_AM");
        assertThat(String.valueOf(row.get("su_kien_id"))).isEqualTo(result.get("id").asText());
        assertThat(((Number) row.get("the_id")).longValue()).isEqualTo(card);
        assertThat(row.get("dap_an")).isEqualTo(tu);

        JsonNode notebook = body(mockMvc.perform(get("/api/v1/notebook").param("nhomLoi", "PHAT_AM")
                .cookie(learner.session())).andExpect(status().isOk()));
        assertThat(notebook.toString()).contains(String.valueOf(card)).contains("PHAT_AM");
    }

    @Test
    void tc14_expiredRecordingsAreDeletedButScoresKept() throws Exception {
        Learner learner = learner("RIENG_TU");
        long card = card(learner, word());
        JsonNode result = body(assess(learner, card, wav(16000, 1, 16, 900, 5)).andExpect(status().isCreated()));
        long fileId = Long.parseLong(result.get("ghiAm").get("id").asText());

        assertThat(pronunciation.expireRecordings(clock.instant(), 100)).isZero();
        int deleted = pronunciation.expireRecordings(clock.instant().plus(Duration.ofDays(31)), 100);
        assertThat(deleted).isGreaterThanOrEqualTo(1);

        assertThat(jdbc.queryForObject("SELECT trang_thai_xoa FROM tep_tin WHERE id = ?", String.class, fileId))
                .isEqualTo("DA_XOA");
        assertThat(jdbc.queryForObject("SELECT tep_ghi_am_id FROM ket_qua_phat_am WHERE id = ?", Long.class,
                Long.valueOf(result.get("id").asText()))).isNull();
        JsonNode fetched = body(mockMvc.perform(get("/api/v1/pronunciation/assessments/" + result.get("id").asText())
                .cookie(learner.session())).andExpect(status().isOk()));
        assertThat(fetched.get("ghiAm").isNull()).isTrue();
        assertThat(fetched.get("chiSo").get("tongDiem").isNumber()).isTrue();
    }

    private ResultActions assess(Learner learner, long cardId, byte[] content) throws Exception {
        return mockMvc.perform(multipart("/api/v1/pronunciation/assessments").file(recording(content))
                .param("theId", String.valueOf(cardId)).cookie(learner.session()).with(xsrf()));
    }

    private MockMultipartFile recording(byte[] content) {
        return new MockMultipartFile("file", "ghi-am.wav", "audio/wav", content);
    }

    private byte[] wav(int sampleRate, int channels, int bits, int millis, int seed) {
        int blockAlign = channels * bits / 8;
        int dataBytes = (int) ((long) sampleRate * millis / 1000) * blockAlign;
        ByteBuffer buffer = ByteBuffer.allocate(44 + dataBytes).order(ByteOrder.LITTLE_ENDIAN);
        buffer.put("RIFF".getBytes()).putInt(36 + dataBytes).put("WAVE".getBytes());
        buffer.put("fmt ".getBytes()).putInt(16).putShort((short) 1).putShort((short) channels)
                .putInt(sampleRate).putInt(sampleRate * blockAlign).putShort((short) blockAlign)
                .putShort((short) bits);
        buffer.put("data".getBytes()).putInt(dataBytes);
        for (int i = 0; buffer.remaining() >= 2; i++) {
            buffer.putShort((short) (Math.sin(i * (seed + 1) / 10.0) * 4000));
        }
        return buffer.array();
    }

    private String word() {
        return "w" + UUID.randomUUID().toString().replace("-", "").substring(0, 12);
    }

    private int used(Learner learner) {
        return counter(learner, "so_dung");
    }

    private int reserved(Learner learner) {
        return counter(learner, "so_giu");
    }

    private int counter(Learner learner, String column) {
        Integer value = jdbc.query("SELECT " + column + " FROM su_dung_dich_vu WHERE nguoi_dung_id = ? AND ngay = ? "
                        + "AND loai = 'PHAT_AM'",
                rs -> rs.next() ? rs.getInt(1) : 0, learner.id(), today());
        return value == null ? 0 : value;
    }

    private long rows(Learner learner) {
        return jdbc.queryForObject("SELECT COUNT(*) FROM ket_qua_phat_am WHERE nguoi_dung_id = ?", Long.class,
                learner.id());
    }

    private long recordings(Learner learner) {
        return jdbc.queryForObject("SELECT COUNT(*) FROM tep_tin WHERE object_key LIKE ?", Long.class,
                "recordings/" + learner.id() + "/%");
    }

    private LocalDate today() {
        return clock.instant().atZone(ZoneId.of(HCM)).toLocalDate();
    }

    private long card(Learner learner, String tu) throws Exception {
        MvcResult result = send(learner.session(), "/api/v1/decks/" + learner.deckId() + "/cards",
                Map.of("tu", tu, "nghiaVi", "nghĩa " + UUID.randomUUID()))
                .andExpect(status().isCreated()).andReturn();
        return Long.parseLong(idOf(result));
    }

    private Learner learner(String quyenTruyCap) throws Exception {
        String email = UUID.randomUUID() + "@test.local";
        NguoiDung user = NguoiDung.register(email, "Speech tester", passwords.encode(PASSWORD),
                HCM, roles.findByMa("USER").orElseThrow());
        user.verifyEmail(clock.instant());
        Long userId = users.saveAndFlush(user).getId();
        Cookie session = mockMvc.perform(post("/api/v1/auth/login").with(xsrf()).with(randomIp())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(toJson(Map.of("email", email, "password", PASSWORD))))
                .andExpect(status().isOk()).andReturn().getResponse().getCookie("SESSION");
        assertThat(session).isNotNull();
        MvcResult deck = send(session, "/api/v1/decks", Map.of(
                "ten", "Speech deck " + UUID.randomUUID(),
                "trinhDo", "CO_BAN",
                "quyenTruyCap", quyenTruyCap)).andExpect(status().isCreated()).andReturn();
        return new Learner(userId, session, idOf(deck));
    }

    private JsonNode body(ResultActions actions) throws Exception {
        return jsonMapper.readTree(actions.andReturn().getResponse().getContentAsString());
    }

    private ResultActions send(Cookie session, String path, Object body) throws Exception {
        return mockMvc.perform(post(path).cookie(session).with(xsrf())
                .contentType(MediaType.APPLICATION_JSON).content(toJson(body)));
    }

    private String idOf(MvcResult result) throws Exception {
        return jsonMapper.readTree(result.getResponse().getContentAsString()).get("id").asText();
    }

    private record Learner(Long id, Cookie session, String deckId) {
    }
}
