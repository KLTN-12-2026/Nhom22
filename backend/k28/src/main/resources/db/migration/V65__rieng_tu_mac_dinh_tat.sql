ALTER TABLE cai_dat_rieng_tu
    ALTER COLUMN cong_khai_hoat_dong SET DEFAULT FALSE;

UPDATE cai_dat_rieng_tu
SET cong_khai_hoat_dong = FALSE
WHERE version = 0;
