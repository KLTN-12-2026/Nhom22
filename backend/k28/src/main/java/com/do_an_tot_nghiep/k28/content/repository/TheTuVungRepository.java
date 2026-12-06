package com.do_an_tot_nghiep.k28.content.repository;

import com.do_an_tot_nghiep.k28.content.dto.CardDifficulty;
import com.do_an_tot_nghiep.k28.content.dto.PlacementCard;
import com.do_an_tot_nghiep.k28.content.entity.TheTuVung;
import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.Lock;

import java.util.Collection;
import java.util.List;
import java.util.Optional;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.Instant;

import org.springframework.data.jpa.repository.Modifying;

public interface TheTuVungRepository
        extends JpaRepository<TheTuVung, Long> {

    Page<TheTuVung> findByBoTheIdAndXoaAtIsNullOrderByIdDesc(
            Long boTheId,
            Pageable pageable
    );

    Page<TheTuVung> findByBoTheIdAndXoaAtIsNullOrderByIdAsc(
            Long boTheId,
            Pageable pageable
    );

    Optional<TheTuVung> findByIdAndXoaAtIsNull(Long id);

    @Query("""
            select c.nghiaVi from TheTuVung c, BoThe d
            where c.boTheId = d.id
              and d.boMau = true
              and d.xoaAt is null
              and d.quyenTruyCap = com.do_an_tot_nghiep.k28.content.entity.enums.QuyenTruyCap.CONG_KHAI
              and d.trangThaiKiemDuyet = com.do_an_tot_nghiep.k28.content.entity.enums.TrangThaiKiemDuyet.BINH_THUONG
              and c.xoaAt is null
              and c.anKiemDuyet = false
              and c.tu = :tu
            order by c.id
            """)
    List<String> findSampleMeanings(@Param("tu") String tu, Pageable pageable);

    long countByBoTheIdAndXoaAtIsNullAndAnKiemDuyetFalse(Long boTheId);

    @Query("""
            select c from TheTuVung c
            where c.boTheId = :deckId
              and c.xoaAt is null
              and (c.tu like :pattern escape '\\'
                   or c.nghiaVi like :pattern escape '\\'
                   or c.phienAm like :pattern escape '\\')
              and (:tagId is null or exists (
                   select 1 from TheNhan l where l.theId = c.id and l.nhanId = :tagId))
            """)
    Page<TheTuVung> searchOwned(@Param("deckId") Long deckId, @Param("pattern") String pattern,
                                @Param("tagId") Long tagId, Pageable pageable);

    @Query("""
            select c from TheTuVung c
            where c.boTheId = :deckId
              and c.xoaAt is null
              and c.anKiemDuyet = false
              and (c.tu like :pattern escape '\\'
                   or c.nghiaVi like :pattern escape '\\'
                   or c.phienAm like :pattern escape '\\')
              and (:tagId is null or exists (
                   select 1 from TheNhan l where l.theId = c.id and l.nhanId = :tagId))
            """)
    Page<TheTuVung> searchPublic(@Param("deckId") Long deckId, @Param("pattern") String pattern,
                                 @Param("tagId") Long tagId, Pageable pageable);

    boolean existsByIdAndBoTheIdAndXoaAtIsNullAndAnKiemDuyetFalse(Long id, Long boTheId);

    long countByBoTheIdAndXoaAtIsNullAndAnKiemDuyetFalseAndIdGreaterThan(Long boTheId, Long id);

    boolean existsByIdAndBoTheIdAndXoaAtIsNull(Long id, Long boTheId);

    long countByBoTheIdAndXoaAtIsNullAndIdGreaterThan(Long boTheId, Long id);

    Page<TheTuVung> findByBoTheIdAndXoaAtIsNullAndAnKiemDuyetFalseOrderByIdDesc(
            Long boTheId,
            Pageable pageable
    );

    @Query("""
            select c.boTheId as boTheId,
                   count(c.id) as soThe
            from TheTuVung c
            where c.boTheId in :deckIds
              and c.xoaAt is null
              and c.anKiemDuyet = false
            group by c.boTheId
            """)
    List<DeckCardCount> countVisibleByDeckId(@Param("deckIds") Collection<Long> deckIds);

    @Lock(LockModeType.PESSIMISTIC_READ)
    @Query("""
            select count(c)
            from TheTuVung c
            join BoThe b on b.id = c.boTheId
            where b.chuSoHuuId = :userId
              and b.xoaAt is null
              and c.xoaAt is null
            """)
    long countActiveOwnedBy(@Param("userId") Long userId);

    @Query("""
            select count(c)
            from TheTuVung c
            join BoThe b on b.id = c.boTheId
            where b.chuSoHuuId = :userId
              and b.xoaAt is null
              and c.xoaAt is null
            """)
    long countActiveOwnedByForDisplay(@Param("userId") Long userId);

    @Query("select c from TheTuVung c where c.boTheId = :deckId and c.xoaAt is null and c.anKiemDuyet = false order by c.id")
    List<TheTuVung> findAllForCopy(@Param("deckId") Long deckId);

    @Query("""
            select c.id as id,
                   c.tu as tu,
                   c.tuLoai as tuLoai
            from TheTuVung c
            where c.boTheId = :deckId
              and c.xoaAt is null
            order by c.id
            """)
    List<DuplicateCandidate> findDuplicateCandidates(
            @Param("deckId") Long deckId
    );

    interface DuplicateCandidate {

        Long getId();

        String getTu();

        String getTuLoai();
    }

    @Modifying(flushAutomatically = true, clearAutomatically = true)
    @Query("""
            update TheTuVung c
            set c.version = c.version + 1,
                c.updatedAt = :now
            where c.id = :id
              and c.version = :expectedVersion
              and c.xoaAt is null
            """)
    int touchVersion(
            @Param("id") Long id,
            @Param("expectedVersion") Long expectedVersion,
            @Param("now") Instant now
    );

    @Query("""
            select c.boTheId as boTheId,
                   count(c.id) as soThe
            from TheTuVung c
            where c.boTheId in :deckIds
              and c.xoaAt is null
            group by c.boTheId
            """)
    List<DeckCardCount> countActiveByDeckId(
            @Param("deckIds") Collection<Long> deckIds
    );

    interface DeckCardCount {

        Long getBoTheId();

        Long getSoThe();
    }

    @Query("""
            select c
            from TheTuVung c
            join BoThe b on b.id = c.boTheId
            where c.id in :ids
              and c.xoaAt is null
              and b.xoaAt is null
              and b.chuSoHuuId = :userId
            """)
    List<TheTuVung> findOwnedActive(
            @Param("userId") Long userId,
            @Param("ids") Collection<Long> ids
    );

    @Query("""
            select new com.do_an_tot_nghiep.k28.content.dto.PlacementCard(c.id, c.tu, c.tuLoai, c.nghiaVi, c.doKho)
            from TheTuVung c
            join BoThe b on b.id = c.boTheId
            where b.boMau = true
              and b.xoaAt is null
              and b.quyenTruyCap = com.do_an_tot_nghiep.k28.content.entity.enums.QuyenTruyCap.CONG_KHAI
              and b.trangThaiKiemDuyet = com.do_an_tot_nghiep.k28.content.entity.enums.TrangThaiKiemDuyet.BINH_THUONG
              and c.xoaAt is null
              and c.anKiemDuyet = false
              and c.doKho = :doKho
            order by function('rand')
            """)
    List<PlacementCard> randomSampleCards(@Param("doKho") int doKho, Pageable pageable);

    @Query("""
            select new com.do_an_tot_nghiep.k28.content.dto.PlacementCard(c.id, c.tu, c.tuLoai, c.nghiaVi, c.doKho)
            from TheTuVung c
            join BoThe b on b.id = c.boTheId
            where b.boMau = true and b.xoaAt is null and c.xoaAt is null and c.id in :ids
            """)
    List<PlacementCard> sampleCards(@Param("ids") Collection<Long> ids);

    @Query("select new com.do_an_tot_nghiep.k28.content.dto.CardDifficulty(c.id, c.doKho) from TheTuVung c where c.id in :ids")
    List<CardDifficulty> difficulties(@Param("ids") Collection<Long> ids);

    @Query("""
            select count(c) > 0
            from TheTuVung c
            where c.boTheId = :boTheId
              and (c.createdAt > :moc or c.updatedAt > :moc or c.xoaAt > :moc)
            """)
    boolean changedSince(@Param("boTheId") Long boTheId, @Param("moc") Instant moc);
}
