package com.do_an_tot_nghiep.k28.content;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.do_an_tot_nghiep.k28.support.AbstractIntegrationTest;
import java.nio.charset.StandardCharsets;
import javax.sql.DataSource;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.core.io.ClassPathResource;
import org.springframework.core.io.support.EncodedResource;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.jdbc.datasource.DataSourceUtils;
import org.springframework.jdbc.datasource.init.ScriptUtils;
import org.springframework.transaction.annotation.Transactional;

@Transactional
class FR04LibraryTagSeedTest extends AbstractIntegrationTest {

    private static final String EDITOR = "library-editor@vocab.local";
    private static final long TOPICS = 31;
    private static final String STARTER = "Khởi động cho người mới";
    private static final String AIRPORT = "Chuyến bay đổi cổng";
    private static final String[] SEEDS = {
            "R__chu_de.sql",
            "R__library_chu_de.sql",
            "R__library_daily_life.sql",
            "R__library_starter.sql",
            "R__library_x_mo_rong.sql",
            "R__library_zz_do_kho.sql",
            "R__library_zzz_nhan.sql"
    };

    @Autowired DataSource dataSource;
    @Autowired JdbcTemplate jdbc;

    @BeforeEach
    void seedLibrary() {
        runSeeds();
        jdbc.update("""
                UPDATE bo_the b JOIN nguoi_dung u ON u.id = b.chu_so_huu_id
                SET b.quyen_truy_cap = 'CONG_KHAI'
                WHERE u.email = ? AND b.bo_mau AND b.xoa_at IS NULL
                """, EDITOR);
    }

    @Test
    void everyTopicHasPublicTemplateDeck() {
        assertThat(jdbc.queryForObject("""
                SELECT COUNT(DISTINCT deck.chu_de_id) FROM bo_the deck
                JOIN nguoi_dung owner ON owner.id = deck.chu_so_huu_id AND owner.email = ?
                WHERE deck.bo_mau = TRUE AND deck.quyen_truy_cap = 'CONG_KHAI' AND deck.xoa_at IS NULL
                  AND EXISTS (SELECT 1 FROM the_tu_vung card WHERE card.bo_the_id = deck.id AND card.xoa_at IS NULL)
                """, Long.class, EDITOR)).isEqualTo(TOPICS);
    }

    @Test
    void everyTemplateCardHasTopicGoalAndOneFrequencyTag() {
        assertThat(editorCards()).isEqualTo(4045);
        assertThat(cardsMissing("""
                SELECT 1 FROM the_nhan link JOIN nhan tag ON tag.id = link.nhan_id
                JOIN chu_de topic ON topic.ten = tag.ten AND topic.id = deck.chu_de_id
                WHERE link.the_id = card.id
                """)).isZero();
        assertThat(cardsMissing("""
                SELECT 1 FROM the_nhan link JOIN nhan tag ON tag.id = link.nhan_id
                WHERE link.the_id = card.id
                  AND tag.ten = CASE deck.muc_tieu WHEN 'GIAO_TIEP' THEN 'Giao tiếp' ELSE 'TOEIC' END
                """, "AND deck.muc_tieu IS NOT NULL")).isZero();
        assertThat(jdbc.queryForObject("""
                SELECT COUNT(*) FROM the_tu_vung card
                JOIN bo_the deck ON deck.id = card.bo_the_id AND deck.bo_mau = TRUE AND deck.xoa_at IS NULL
                JOIN nguoi_dung owner ON owner.id = deck.chu_so_huu_id AND owner.email = ?
                WHERE card.xoa_at IS NULL AND 1 <> (
                    SELECT COUNT(*) FROM the_nhan link JOIN nhan tag ON tag.id = link.nhan_id
                    WHERE link.the_id = card.id AND tag.ten IN (
                        'Tần suất rất cao', 'Tần suất cao', 'Tần suất trung bình',
                        'Từ chuyên dùng TOEIC', 'Từ nâng cao', 'Từ học thuật')
                )
                """, Long.class, EDITOR)).isZero();
    }

    @Test
    void everyPublicSeedDeckHasTheExpectedSizeAndCompleteCards() {
        assertThat(editorDecks()).isEqualTo(63);
        assertThat(jdbc.queryForObject("""
                SELECT COUNT(*) FROM (
                    SELECT deck.id, deck.ten FROM bo_the deck
                    JOIN nguoi_dung owner ON owner.id = deck.chu_so_huu_id AND owner.email = ?
                    LEFT JOIN the_tu_vung card ON card.bo_the_id = deck.id AND card.xoa_at IS NULL
                        AND NOT card.an_kiem_duyet
                    WHERE deck.bo_mau AND deck.xoa_at IS NULL AND deck.quyen_truy_cap = 'CONG_KHAI'
                    GROUP BY deck.id, deck.ten
                    HAVING (deck.ten = ? AND COUNT(card.id) = 14)
                        OR (deck.ten <> ? AND COUNT(card.id) BETWEEN 51 AND 200
                            AND COUNT(card.id) = COUNT(DISTINCT card.tu))
                ) sized
                """, Long.class, EDITOR, STARTER, STARTER)).isEqualTo(63);
        assertThat(jdbc.queryForObject("""
                SELECT COUNT(*) FROM the_tu_vung card
                JOIN bo_the deck ON deck.id = card.bo_the_id AND deck.bo_mau AND deck.xoa_at IS NULL
                JOIN nguoi_dung owner ON owner.id = deck.chu_so_huu_id AND owner.email = ?
                WHERE card.xoa_at IS NULL AND (
                    card.tu_loai IS NULL OR card.phien_am IS NULL OR card.phien_am NOT LIKE '/%/'
                    OR card.vi_du_en IS NULL OR card.dich_vi IS NULL OR card.nguon IS NULL
                )
                """, Long.class, EDITOR)).isZero();
    }

    @Test
    void upgradeKeepsLegacyDeckAndCardIds() {
        Long ownerId = jdbc.queryForObject("SELECT id FROM nguoi_dung WHERE email = ?", Long.class, EDITOR);
        Long deckId = jdbc.queryForObject("SELECT id FROM bo_the WHERE ten = ? AND chu_so_huu_id = ?",
                Long.class, AIRPORT, ownerId);
        Long cardId = jdbc.queryForObject("SELECT id FROM the_tu_vung WHERE bo_the_id = ? AND tu = 'passport'",
                Long.class, deckId);
        jdbc.update("UPDATE bo_the SET ten = 'Du lịch & sân bay', muc_tieu = 'TOEIC' WHERE id = ?", deckId);
        jdbc.update("UPDATE the_tu_vung SET xoa_at = UTC_TIMESTAMP(3) WHERE id = ?", cardId);

        runSeeds();

        assertThat(jdbc.queryForObject("SELECT ten FROM bo_the WHERE id = ?", String.class, deckId)).isEqualTo(AIRPORT);
        assertThat(jdbc.queryForObject("SELECT muc_tieu FROM bo_the WHERE id = ?", String.class, deckId))
                .isEqualTo("GIAO_TIEP");
        assertThat(jdbc.queryForObject("SELECT bo_the_id FROM the_tu_vung WHERE id = ?", Long.class, cardId))
                .isEqualTo(deckId);
        assertThat(jdbc.queryForObject("SELECT COUNT(*) FROM the_tu_vung WHERE id = ? AND xoa_at IS NOT NULL",
                Long.class, cardId)).isEqualTo(1);
        assertThat(jdbc.queryForObject("SELECT COUNT(*) FROM the_tu_vung WHERE bo_the_id = ? AND xoa_at IS NULL",
                Long.class, deckId)).isEqualTo(60);
        assertThat(editorDecks()).isEqualTo(63);
    }

    @Test
    void libraryFiltersByExamTagAndOtherTopic() throws Exception {
        Long writing = jdbc.queryForObject("SELECT id FROM nhan WHERE ten = 'IELTS Writing'", Long.class);
        Long other = jdbc.queryForObject("SELECT id FROM chu_de WHERE ten = 'Khác'", Long.class);

        mockMvc.perform(get("/api/v1/library/decks").param("nguon", "MAU").param("nhanId", writing.toString()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.totalElements").value(2))
                .andExpect(jsonPath("$.items[0].soThe").value(80));
        mockMvc.perform(get("/api/v1/library/decks").param("nguon", "MAU").param("chuDeId", other.toString()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.totalElements").value(1))
                .andExpect(jsonPath("$.items[0].soThe").value(60));
    }

    @Test
    void phrasalVerbsAreTagged() {
        assertThat(cardsMissing("""
                SELECT 1 FROM the_nhan link JOIN nhan tag ON tag.id = link.nhan_id
                WHERE link.the_id = card.id AND tag.ten = 'Cụm động từ'
                """, "AND LOWER(card.tu_loai) = 'phrasal verb'")).isZero();
    }

    @Test
    void seedsCanRunAgainWithoutDuplicates() {
        long decks = editorDecks();
        long cards = editorCards();
        long links = jdbc.queryForObject("SELECT COUNT(*) FROM the_nhan", Long.class);
        long tags = jdbc.queryForObject("SELECT COUNT(*) FROM nhan", Long.class);

        runSeeds();

        assertThat(editorDecks()).isEqualTo(decks);
        assertThat(editorCards()).isEqualTo(cards);
        assertThat(jdbc.queryForObject("SELECT COUNT(*) FROM the_nhan", Long.class)).isEqualTo(links);
        assertThat(jdbc.queryForObject("SELECT COUNT(*) FROM nhan", Long.class)).isEqualTo(tags);
    }

    private long cardsMissing(String tagExists) {
        return cardsMissing(tagExists, "");
    }

    private long cardsMissing(String tagExists, String filter) {
        return jdbc.queryForObject("""
                SELECT COUNT(*) FROM the_tu_vung card
                JOIN bo_the deck ON deck.id = card.bo_the_id AND deck.bo_mau = TRUE AND deck.xoa_at IS NULL
                JOIN nguoi_dung owner ON owner.id = deck.chu_so_huu_id AND owner.email = ?
                WHERE card.xoa_at IS NULL %s AND NOT EXISTS (%s)
                """.formatted(filter, tagExists), Long.class, EDITOR);
    }

    private long editorDecks() {
        return jdbc.queryForObject("""
                SELECT COUNT(*) FROM bo_the deck JOIN nguoi_dung owner ON owner.id = deck.chu_so_huu_id
                WHERE owner.email = ? AND deck.bo_mau = TRUE AND deck.xoa_at IS NULL
                """, Long.class, EDITOR);
    }

    private long editorCards() {
        return jdbc.queryForObject("""
                SELECT COUNT(*) FROM the_tu_vung card JOIN bo_the deck ON deck.id = card.bo_the_id
                JOIN nguoi_dung owner ON owner.id = deck.chu_so_huu_id
                WHERE owner.email = ? AND deck.bo_mau = TRUE AND deck.xoa_at IS NULL AND card.xoa_at IS NULL
                """, Long.class, EDITOR);
    }

    private void runSeeds() {
        var connection = DataSourceUtils.getConnection(dataSource);
        for (String seed : SEEDS) {
            ScriptUtils.executeSqlScript(connection,
                    new EncodedResource(new ClassPathResource("db/seed/" + seed), StandardCharsets.UTF_8));
        }
    }
}
