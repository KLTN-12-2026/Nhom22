ALTER TABLE yeu_cau_ai DROP CHECK ck_yeu_cau_ai_loai;

ALTER TABLE yeu_cau_ai
    ADD CONSTRAINT ck_yeu_cau_ai_loai
        CHECK (loai IN ('TAO_THE', 'NGU_CANH', 'SUA_CAU', 'ANH_THE', 'GIAI_THICH_LOI', 'ON_TAP_CA_NHAN', 'HOI_THOAI', 'HOI_MUC', 'TRUYEN'));

ALTER TABLE hoi_thoai_ai
    ADD COLUMN tinh_huong VARCHAR(30) NULL;

ALTER TABLE luot_hoi_thoai
    ADD COLUMN tu_dung_sai JSON NULL,
    ADD COLUMN nhiem_vu_dat JSON NULL;
