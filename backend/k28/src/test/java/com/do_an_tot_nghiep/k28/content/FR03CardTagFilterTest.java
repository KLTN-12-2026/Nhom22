package com.do_an_tot_nghiep.k28.content;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.do_an_tot_nghiep.k28.account.entity.NguoiDung;
import com.do_an_tot_nghiep.k28.account.repository.NguoiDungRepository;
import com.do_an_tot_nghiep.k28.account.repository.VaiTroRepository;
import com.do_an_tot_nghiep.k28.support.AbstractIntegrationTest;
import jakarta.servlet.http.Cookie;
import java.time.Clock;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.MediaType;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.security.crypto.password.PasswordEncoder;

class FR03CardTagFilterTest extends AbstractIntegrationTest {

    private static final String PASSWORD = "matkhau123";

    @Autowired NguoiDungRepository users;
    @Autowired VaiTroRepository roles;
    @Autowired PasswordEncoder passwords;
    @Autowired Clock clock;
    @Autowired JdbcTemplate jdbc;

    private String tagA;
    private String tagB;
    private String unusedTag;

    @BeforeEach
    void setUp() {
        tagA = tag();
        tagB = tag();
        unusedTag = tag();
    }

    @Test
    void ownDeckCardsFilterByTagAndCombineWithSearch() throws Exception {
        Cookie owner = login("USER");
        String deckId = createDeck(owner, "Tag filter " + UUID.randomUUID(), "RIENG_TU");
        addCards(owner, deckId);

        mockMvc.perform(get("/api/v1/decks/" + deckId + "/cards").param("nhanId", tagA).cookie(owner))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.totalElements").value(2));
        mockMvc.perform(get("/api/v1/decks/" + deckId + "/cards").param("nhanId", tagA).param("q", "apple").cookie(owner))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.totalElements").value(1))
                .andExpect(jsonPath("$.items[0].tu").value("apple"));
        mockMvc.perform(get("/api/v1/decks/" + deckId + "/cards").param("nhanId", unusedTag).cookie(owner))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.totalElements").value(0));
        mockMvc.perform(get("/api/v1/decks/" + deckId + "/cards").cookie(owner))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.totalElements").value(3));
        mockMvc.perform(get("/api/v1/decks/" + deckId + "/cards").param("nhanId", "0").cookie(owner))
                .andExpect(status().isBadRequest());
    }

    @Test
    void libraryFiltersDecksAndCardsByTag() throws Exception {
        Cookie admin = login("ADMIN");
        String name = "Tag library " + UUID.randomUUID();
        String deckId = createDeck(admin, name, "CONG_KHAI");
        addCards(admin, deckId);

        mockMvc.perform(get("/api/v1/library/decks").param("q", name).param("nhanId", tagB))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.totalElements").value(1));
        mockMvc.perform(get("/api/v1/library/decks").param("q", name).param("nhanId", unusedTag))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.totalElements").value(0));
        mockMvc.perform(get("/api/v1/library/decks/" + deckId).param("nhanId", tagA))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.the.totalElements").value(2))
                .andExpect(jsonPath("$.boThe.soThe").value(3));
        mockMvc.perform(get("/api/v1/library/decks").param("nhanId", "abc"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.code").value("VALIDATION_FAILED"));
    }

    private void addCards(Cookie actor, String deckId) throws Exception {
        addCard(actor, deckId, "apple", List.of(tagA));
        addCard(actor, deckId, "orange", List.of(tagA, tagB));
        addCard(actor, deckId, "grape", List.of());
    }

    private void addCard(Cookie actor, String deckId, String word, List<String> tags) throws Exception {
        mockMvc.perform(post("/api/v1/decks/" + deckId + "/cards").cookie(actor).with(xsrf())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(toJson(Map.of("tu", word, "nghiaVi", "nghĩa " + word, "nhanIds", tags))))
                .andExpect(status().isCreated());
    }

    private String createDeck(Cookie actor, String name, String visibility) throws Exception {
        String body = mockMvc.perform(post("/api/v1/decks").cookie(actor).with(xsrf())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(toJson(Map.of("ten", name, "trinhDo", "CO_BAN", "quyenTruyCap", visibility))))
                .andExpect(status().isCreated())
                .andReturn().getResponse().getContentAsString();
        return jsonMapper.readTree(body).get("id").asString();
    }

    private String tag() {
        String name = "Filter tag " + UUID.randomUUID().toString().substring(0, 8);
        jdbc.update("INSERT INTO nhan(ten) VALUES (?)", name);
        return jdbc.queryForObject("SELECT id FROM nhan WHERE ten = ?", Long.class, name).toString();
    }

    private Cookie login(String role) throws Exception {
        String email = UUID.randomUUID() + "@test.local";
        NguoiDung user = NguoiDung.register(email, "Tag tester", passwords.encode(PASSWORD),
                "Asia/Ho_Chi_Minh", roles.findByMa(role).orElseThrow());
        user.verifyEmail(clock.instant());
        users.saveAndFlush(user);
        Cookie session = mockMvc.perform(post("/api/v1/auth/login").with(xsrf()).with(randomIp())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(toJson(Map.of("email", email, "password", PASSWORD))))
                .andExpect(status().isOk()).andReturn().getResponse().getCookie("SESSION");
        assertThat(session).isNotNull();
        return session;
    }
}
