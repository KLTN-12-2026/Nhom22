ALTER TABLE goi_dich_vu
    ADD COLUMN ca_nhan_hoa BOOLEAN NOT NULL DEFAULT FALSE,
    ADD COLUMN phat_am_chuyen_sau BOOLEAN NOT NULL DEFAULT FALSE,
    ADD COLUMN hoi_thoai_ai BOOLEAN NOT NULL DEFAULT FALSE;

UPDATE goi_dich_vu SET ca_nhan_hoa = TRUE WHERE ma IN ('PRO', 'PREMIUM');

UPDATE goi_dich_vu SET phat_am_chuyen_sau = TRUE, hoi_thoai_ai = TRUE WHERE ma = 'PREMIUM';

ALTER TABLE han_muc_dich_vu DROP CHECK ck_han_muc_loai;

ALTER TABLE han_muc_dich_vu
    ADD CONSTRAINT ck_han_muc_loai
        CHECK (loai IN ('AI_TAO_THE', 'AI_GIAI_THICH', 'AI_SUA_CAU', 'ANH', 'TTS', 'PHAT_AM', 'LUYEN_TAP', 'HOI_THOAI'));

ALTER TABLE su_dung_dich_vu DROP CHECK ck_su_dung_dv_loai;

ALTER TABLE su_dung_dich_vu
    ADD CONSTRAINT ck_su_dung_dv_loai
        CHECK (loai IN ('AI_TAO_THE', 'AI_GIAI_THICH', 'AI_SUA_CAU', 'ANH', 'TTS', 'PHAT_AM', 'LUYEN_TAP', 'HOI_THOAI'));

ALTER TABLE yeu_cau_ai DROP CHECK ck_yeu_cau_ai_han_muc_loai;

ALTER TABLE yeu_cau_ai
    ADD CONSTRAINT ck_yeu_cau_ai_han_muc_loai
        CHECK (han_muc_loai IS NULL OR han_muc_loai IN ('AI_TAO_THE', 'AI_GIAI_THICH', 'AI_SUA_CAU', 'ANH', 'HOI_THOAI'));

ALTER TABLE yeu_cau_ai DROP CHECK ck_yeu_cau_ai_loai;

ALTER TABLE yeu_cau_ai
    ADD CONSTRAINT ck_yeu_cau_ai_loai
        CHECK (loai IN ('TAO_THE', 'NGU_CANH', 'SUA_CAU', 'ANH_THE', 'GIAI_THICH_LOI', 'ON_TAP_CA_NHAN', 'HOI_THOAI'));

INSERT INTO han_muc_dich_vu (goi_ma, loai, so_luot_ngay)
SELECT ma, 'HOI_THOAI', CASE WHEN ma = 'PREMIUM' THEN 60 ELSE 0 END
FROM goi_dich_vu;

CREATE TABLE muc_tieu_thi
(
    id             BIGINT      NOT NULL AUTO_INCREMENT,
    nguoi_dung_id  BIGINT      NOT NULL,
    ky_thi         VARCHAR(10) NOT NULL,
    diem_muc_tieu  VARCHAR(10) NULL,
    ngay_thi       DATE        NOT NULL,
    so_tu_muc_tieu INT         NOT NULL,
    created_at     DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    updated_at     DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    version        BIGINT      NOT NULL DEFAULT 0,
    CONSTRAINT pk_muc_tieu_thi PRIMARY KEY (id),
    CONSTRAINT uk_muc_tieu_thi_nguoi UNIQUE (nguoi_dung_id),
    CONSTRAINT fk_muc_tieu_thi_nguoi FOREIGN KEY (nguoi_dung_id) REFERENCES nguoi_dung (id),
    CONSTRAINT ck_muc_tieu_thi_ky_thi CHECK (ky_thi IN ('IELTS', 'TOEIC', 'KHAC')),
    CONSTRAINT ck_muc_tieu_thi_so_tu CHECK (so_tu_muc_tieu BETWEEN 100 AND 20000)
);

CREATE TABLE diem_am_vi
(
    id            BIGINT       NOT NULL AUTO_INCREMENT,
    nguoi_dung_id BIGINT       NOT NULL,
    ket_qua_id    BIGINT       NOT NULL,
    the_id        BIGINT       NOT NULL,
    tu            VARCHAR(100) NOT NULL,
    am_vi         VARCHAR(10)  NOT NULL,
    do_chinh_xac  DOUBLE       NOT NULL,
    created_at    DATETIME(3)  NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    updated_at    DATETIME(3)  NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    CONSTRAINT pk_diem_am_vi PRIMARY KEY (id),
    CONSTRAINT fk_diem_am_vi_nguoi FOREIGN KEY (nguoi_dung_id) REFERENCES nguoi_dung (id),
    CONSTRAINT fk_diem_am_vi_ket_qua FOREIGN KEY (ket_qua_id) REFERENCES ket_qua_phat_am (id) ON DELETE CASCADE,
    CONSTRAINT ck_diem_am_vi_diem CHECK (do_chinh_xac BETWEEN 0 AND 100),
    INDEX ix_diem_am_vi_nguoi_am (nguoi_dung_id, am_vi, created_at)
);

CREATE TABLE hoi_thoai_ai
(
    id            BIGINT        NOT NULL AUTO_INCREMENT,
    nguoi_dung_id BIGINT        NOT NULL,
    chu_de        VARCHAR(100)  NOT NULL,
    tu_muc_tieu   JSON          NOT NULL,
    so_luot       INT           NOT NULL DEFAULT 0,
    yeu_cau_cho_id BIGINT       NULL,
    created_at    DATETIME(3)   NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    updated_at    DATETIME(3)   NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    version       BIGINT        NOT NULL DEFAULT 0,
    CONSTRAINT pk_hoi_thoai_ai PRIMARY KEY (id),
    CONSTRAINT fk_hoi_thoai_ai_nguoi FOREIGN KEY (nguoi_dung_id) REFERENCES nguoi_dung (id),
    CONSTRAINT fk_hoi_thoai_ai_yeu_cau_cho FOREIGN KEY (yeu_cau_cho_id) REFERENCES yeu_cau_ai (id) ON DELETE SET NULL,
    INDEX ix_hoi_thoai_ai_nguoi (nguoi_dung_id, created_at)
);

CREATE TABLE luot_hoi_thoai
(
    id            BIGINT        NOT NULL AUTO_INCREMENT,
    hoi_thoai_id  BIGINT        NOT NULL,
    thu_tu        INT           NOT NULL,
    vai           VARCHAR(10)   NOT NULL,
    noi_dung      VARCHAR(1000) NOT NULL,
    nhan_xet      VARCHAR(1000) NULL,
    tu_da_dung    JSON          NULL,
    yeu_cau_ai_id BIGINT        NULL,
    created_at    DATETIME(3)   NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    updated_at    DATETIME(3)   NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    CONSTRAINT pk_luot_hoi_thoai PRIMARY KEY (id),
    CONSTRAINT uk_luot_hoi_thoai_thu_tu UNIQUE (hoi_thoai_id, thu_tu),
    CONSTRAINT fk_luot_hoi_thoai_hoi_thoai FOREIGN KEY (hoi_thoai_id) REFERENCES hoi_thoai_ai (id) ON DELETE CASCADE,
    CONSTRAINT fk_luot_hoi_thoai_yeu_cau FOREIGN KEY (yeu_cau_ai_id) REFERENCES yeu_cau_ai (id) ON DELETE SET NULL,
    CONSTRAINT ck_luot_hoi_thoai_vai CHECK (vai IN ('NGUOI_HOC', 'AI'))
);

