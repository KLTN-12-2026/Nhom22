package com.do_an_tot_nghiep.k28.ai.service;

import com.do_an_tot_nghiep.k28.ai.dto.TacDong;
import com.do_an_tot_nghiep.k28.ai.dto.TuSai;
import com.do_an_tot_nghiep.k28.ai.entity.enums.LoaiYeuCauAi;
import java.util.List;

public interface AiMistakeSink {

    TacDong record(Long userId, Long yeuCauId, LoaiYeuCauAi loai, List<TuSai> words);
}
