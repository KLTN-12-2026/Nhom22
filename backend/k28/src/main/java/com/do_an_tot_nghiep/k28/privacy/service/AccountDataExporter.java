package com.do_an_tot_nghiep.k28.privacy.service;

import java.math.BigInteger;
import java.sql.ResultSet;
import java.sql.ResultSetMetaData;
import java.sql.SQLException;
import java.sql.Timestamp;
import java.sql.Types;
import java.time.LocalDateTime;
import java.time.ZoneOffset;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import lombok.RequiredArgsConstructor;
import org.springframework.jdbc.core.namedparam.MapSqlParameterSource;
import org.springframework.jdbc.core.namedparam.NamedParameterJdbcTemplate;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;
import tools.jackson.core.JacksonException;
import tools.jackson.databind.json.JsonMapper;

@Component
@RequiredArgsConstructor
public class AccountDataExporter {

    public static final int MAX_ROWS = 20_000;

    static final List<Section> SECTIONS = List.of(
            new Section("taiKhoan", """
                    SELECT id, email, ten_hien_thi, trang_thai, mui_gio, email_xac_thuc_at, dang_nhap_cuoi_at,
                           created_at, updated_at
                    FROM nguoi_dung WHERE id = :u
                    """),
            new Section("dangNhapLienKet", """
                    SELECT nha_cung_cap, email, created_at FROM danh_tinh_oauth WHERE nguoi_dung_id = :u
                    """),
            new Section("hoSoHocTap", """
                    SELECT trinh_do, muc_tieu, phut_moi_ngay, tu_moi_moi_ngay, da_hoan_tat_khoi_dau, created_at, updated_at
                    FROM ho_so_hoc_tap WHERE nguoi_dung_id = :u
                    """),
            new Section("caiDatRiengTu", """
                    SELECT cong_khai_hoat_dong, tham_gia_xep_hang, updated_at FROM cai_dat_rieng_tu WHERE nguoi_dung_id = :u
                    """),
            new Section("caiDatThongBao", """
                    SELECT nhan_trong_ung_dung, nhan_email, nhac_hoc, gio_nhac, updated_at
                    FROM cai_dat_thong_bao WHERE nguoi_dung_id = :u
                    """),
            new Section("boThe", """
                    SELECT id, ten, mo_ta, trinh_do, muc_tieu, quyen_truy_cap, trang_thai_kiem_duyet, bo_nguon_id,
                           chu_de_id, created_at, updated_at
                    FROM bo_the WHERE chu_so_huu_id = :u AND xoa_at IS NULL ORDER BY id
                    """),
            new Section("theTuVung", """
                    SELECT c.id, c.bo_the_id, c.tu, c.tu_loai, c.nghia_vi, c.phien_am, c.vi_du_en, c.dich_vi, c.vi_du_them, c.do_kho,
                           c.nguon, c.created_at, c.updated_at
                    FROM the_tu_vung c JOIN bo_the b ON b.id = c.bo_the_id
                    WHERE b.chu_so_huu_id = :u AND b.xoa_at IS NULL AND c.xoa_at IS NULL ORDER BY c.id
                    """),
            new Section("tienDoThe", """
                    SELECT the_id, chieu_hoc, trang_thai, buoc_hoc, ef, khoang_on_ngay, chuoi_thanh_cong, so_lan_quen,
                           han_on_at, updated_at
                    FROM tien_do_the WHERE nguoi_dung_id = :u ORDER BY id
                    """),
            new Section("lichSuOn", """
                    SELECT h.id, t.the_id, t.chieu_hoc, h.phien_id, h.danh_gia, h.thoi_gian, h.cau_tra_loi, h.tu_nhan_dung,
                           h.created_at
                    FROM lich_su_on h JOIN tien_do_the t ON t.id = h.tien_do_id
                    WHERE h.nguoi_dung_id = :u ORDER BY h.id
                    """),
            new Section("keoLichOn", """
                    SELECT t.the_id, t.chieu_hoc, k.han_cu, k.han_moi, k.khoang_cu, k.created_at
                    FROM keo_lich_on k JOIN tien_do_the t ON t.id = k.tien_do_id
                    WHERE k.nguoi_dung_id = :u ORDER BY k.id
                    """),
            new Section("phienHoc", """
                    SELECT id, bo_the_id, chieu_hoc, che_do, trang_thai, bat_dau_at, ket_thuc_at
                    FROM phien_hoc WHERE nguoi_dung_id = :u ORDER BY id
                    """),
            new Section("suDungHocNgay", """
                    SELECT ngay_dia_phuong, so_the_moi, so_luot_hop_le, diem FROM su_dung_hoc_ngay
                    WHERE nguoi_dung_id = :u ORDER BY ngay_dia_phuong
                    """),
            new Section("baiLuyen", """
                    SELECT id, loai_bai, bo_the_id, nguon, so_cau_yeu_cau, la_luyen_lai, created_at
                    FROM bai_luyen WHERE nguoi_dung_id = :u ORDER BY id
                    """),
            new Section("lanLamBai", """
                    SELECT id, bai_id, so_cau_dung, tong_so_cau, diem, thoi_gian, nop_at
                    FROM lan_lam_bai WHERE nguoi_dung_id = :u ORDER BY id
                    """),
            new Section("loiHocTap", """
                    SELECT id, the_id, nhom_loi, nguon_su_kien, su_kien_id, bang_chung_json, created_at
                    FROM loi_hoc_tap WHERE nguoi_dung_id = :u ORDER BY id
                    """),
            new Section("soTayTuKho", """
                    SELECT the_id, ghi_chu, danh_dau_thu_cong, an_tu_at, created_at, updated_at
                    FROM so_tay_tu_kho WHERE nguoi_dung_id = :u ORDER BY id
                    """),
            new Section("capTuDeNham", """
                    SELECT the_1_id, the_2_id, so_lan_nham, lan_cuoi_at FROM cap_tu_de_nham
                    WHERE nguoi_dung_id = :u ORDER BY id
                    """),
            new Section("mucTieuThi", """
                    SELECT ky_thi, diem_muc_tieu, ngay_thi, so_tu_muc_tieu, created_at, updated_at
                    FROM muc_tieu_thi WHERE nguoi_dung_id = :u
                    """),
            new Section("ketQuaPhatAm", """
                    SELECT id, the_id, van_ban_mau, ngon_ngu, nha_cung_cap, mo_phong, trang_thai, chi_so_json,
                           thoi_luong_ghi_ms, tep_ghi_am_id, created_at
                    FROM ket_qua_phat_am WHERE nguoi_dung_id = :u ORDER BY id
                    """),
            new Section("diemAmVi", """
                    SELECT ket_qua_id, the_id, tu, am_vi, do_chinh_xac, created_at
                    FROM diem_am_vi WHERE nguoi_dung_id = :u ORDER BY id
                    """),
            new Section("yeuCauAi", """
                    SELECT id, loai, trang_thai, ket_qua_json, nha_cung_cap, model, created_at
                    FROM yeu_cau_ai WHERE nguoi_dung_id = :u ORDER BY id
                    """),
            new Section("hoiThoaiAi", """
                    SELECT id, chu_de, tu_muc_tieu, so_luot, created_at, updated_at
                    FROM hoi_thoai_ai WHERE nguoi_dung_id = :u ORDER BY id
                    """),
            new Section("luotHoiThoai", """
                    SELECT l.hoi_thoai_id, l.thu_tu, l.vai, l.noi_dung, l.nhan_xet, l.tu_da_dung, l.created_at
                    FROM luot_hoi_thoai l JOIN hoi_thoai_ai h ON h.id = l.hoi_thoai_id
                    WHERE h.nguoi_dung_id = :u ORDER BY l.hoi_thoai_id, l.thu_tu
                    """),
            new Section("diemThuong", """
                    SELECT loai_su_kien, su_kien_id, diem_goc, so_diem, ngay_dia_phuong, created_at
                    FROM so_diem_thuong WHERE nguoi_dung_id = :u ORDER BY id
                    """),
            new Section("huyHieu", """
                    SELECT huy_hieu_id, nhan_at FROM nguoi_dung_huy_hieu WHERE nguoi_dung_id = :u ORDER BY id
                    """),
            new Section("thuThach", """
                    SELECT thu_thach_id, tuan_bat_dau, gia_tri, hoan_thanh_at FROM tien_do_thu_thach
                    WHERE nguoi_dung_id = :u ORDER BY id
                    """),
            new Section("khoiPhucChuoi", """
                    SELECT ngay, thang, created_at FROM khoi_phuc_chuoi WHERE nguoi_dung_id = :u ORDER BY id
                    """),
            new Section("thongBao", """
                    SELECT loai, tieu_de, noi_dung, lien_ket, da_doc_at, created_at
                    FROM thong_bao WHERE nguoi_dung_id = :u ORDER BY id
                    """),
            new Section("boYeuThich", """
                    SELECT bo_the_id, created_at FROM bo_yeu_thich WHERE nguoi_dung_id = :u
                    """),
            new Section("chuDeYeuThich", """
                    SELECT chu_de_id, created_at FROM chu_de_yeu_thich WHERE nguoi_dung_id = :u
                    """),
            new Section("suDungDichVu", """
                    SELECT ngay, loai, so_dung FROM su_dung_dich_vu WHERE nguoi_dung_id = :u ORDER BY ngay, loai
                    """),
            new Section("dangKyGoi", """
                    SELECT goi_ma, nguon, trang_thai, bat_dau_at, het_han_at, huy_at FROM dang_ky_goi
                    WHERE nguoi_dung_id = :u ORDER BY id
                    """),
            new Section("giaoDichThanhToan", """
                    SELECT ma_don, goi_ma, chu_ky, so_tien, gia_goc, giam_gia, khau_tru, ma_khuyen_mai, cong,
                           trang_thai, tao_at, hoan_tat_at
                    FROM giao_dich_thanh_toan WHERE nguoi_dung_id = :u ORDER BY id
                    """),
            new Section("xacMinhHocSinhSinhVien", """
                    SELECT phuong_thuc, ten_truong, trang_thai, ly_do_tu_choi, het_han_at, created_at
                    FROM xac_minh_hssv WHERE nguoi_dung_id = :u ORDER BY id
                    """),
            new Section("phieuHoTro", """
                    SELECT id, tieu_de, mo_ta, loai_van_de, do_uu_tien, trang_thai, created_at, updated_at
                    FROM phieu_ho_tro WHERE nguoi_dung_id = :u ORDER BY id
                    """),
            new Section("phanHoiPhieuHoTro", """
                    SELECT r.phieu_id, r.noi_dung, r.hanh_dong, r.created_at
                    FROM phan_hoi_phieu_ho_tro r JOIN phieu_ho_tro p ON p.id = r.phieu_id
                    WHERE p.nguoi_dung_id = :u ORDER BY r.id
                    """),
            new Section("baoCaoDaGui", """
                    SELECT loai_doi_tuong, doi_tuong_id, ly_do, mo_ta, trang_thai, created_at
                    FROM bao_cao_noi_dung WHERE nguoi_bao_cao_id = :u ORDER BY id
                    """),
            new Section("yeuCauCongKhai", """
                    SELECT bo_the_id, bo_nguon_id, trang_thai, loi_nhan, ly_do, created_at, xu_ly_at
                    FROM yeu_cau_cong_khai WHERE nguoi_gui_id = :u ORDER BY id
                    """),
            new Section("thietBiNhanNhac", """
                    SELECT endpoint, created_at FROM dang_ky_day WHERE nguoi_dung_id = :u ORDER BY id
                    """),
            new Section("tepTin", """
                    SELECT id, mime_type, kich_thuoc, loai, trang_thai_xoa, created_at
                    FROM tep_tin WHERE chu_so_huu_id = :u AND trang_thai_xoa = 'CON_HIEU_LUC' ORDER BY id
                    """));

    private final NamedParameterJdbcTemplate jdbc;
    private final JsonMapper json;

    @Transactional(readOnly = true)
    public Export export(Long userId) {
        MapSqlParameterSource u = new MapSqlParameterSource("u", userId);
        Map<String, List<Map<String, Object>>> data = new LinkedHashMap<>();
        Map<String, Integer> soDong = new LinkedHashMap<>();
        List<String> catBot = new ArrayList<>();
        for (Section section : SECTIONS) {
            List<Map<String, Object>> rows = jdbc.query(section.sql() + " LIMIT " + (MAX_ROWS + 1), u,
                    (rs, i) -> row(rs));
            if (rows.size() > MAX_ROWS) {
                rows = rows.subList(0, MAX_ROWS);
                catBot.add(section.ten());
            }
            data.put(section.ten(), rows);
            soDong.put(section.ten(), rows.size());
        }
        return new Export(data, soDong, catBot);
    }

    private Map<String, Object> row(ResultSet rs) throws SQLException {
        ResultSetMetaData meta = rs.getMetaData();
        Map<String, Object> row = new LinkedHashMap<>();
        for (int i = 1; i <= meta.getColumnCount(); i++) {
            row.put(camel(meta.getColumnLabel(i)), value(rs, i, meta));
        }
        return row;
    }

    private Object value(ResultSet rs, int i, ResultSetMetaData meta) throws SQLException {
        Object value = rs.getObject(i);
        if (value == null) {
            return null;
        }
        if ("JSON".equalsIgnoreCase(meta.getColumnTypeName(i))) {
            try {
                return json.readTree(value.toString());
            } catch (JacksonException e) {
                return value.toString();
            }
        }
        if (meta.getColumnType(i) == Types.TIMESTAMP || value instanceof Timestamp || value instanceof LocalDateTime) {
            LocalDateTime local = rs.getObject(i, LocalDateTime.class);
            return local == null ? null : local.toInstant(ZoneOffset.UTC);
        }
        if (value instanceof java.sql.Date date) {
            return date.toLocalDate();
        }
        if (value instanceof java.sql.Time time) {
            return time.toLocalTime();
        }
        if (value instanceof Long || value instanceof BigInteger) {
            return value.toString();
        }
        return value;
    }

    static String camel(String column) {
        StringBuilder out = new StringBuilder(column.length());
        boolean upper = false;
        for (char c : column.toLowerCase().toCharArray()) {
            if (c == '_') {
                upper = true;
            } else if (upper) {
                out.append(Character.toUpperCase(c));
                upper = false;
            } else {
                out.append(c);
            }
        }
        return out.toString();
    }

    record Section(String ten, String sql) {
    }

    public record Export(Map<String, List<Map<String, Object>>> data, Map<String, Integer> soDong,
                         List<String> catBot) {
    }
}
