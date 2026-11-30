ALTER TABLE thong_bao
    ADD COLUMN moc_nhac SMALLINT NOT NULL DEFAULT 0;

ALTER TABLE thong_bao
    ADD CONSTRAINT uk_thong_bao_ngay_moc UNIQUE (nguoi_dung_id, loai, ngay_dia_phuong, moc_nhac);

ALTER TABLE thong_bao
    DROP INDEX uk_thong_bao_ngay;
