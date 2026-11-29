package com.do_an_tot_nghiep.k28.ai.repository;

import com.do_an_tot_nghiep.k28.ai.entity.LuotHoiThoai;
import com.do_an_tot_nghiep.k28.ai.entity.enums.VaiHoiThoai;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

public interface LuotHoiThoaiRepository extends JpaRepository<LuotHoiThoai, Long> {

    List<LuotHoiThoai> findByHoiThoaiIdOrderByThuTu(Long hoiThoaiId);

    long countByHoiThoaiIdAndVai(Long hoiThoaiId, VaiHoiThoai vai);
}
