package com.do_an_tot_nghiep.k28.learning.repository;

import com.do_an_tot_nghiep.k28.learning.entity.TienDoThe;
import com.do_an_tot_nghiep.k28.learning.entity.enums.ChieuHoc;
import com.do_an_tot_nghiep.k28.learning.entity.enums.TrangThaiTienDo;
import java.time.Instant;
import java.util.Collection;
import java.util.List;
import java.util.Optional;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface TienDoTheRepository extends JpaRepository<TienDoThe, Long> {

    String NHOM_EN_VI = """
            case when en.id is null or en.trangThai = :moi then 'MOI'
                 when en.trangThai = :tamNgung then 'TAM_NGUNG'
                 when en.hanOnAt < :batDau then 'QUA_HAN'
                 when en.hanOnAt < :ketThuc then 'DEN_HAN'
                 else 'DANG_HOC' end
            """;

    String NHOM_VI_EN = """
            case when vi.id is null or vi.trangThai = :moi then 'MOI'
                 when vi.trangThai = :tamNgung then 'TAM_NGUNG'
                 when vi.hanOnAt < :batDau then 'QUA_HAN'
                 when vi.hanOnAt < :ketThuc then 'DEN_HAN'
                 else 'DANG_HOC' end
            """;

    String DECK_PROGRESS_FROM = """
            from TheTuVung c
            left join TienDoThe en on en.theId = c.id
                and en.nguoiDungId = :userId
                and en.chieuHoc = :enVi
            left join TienDoThe vi on vi.theId = c.id
                and vi.nguoiDungId = :userId
                and vi.chieuHoc = :viEn
            where c.boTheId = :boTheId
              and c.xoaAt is null
              and (:q is null or c.tu like :q escape '!' or c.nghiaVi like :q escape '!')
            """
            + "  and (:nhom is null or (" + NHOM_EN_VI + ") = :nhom or ("
            + NHOM_VI_EN + ") = :nhom) ";

    @Query(
            value = """
                    select new com.do_an_tot_nghiep.k28.learning.repository.DeckProgressRow(
                        c.id, c.tu, c.tuLoai, c.phienAm, c.nghiaVi)
                    """ + DECK_PROGRESS_FROM + "order by c.id",
            countQuery = "select count(c) " + DECK_PROGRESS_FROM
    )
    Page<DeckProgressRow> deckProgress(
            @Param("userId") Long userId,
            @Param("boTheId") Long boTheId,
            @Param("enVi") ChieuHoc enVi,
            @Param("viEn") ChieuHoc viEn,
            @Param("moi") TrangThaiTienDo moi,
            @Param("tamNgung") TrangThaiTienDo tamNgung,
            @Param("batDau") Instant batDau,
            @Param("ketThuc") Instant ketThuc,
            @Param("q") String q,
            @Param("nhom") String nhom,
            Pageable pageable
    );

    @Query("""
            select new com.do_an_tot_nghiep.k28.learning.repository.DeckProgressCountRow(
                count(case when t.trangThai = :tamNgung then 1 end),
                count(case when t.trangThai <> :moi and t.trangThai <> :tamNgung
                           and t.hanOnAt < :batDau then 1 end),
                count(case when t.trangThai <> :moi and t.trangThai <> :tamNgung
                           and t.hanOnAt >= :batDau and t.hanOnAt < :ketThuc then 1 end),
                count(case when t.trangThai <> :moi and t.trangThai <> :tamNgung
                           and t.hanOnAt >= :ketThuc then 1 end))
            from TienDoThe t
            join TheTuVung c on c.id = t.theId
            where t.nguoiDungId = :userId
              and c.boTheId = :boTheId
              and c.xoaAt is null
            """)
    DeckProgressCountRow deckProgressCount(
            @Param("userId") Long userId,
            @Param("boTheId") Long boTheId,
            @Param("moi") TrangThaiTienDo moi,
            @Param("tamNgung") TrangThaiTienDo tamNgung,
            @Param("batDau") Instant batDau,
            @Param("ketThuc") Instant ketThuc
    );

    @Query("select count(c) from TheTuVung c where c.boTheId = :boTheId and c.xoaAt is null")
    long activeCardCount(@Param("boTheId") Long boTheId);

    List<TienDoThe> findByNguoiDungIdAndTheId(Long nguoiDungId, Long theId);

    List<TienDoThe> findByNguoiDungIdAndTheIdIn(Long nguoiDungId, Collection<Long> theIds);

    @Query("""
            select new com.do_an_tot_nghiep.k28.learning.repository.DeckDueRow(
                b.id,
                count(case when t.hanOnAt < :batDau then 1 end),
                count(case when t.hanOnAt >= :batDau then 1 end))
            from TienDoThe t
            join TheTuVung c on c.id = t.theId
            join BoThe b on b.id = c.boTheId
            where t.nguoiDungId = :userId
              and t.trangThai in :trangThais
              and t.hanOnAt < :ketThuc
              and c.xoaAt is null
              and b.xoaAt is null
              and b.chuSoHuuId = :userId
            group by b.id
            """)
    List<DeckDueRow> dueByDeck(
            @Param("userId") Long userId,
            @Param("trangThais") Collection<TrangThaiTienDo> trangThais,
            @Param("batDau") Instant batDau,
            @Param("ketThuc") Instant ketThuc
    );

    @Query("""
            select t.hanOnAt
            from TienDoThe t
            join TheTuVung c on c.id = t.theId
            join BoThe b on b.id = c.boTheId
            where t.nguoiDungId = :userId
              and t.trangThai in :trangThais
              and t.hanOnAt >= :batDau
              and t.hanOnAt < :ketThuc
              and c.xoaAt is null
              and b.xoaAt is null
              and b.chuSoHuuId = :userId
            """)
    List<Instant> dueTimes(
            @Param("userId") Long userId,
            @Param("trangThais") Collection<TrangThaiTienDo> trangThais,
            @Param("batDau") Instant batDau,
            @Param("ketThuc") Instant ketThuc
    );

    @Query("""
            select t.theId
            from TienDoThe t
            join TheTuVung c on c.id = t.theId
            join BoThe b on b.id = c.boTheId
            where t.nguoiDungId = :userId
              and t.trangThai in :trangThais
              and t.hanOnAt < :batDau
              and c.xoaAt is null
              and b.xoaAt is null
              and b.chuSoHuuId = :userId
            group by t.theId
            order by min(t.hanOnAt), t.theId
            """)
    List<Long> overdueCardIds(
            @Param("userId") Long userId,
            @Param("trangThais") Collection<TrangThaiTienDo> trangThais,
            @Param("batDau") Instant batDau,
            Pageable page
    );

    @Query("""
            select new com.do_an_tot_nghiep.k28.learning.repository.DeckCardRow(
                b.id,
                b.ten,
                count(distinct c.id),
                count(distinct case when c.id is not null and p.id is null then c.id end))
            from BoThe b
            left join TheTuVung c on c.boTheId = b.id and c.xoaAt is null
            left join TienDoThe p on p.theId = c.id
                and p.nguoiDungId = :userId
                and p.trangThai <> :moi
            where b.chuSoHuuId = :userId
              and b.xoaAt is null
            group by b.id, b.ten
            order by b.ten
            """)
    List<DeckCardRow> deckCards(
            @Param("userId") Long userId,
            @Param("moi") TrangThaiTienDo moi
    );

    @Query("""
            select t
            from TienDoThe t
            join TheTuVung c on c.id = t.theId
            join BoThe b on b.id = c.boTheId
            where t.nguoiDungId = :userId
              and t.chieuHoc = :chieu
              and t.trangThai in :trangThais
              and t.hanOnAt <= :now
              and c.xoaAt is null
              and b.xoaAt is null
              and b.chuSoHuuId = :userId
              and (:boTheId is null or b.id = :boTheId)
            order by t.hanOnAt, t.id
            """)
    List<TienDoThe> dueQueue(
            @Param("userId") Long userId,
            @Param("chieu") ChieuHoc chieu,
            @Param("trangThais") Collection<TrangThaiTienDo> trangThais,
            @Param("now") Instant now,
            @Param("boTheId") Long boTheId,
            Pageable pageable
    );

    @Query("""
            select t
            from TienDoThe t
            join TheTuVung c on c.id = t.theId
            join BoThe b on b.id = c.boTheId
            where t.nguoiDungId = :userId
              and t.chieuHoc = :chieu
              and t.trangThai in :trangThais
              and t.hanOnAt <= :now
              and c.xoaAt is null
              and b.xoaAt is null
              and b.chuSoHuuId = :userId
              and (:boTheId is null or b.id = :boTheId)
            order by t.soLanQuen desc, t.hanOnAt, t.id
            """)
    List<TienDoThe> rescueQueue(
            @Param("userId") Long userId,
            @Param("chieu") ChieuHoc chieu,
            @Param("trangThais") Collection<TrangThaiTienDo> trangThais,
            @Param("now") Instant now,
            @Param("boTheId") Long boTheId,
            Pageable pageable
    );

    @Query("""
            select new com.do_an_tot_nghiep.k28.learning.repository.NewCardRow(c.id, c.doKho)
            from TheTuVung c
            join BoThe b on b.id = c.boTheId
            where c.xoaAt is null
              and b.xoaAt is null
              and b.chuSoHuuId = :userId
              and (:boTheId is null or b.id = :boTheId)
              and not exists (
                  select 1 from TienDoThe p
                  where p.theId = c.id
                    and p.nguoiDungId = :userId
                    and p.trangThai <> :moi)
            order by b.id, c.id
            """)
    List<NewCardRow> physicallyNewCards(
            @Param("userId") Long userId,
            @Param("boTheId") Long boTheId,
            @Param("moi") TrangThaiTienDo moi
    );

    @Query("""
            select c.id
            from TheTuVung c
            join BoThe b on b.id = c.boTheId
            where c.xoaAt is null
              and b.xoaAt is null
              and b.chuSoHuuId = :userId
              and (:boTheId is null or b.id = :boTheId)
              and exists (
                  select 1 from TienDoThe p
                  where p.theId = c.id
                    and p.nguoiDungId = :userId
                    and p.trangThai <> :moi)
              and not exists (
                  select 1 from TienDoThe d
                  where d.theId = c.id
                    and d.nguoiDungId = :userId
                    and d.chieuHoc = :chieu
                    and d.trangThai <> :moi)
            order by b.id, c.id
            """)
    List<Long> otherDirectionCardIds(
            @Param("userId") Long userId,
            @Param("chieu") ChieuHoc chieu,
            @Param("boTheId") Long boTheId,
            @Param("moi") TrangThaiTienDo moi,
            Pageable pageable
    );

    @Query("""
            select c.id
            from TheTuVung c
            join BoThe b on b.id = c.boTheId
            left join TienDoThe t on t.theId = c.id
                and t.nguoiDungId = :userId
                and t.chieuHoc = :chieu
            where c.xoaAt is null
              and b.xoaAt is null
              and b.chuSoHuuId = :userId
              and (:boTheId is null or b.id = :boTheId)
              and (t.trangThai is null or t.trangThai <> :tamNgung)
            order by coalesce(t.hanOnAt, c.createdAt) asc, c.id asc
            """)
    List<Long> practiceCards(
            @Param("userId") Long userId,
            @Param("chieu") ChieuHoc chieu,
            @Param("boTheId") Long boTheId,
            @Param("tamNgung") TrangThaiTienDo tamNgung,
            Pageable pageable
    );

    @Query("""
            select count(t)
            from TienDoThe t
            join TheTuVung c on c.id = t.theId
            join BoThe b on b.id = c.boTheId
            where t.nguoiDungId = :userId
              and t.chieuHoc = :chieu
              and t.trangThai in :trangThais
              and t.hanOnAt <= :now
              and c.xoaAt is null
              and b.xoaAt is null
              and b.chuSoHuuId = :userId
            """)
    long dueNow(
            @Param("userId") Long userId,
            @Param("chieu") ChieuHoc chieu,
            @Param("trangThais") Collection<TrangThaiTienDo> trangThais,
            @Param("now") Instant now
    );

    @Modifying(flushAutomatically = true)
    @Query(value = """
            INSERT INTO keo_lich_on (nguoi_dung_id, tien_do_id, han_cu, han_moi, khoang_cu, created_at)
            SELECT t.nguoi_dung_id, t.id, t.han_on_at, LEAST(t.han_on_at, :hanMoi), t.khoang_on_ngay, :now
            FROM tien_do_the t
            WHERE t.nguoi_dung_id = :userId
              AND t.chieu_hoc = :chieu
              AND t.the_id IN (:theIds)
              AND t.trang_thai = 'ON_TAP'
              AND (t.han_on_at > :hanMoi OR t.khoang_on_ngay > 1)
              AND NOT EXISTS (SELECT 1 FROM keo_lich_on k WHERE k.tien_do_id = t.id AND k.created_at > :tuLuc)
            """, nativeQuery = true)
    void logBringForward(
            @Param("userId") Long userId,
            @Param("chieu") String chieu,
            @Param("theIds") Collection<Long> theIds,
            @Param("hanMoi") Instant hanMoi,
            @Param("tuLuc") Instant tuLuc,
            @Param("now") Instant now
    );

    @Modifying(flushAutomatically = true)
    @Query(value = """
            UPDATE tien_do_the
            SET han_on_at = LEAST(han_on_at, :hanMoi),
                khoang_on_ngay = GREATEST(1, ROUND(khoang_on_ngay * 0.25)),
                chuoi_thanh_cong = 2,
                version = version + 1,
                updated_at = :now
            WHERE nguoi_dung_id = :userId
              AND chieu_hoc = :chieu
              AND the_id IN (:theIds)
              AND id IN (SELECT k.tien_do_id FROM keo_lich_on k
                         WHERE k.nguoi_dung_id = :userId AND k.created_at = :now)
            """, nativeQuery = true)
    int bringForward(
            @Param("userId") Long userId,
            @Param("chieu") String chieu,
            @Param("theIds") Collection<Long> theIds,
            @Param("hanMoi") Instant hanMoi,
            @Param("now") Instant now
    );

    Optional<TienDoThe> findByNguoiDungIdAndTheIdAndChieuHoc(
            Long nguoiDungId, Long theId, ChieuHoc chieuHoc
    );

    boolean existsByNguoiDungIdAndTheIdAndTrangThaiNot(
            Long nguoiDungId, Long theId, TrangThaiTienDo trangThai
    );

    List<TienDoThe> findByNguoiDungIdAndChieuHocAndTheIdIn(Long nguoiDungId, ChieuHoc chieuHoc, Collection<Long> theIds);

    @Query("""
            select t.theId
            from TienDoThe t
            join TheTuVung c on c.id = t.theId
            join BoThe b on b.id = c.boTheId
            where t.nguoiDungId = :userId
              and b.chuSoHuuId = :userId
              and b.xoaAt is null
              and c.xoaAt is null
              and t.trangThai in :states
              and lower(c.tu) = lower(:tu)
            order by t.theId asc
            """)
    List<Long> studiedCardIds(@Param("userId") Long userId, @Param("tu") String tu,
                              @Param("states") Collection<TrangThaiTienDo> states, Pageable pageable);

    @Modifying(flushAutomatically = true)
    @Query(value = """
            UPDATE tien_do_the
            SET han_on_at = :hanMoi,
                version = version + 1,
                updated_at = :now
            WHERE nguoi_dung_id = :userId
              AND chieu_hoc = :chieu
              AND the_id IN (:theIds)
              AND trang_thai = 'ON_TAP'
              AND han_on_at > :hanMoi
            """, nativeQuery = true)
    int dueNoLaterThan(@Param("userId") Long userId, @Param("chieu") String chieu,
                       @Param("theIds") Collection<Long> theIds, @Param("hanMoi") Instant hanMoi,
                       @Param("now") Instant now);

    @Query("""
            select t.theId
            from TienDoThe t
            join TheTuVung c on c.id = t.theId
            where t.nguoiDungId = :userId
              and c.xoaAt is null
              and t.trangThai in :states
            group by t.theId
            order by min(t.hanOnAt) asc, t.theId asc
            """)
    List<Long> learningCardIds(
            @Param("userId") Long userId,
            @Param("states") Collection<TrangThaiTienDo> states,
            Pageable pageable
    );

    @Query("""
            select count(distinct t.theId)
            from TienDoThe t
            join TheTuVung c on c.id = t.theId
            where t.nguoiDungId = :userId
              and c.xoaAt is null
              and t.trangThai in :states
            """)
    long countCardsIn(@Param("userId") Long userId, @Param("states") Collection<TrangThaiTienDo> states);

    @Query(value = """
            select count(*)
            from (select t.the_id
                  from lich_su_on l
                  join tien_do_the t on t.id = l.tien_do_id
                  where l.nguoi_dung_id = :userId
                  group by t.the_id
                  having min(l.created_at) >= :since) moi
            """, nativeQuery = true)
    long countFirstReviewedSince(@Param("userId") Long userId, @Param("since") Instant since);
}
