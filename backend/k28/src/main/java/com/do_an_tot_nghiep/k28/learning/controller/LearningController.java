package com.do_an_tot_nghiep.k28.learning.controller;

import java.util.List;
import com.do_an_tot_nghiep.k28.learning.service.PlacementService;
import com.do_an_tot_nghiep.k28.learning.service.LevelSuggestionService;
import com.do_an_tot_nghiep.k28.learning.service.KnownCardService;
import com.do_an_tot_nghiep.k28.learning.dto.PlacementResultResponse;
import com.do_an_tot_nghiep.k28.learning.dto.PlacementRequest;
import com.do_an_tot_nghiep.k28.learning.dto.PlacementQuestionResponse;
import com.do_an_tot_nghiep.k28.learning.dto.LevelDecisionRequest;
import com.do_an_tot_nghiep.k28.learning.dto.KnownCardResponse;
import com.do_an_tot_nghiep.k28.learning.dto.KnownCardRequest;
import com.do_an_tot_nghiep.k28.common.security.CurrentUser;
import com.do_an_tot_nghiep.k28.common.web.PageResponse;
import com.do_an_tot_nghiep.k28.learning.dto.ChuoiNgayResponse;
import com.do_an_tot_nghiep.k28.learning.dto.CreateSessionRequest;
import com.do_an_tot_nghiep.k28.learning.dto.HistoryQuery;
import com.do_an_tot_nghiep.k28.learning.dto.LichSuOnResponse;
import com.do_an_tot_nghiep.k28.learning.dto.ReviewRequest;
import com.do_an_tot_nghiep.k28.learning.dto.ReviewResponse;
import com.do_an_tot_nghiep.k28.learning.dto.SessionSummaryResponse;
import com.do_an_tot_nghiep.k28.learning.dto.StudySessionResponse;
import com.do_an_tot_nghiep.k28.learning.dto.TodayPlanResponse;
import com.do_an_tot_nghiep.k28.learning.dto.TodayQuery;
import com.do_an_tot_nghiep.k28.learning.service.HistoryService;
import com.do_an_tot_nghiep.k28.learning.service.LearningPlanService;
import com.do_an_tot_nghiep.k28.learning.service.ReviewService;
import com.do_an_tot_nghiep.k28.learning.service.StreakService;
import com.do_an_tot_nghiep.k28.learning.service.StudySessionService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.net.URI;

@RestController
@RequestMapping("/api/v1/learning")
@RequiredArgsConstructor
public class LearningController {

    private final LearningPlanService planService;
    private final CurrentUser currentUser;
    private final StudySessionService sessionService;
    private final ReviewService reviewService;
    private final HistoryService historyService;
    private final StreakService streakService;
    private final KnownCardService knownCards;
    private final LevelSuggestionService levelSuggestions;
    private final PlacementService placement;

    @GetMapping("/today")
    public TodayPlanResponse today(@Valid @ModelAttribute TodayQuery query) {
        return planService.today(currentUser.id(), query);
    }

    @GetMapping("/streak")
    public ChuoiNgayResponse streak() {
        return streakService.status(currentUser.id());
    }

    @PostMapping("/streak/restore")
    public ChuoiNgayResponse restoreStreak() {
        return streakService.restore(currentUser.id());
    }

    @PostMapping("/sessions")
    public ResponseEntity<StudySessionResponse> create(
            @Valid @RequestBody CreateSessionRequest request
    ) {
        StudySessionResponse response = sessionService.create(currentUser.id(), request);
        return ResponseEntity.created(
                URI.create("/api/v1/learning/sessions/" + response.id())
        ).body(response);
    }

    @PostMapping("/sessions/{id}/reviews")
    public ResponseEntity<ReviewResponse> review(
            @PathVariable("id") Long id,
            @Valid @RequestBody ReviewRequest request
    ) {
        ReviewService.Outcome outcome =
                reviewService.record(currentUser.id(), id, request);
        return ResponseEntity
                .status(outcome.replayed() ? HttpStatus.OK : HttpStatus.CREATED)
                .body(outcome.body());
    }

    @GetMapping("/sessions/{id}")
    public StudySessionResponse get(@PathVariable("id") Long id) {
        return sessionService.get(currentUser.id(), id);
    }

    @PostMapping("/sessions/{id}/finish")
    public SessionSummaryResponse finish(@PathVariable("id") Long id) {
        return sessionService.finish(currentUser.id(), id);
    }

    @PostMapping("/sessions/{id}/known")
    public KnownCardResponse markKnown(@PathVariable("id") Long id, @Valid @RequestBody KnownCardRequest request) {
        return knownCards.mark(currentUser.id(), id, Long.valueOf(request.theId()));
    }

    @DeleteMapping("/sessions/{id}/known/{theId}")
    public KnownCardResponse undoKnown(@PathVariable("id") Long id, @PathVariable("theId") Long theId) {
        return knownCards.undo(currentUser.id(), id, theId);
    }

    @PostMapping("/level-suggestion")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void decideLevel(@Valid @RequestBody LevelDecisionRequest request) {
        levelSuggestions.decide(currentUser.id(), request);
    }

    @GetMapping("/placement")
    public List<PlacementQuestionResponse> placementQuestions() {
        return placement.questions();
    }

    @PostMapping("/placement")
    public PlacementResultResponse gradePlacement(@Valid @RequestBody PlacementRequest request) {
        return placement.grade(request);
    }

    @GetMapping("/history")
    public PageResponse<LichSuOnResponse> history(@Valid @ModelAttribute HistoryQuery query) {
        return historyService.list(currentUser.id(), query);
    }
}
