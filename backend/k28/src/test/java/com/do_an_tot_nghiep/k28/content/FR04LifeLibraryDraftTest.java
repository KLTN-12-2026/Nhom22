package com.do_an_tot_nghiep.k28.content;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.do_an_tot_nghiep.k28.support.AbstractIntegrationTest;
import java.nio.charset.StandardCharsets;
import javax.sql.DataSource;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.core.io.ClassPathResource;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.jdbc.datasource.DataSourceUtils;
import org.springframework.jdbc.datasource.init.ScriptUtils;
import org.springframework.core.io.support.EncodedResource;
import org.springframework.transaction.annotation.Transactional;

@Transactional
class FR04LifeLibraryDraftTest extends AbstractIntegrationTest {
    @Autowired DataSource dataSource;
    @Autowired JdbcTemplate jdbc;

    @Test
    void migrationRepairsTheSourceAndRequiresAnAdminPublicationForLegacyDrafts() throws Exception {
        jdbc.update("INSERT INTO nguoi_dung(email, ten_hien_thi) VALUES ('legacy-personal@example.test', 'Legacy personal')");
        Long personal = jdbc.queryForObject("SELECT id FROM nguoi_dung WHERE email = 'legacy-personal@example.test'", Long.class);
        Long editor = jdbc.queryForObject("SELECT id FROM nguoi_dung WHERE email = 'library-editor@vocab.local'", Long.class);
        jdbc.update("""
                INSERT INTO bo_the(chu_so_huu_id, ten, trinh_do, quyen_truy_cap, bo_mau)
                VALUES (?, 'Legacy personal', 'CO_BAN', 'CONG_KHAI', TRUE),
                       (?, 'Legacy seed without publication', 'CO_BAN', 'CONG_KHAI', TRUE),
                       (?, 'Legacy managed', 'CO_BAN', 'CONG_KHAI', TRUE)
                """, personal, editor, editor);
        jdbc.update("""
                INSERT INTO nhat_ky_quan_tri(nguoi_thuc_hien_id, hanh_dong, loai_doi_tuong, doi_tuong_id,
                                            ten_doi_tuong, created_at)
                SELECT ?, 'XUAT_BAN_BO_MAU', 'BO_THE', id, ten, UTC_TIMESTAMP(3)
                FROM bo_the WHERE chu_so_huu_id = ? AND ten = 'Legacy managed'
                """, personal, editor);
        run("db/migration/V76__sample_deck_publication.sql");

        assertThat(jdbc.queryForList("""
                SELECT CONCAT(ten, ' ', IF(bo_mau, 'MAU', 'CHIA_SE'), ' ', quyen_truy_cap)
                FROM bo_the WHERE ten IN ('Legacy personal', 'Legacy seed without publication', 'Legacy managed')
                """, String.class)).containsExactlyInAnyOrder(
                "Legacy personal CHIA_SE CONG_KHAI",
                "Legacy seed without publication MAU RIENG_TU",
                "Legacy managed MAU CONG_KHAI");
    }

    @Test
    void lifeCatalogSeedsOnlyDraftsAndDoesNotDuplicateCardsOrTags() throws Exception {
        run("db/seed/R__chu_de.sql");
        run("db/seed/R__library_y_doi_song.sql");
        run("db/seed/R__library_y_doi_song.sql");

        var counts = jdbc.queryForList("""
                SELECT COUNT(*) FROM (
                    SELECT b.id, b.chu_de_id
                    FROM bo_the b JOIN nguoi_dung u ON u.id = b.chu_so_huu_id
                    JOIN the_tu_vung card ON card.bo_the_id = b.id AND card.xoa_at IS NULL
                    JOIN the_nhan link ON link.the_id = card.id
                    JOIN nhan tag ON tag.id = link.nhan_id AND tag.ten = 'Đời sống thực tế'
                    WHERE u.email = 'library-editor@vocab.local' AND b.bo_mau AND b.xoa_at IS NULL
                      AND b.quyen_truy_cap = 'RIENG_TU'
                      AND card.phien_am IS NOT NULL AND card.vi_du_en IS NOT NULL
                      AND card.dich_vi IS NOT NULL AND card.tu_loai IS NOT NULL
                    GROUP BY b.id, b.chu_de_id
                    HAVING COUNT(card.id) = 60 AND COUNT(DISTINCT card.tu) = 60
                ) full_decks
                GROUP BY chu_de_id
                """, Long.class);
        assertThat(counts).hasSize(37);
        assertThat(counts.stream().mapToLong(Long::longValue).sum()).isEqualTo(66);
        Long tagId = jdbc.queryForObject("SELECT id FROM nhan WHERE ten = 'Đời sống thực tế'", Long.class);
        assertThat(jdbc.queryForObject("SELECT COUNT(*) FROM the_nhan WHERE nhan_id = ?", Long.class, tagId))
                .isEqualTo(3960L);
        mockMvc.perform(get("/api/v1/library/decks").param("nguon", "MAU").param("nhanId", tagId.toString()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.totalElements").value(0));
    }

    private void run(String name) {
        ScriptUtils.executeSqlScript(DataSourceUtils.getConnection(dataSource),
                new EncodedResource(new ClassPathResource(name), StandardCharsets.UTF_8));
    }
}
