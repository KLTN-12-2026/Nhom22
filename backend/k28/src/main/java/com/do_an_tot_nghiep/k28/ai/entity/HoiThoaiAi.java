package com.do_an_tot_nghiep.k28.ai.entity;

import com.do_an_tot_nghiep.k28.common.entity.BaseEntity;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Version;
import lombok.AccessLevel;
import lombok.Getter;
import lombok.NoArgsConstructor;

@Entity
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class HoiThoaiAi extends BaseEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, updatable = false)
    private Long nguoiDungId;

    @Column(nullable = false, length = 100)
    private String chuDe;

    @Column(nullable = false, columnDefinition = "json")
    private String tuMucTieu;

    @Column(nullable = false)
    private int soLuot;

    private Long yeuCauChoId;

    @Version
    private Long version;

    public static HoiThoaiAi moi(Long nguoiDungId, String chuDe, String tuMucTieu) {
        HoiThoaiAi hoiThoai = new HoiThoaiAi();
        hoiThoai.nguoiDungId = nguoiDungId;
        hoiThoai.chuDe = chuDe;
        hoiThoai.tuMucTieu = tuMucTieu;
        return hoiThoai;
    }

    public int luotTiepTheo() {
        soLuot++;
        return soLuot;
    }

    public void choYeuCau(Long yeuCauId) {
        this.yeuCauChoId = yeuCauId;
    }
}
