CREATE TABLE thong_bao_quan_tri (
    id CHAR(36) NOT NULL,
    khoa_su_kien VARCHAR(200) NOT NULL,
    muc VARCHAR(30) NOT NULL,
    doi_tuong_id VARCHAR(64) NOT NULL,
    tieu_de VARCHAR(150) NOT NULL,
    khan BOOLEAN NOT NULL,
    created_at DATETIME(3) NOT NULL,
    PRIMARY KEY (id),
    UNIQUE KEY uk_tbqt_su_kien (khoa_su_kien),
    KEY ix_tbqt_thoi_gian (created_at, id),
    KEY ix_tbqt_muc_thoi_gian (muc, created_at, id)
);

CREATE TABLE thong_bao_quan_tri_da_doc (
    nguoi_dung_id BIGINT NOT NULL,
    thong_bao_id CHAR(36) NOT NULL,
    da_doc_at DATETIME(3) NOT NULL,
    PRIMARY KEY (nguoi_dung_id, thong_bao_id),
    FOREIGN KEY (nguoi_dung_id) REFERENCES nguoi_dung (id) ON DELETE CASCADE,
    FOREIGN KEY (thong_bao_id) REFERENCES thong_bao_quan_tri (id) ON DELETE CASCADE
);

CREATE VIEW hang_cho_cong_khai_quan_tri AS
SELECT y.id, y.created_at, y.het_han_at
FROM yeu_cau_cong_khai y
JOIN bo_the b ON b.id = y.bo_nguon_id
JOIN nguoi_dung u ON u.id = b.chu_so_huu_id
WHERE y.trang_thai = 'CHO_DUYET'
  AND (y.bo_the_id = y.bo_nguon_id OR b.xoa_at IS NOT NULL
    OR b.quyen_truy_cap <> 'CONG_KHAI' OR b.trang_thai_kiem_duyet <> 'BINH_THUONG'
    OR u.trang_thai <> 'HOAT_DONG');

CREATE TABLE theo_doi_cong_khai_quan_tri (
    id BIGINT NOT NULL PRIMARY KEY,
    lan_vao INT NOT NULL,
    dang_cho BOOLEAN NOT NULL,
    FOREIGN KEY (id) REFERENCES yeu_cau_cong_khai (id) ON DELETE CASCADE
);

INSERT INTO theo_doi_cong_khai_quan_tri (id, lan_vao, dang_cho)
SELECT id, 1, TRUE FROM hang_cho_cong_khai_quan_tri WHERE het_han_at > UTC_TIMESTAMP(3);

CREATE TABLE khoa_hang_cho_quan_tri (id INT NOT NULL PRIMARY KEY);
INSERT INTO khoa_hang_cho_quan_tri (id) VALUES (1);
