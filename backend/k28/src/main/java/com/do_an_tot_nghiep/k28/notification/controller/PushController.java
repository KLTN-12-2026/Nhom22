package com.do_an_tot_nghiep.k28.notification.controller;

import com.do_an_tot_nghiep.k28.common.security.CurrentUser;
import com.do_an_tot_nghiep.k28.notification.dto.PushConfigResponse;
import com.do_an_tot_nghiep.k28.notification.dto.PushSubscriptionRequest;
import com.do_an_tot_nghiep.k28.notification.service.PushService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/me/push-subscription")
@RequiredArgsConstructor
public class PushController {

    private final PushService pushService;
    private final CurrentUser currentUser;

    @GetMapping
    public PushConfigResponse config() {
        return pushService.config();
    }

    @PutMapping
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void subscribe(@Valid @RequestBody PushSubscriptionRequest request) {
        pushService.subscribe(currentUser.id(), request.endpoint());
    }

    @PostMapping("/remove")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void unsubscribe(@Valid @RequestBody PushSubscriptionRequest request) {
        pushService.unsubscribe(currentUser.id(), request.endpoint());
    }
}
