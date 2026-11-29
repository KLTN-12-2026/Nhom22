package com.do_an_tot_nghiep.k28.learning.repository;

import com.do_an_tot_nghiep.k28.learning.entity.MucTieuThi;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

public interface MucTieuThiRepository extends JpaRepository<MucTieuThi, Long> {

    Optional<MucTieuThi> findByNguoiDungId(Long nguoiDungId);
}
