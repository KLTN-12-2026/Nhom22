CREATE TABLE dang_ky_day
(
    id            BIGINT        NOT NULL AUTO_INCREMENT,
    nguoi_dung_id BIGINT        NOT NULL,
    endpoint      VARCHAR(1000) NOT NULL,
    endpoint_hash CHAR(64)      NOT NULL,
    created_at    DATETIME(3)   NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    updated_at    DATETIME(3)   NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    CONSTRAINT pk_dang_ky_day PRIMARY KEY (id),
    CONSTRAINT uk_dang_ky_day_endpoint UNIQUE (endpoint_hash),
    CONSTRAINT fk_dang_ky_day_nguoi_dung
        FOREIGN KEY (nguoi_dung_id) REFERENCES nguoi_dung (id)
);

CREATE INDEX idx_dang_ky_day_nguoi_dung
    ON dang_ky_day (nguoi_dung_id);
