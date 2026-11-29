package com.do_an_tot_nghiep.k28.privacy;

import static org.assertj.core.api.Assertions.assertThat;
import static org.hamcrest.Matchers.containsString;
import static org.hamcrest.Matchers.startsWith;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.header;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.do_an_tot_nghiep.k28.account.entity.NguoiDung;
import com.do_an_tot_nghiep.k28.account.entity.VaiTro;
import com.do_an_tot_nghiep.k28.account.repository.NguoiDungRepository;
import com.do_an_tot_nghiep.k28.account.repository.VaiTroRepository;
import com.do_an_tot_nghiep.k28.support.AbstractIntegrationTest;
import jakarta.servlet.http.Cookie;
import java.time.Instant;
import java.util.Map;
import java.util.UUID;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.MediaType;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.security.crypto.password.PasswordEncoder;
import tools.jackson.databind.JsonNode;

class FR14DataExportTest extends AbstractIntegrationTest {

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
    void tc16_exportContainsOwnDataIncludingB329TablesAndNoSecrets() throws Exception {
        Actor me = actor();
        Actor other = actor();
        jdbc.update("INSERT INTO muc_tieu_thi (nguoi_dung_id, ky_thi, diem_muc_tieu, ngay_thi, so_tu_muc_tieu, version) "
                + "VALUES (?, 'TOEIC', 750, '2027-03-01', 1500, 0)", me.id());
        jdbc.update("INSERT INTO hoi_thoai_ai (nguoi_dung_id, chu_de, tu_muc_tieu, so_luot, version) "
                + "VALUES (?, 'Phong van xin viec', JSON_ARRAY('salary'), 1, 0)", me.id());
        Long hoiThoai = jdbc.queryForObject("SELECT MAX(id) FROM hoi_thoai_ai WHERE nguoi_dung_id = ?", Long.class,
                me.id());
        jdbc.update("INSERT INTO luot_hoi_thoai (hoi_thoai_id, thu_tu, vai, noi_dung) VALUES (?, 1, 'NGUOI_HOC', ?)",
                hoiThoai, "I expect a fair salary");
        jdbc.update("INSERT INTO hoi_thoai_ai (nguoi_dung_id, chu_de, tu_muc_tieu, so_luot, version) "
                + "VALUES (?, 'Hoi thoai nguoi khac', JSON_ARRAY(), 0, 0)", other.id());

        String raw = mockMvc.perform(get("/api/v1/me/data-export").cookie(me.session()))
                .andExpect(status().isOk())
                .andExpect(header().string("Content-Disposition", startsWith("attachment; filename=\"vocablearning-du-lieu-")))
                .andExpect(header().string("Cache-Control", containsString("no-store")))
                .andReturn().getResponse().getContentAsString();
        JsonNode body = jsonMapper.readTree(raw);
        assertThat(body.get("nguoiDungId").asString()).isEqualTo(String.valueOf(me.id()));
        JsonNode duLieu = body.get("duLieu");
        assertThat(duLieu.get("taiKhoan").get(0).get("email").asString()).endsWith("@test.local");
        assertThat(duLieu.get("taiKhoan").get(0).get("createdAt").asString()).endsWith("Z");
        assertThat(duLieu.get("mucTieuThi").get(0).get("kyThi").asString()).isEqualTo("TOEIC");
        assertThat(duLieu.get("hoiThoaiAi").size()).isEqualTo(1);
        assertThat(duLieu.get("hoiThoaiAi").get(0).get("tuMucTieu").isArray()).isTrue();
        assertThat(duLieu.get("luotHoiThoai").get(0).get("noiDung").asString()).isEqualTo("I expect a fair salary");
        assertThat(duLieu.has("diemAmVi")).isTrue();
        assertThat(body.get("soDong").get("hoiThoaiAi").asInt()).isEqualTo(1);
        assertThat(raw).doesNotContain("passwordHash").doesNotContain("tokenHash")
                .doesNotContain("objectKey").doesNotContain("Hoi thoai nguoi khac");

        mockMvc.perform(get("/api/v1/me/data-export")).andExpect(status().isUnauthorized());
    }

    private Actor actor() throws Exception {
        String email = UUID.randomUUID() + "@test.local";
        NguoiDung user = NguoiDung.register(email, "Export tester", passwordEncoder.encode(PASSWORD),
                "Asia/Ho_Chi_Minh", roles.findByMa(VaiTro.USER).orElseThrow());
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
