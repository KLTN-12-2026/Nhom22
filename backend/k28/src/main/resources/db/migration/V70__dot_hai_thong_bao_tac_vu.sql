ALTER TABLE thong_bao
    DROP CHECK ck_thong_bao_loai;

ALTER TABLE thong_bao
    ADD CONSTRAINT ck_thong_bao_loai
        CHECK (loai IN ('NHAC_HOC', 'GOI_SAP_HET_HAN', 'GOI_DA_HET_HAN', 'YEU_CAU_CONG_KHAI', 'KET_QUA_CONG_KHAI',
                        'VINH_DANH_TUAN', 'KET_QUA_BAO_CAO', 'ANH_DAI_DIEN_BI_AN', 'PHAN_HOI_HO_TRO',
                        'KIEM_DUYET_NOI_DUNG', 'KET_QUA_HSSV'));

ALTER TABLE nhat_ky_quan_tri
    DROP CHECK ck_nkqt_hanh_dong,
    DROP CHECK ck_nkqt_loai_doi_tuong;

ALTER TABLE nhat_ky_quan_tri
    ADD CONSTRAINT ck_nkqt_hanh_dong
        CHECK (hanh_dong IN (
                             'KHOA_TAI_KHOAN', 'MO_KHOA_TAI_KHOAN', 'CAP_QUYEN_QUAN_TRI', 'THU_QUYEN_QUAN_TRI',
                             'TAO_BO_MAU', 'SUA_BO_MAU', 'XUAT_BAN_BO_MAU', 'CHUYEN_VE_NHAP', 'AN_BO_MAU',
                             'HIEN_BO_MAU', 'XOA_BO_MAU', 'TAO_THE_MAU', 'SUA_THE_MAU', 'XOA_THE_MAU',
                             'SUA_GOI_DICH_VU', 'SUA_HAN_GOI', 'CHAY_KIEM_TRA_HET_HAN', 'XOA_TAI_KHOAN',
                             'GIU_NOI_DUNG', 'AN_NOI_DUNG', 'KHOI_PHUC_NOI_DUNG', 'SUA_HAN_MUC',
                             'TAO_THONG_BAO', 'SUA_THONG_BAO', 'XOA_THONG_BAO',
                             'DUYET_CONG_KHAI', 'TU_CHOI_CONG_KHAI', 'THU_HOI_CONG_KHAI',
                             'TAO_HUY_HIEU', 'SUA_HUY_HIEU', 'TAO_THU_THACH', 'SUA_THU_THACH',
                             'TAO_KHUYEN_MAI', 'SUA_KHUYEN_MAI', 'SUA_UU_DAI', 'DUYET_HSSV', 'TU_CHOI_HSSV',
                             'AN_ANH_DAI_DIEN', 'HIEN_ANH_DAI_DIEN',
                             'CHAY_LAI_TAC_VU'
            )),
    ADD CONSTRAINT ck_nkqt_loai_doi_tuong
        CHECK (loai_doi_tuong IN ('NGUOI_DUNG', 'BO_THE', 'THE_TU_VUNG', 'GOI_DICH_VU', 'DANG_KY_GOI',
                                  'YEU_CAU_AI', 'HAN_MUC_DICH_VU', 'THONG_BAO_HE_THONG', 'HUY_HIEU', 'THU_THACH',
                                  'KHUYEN_MAI', 'CHUONG_TRINH_UU_DAI', 'XAC_MINH_HSSV', 'TAC_VU_NEN'));
