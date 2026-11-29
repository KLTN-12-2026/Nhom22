ALTER TABLE ho_so_hoc_tap
    DROP FOREIGN KEY fk_hsht_giao_dien;

ALTER TABLE ho_so_hoc_tap
    DROP COLUMN giao_dien_ma;

DROP TABLE lich_le_giao_dien;

DROP TABLE giao_dien;
