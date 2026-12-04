package com.do_an_tot_nghiep.k28.learning.service;

import com.do_an_tot_nghiep.k28.common.exception.ApiException;
import com.do_an_tot_nghiep.k28.common.exception.ErrorCode;
import com.do_an_tot_nghiep.k28.content.service.CardService;
import com.do_an_tot_nghiep.k28.learning.dto.KnownCardResponse;
import com.do_an_tot_nghiep.k28.learning.dto.TienDoResponse;
import com.do_an_tot_nghiep.k28.learning.entity.PhienHoc;
import com.do_an_tot_nghiep.k28.learning.entity.PhienHocThe;
import com.do_an_tot_nghiep.k28.learning.entity.TienDoThe;
import com.do_an_tot_nghiep.k28.learning.entity.enums.TrangThaiPhienHoc;
import com.do_an_tot_nghiep.k28.learning.entity.enums.TrangThaiPhienHocThe;
import com.do_an_tot_nghiep.k28.learning.entity.enums.TrangThaiTienDo;
import com.do_an_tot_nghiep.k28.learning.repository.LichSuOnRepository;
import com.do_an_tot_nghiep.k28.learning.repository.PhienHocRepository;
import com.do_an_tot_nghiep.k28.learning.repository.PhienHocTheRepository;
import com.do_an_tot_nghiep.k28.learning.repository.TienDoTheRepository;
import java.time.Clock;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import tools.jackson.databind.json.JsonMapper;

@Service
@RequiredArgsConstructor
public class KnownCardService {

    private record Snapshot(SrsState truoc, long phienBanSau) {
    }

    private final SrsCalculator calculator = new SrsCalculator();

    private final Clock clock;
    private final TienDoTheRepository progress;
    private final PhienHocRepository sessions;
    private final PhienHocTheRepository queue;
    private final LichSuOnRepository history;
    private final CardService cardService;
    private final JsonMapper json;

    @Transactional
    public KnownCardResponse mark(Long userId, Long sessionId, Long theId) {
        PhienHoc session = lock(userId, sessionId);
        if (session.getTrangThai() != TrangThaiPhienHoc.DANG_HOC) {
            throw new ApiException(ErrorCode.CONFLICT, "Phiên học đã kết thúc");
        }
        PhienHocThe item = item(session, theId);
        if (item.getTrangThai() != TrangThaiPhienHocThe.CHUA_TRA_LOI || !cardService.isStudyable(userId, theId)) {
            throw new ApiException(ErrorCode.BUSINESS_RULE, "Thẻ này không còn chờ trả lời trong phiên");
        }
        TienDoThe row = progress.findByNguoiDungIdAndTheIdAndChieuHoc(userId, theId, session.getChieuHoc())
                .orElseGet(() -> progress.saveAndFlush(TienDoThe.create(userId, theId, session.getChieuHoc())));
        if (history.existsByPhienIdAndTienDoId(session.getId(), row.getId())) {
            throw new ApiException(ErrorCode.BUSINESS_RULE,
                    "Thẻ này đã được chấm trong phiên nên không đánh dấu đã biết được");
        }
        SrsState before = row.toState();
        if (before.trangThai() == TrangThaiTienDo.TAM_NGUNG
                || before.khoangOnNgay() >= SrsCalculator.KNOWN_INTERVAL_DAYS) {
            throw new ApiException(ErrorCode.BUSINESS_RULE, "Thẻ này đang tạm ngưng hoặc đã có lịch ôn dài hơn");
        }
        row.apply(calculator.alreadyKnown(before, clock.instant()));
        row = progress.saveAndFlush(row);
        item.markKnown(json.writeValueAsString(new Snapshot(before, row.getVersion())));
        queue.saveAndFlush(item);
        return new KnownCardResponse(String.valueOf(theId), TienDoResponse.of(row));
    }

    @Transactional
    public KnownCardResponse undo(Long userId, Long sessionId, Long theId) {
        PhienHoc session = lock(userId, sessionId);
        PhienHocThe item = item(session, theId);
        if (item.getTruocDaBietJson() == null) {
            throw new ApiException(ErrorCode.BUSINESS_RULE, "Thẻ này không có thao tác nào để hoàn tác");
        }
        Snapshot snapshot = json.readValue(item.getTruocDaBietJson(), Snapshot.class);
        TienDoThe row = progress.findByNguoiDungIdAndTheIdAndChieuHoc(userId, theId, session.getChieuHoc())
                .filter(found -> found.getVersion() == snapshot.phienBanSau())
                .orElseThrow(() -> new ApiException(
                        ErrorCode.CONFLICT, "Lịch của thẻ đã đổi nên không hoàn tác được"));
        row.apply(snapshot.truoc());
        row = progress.saveAndFlush(row);
        item.undoKnown(session.getTrangThai() == TrangThaiPhienHoc.DANG_HOC);
        queue.saveAndFlush(item);
        return new KnownCardResponse(String.valueOf(theId), TienDoResponse.of(row));
    }

    private PhienHoc lock(Long userId, Long sessionId) {
        return sessions.lockOwned(sessionId, userId)
                .orElseThrow(() -> new ApiException(ErrorCode.NOT_FOUND, "Không tìm thấy phiên học"));
    }

    private PhienHocThe item(PhienHoc session, Long theId) {
        return queue.findByPhienIdAndTheIdAndChieuHoc(session.getId(), theId, session.getChieuHoc())
                .orElseThrow(() -> new ApiException(
                        ErrorCode.BUSINESS_RULE, "Thẻ này không có trong hàng đợi của phiên"));
    }
}
