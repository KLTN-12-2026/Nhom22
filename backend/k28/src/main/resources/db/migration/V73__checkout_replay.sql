ALTER TABLE giao_dich_thanh_toan
    ADD COLUMN ma_khuyen_mai_yeu_cau VARCHAR(30) NULL,
    ADD COLUMN payment_url TEXT NULL;

UPDATE giao_dich_thanh_toan
SET ma_khuyen_mai_yeu_cau = ma_khuyen_mai
WHERE trang_thai = 'CHO_THANH_TOAN' AND ma_khuyen_mai IS NOT NULL;
