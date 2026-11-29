package com.do_an_tot_nghiep.k28.practice.controller;

import com.do_an_tot_nghiep.k28.ai.dto.AiRequestAcceptedResponse;
import com.do_an_tot_nghiep.k28.common.security.CurrentUser;
import com.do_an_tot_nghiep.k28.practice.dto.PersonalReviewResponse;
import com.do_an_tot_nghiep.k28.practice.service.PersonalReviewService;
import java.net.URI;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequiredArgsConstructor
@RequestMapping("/api/v1/practice/personal-review")
public class PersonalReviewController {

    private final CurrentUser currentUser;
    private final PersonalReviewService personalReview;

    @GetMapping
    public PersonalReviewResponse profile() {
        return personalReview.profile(currentUser.id());
    }

    @PostMapping("/plan")
    public ResponseEntity<AiRequestAcceptedResponse> plan() {
        PersonalReviewService.Plan plan = personalReview.plan(currentUser.id());
        URI location = URI.create("/api/v1/ai/requests/" + plan.body().requestId());
        return plan.created()
                ? ResponseEntity.accepted().location(location).body(plan.body())
                : ResponseEntity.ok().location(location).body(plan.body());
    }
}
