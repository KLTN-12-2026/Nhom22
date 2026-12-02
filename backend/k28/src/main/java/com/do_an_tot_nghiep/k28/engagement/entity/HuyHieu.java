package com.do_an_tot_nghiep.k28.engagement.entity;

import com.do_an_tot_nghiep.k28.common.entity.BaseEntity;
import com.do_an_tot_nghiep.k28.engagement.entity.enums.LoaiDieuKienHuyHieu;
import com.do_an_tot_nghiep.k28.engagement.entity.enums.BieuTuong;
import com.do_an_tot_nghiep.k28.engagement.entity.enums.MauSac;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Version;
import lombok.AccessLevel;
import lombok.Getter;
import lombok.NoArgsConstructor;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;

@Entity
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class HuyHieu extends BaseEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String ma;

    @Column(nullable = false)
    private String ten;

    @Column(nullable = false)
    private String moTa;

    @Enumerated(EnumType.STRING)
    @JdbcTypeCode(SqlTypes.VARCHAR)
    @Column(nullable = false)
    private LoaiDieuKienHuyHieu loaiDieuKien;

    private int nguong;

    private int thuTu;

    private boolean hoatDong;

    @Enumerated(EnumType.STRING)
    @JdbcTypeCode(SqlTypes.VARCHAR)
    private BieuTuong bieuTuong;

    @Enumerated(EnumType.STRING)
    @JdbcTypeCode(SqlTypes.VARCHAR)
    private MauSac mauSac;

    @Version
    private Long version;

    public static HuyHieu create(String ma, String ten, String moTa, LoaiDieuKienHuyHieu loaiDieuKien, int nguong, int thuTu, boolean hoatDong) {
        HuyHieu row = new HuyHieu();
        row.ma = ma;
        row.update(ten, moTa, loaiDieuKien, nguong, thuTu, hoatDong);
        return row;
    }

    public void update(String ten, String moTa, LoaiDieuKienHuyHieu loaiDieuKien, int nguong, int thuTu, boolean hoatDong) {
        this.ten = ten;
        this.moTa = moTa;
        this.loaiDieuKien = loaiDieuKien;
        this.nguong = nguong;
        this.thuTu = thuTu;
        this.hoatDong = hoatDong;
    }

    public void changeLook(BieuTuong bieuTuong, MauSac mauSac) {
        this.bieuTuong = bieuTuong;
        this.mauSac = mauSac;
    }
}
