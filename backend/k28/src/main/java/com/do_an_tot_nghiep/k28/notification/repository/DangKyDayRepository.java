package com.do_an_tot_nghiep.k28.notification.repository;

import com.do_an_tot_nghiep.k28.notification.entity.DangKyDay;
import java.time.Instant;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.transaction.annotation.Transactional;

public interface DangKyDayRepository extends JpaRepository<DangKyDay, Long> {

    List<DangKyDay> findTop10ByNguoiDungIdOrderByUpdatedAtDesc(Long nguoiDungId);

    @Modifying
    @Query(value = """
            INSERT INTO dang_ky_day (nguoi_dung_id, endpoint, endpoint_hash, created_at, updated_at)
            VALUES (:userId, :endpoint, :hash, :now, :now)
            ON DUPLICATE KEY UPDATE nguoi_dung_id = :userId, updated_at = :now
            """, nativeQuery = true)
    void upsert(
            @Param("userId") Long userId,
            @Param("endpoint") String endpoint,
            @Param("hash") String hash,
            @Param("now") Instant now
    );

    @Modifying
    @Query("delete from DangKyDay d where d.nguoiDungId = :userId and d.endpointHash = :hash")
    void remove(@Param("userId") Long userId, @Param("hash") String hash);

    @Transactional
    @Modifying
    @Query("delete from DangKyDay d where d.id = :id")
    void removeExpired(@Param("id") Long id);
}
