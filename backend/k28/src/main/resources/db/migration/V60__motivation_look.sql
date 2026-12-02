ALTER TABLE huy_hieu
    ADD COLUMN bieu_tuong VARCHAR(20) NULL,
    ADD COLUMN mau_sac    VARCHAR(20) NULL,
    ADD CONSTRAINT ck_huy_hieu_bieu_tuong CHECK (bieu_tuong IS NULL OR bieu_tuong IN ('MAM_CAY', 'NGON_LUA', 'LICH', 'THE', 'BUT', 'NGOI_SAO', 'CUP', 'BUC', 'HUY_CHUONG', 'KHIEN', 'MUC_TIEU')),
    ADD CONSTRAINT ck_huy_hieu_mau_sac CHECK (mau_sac IS NULL OR mau_sac IN ('XANH_DUONG', 'XANH_LA', 'DO', 'VANG', 'CAM')),
    ADD CONSTRAINT ck_huy_hieu_kieu CHECK ((bieu_tuong IS NULL) = (mau_sac IS NULL)),
    ADD CONSTRAINT uk_huy_hieu_kieu UNIQUE (bieu_tuong, mau_sac);

ALTER TABLE thu_thach
    ADD COLUMN bieu_tuong VARCHAR(20) NULL,
    ADD COLUMN mau_sac    VARCHAR(20) NULL,
    ADD CONSTRAINT ck_thu_thach_bieu_tuong CHECK (bieu_tuong IS NULL OR bieu_tuong IN ('MAM_CAY', 'NGON_LUA', 'LICH', 'THE', 'BUT', 'NGOI_SAO', 'CUP', 'BUC', 'HUY_CHUONG', 'KHIEN', 'MUC_TIEU')),
    ADD CONSTRAINT ck_thu_thach_mau_sac CHECK (mau_sac IS NULL OR mau_sac IN ('XANH_DUONG', 'XANH_LA', 'DO', 'VANG', 'CAM')),
    ADD CONSTRAINT ck_thu_thach_kieu CHECK ((bieu_tuong IS NULL) = (mau_sac IS NULL)),
    ADD CONSTRAINT uk_thu_thach_kieu UNIQUE (bieu_tuong, mau_sac);

UPDATE huy_hieu SET bieu_tuong = 'MAM_CAY', mau_sac = 'XANH_LA' WHERE ma = 'BUOC_DAU';
UPDATE huy_hieu SET bieu_tuong = 'NGON_LUA', mau_sac = 'DO' WHERE ma = 'CHUOI_3';
UPDATE huy_hieu SET bieu_tuong = 'LICH', mau_sac = 'DO' WHERE ma = 'CHUOI_7';
UPDATE huy_hieu SET bieu_tuong = 'THE', mau_sac = 'XANH_DUONG' WHERE ma = 'ON_100';
UPDATE huy_hieu SET bieu_tuong = 'BUT', mau_sac = 'XANH_LA' WHERE ma = 'LUYEN_10';
UPDATE huy_hieu SET bieu_tuong = 'NGOI_SAO', mau_sac = 'VANG' WHERE ma = 'DIEM_500';
UPDATE huy_hieu SET bieu_tuong = 'HUY_CHUONG', mau_sac = 'XANH_DUONG' WHERE ma = 'TOP_10_TUAN';
UPDATE huy_hieu SET bieu_tuong = 'BUC', mau_sac = 'VANG' WHERE ma = 'TOP_3_TUAN';
UPDATE huy_hieu SET bieu_tuong = 'CUP', mau_sac = 'VANG' WHERE ma = 'QUAN_QUAN_TUAN';
UPDATE thu_thach SET bieu_tuong = 'MUC_TIEU', mau_sac = 'XANH_DUONG' WHERE ma = 'TUAN_40_LUOT';
