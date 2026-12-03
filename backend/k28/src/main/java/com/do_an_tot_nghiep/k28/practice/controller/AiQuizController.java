package com.do_an_tot_nghiep.k28.practice.controller;

import com.do_an_tot_nghiep.k28.common.security.CurrentUser;
import com.do_an_tot_nghiep.k28.practice.dto.QuizAnswerRequest;
import com.do_an_tot_nghiep.k28.practice.dto.QuizAnswerResponse;
import com.do_an_tot_nghiep.k28.practice.service.AiQuizService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequiredArgsConstructor
@RequestMapping("/api/v1/practice/ai-quizzes")
public class AiQuizController {

    private final CurrentUser currentUser;
    private final AiQuizService quizzes;

    @PostMapping("/{requestId}/answers")
    public QuizAnswerResponse answer(@PathVariable Long requestId, @Valid @RequestBody QuizAnswerRequest request) {
        return quizzes.answer(currentUser.id(), requestId, request);
    }
}
