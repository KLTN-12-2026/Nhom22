ALTER TABLE ho_so_hoc_tap
    ADD COLUMN trinh_do_doi_at DATETIME(3) NULL,
    ADD COLUMN tu_choi_goi_y_at DATETIME(3) NULL;

ALTER TABLE phien_hoc_the
    ADD COLUMN truoc_da_biet_json TEXT NULL;
