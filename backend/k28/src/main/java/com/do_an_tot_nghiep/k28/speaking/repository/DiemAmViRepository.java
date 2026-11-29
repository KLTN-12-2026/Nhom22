package com.do_an_tot_nghiep.k28.speaking.repository;

import com.do_an_tot_nghiep.k28.speaking.entity.DiemAmVi;
import java.time.Instant;
import java.util.List;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface DiemAmViRepository extends JpaRepository<DiemAmVi, Long> {

    @Query("""
            select d.amVi as amVi, count(d) as soLan, avg(d.doChinhXac) as diemTrungBinh
            from DiemAmVi d
            where d.nguoiDungId = :userId
              and d.createdAt >= :tu
              and d.createdAt < :den
            group by d.amVi
            """)
    List<StatRow> stats(@Param("userId") Long userId, @Param("tu") Instant tu, @Param("den") Instant den);

    @Query("""
            select d.theId as theId, d.tu as tu, min(d.doChinhXac) as diemThapNhat,
                   avg(d.doChinhXac) as diemTrungBinh, max(d.createdAt) as lanCuoiAt
            from DiemAmVi d
            join TheTuVung c on c.id = d.theId
            where d.nguoiDungId = :userId
              and d.amVi = :amVi
              and c.xoaAt is null
            group by d.theId, d.tu
            order by avg(d.doChinhXac) asc, d.theId asc
            """)
    List<DrillRow> drill(@Param("userId") Long userId, @Param("amVi") String amVi, Pageable pageable);

    interface StatRow {

        String getAmVi();

        long getSoLan();

        double getDiemTrungBinh();
    }

    interface DrillRow {

        Long getTheId();

        String getTu();

        double getDiemThapNhat();

        double getDiemTrungBinh();

        Instant getLanCuoiAt();
    }
}
