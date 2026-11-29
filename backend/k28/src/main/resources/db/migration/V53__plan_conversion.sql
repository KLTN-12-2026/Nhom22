ALTER TABLE han_muc_dich_vu DROP CHECK ck_han_muc_loai;

ALTER TABLE han_muc_dich_vu
    ADD CONSTRAINT ck_han_muc_loai
        CHECK (loai IN ('AI', 'AI_TAO_THE', 'AI_GIAI_THICH', 'AI_SUA_CAU', 'ANH', 'TTS', 'PHAT_AM', 'LUYEN_TAP'));

ALTER TABLE su_dung_dich_vu DROP CHECK ck_su_dung_dv_loai;

ALTER TABLE su_dung_dich_vu
    ADD CONSTRAINT ck_su_dung_dv_loai
        CHECK (loai IN ('AI', 'AI_TAO_THE', 'AI_GIAI_THICH', 'AI_SUA_CAU', 'ANH', 'TTS', 'PHAT_AM', 'LUYEN_TAP'));

ALTER TABLE yeu_cau_ai DROP CHECK ck_yeu_cau_ai_han_muc_loai;

ALTER TABLE yeu_cau_ai
    ADD CONSTRAINT ck_yeu_cau_ai_han_muc_loai
        CHECK (han_muc_loai IS NULL OR han_muc_loai IN ('AI', 'AI_TAO_THE', 'AI_GIAI_THICH', 'AI_SUA_CAU', 'ANH'));

INSERT INTO han_muc_dich_vu (goi_ma, loai, so_luot_ngay)
SELECT h.goi_ma, t.loai,
       CASE
           WHEN h.goi_ma = 'FREE' THEN t.free
           WHEN h.goi_ma = 'PRO' THEN t.pro
           WHEN h.goi_ma = 'PREMIUM' THEN t.premium
           ELSE h.so_luot_ngay
       END
FROM han_muc_dich_vu h
CROSS JOIN (SELECT 'AI_TAO_THE' AS loai, 1 AS free, 10 AS pro, 20 AS premium
            UNION ALL SELECT 'AI_GIAI_THICH', 2, 20, 40
            UNION ALL SELECT 'AI_SUA_CAU', 1, 10, 20) t
WHERE h.loai = 'AI';

UPDATE yeu_cau_ai
SET han_muc_loai = CASE loai
                       WHEN 'TAO_THE' THEN 'AI_TAO_THE'
                       WHEN 'SUA_CAU' THEN 'AI_SUA_CAU'
                       ELSE 'AI_GIAI_THICH'
                   END
WHERE han_muc_loai = 'AI';

INSERT INTO su_dung_dich_vu (nguoi_dung_id, ngay, loai, so_giu, so_dung)
SELECT nguoi_dung_id, han_muc_ngay, han_muc_loai,
       SUM(han_muc_trang_thai = 'GIU_CHO'),
       SUM(han_muc_trang_thai = 'DA_DUNG')
FROM yeu_cau_ai
WHERE han_muc_loai IN ('AI_TAO_THE', 'AI_GIAI_THICH', 'AI_SUA_CAU')
  AND han_muc_ngay IS NOT NULL
  AND EXISTS (SELECT 1 FROM su_dung_dich_vu s
              WHERE s.nguoi_dung_id = yeu_cau_ai.nguoi_dung_id
                AND s.ngay = yeu_cau_ai.han_muc_ngay
                AND s.loai = 'AI')
GROUP BY nguoi_dung_id, han_muc_ngay, han_muc_loai;

DELETE FROM su_dung_dich_vu WHERE loai = 'AI';

DELETE FROM han_muc_dich_vu WHERE loai = 'AI';

ALTER TABLE han_muc_dich_vu DROP CHECK ck_han_muc_loai;

ALTER TABLE han_muc_dich_vu
    ADD CONSTRAINT ck_han_muc_loai
        CHECK (loai IN ('AI_TAO_THE', 'AI_GIAI_THICH', 'AI_SUA_CAU', 'ANH', 'TTS', 'PHAT_AM', 'LUYEN_TAP'));

ALTER TABLE su_dung_dich_vu DROP CHECK ck_su_dung_dv_loai;

ALTER TABLE su_dung_dich_vu
    ADD CONSTRAINT ck_su_dung_dv_loai
        CHECK (loai IN ('AI_TAO_THE', 'AI_GIAI_THICH', 'AI_SUA_CAU', 'ANH', 'TTS', 'PHAT_AM', 'LUYEN_TAP'));

ALTER TABLE yeu_cau_ai DROP CHECK ck_yeu_cau_ai_han_muc_loai;

ALTER TABLE yeu_cau_ai
    ADD CONSTRAINT ck_yeu_cau_ai_han_muc_loai
        CHECK (han_muc_loai IS NULL OR han_muc_loai IN ('AI_TAO_THE', 'AI_GIAI_THICH', 'AI_SUA_CAU', 'ANH'));

UPDATE han_muc_dich_vu SET so_luot_ngay = 0 WHERE goi_ma = 'PRO' AND loai = 'ANH';

UPDATE han_muc_dich_vu SET so_luot_ngay = 15 WHERE goi_ma = 'FREE' AND loai = 'LUYEN_TAP';

ALTER TABLE goi_dich_vu
    ADD COLUMN bai_nang_cao BOOLEAN NOT NULL DEFAULT FALSE;

UPDATE goi_dich_vu SET bai_nang_cao = TRUE WHERE ma IN ('PRO', 'PREMIUM');

ALTER TABLE chuong_trinh_uu_dai
    ADD COLUMN so_ngay_hoc_toi_thieu INT NOT NULL DEFAULT 0,
    ADD CONSTRAINT ck_ctud_so_ngay_hoc CHECK (so_ngay_hoc_toi_thieu BETWEEN 0 AND 60);

UPDATE chuong_trinh_uu_dai SET so_ngay_hoc_toi_thieu = 3 WHERE ma = 'DUNG_THU';

UPDATE chuong_trinh_uu_dai
SET phan_tram_giam = 50
WHERE ma = 'HSSV' AND goi_ma = 'PRO' AND phan_tram_giam = 100 AND so_ngay = 180;
