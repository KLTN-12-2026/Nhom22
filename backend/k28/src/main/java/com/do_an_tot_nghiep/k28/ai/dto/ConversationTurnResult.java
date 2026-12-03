package com.do_an_tot_nghiep.k28.ai.dto;

import java.util.List;

public record ConversationTurnResult(String traLoi, String nhanXet, List<String> tuDaDung,
                                     List<String> tuDungSai, List<Integer> nhiemVuDat) {
}
