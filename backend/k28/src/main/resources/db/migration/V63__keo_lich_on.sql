CREATE TABLE keo_lich_on
(
    id            BIGINT      NOT NULL AUTO_INCREMENT,
    nguoi_dung_id BIGINT      NOT NULL,
    tien_do_id    BIGINT      NOT NULL,
    han_cu        DATETIME(3) NOT NULL,
    han_moi       DATETIME(3) NOT NULL,
    khoang_cu     INT         NOT NULL,
    created_at    DATETIME(3) NOT NULL,
    CONSTRAINT pk_keo_lich_on PRIMARY KEY (id),
    CONSTRAINT fk_keo_lich_on_nguoi_dung
        FOREIGN KEY (nguoi_dung_id) REFERENCES nguoi_dung (id),
    CONSTRAINT fk_keo_lich_on_tien_do
        FOREIGN KEY (tien_do_id) REFERENCES tien_do_the (id)
);

CREATE INDEX idx_keo_lich_on_nguoi_dung
    ON keo_lich_on (nguoi_dung_id);
