package com.do_an_tot_nghiep.k28.content.service;

import com.do_an_tot_nghiep.k28.common.exception.ApiException;
import com.do_an_tot_nghiep.k28.common.exception.ErrorCode;
import com.do_an_tot_nghiep.k28.common.exception.ErrorResponse.FieldErrorItem;
import com.do_an_tot_nghiep.k28.content.dto.ExcelMappingRequest;
import org.apache.poi.ss.usermodel.Cell;
import org.apache.poi.ss.usermodel.CellType;
import org.apache.poi.ss.usermodel.DateUtil;
import org.apache.poi.ss.usermodel.Row;
import org.apache.poi.xssf.usermodel.XSSFWorkbook;
import org.springframework.stereotype.Component;
import org.springframework.web.multipart.MultipartFile;

import java.io.ByteArrayInputStream;
import java.io.IOException;
import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.HashSet;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@Component
public class ExcelImportParser {

    public static final int MAX_FILE_BYTES = 1_048_576;
    public static final int MAX_ROWS = 1000;

    public static final List<String> FIELDS = List.of(
            "tu", "tuLoai", "nghiaVi", "phienAm",
            "viDuEn", "dichVi", "doKho", "nguon", "nhanIds",
            "viDu2En", "viDu2Dich", "viDu3En", "viDu3Dich"
    );

    public ParsedFile parse(MultipartFile file, ExcelMappingRequest mapping) {
        byte[] bytes = readBytes(file);

        try (var workbook = new XSSFWorkbook(new ByteArrayInputStream(bytes))) {
            if (workbook.getNumberOfSheets() == 0) {
                throw invalid("file", "Tệp Excel không có trang tính");
            }
            return parseSheet(workbook.getSheetAt(0), mapping);
        } catch (ApiException ex) {
            throw ex;
        } catch (IOException | RuntimeException ex) {
            throw invalid("file", "Tệp phải là Excel .xlsx hợp lệ");
        }
    }

    private ParsedFile parseSheet(Iterable<Row> sheet, ExcelMappingRequest mapping) {
        var iterator = sheet.iterator();
        Row first = iterator.hasNext() ? iterator.next() : null;

        if (first == null || first.getRowNum() != 0) {
            throw invalid("file", "Tệp Excel không có header ở dòng đầu tiên");
        }

        List<String> headers = readHeaders(first);
        Map<String, Integer> columns = resolveColumns(headers, mapping);
        List<String> ignored = headers.stream()
                .filter(header -> !columns.containsValue(headers.indexOf(header)))
                .toList();

        List<ParsedRow> rows = new ArrayList<>();

        while (iterator.hasNext()) {
            Row row = iterator.next();

            if (isBlank(row)) {
                continue;
            }

            if (rows.size() == MAX_ROWS) {
                throw invalid("file", "Tệp Excel chỉ được chứa tối đa 1000 dòng dữ liệu");
            }

            List<FieldErrorItem> errors = new ArrayList<>();
            Map<String, String> values = new LinkedHashMap<>();

            for (String field : FIELDS) {
                Integer index = columns.get(field);
                Cell cell = index == null ? null : row.getCell(index);
                if (cell != null && cell.getCellType() == CellType.FORMULA) {
                    errors.add(new FieldErrorItem(field, "Ô không được chứa công thức"));
                }
                values.put(field, text(cell));
            }

            for (Cell cell : row) {
                if (cell.getColumnIndex() >= headers.size() && !text(cell).isBlank()) {
                    errors.add(new FieldErrorItem("row", "Dòng có dữ liệu nằm ngoài các cột có header"));
                    break;
                }
            }

            rows.add(new ParsedRow(rows.size() + 1, Map.copyOf(values), List.copyOf(errors)));
        }

        if (rows.isEmpty()) {
            throw invalid("file", "Tệp Excel phải có ít nhất một dòng dữ liệu");
        }

        return new ParsedFile(ignored, List.copyOf(rows));
    }

    private static boolean isBlank(Row row) {
        for (Cell cell : row) {
            if (!text(cell).isBlank()) {
                return false;
            }
        }
        return true;
    }

    private static String text(Cell cell) {
        if (cell == null) {
            return "";
        }
        return switch (cell.getCellType()) {
            case STRING -> cell.getStringCellValue();
            case NUMERIC -> DateUtil.isCellDateFormatted(cell)
                    ? cell.getLocalDateTimeCellValue().toLocalDate().toString()
                    : BigDecimal.valueOf(cell.getNumericCellValue()).stripTrailingZeros().toPlainString();
            case BOOLEAN -> String.valueOf(cell.getBooleanCellValue());
            case FORMULA -> cell.getCellFormula();
            default -> "";
        };
    }

    private byte[] readBytes(MultipartFile file) {
        if (file == null || file.isEmpty()) {
            throw invalid("file", "Chọn tệp Excel có dữ liệu");
        }

        if (file.getSize() > MAX_FILE_BYTES) {
            throw invalid("file", "Tệp Excel không được vượt quá 1 MB");
        }

        try (var input = file.getInputStream()) {
            byte[] bytes = input.readNBytes(MAX_FILE_BYTES + 1);

            if (bytes.length > MAX_FILE_BYTES) {
                throw invalid("file", "Tệp Excel không được vượt quá 1 MB");
            }

            return bytes;
        } catch (IOException ex) {
            throw invalid("file", "Không đọc được tệp Excel, vui lòng chọn lại");
        }
    }

    private List<String> readHeaders(Row row) {
        List<String> headers = new ArrayList<>();
        HashSet<String> seen = new HashSet<>();
        int width = Math.max(row.getLastCellNum(), 0);

        while (width > 0 && text(row.getCell(width - 1)).isBlank()) {
            width--;
        }

        if (width == 0) {
            throw invalid("file", "Tệp Excel không có header ở dòng đầu tiên");
        }

        for (int index = 0; index < width; index++) {
            Cell cell = row.getCell(index);
            String header = text(cell);

            if (header.isBlank() || header.length() > 200
                    || cell.getCellType() == CellType.FORMULA) {
                throw invalid("file", "Header phải có tên và không vượt quá 200 ký tự");
            }

            if (!seen.add(header)) {
                throw invalid("file", "Header bị trùng: " + header);
            }

            headers.add(header);
        }

        return List.copyOf(headers);
    }

    private Map<String, Integer> resolveColumns(
            List<String> headers,
            ExcelMappingRequest mapping
    ) {
        Map<String, String> selected = new LinkedHashMap<>();

        if (mapping == null) {
            for (String header : headers) {
                if (!FIELDS.contains(header)) {
                    throw invalid("mapping", "Cột chưa hỗ trợ: " + header + ". Hãy ánh xạ cột");
                }
                selected.put(header, header);
            }
        } else {
            if (mapping.columns() == null
                    || mapping.columns().size() < 2
                    || mapping.columns().size() > FIELDS.size()) {
                throw invalid("mapping", "Ánh xạ từ 2 đến " + FIELDS.size() + " cột");
            }

            for (var entry : mapping.columns().entrySet()) {
                String field = entry.getKey();
                String header = entry.getValue();

                if (field == null || !FIELDS.contains(field)) {
                    throw invalid("mapping", "Trường đích không được hỗ trợ");
                }
                if (header == null || !headers.contains(header)) {
                    throw invalid("mapping", "Header được ánh xạ không tồn tại");
                }

                selected.put(field, header);
            }
        }

        if (!selected.containsKey("tu") || !selected.containsKey("nghiaVi")) {
            throw invalid("mapping", "Tệp Excel phải có cột từ và nghĩa tiếng Việt");
        }

        if (new HashSet<>(selected.values()).size() != selected.size()) {
            throw invalid("mapping", "Không dùng một cột nguồn cho nhiều trường đích");
        }

        Map<String, Integer> columns = new LinkedHashMap<>();
        selected.forEach((field, header) -> columns.put(field, headers.indexOf(header)));
        return Map.copyOf(columns);
    }

    private ApiException invalid(String field, String message) {
        return new ApiException(ErrorCode.VALIDATION_FAILED, field, message);
    }

    public record ParsedFile(
            List<String> ignoredColumns,
            List<ParsedRow> rows
    ) {
    }

    public record ParsedRow(
            int rowNumber,
            Map<String, String> rawValues,
            List<FieldErrorItem> fieldErrors
    ) {
    }
}
