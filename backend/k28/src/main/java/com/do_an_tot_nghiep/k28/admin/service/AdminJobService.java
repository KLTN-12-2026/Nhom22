package com.do_an_tot_nghiep.k28.admin.service;

import com.do_an_tot_nghiep.k28.admin.dto.AdminJobQuery;
import com.do_an_tot_nghiep.k28.admin.dto.AdminJobResponse;
import com.do_an_tot_nghiep.k28.admin.dto.AdminJobSummaryResponse;
import com.do_an_tot_nghiep.k28.common.exception.ApiException;
import com.do_an_tot_nghiep.k28.common.exception.ErrorCode;
import com.do_an_tot_nghiep.k28.admin.entity.enums.HanhDongQuanTri;
import com.do_an_tot_nghiep.k28.admin.entity.enums.LoaiDoiTuong;
import com.do_an_tot_nghiep.k28.common.job.JobHandler;
import com.do_an_tot_nghiep.k28.common.job.entity.TacVuNen;
import com.do_an_tot_nghiep.k28.common.job.entity.enums.TrangThaiTacVu;
import com.do_an_tot_nghiep.k28.common.job.repository.TacVuNenRepository;
import com.do_an_tot_nghiep.k28.common.web.PageResponse;
import java.time.Clock;
import java.time.Instant;
import java.util.EnumMap;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.regex.Pattern;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import tools.jackson.core.JacksonException;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.json.JsonMapper;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class AdminJobService {

    private static final int MAX_THAM_CHIEU = 6;
    private static final Pattern SO = Pattern.compile("\\d{1,19}");

    private final TacVuNenRepository jobs;
    private final JsonMapper json;
    private final Clock clock;
    private final AuditService audit;
    private final List<JobHandler> handlers;

    public PageResponse<AdminJobResponse> page(AdminJobQuery query) {
        Instant now = clock.instant();
        return PageResponse.of(jobs.adminPage(query.trangThai(), query.loai(),
                        PageRequest.of(query.page(), query.size()))
                .map(job -> toResponse(job, now)));
    }

    public AdminJobResponse get(Long id) {
        return jobs.findById(id)
                .map(job -> toResponse(job, clock.instant()))
                .orElseThrow(() -> new ApiException(ErrorCode.NOT_FOUND, "Không tìm thấy tác vụ nền"));
    }

    public AdminJobSummaryResponse summary() {
        Instant now = clock.instant();
        Map<TrangThaiTacVu, Long> byState = new EnumMap<>(TrangThaiTacVu.class);
        for (TrangThaiTacVu state : TrangThaiTacVu.values()) {
            byState.put(state, 0L);
        }
        Map<String, long[]> byType = new LinkedHashMap<>();
        for (TacVuNenRepository.TypeStateRow row : jobs.typeStateCounts()) {
            byState.merge(row.getTrangThai(), row.getSoLuong(), Long::sum);
            long[] counts = byType.computeIfAbsent(row.getLoai(), key -> new long[3]);
            counts[0] += row.getSoLuong();
            if (row.getTrangThai() == TrangThaiTacVu.LOI) {
                counts[1] += row.getSoLuong();
            }
            if (row.getTrangThai() == TrangThaiTacVu.KHONG_XAC_DINH) {
                counts[2] += row.getSoLuong();
            }
        }
        List<AdminJobSummaryResponse.TrangThaiCount> states = byState.entrySet().stream()
                .map(entry -> new AdminJobSummaryResponse.TrangThaiCount(entry.getKey(), entry.getValue()))
                .toList();
        List<AdminJobSummaryResponse.LoaiCount> types = byType.entrySet().stream()
                .map(entry -> new AdminJobSummaryResponse.LoaiCount(entry.getKey(),
                        entry.getValue()[0], entry.getValue()[1], entry.getValue()[2]))
                .toList();
        return new AdminJobSummaryResponse(states, types,
                jobs.countByTrangThaiAndKhoaDenAtBefore(TrangThaiTacVu.DANG_CHAY, now), now);
    }

    private AdminJobResponse toResponse(TacVuNen job, Instant now) {
        boolean quaHanKhoa = job.getTrangThai() == TrangThaiTacVu.DANG_CHAY
                && job.getKhoaDenAt() != null && job.getKhoaDenAt().isBefore(now);
        return new AdminJobResponse(
                String.valueOf(job.getId()),
                job.getLoai(),
                job.getTrangThai(),
                job.getRetryCount(),
                job.getMaxRetry(),
                job.getNextRunAt(),
                job.getKhoaBoi(),
                job.getKhoaDenAt(),
                quaHanKhoa,
                job.getMaLoi(),
                thamChieu(job.getPayloadJson()),
                job.getCreatedAt(),
                job.getUpdatedAt(),
                canRetry(job));
    }

    @Transactional
    public AdminJobResponse retry(Long actorId, Long id, String lyDo) {
        TacVuNen job = jobs.findForUpdate(id)
                .orElseThrow(() -> new ApiException(ErrorCode.NOT_FOUND, "Không tìm thấy tác vụ nền"));
        if (!canRetry(job)) {
            throw new ApiException(ErrorCode.BUSINESS_RULE, "Tác vụ này không chạy lại được từ đây");
        }
        String maLoi = job.getMaLoi();
        Instant now = clock.instant();
        job.chayLai(now);
        jobs.saveAndFlush(job);
        audit.record(actorId, HanhDongQuanTri.CHAY_LAI_TAC_VU, LoaiDoiTuong.TAC_VU_NEN, job.getId(), job.getLoai(),
                lyDo, Map.of("trangThai", TrangThaiTacVu.LOI.name(), "maLoi", maLoi == null ? "" : maLoi),
                Map.of("trangThai", TrangThaiTacVu.CHO.name()));
        return toResponse(job, now);
    }

    private boolean canRetry(TacVuNen job) {
        return job.getTrangThai() == TrangThaiTacVu.LOI
                && handlers.stream().anyMatch(handler -> handler.chayLaiDuoc() && handler.loai().equals(job.getLoai()));
    }

    private Map<String, String> thamChieu(String payload) {
        Map<String, String> ids = new LinkedHashMap<>();
        JsonNode root;
        try {
            root = json.readTree(payload);
        } catch (JacksonException e) {
            return ids;
        }
        if (root == null || !root.isObject()) {
            return ids;
        }
        for (Map.Entry<String, JsonNode> field : root.properties()) {
            if (ids.size() >= MAX_THAM_CHIEU) {
                break;
            }
            String key = field.getKey();
            JsonNode value = field.getValue();
            if (!key.endsWith("Id") || key.length() > 40 || value == null) {
                continue;
            }
            if (value.isIntegralNumber() || (value.isString() && SO.matcher(value.asString()).matches())) {
                ids.put(key, value.asString());
            }
        }
        return ids;
    }
}
