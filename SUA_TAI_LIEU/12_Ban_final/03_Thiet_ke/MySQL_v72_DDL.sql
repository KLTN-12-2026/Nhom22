
/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!50503 SET NAMES utf8mb4 */;
/*!40103 SET @OLD_TIME_ZONE=@@TIME_ZONE */;
/*!40103 SET TIME_ZONE='+00:00' */;
/*!40014 SET @OLD_UNIQUE_CHECKS=@@UNIQUE_CHECKS, UNIQUE_CHECKS=0 */;
/*!40014 SET @OLD_FOREIGN_KEY_CHECKS=@@FOREIGN_KEY_CHECKS, FOREIGN_KEY_CHECKS=0 */;
/*!40101 SET @OLD_SQL_MODE=@@SQL_MODE, SQL_MODE='NO_AUTO_VALUE_ON_ZERO' */;
/*!40111 SET @OLD_SQL_NOTES=@@SQL_NOTES, SQL_NOTES=0 */;
DROP TABLE IF EXISTS `am_thanh_tts`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `am_thanh_tts` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `khoa_cache` char(64) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
  `tep_tin_id` bigint NOT NULL,
  `nha_cung_cap` varchar(30) NOT NULL,
  `model` varchar(60) NOT NULL,
  `giong` varchar(30) NOT NULL,
  `ngon_ngu` varchar(10) NOT NULL,
  `phien_ban` varchar(30) NOT NULL,
  `do_dai_van_ban` int NOT NULL,
  `thoi_luong_ms` int NOT NULL,
  `mo_phong` tinyint(1) NOT NULL,
  `created_at` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updated_at` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_am_thanh_tts_khoa` (`khoa_cache`),
  UNIQUE KEY `uk_am_thanh_tts_tep` (`tep_tin_id`),
  CONSTRAINT `fk_am_thanh_tts_tep` FOREIGN KEY (`tep_tin_id`) REFERENCES `tep_tin` (`id`),
  CONSTRAINT `ck_am_thanh_tts_do_dai` CHECK ((`do_dai_van_ban` > 0))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;
DROP TABLE IF EXISTS `bai_luyen`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `bai_luyen` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `nguoi_dung_id` bigint NOT NULL,
  `loai_bai` varchar(30) NOT NULL,
  `bo_the_id` bigint DEFAULT NULL,
  `nguon` varchar(10) NOT NULL DEFAULT 'BO_THE',
  `so_cau_yeu_cau` int NOT NULL,
  `la_luyen_lai` tinyint(1) NOT NULL DEFAULT '0',
  `bai_goc_id` bigint DEFAULT NULL,
  `created_at` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updated_at` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  PRIMARY KEY (`id`),
  KEY `fk_bai_luyen_bo_the` (`bo_the_id`),
  KEY `fk_bai_luyen_bai_goc` (`bai_goc_id`),
  KEY `idx_bai_luyen_nguoi_ngay` (`nguoi_dung_id`,`created_at`),
  CONSTRAINT `fk_bai_luyen_bai_goc` FOREIGN KEY (`bai_goc_id`) REFERENCES `bai_luyen` (`id`),
  CONSTRAINT `fk_bai_luyen_bo_the` FOREIGN KEY (`bo_the_id`) REFERENCES `bo_the` (`id`),
  CONSTRAINT `fk_bai_luyen_nguoi` FOREIGN KEY (`nguoi_dung_id`) REFERENCES `nguoi_dung` (`id`),
  CONSTRAINT `ck_bai_luyen_loai` CHECK ((`loai_bai` in (_utf8mb4'CHON_NGHIA',_utf8mb4'CHON_TU',_utf8mb4'GHEP_TU',_utf8mb4'DIEN_CHO_TRONG',_utf8mb4'NHAP_TU_THEO_NGHIA',_utf8mb4'NGHE_VIET',_utf8mb4'PHAN_BIET_CAP',_utf8mb4'TONG_HOP'))),
  CONSTRAINT `ck_bai_luyen_nguon` CHECK ((`nguon` in (_utf8mb4'BO_THE',_utf8mb4'SO_TAY',_utf8mb4'VUA_HOC',_utf8mb4'HO_SO_LOI'))),
  CONSTRAINT `ck_bai_luyen_so_cau` CHECK ((`so_cau_yeu_cau` in (5,10,20)))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;
DROP TABLE IF EXISTS `ban_nhap_the_ai`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `ban_nhap_the_ai` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `yeu_cau_id` bigint NOT NULL,
  `thu_tu` int NOT NULL,
  `noi_dung_json` json NOT NULL,
  `trang_thai_duyet` varchar(20) NOT NULL DEFAULT 'CHO_DUYET',
  `the_da_luu_id` bigint DEFAULT NULL,
  `anh_id` bigint DEFAULT NULL,
  `created_at` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updated_at` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_ban_nhap_yeu_cau_thu_tu` (`yeu_cau_id`,`thu_tu`),
  KEY `fk_ban_nhap_the` (`the_da_luu_id`),
  KEY `fk_ban_nhap_anh` (`anh_id`),
  CONSTRAINT `fk_ban_nhap_anh` FOREIGN KEY (`anh_id`) REFERENCES `tep_tin` (`id`),
  CONSTRAINT `fk_ban_nhap_the` FOREIGN KEY (`the_da_luu_id`) REFERENCES `the_tu_vung` (`id`),
  CONSTRAINT `fk_ban_nhap_yeu_cau` FOREIGN KEY (`yeu_cau_id`) REFERENCES `yeu_cau_ai` (`id`),
  CONSTRAINT `ck_ban_nhap_duyet` CHECK ((`trang_thai_duyet` in (_utf8mb4'CHO_DUYET',_utf8mb4'DA_LUU',_utf8mb4'BO_QUA')))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;
DROP TABLE IF EXISTS `bao_cao_noi_dung`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `bao_cao_noi_dung` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `nguoi_bao_cao_id` bigint NOT NULL,
  `loai_doi_tuong` varchar(20) NOT NULL,
  `doi_tuong_id` bigint NOT NULL,
  `ly_do` varchar(30) NOT NULL,
  `mo_ta` varchar(500) DEFAULT NULL,
  `noi_dung_json` json NOT NULL,
  `trang_thai` varchar(20) NOT NULL,
  `nguoi_xu_ly_id` bigint DEFAULT NULL,
  `ly_do_xu_ly` varchar(500) DEFAULT NULL,
  `xu_ly_at` datetime(3) DEFAULT NULL,
  `khoa_cho_xu_ly` tinyint GENERATED ALWAYS AS ((case when (`trang_thai` = _utf8mb4'CHO_XU_LY') then 1 end)) STORED,
  `created_at` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updated_at` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `version` bigint NOT NULL DEFAULT '0',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_bao_cao_cho_xu_ly` (`nguoi_bao_cao_id`,`loai_doi_tuong`,`doi_tuong_id`,`khoa_cho_xu_ly`),
  KEY `fk_bao_cao_nguoi_xu_ly` (`nguoi_xu_ly_id`),
  KEY `ix_bao_cao_trang_thai` (`trang_thai`,`created_at`),
  KEY `ix_bao_cao_doi_tuong` (`loai_doi_tuong`,`doi_tuong_id`,`trang_thai`),
  CONSTRAINT `fk_bao_cao_nguoi_bao_cao` FOREIGN KEY (`nguoi_bao_cao_id`) REFERENCES `nguoi_dung` (`id`),
  CONSTRAINT `fk_bao_cao_nguoi_xu_ly` FOREIGN KEY (`nguoi_xu_ly_id`) REFERENCES `nguoi_dung` (`id`),
  CONSTRAINT `ck_bao_cao_loai` CHECK ((`loai_doi_tuong` in (_utf8mb4'BO_THE',_utf8mb4'THE_TU_VUNG',_utf8mb4'YEU_CAU_AI',_utf8mb4'NGUOI_DUNG'))),
  CONSTRAINT `ck_bao_cao_ly_do` CHECK ((`ly_do` in (_utf8mb4'SAI_NOI_DUNG',_utf8mb4'SAI_CHINH_TA',_utf8mb4'KHONG_PHU_HOP',_utf8mb4'SPAM',_utf8mb4'BAN_QUYEN',_utf8mb4'KHAC',_utf8mb4'ANH_DAI_DIEN_NHAY_CAM',_utf8mb4'TEN_KHONG_PHU_HOP',_utf8mb4'MAO_DANH',_utf8mb4'QUAY_ROI'))),
  CONSTRAINT `ck_bao_cao_mo_ta` CHECK ((((`ly_do` = _utf8mb4'KHAC') and (char_length(`mo_ta`) between 10 and 500)) or ((`ly_do` <> _utf8mb4'KHAC') and ((`mo_ta` is null) or (char_length(`mo_ta`) between 1 and 500))))),
  CONSTRAINT `ck_bao_cao_trang_thai` CHECK ((`trang_thai` in (_utf8mb4'CHO_XU_LY',_utf8mb4'DA_GIU',_utf8mb4'DA_AN',_utf8mb4'DA_KHOA'))),
  CONSTRAINT `ck_bao_cao_xu_ly` CHECK ((((`trang_thai` = _utf8mb4'CHO_XU_LY') and (`nguoi_xu_ly_id` is null) and (`xu_ly_at` is null) and (`ly_do_xu_ly` is null)) or ((`trang_thai` <> _utf8mb4'CHO_XU_LY') and (`nguoi_xu_ly_id` is not null) and (`xu_ly_at` is not null) and (char_length(`ly_do_xu_ly`) between 10 and 500))))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;
DROP TABLE IF EXISTS `bo_the`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `bo_the` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `chu_so_huu_id` bigint NOT NULL,
  `chu_de_id` bigint DEFAULT NULL,
  `ten` varchar(150) NOT NULL,
  `mo_ta` varchar(1000) DEFAULT NULL,
  `trinh_do` varchar(20) NOT NULL,
  `quyen_truy_cap` varchar(20) NOT NULL DEFAULT 'RIENG_TU',
  `trang_thai_kiem_duyet` varchar(20) NOT NULL DEFAULT 'BINH_THUONG',
  `bo_nguon_id` bigint DEFAULT NULL,
  `xoa_at` datetime(3) DEFAULT NULL,
  `created_at` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updated_at` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `version` bigint NOT NULL DEFAULT '0',
  `muc_tieu` varchar(20) DEFAULT NULL,
  `bo_mau` tinyint(1) NOT NULL DEFAULT '0',
  PRIMARY KEY (`id`),
  KEY `fk_bo_the_chu_de` (`chu_de_id`),
  KEY `fk_bo_the_bo_nguon` (`bo_nguon_id`),
  KEY `idx_bo_the_chu_so_huu` (`chu_so_huu_id`,`xoa_at`,`created_at`),
  KEY `idx_bo_the_cong_khai` (`quyen_truy_cap`,`trang_thai_kiem_duyet`,`chu_de_id`,`created_at`),
  CONSTRAINT `fk_bo_the_bo_nguon` FOREIGN KEY (`bo_nguon_id`) REFERENCES `bo_the` (`id`),
  CONSTRAINT `fk_bo_the_chu_de` FOREIGN KEY (`chu_de_id`) REFERENCES `chu_de` (`id`),
  CONSTRAINT `fk_bo_the_chu_so_huu` FOREIGN KEY (`chu_so_huu_id`) REFERENCES `nguoi_dung` (`id`),
  CONSTRAINT `ck_bo_the_bo_mau` CHECK ((`bo_mau` in (false,true))),
  CONSTRAINT `ck_bo_the_kiem_duyet` CHECK ((`trang_thai_kiem_duyet` in (_utf8mb4'BINH_THUONG',_utf8mb4'DA_AN'))),
  CONSTRAINT `ck_bo_the_muc_tieu` CHECK (((`muc_tieu` is null) or (`muc_tieu` in (_utf8mb4'GIAO_TIEP',_utf8mb4'TOEIC')))),
  CONSTRAINT `ck_bo_the_quyen_truy_cap` CHECK ((`quyen_truy_cap` in (_utf8mb4'RIENG_TU',_utf8mb4'CONG_KHAI'))),
  CONSTRAINT `ck_bo_the_ten` CHECK ((char_length(trim(`ten`)) > 0)),
  CONSTRAINT `ck_bo_the_trinh_do` CHECK ((`trinh_do` in (_utf8mb4'MOI_BAT_DAU',_utf8mb4'CO_BAN',_utf8mb4'TRUNG_CAP',_utf8mb4'NANG_CAO')))
) ENGINE=InnoDB AUTO_INCREMENT=31 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;
DROP TABLE IF EXISTS `bo_yeu_thich`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `bo_yeu_thich` (
  `nguoi_dung_id` bigint NOT NULL,
  `bo_the_id` bigint NOT NULL,
  `created_at` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  PRIMARY KEY (`nguoi_dung_id`,`bo_the_id`),
  KEY `idx_bo_yeu_thich_bo_ngay` (`bo_the_id`,`created_at`),
  CONSTRAINT `fk_bo_yeu_thich_bo_the` FOREIGN KEY (`bo_the_id`) REFERENCES `bo_the` (`id`),
  CONSTRAINT `fk_bo_yeu_thich_nguoi_dung` FOREIGN KEY (`nguoi_dung_id`) REFERENCES `nguoi_dung` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;
DROP TABLE IF EXISTS `cai_dat_rieng_tu`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `cai_dat_rieng_tu` (
  `nguoi_dung_id` bigint NOT NULL,
  `cong_khai_hoat_dong` tinyint(1) NOT NULL DEFAULT '0',
  `tham_gia_xep_hang` tinyint(1) NOT NULL DEFAULT '1',
  `created_at` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updated_at` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `version` bigint NOT NULL DEFAULT '0',
  PRIMARY KEY (`nguoi_dung_id`),
  CONSTRAINT `fk_cdrt_nguoi_dung` FOREIGN KEY (`nguoi_dung_id`) REFERENCES `nguoi_dung` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;
DROP TABLE IF EXISTS `cai_dat_thong_bao`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `cai_dat_thong_bao` (
  `nguoi_dung_id` bigint NOT NULL,
  `nhan_trong_ung_dung` tinyint(1) NOT NULL DEFAULT '1',
  `nhan_email` tinyint(1) NOT NULL DEFAULT '1',
  `nhac_hoc` tinyint(1) NOT NULL DEFAULT '0',
  `gio_nhac` time DEFAULT NULL,
  `created_at` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updated_at` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `version` bigint NOT NULL DEFAULT '0',
  `moc_nhac` varchar(40) NOT NULL DEFAULT '-60,-30,-10,0,10,60',
  PRIMARY KEY (`nguoi_dung_id`),
  CONSTRAINT `fk_cdtb_nguoi_dung` FOREIGN KEY (`nguoi_dung_id`) REFERENCES `nguoi_dung` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;
DROP TABLE IF EXISTS `cap_tu_de_nham`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `cap_tu_de_nham` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `nguoi_dung_id` bigint NOT NULL,
  `the_1_id` bigint NOT NULL,
  `the_2_id` bigint NOT NULL,
  `so_lan_nham` int NOT NULL DEFAULT '0',
  `lan_cuoi_at` datetime(3) DEFAULT NULL,
  `created_at` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updated_at` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_cap_tu_de_nham_nguoi_cap` (`nguoi_dung_id`,`the_1_id`,`the_2_id`),
  KEY `fk_cap_tu_de_nham_the_1` (`the_1_id`),
  KEY `fk_cap_tu_de_nham_the_2` (`the_2_id`),
  CONSTRAINT `fk_cap_tu_de_nham_nguoi` FOREIGN KEY (`nguoi_dung_id`) REFERENCES `nguoi_dung` (`id`),
  CONSTRAINT `fk_cap_tu_de_nham_the_1` FOREIGN KEY (`the_1_id`) REFERENCES `the_tu_vung` (`id`),
  CONSTRAINT `fk_cap_tu_de_nham_the_2` FOREIGN KEY (`the_2_id`) REFERENCES `the_tu_vung` (`id`),
  CONSTRAINT `ck_cap_tu_de_nham_so_lan` CHECK ((`so_lan_nham` >= 0)),
  CONSTRAINT `ck_cap_tu_de_nham_thu_tu` CHECK ((`the_1_id` < `the_2_id`))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;
DROP TABLE IF EXISTS `cau_hoi_bai_luyen`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `cau_hoi_bai_luyen` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `bai_id` bigint NOT NULL,
  `thu_tu` int NOT NULL,
  `loai_cau` varchar(30) NOT NULL,
  `the_id` bigint DEFAULT NULL,
  `de_bai_json` json NOT NULL,
  `phuong_an_json` json DEFAULT NULL,
  `dap_an_json` json NOT NULL,
  `giai_thich_json` json NOT NULL,
  `created_at` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updated_at` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `tra_loi_kiem_tra_json` json DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_cau_hoi_bai_luyen_thu_tu` (`bai_id`,`thu_tu`),
  KEY `fk_cau_hoi_bai_luyen_the` (`the_id`),
  CONSTRAINT `fk_cau_hoi_bai_luyen_bai` FOREIGN KEY (`bai_id`) REFERENCES `bai_luyen` (`id`),
  CONSTRAINT `fk_cau_hoi_bai_luyen_the` FOREIGN KEY (`the_id`) REFERENCES `the_tu_vung` (`id`),
  CONSTRAINT `ck_cau_hoi_bai_luyen_loai` CHECK ((`loai_cau` in (_utf8mb4'CHON_NGHIA',_utf8mb4'CHON_TU',_utf8mb4'GHEP_TU',_utf8mb4'DIEN_CHO_TRONG',_utf8mb4'NHAP_TU_THEO_NGHIA',_utf8mb4'NGHE_VIET',_utf8mb4'PHAN_BIET_CAP'))),
  CONSTRAINT `ck_cau_hoi_bai_luyen_thu_tu` CHECK ((`thu_tu` >= 1))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;
DROP TABLE IF EXISTS `chu_de`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `chu_de` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `ten` varchar(100) NOT NULL,
  `mo_ta` varchar(500) DEFAULT NULL,
  `created_at` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updated_at` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `version` bigint NOT NULL DEFAULT '0',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_chu_de_ten` (`ten`),
  CONSTRAINT `ck_chu_de_ten` CHECK ((char_length(trim(`ten`)) > 0))
) ENGINE=InnoDB AUTO_INCREMENT=31 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;
DROP TABLE IF EXISTS `chu_de_yeu_thich`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `chu_de_yeu_thich` (
  `nguoi_dung_id` bigint NOT NULL,
  `chu_de_id` bigint NOT NULL,
  `created_at` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  PRIMARY KEY (`nguoi_dung_id`,`chu_de_id`),
  KEY `fk_chu_de_yeu_thich_chu_de` (`chu_de_id`),
  CONSTRAINT `fk_chu_de_yeu_thich_chu_de` FOREIGN KEY (`chu_de_id`) REFERENCES `chu_de` (`id`),
  CONSTRAINT `fk_chu_de_yeu_thich_nguoi_dung` FOREIGN KEY (`nguoi_dung_id`) REFERENCES `nguoi_dung` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;
DROP TABLE IF EXISTS `chuong_trinh_uu_dai`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `chuong_trinh_uu_dai` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `ma` varchar(20) NOT NULL,
  `goi_ma` varchar(20) NOT NULL,
  `phan_tram_giam` int NOT NULL,
  `so_ngay` int NOT NULL,
  `so_suat_toi_da` int DEFAULT NULL,
  `ten_mien` varchar(1000) DEFAULT NULL,
  `hoat_dong` tinyint(1) NOT NULL DEFAULT '1',
  `created_at` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updated_at` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `version` bigint NOT NULL DEFAULT '0',
  `so_ngay_hoc_toi_thieu` int NOT NULL DEFAULT '0',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_chuong_trinh_uu_dai_ma` (`ma`),
  KEY `fk_chuong_trinh_uu_dai_goi` (`goi_ma`),
  CONSTRAINT `fk_chuong_trinh_uu_dai_goi` FOREIGN KEY (`goi_ma`) REFERENCES `goi_dich_vu` (`ma`),
  CONSTRAINT `ck_ctud_ma` CHECK ((`ma` in (_utf8mb4'DUNG_THU',_utf8mb4'HSSV'))),
  CONSTRAINT `ck_ctud_phan_tram` CHECK ((`phan_tram_giam` between 1 and 100)),
  CONSTRAINT `ck_ctud_so_ngay` CHECK ((`so_ngay` between 1 and 730)),
  CONSTRAINT `ck_ctud_so_ngay_hoc` CHECK ((`so_ngay_hoc_toi_thieu` between 0 and 60)),
  CONSTRAINT `ck_ctud_so_suat` CHECK (((`so_suat_toi_da` is null) or (`so_suat_toi_da` > 0)))
) ENGINE=InnoDB AUTO_INCREMENT=3 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;
DROP TABLE IF EXISTS `dang_ky_day`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `dang_ky_day` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `nguoi_dung_id` bigint NOT NULL,
  `endpoint` varchar(1000) NOT NULL,
  `endpoint_hash` char(64) NOT NULL,
  `created_at` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updated_at` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_dang_ky_day_endpoint` (`endpoint_hash`),
  KEY `idx_dang_ky_day_nguoi_dung` (`nguoi_dung_id`),
  CONSTRAINT `fk_dang_ky_day_nguoi_dung` FOREIGN KEY (`nguoi_dung_id`) REFERENCES `nguoi_dung` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;
DROP TABLE IF EXISTS `dang_ky_goi`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `dang_ky_goi` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `nguoi_dung_id` bigint NOT NULL,
  `goi_ma` varchar(20) NOT NULL,
  `bat_dau_at` datetime(3) NOT NULL,
  `het_han_at` datetime(3) NOT NULL,
  `trang_thai` varchar(20) NOT NULL,
  `nguoi_dung_hieu_luc` bigint GENERATED ALWAYS AS ((case when (`trang_thai` = _utf8mb4'HIEU_LUC') then `nguoi_dung_id` end)) STORED,
  `created_at` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updated_at` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `version` bigint NOT NULL DEFAULT '0',
  `huy_at` datetime(3) DEFAULT NULL,
  `nguon` varchar(20) NOT NULL DEFAULT 'MUA',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_dang_ky_goi_hieu_luc` (`nguoi_dung_hieu_luc`),
  KEY `fk_dang_ky_goi_goi` (`goi_ma`),
  KEY `ix_dang_ky_goi_trang_thai_het_han` (`trang_thai`,`het_han_at`),
  KEY `ix_dang_ky_goi_nguoi_het_han` (`nguoi_dung_id`,`het_han_at`),
  CONSTRAINT `fk_dang_ky_goi_goi` FOREIGN KEY (`goi_ma`) REFERENCES `goi_dich_vu` (`ma`),
  CONSTRAINT `fk_dang_ky_goi_nguoi` FOREIGN KEY (`nguoi_dung_id`) REFERENCES `nguoi_dung` (`id`),
  CONSTRAINT `ck_dang_ky_goi_huy` CHECK ((((`trang_thai` = _utf8mb4'DA_HUY') and (`huy_at` is not null)) or ((`trang_thai` <> _utf8mb4'DA_HUY') and (`huy_at` is null)))),
  CONSTRAINT `ck_dang_ky_goi_nguon` CHECK ((`nguon` in (_utf8mb4'MUA',_utf8mb4'DUNG_THU',_utf8mb4'HSSV'))),
  CONSTRAINT `ck_dang_ky_goi_thoi_gian` CHECK ((`het_han_at` > `bat_dau_at`)),
  CONSTRAINT `ck_dang_ky_goi_trang_thai` CHECK ((`trang_thai` in (_utf8mb4'HIEU_LUC',_utf8mb4'HET_HAN',_utf8mb4'DA_HUY')))
) ENGINE=InnoDB AUTO_INCREMENT=4 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;
DROP TABLE IF EXISTS `danh_tinh_oauth`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `danh_tinh_oauth` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `nguoi_dung_id` bigint NOT NULL,
  `nha_cung_cap` varchar(20) NOT NULL,
  `subject` varchar(255) NOT NULL,
  `email` varchar(255) DEFAULT NULL,
  `created_at` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_danh_tinh_oauth` (`nha_cung_cap`,`subject`),
  KEY `fk_dto_nguoi_dung` (`nguoi_dung_id`),
  CONSTRAINT `fk_dto_nguoi_dung` FOREIGN KEY (`nguoi_dung_id`) REFERENCES `nguoi_dung` (`id`),
  CONSTRAINT `ck_dto_nha_cung_cap` CHECK ((`nha_cung_cap` = _utf8mb4'GOOGLE'))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;
DROP TABLE IF EXISTS `diem_am_vi`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `diem_am_vi` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `nguoi_dung_id` bigint NOT NULL,
  `ket_qua_id` bigint NOT NULL,
  `the_id` bigint NOT NULL,
  `tu` varchar(100) NOT NULL,
  `am_vi` varchar(10) NOT NULL,
  `do_chinh_xac` double NOT NULL,
  `created_at` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updated_at` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  PRIMARY KEY (`id`),
  KEY `fk_diem_am_vi_ket_qua` (`ket_qua_id`),
  KEY `ix_diem_am_vi_nguoi_am` (`nguoi_dung_id`,`am_vi`,`created_at`),
  CONSTRAINT `fk_diem_am_vi_ket_qua` FOREIGN KEY (`ket_qua_id`) REFERENCES `ket_qua_phat_am` (`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_diem_am_vi_nguoi` FOREIGN KEY (`nguoi_dung_id`) REFERENCES `nguoi_dung` (`id`),
  CONSTRAINT `ck_diem_am_vi_diem` CHECK ((`do_chinh_xac` between 0 and 100))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;
DROP TABLE IF EXISTS `flyway_schema_history`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `flyway_schema_history` (
  `installed_rank` int NOT NULL,
  `version` varchar(50) DEFAULT NULL,
  `description` varchar(200) NOT NULL,
  `type` varchar(20) NOT NULL,
  `script` varchar(1000) NOT NULL,
  `checksum` int DEFAULT NULL,
  `installed_by` varchar(100) NOT NULL,
  `installed_on` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `execution_time` int NOT NULL,
  `success` tinyint(1) NOT NULL,
  PRIMARY KEY (`installed_rank`),
  KEY `flyway_schema_history_s_idx` (`success`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;
DROP TABLE IF EXISTS `giao_dich_thanh_toan`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `giao_dich_thanh_toan` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `ma_don` varchar(30) NOT NULL,
  `nguoi_dung_id` bigint NOT NULL,
  `goi_ma` varchar(20) NOT NULL,
  `chu_ky` varchar(10) NOT NULL,
  `so_tien` bigint NOT NULL,
  `cong` varchar(20) NOT NULL,
  `trang_thai` varchar(20) NOT NULL,
  `ma_giao_dich_cong` varchar(50) DEFAULT NULL,
  `ma_phan_hoi` varchar(10) DEFAULT NULL,
  `du_lieu_cong_json` json DEFAULT NULL,
  `tao_at` datetime(3) NOT NULL,
  `hoan_tat_at` datetime(3) DEFAULT NULL,
  `created_at` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updated_at` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `version` bigint NOT NULL DEFAULT '0',
  `gia_goc` bigint NOT NULL DEFAULT (`so_tien`),
  `giam_gia` bigint NOT NULL DEFAULT '0',
  `khau_tru` bigint NOT NULL DEFAULT '0',
  `khuyen_mai_id` bigint DEFAULT NULL,
  `ma_khuyen_mai` varchar(30) DEFAULT NULL,
  `uu_dai_hssv` tinyint(1) NOT NULL DEFAULT '0',
  `nang_cap` tinyint(1) NOT NULL DEFAULT '0',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_giao_dich_ma_don` (`ma_don`),
  KEY `fk_giao_dich_goi` (`goi_ma`),
  KEY `ix_giao_dich_nguoi_tao` (`nguoi_dung_id`,`tao_at`),
  KEY `ix_giao_dich_trang_thai_tao` (`trang_thai`,`tao_at`),
  KEY `ix_giao_dich_trang_thai_hoan_tat` (`trang_thai`,`hoan_tat_at`),
  KEY `ix_giao_dich_tao_at` (`tao_at`),
  KEY `ix_giao_dich_khuyen_mai` (`khuyen_mai_id`,`trang_thai`,`nguoi_dung_id`),
  CONSTRAINT `fk_giao_dich_goi` FOREIGN KEY (`goi_ma`) REFERENCES `goi_dich_vu` (`ma`),
  CONSTRAINT `fk_giao_dich_khuyen_mai` FOREIGN KEY (`khuyen_mai_id`) REFERENCES `khuyen_mai` (`id`),
  CONSTRAINT `fk_giao_dich_nguoi` FOREIGN KEY (`nguoi_dung_id`) REFERENCES `nguoi_dung` (`id`),
  CONSTRAINT `ck_giao_dich_chu_ky` CHECK ((`chu_ky` in (_utf8mb4'THANG',_utf8mb4'NAM'))),
  CONSTRAINT `ck_giao_dich_cong` CHECK ((`cong` in (_utf8mb4'VNPAY',_utf8mb4'MO_PHONG'))),
  CONSTRAINT `ck_giao_dich_giam` CHECK (((`giam_gia` >= 0) and (`khau_tru` >= 0) and (`so_tien` <= `gia_goc`))),
  CONSTRAINT `ck_giao_dich_so_tien` CHECK ((`so_tien` > 0)),
  CONSTRAINT `ck_giao_dich_trang_thai` CHECK ((`trang_thai` in (_utf8mb4'CHO_THANH_TOAN',_utf8mb4'THANH_CONG',_utf8mb4'THAT_BAI',_utf8mb4'HET_HAN')))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;
DROP TABLE IF EXISTS `goi_dich_vu`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `goi_dich_vu` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `ma` varchar(20) NOT NULL,
  `ten` varchar(50) NOT NULL,
  `gia_thang` bigint NOT NULL,
  `gia_nam` bigint NOT NULL,
  `gioi_han_the` int DEFAULT NULL,
  `phat_am` tinyint(1) NOT NULL,
  `hoat_dong` tinyint(1) NOT NULL DEFAULT '1',
  `created_at` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updated_at` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `version` bigint NOT NULL DEFAULT '0',
  `thong_ke_nang_cao` tinyint(1) NOT NULL DEFAULT '0',
  `bai_nang_cao` tinyint(1) NOT NULL DEFAULT '0',
  `ca_nhan_hoa` tinyint(1) NOT NULL DEFAULT '0',
  `phat_am_chuyen_sau` tinyint(1) NOT NULL DEFAULT '0',
  `hoi_thoai_ai` tinyint(1) NOT NULL DEFAULT '0',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_goi_dich_vu_ma` (`ma`),
  CONSTRAINT `ck_goi_dich_vu_gia` CHECK ((((`ma` = _utf8mb4'FREE') and (`gia_thang` = 0) and (`gia_nam` = 0)) or ((`ma` <> _utf8mb4'FREE') and (`gia_thang` > 0) and (`gia_nam` > 0)))),
  CONSTRAINT `ck_goi_dich_vu_gioi_han` CHECK (((`gioi_han_the` is null) or (`gioi_han_the` > 0)))
) ENGINE=InnoDB AUTO_INCREMENT=4 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;
DROP TABLE IF EXISTS `han_muc_dich_vu`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `han_muc_dich_vu` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `goi_ma` varchar(20) NOT NULL,
  `loai` varchar(20) NOT NULL,
  `so_luot_ngay` int NOT NULL,
  `created_at` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updated_at` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `version` bigint NOT NULL DEFAULT '0',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_han_muc_goi_loai` (`goi_ma`,`loai`),
  CONSTRAINT `ck_han_muc_loai` CHECK ((`loai` in (_utf8mb4'AI_TAO_THE',_utf8mb4'AI_GIAI_THICH',_utf8mb4'AI_SUA_CAU',_utf8mb4'TTS',_utf8mb4'PHAT_AM',_utf8mb4'LUYEN_TAP',_utf8mb4'HOI_THOAI'))),
  CONSTRAINT `ck_han_muc_so_luot` CHECK ((`so_luot_ngay` >= 0))
) ENGINE=InnoDB AUTO_INCREMENT=34 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;
DROP TABLE IF EXISTS `ho_so_hoc_tap`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `ho_so_hoc_tap` (
  `nguoi_dung_id` bigint NOT NULL,
  `trinh_do` varchar(20) DEFAULT NULL,
  `muc_tieu` varchar(20) DEFAULT NULL,
  `phut_moi_ngay` int NOT NULL DEFAULT '10',
  `tu_moi_moi_ngay` int NOT NULL DEFAULT '10',
  `da_hoan_tat_khoi_dau` tinyint(1) NOT NULL DEFAULT '0',
  `created_at` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updated_at` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `version` bigint NOT NULL DEFAULT '0',
  `buoc_huong_dan` varchar(30) NOT NULL DEFAULT 'CHUA_BAT_DAU',
  `bo_khoi_dong_id` bigint DEFAULT NULL,
  `bo_sao_chep_id` bigint DEFAULT NULL,
  `trinh_do_doi_at` datetime(3) DEFAULT NULL,
  `tu_choi_de_xuat_at` datetime(3) DEFAULT NULL,
  PRIMARY KEY (`nguoi_dung_id`),
  CONSTRAINT `fk_hsht_nguoi_dung` FOREIGN KEY (`nguoi_dung_id`) REFERENCES `nguoi_dung` (`id`),
  CONSTRAINT `ck_hsht_buoc_huong_dan` CHECK ((`buoc_huong_dan` in (_utf8mb4'CHUA_BAT_DAU',_utf8mb4'HOC_BO_KHOI_DONG',_utf8mb4'XEM_TONG_KET',_utf8mb4'SAO_CHEP_THU_VIEN',_utf8mb4'MO_BO_SAO_CHEP',_utf8mb4'THEM_TU',_utf8mb4'HOAN_TAT',_utf8mb4'BO_QUA'))),
  CONSTRAINT `ck_hsht_muc_tieu` CHECK ((`muc_tieu` in (_utf8mb4'GIAO_TIEP',_utf8mb4'TOEIC'))),
  CONSTRAINT `ck_hsht_phut` CHECK ((`phut_moi_ngay` between 1 and 240)),
  CONSTRAINT `ck_hsht_trinh_do` CHECK ((`trinh_do` in (_utf8mb4'MOI_BAT_DAU',_utf8mb4'CO_BAN',_utf8mb4'TRUNG_CAP',_utf8mb4'NANG_CAO'))),
  CONSTRAINT `ck_hsht_tu_moi` CHECK ((`tu_moi_moi_ngay` between 0 and 100))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;
DROP TABLE IF EXISTS `hoi_thoai_ai`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `hoi_thoai_ai` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `nguoi_dung_id` bigint NOT NULL,
  `chu_de` varchar(100) NOT NULL,
  `tu_muc_tieu` json NOT NULL,
  `so_luot` int NOT NULL DEFAULT '0',
  `yeu_cau_cho_id` bigint DEFAULT NULL,
  `created_at` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updated_at` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `version` bigint NOT NULL DEFAULT '0',
  `tinh_huong` varchar(30) DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `fk_hoi_thoai_ai_yeu_cau_cho` (`yeu_cau_cho_id`),
  KEY `ix_hoi_thoai_ai_nguoi` (`nguoi_dung_id`,`created_at`),
  CONSTRAINT `fk_hoi_thoai_ai_nguoi` FOREIGN KEY (`nguoi_dung_id`) REFERENCES `nguoi_dung` (`id`),
  CONSTRAINT `fk_hoi_thoai_ai_yeu_cau_cho` FOREIGN KEY (`yeu_cau_cho_id`) REFERENCES `yeu_cau_ai` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;
DROP TABLE IF EXISTS `huy_hieu`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `huy_hieu` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `ma` varchar(30) NOT NULL,
  `ten` varchar(100) NOT NULL,
  `mo_ta` varchar(255) NOT NULL,
  `loai_dieu_kien` varchar(20) NOT NULL,
  `nguong` int NOT NULL,
  `thu_tu` int NOT NULL,
  `hoat_dong` tinyint(1) NOT NULL DEFAULT '1',
  `created_at` datetime(3) NOT NULL,
  `updated_at` datetime(3) NOT NULL,
  `version` bigint NOT NULL DEFAULT '0',
  `bieu_tuong` varchar(20) DEFAULT NULL,
  `mau_sac` varchar(20) DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_huy_hieu_ma` (`ma`),
  UNIQUE KEY `uk_huy_hieu_kieu` (`bieu_tuong`,`mau_sac`),
  CONSTRAINT `ck_huy_hieu_bieu_tuong` CHECK (((`bieu_tuong` is null) or (`bieu_tuong` in (_utf8mb4'MAM_CAY',_utf8mb4'NGON_LUA',_utf8mb4'LICH',_utf8mb4'THE',_utf8mb4'BUT',_utf8mb4'NGOI_SAO',_utf8mb4'CUP',_utf8mb4'BUC',_utf8mb4'HUY_CHUONG',_utf8mb4'KHIEN',_utf8mb4'MUC_TIEU')))),
  CONSTRAINT `ck_huy_hieu_kieu` CHECK (((`bieu_tuong` is null) = (`mau_sac` is null))),
  CONSTRAINT `ck_huy_hieu_loai` CHECK ((`loai_dieu_kien` in (_utf8mb4'TONG_LUOT_ON',_utf8mb4'CHUOI_NGAY',_utf8mb4'TONG_BAI_LUYEN',_utf8mb4'TONG_DIEM',_utf8mb4'XEP_HANG_TUAN'))),
  CONSTRAINT `ck_huy_hieu_mau_sac` CHECK (((`mau_sac` is null) or (`mau_sac` in (_utf8mb4'XANH_DUONG',_utf8mb4'XANH_LA',_utf8mb4'DO',_utf8mb4'VANG',_utf8mb4'CAM')))),
  CONSTRAINT `ck_huy_hieu_nguong` CHECK ((`nguong` > 0))
) ENGINE=InnoDB AUTO_INCREMENT=10 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;
DROP TABLE IF EXISTS `keo_lich_on`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `keo_lich_on` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `nguoi_dung_id` bigint NOT NULL,
  `tien_do_id` bigint NOT NULL,
  `han_cu` datetime(3) NOT NULL,
  `han_moi` datetime(3) NOT NULL,
  `khoang_cu` int NOT NULL,
  `created_at` datetime(3) NOT NULL,
  PRIMARY KEY (`id`),
  KEY `fk_keo_lich_on_tien_do` (`tien_do_id`),
  KEY `idx_keo_lich_on_nguoi_dung` (`nguoi_dung_id`),
  CONSTRAINT `fk_keo_lich_on_nguoi_dung` FOREIGN KEY (`nguoi_dung_id`) REFERENCES `nguoi_dung` (`id`),
  CONSTRAINT `fk_keo_lich_on_tien_do` FOREIGN KEY (`tien_do_id`) REFERENCES `tien_do_the` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;
DROP TABLE IF EXISTS `ket_qua_phat_am`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `ket_qua_phat_am` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `nguoi_dung_id` bigint NOT NULL,
  `the_id` bigint NOT NULL,
  `tep_ghi_am_id` bigint DEFAULT NULL,
  `van_ban_mau` varchar(100) NOT NULL,
  `ngon_ngu` varchar(10) NOT NULL,
  `nha_cung_cap` varchar(30) NOT NULL,
  `mo_phong` tinyint(1) NOT NULL,
  `trang_thai` varchar(20) NOT NULL,
  `chi_so_json` json NOT NULL,
  `thoi_luong_ghi_ms` int NOT NULL,
  `thoi_gian_xu_ly_ms` int NOT NULL,
  `created_at` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updated_at` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_ket_qua_phat_am_tep` (`tep_ghi_am_id`),
  KEY `fk_ket_qua_phat_am_the` (`the_id`),
  KEY `idx_ket_qua_phat_am_nguoi_the` (`nguoi_dung_id`,`the_id`,`id`),
  KEY `idx_ket_qua_phat_am_nguoi` (`nguoi_dung_id`,`id`),
  CONSTRAINT `fk_ket_qua_phat_am_nguoi` FOREIGN KEY (`nguoi_dung_id`) REFERENCES `nguoi_dung` (`id`),
  CONSTRAINT `fk_ket_qua_phat_am_tep` FOREIGN KEY (`tep_ghi_am_id`) REFERENCES `tep_tin` (`id`),
  CONSTRAINT `fk_ket_qua_phat_am_the` FOREIGN KEY (`the_id`) REFERENCES `the_tu_vung` (`id`),
  CONSTRAINT `ck_ket_qua_phat_am_chi_so` CHECK ((json_type(`chi_so_json`) = _utf8mb4'OBJECT')),
  CONSTRAINT `ck_ket_qua_phat_am_thoi_luong` CHECK ((`thoi_luong_ghi_ms` > 0)),
  CONSTRAINT `ck_ket_qua_phat_am_trang_thai` CHECK ((`trang_thai` in (_utf8mb4'DAY_DU',_utf8mb4'THIEU_CHI_SO',_utf8mb4'KHONG_NHAN_DIEN')))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;
DROP TABLE IF EXISTS `khoi_phuc_chuoi`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `khoi_phuc_chuoi` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `nguoi_dung_id` bigint NOT NULL,
  `ngay` date NOT NULL,
  `thang` date NOT NULL,
  `created_at` datetime(3) NOT NULL,
  `updated_at` datetime(3) NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_kpc_ngay` (`nguoi_dung_id`,`ngay`),
  KEY `idx_kpc_thang` (`nguoi_dung_id`,`thang`),
  CONSTRAINT `fk_kpc_nguoi_dung` FOREIGN KEY (`nguoi_dung_id`) REFERENCES `nguoi_dung` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;
DROP TABLE IF EXISTS `khuyen_mai`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `khuyen_mai` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `ma` varchar(30) DEFAULT NULL,
  `ten` varchar(100) NOT NULL,
  `loai_giam` varchar(20) NOT NULL,
  `gia_tri` bigint NOT NULL,
  `goi_ma` varchar(20) DEFAULT NULL,
  `chu_ky` varchar(10) DEFAULT NULL,
  `bat_dau_at` datetime(3) NOT NULL,
  `ket_thuc_at` datetime(3) NOT NULL,
  `tong_luot` int DEFAULT NULL,
  `luot_moi_nguoi` int NOT NULL DEFAULT '1',
  `chi_lan_dau` tinyint(1) NOT NULL DEFAULT '0',
  `hoat_dong` tinyint(1) NOT NULL DEFAULT '1',
  `created_at` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updated_at` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `version` bigint NOT NULL DEFAULT '0',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_khuyen_mai_ma` (`ma`),
  KEY `fk_khuyen_mai_goi` (`goi_ma`),
  KEY `ix_khuyen_mai_hieu_luc` (`hoat_dong`,`bat_dau_at`,`ket_thuc_at`),
  CONSTRAINT `fk_khuyen_mai_goi` FOREIGN KEY (`goi_ma`) REFERENCES `goi_dich_vu` (`ma`),
  CONSTRAINT `ck_khuyen_mai_chu_ky` CHECK (((`chu_ky` is null) or (`chu_ky` in (_utf8mb4'THANG',_utf8mb4'NAM')))),
  CONSTRAINT `ck_khuyen_mai_gia_tri` CHECK (((`gia_tri` > 0) and ((`loai_giam` <> _utf8mb4'PHAN_TRAM') or (`gia_tri` <= 100)))),
  CONSTRAINT `ck_khuyen_mai_loai` CHECK ((`loai_giam` in (_utf8mb4'PHAN_TRAM',_utf8mb4'SO_TIEN'))),
  CONSTRAINT `ck_khuyen_mai_luot` CHECK ((((`tong_luot` is null) or (`tong_luot` > 0)) and (`luot_moi_nguoi` > 0))),
  CONSTRAINT `ck_khuyen_mai_thoi_gian` CHECK ((`ket_thuc_at` > `bat_dau_at`))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;
DROP TABLE IF EXISTS `lan_lam_bai`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `lan_lam_bai` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `nguoi_dung_id` bigint NOT NULL,
  `bai_id` bigint NOT NULL,
  `submit_key` varchar(128) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
  `so_cau_dung` int NOT NULL,
  `tong_so_cau` int NOT NULL,
  `diem` int NOT NULL,
  `thoi_gian` int NOT NULL,
  `nop_at` datetime(3) NOT NULL,
  `created_at` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updated_at` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_lan_lam_bai_nguoi_submit` (`nguoi_dung_id`,`submit_key`),
  UNIQUE KEY `uk_lan_lam_bai_bai` (`bai_id`),
  KEY `idx_lan_lam_bai_nguoi_nop` (`nguoi_dung_id`,`nop_at`),
  CONSTRAINT `fk_lan_lam_bai_bai` FOREIGN KEY (`bai_id`) REFERENCES `bai_luyen` (`id`),
  CONSTRAINT `fk_lan_lam_bai_nguoi` FOREIGN KEY (`nguoi_dung_id`) REFERENCES `nguoi_dung` (`id`),
  CONSTRAINT `ck_lan_lam_bai_diem` CHECK ((`diem` between 0 and 100)),
  CONSTRAINT `ck_lan_lam_bai_so_cau` CHECK (((`so_cau_dung` >= 0) and (`tong_so_cau` >= `so_cau_dung`))),
  CONSTRAINT `ck_lan_lam_bai_submit_key` CHECK ((char_length(trim(`submit_key`)) between 1 and 128)),
  CONSTRAINT `ck_lan_lam_bai_thoi_gian` CHECK ((`thoi_gian` >= 0))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;
DROP TABLE IF EXISTS `lich_su_on`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `lich_su_on` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `nguoi_dung_id` bigint NOT NULL,
  `client_event_id` varchar(128) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
  `phien_id` bigint NOT NULL,
  `tien_do_id` bigint NOT NULL,
  `danh_gia` varchar(10) NOT NULL,
  `thoi_gian` int NOT NULL,
  `truoc_json` json NOT NULL,
  `sau_json` json NOT NULL,
  `phien_ban_thuat_toan` varchar(50) NOT NULL,
  `created_at` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updated_at` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `cau_tra_loi` varchar(255) DEFAULT NULL,
  `tu_nhan_dung` tinyint(1) NOT NULL DEFAULT '0',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_lich_su_on_nguoi_event` (`nguoi_dung_id`,`client_event_id`),
  KEY `fk_lich_su_on_tien_do` (`tien_do_id`),
  KEY `idx_lich_su_on_nguoi_ngay` (`nguoi_dung_id`,`created_at`),
  KEY `idx_lich_su_on_phien_ngay` (`phien_id`,`created_at`),
  CONSTRAINT `fk_lich_su_on_nguoi` FOREIGN KEY (`nguoi_dung_id`) REFERENCES `nguoi_dung` (`id`),
  CONSTRAINT `fk_lich_su_on_phien` FOREIGN KEY (`phien_id`) REFERENCES `phien_hoc` (`id`),
  CONSTRAINT `fk_lich_su_on_tien_do` FOREIGN KEY (`tien_do_id`) REFERENCES `tien_do_the` (`id`),
  CONSTRAINT `ck_lich_su_on_danh_gia` CHECK ((`danh_gia` in (_utf8mb4'QUEN',_utf8mb4'KHO',_utf8mb4'NHO',_utf8mb4'DE'))),
  CONSTRAINT `ck_lich_su_on_event` CHECK ((char_length(trim(`client_event_id`)) between 1 and 128)),
  CONSTRAINT `ck_lich_su_on_snapshot` CHECK (((json_type(`truoc_json`) = _utf8mb4'OBJECT') and (json_type(`sau_json`) = _utf8mb4'OBJECT'))),
  CONSTRAINT `ck_lich_su_on_thoi_gian` CHECK ((`thoi_gian` >= 0)),
  CONSTRAINT `ck_lich_su_on_thuat_toan` CHECK ((char_length(trim(`phien_ban_thuat_toan`)) > 0))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;
DROP TABLE IF EXISTS `loi_hoc_tap`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `loi_hoc_tap` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `nguoi_dung_id` bigint NOT NULL,
  `the_id` bigint NOT NULL,
  `nhom_loi` varchar(20) NOT NULL,
  `nguon_su_kien` varchar(30) NOT NULL,
  `su_kien_id` bigint DEFAULT NULL,
  `bang_chung_json` json NOT NULL,
  `created_at` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updated_at` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  PRIMARY KEY (`id`),
  KEY `fk_loi_hoc_tap_the` (`the_id`),
  KEY `idx_loi_hoc_tap_nguoi_the` (`nguoi_dung_id`,`the_id`,`created_at`),
  KEY `idx_loi_hoc_tap_nguoi_nhom` (`nguoi_dung_id`,`nhom_loi`,`created_at`),
  CONSTRAINT `fk_loi_hoc_tap_nguoi` FOREIGN KEY (`nguoi_dung_id`) REFERENCES `nguoi_dung` (`id`),
  CONSTRAINT `fk_loi_hoc_tap_the` FOREIGN KEY (`the_id`) REFERENCES `the_tu_vung` (`id`),
  CONSTRAINT `ck_loi_hoc_tap_nhom` CHECK ((`nhom_loi` in (_utf8mb4'NGHIA',_utf8mb4'CHINH_TA',_utf8mb4'NGHE',_utf8mb4'NGU_CANH',_utf8mb4'CAP_NHAM',_utf8mb4'PHAT_AM')))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;
DROP TABLE IF EXISTS `luot_hoi_thoai`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `luot_hoi_thoai` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `hoi_thoai_id` bigint NOT NULL,
  `thu_tu` int NOT NULL,
  `vai` varchar(10) NOT NULL,
  `noi_dung` varchar(1000) NOT NULL,
  `nhan_xet` varchar(1000) DEFAULT NULL,
  `tu_da_dung` json DEFAULT NULL,
  `yeu_cau_ai_id` bigint DEFAULT NULL,
  `created_at` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updated_at` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `tu_dung_sai` json DEFAULT NULL,
  `nhiem_vu_dat` json DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_luot_hoi_thoai_thu_tu` (`hoi_thoai_id`,`thu_tu`),
  KEY `fk_luot_hoi_thoai_yeu_cau` (`yeu_cau_ai_id`),
  CONSTRAINT `fk_luot_hoi_thoai_hoi_thoai` FOREIGN KEY (`hoi_thoai_id`) REFERENCES `hoi_thoai_ai` (`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_luot_hoi_thoai_yeu_cau` FOREIGN KEY (`yeu_cau_ai_id`) REFERENCES `yeu_cau_ai` (`id`) ON DELETE SET NULL,
  CONSTRAINT `ck_luot_hoi_thoai_vai` CHECK ((`vai` in (_utf8mb4'NGUOI_HOC',_utf8mb4'AI')))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;
DROP TABLE IF EXISTS `muc_tieu_thi`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `muc_tieu_thi` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `nguoi_dung_id` bigint NOT NULL,
  `ky_thi` varchar(10) NOT NULL,
  `diem_muc_tieu` varchar(10) DEFAULT NULL,
  `ngay_thi` date NOT NULL,
  `so_tu_muc_tieu` int NOT NULL,
  `created_at` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updated_at` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `version` bigint NOT NULL DEFAULT '0',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_muc_tieu_thi_nguoi` (`nguoi_dung_id`),
  CONSTRAINT `fk_muc_tieu_thi_nguoi` FOREIGN KEY (`nguoi_dung_id`) REFERENCES `nguoi_dung` (`id`),
  CONSTRAINT `ck_muc_tieu_thi_ky_thi` CHECK ((`ky_thi` in (_utf8mb4'IELTS',_utf8mb4'TOEIC',_utf8mb4'KHAC'))),
  CONSTRAINT `ck_muc_tieu_thi_so_tu` CHECK ((`so_tu_muc_tieu` between 100 and 20000))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;
DROP TABLE IF EXISTS `nguoi_dung`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `nguoi_dung` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `email` varchar(255) NOT NULL,
  `ten_hien_thi` varchar(100) NOT NULL,
  `anh_dai_dien_id` bigint DEFAULT NULL,
  `trang_thai` varchar(20) NOT NULL DEFAULT 'CHUA_XAC_THUC',
  `password_hash` varchar(100) DEFAULT NULL,
  `mui_gio` varchar(50) NOT NULL DEFAULT 'Asia/Ho_Chi_Minh',
  `email_xac_thuc_at` datetime(3) DEFAULT NULL,
  `dang_nhap_cuoi_at` datetime(3) DEFAULT NULL,
  `created_at` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updated_at` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `version` bigint NOT NULL DEFAULT '0',
  `anh_dai_dien_an_id` bigint DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_nguoi_dung_email` (`email`),
  KEY `fk_nguoi_dung_anh_dai_dien` (`anh_dai_dien_id`),
  CONSTRAINT `fk_nguoi_dung_anh_dai_dien` FOREIGN KEY (`anh_dai_dien_id`) REFERENCES `tep_tin` (`id`),
  CONSTRAINT `ck_nguoi_dung_trang_thai` CHECK ((`trang_thai` in (_utf8mb4'CHUA_XAC_THUC',_utf8mb4'HOAT_DONG',_utf8mb4'BI_KHOA',_utf8mb4'DANG_XOA')))
) ENGINE=InnoDB AUTO_INCREMENT=8 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;
DROP TABLE IF EXISTS `nguoi_dung_huy_hieu`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `nguoi_dung_huy_hieu` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `nguoi_dung_id` bigint NOT NULL,
  `huy_hieu_id` bigint NOT NULL,
  `nhan_at` datetime(3) NOT NULL,
  `created_at` datetime(3) NOT NULL,
  `updated_at` datetime(3) NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_ndhh_nguoi_huy_hieu` (`nguoi_dung_id`,`huy_hieu_id`),
  KEY `fk_ndhh_huy_hieu` (`huy_hieu_id`),
  CONSTRAINT `fk_ndhh_huy_hieu` FOREIGN KEY (`huy_hieu_id`) REFERENCES `huy_hieu` (`id`),
  CONSTRAINT `fk_ndhh_nguoi_dung` FOREIGN KEY (`nguoi_dung_id`) REFERENCES `nguoi_dung` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;
DROP TABLE IF EXISTS `nguoi_dung_vai_tro`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `nguoi_dung_vai_tro` (
  `nguoi_dung_id` bigint NOT NULL,
  `vai_tro_id` bigint NOT NULL,
  `created_at` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  PRIMARY KEY (`nguoi_dung_id`,`vai_tro_id`),
  KEY `fk_ndvt_vai_tro` (`vai_tro_id`),
  CONSTRAINT `fk_ndvt_nguoi_dung` FOREIGN KEY (`nguoi_dung_id`) REFERENCES `nguoi_dung` (`id`),
  CONSTRAINT `fk_ndvt_vai_tro` FOREIGN KEY (`vai_tro_id`) REFERENCES `vai_tro` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;
DROP TABLE IF EXISTS `nhan`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `nhan` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `ten` varchar(50) NOT NULL,
  `created_at` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updated_at` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `version` bigint NOT NULL DEFAULT '0',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_nhan_ten` (`ten`),
  CONSTRAINT `ck_nhan_ten` CHECK ((char_length(trim(`ten`)) > 0))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;
DROP TABLE IF EXISTS `nhat_ky_quan_tri`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `nhat_ky_quan_tri` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `nguoi_thuc_hien_id` bigint NOT NULL,
  `hanh_dong` varchar(30) NOT NULL,
  `loai_doi_tuong` varchar(20) NOT NULL,
  `doi_tuong_id` bigint NOT NULL,
  `ten_doi_tuong` varchar(255) NOT NULL,
  `ly_do` varchar(500) DEFAULT NULL,
  `truoc_json` json DEFAULT NULL,
  `sau_json` json DEFAULT NULL,
  `created_at` datetime(3) NOT NULL,
  PRIMARY KEY (`id`),
  KEY `fk_nkqt_nguoi_thuc_hien` (`nguoi_thuc_hien_id`),
  KEY `idx_nkqt_thoi_gian` (`created_at`,`id`),
  KEY `idx_nkqt_hanh_dong` (`hanh_dong`,`created_at`),
  KEY `idx_nkqt_doi_tuong` (`loai_doi_tuong`,`doi_tuong_id`),
  CONSTRAINT `fk_nkqt_nguoi_thuc_hien` FOREIGN KEY (`nguoi_thuc_hien_id`) REFERENCES `nguoi_dung` (`id`),
  CONSTRAINT `ck_nkqt_hanh_dong` CHECK ((`hanh_dong` in (_utf8mb4'KHOA_TAI_KHOAN',_utf8mb4'MO_KHOA_TAI_KHOAN',_utf8mb4'CAP_QUYEN_QUAN_TRI',_utf8mb4'THU_QUYEN_QUAN_TRI',_utf8mb4'TAO_BO_MAU',_utf8mb4'SUA_BO_MAU',_utf8mb4'XUAT_BAN_BO_MAU',_utf8mb4'CHUYEN_VE_NHAP',_utf8mb4'AN_BO_MAU',_utf8mb4'HIEN_BO_MAU',_utf8mb4'XOA_BO_MAU',_utf8mb4'TAO_THE_MAU',_utf8mb4'SUA_THE_MAU',_utf8mb4'XOA_THE_MAU',_utf8mb4'SUA_GOI_DICH_VU',_utf8mb4'SUA_HAN_GOI',_utf8mb4'CHAY_KIEM_TRA_HET_HAN',_utf8mb4'XOA_TAI_KHOAN',_utf8mb4'GIU_NOI_DUNG',_utf8mb4'AN_NOI_DUNG',_utf8mb4'KHOI_PHUC_NOI_DUNG',_utf8mb4'SUA_HAN_MUC',_utf8mb4'TAO_THONG_BAO',_utf8mb4'SUA_THONG_BAO',_utf8mb4'XOA_THONG_BAO',_utf8mb4'DUYET_CONG_KHAI',_utf8mb4'TU_CHOI_CONG_KHAI',_utf8mb4'THU_HOI_CONG_KHAI',_utf8mb4'TAO_HUY_HIEU',_utf8mb4'SUA_HUY_HIEU',_utf8mb4'TAO_THU_THACH',_utf8mb4'SUA_THU_THACH',_utf8mb4'TAO_KHUYEN_MAI',_utf8mb4'SUA_KHUYEN_MAI',_utf8mb4'SUA_UU_DAI',_utf8mb4'DUYET_HSSV',_utf8mb4'TU_CHOI_HSSV',_utf8mb4'AN_ANH_DAI_DIEN',_utf8mb4'HIEN_ANH_DAI_DIEN',_utf8mb4'CHAY_LAI_TAC_VU'))),
  CONSTRAINT `ck_nkqt_loai_doi_tuong` CHECK ((`loai_doi_tuong` in (_utf8mb4'NGUOI_DUNG',_utf8mb4'BO_THE',_utf8mb4'THE_TU_VUNG',_utf8mb4'GOI_DICH_VU',_utf8mb4'DANG_KY_GOI',_utf8mb4'YEU_CAU_AI',_utf8mb4'HAN_MUC_DICH_VU',_utf8mb4'THONG_BAO_HE_THONG',_utf8mb4'HUY_HIEU',_utf8mb4'THU_THACH',_utf8mb4'KHUYEN_MAI',_utf8mb4'CHUONG_TRINH_UU_DAI',_utf8mb4'XAC_MINH_HSSV',_utf8mb4'TAC_VU_NEN'))),
  CONSTRAINT `ck_nkqt_ly_do` CHECK (((`ly_do` is null) or (char_length(`ly_do`) between 10 and 500)))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;
DROP TABLE IF EXISTS `phan_hoi_phieu_ho_tro`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `phan_hoi_phieu_ho_tro` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `phieu_id` bigint NOT NULL,
  `nguoi_xu_ly_id` bigint NOT NULL,
  `noi_dung` varchar(2000) NOT NULL,
  `hanh_dong` varchar(200) NOT NULL,
  `created_at` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updated_at` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  PRIMARY KEY (`id`),
  KEY `fk_phan_hoi_nguoi_xu_ly` (`nguoi_xu_ly_id`),
  KEY `ix_phan_hoi_phieu` (`phieu_id`,`created_at`),
  CONSTRAINT `fk_phan_hoi_nguoi_xu_ly` FOREIGN KEY (`nguoi_xu_ly_id`) REFERENCES `nguoi_dung` (`id`),
  CONSTRAINT `fk_phan_hoi_phieu` FOREIGN KEY (`phieu_id`) REFERENCES `phieu_ho_tro` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;
DROP TABLE IF EXISTS `phien_hoc`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `phien_hoc` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `nguoi_dung_id` bigint NOT NULL,
  `bo_the_id` bigint DEFAULT NULL,
  `chieu_hoc` varchar(10) NOT NULL,
  `mui_gio` varchar(50) NOT NULL,
  `bat_dau_at` datetime(3) NOT NULL,
  `ket_thuc_at` datetime(3) DEFAULT NULL,
  `trang_thai` varchar(20) NOT NULL DEFAULT 'DANG_HOC',
  `quy_thoi_gian` int NOT NULL,
  `che_do` varchar(20) NOT NULL DEFAULT 'THUONG',
  `hoc_tu_do` tinyint(1) NOT NULL DEFAULT '0',
  `created_at` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updated_at` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `version` bigint NOT NULL DEFAULT '0',
  PRIMARY KEY (`id`),
  KEY `idx_phien_hoc_nguoi_bat_dau` (`nguoi_dung_id`,`bat_dau_at`),
  KEY `fk_phien_hoc_bo_the` (`bo_the_id`),
  CONSTRAINT `fk_phien_hoc_bo_the` FOREIGN KEY (`bo_the_id`) REFERENCES `bo_the` (`id`),
  CONSTRAINT `fk_phien_hoc_nguoi` FOREIGN KEY (`nguoi_dung_id`) REFERENCES `nguoi_dung` (`id`),
  CONSTRAINT `ck_phien_hoc_che_do` CHECK ((`che_do` in (_utf8mb4'THUONG',_utf8mb4'CUU_LICH'))),
  CONSTRAINT `ck_phien_hoc_chieu` CHECK ((`chieu_hoc` in (_utf8mb4'EN_VI',_utf8mb4'VI_EN'))),
  CONSTRAINT `ck_phien_hoc_mui_gio` CHECK ((char_length(trim(`mui_gio`)) > 0)),
  CONSTRAINT `ck_phien_hoc_quy` CHECK ((`quy_thoi_gian` in (3,5,10,20))),
  CONSTRAINT `ck_phien_hoc_trang_thai` CHECK ((((`trang_thai` = _utf8mb4'DANG_HOC') and (`ket_thuc_at` is null)) or ((`trang_thai` = _utf8mb4'KET_THUC') and (`ket_thuc_at` is not null) and (`ket_thuc_at` >= `bat_dau_at`)))),
  CONSTRAINT `ck_phien_hoc_version` CHECK ((`version` >= 0))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;
DROP TABLE IF EXISTS `phien_hoc_the`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `phien_hoc_the` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `phien_id` bigint NOT NULL,
  `the_id` bigint NOT NULL,
  `chieu_hoc` varchar(10) NOT NULL,
  `thu_tu` int NOT NULL,
  `trang_thai` varchar(20) NOT NULL DEFAULT 'CHUA_TRA_LOI',
  `created_at` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updated_at` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `truoc_da_biet_json` text,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_phien_hoc_the_the` (`phien_id`,`the_id`,`chieu_hoc`),
  UNIQUE KEY `uk_phien_hoc_the_thu_tu` (`phien_id`,`thu_tu`),
  KEY `fk_phien_hoc_the_the` (`the_id`),
  CONSTRAINT `fk_phien_hoc_the_phien` FOREIGN KEY (`phien_id`) REFERENCES `phien_hoc` (`id`),
  CONSTRAINT `fk_phien_hoc_the_the` FOREIGN KEY (`the_id`) REFERENCES `the_tu_vung` (`id`),
  CONSTRAINT `ck_phien_hoc_the_chieu` CHECK ((`chieu_hoc` in (_utf8mb4'EN_VI',_utf8mb4'VI_EN'))),
  CONSTRAINT `ck_phien_hoc_the_thu_tu` CHECK ((`thu_tu` >= 1)),
  CONSTRAINT `ck_phien_hoc_the_trang_thai` CHECK ((`trang_thai` in (_utf8mb4'CHUA_TRA_LOI',_utf8mb4'DA_TRA_LOI')))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;
DROP TABLE IF EXISTS `phieu_ho_tro`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `phieu_ho_tro` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `nguoi_dung_id` bigint NOT NULL,
  `tieu_de` varchar(150) NOT NULL,
  `mo_ta` varchar(5000) NOT NULL,
  `loai_van_de` varchar(20) NOT NULL,
  `do_uu_tien` varchar(20) NOT NULL,
  `trang_thai` varchar(20) NOT NULL DEFAULT 'DANG_MO',
  `created_at` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updated_at` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `version` bigint NOT NULL DEFAULT '0',
  PRIMARY KEY (`id`),
  KEY `ix_phieu_ho_tro_nguoi_dung` (`nguoi_dung_id`,`created_at`),
  KEY `ix_phieu_ho_tro_trang_thai` (`trang_thai`,`created_at`),
  CONSTRAINT `fk_phieu_ho_tro_nguoi_dung` FOREIGN KEY (`nguoi_dung_id`) REFERENCES `nguoi_dung` (`id`),
  CONSTRAINT `ck_phieu_ho_tro_loai` CHECK ((`loai_van_de` in (_utf8mb4'KY_THUAT',_utf8mb4'HOC_VU',_utf8mb4'THANH_TOAN',_utf8mb4'KHAC'))),
  CONSTRAINT `ck_phieu_ho_tro_trang_thai` CHECK ((`trang_thai` in (_utf8mb4'DANG_MO',_utf8mb4'DA_GIAI_QUYET'))),
  CONSTRAINT `ck_phieu_ho_tro_uu_tien` CHECK ((`do_uu_tien` in (_utf8mb4'THAP',_utf8mb4'TRUNG_BINH',_utf8mb4'CAO',_utf8mb4'NGHIEM_TRONG')))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;
DROP TABLE IF EXISTS `so_diem_thuong`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `so_diem_thuong` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `nguoi_dung_id` bigint NOT NULL,
  `loai_su_kien` varchar(20) NOT NULL,
  `su_kien_id` varchar(64) NOT NULL,
  `diem_goc` int NOT NULL,
  `so_diem` int NOT NULL,
  `ngay_dia_phuong` date NOT NULL,
  `created_at` datetime(3) NOT NULL,
  `updated_at` datetime(3) NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_sdt_su_kien` (`nguoi_dung_id`,`loai_su_kien`,`su_kien_id`),
  KEY `idx_sdt_lich_su` (`nguoi_dung_id`,`created_at`,`id`),
  CONSTRAINT `fk_sdt_nguoi_dung` FOREIGN KEY (`nguoi_dung_id`) REFERENCES `nguoi_dung` (`id`),
  CONSTRAINT `ck_sdt_diem` CHECK (((`diem_goc` >= 0) and (`so_diem` >= 0) and (`so_diem` <= `diem_goc`))),
  CONSTRAINT `ck_sdt_loai` CHECK ((`loai_su_kien` in (_utf8mb4'ON_THE',_utf8mb4'BAI_LUYEN')))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;
DROP TABLE IF EXISTS `so_tay_tu_kho`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `so_tay_tu_kho` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `nguoi_dung_id` bigint NOT NULL,
  `the_id` bigint NOT NULL,
  `ghi_chu` varchar(500) DEFAULT NULL,
  `danh_dau_thu_cong` tinyint(1) NOT NULL DEFAULT '0',
  `an_tu_at` datetime(3) DEFAULT NULL,
  `created_at` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updated_at` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `version` bigint NOT NULL DEFAULT '0',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_so_tay_tu_kho_nguoi_the` (`nguoi_dung_id`,`the_id`),
  KEY `fk_so_tay_tu_kho_the` (`the_id`),
  CONSTRAINT `fk_so_tay_tu_kho_nguoi` FOREIGN KEY (`nguoi_dung_id`) REFERENCES `nguoi_dung` (`id`),
  CONSTRAINT `fk_so_tay_tu_kho_the` FOREIGN KEY (`the_id`) REFERENCES `the_tu_vung` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;
DROP TABLE IF EXISTS `su_dung_dich_vu`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `su_dung_dich_vu` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `nguoi_dung_id` bigint NOT NULL,
  `ngay` date NOT NULL,
  `loai` varchar(20) NOT NULL,
  `so_giu` int NOT NULL DEFAULT '0',
  `so_dung` int NOT NULL DEFAULT '0',
  `token_vao` bigint DEFAULT NULL,
  `token_ra` bigint DEFAULT NULL,
  `chi_phi` decimal(12,4) DEFAULT NULL,
  `nguon_dinh_gia` varchar(100) DEFAULT NULL,
  `created_at` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updated_at` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `version` bigint NOT NULL DEFAULT '0',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_su_dung_dv_nguoi_ngay_loai` (`nguoi_dung_id`,`ngay`,`loai`),
  KEY `idx_su_dung_dv_ngay` (`ngay`,`loai`),
  CONSTRAINT `fk_su_dung_dv_nguoi` FOREIGN KEY (`nguoi_dung_id`) REFERENCES `nguoi_dung` (`id`),
  CONSTRAINT `ck_su_dung_dv_loai` CHECK ((`loai` in (_utf8mb4'AI_TAO_THE',_utf8mb4'AI_GIAI_THICH',_utf8mb4'AI_SUA_CAU',_utf8mb4'TTS',_utf8mb4'PHAT_AM',_utf8mb4'LUYEN_TAP',_utf8mb4'HOI_THOAI'))),
  CONSTRAINT `ck_su_dung_dv_so` CHECK (((`so_giu` >= 0) and (`so_dung` >= 0)))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;
DROP TABLE IF EXISTS `su_dung_hoc_ngay`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `su_dung_hoc_ngay` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `nguoi_dung_id` bigint NOT NULL,
  `ngay_dia_phuong` date NOT NULL,
  `so_the_moi` int NOT NULL DEFAULT '0',
  `so_luot_hop_le` int NOT NULL DEFAULT '0',
  `diem` int NOT NULL DEFAULT '0',
  `created_at` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updated_at` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `version` bigint NOT NULL DEFAULT '0',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_su_dung_hoc_ngay_nguoi_ngay` (`nguoi_dung_id`,`ngay_dia_phuong`),
  KEY `idx_sdhn_ngay` (`ngay_dia_phuong`,`nguoi_dung_id`,`so_luot_hop_le`),
  CONSTRAINT `fk_su_dung_hoc_ngay_nguoi` FOREIGN KEY (`nguoi_dung_id`) REFERENCES `nguoi_dung` (`id`),
  CONSTRAINT `ck_su_dung_hoc_ngay_dem` CHECK (((`so_the_moi` >= 0) and (`so_luot_hop_le` >= 0) and (`diem` >= 0))),
  CONSTRAINT `ck_su_dung_hoc_ngay_version` CHECK ((`version` >= 0))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;
DROP TABLE IF EXISTS `tac_vu_nen`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `tac_vu_nen` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `loai` varchar(30) NOT NULL,
  `payload_json` json NOT NULL,
  `trang_thai` varchar(20) NOT NULL DEFAULT 'CHO',
  `retry_count` int NOT NULL DEFAULT '0',
  `max_retry` int NOT NULL DEFAULT '3',
  `next_run_at` datetime(3) NOT NULL,
  `khoa_boi` varchar(64) DEFAULT NULL,
  `khoa_den_at` datetime(3) DEFAULT NULL,
  `ma_loi` varchar(50) DEFAULT NULL,
  `created_at` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updated_at` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  PRIMARY KEY (`id`),
  KEY `idx_tac_vu_nen_hang_doi` (`trang_thai`,`next_run_at`,`id`),
  KEY `idx_tac_vu_nen_khoa` (`trang_thai`,`khoa_den_at`),
  CONSTRAINT `ck_tac_vu_nen_retry` CHECK (((`retry_count` >= 0) and (`max_retry` >= 0))),
  CONSTRAINT `ck_tac_vu_nen_trang_thai` CHECK ((`trang_thai` in (_utf8mb4'CHO',_utf8mb4'DANG_CHAY',_utf8mb4'XONG',_utf8mb4'LOI',_utf8mb4'KHONG_XAC_DINH')))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;
DROP TABLE IF EXISTS `tep_tin`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `tep_tin` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `chu_so_huu_id` bigint DEFAULT NULL,
  `object_key` varchar(200) NOT NULL,
  `mime_type` varchar(100) NOT NULL,
  `kich_thuoc` bigint NOT NULL,
  `checksum` varchar(64) NOT NULL,
  `loai` varchar(20) NOT NULL,
  `trang_thai_xoa` varchar(20) NOT NULL DEFAULT 'CON_HIEU_LUC',
  `hoan_tat_at` datetime(3) DEFAULT NULL,
  `xoa_at` datetime(3) DEFAULT NULL,
  `created_at` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updated_at` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `da_xoa_object_at` datetime(3) DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_tep_tin_object_key` (`object_key`),
  KEY `idx_tep_tin_chu_so_huu` (`chu_so_huu_id`,`trang_thai_xoa`),
  KEY `idx_tep_tin_cho_hoan_tat` (`hoan_tat_at`,`created_at`),
  KEY `idx_tep_tin_cho_xoa` (`trang_thai_xoa`,`da_xoa_object_at`,`id`),
  CONSTRAINT `fk_tep_tin_chu_so_huu` FOREIGN KEY (`chu_so_huu_id`) REFERENCES `nguoi_dung` (`id`),
  CONSTRAINT `ck_tep_tin_kich_thuoc` CHECK ((`kich_thuoc` > 0)),
  CONSTRAINT `ck_tep_tin_loai` CHECK ((`loai` in (_utf8mb4'ANH',_utf8mb4'AM_THANH',_utf8mb4'TAI_LIEU'))),
  CONSTRAINT `ck_tep_tin_trang_thai_xoa` CHECK ((`trang_thai_xoa` in (_utf8mb4'CON_HIEU_LUC',_utf8mb4'DA_XOA')))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;
DROP TABLE IF EXISTS `the_nhan`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `the_nhan` (
  `the_id` bigint NOT NULL,
  `nhan_id` bigint NOT NULL,
  `created_at` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  PRIMARY KEY (`the_id`,`nhan_id`),
  KEY `fk_the_nhan_nhan` (`nhan_id`),
  CONSTRAINT `fk_the_nhan_nhan` FOREIGN KEY (`nhan_id`) REFERENCES `nhan` (`id`),
  CONSTRAINT `fk_the_nhan_the` FOREIGN KEY (`the_id`) REFERENCES `the_tu_vung` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;
DROP TABLE IF EXISTS `the_tep`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `the_tep` (
  `the_id` bigint NOT NULL,
  `tep_id` bigint NOT NULL,
  `vai_tro` varchar(20) NOT NULL,
  `created_at` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  PRIMARY KEY (`the_id`,`vai_tro`),
  KEY `fk_the_tep_tep` (`tep_id`),
  CONSTRAINT `fk_the_tep_tep` FOREIGN KEY (`tep_id`) REFERENCES `tep_tin` (`id`),
  CONSTRAINT `fk_the_tep_the` FOREIGN KEY (`the_id`) REFERENCES `the_tu_vung` (`id`),
  CONSTRAINT `ck_the_tep_vai_tro` CHECK ((`vai_tro` in (_utf8mb4'ANH',_utf8mb4'AM_TU',_utf8mb4'AM_CAU')))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;
DROP TABLE IF EXISTS `the_tu_vung`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `the_tu_vung` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `bo_the_id` bigint NOT NULL,
  `tu` varchar(100) NOT NULL,
  `tu_loai` varchar(30) DEFAULT NULL,
  `nghia_vi` varchar(500) NOT NULL,
  `phien_am` varchar(100) DEFAULT NULL,
  `vi_du_en` varchar(300) DEFAULT NULL,
  `dich_vi` varchar(300) DEFAULT NULL,
  `do_kho` int NOT NULL DEFAULT '1',
  `nguon` varchar(500) DEFAULT NULL,
  `xoa_at` datetime(3) DEFAULT NULL,
  `created_at` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updated_at` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `version` bigint NOT NULL DEFAULT '0',
  `an_kiem_duyet` tinyint(1) NOT NULL DEFAULT '0',
  `vi_du_them` text,
  PRIMARY KEY (`id`),
  KEY `idx_the_tu_vung_bo_the` (`bo_the_id`,`xoa_at`,`id`),
  CONSTRAINT `fk_the_tu_vung_bo_the` FOREIGN KEY (`bo_the_id`) REFERENCES `bo_the` (`id`),
  CONSTRAINT `ck_the_tu_vung_do_kho` CHECK ((`do_kho` between 1 and 5)),
  CONSTRAINT `ck_the_tu_vung_nghia` CHECK ((char_length(trim(`nghia_vi`)) > 0)),
  CONSTRAINT `ck_the_tu_vung_tu` CHECK ((char_length(trim(`tu`)) > 0))
) ENGINE=InnoDB AUTO_INCREMENT=383 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;
DROP TABLE IF EXISTS `thong_bao`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `thong_bao` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `nguoi_dung_id` bigint NOT NULL,
  `loai` varchar(30) NOT NULL,
  `ngay_dia_phuong` date DEFAULT NULL,
  `tieu_de` varchar(200) NOT NULL,
  `noi_dung` varchar(1000) NOT NULL,
  `lien_ket` varchar(300) DEFAULT NULL,
  `hien_thi` tinyint(1) NOT NULL,
  `gui_email` tinyint(1) NOT NULL,
  `da_doc_at` datetime(3) DEFAULT NULL,
  `created_at` datetime(3) NOT NULL,
  `updated_at` datetime(3) NOT NULL,
  `moc_nhac` smallint NOT NULL DEFAULT '0',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_thong_bao_ngay_moc` (`nguoi_dung_id`,`loai`,`ngay_dia_phuong`,`moc_nhac`),
  KEY `idx_thong_bao_hop_thu` (`nguoi_dung_id`,`hien_thi`,`created_at`,`id`),
  CONSTRAINT `fk_thong_bao_nguoi_dung` FOREIGN KEY (`nguoi_dung_id`) REFERENCES `nguoi_dung` (`id`),
  CONSTRAINT `ck_thong_bao_loai` CHECK ((`loai` in (_utf8mb4'NHAC_HOC',_utf8mb4'GOI_SAP_HET_HAN',_utf8mb4'GOI_DA_HET_HAN',_utf8mb4'YEU_CAU_CONG_KHAI',_utf8mb4'KET_QUA_CONG_KHAI',_utf8mb4'VINH_DANH_TUAN',_utf8mb4'KET_QUA_BAO_CAO',_utf8mb4'ANH_DAI_DIEN_BI_AN',_utf8mb4'PHAN_HOI_HO_TRO',_utf8mb4'KIEM_DUYET_NOI_DUNG',_utf8mb4'KET_QUA_HSSV')))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;
DROP TABLE IF EXISTS `thong_bao_he_thong`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `thong_bao_he_thong` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `tieu_de` varchar(200) NOT NULL,
  `noi_dung` varchar(2000) NOT NULL,
  `muc_do` varchar(20) NOT NULL,
  `lien_ket` varchar(300) DEFAULT NULL,
  `bat_dau_at` datetime(3) NOT NULL,
  `ket_thuc_at` datetime(3) DEFAULT NULL,
  `hien_thi` tinyint(1) NOT NULL,
  `nguoi_tao_id` bigint NOT NULL,
  `created_at` datetime(3) NOT NULL,
  `updated_at` datetime(3) NOT NULL,
  `version` bigint NOT NULL DEFAULT '0',
  PRIMARY KEY (`id`),
  KEY `fk_tbht_nguoi_tao` (`nguoi_tao_id`),
  KEY `idx_tbht_hieu_luc` (`hien_thi`,`bat_dau_at`,`ket_thuc_at`),
  CONSTRAINT `fk_tbht_nguoi_tao` FOREIGN KEY (`nguoi_tao_id`) REFERENCES `nguoi_dung` (`id`),
  CONSTRAINT `ck_tbht_muc_do` CHECK ((`muc_do` in (_utf8mb4'THONG_TIN',_utf8mb4'QUAN_TRONG'))),
  CONSTRAINT `ck_tbht_thoi_gian` CHECK (((`ket_thuc_at` is null) or (`ket_thuc_at` > `bat_dau_at`))),
  CONSTRAINT `ck_tbht_tieu_de` CHECK ((char_length(trim(`tieu_de`)) > 0))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;
DROP TABLE IF EXISTS `thu_thach`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `thu_thach` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `ma` varchar(30) NOT NULL,
  `ten` varchar(100) NOT NULL,
  `mo_ta` varchar(255) NOT NULL,
  `loai_dieu_kien` varchar(20) NOT NULL,
  `chu_ky` varchar(10) NOT NULL,
  `muc_tieu` int NOT NULL,
  `hoat_dong` tinyint(1) NOT NULL DEFAULT '1',
  `created_at` datetime(3) NOT NULL,
  `updated_at` datetime(3) NOT NULL,
  `version` bigint NOT NULL DEFAULT '0',
  `bieu_tuong` varchar(20) DEFAULT NULL,
  `mau_sac` varchar(20) DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_thu_thach_ma` (`ma`),
  UNIQUE KEY `uk_thu_thach_kieu` (`bieu_tuong`,`mau_sac`),
  CONSTRAINT `ck_thu_thach_bieu_tuong` CHECK (((`bieu_tuong` is null) or (`bieu_tuong` in (_utf8mb4'MAM_CAY',_utf8mb4'NGON_LUA',_utf8mb4'LICH',_utf8mb4'THE',_utf8mb4'BUT',_utf8mb4'NGOI_SAO',_utf8mb4'CUP',_utf8mb4'BUC',_utf8mb4'HUY_CHUONG',_utf8mb4'KHIEN',_utf8mb4'MUC_TIEU')))),
  CONSTRAINT `ck_thu_thach_chu_ky` CHECK ((`chu_ky` = _utf8mb4'TUAN')),
  CONSTRAINT `ck_thu_thach_kieu` CHECK (((`bieu_tuong` is null) = (`mau_sac` is null))),
  CONSTRAINT `ck_thu_thach_loai` CHECK ((`loai_dieu_kien` = _utf8mb4'LUOT_ON')),
  CONSTRAINT `ck_thu_thach_mau_sac` CHECK (((`mau_sac` is null) or (`mau_sac` in (_utf8mb4'XANH_DUONG',_utf8mb4'XANH_LA',_utf8mb4'DO',_utf8mb4'VANG',_utf8mb4'CAM')))),
  CONSTRAINT `ck_thu_thach_muc_tieu` CHECK ((`muc_tieu` > 0))
) ENGINE=InnoDB AUTO_INCREMENT=2 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;
DROP TABLE IF EXISTS `tien_do_the`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `tien_do_the` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `nguoi_dung_id` bigint NOT NULL,
  `the_id` bigint NOT NULL,
  `chieu_hoc` varchar(10) NOT NULL,
  `trang_thai` varchar(20) NOT NULL DEFAULT 'MOI',
  `buoc_hoc` int NOT NULL DEFAULT '0',
  `ef` decimal(10,2) NOT NULL DEFAULT '2.50',
  `khoang_on_ngay` int NOT NULL DEFAULT '0',
  `chuoi_thanh_cong` int NOT NULL DEFAULT '0',
  `so_lan_quen` int NOT NULL DEFAULT '0',
  `han_on_at` datetime(3) DEFAULT NULL,
  `created_at` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updated_at` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `version` bigint NOT NULL DEFAULT '0',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_tien_do_the_nguoi_the_chieu` (`nguoi_dung_id`,`the_id`,`chieu_hoc`),
  KEY `fk_tien_do_the_the` (`the_id`),
  KEY `idx_tien_do_the_hang_doi` (`nguoi_dung_id`,`trang_thai`,`han_on_at`),
  CONSTRAINT `fk_tien_do_the_nguoi` FOREIGN KEY (`nguoi_dung_id`) REFERENCES `nguoi_dung` (`id`),
  CONSTRAINT `fk_tien_do_the_the` FOREIGN KEY (`the_id`) REFERENCES `the_tu_vung` (`id`),
  CONSTRAINT `ck_tien_do_the_buoc` CHECK ((`buoc_hoc` between 0 and 1)),
  CONSTRAINT `ck_tien_do_the_chieu` CHECK ((`chieu_hoc` in (_utf8mb4'EN_VI',_utf8mb4'VI_EN'))),
  CONSTRAINT `ck_tien_do_the_dem` CHECK (((`chuoi_thanh_cong` >= 0) and (`so_lan_quen` >= 0))),
  CONSTRAINT `ck_tien_do_the_ef` CHECK ((`ef` >= 1.30)),
  CONSTRAINT `ck_tien_do_the_han` CHECK (((`trang_thai` in (_utf8mb4'MOI',_utf8mb4'TAM_NGUNG')) or (`han_on_at` is not null))),
  CONSTRAINT `ck_tien_do_the_khoang` CHECK ((`khoang_on_ngay` between 0 and 365)),
  CONSTRAINT `ck_tien_do_the_trang_thai` CHECK ((`trang_thai` in (_utf8mb4'MOI',_utf8mb4'DANG_HOC',_utf8mb4'ON_TAP',_utf8mb4'HOC_LAI',_utf8mb4'TAM_NGUNG'))),
  CONSTRAINT `ck_tien_do_the_version` CHECK ((`version` >= 0))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;
DROP TABLE IF EXISTS `tien_do_thu_thach`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `tien_do_thu_thach` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `nguoi_dung_id` bigint NOT NULL,
  `thu_thach_id` bigint NOT NULL,
  `tuan_bat_dau` date NOT NULL,
  `gia_tri` int NOT NULL DEFAULT '0',
  `hoan_thanh_at` datetime(3) DEFAULT NULL,
  `created_at` datetime(3) NOT NULL,
  `updated_at` datetime(3) NOT NULL,
  `version` bigint NOT NULL DEFAULT '0',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_tdtt_nguoi_tuan` (`nguoi_dung_id`,`thu_thach_id`,`tuan_bat_dau`),
  KEY `fk_tdtt_thu_thach` (`thu_thach_id`),
  CONSTRAINT `fk_tdtt_nguoi_dung` FOREIGN KEY (`nguoi_dung_id`) REFERENCES `nguoi_dung` (`id`),
  CONSTRAINT `fk_tdtt_thu_thach` FOREIGN KEY (`thu_thach_id`) REFERENCES `thu_thach` (`id`),
  CONSTRAINT `ck_tdtt_gia_tri` CHECK ((`gia_tri` >= 0)),
  CONSTRAINT `ck_tdtt_version` CHECK ((`version` >= 0))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;
DROP TABLE IF EXISTS `token_tai_khoan`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `token_tai_khoan` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `nguoi_dung_id` bigint NOT NULL,
  `token_hash` char(64) NOT NULL,
  `loai` varchar(30) NOT NULL,
  `het_han_at` datetime(3) NOT NULL,
  `da_dung_at` datetime(3) DEFAULT NULL,
  `created_at` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_token_tai_khoan_hash` (`token_hash`),
  KEY `idx_ttk_nguoi_dung_loai` (`nguoi_dung_id`,`loai`),
  CONSTRAINT `fk_ttk_nguoi_dung` FOREIGN KEY (`nguoi_dung_id`) REFERENCES `nguoi_dung` (`id`),
  CONSTRAINT `ck_ttk_loai` CHECK ((`loai` in (_utf8mb4'XAC_THUC_EMAIL',_utf8mb4'DAT_LAI_MAT_KHAU')))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;
DROP TABLE IF EXISTS `tra_loi_bai_luyen`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `tra_loi_bai_luyen` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `lan_lam_id` bigint NOT NULL,
  `cau_hoi_id` bigint NOT NULL,
  `tra_loi_json` json DEFAULT NULL,
  `dung` tinyint(1) NOT NULL,
  `ket_qua_json` json NOT NULL,
  `created_at` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updated_at` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `yeu_cau_giai_thich_id` bigint DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_tra_loi_bai_luyen_cau` (`lan_lam_id`,`cau_hoi_id`),
  UNIQUE KEY `uq_tra_loi_giai_thich` (`yeu_cau_giai_thich_id`),
  KEY `fk_tra_loi_bai_luyen_cau` (`cau_hoi_id`),
  CONSTRAINT `fk_tra_loi_bai_luyen_cau` FOREIGN KEY (`cau_hoi_id`) REFERENCES `cau_hoi_bai_luyen` (`id`),
  CONSTRAINT `fk_tra_loi_bai_luyen_lan` FOREIGN KEY (`lan_lam_id`) REFERENCES `lan_lam_bai` (`id`),
  CONSTRAINT `fk_tra_loi_giai_thich` FOREIGN KEY (`yeu_cau_giai_thich_id`) REFERENCES `yeu_cau_ai` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;
DROP TABLE IF EXISTS `tu_dien`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `tu_dien` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `chieu` varchar(10) NOT NULL,
  `tu` varchar(120) CHARACTER SET utf8mb4 COLLATE utf8mb4_bin NOT NULL,
  `tu_chuan_hoa` varchar(120) NOT NULL,
  `phien_am` varchar(100) DEFAULT NULL,
  `tom_tat` varchar(255) DEFAULT NULL,
  `noi_dung` json NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_tu_dien_tu` (`chieu`,`tu`),
  KEY `idx_tu_dien_tra` (`chieu`,`tu_chuan_hoa`),
  CONSTRAINT `ck_tu_dien_chieu` CHECK ((`chieu` in (_utf8mb4'ANH_VIET',_utf8mb4'VIET_ANH')))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;
DROP TABLE IF EXISTS `vai_tro`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `vai_tro` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `ma` varchar(30) NOT NULL,
  `ten` varchar(100) NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_vai_tro_ma` (`ma`)
) ENGINE=InnoDB AUTO_INCREMENT=3 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;
DROP TABLE IF EXISTS `vinh_danh_tuan`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `vinh_danh_tuan` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `tuan_bat_dau` date NOT NULL,
  `hang` int NOT NULL,
  `nguoi_dung_id` bigint NOT NULL,
  `so_ngay` int NOT NULL,
  `so_luot_hop_le` bigint NOT NULL,
  `created_at` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updated_at` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_vdt_tuan_nguoi` (`tuan_bat_dau`,`nguoi_dung_id`),
  UNIQUE KEY `uk_vdt_tuan_hang` (`tuan_bat_dau`,`hang`),
  KEY `idx_vdt_nguoi` (`nguoi_dung_id`,`hang`),
  CONSTRAINT `fk_vdt_nguoi_dung` FOREIGN KEY (`nguoi_dung_id`) REFERENCES `nguoi_dung` (`id`),
  CONSTRAINT `ck_vdt_hang` CHECK ((`hang` between 1 and 10))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;
DROP TABLE IF EXISTS `xac_minh_hssv`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `xac_minh_hssv` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `nguoi_dung_id` bigint NOT NULL,
  `phuong_thuc` varchar(20) NOT NULL,
  `tep_the_id` bigint DEFAULT NULL,
  `ten_truong` varchar(150) DEFAULT NULL,
  `trang_thai` varchar(20) NOT NULL,
  `ly_do_tu_choi` varchar(500) DEFAULT NULL,
  `duyet_boi` bigint DEFAULT NULL,
  `duyet_at` datetime(3) DEFAULT NULL,
  `het_han_at` datetime(3) DEFAULT NULL,
  `da_nhan_uu_dai_at` datetime(3) DEFAULT NULL,
  `created_at` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updated_at` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `version` bigint NOT NULL DEFAULT '0',
  PRIMARY KEY (`id`),
  KEY `fk_xmhssv_tep` (`tep_the_id`),
  KEY `fk_xmhssv_duyet` (`duyet_boi`),
  KEY `ix_xmhssv_nguoi` (`nguoi_dung_id`,`id`),
  KEY `ix_xmhssv_trang_thai` (`trang_thai`,`id`),
  CONSTRAINT `fk_xmhssv_duyet` FOREIGN KEY (`duyet_boi`) REFERENCES `nguoi_dung` (`id`),
  CONSTRAINT `fk_xmhssv_nguoi` FOREIGN KEY (`nguoi_dung_id`) REFERENCES `nguoi_dung` (`id`),
  CONSTRAINT `fk_xmhssv_tep` FOREIGN KEY (`tep_the_id`) REFERENCES `tep_tin` (`id`),
  CONSTRAINT `ck_xmhssv_anh` CHECK (((`phuong_thuc` <> _utf8mb4'ANH_THE') or (`tep_the_id` is not null))),
  CONSTRAINT `ck_xmhssv_phuong_thuc` CHECK ((`phuong_thuc` in (_utf8mb4'EMAIL',_utf8mb4'ANH_THE'))),
  CONSTRAINT `ck_xmhssv_trang_thai` CHECK ((`trang_thai` in (_utf8mb4'CHO_DUYET',_utf8mb4'DA_DUYET',_utf8mb4'TU_CHOI')))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;
DROP TABLE IF EXISTS `yeu_cau_ai`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `yeu_cau_ai` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `nguoi_dung_id` bigint NOT NULL,
  `loai` varchar(20) NOT NULL,
  `trang_thai` varchar(20) NOT NULL DEFAULT 'CHO',
  `input_ref` varchar(100) DEFAULT NULL,
  `ket_qua_json` json DEFAULT NULL,
  `phien_ban_prompt` varchar(20) DEFAULT NULL,
  `provider_request_id` varchar(100) DEFAULT NULL,
  `nha_cung_cap` varchar(30) DEFAULT NULL,
  `model` varchar(60) DEFAULT NULL,
  `thoi_luong_ms` int DEFAULT NULL,
  `token_vao` int DEFAULT NULL,
  `token_ra` int DEFAULT NULL,
  `ma_loi` varchar(50) DEFAULT NULL,
  `han_muc_loai` varchar(20) DEFAULT NULL,
  `han_muc_ngay` date DEFAULT NULL,
  `han_muc_trang_thai` varchar(10) NOT NULL DEFAULT 'GIU_CHO',
  `created_at` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updated_at` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `an_kiem_duyet` tinyint(1) NOT NULL DEFAULT '0',
  PRIMARY KEY (`id`),
  KEY `idx_yeu_cau_ai_nguoi_ngay` (`nguoi_dung_id`,`created_at`,`id`),
  KEY `idx_yeu_cau_ai_han_muc` (`han_muc_ngay`,`han_muc_loai`,`trang_thai`),
  CONSTRAINT `fk_yeu_cau_ai_nguoi` FOREIGN KEY (`nguoi_dung_id`) REFERENCES `nguoi_dung` (`id`),
  CONSTRAINT `ck_yeu_cau_ai_han_muc_loai` CHECK (((`han_muc_loai` is null) or (`han_muc_loai` in (_utf8mb4'AI_TAO_THE',_utf8mb4'AI_GIAI_THICH',_utf8mb4'AI_SUA_CAU',_utf8mb4'HOI_THOAI')))),
  CONSTRAINT `ck_yeu_cau_ai_han_muc_tt` CHECK ((`han_muc_trang_thai` in (_utf8mb4'GIU_CHO',_utf8mb4'DA_DUNG',_utf8mb4'DA_HOAN'))),
  CONSTRAINT `ck_yeu_cau_ai_loai` CHECK ((`loai` in (_utf8mb4'TAO_THE',_utf8mb4'NGU_CANH',_utf8mb4'SUA_CAU',_utf8mb4'ANH_THE',_utf8mb4'GIAI_THICH_LOI',_utf8mb4'ON_TAP_CA_NHAN',_utf8mb4'HOI_THOAI',_utf8mb4'HOI_MUC',_utf8mb4'TRUYEN'))),
  CONSTRAINT `ck_yeu_cau_ai_trang_thai` CHECK ((`trang_thai` in (_utf8mb4'CHO',_utf8mb4'DANG_XU_LY',_utf8mb4'HOAN_TAT',_utf8mb4'LOI',_utf8mb4'KHONG_XAC_DINH')))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;
DROP TABLE IF EXISTS `yeu_cau_cong_khai`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `yeu_cau_cong_khai` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `bo_the_id` bigint NOT NULL,
  `bo_nguon_id` bigint NOT NULL,
  `nguoi_gui_id` bigint NOT NULL,
  `nguoi_duyet` varchar(10) NOT NULL,
  `nguoi_xu_ly_id` bigint DEFAULT NULL,
  `trang_thai` varchar(20) NOT NULL,
  `loi_nhan` varchar(500) DEFAULT NULL,
  `ly_do` varchar(500) DEFAULT NULL,
  `het_han_at` datetime(3) NOT NULL,
  `xu_ly_at` datetime(3) DEFAULT NULL,
  `created_at` datetime(3) NOT NULL,
  `updated_at` datetime(3) NOT NULL,
  `version` bigint NOT NULL DEFAULT '0',
  `cho_duyet_bo_id` bigint GENERATED ALWAYS AS (if((`trang_thai` = _utf8mb4'CHO_DUYET'),`bo_the_id`,NULL)) STORED,
  `ban_chup_json` json DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_yccx_cho_duyet` (`cho_duyet_bo_id`),
  KEY `fk_yccx_nguoi_gui` (`nguoi_gui_id`),
  KEY `fk_yccx_nguoi_xu_ly` (`nguoi_xu_ly_id`),
  KEY `idx_yccx_bo_the` (`bo_the_id`,`id`),
  KEY `idx_yccx_bo_nguon` (`bo_nguon_id`,`trang_thai`,`created_at`),
  KEY `idx_yccx_het_han` (`trang_thai`,`het_han_at`),
  CONSTRAINT `fk_yccx_bo_nguon` FOREIGN KEY (`bo_nguon_id`) REFERENCES `bo_the` (`id`),
  CONSTRAINT `fk_yccx_bo_the` FOREIGN KEY (`bo_the_id`) REFERENCES `bo_the` (`id`),
  CONSTRAINT `fk_yccx_nguoi_gui` FOREIGN KEY (`nguoi_gui_id`) REFERENCES `nguoi_dung` (`id`),
  CONSTRAINT `fk_yccx_nguoi_xu_ly` FOREIGN KEY (`nguoi_xu_ly_id`) REFERENCES `nguoi_dung` (`id`),
  CONSTRAINT `ck_yccx_nguoi_duyet` CHECK ((`nguoi_duyet` in (_utf8mb4'TAC_GIA',_utf8mb4'ADMIN'))),
  CONSTRAINT `ck_yccx_trang_thai` CHECK ((`trang_thai` in (_utf8mb4'CHO_DUYET',_utf8mb4'DA_DUYET',_utf8mb4'TU_CHOI',_utf8mb4'HET_HAN',_utf8mb4'DA_RUT',_utf8mb4'THU_HOI')))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;
DROP TABLE IF EXISTS `yeu_cau_luu_the_ai`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `yeu_cau_luu_the_ai` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `nguoi_dung_id` bigint NOT NULL,
  `idempotency_key` varchar(128) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
  `yeu_cau_ai_id` bigint NOT NULL,
  `bo_the_id` bigint DEFAULT NULL,
  `request_hash` varchar(64) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
  `response_json` json DEFAULT NULL,
  `hoan_tat_at` datetime(3) DEFAULT NULL,
  `created_at` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updated_at` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_yeu_cau_luu_the_ai_nguoi_key` (`nguoi_dung_id`,`idempotency_key`),
  KEY `fk_yeu_cau_luu_the_ai_bo` (`bo_the_id`),
  KEY `idx_yeu_cau_luu_the_ai_yeu_cau` (`yeu_cau_ai_id`),
  CONSTRAINT `fk_yeu_cau_luu_the_ai_bo` FOREIGN KEY (`bo_the_id`) REFERENCES `bo_the` (`id`),
  CONSTRAINT `fk_yeu_cau_luu_the_ai_nguoi` FOREIGN KEY (`nguoi_dung_id`) REFERENCES `nguoi_dung` (`id`),
  CONSTRAINT `fk_yeu_cau_luu_the_ai_yeu_cau` FOREIGN KEY (`yeu_cau_ai_id`) REFERENCES `yeu_cau_ai` (`id`),
  CONSTRAINT `ck_yeu_cau_luu_the_ai_hash` CHECK (regexp_like(`request_hash`,_ascii'^[0-9a-f]{64}$')),
  CONSTRAINT `ck_yeu_cau_luu_the_ai_ket_qua` CHECK ((((`bo_the_id` is null) and (`response_json` is null) and (`hoan_tat_at` is null)) or ((`bo_the_id` is not null) and (`response_json` is not null) and (`hoan_tat_at` is not null) and (json_type(`response_json`) = _utf8mb4'OBJECT')))),
  CONSTRAINT `ck_yeu_cau_luu_the_ai_key` CHECK ((char_length(`idempotency_key`) between 1 and 128))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;
DROP TABLE IF EXISTS `yeu_cau_nhap_csv`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `yeu_cau_nhap_csv` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `nguoi_dung_id` bigint NOT NULL,
  `idempotency_key` varchar(128) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
  `import_id` varchar(36) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
  `bo_the_id` bigint NOT NULL,
  `request_hash` varchar(64) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
  `response_json` json DEFAULT NULL,
  `hoan_tat_at` datetime(3) DEFAULT NULL,
  `created_at` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updated_at` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_yeu_cau_nhap_csv_nguoi_key` (`nguoi_dung_id`,`idempotency_key`),
  UNIQUE KEY `uk_yeu_cau_nhap_csv_nguoi_import` (`nguoi_dung_id`,`import_id`),
  KEY `fk_yeu_cau_nhap_csv_bo_the` (`bo_the_id`),
  CONSTRAINT `fk_yeu_cau_nhap_csv_bo_the` FOREIGN KEY (`bo_the_id`) REFERENCES `bo_the` (`id`),
  CONSTRAINT `fk_yeu_cau_nhap_csv_nguoi_dung` FOREIGN KEY (`nguoi_dung_id`) REFERENCES `nguoi_dung` (`id`),
  CONSTRAINT `ck_yeu_cau_nhap_csv_hash` CHECK (regexp_like(`request_hash`,_utf8mb4'^[0-9a-f]{64}$')),
  CONSTRAINT `ck_yeu_cau_nhap_csv_import` CHECK ((char_length(`import_id`) = 36)),
  CONSTRAINT `ck_yeu_cau_nhap_csv_ket_qua` CHECK ((((`response_json` is null) and (`hoan_tat_at` is null)) or ((`response_json` is not null) and (`hoan_tat_at` is not null) and (json_type(`response_json`) = _utf8mb4'OBJECT')))),
  CONSTRAINT `ck_yeu_cau_nhap_csv_key` CHECK ((char_length(`idempotency_key`) between 1 and 128))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;
DROP TABLE IF EXISTS `yeu_cau_sao_chep_bo`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `yeu_cau_sao_chep_bo` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `nguoi_dung_id` bigint NOT NULL,
  `idempotency_key` varchar(128) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
  `bo_nguon_id` bigint NOT NULL,
  `bo_ket_qua_id` bigint DEFAULT NULL,
  `response_json` json DEFAULT NULL,
  `hoan_tat_at` datetime(3) DEFAULT NULL,
  `created_at` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updated_at` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_yeu_cau_sao_chep_bo_nguoi_key` (`nguoi_dung_id`,`idempotency_key`),
  KEY `fk_yeu_cau_sao_chep_bo_nguon` (`bo_nguon_id`),
  KEY `fk_yeu_cau_sao_chep_bo_ket_qua` (`bo_ket_qua_id`),
  CONSTRAINT `fk_yeu_cau_sao_chep_bo_ket_qua` FOREIGN KEY (`bo_ket_qua_id`) REFERENCES `bo_the` (`id`),
  CONSTRAINT `fk_yeu_cau_sao_chep_bo_nguoi_dung` FOREIGN KEY (`nguoi_dung_id`) REFERENCES `nguoi_dung` (`id`),
  CONSTRAINT `fk_yeu_cau_sao_chep_bo_nguon` FOREIGN KEY (`bo_nguon_id`) REFERENCES `bo_the` (`id`),
  CONSTRAINT `ck_yeu_cau_sao_chep_bo_ket_qua` CHECK ((((`bo_ket_qua_id` is null) and (`response_json` is null) and (`hoan_tat_at` is null)) or ((`bo_ket_qua_id` is not null) and (`response_json` is not null) and (`hoan_tat_at` is not null) and (json_type(`response_json`) = _utf8mb4'OBJECT')))),
  CONSTRAINT `ck_yeu_cau_sao_chep_bo_key` CHECK ((char_length(`idempotency_key`) between 1 and 128))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;
DROP TABLE IF EXISTS `yeu_cau_xoa_du_lieu`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `yeu_cau_xoa_du_lieu` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `nguoi_dung_id` bigint NOT NULL,
  `pham_vi` varchar(20) NOT NULL,
  `trang_thai` varchar(20) NOT NULL,
  `ket_qua_json` json DEFAULT NULL,
  `ma_loi` varchar(50) DEFAULT NULL,
  `yeu_cau_at` datetime(3) NOT NULL,
  `hoan_tat_at` datetime(3) DEFAULT NULL,
  `nguoi_dung_dang_xu_ly` bigint GENERATED ALWAYS AS ((case when (`trang_thai` in (_utf8mb4'CHO_XU_LY',_utf8mb4'DANG_XU_LY')) then `nguoi_dung_id` end)) STORED,
  `created_at` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updated_at` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `version` bigint NOT NULL DEFAULT '0',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_yeu_cau_xoa_dang_xu_ly` (`nguoi_dung_dang_xu_ly`),
  KEY `ix_yeu_cau_xoa_nguoi` (`nguoi_dung_id`,`yeu_cau_at`),
  CONSTRAINT `fk_yeu_cau_xoa_nguoi` FOREIGN KEY (`nguoi_dung_id`) REFERENCES `nguoi_dung` (`id`),
  CONSTRAINT `ck_yeu_cau_xoa_pham_vi` CHECK ((`pham_vi` = _utf8mb4'TAI_KHOAN')),
  CONSTRAINT `ck_yeu_cau_xoa_trang_thai` CHECK ((`trang_thai` in (_utf8mb4'CHO_XU_LY',_utf8mb4'DANG_XU_LY',_utf8mb4'HOAN_TAT',_utf8mb4'LOI')))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;
/*!40103 SET TIME_ZONE=@OLD_TIME_ZONE */;

/*!40101 SET SQL_MODE=@OLD_SQL_MODE */;
/*!40014 SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS */;
/*!40014 SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
/*!40111 SET SQL_NOTES=@OLD_SQL_NOTES */;

