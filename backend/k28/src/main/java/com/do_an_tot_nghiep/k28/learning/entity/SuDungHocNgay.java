package com.do_an_tot_nghiep.k28.learning.entity;

import com.do_an_tot_nghiep.k28.common.entity.BaseEntity;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Version;
import java.time.LocalDate;
import lombok.AccessLevel;
import lombok.Getter;
import lombok.NoArgsConstructor;

@Entity
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class SuDungHocNgay extends BaseEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private Long nguoiDungId;

    @Column(nullable = false)
    private LocalDate ngayDiaPhuong;

    private int soTheMoi;

    private int soLuotHopLe;

    private int diem;

    @Version
    private Long version;

    public void record(boolean theMoiVatLy, boolean hopLe) {
        if (hopLe) {
            this.soLuotHopLe++;
        }
        if (theMoiVatLy) {
            this.soTheMoi++;
        }
    }

    public int addPoints(int requested, int cap) {
        int granted = Math.max(0, Math.min(requested, cap - this.diem));
        this.diem += granted;
        return granted;
    }
}
