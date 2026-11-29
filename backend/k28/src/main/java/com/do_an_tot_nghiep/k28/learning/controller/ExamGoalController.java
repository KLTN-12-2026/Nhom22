package com.do_an_tot_nghiep.k28.learning.controller;

import com.do_an_tot_nghiep.k28.common.security.CurrentUser;
import com.do_an_tot_nghiep.k28.learning.dto.ExamGoalRequest;
import com.do_an_tot_nghiep.k28.learning.dto.ExamGoalResponse;
import com.do_an_tot_nghiep.k28.learning.service.ExamGoalService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequiredArgsConstructor
@RequestMapping("/api/v1/me/exam-goal")
public class ExamGoalController {

    private final CurrentUser currentUser;
    private final ExamGoalService goals;

    @GetMapping
    public ResponseEntity<ExamGoalResponse> get() {
        return goals.get(currentUser.id())
                .map(ResponseEntity::ok)
                .orElseGet(() -> ResponseEntity.noContent().build());
    }

    @PutMapping
    public ExamGoalResponse put(@Valid @RequestBody ExamGoalRequest request) {
        return goals.put(currentUser.id(), request);
    }

    @DeleteMapping
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete() {
        goals.delete(currentUser.id());
    }
}
