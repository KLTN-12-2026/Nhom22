package com.do_an_tot_nghiep.k28.practice.service.recommendation;

import com.do_an_tot_nghiep.k28.practice.dto.RecommendationEvidenceResponse;
import com.do_an_tot_nghiep.k28.practice.repository.NotebookCardRow;
import com.do_an_tot_nghiep.k28.practice.repository.SoTayTuKhoRepository;
import java.time.Duration;
import java.time.Instant;
import java.util.List;
import java.util.Map;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;

@Component
@RequiredArgsConstructor
public class RecentMistakeRule implements RecommendationRule {

    static final int SO_NGAY = 7;
    static final int SO_THE_TOI_DA = 10;

    private final SoTayTuKhoRepository notebook;
    private final RecommendationCards cards;

    @Override
    public MaLyDoGoiY code() {
        return MaLyDoGoiY.SAI_BAI_LUYEN;
    }

    @Override
    public List<RecommendationCandidate> evaluate(Long userId, Instant now) {
        List<Long> wrong = notebook.recentWrongCardIds(userId, now.minus(Duration.ofDays(SO_NGAY)));
        Map<Long, NotebookCardRow> usable = cards.usable(userId, wrong);
        List<Long> ids = wrong.stream().filter(usable::containsKey).limit(SO_THE_TOI_DA).toList();
        if (ids.isEmpty()) {
            return List.of();
        }
        return List.of(new RecommendationCandidate(
                code(),
                "Luyện lại %d từ bạn trả lời sai trong %d ngày qua".formatted(ids.size(), SO_NGAY),
                ids,
                RecommendationEvidenceResponse.builder()
                        .soSai(ids.size())
                        .soNgay(SO_NGAY)
                        .build(),
                false));
    }
}
