package com.do_an_tot_nghiep.k28.admin;

import com.do_an_tot_nghiep.k28.account.entity.NguoiDung;
import com.do_an_tot_nghiep.k28.account.entity.VaiTro;
import com.do_an_tot_nghiep.k28.account.repository.NguoiDungRepository;
import com.do_an_tot_nghiep.k28.account.repository.VaiTroRepository;
import com.do_an_tot_nghiep.k28.privacy.service.AccountDataEraser;
import com.do_an_tot_nghiep.k28.support.AbstractIntegrationTest;
import jakarta.servlet.http.Cookie;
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
import org.springframework.test.web.servlet.request.MockHttpServletRequestBuilder;
import org.springframework.transaction.support.TransactionTemplate;
import tools.jackson.databind.JsonNode;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

class FR13SupportTicketTest extends AbstractIntegrationTest {

    private static final String PASSWORD = "matkhau123";
    private static final String LOAI = "KY_THUAT";

    @Autowired
    private NguoiDungRepository users;

    @Autowired
    private VaiTroRepository roles;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Autowired
    private JdbcTemplate jdbc;

    @Autowired
    private AccountDataEraser eraser;

    @Autowired
    private TransactionTemplate transactions;

    private record Actor(Long id, String email, Cookie session) {
    }

    @Test
    void tc28_userTicketsAreValidatedLimitedAndPrivate() throws Exception {
        Actor user = actor(false, "Người gửi phiếu");
        Actor other = actor(false, "Người khác");

        ticket(user, "   ", "Mô tả").andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.fieldErrors[0].field").value("tieuDe"));
        ticket(user, "Tiêu đề", " \n ").andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.fieldErrors[0].field").value("moTa"));
        for (int i = 1; i <= 10; i++) {
            ticket(user, "Phiếu " + i, "Không nghe được âm thanh").andExpect(status().isCreated());
        }
        ticket(user, "Phiếu 11", "Không nghe được âm thanh").andExpect(status().isTooManyRequests());

        mockMvc.perform(get("/api/v1/support-tickets").cookie(user.session()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.totalElements").value(10))
                .andExpect(jsonPath("$.items[0].nguoiDung.email").doesNotExist());
        mockMvc.perform(get("/api/v1/support-tickets").cookie(other.session()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.totalElements").value(0));
        mockMvc.perform(get("/api/v1/admin/support-tickets").cookie(user.session())).andExpect(status().isForbidden());
    }

    @Test
    void tc28_adminRepliesKeepHistoryNotifyAndRejectStaleVersion() throws Exception {
        Actor user = actor(false, "Người cần hỗ trợ");
        Actor admin = actor(true, "Quản trị một");
        Actor second = actor(true, "Quản trị hai");
        JsonNode ticket = body(ticket(user, "Mất chuỗi ngày", "Hôm qua tôi có học").andExpect(status().isCreated()));
        String id = ticket.get("id").asString();
        long version = ticket.get("version").asLong();

        respond(user, id, "Tự trả lời", "DANG_MO", "CAO", version).andExpect(status().isForbidden());
        respond(admin, id, "", "DANG_MO", "TRUNG_BINH", version).andExpect(status().isUnprocessableContent());
        respond(admin, id, "", "DA_GIAI_QUYET", "TRUNG_BINH", version).andExpect(status().isUnprocessableContent());

        JsonNode handled = body(respond(admin, id, "Đã khôi phục chuỗi", "DA_GIAI_QUYET", "CAO", version)
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.trangThai").value("DA_GIAI_QUYET"))
                .andExpect(jsonPath("$.phanHoi.length()").value(1)));
        respond(second, id, "Trả lời đè", "DANG_MO", "CAO", version).andExpect(status().isConflict());
        respond(second, id, "Bổ sung", "DA_GIAI_QUYET", "CAO", handled.get("version").asLong())
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.phanHoi.length()").value(2));

        assertThat(count("SELECT COUNT(*) FROM phan_hoi_phieu_ho_tro WHERE phieu_id = ?", Long.valueOf(id))).isEqualTo(2);
        assertThat(count("SELECT COUNT(*) FROM thong_bao WHERE loai = 'PHAN_HOI_HO_TRO' AND nguoi_dung_id = ?",
                user.id())).isEqualTo(2);

        transactions.executeWithoutResult(status -> eraser.erase(user.id(), Instant.now()));
        assertThat(count("SELECT COUNT(*) FROM phieu_ho_tro WHERE id = ?", Long.valueOf(id))).isZero();
        assertThat(count("SELECT COUNT(*) FROM phan_hoi_phieu_ho_tro WHERE phieu_id = ?", Long.valueOf(id))).isZero();
    }

    private ResultActions ticket(Actor actor, String tieuDe, String moTa) throws Exception {
        return send(actor, post("/api/v1/support-tickets"), Map.of("tieuDe", tieuDe, "moTa", moTa,
                "loaiVanDe", LOAI, "doUuTien", "TRUNG_BINH"));
    }

    private ResultActions respond(Actor actor, String id, String noiDung, String trangThai, String doUuTien,
                                  long version) throws Exception {
        return send(actor, post("/api/v1/admin/support-tickets/" + id + "/respond"), Map.of("noiDung", noiDung,
                "trangThai", trangThai, "doUuTien", doUuTien, "version", version));
    }

    private long count(String sql, Object arg) {
        return jdbc.queryForObject(sql, Long.class, arg);
    }

    private ResultActions send(Actor actor, MockHttpServletRequestBuilder request, Object body) throws Exception {
        return mockMvc.perform(request.cookie(actor.session()).with(xsrf())
                .contentType(MediaType.APPLICATION_JSON).content(toJson(body)));
    }

    private JsonNode body(ResultActions result) throws Exception {
        return jsonMapper.readTree(result.andReturn().getResponse().getContentAsString());
    }

    private Actor actor(boolean admin, String name) throws Exception {
        String email = UUID.randomUUID() + "@test.local";
        NguoiDung user = NguoiDung.register(email, name, passwordEncoder.encode(PASSWORD),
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
        return new Actor(id, email, session);
    }
}
