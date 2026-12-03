package com.do_an_tot_nghiep.k28.practice.service;

import com.do_an_tot_nghiep.k28.ai.dto.PersonalReviewResult;
import com.do_an_tot_nghiep.k28.ai.dto.StoryResult;
import com.do_an_tot_nghiep.k28.ai.dto.TacDong;
import com.do_an_tot_nghiep.k28.ai.dto.TuSai;
import com.do_an_tot_nghiep.k28.ai.entity.enums.LoaiYeuCauAi;
import com.do_an_tot_nghiep.k28.ai.service.AiMistakeSink;
import com.do_an_tot_nghiep.k28.ai.service.AiTaskService;
import com.do_an_tot_nghiep.k28.common.exception.ApiException;
import com.do_an_tot_nghiep.k28.common.exception.ErrorCode;
import com.do_an_tot_nghiep.k28.practice.dto.QuizAnswerRequest;
import com.do_an_tot_nghiep.k28.practice.dto.QuizAnswerResponse;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import tools.jackson.databind.json.JsonMapper;

@Service
@RequiredArgsConstructor
public class AiQuizService {

    private final AiTaskService aiTasks;
    private final AiMistakeSink mistakes;
    private final JsonMapper json;

    @Transactional
    public QuizAnswerResponse answer(Long userId, Long requestId, QuizAnswerRequest request) {
        AiTaskService.QuizResult quiz = aiTasks.lockQuiz(userId, requestId);
        return quiz.loai() == LoaiYeuCauAi.TRUYEN
                ? story(userId, requestId, request, json.readValue(quiz.ketQuaJson(), StoryResult.class))
                : review(userId, requestId, request, json.readValue(quiz.ketQuaJson(), PersonalReviewResult.class));
    }

    private QuizAnswerResponse review(Long userId, Long requestId, QuizAnswerRequest request,
                                      PersonalReviewResult result) {
        List<PersonalReviewResult.BaiTap> items = new ArrayList<>(result.baiTap());
        PersonalReviewResult.BaiTap item = item(items, request.viTri());
        if (item.dung() != null) {
            return response(request.viTri(), item.traLoi(), item.dung(), item.dapAn(), item.giaiThich(), TacDong.KHONG);
        }
        String traLoi = request.traLoi().strip();
        boolean dung = AnswerNormalizer.matches(item.dapAn(), traLoi);
        items.set(request.viTri(), item.answered(traLoi, dung));
        aiTasks.saveQuiz(requestId, json.writeValueAsString(result.withBaiTap(items)));
        TacDong tacDong = dung ? TacDong.KHONG : mistakes.record(userId, requestId, LoaiYeuCauAi.ON_TAP_CA_NHAN,
                List.of(new TuSai(null, item.dapAn(), Map.of("traLoi", traLoi, "dapAn", item.dapAn()))));
        return response(request.viTri(), traLoi, dung, item.dapAn(), item.giaiThich(), tacDong);
    }

    private QuizAnswerResponse story(Long userId, Long requestId, QuizAnswerRequest request, StoryResult result) {
        List<StoryResult.CauHoi> items = new ArrayList<>(result.cauHoi());
        StoryResult.CauHoi item = item(items, request.viTri());
        if (item.dung() != null) {
            return response(request.viTri(), item.traLoi(), item.dung(), item.dapAn(), item.giaiThich(), TacDong.KHONG);
        }
        String traLoi = request.traLoi().strip();
        if (!item.luaChon().contains(traLoi)) {
            throw new ApiException(ErrorCode.VALIDATION_FAILED, "traLoi", "Chọn một trong các phương án");
        }
        boolean dung = item.dapAn().equals(traLoi);
        items.set(request.viTri(), item.answered(traLoi, dung));
        aiTasks.saveQuiz(requestId, json.writeValueAsString(result.withCauHoi(items)));
        TacDong tacDong = dung ? TacDong.KHONG : mistakes.record(userId, requestId, LoaiYeuCauAi.TRUYEN,
                result.tu().stream()
                        .filter(word -> word.tu().equalsIgnoreCase(item.tu()))
                        .map(word -> new TuSai(Long.valueOf(word.theId()), word.tu(), Map.of("traLoi", traLoi, "dapAn", item.dapAn())))
                        .toList());
        return response(request.viTri(), traLoi, dung, item.dapAn(), item.giaiThich(), tacDong);
    }

    private static <T> T item(List<T> items, int viTri) {
        if (viTri >= items.size()) {
            throw new ApiException(ErrorCode.VALIDATION_FAILED, "viTri", "Không có câu hỏi này");
        }
        return items.get(viTri);
    }

    private static QuizAnswerResponse response(int viTri, String traLoi, boolean dung, String dapAn,
                                               String giaiThich, TacDong tacDong) {
        return new QuizAnswerResponse(viTri, traLoi, dung, dapAn, giaiThich, !tacDong.tuGhiLoi().isEmpty(),
                tacDong.soTheKeoLich() > 0);
    }
}
