package com.do_an_tot_nghiep.k28.account.entity;

import com.do_an_tot_nghiep.k28.common.entity.BaseEntity;
import jakarta.persistence.Column;
import jakarta.persistence.Convert;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Version;
import java.time.LocalTime;
import java.util.List;
import lombok.AccessLevel;
import lombok.Getter;
import lombok.NoArgsConstructor;

@Getter
@Entity
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class CaiDatThongBao extends BaseEntity {

    public static final List<Integer> MOC_NHAC = List.of(-60, -30, -10, 0, 10, 60);

    @Id
    private Long nguoiDungId;

    @Column(nullable = false)
    private boolean nhanTrongUngDung;

    @Column(nullable = false)
    private boolean nhanEmail;

    @Column(nullable = false)
    private boolean nhacHoc;

    private LocalTime gioNhac;

    @Convert(converter = MocNhacConverter.class)
    @Column(nullable = false, length = 40)
    private List<Integer> mocNhac;

    @Version
    private Long version;

    public static CaiDatThongBao defaultFor(Long nguoiDungId) {
        CaiDatThongBao settings = new CaiDatThongBao();
        settings.nguoiDungId = nguoiDungId;
        settings.nhanTrongUngDung = true;
        settings.nhanEmail = true;
        settings.nhacHoc = false;
        settings.mocNhac = MOC_NHAC;
        return settings;
    }

    public void update(boolean nhanTrongUngDung, boolean nhanEmail, boolean nhacHoc, LocalTime gioNhac,
            List<Integer> mocNhac) {
        this.nhanTrongUngDung = nhanTrongUngDung;
        this.nhanEmail = nhanEmail;
        this.nhacHoc = nhacHoc;
        this.gioNhac = gioNhac;
        if (mocNhac != null) {
            this.mocNhac = MOC_NHAC.stream().filter(mocNhac::contains).toList();
        }
    }
}
