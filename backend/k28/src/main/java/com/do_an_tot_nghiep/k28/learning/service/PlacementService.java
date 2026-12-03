package com.do_an_tot_nghiep.k28.learning.service;

import com.do_an_tot_nghiep.k28.account.entity.enums.TrinhDo;
import com.do_an_tot_nghiep.k28.common.exception.ApiException;
import com.do_an_tot_nghiep.k28.common.exception.ErrorCode;
import com.do_an_tot_nghiep.k28.content.dto.PlacementCard;
import com.do_an_tot_nghiep.k28.content.service.CardService;
import com.do_an_tot_nghiep.k28.learning.dto.PlacementAnswerRequest;
import com.do_an_tot_nghiep.k28.learning.dto.PlacementQuestionResponse;
import com.do_an_tot_nghiep.k28.learning.dto.PlacementRequest;
import com.do_an_tot_nghiep.k28.learning.dto.PlacementResultResponse;
import java.util.ArrayList;
import java.util.Collections;
import java.util.HashSet;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Set;
import java.util.concurrent.ThreadLocalRandom;
import java.util.function.Function;
import java.util.stream.Collectors;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class PlacementService {

    static final int SO_CAU = 10;
    static final int SO_CAU_MOI_MUC = 2;
    static final int SO_PHUONG_AN = 4;
    private static final int MAU_MOI_MUC = 12;

    private final CardService cardService;

    @Transactional(readOnly = true)
    public List<PlacementQuestionResponse> questions() {
        List<PlacementCard> pool = new ArrayList<>();
        List<PlacementCard> chosen = new ArrayList<>();
        Set<String> words = new HashSet<>();
        for (int doKho = 1; doKho <= 5; doKho++) {
            List<PlacementCard> level = cardService.randomSampleCards(doKho, MAU_MOI_MUC);
            pool.addAll(level);
            level.stream()
                    .filter(card -> words.add(word(card)))
                    .limit(SO_CAU_MOI_MUC)
                    .forEach(chosen::add);
        }
        for (PlacementCard card : pool) {
            if (chosen.size() >= SO_CAU) {
                break;
            }
            if (words.add(word(card))) {
                chosen.add(card);
            }
        }
        return chosen.stream()
                .map(card -> question(card, pool))
                .filter(item -> item.phuongAn().size() == SO_PHUONG_AN)
                .toList();
    }

    @Transactional(readOnly = true)
    public PlacementResultResponse grade(PlacementRequest request) {
        List<Long> ids = request.traLoi().stream().map(item -> Long.valueOf(item.theId())).distinct().toList();
        Map<String, PlacementCard> cards = cardService.sampleCards(ids).stream()
                .collect(Collectors.toMap(card -> String.valueOf(card.theId()), Function.identity()));
        if (ids.size() != request.traLoi().size() || cards.size() != ids.size()) {
            throw new ApiException(ErrorCode.VALIDATION_FAILED, "traLoi", "Bài kiểm tra đã đổi, hãy làm lại");
        }
        int soDung = (int) request.traLoi().stream()
                .filter(item -> correct(item, cards.get(item.theId())))
                .count();
        return new PlacementResultResponse(soDung, ids.size(), level(soDung, ids.size()));
    }

    static TrinhDo level(int soDung, int soCau) {
        int tren10 = soDung * SO_CAU / soCau;
        if (tren10 >= 8) {
            return TrinhDo.NANG_CAO;
        }
        if (tren10 >= 6) {
            return TrinhDo.TRUNG_CAP;
        }
        return tren10 >= 4 ? TrinhDo.CO_BAN : TrinhDo.MOI_BAT_DAU;
    }

    private static boolean correct(PlacementAnswerRequest item, PlacementCard card) {
        return card.nghiaVi().equals(item.nghiaVi());
    }

    private static String word(PlacementCard card) {
        return card.tu().strip().toLowerCase(Locale.ROOT);
    }

    private PlacementQuestionResponse question(PlacementCard card, List<PlacementCard> pool) {
        List<PlacementCard> others = new ArrayList<>(pool);
        Collections.shuffle(others, ThreadLocalRandom.current());
        Set<String> options = new LinkedHashSet<>();
        options.add(card.nghiaVi());
        for (PlacementCard other : others) {
            if (options.size() < SO_PHUONG_AN && !word(other).equals(word(card))) {
                options.add(other.nghiaVi());
            }
        }
        List<String> shuffled = new ArrayList<>(options);
        Collections.shuffle(shuffled, ThreadLocalRandom.current());
        return new PlacementQuestionResponse(String.valueOf(card.theId()), card.tu(), card.tuLoai(), shuffled);
    }
}
