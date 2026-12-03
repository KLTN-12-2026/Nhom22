ALTER TABLE phien_hoc
    DROP CHECK ck_phien_hoc_quy;

ALTER TABLE phien_hoc
    ADD CONSTRAINT ck_phien_hoc_quy CHECK (quy_thoi_gian IN (3, 5, 10, 20));
