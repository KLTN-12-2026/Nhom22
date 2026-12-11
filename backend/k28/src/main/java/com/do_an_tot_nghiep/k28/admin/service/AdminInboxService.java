package com.do_an_tot_nghiep.k28.admin.service;

import com.do_an_tot_nghiep.k28.admin.entity.enums.AdminSection;
import com.do_an_tot_nghiep.k28.common.exception.ApiException;
import com.do_an_tot_nghiep.k28.common.exception.ErrorCode;
import com.do_an_tot_nghiep.k28.common.realtime.LoaiSuKien;
import com.do_an_tot_nghiep.k28.common.realtime.RealtimeService;
import com.do_an_tot_nghiep.k28.common.web.PageResponse;
import java.sql.Timestamp;
import java.time.Clock;
import java.time.Instant;
import java.util.UUID;
import lombok.RequiredArgsConstructor;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Propagation;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class AdminInboxService {

    private static final String ITEMS = """
            FROM thong_bao_quan_tri t
            LEFT JOIN thong_bao_quan_tri_da_doc d ON d.thong_bao_id = t.id AND d.nguoi_dung_id = :userId
            """;

    private final JdbcClient jdbc;
    private final Clock clock;
    private final RealtimeService realtime;

    public record Item(String id, AdminSection muc, String doiTuongId, String tieuDe,
                       boolean khan, Instant createdAt, Instant daDocAt) {}

    public record Inbox(long soChuaDoc, PageResponse<Item> thongBao) {}

    @Transactional(propagation = Propagation.MANDATORY)
    public void record(AdminSection section, Object targetId, String transition, String title, boolean urgent) {
        String id = UUID.randomUUID().toString();
        String target = targetId.toString();
        String key = section.name() + ":" + target + ":" + transition;
        jdbc.sql("""
                INSERT INTO thong_bao_quan_tri (id, khoa_su_kien, muc, doi_tuong_id, tieu_de, khan, created_at)
                VALUES (:id, :key, :section, :target, :title, :urgent, :now)
                ON DUPLICATE KEY UPDATE khoa_su_kien = khoa_su_kien
                """)
                .param("id", id).param("key", key).param("section", section.name()).param("target", target)
                .param("title", title).param("urgent", urgent).param("now", Timestamp.from(clock.instant()))
                .update();
        String storedId = jdbc.sql("SELECT id FROM thong_bao_quan_tri WHERE khoa_su_kien = :key")
                .param("key", key).query(String.class).single();
        if (id.equals(storedId)) {
            realtime.toAdmins(urgent ? LoaiSuKien.CANH_BAO_QUAN_TRI : LoaiSuKien.THONG_BAO_QUAN_TRI, id);
        }
    }

    @Transactional(readOnly = true)
    public Inbox list(long userId, AdminSection section, boolean unread, int page, int size) {
        String where = " WHERE (:section IS NULL OR t.muc = :section) AND (:unread = false OR d.thong_bao_id IS NULL) ";
        var items = jdbc.sql("SELECT t.*, d.da_doc_at " + ITEMS + where
                        + " ORDER BY t.created_at DESC, t.id DESC LIMIT :size OFFSET :offset")
                .param("userId", userId).param("section", section == null ? null : section.name())
                .param("unread", unread).param("size", size).param("offset", (long) page * size)
                .query((rs, row) -> {
                    Timestamp read = rs.getTimestamp("da_doc_at");
                    return new Item(rs.getString("id"), AdminSection.valueOf(rs.getString("muc")),
                            rs.getString("doi_tuong_id"), rs.getString("tieu_de"), rs.getBoolean("khan"),
                            rs.getTimestamp("created_at").toInstant(), read == null ? null : read.toInstant());
                }).list();
        long total = jdbc.sql("SELECT COUNT(*) " + ITEMS + where)
                .param("userId", userId).param("section", section == null ? null : section.name())
                .param("unread", unread).query(Long.class).single();
        long unreadCount = jdbc.sql("SELECT COUNT(*) " + ITEMS + " WHERE d.thong_bao_id IS NULL")
                .param("userId", userId).query(Long.class).single();
        return new Inbox(unreadCount, new PageResponse<>(items, page, size, total, (int) ((total + size - 1) / size)));
    }

    @Transactional
    public void markRead(long userId, UUID id) {
        if (jdbc.sql("SELECT id FROM thong_bao_quan_tri WHERE id = :id")
                .param("id", id.toString()).query(String.class).optional().isEmpty()) {
            throw new ApiException(ErrorCode.NOT_FOUND, "Không tìm thấy thông báo quản trị");
        }
        jdbc.sql("""
                INSERT INTO thong_bao_quan_tri_da_doc (nguoi_dung_id, thong_bao_id, da_doc_at)
                VALUES (:userId, :id, :now)
                ON DUPLICATE KEY UPDATE da_doc_at = da_doc_at
                """)
                .param("userId", userId).param("id", id.toString()).param("now", Timestamp.from(clock.instant()))
                .update();
        realtime.toAdmin(userId, LoaiSuKien.THONG_BAO_QUAN_TRI, id);
    }
}
