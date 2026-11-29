package com.do_an_tot_nghiep.k28.ai.service;

import com.do_an_tot_nghiep.k28.ai.dto.SentenceFeedbackResult;
import com.do_an_tot_nghiep.k28.ai.entity.YeuCauAi;
import com.do_an_tot_nghiep.k28.ai.entity.enums.LoaiYeuCauAi;
import com.do_an_tot_nghiep.k28.ai.entity.enums.TrangThaiYeuCauAi;
import com.do_an_tot_nghiep.k28.ai.repository.YeuCauAiRepository;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;
import tools.jackson.core.JacksonException;
import tools.jackson.databind.json.JsonMapper;

@Component
@RequiredArgsConstructor
public class SentenceMemory {

    static final int MAX_VI_DU = 6;
    static final int MAX_DO_DAI = 1500;
    private static final Map<String, String> TEN_LOI = Map.of(
            "NGU_PHAP", "ngữ pháp", "CHINH_TA", "chính tả", "TU_VUNG", "dùng từ");

    private final YeuCauAiRepository requests;
    private final JsonMapper json;

    public String summary(Long userId) {
        Map<String, Integer> dem = new LinkedHashMap<>();
        List<String> viDu = new ArrayList<>();
        for (YeuCauAi yeuCau : requests.findTop30ByNguoiDungIdAndLoaiAndTrangThaiOrderByIdDesc(
                userId, LoaiYeuCauAi.SUA_CAU, TrangThaiYeuCauAi.HOAN_TAT)) {
            if (yeuCau.isAnKiemDuyet() || yeuCau.getKetQuaJson() == null) {
                continue;
            }
            SentenceFeedbackResult ketQua;
            try {
                ketQua = json.readValue(yeuCau.getKetQuaJson(), SentenceFeedbackResult.class);
            } catch (JacksonException e) {
                continue;
            }
            for (SentenceFeedbackResult.LoiCau loi : ketQua.loi() == null ? List.<SentenceFeedbackResult.LoiCau>of() : ketQua.loi()) {
                if (!TEN_LOI.containsKey(loi.loai())) {
                    continue;
                }
                dem.merge(loi.loai(), 1, Integer::sum);
                if (viDu.size() < MAX_VI_DU) {
                    viDu.add("- [" + loi.loai() + "] \"" + loi.doanGoc() + "\" → \"" + loi.doanSua() + "\": "
                            + loi.giaiThich());
                }
            }
        }
        if (dem.isEmpty()) {
            return null;
        }
        StringBuilder text = new StringBuilder("Số lỗi trong 30 câu gần nhất:");
        dem.forEach((loai, soLan) -> text.append(' ').append(TEN_LOI.get(loai)).append(' ').append(soLan).append(';'));
        viDu.forEach(item -> text.append('\n').append(item));
        String result = text.toString();
        return result.length() <= MAX_DO_DAI ? result : result.substring(0, MAX_DO_DAI);
    }
}
