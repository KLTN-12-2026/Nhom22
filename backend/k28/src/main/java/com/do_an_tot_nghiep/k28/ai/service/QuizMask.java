package com.do_an_tot_nghiep.k28.ai.service;

import tools.jackson.databind.JsonNode;
import tools.jackson.databind.node.ObjectNode;

final class QuizMask {

    private QuizMask() {
    }

    static JsonNode hideUnanswered(JsonNode ketQua) {
        for (String field : new String[]{"baiTap", "cauHoi"}) {
            for (JsonNode item : ketQua.path(field)) {
                if (item instanceof ObjectNode node && !node.path("dung").isBoolean()) {
                    node.remove("dapAn");
                    node.remove("giaiThich");
                }
            }
        }
        return ketQua;
    }
}
