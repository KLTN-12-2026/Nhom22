package com.do_an_tot_nghiep.k28.practice.service;

import com.do_an_tot_nghiep.k28.ai.dto.TacDong;
import com.do_an_tot_nghiep.k28.ai.dto.TuSai;
import com.do_an_tot_nghiep.k28.ai.entity.enums.LoaiYeuCauAi;
import com.do_an_tot_nghiep.k28.ai.service.AiMistakeSink;
import com.do_an_tot_nghiep.k28.content.service.CardService;
import com.do_an_tot_nghiep.k28.learning.entity.enums.ChieuHoc;
import com.do_an_tot_nghiep.k28.learning.service.CardProgressService;
import com.do_an_tot_nghiep.k28.learning.service.PracticeEvidenceService;
import com.do_an_tot_nghiep.k28.practice.entity.LoiHocTap;
import com.do_an_tot_nghiep.k28.practice.entity.enums.NguonSuKien;
import com.do_an_tot_nghiep.k28.practice.entity.enums.NhomLoi;
import com.do_an_tot_nghiep.k28.practice.repository.LoiHocTapRepository;
import java.time.Clock;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.TreeSet;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Propagation;
import org.springframework.transaction.annotation.Transactional;
import tools.jackson.databind.json.JsonMapper;

@Service
@RequiredArgsConstructor
public class AiMistakeService implements AiMistakeSink {

    private final LoiHocTapRepository mistakes;
    private final CardProgressService progress;
    private final CardService cards;
    private final PracticeEvidenceService evidence;
    private final JsonMapper json;
    private final Clock clock;

    @Override
    @Transactional(propagation = Propagation.MANDATORY)
    public TacDong record(Long userId, Long yeuCauId, LoaiYeuCauAi loai, List<TuSai> words) {
        NguonSuKien nguon = switch (loai) {
            case SUA_CAU -> NguonSuKien.AI_SUA_CAU;
            case HOI_THOAI -> NguonSuKien.AI_HOI_THOAI;
            case ON_TAP_CA_NHAN -> NguonSuKien.AI_ON_TAP;
            case TRUYEN -> NguonSuKien.AI_TRUYEN;
            default -> throw new IllegalArgumentException("No learning evidence for " + loai);
        };
        boolean reading = loai == LoaiYeuCauAi.TRUYEN;
        Map<Long, TuSai> found = new LinkedHashMap<>();
        for (TuSai word : words) {
            Long id = word.theId() != null ? word.theId()
                    : progress.studiedCardId(userId, word.tu().strip()).orElse(null);
            if (id != null) {
                found.putIfAbsent(id, word);
            }
        }
        Set<Long> usable = new TreeSet<>(cards.studyCards(userId, found.keySet()).keySet());
        List<LoiHocTap> rows = new ArrayList<>();
        List<String> ghi = new ArrayList<>();
        for (Long id : usable) {
            if (mistakes.existsByNguoiDungIdAndNguonSuKienAndSuKienIdAndTheId(userId, nguon, yeuCauId, id)) {
                continue;
            }
            TuSai word = found.get(id);
            rows.add(LoiHocTap.create(userId, id, reading ? NhomLoi.NGHIA : NhomLoi.NGU_CANH, nguon, yeuCauId,
                    json.writeValueAsString(word.bangChung())));
            ghi.add(word.tu());
        }
        mistakes.saveAll(rows);
        int keo = evidence.flaggedByAi(userId, reading ? ChieuHoc.EN_VI : ChieuHoc.VI_EN,
                rows.stream().map(LoiHocTap::getTheId).toList(), clock.instant());
        return new TacDong(ghi, keo);
    }
}
