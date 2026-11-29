package com.do_an_tot_nghiep.k28.ai.dto;

import java.time.Instant;

public record ConversationSummaryResponse(String id, String chuDe, int soLuot, Instant createdAt, Instant updatedAt) {
}
