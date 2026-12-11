package com.do_an_tot_nghiep.k28.content.service;

import com.do_an_tot_nghiep.k28.common.exception.ApiException;
import com.do_an_tot_nghiep.k28.common.exception.ErrorCode;
import com.do_an_tot_nghiep.k28.content.dto.ExcelCommitResponse;
import com.do_an_tot_nghiep.k28.content.dto.ExcelPreviewResponse.Row;
import com.do_an_tot_nghiep.k28.content.entity.TheTuVung;
import com.do_an_tot_nghiep.k28.content.entity.enums.QuyenTruyCap;
import com.do_an_tot_nghiep.k28.content.mapper.ExcelMapper;
import com.do_an_tot_nghiep.k28.content.repository.BoTheRepository;
import com.do_an_tot_nghiep.k28.content.repository.CardLinkRepository;
import com.do_an_tot_nghiep.k28.content.repository.ExcelImportRequestRepository;
import com.do_an_tot_nghiep.k28.content.repository.TheTuVungRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Isolation;
import org.springframework.transaction.annotation.Transactional;
import tools.jackson.databind.json.JsonMapper;
import java.time.Clock;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Service
@RequiredArgsConstructor
public class ExcelCommitTransaction {
    private final ExcelImportRequestRepository requests;
    private final CardLimitService limits;
    private final BoTheRepository decks;
    private final TheTuVungRepository cards;
    private final CardLinkRepository links;
    private final ExcelPreviewRulesService rules;
    private final ExcelMapper mapper;
    private final JsonMapper json;
    private final Clock clock;
    private final PublicDeckSafety publicSafety;

    @Transactional(readOnly = true, isolation = Isolation.READ_COMMITTED)
    public ExcelCommitResponse replay(Long userId, String key, String importId, String hash) {
        return requests.find(userId, key)
                .map(entry -> replay(entry, importId, hash)).orElse(null);
    }

    @Transactional(isolation = Isolation.READ_COMMITTED)
    public ExcelCommitResponse commit(Long userId, String key, String hash,
                                     ExcelImportSnapshot snapshot, List<Integer> selected) {
        var previous = requests.find(userId, key);
        if (previous.isPresent()) {
            return replay(previous.get(), snapshot.importId(), hash);
        }
        var deck = decks.findOwnedForUpdate(snapshot.deckId(), userId)
                .orElseThrow(() -> new ApiException(ErrorCode.NOT_FOUND, "Không tìm thấy bộ thẻ"));
        var entry = requests.reserveAndLock(userId, key, snapshot.importId(),
                deck.getId(), hash, clock.instant());
        checkRequest(entry, snapshot.importId(), hash);
        if (entry.completed()) {
            return replay(entry, snapshot.importId(), hash);
        }
        if (!clock.instant().isBefore(snapshot.expiresAt())) {
            throw new ApiException(ErrorCode.NOT_FOUND, "Bản xem trước Excel đã hết hạn");
        }
        Map<Integer, Row> byNumber = new HashMap<>();
        snapshot.rows().forEach(row -> byNumber.put(row.rowNumber(), row));
        List<Row> rows = selected.stream().map(number -> {
            Row row = byNumber.get(number);
            if (row == null || !row.valid()) {
                throw new ApiException(ErrorCode.VALIDATION_FAILED, "rowNumbers",
                        "Chỉ chọn dòng hợp lệ trong bản xem trước");
            }
            return row;
        }).toList();
        var checked = rules.evaluate(userId, deck.getId(), rows);
        if (checked.stream().anyMatch(row -> !row.valid())) {
            throw new ApiException(ErrorCode.CONFLICT, "nhanIds",
                    "Nhãn đã thay đổi, hãy tạo bản xem trước mới");
        }
        limits.requireCapacity(userId, checked.size());
        List<Long> inserted = new ArrayList<>();
        for (Row row : checked) {
            var data = mapper.toRequest(row.data());
            var card = TheTuVung.builder().boTheId(deck.getId())
                    .tu(data.tu()).tuLoai(CardText.nullable(data.tuLoai()))
                    .nghiaVi(data.nghiaVi()).phienAm(CardText.nullable(data.phienAm()))
                    .viDuEn(CardText.nullable(data.viDuEn())).dichVi(CardText.nullable(data.dichVi()))
                    .doKho(data.doKho()).nguon(CardText.nullable(data.nguon())).build();
            card.updateExamples(data.viDuThem());
            if (deck.getQuyenTruyCap() == QuyenTruyCap.CONG_KHAI) {
                publicSafety.requireCard(card);
            }
            cards.saveAndFlush(card);
            links.replaceTags(card.getId(), data.nhanIds().stream().map(Long::valueOf).toList(), clock.instant());
            inserted.add(card.getId());
        }
        var finalRows = rules.evaluate(userId, deck.getId(), checked);
        List<ExcelCommitResponse.ResultItem> results = new ArrayList<>();
        for (int index = 0; index < finalRows.size(); index++) {
            var row = finalRows.get(index);
            String id = inserted.get(index).toString();
            var duplicates = row.theTrungIds().stream().filter(value -> !value.equals(id)).toList();
            results.add(new ExcelCommitResponse.ResultItem(row.rowNumber(), id,
                    !duplicates.isEmpty() || !row.dongTrungNumbers().isEmpty(),
                    duplicates, row.dongTrungNumbers()));
        }
        var response = new ExcelCommitResponse(snapshot.importId(), deck.getId().toString(),
                results.size(), List.copyOf(results));
        requests.complete(entry.id(), json.writeValueAsString(response), clock.instant());
        return response;
    }

    private ExcelCommitResponse replay(ExcelImportRequestRepository.Entry entry, String importId, String hash) {
        checkRequest(entry, importId, hash);
        if (!entry.completed() || entry.responseJson() == null) {
            throw new IllegalStateException("Committed Excel request is incomplete");
        }
        var response = json.readValue(entry.responseJson(), ExcelCommitResponse.class);
        if (!importId.equals(response.importId()) || !entry.deckId().toString().equals(response.boTheId())) {
            throw new IllegalStateException("Excel response snapshot is inconsistent");
        }
        return response;
    }

    private void checkRequest(ExcelImportRequestRepository.Entry entry, String importId, String hash) {
        if (!entry.importId().equals(importId) || !entry.hash().equals(hash)) {
            throw new ApiException(ErrorCode.CONFLICT, "Idempotency-Key",
                    "Idempotency-Key đã dùng cho yêu cầu khác");
        }
    }
}
