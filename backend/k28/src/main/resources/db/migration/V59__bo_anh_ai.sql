DELETE FROM tac_vu_nen WHERE loai = 'AI_ANH_THE';

DELETE FROM yeu_cau_ai WHERE loai = 'ANH_THE' OR han_muc_loai = 'ANH';

DELETE FROM su_dung_dich_vu WHERE loai = 'ANH';

DELETE FROM han_muc_dich_vu WHERE loai = 'ANH';

ALTER TABLE han_muc_dich_vu DROP CHECK ck_han_muc_loai;

ALTER TABLE han_muc_dich_vu
    ADD CONSTRAINT ck_han_muc_loai
        CHECK (loai IN ('AI_TAO_THE', 'AI_GIAI_THICH', 'AI_SUA_CAU', 'TTS', 'PHAT_AM', 'LUYEN_TAP', 'HOI_THOAI'));

ALTER TABLE su_dung_dich_vu DROP CHECK ck_su_dung_dv_loai;

ALTER TABLE su_dung_dich_vu
    ADD CONSTRAINT ck_su_dung_dv_loai
        CHECK (loai IN ('AI_TAO_THE', 'AI_GIAI_THICH', 'AI_SUA_CAU', 'TTS', 'PHAT_AM', 'LUYEN_TAP', 'HOI_THOAI'));

ALTER TABLE yeu_cau_ai DROP CHECK ck_yeu_cau_ai_han_muc_loai;

ALTER TABLE yeu_cau_ai
    ADD CONSTRAINT ck_yeu_cau_ai_han_muc_loai
        CHECK (han_muc_loai IS NULL OR han_muc_loai IN ('AI_TAO_THE', 'AI_GIAI_THICH', 'AI_SUA_CAU', 'HOI_THOAI'));

ALTER TABLE yeu_cau_ai DROP CHECK ck_yeu_cau_ai_loai;

ALTER TABLE yeu_cau_ai
    ADD CONSTRAINT ck_yeu_cau_ai_loai
        CHECK (loai IN ('TAO_THE', 'NGU_CANH', 'SUA_CAU', 'GIAI_THICH_LOI', 'ON_TAP_CA_NHAN', 'HOI_THOAI', 'HOI_MUC'));
