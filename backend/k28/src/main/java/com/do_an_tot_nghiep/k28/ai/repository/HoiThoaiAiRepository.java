package com.do_an_tot_nghiep.k28.ai.repository;

import com.do_an_tot_nghiep.k28.ai.entity.HoiThoaiAi;
import jakarta.persistence.LockModeType;
import java.util.List;
import java.util.Optional;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface HoiThoaiAiRepository extends JpaRepository<HoiThoaiAi, Long> {

    Optional<HoiThoaiAi> findByIdAndNguoiDungId(Long id, Long nguoiDungId);

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("select h from HoiThoaiAi h where h.id = :id and h.nguoiDungId = :userId")
    Optional<HoiThoaiAi> findOwnedForUpdate(@Param("id") Long id, @Param("userId") Long userId);

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("select h from HoiThoaiAi h where h.id = :id")
    Optional<HoiThoaiAi> findForUpdate(@Param("id") Long id);

    List<HoiThoaiAi> findByNguoiDungIdOrderByIdDesc(Long nguoiDungId, Pageable pageable);
}
