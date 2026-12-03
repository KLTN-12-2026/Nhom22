package com.do_an_tot_nghiep.k28.account.dto;

import com.do_an_tot_nghiep.k28.account.entity.enums.TrinhDo;
import java.time.Instant;

public record LevelState(TrinhDo trinhDo, Instant trinhDoDoiAt, Instant tuChoiDeXuatAt) {
}
