ALTER TABLE yeu_cau_ai DROP CHECK ck_yeu_cau_ai_loai;

ALTER TABLE yeu_cau_ai
    ADD CONSTRAINT ck_yeu_cau_ai_loai
        CHECK (loai IN ('TAO_THE', 'NGU_CANH', 'SUA_CAU', 'ANH_THE', 'GIAI_THICH_LOI', 'ON_TAP_CA_NHAN', 'HOI_THOAI', 'HOI_MUC'));
