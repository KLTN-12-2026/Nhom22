package com.do_an_tot_nghiep.k28.admin;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.do_an_tot_nghiep.k28.account.entity.NguoiDung;
import com.do_an_tot_nghiep.k28.account.entity.VaiTro;
import com.do_an_tot_nghiep.k28.account.repository.NguoiDungRepository;
import com.do_an_tot_nghiep.k28.account.repository.VaiTroRepository;
import com.do_an_tot_nghiep.k28.support.AbstractIntegrationTest;
import jakarta.servlet.http.Cookie;
import java.time.LocalDateTime;
import java.time.ZoneOffset;
import java.time.Instant;
import java.util.Map;
import java.util.Set;
import java.util.UUID;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.MediaType;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.test.web.servlet.ResultActions;
import tools.jackson.databind.JsonNode;

class FR13JobAdminTest extends AbstractIntegrationTest {

    private static final String PASSWORD = "matkhau123";

    @Autowired
    private NguoiDungRepository users;
    @Autowired
    private VaiTroRepository roles;
    @Autowired
    private PasswordEncoder passwordEncoder;
    @Autowired
    private JdbcTemplate jdbc;

    private record Actor(Long id, Cookie session) {
    }

    @Test
    void adminListsBackgroundJobsReadOnlyWithoutPayloadContent() throws Exception {
        Actor admin = actor(true);
        Actor learner = actor(false);
        String loai = "TEST_" + UUID.randomUUID().toString().replace("-", "").substring(0, 10).toUpperCase();
        long failed = job(loai, "LOI", "{\"yeuCauId\": 41, \"noiDung\": \"bi mat\", \"nguoiDungId\": \"7\"}",
                "TIMEOUT", null);
        long stuck = job(loai, "DANG_CHAY", "{\"yeuCauId\": 42}", null, Instant.now().minusSeconds(600));
        job(loai, "XONG", "{}", null, null);

        mockMvc.perform(get("/api/v1/admin/jobs").cookie(learner.session())).andExpect(status().isForbidden());

        JsonNode page = body("/api/v1/admin/jobs?loai=" + loai, admin);
        assertThat(page.get("totalElements").asLong()).isEqualTo(3);
        JsonNode failedPage = body("/api/v1/admin/jobs?trangThai=LOI&loai=" + loai, admin);
        assertThat(failedPage.get("totalElements").asLong()).isEqualTo(1);
        JsonNode item = failedPage.get("items").get(0);
        assertThat(item.get("id").asString()).isEqualTo(String.valueOf(failed));
        assertThat(item.get("maLoi").asString()).isEqualTo("TIMEOUT");
        assertThat(item.get("thamChieu").get("yeuCauId").asString()).isEqualTo("41");
        assertThat(item.get("thamChieu").get("nguoiDungId").asString()).isEqualTo("7");
        assertThat(item.toString()).doesNotContain("bi mat").doesNotContain("payload");

        JsonNode detail = body("/api/v1/admin/jobs/" + stuck, admin);
        assertThat(detail.get("quaHanKhoa").asBoolean()).isTrue();
        mockMvc.perform(get("/api/v1/admin/jobs/999999999").cookie(admin.session())).andExpect(status().isNotFound());
        mockMvc.perform(get("/api/v1/admin/jobs").param("trangThai", "SAI").cookie(admin.session()))
                .andExpect(status().isBadRequest());

        JsonNode summary = body("/api/v1/admin/jobs/summary", admin);
        assertThat(summary.get("theoTrangThai").size()).isEqualTo(5);
        assertThat(summary.get("quaHanKhoa").asLong()).isGreaterThanOrEqualTo(1);
        JsonNode type = null;
        for (JsonNode row : summary.get("theoLoai")) {
            if (row.get("loai").asString().equals(loai)) {
                type = row;
            }
        }
        assertThat(type).isNotNull();
        assertThat(type.get("tong").asLong()).isEqualTo(3);
        assertThat(type.get("loi").asLong()).isEqualTo(1);
    }

    @Test
    void adminRetriesOnlyFailedAccountDeletionJobsWithAReason() throws Exception {
        Actor admin = actor(true);
        Actor learner = actor(false);
        long deletion = job("XOA_TAI_KHOAN", "LOI", "{\"yeuCauId\": 999999, \"nguoiDungId\": 999999}", "CSDL", null);
        long other = job("AI_TAC_VU", "LOI", "{\"yeuCauId\": 999999}", "TIMEOUT", null);
        Map<String, Object> reason = Map.of("lyDo", "Cơ sở dữ liệu đã hoạt động lại");

        retry(deletion, learner, reason).andExpect(status().isForbidden());
        retry(deletion, admin, Map.of("lyDo", "ngắn")).andExpect(status().isBadRequest());
        retry(other, admin, reason).andExpect(status().isUnprocessableContent());
        retry(deletion, admin, reason).andExpect(status().isOk());
        assertThat(jdbc.queryForObject("SELECT COUNT(*) FROM nhat_ky_quan_tri WHERE hanh_dong = 'CHAY_LAI_TAC_VU' "
                + "AND doi_tuong_id = ?", Integer.class, deletion)).isEqualTo(1);
    }

    private ResultActions retry(long id, Actor actor, Map<String, Object> request) throws Exception {
        return mockMvc.perform(post("/api/v1/admin/jobs/" + id + "/retry").cookie(actor.session()).with(xsrf())
                .contentType(MediaType.APPLICATION_JSON).content(toJson(request)));
    }

    private long job(String loai, String trangThai, String payload, String maLoi, Instant khoaDenAt) {
        jdbc.update("INSERT INTO tac_vu_nen (loai, payload_json, trang_thai, retry_count, max_retry, next_run_at, "
                        + "khoa_boi, khoa_den_at, ma_loi) VALUES (?, ?, ?, 1, 3, ?, ?, ?, ?)",
                loai, payload, trangThai, LocalDateTime.ofInstant(Instant.now().plusSeconds(3600), ZoneOffset.UTC),
                khoaDenAt == null ? null : "worker-test",
                khoaDenAt == null ? null : LocalDateTime.ofInstant(khoaDenAt, ZoneOffset.UTC), maLoi);
        return jdbc.queryForObject("SELECT MAX(id) FROM tac_vu_nen WHERE loai = ? AND trang_thai = ?", Long.class,
                loai, trangThai);
    }

    private JsonNode body(String path, Actor actor) throws Exception {
        return jsonMapper.readTree(mockMvc.perform(get(path).cookie(actor.session())).andExpect(status().isOk())
                .andReturn().getResponse().getContentAsString());
    }

    private Actor actor(boolean admin) throws Exception {
        String email = UUID.randomUUID() + "@test.local";
        NguoiDung user = NguoiDung.register(email, "Job tester", passwordEncoder.encode(PASSWORD),
                "Asia/Ho_Chi_Minh", roles.findByMa(VaiTro.USER).orElseThrow());
        if (admin) {
            user.replaceRoles(Set.of(roles.findByMa(VaiTro.USER).orElseThrow(), roles.findByMa(VaiTro.ADMIN).orElseThrow()));
        }
        user.verifyEmail(Instant.now());
        Long id = users.saveAndFlush(user).getId();
        Cookie session = mockMvc.perform(post("/api/v1/auth/login").with(xsrf()).with(randomIp())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(toJson(Map.of("email", email, "password", PASSWORD))))
                .andExpect(status().isOk()).andReturn().getResponse().getCookie("SESSION");
        assertThat(session).isNotNull();
        return new Actor(id, session);
    }
}
