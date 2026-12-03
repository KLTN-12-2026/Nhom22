package com.do_an_tot_nghiep.k28.learning.service;

import com.do_an_tot_nghiep.k28.learning.entity.enums.ChieuHoc;
import com.do_an_tot_nghiep.k28.learning.repository.TienDoTheRepository;
import java.time.Duration;
import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.Collection;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Propagation;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class PracticeEvidenceService {

    private static final Duration HOI_LAI_SAU = Duration.ofDays(1);

    private final TienDoTheRepository progress;

    @Transactional(propagation = Propagation.MANDATORY)
    public int answeredWrong(Long userId, ChieuHoc chieuHoc, Collection<Long> theIds, Instant now) {
        if (theIds.isEmpty()) {
            return 0;
        }
        Instant luc = now.truncatedTo(ChronoUnit.MILLIS);
        Instant hanMoi = luc.plus(HOI_LAI_SAU);
        progress.logBringForward(userId, chieuHoc.name(), theIds, hanMoi, luc.minus(HOI_LAI_SAU), luc);
        return progress.bringForward(userId, chieuHoc.name(), theIds, hanMoi, luc);
    }

    @Transactional(propagation = Propagation.MANDATORY)
    public int flaggedByAi(Long userId, ChieuHoc chieuHoc, Collection<Long> theIds, Instant now) {
        if (theIds.isEmpty()) {
            return 0;
        }
        Instant luc = now.truncatedTo(ChronoUnit.MILLIS);
        return progress.dueNoLaterThan(userId, chieuHoc.name(), theIds, luc.plus(HOI_LAI_SAU), luc);
    }
}
