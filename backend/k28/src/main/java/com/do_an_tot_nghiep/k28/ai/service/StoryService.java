package com.do_an_tot_nghiep.k28.ai.service;

import com.do_an_tot_nghiep.k28.account.service.AccountService;
import com.do_an_tot_nghiep.k28.ai.dto.AiRequestAcceptedResponse;
import com.do_an_tot_nghiep.k28.ai.dto.TodayStoryResponse;
import com.do_an_tot_nghiep.k28.ai.dto.TuMucTieu;
import com.do_an_tot_nghiep.k28.ai.entity.enums.LoaiYeuCauAi;
import com.do_an_tot_nghiep.k28.common.exception.ApiException;
import com.do_an_tot_nghiep.k28.common.exception.ErrorCode;
import com.do_an_tot_nghiep.k28.content.dto.StudyCardResponse;
import com.do_an_tot_nghiep.k28.content.service.CardService;
import com.do_an_tot_nghiep.k28.learning.service.CardProgressService;
import java.time.Clock;
import java.time.Instant;
import java.time.LocalDate;
import java.time.ZoneId;
import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.stream.Collectors;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import tools.jackson.databind.json.JsonMapper;

@Service
@RequiredArgsConstructor
public class StoryService {

    static final int SO_TU = 6;

    private final CardProgressService progress;
    private final CardService cards;
    private final AccountService accounts;
    private final AiTaskService tasks;
    private final JsonMapper json;
    private final Clock clock;

    @Transactional
    public AiRequestAcceptedResponse create(Long userId) {
        accounts.lockForUpdate(userId);
        ZoneId zone = accounts.zoneOf(userId);
        LocalDate today = LocalDate.ofInstant(clock.instant(), zone);
        var pending = tasks.pendingStory(userId, today.atStartOfDay(zone).toInstant());
        if (pending.isPresent()) {
            return pending.get();
        }
        List<Long> ids = progress.learningCardIds(userId, 30);
        Map<Long, StudyCardResponse> found = cards.studyCards(userId, ids);
        List<TuMucTieu> words = ids.stream()
                .map(found::get)
                .filter(Objects::nonNull)
                .filter(card -> card.tu() != null && !card.tu().isBlank())
                .limit(SO_TU)
                .map(card -> new TuMucTieu(card.id(), card.tu().strip(), card.nghiaVi()))
                .toList();
        if (words.isEmpty()) {
            throw new ApiException(ErrorCode.BUSINESS_RULE,
                    "Hãy học vài từ trước, truyện được viết từ chính các từ bạn đang học");
        }
        String lines = words.stream()
                .map(word -> word.tu() + " - " + (word.nghiaVi() == null ? "" : word.nghiaVi()))
                .collect(Collectors.joining("\n"));
        return tasks.story(userId, lines, json.writeValueAsString(words), "Truyện " + today);
    }

    @Transactional(readOnly = true)
    public TodayStoryResponse todayStory(Long userId) {
        ZoneId zone = accounts.zoneOf(userId);
        Instant start = LocalDate.ofInstant(clock.instant(), zone).atStartOfDay(zone).toInstant();
        return new TodayStoryResponse(tasks.latest(userId, LoaiYeuCauAi.TRUYEN, start)
                .filter(found -> !found.thatBai())
                .map(found -> found.id().toString())
                .orElse(null));
    }

}
