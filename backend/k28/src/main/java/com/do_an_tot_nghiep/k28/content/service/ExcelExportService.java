package com.do_an_tot_nghiep.k28.content.service;

import com.do_an_tot_nghiep.k28.content.entity.TheTuVung;
import com.do_an_tot_nghiep.k28.content.entity.ViDuThem;
import com.do_an_tot_nghiep.k28.common.exception.ApiException;
import com.do_an_tot_nghiep.k28.common.exception.ErrorCode;
import com.do_an_tot_nghiep.k28.content.repository.BoTheRepository;
import com.do_an_tot_nghiep.k28.content.repository.CardLinkRepository;
import com.do_an_tot_nghiep.k28.content.repository.TheTuVungRepository;
import lombok.RequiredArgsConstructor;
import org.apache.poi.ss.usermodel.Row;
import org.apache.poi.xssf.usermodel.XSSFSheet;
import org.apache.poi.xssf.usermodel.XSSFWorkbook;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.io.IOException;
import java.io.ByteArrayOutputStream;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.ArrayList;
import java.util.Arrays;

@Service
@RequiredArgsConstructor
public class ExcelExportService {
    private final BoTheRepository decks;
    private final TheTuVungRepository cards;
    private final CardLinkRepository links;

    @Transactional(readOnly = true)
    public byte[] export(Long userId, Long deckId) {
        var deck = decks.findByIdAndXoaAtIsNull(deckId)
                .filter(value -> userId.equals(value.getChuSoHuuId()))
                .orElseThrow(() -> new ApiException(ErrorCode.NOT_FOUND, "Không tìm thấy bộ thẻ"));
        try (var workbook = new XSSFWorkbook(); var output = new ByteArrayOutputStream()) {
            var sheet = workbook.createSheet("The tu vung");
            append(sheet, 0, ExcelImportParser.FIELDS);
            int line = 1;
            int page = 0;
            while (true) {
                var batch = cards.findByBoTheIdAndXoaAtIsNullOrderByIdAsc(deck.getId(),
                        PageRequest.of(page++, 500, Sort.unsorted()));
                Map<Long, List<String>> tagIds = new HashMap<>();
                links.findTags(batch.stream().map(card -> card.getId()).toList())
                        .forEach(link -> tagIds.computeIfAbsent(link.theId(), n -> new ArrayList<>())
                                .add(link.nhanId().toString()));
                for (var card : batch) {
                    append(sheet, line++, Arrays.asList(card.getTu(), card.getTuLoai(),
                            card.getNghiaVi(), card.getPhienAm(),
                            card.getViDuEn(), card.getDichVi(), String.valueOf(card.getDoKho()),
                            card.getNguon(), String.join(";", tagIds.getOrDefault(card.getId(), List.of())),
                            exampleCell(card, 0, true), exampleCell(card, 0, false),
                            exampleCell(card, 1, true), exampleCell(card, 1, false)));
                }
                if (!batch.hasNext()) {
                    break;
                }
            }
            workbook.write(output);
            return output.toByteArray();
        } catch (IOException ex) {
            throw new IllegalStateException("Cannot export Excel", ex);
        }
    }

    private static void append(XSSFSheet sheet, int index, List<String> values) {
        Row row = sheet.createRow(index);
        for (int column = 0; column < values.size(); column++) {
            String value = values.get(column);
            if (value != null && !value.isEmpty()) {
                row.createCell(column).setCellValue(value);
            }
        }
    }

    private static String exampleCell(TheTuVung card, int index, boolean english) {
        if (index >= card.getViDuThem().size()) {
            return "";
        }
        ViDuThem example = card.getViDuThem().get(index);
        return english ? example.viDuEn() : example.dichVi();
    }
}
