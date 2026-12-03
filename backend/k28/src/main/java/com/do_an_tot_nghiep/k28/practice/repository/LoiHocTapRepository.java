package com.do_an_tot_nghiep.k28.practice.repository;

import com.do_an_tot_nghiep.k28.practice.entity.LoiHocTap;
import com.do_an_tot_nghiep.k28.practice.entity.enums.NguonSuKien;
import com.do_an_tot_nghiep.k28.practice.entity.enums.NhomLoi;
import java.time.Instant;
import java.util.Collection;
import java.util.List;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface LoiHocTapRepository extends JpaRepository<LoiHocTap, Long> {

    @Query("""
            select l.theId as theId, count(l) as soLoi, max(l.createdAt) as lanCuoiAt
            from LoiHocTap l
            join TheTuVung c on c.id = l.theId
            where l.nguoiDungId = :userId
              and l.createdAt >= :since
              and c.xoaAt is null
            group by l.theId
            order by count(l) desc, max(l.createdAt) desc, l.theId asc
            """)
    List<WeakCardRow> weakCards(@Param("userId") Long userId, @Param("since") Instant since, Pageable pageable);

    @Query("""
            select l.theId as theId, l.nhomLoi as nhomLoi, count(l) as soLoi
            from LoiHocTap l
            where l.nguoiDungId = :userId
              and l.createdAt >= :since
              and l.theId in :ids
            group by l.theId, l.nhomLoi
            """)
    List<CardGroupRow> cardGroups(@Param("userId") Long userId, @Param("since") Instant since,
                                  @Param("ids") Collection<Long> ids);

    @Query("""
            select l.nhomLoi as nhomLoi, count(l) as soLoi
            from LoiHocTap l
            join TheTuVung c on c.id = l.theId
            where l.nguoiDungId = :userId
              and l.createdAt >= :since
              and c.xoaAt is null
            group by l.nhomLoi
            order by count(l) desc
            """)
    List<GroupRow> groups(@Param("userId") Long userId, @Param("since") Instant since);

    boolean existsByNguoiDungIdAndNguonSuKienAndSuKienIdAndTheId(Long nguoiDungId, NguonSuKien nguonSuKien,
                                                                Long suKienId, Long theId);

    interface WeakCardRow {

        Long getTheId();

        long getSoLoi();

        Instant getLanCuoiAt();
    }

    interface CardGroupRow {

        Long getTheId();

        NhomLoi getNhomLoi();

        long getSoLoi();
    }

    interface GroupRow {

        NhomLoi getNhomLoi();

        long getSoLoi();
    }
}
