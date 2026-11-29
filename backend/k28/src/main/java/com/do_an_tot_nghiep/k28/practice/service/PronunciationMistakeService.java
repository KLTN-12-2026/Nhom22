package com.do_an_tot_nghiep.k28.practice.service;

import com.do_an_tot_nghiep.k28.practice.entity.LoiHocTap;
import com.do_an_tot_nghiep.k28.practice.entity.enums.NguonSuKien;
import com.do_an_tot_nghiep.k28.practice.entity.enums.NhomLoi;
import com.do_an_tot_nghiep.k28.practice.repository.LoiHocTapRepository;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Propagation;
import org.springframework.transaction.annotation.Transactional;
import tools.jackson.databind.json.JsonMapper;

@Service
@RequiredArgsConstructor
public class PronunciationMistakeService {

    private final LoiHocTapRepository mistakes;
    private final JsonMapper json;

    @Transactional(propagation = Propagation.MANDATORY)
    public void record(Long userId, Long cardId, Long ketQuaId, String vanBanMau, String vanBanNhanDien,
                       double diem, double nguong, List<String> tuYeu) {
        Map<String, Object> bangChung = new LinkedHashMap<>();
        bangChung.put("ketQuaPhatAmId", String.valueOf(ketQuaId));
        bangChung.put("diem", diem);
        bangChung.put("nguong", nguong);
        bangChung.put("dapAn", vanBanMau);
        bangChung.put("traLoi", vanBanNhanDien);
        bangChung.put("tuYeu", tuYeu);
        mistakes.save(LoiHocTap.create(userId, cardId, NhomLoi.PHAT_AM, NguonSuKien.PHAT_AM, ketQuaId,
                json.writeValueAsString(bangChung)));
    }
}
