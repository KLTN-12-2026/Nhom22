package com.do_an_tot_nghiep.k28.ai.entity;

import com.do_an_tot_nghiep.k28.ai.entity.enums.VaiHoiThoai;
import com.do_an_tot_nghiep.k28.common.entity.BaseEntity;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import lombok.AccessLevel;
import lombok.Getter;
import lombok.NoArgsConstructor;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;

@Entity
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class LuotHoiThoai extends BaseEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, updatable = false)
    private Long hoiThoaiId;

    @Column(nullable = false, updatable = false)
    private int thuTu;

    @Enumerated(EnumType.STRING)
    @JdbcTypeCode(SqlTypes.VARCHAR)
    @Column(nullable = false, updatable = false, length = 10)
    private VaiHoiThoai vai;

    @Column(nullable = false, updatable = false, length = 1000)
    private String noiDung;

    @Column(updatable = false, length = 1000)
    private String nhanXet;

    @Column(updatable = false, columnDefinition = "json")
    private String tuDaDung;

    @Column(updatable = false, columnDefinition = "json")
    private String tuDungSai;

    @Column(updatable = false, columnDefinition = "json")
    private String nhiemVuDat;

    private Long yeuCauAiId;

    public static LuotHoiThoai nguoiHoc(Long hoiThoaiId, int thuTu, String noiDung) {
        return of(hoiThoaiId, thuTu, VaiHoiThoai.NGUOI_HOC, noiDung, null, null, null);
    }

    public static LuotHoiThoai ai(Long hoiThoaiId, int thuTu, String noiDung, String nhanXet, String tuDaDung,
                                  String tuDungSai, String nhiemVuDat, Long yeuCauAiId) {
        LuotHoiThoai luot = of(hoiThoaiId, thuTu, VaiHoiThoai.AI, noiDung, nhanXet, tuDaDung, yeuCauAiId);
        luot.tuDungSai = tuDungSai;
        luot.nhiemVuDat = nhiemVuDat;
        return luot;
    }

    private static LuotHoiThoai of(Long hoiThoaiId, int thuTu, VaiHoiThoai vai, String noiDung, String nhanXet,
                                   String tuDaDung, Long yeuCauAiId) {
        LuotHoiThoai luot = new LuotHoiThoai();
        luot.hoiThoaiId = hoiThoaiId;
        luot.thuTu = thuTu;
        luot.vai = vai;
        luot.noiDung = noiDung;
        luot.nhanXet = nhanXet;
        luot.tuDaDung = tuDaDung;
        luot.yeuCauAiId = yeuCauAiId;
        return luot;
    }
}
