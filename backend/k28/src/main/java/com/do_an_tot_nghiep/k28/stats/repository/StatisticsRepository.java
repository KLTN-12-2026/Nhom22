package com.do_an_tot_nghiep.k28.stats.repository;

import com.do_an_tot_nghiep.k28.learning.entity.LichSuOn;
import com.do_an_tot_nghiep.k28.learning.entity.enums.TrangThaiTienDo;
import java.time.Instant;
import java.util.Collection;
import java.util.List;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.Repository;
import org.springframework.data.repository.query.Param;

public interface StatisticsRepository extends Repository<LichSuOn, Long> {

    @Query("""
            select count(b) > 0
            from BoThe b
            where b.id = :id
              and b.chuSoHuuId = :userId
              and b.xoaAt is null
            """)
    boolean ownsDeck(@Param("userId") Long userId, @Param("id") Long id);

    @Query("""
            select new com.do_an_tot_nghiep.k28.stats.repository.ReviewStatRow(l.createdAt, t.theId, l.danhGia)
            from LichSuOn l
            join TienDoThe t on t.id = l.tienDoId
            join TheTuVung c on c.id = t.theId
            where l.nguoiDungId = :userId
              and l.createdAt >= :batDau
              and l.createdAt < :ketThuc
              and (:boTheId is null or c.boTheId = :boTheId)
            """)
    List<ReviewStatRow> reviews(
            @Param("userId") Long userId,
            @Param("batDau") Instant batDau,
            @Param("ketThuc") Instant ketThuc,
            @Param("boTheId") Long boTheId
    );

    @Query("""
            select l.createdAt
            from LichSuOn l
            where l.nguoiDungId = :userId
              and l.createdAt >= :batDau
              and l.createdAt < :ketThuc
            """)
    List<Instant> reviewTimes(
            @Param("userId") Long userId,
            @Param("batDau") Instant batDau,
            @Param("ketThuc") Instant ketThuc
    );

    @Query("""
            select y.xuLyAt
            from YeuCauCongKhai y
            where y.nguoiGuiId = :userId
              and y.trangThai = com.do_an_tot_nghiep.k28.content.entity.enums.TrangThaiYeuCauCongKhai.DA_DUYET
              and y.xuLyAt >= :batDau
              and y.xuLyAt < :ketThuc
            """)
    List<Instant> approvedPublishTimes(
            @Param("userId") Long userId,
            @Param("batDau") Instant batDau,
            @Param("ketThuc") Instant ketThuc
    );

    @Query("""
            select new com.do_an_tot_nghiep.k28.stats.repository.AttemptStatRow(a.nopAt, a.soCauDung, a.tongSoCau)
            from LanLamBai a
            join BaiLuyen b on b.id = a.baiId
            where a.nguoiDungId = :userId
              and a.nopAt >= :batDau
              and a.nopAt < :ketThuc
              and (:boTheId is null or b.boTheId = :boTheId)
            """)
    List<AttemptStatRow> attempts(
            @Param("userId") Long userId,
            @Param("batDau") Instant batDau,
            @Param("ketThuc") Instant ketThuc,
            @Param("boTheId") Long boTheId
    );

    @Query("""
            select new com.do_an_tot_nghiep.k28.stats.repository.SkillCountRow(
                q.loaiCau, b.laLuyenLai, count(r), sum(case when r.dung = true then 1 else 0 end))
            from TraLoiBaiLuyen r
            join LanLamBai a on a.id = r.lanLamId
            join CauHoiBaiLuyen q on q.id = r.cauHoiId
            join BaiLuyen b on b.id = a.baiId
            left join TheTuVung c on c.id = q.theId
            where a.nguoiDungId = :userId
              and (:boTheId is null
                   or c.boTheId = :boTheId
                   or (q.theId is null and b.boTheId = :boTheId))
            group by q.loaiCau, b.laLuyenLai
            """)
    List<SkillCountRow> skillCounts(@Param("userId") Long userId, @Param("boTheId") Long boTheId);

    @Query(value = """
            select x.loai_cau as loaiCau, x.dung as dung, x.thu_tu as thuTu
            from (
                select q.loai_cau,
                       r.dung,
                       row_number() over (order by a.nop_at desc, r.id desc) as thu_tu,
                       row_number() over (partition by q.loai_cau order by a.nop_at desc, r.id desc) as rn
                from tra_loi_bai_luyen r
                join lan_lam_bai a on a.id = r.lan_lam_id
                join cau_hoi_bai_luyen q on q.id = r.cau_hoi_id
                join bai_luyen b on b.id = a.bai_id
                left join the_tu_vung c on c.id = q.the_id
                where a.nguoi_dung_id = :userId
                  and (:boTheId is null
                       or c.bo_the_id = :boTheId
                       or (q.the_id is null and b.bo_the_id = :boTheId))
            ) x
            where x.rn <= :window
            order by x.thu_tu
            """, nativeQuery = true)
    List<SkillAnswerRow> recentAnswers(
            @Param("userId") Long userId,
            @Param("boTheId") Long boTheId,
            @Param("window") int window
    );

    @Query(value = """
            select count(*)
            from (
                select t.the_id, min(l.created_at) as dau_tien
                from lich_su_on l
                join tien_do_the t on t.id = l.tien_do_id
                join the_tu_vung c on c.id = t.the_id
                where l.nguoi_dung_id = :userId
                  and (:boTheId is null or c.bo_the_id = :boTheId)
                group by t.the_id
            ) x
            where x.dau_tien >= :batDau
              and x.dau_tien < :ketThuc
            """, nativeQuery = true)
    long countNewCards(@Param("userId") Long userId, @Param("batDau") Instant batDau,
                       @Param("ketThuc") Instant ketThuc, @Param("boTheId") Long boTheId);

    @Query("""
            select new com.do_an_tot_nghiep.k28.stats.repository.CardStateCountRow(
                t.trangThai, count(t), sum(case when t.khoangOnNgay >= :nguong then 1 else 0 end))
            from TienDoThe t
            join TheTuVung c on c.id = t.theId
            join BoThe b on b.id = c.boTheId
            where t.nguoiDungId = :userId
              and b.chuSoHuuId = :userId
              and c.xoaAt is null
              and b.xoaAt is null
              and (:boTheId is null or c.boTheId = :boTheId)
            group by t.trangThai
            """)
    List<CardStateCountRow> cardStates(@Param("userId") Long userId, @Param("boTheId") Long boTheId,
                                       @Param("nguong") int nguong);

    @Query("""
            select count(c)
            from TheTuVung c
            join BoThe b on b.id = c.boTheId
            where b.chuSoHuuId = :userId
              and c.xoaAt is null
              and b.xoaAt is null
              and (:boTheId is null or c.boTheId = :boTheId)
            """)
    long countCards(@Param("userId") Long userId, @Param("boTheId") Long boTheId);

    @Query("""
            select t.hanOnAt
            from TienDoThe t
            join TheTuVung c on c.id = t.theId
            join BoThe b on b.id = c.boTheId
            where t.nguoiDungId = :userId
              and t.trangThai in :trangThais
              and t.hanOnAt < :ketThuc
              and b.chuSoHuuId = :userId
              and c.xoaAt is null
              and b.xoaAt is null
              and (:boTheId is null or c.boTheId = :boTheId)
            """)
    List<Instant> dueBefore(@Param("userId") Long userId, @Param("boTheId") Long boTheId,
                            @Param("trangThais") Collection<TrangThaiTienDo> trangThais,
                            @Param("ketThuc") Instant ketThuc);

    @Query("""
            select new com.do_an_tot_nghiep.k28.stats.repository.ForgottenCardRow(
                c.id, c.tu, c.nghiaVi, b.id, b.ten, sum(t.soLanQuen))
            from TienDoThe t
            join TheTuVung c on c.id = t.theId
            join BoThe b on b.id = c.boTheId
            where t.nguoiDungId = :userId
              and b.chuSoHuuId = :userId
              and c.xoaAt is null
              and b.xoaAt is null
              and (:boTheId is null or c.boTheId = :boTheId)
            group by c.id, c.tu, c.nghiaVi, b.id, b.ten
            having sum(t.soLanQuen) > 0
            order by sum(t.soLanQuen) desc, c.id desc
            """)
    List<ForgottenCardRow> forgottenCards(@Param("userId") Long userId, @Param("boTheId") Long boTheId,
                                          Pageable pageable);

    @Query("""
            select new com.do_an_tot_nghiep.k28.stats.repository.SkillCountRow(
                q.loaiCau, b.laLuyenLai, count(r), sum(case when r.dung = true then 1 else 0 end))
            from TraLoiBaiLuyen r
            join LanLamBai a on a.id = r.lanLamId
            join CauHoiBaiLuyen q on q.id = r.cauHoiId
            join BaiLuyen b on b.id = a.baiId
            where a.nguoiDungId = :userId
              and a.nopAt >= :batDau
              and a.nopAt < :ketThuc
            group by q.loaiCau, b.laLuyenLai
            """)
    List<SkillCountRow> skillCountsBetween(@Param("userId") Long userId, @Param("batDau") Instant batDau,
                                           @Param("ketThuc") Instant ketThuc);

    @Query(value = """
            select c.id as theId, c.tu as tu, b.id as boTheId, b.ten as tenBo,
                   sum(x.sai) as soLanSai, count(*) as soLuot
            from (
                select t.the_id, case when l.danh_gia = 'QUEN' then 1 else 0 end as sai
                from lich_su_on l
                join tien_do_the t on t.id = l.tien_do_id
                where l.nguoi_dung_id = :userId
                  and l.created_at >= :batDau
                  and l.created_at < :ketThuc
                union all
                select q.the_id, case when r.dung then 0 else 1 end
                from tra_loi_bai_luyen r
                join lan_lam_bai a on a.id = r.lan_lam_id
                join cau_hoi_bai_luyen q on q.id = r.cau_hoi_id
                where a.nguoi_dung_id = :userId
                  and a.nop_at >= :batDau
                  and a.nop_at < :ketThuc
                  and q.the_id is not null
            ) x
            join the_tu_vung c on c.id = x.the_id
            join bo_the b on b.id = c.bo_the_id
            where b.chu_so_huu_id = :userId
              and b.xoa_at is null
              and c.xoa_at is null
            group by c.id, c.tu, b.id, b.ten
            having soLanSai > 0
            order by soLanSai desc, soLuot desc, c.id desc
            limit :gioiHan
            """, nativeQuery = true)
    List<HardWordRow> hardWords(@Param("userId") Long userId, @Param("batDau") Instant batDau,
                                @Param("ketThuc") Instant ketThuc, @Param("gioiHan") int gioiHan);
}
