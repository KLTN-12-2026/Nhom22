CREATE TABLE khoa_thanh_toan (
    nguoi_dung_id BIGINT NOT NULL,
    khoa VARCHAR(128) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
    payload_hash CHAR(64) CHARACTER SET ascii NOT NULL,
    giao_dich_id BIGINT NOT NULL,
    PRIMARY KEY (nguoi_dung_id, khoa),
    CONSTRAINT fk_khoa_thanh_toan_giao_dich FOREIGN KEY (giao_dich_id) REFERENCES giao_dich_thanh_toan (id) ON DELETE CASCADE
);
