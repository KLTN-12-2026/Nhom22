package com.do_an_tot_nghiep.k28.speaking.entity;

import com.do_an_tot_nghiep.k28.common.entity.BaseEntity;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import lombok.AccessLevel;
import lombok.Getter;
import lombok.NoArgsConstructor;

@Entity
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class DiemAmVi extends BaseEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, updatable = false)
    private Long nguoiDungId;

    @Column(nullable = false, updatable = false)
    private Long ketQuaId;

    @Column(nullable = false, updatable = false)
    private Long theId;

    @Column(nullable = false, updatable = false, length = 100)
    private String tu;

    @Column(nullable = false, updatable = false, length = 10)
    private String amVi;

    @Column(nullable = false, updatable = false)
    private double doChinhXac;

    public static DiemAmVi of(Long nguoiDungId, Long ketQuaId, Long theId, String tu, String amVi, double doChinhXac) {
        DiemAmVi diem = new DiemAmVi();
        diem.nguoiDungId = nguoiDungId;
        diem.ketQuaId = ketQuaId;
        diem.theId = theId;
        diem.tu = tu;
        diem.amVi = amVi;
        diem.doChinhXac = doChinhXac;
        return diem;
    }
}
