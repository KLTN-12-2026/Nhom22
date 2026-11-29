package com.do_an_tot_nghiep.k28.learning.entity;

import com.do_an_tot_nghiep.k28.common.entity.BaseEntity;
import com.do_an_tot_nghiep.k28.learning.entity.enums.KyThi;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Version;
import java.time.LocalDate;
import lombok.AccessLevel;
import lombok.Getter;
import lombok.NoArgsConstructor;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;

@Entity
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class MucTieuThi extends BaseEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, updatable = false)
    private Long nguoiDungId;

    @Enumerated(EnumType.STRING)
    @JdbcTypeCode(SqlTypes.VARCHAR)
    @Column(nullable = false, length = 10)
    private KyThi kyThi;

    @Column(length = 10)
    private String diemMucTieu;

    @Column(nullable = false)
    private LocalDate ngayThi;

    @Column(nullable = false)
    private int soTuMucTieu;

    @Version
    private Long version;

    public static MucTieuThi moi(Long nguoiDungId) {
        MucTieuThi mucTieu = new MucTieuThi();
        mucTieu.nguoiDungId = nguoiDungId;
        return mucTieu;
    }

    public void datLai(KyThi kyThi, String diemMucTieu, LocalDate ngayThi, int soTuMucTieu) {
        this.kyThi = kyThi;
        this.diemMucTieu = diemMucTieu;
        this.ngayThi = ngayThi;
        this.soTuMucTieu = soTuMucTieu;
    }
}
