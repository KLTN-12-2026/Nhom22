package com.do_an_tot_nghiep.k28.ai.controller;

import com.do_an_tot_nghiep.k28.ai.dto.ConversationResponse;
import com.do_an_tot_nghiep.k28.ai.dto.ConversationSummaryResponse;
import com.do_an_tot_nghiep.k28.ai.dto.ScenarioResponse;
import com.do_an_tot_nghiep.k28.ai.dto.SendMessageRequest;
import com.do_an_tot_nghiep.k28.ai.dto.StartConversationRequest;
import com.do_an_tot_nghiep.k28.ai.service.ConversationService;
import com.do_an_tot_nghiep.k28.common.security.CurrentUser;
import jakarta.validation.Valid;
import java.net.URI;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequiredArgsConstructor
@RequestMapping("/api/v1/ai/conversations")
public class ConversationController {

    private final CurrentUser currentUser;
    private final ConversationService conversations;

    @PostMapping
    public ResponseEntity<ConversationResponse> start(@Valid @RequestBody(required = false) StartConversationRequest request) {
        ConversationResponse response = conversations.start(currentUser.id(), request);
        return ResponseEntity.created(URI.create("/api/v1/ai/conversations/" + response.id())).body(response);
    }

    @GetMapping
    public List<ConversationSummaryResponse> list() {
        return conversations.list(currentUser.id());
    }

    @GetMapping("/scenarios")
    public List<ScenarioResponse> scenarios() {
        return conversations.scenarios();
    }

    @GetMapping("/{id}")
    public ConversationResponse get(@PathVariable Long id) {
        return conversations.get(currentUser.id(), id);
    }

    @PostMapping("/{id}/messages")
    public ResponseEntity<ConversationResponse> send(@PathVariable Long id,
                                                     @Valid @RequestBody SendMessageRequest request) {
        return ResponseEntity.accepted().body(conversations.send(currentUser.id(), id, request));
    }
}
