package com.do_an_tot_nghiep.k28.admin.service;

import com.do_an_tot_nghiep.k28.admin.entity.enums.AdminSection;
import com.do_an_tot_nghiep.k28.common.realtime.RealtimeService;
import java.sql.Timestamp;
import java.time.Clock;
import lombok.RequiredArgsConstructor;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class AdminPublishQueueSync {
    private final JdbcClient jdbc;
    private final Clock clock;
    private final AdminInboxService inbox;
    private final RealtimeService realtime;

    private record Entry(long id, int count) {}

    public void newRequest(long id) {
        enter(new Entry(id, 1));
    }

    @Scheduled(initialDelay = 15000, fixedDelay = 15000)
    @Transactional
    public void sync() {
        jdbc.sql("SELECT id FROM khoa_hang_cho_quan_tri WHERE id = 1 FOR UPDATE").query(Integer.class).single();
        Timestamp now = Timestamp.from(clock.instant());
        int removed = jdbc.sql("""
                UPDATE theo_doi_cong_khai_quan_tri t
                LEFT JOIN hang_cho_cong_khai_quan_tri h ON h.id = t.id AND h.het_han_at > :now
                SET t.dang_cho = FALSE WHERE t.dang_cho AND h.id IS NULL
                """).param("now", now).update();
        var incoming = jdbc.sql("""
                SELECT h.id, COALESCE(t.lan_vao, 0) + 1 AS lan_vao
                FROM hang_cho_cong_khai_quan_tri h
                LEFT JOIN theo_doi_cong_khai_quan_tri t ON t.id = h.id
                WHERE h.het_han_at > :now AND (t.id IS NULL OR NOT t.dang_cho)
                """).param("now", now).query((rs, row) -> new Entry(rs.getLong("id"), rs.getInt("lan_vao"))).list();
        incoming.forEach(this::enter);
        if (removed > 0 || !incoming.isEmpty()) {
            realtime.adminChanged("CONG_KHAI", null);
        }
    }

    private void enter(Entry entry) {
        jdbc.sql("""
                INSERT INTO theo_doi_cong_khai_quan_tri (id, lan_vao, dang_cho)
                VALUES (:id, :count, TRUE)
                ON DUPLICATE KEY UPDATE lan_vao = GREATEST(lan_vao, :count), dang_cho = TRUE
                """).param("id", entry.id()).param("count", entry.count()).update();
        inbox.record(AdminSection.CONG_KHAI, entry.id(), "VAO_HANG:" + entry.count(),
                "Có yêu cầu công khai chờ duyệt", false);
    }
}
