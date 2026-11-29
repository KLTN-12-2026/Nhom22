package com.do_an_tot_nghiep.k28.speaking.service;

import com.do_an_tot_nghiep.k28.billing.service.EntitlementService;
import com.do_an_tot_nghiep.k28.common.exception.ApiException;
import com.do_an_tot_nghiep.k28.common.exception.ErrorCode;
import com.do_an_tot_nghiep.k28.speaking.dto.PhonemeDrillResponse;
import com.do_an_tot_nghiep.k28.speaking.dto.PhonemeProgressResponse;
import com.do_an_tot_nghiep.k28.speaking.dto.PhonemeStatResponse;
import com.do_an_tot_nghiep.k28.speaking.repository.DiemAmViRepository;
import com.do_an_tot_nghiep.k28.speaking.repository.KetQuaPhatAmRepository;
import java.time.Clock;
import java.time.Duration;
import java.time.Instant;
import java.util.Comparator;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Set;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class PhonemeService {

    public static final Set<Integer> SO_NGAY = Set.of(7, 30, 90);
    static final double NGUONG_YEU = 70;
    static final int SO_LAN_TOI_THIEU = 2;
    static final int SO_TU_LUYEN = 10;
    static final Map<String, String> MEO = Map.ofEntries(
            Map.entry("θ", "Đặt đầu lưỡi giữa hai hàm răng rồi thổi hơi nhẹ, không bật như âm \"th\" hay \"t\" tiếng Việt."),
            Map.entry("ð", "Giống θ nhưng rung dây thanh; đừng đọc thành \"d\" hay \"z\"."),
            Map.entry("ʃ", "Tròn môi, lưỡi lùi sau chân răng, thổi hơi dài như \"suỵt\"."),
            Map.entry("ʒ", "Giống ʃ nhưng rung dây thanh, như trong \"measure\"."),
            Map.entry("tʃ", "Chặn hơi bằng đầu lưỡi rồi bật ra thành ʃ, ngắn và dứt khoát."),
            Map.entry("dʒ", "Như tʃ nhưng rung dây thanh, không đọc thành \"gi\" tiếng Việt."),
            Map.entry("r", "Cong lưỡi về sau, không chạm vòm miệng, không rung lưỡi."),
            Map.entry("l", "Chạm đầu lưỡi vào chân răng trên; ở cuối từ vẫn phải giữ âm l."),
            Map.entry("æ", "Mở miệng rộng, kéo khóe môi sang hai bên, giữa \"a\" và \"e\"."),
            Map.entry("iː", "Âm i dài, căng môi như cười; phân biệt với ɪ ngắn."),
            Map.entry("ɪ", "Âm i ngắn, thả lỏng môi; không kéo dài như iː."),
            Map.entry("uː", "Âm u dài, tròn môi và đẩy môi ra trước."),
            Map.entry("ʊ", "Âm u ngắn, môi tròn nhẹ, thả lỏng."),
            Map.entry("z", "Rung dây thanh khi phát âm s; người Việt hay bỏ âm này ở cuối từ."),
            Map.entry("s", "Bật rõ âm s ở cuối từ, nhất là số nhiều và động từ ngôi thứ ba."),
            Map.entry("v", "Răng trên chạm môi dưới và rung dây thanh, không đọc thành \"b\"."),
            Map.entry("ŋ", "Cuống lưỡi chạm vòm mềm, không thêm âm \"g\" phía sau."));

    private final DiemAmViRepository phonemes;
    private final KetQuaPhatAmRepository results;
    private final EntitlementService entitlements;
    private final Clock clock;

    @Transactional(readOnly = true)
    public PhonemeProgressResponse progress(Long userId, int soNgay) {
        entitlements.requireDeepPronunciation(userId);
        if (!SO_NGAY.contains(soNgay)) {
            throw new ApiException(ErrorCode.VALIDATION_FAILED, "soNgay", "Chọn 7, 30 hoặc 90 ngày");
        }
        Instant now = clock.instant();
        Instant tu = now.minus(Duration.ofDays(soNgay));
        Instant truoc = tu.minus(Duration.ofDays(soNgay));
        Map<String, Double> kyTruoc = new HashMap<>();
        phonemes.stats(userId, truoc, tu).forEach(row -> kyTruoc.put(row.getAmVi(), row.getDiemTrungBinh()));
        List<PhonemeStatResponse> items = phonemes.stats(userId, tu, now).stream()
                .map(row -> {
                    double diem = round(row.getDiemTrungBinh());
                    Double before = kyTruoc.containsKey(row.getAmVi()) ? round(kyTruoc.get(row.getAmVi())) : null;
                    return new PhonemeStatResponse(row.getAmVi(), row.getSoLan(), diem, before,
                            before == null ? null : round(diem - before),
                            diem < NGUONG_YEU && row.getSoLan() >= SO_LAN_TOI_THIEU, MEO.get(row.getAmVi()));
                })
                .sorted(Comparator.comparingDouble(PhonemeStatResponse::diemTrungBinh)
                        .thenComparing(PhonemeStatResponse::amVi))
                .toList();
        return new PhonemeProgressResponse(soNgay,
                results.existsByNguoiDungIdAndMoPhongTrueAndCreatedAtGreaterThanEqual(userId, tu), items);
    }

    @Transactional(readOnly = true)
    public PhonemeDrillResponse drill(Long userId, String amVi) {
        entitlements.requireDeepPronunciation(userId);
        if (amVi == null || amVi.isBlank() || amVi.length() > 10) {
            throw new ApiException(ErrorCode.VALIDATION_FAILED, "amVi", "Âm vị không hợp lệ");
        }
        String key = amVi.strip();
        List<PhonemeDrillResponse.Tu> words = phonemes.drill(userId, key, PageRequest.of(0, SO_TU_LUYEN)).stream()
                .map(row -> new PhonemeDrillResponse.Tu(row.getTheId().toString(), row.getTu(),
                        round(row.getDiemThapNhat()), round(row.getDiemTrungBinh()), row.getLanCuoiAt()))
                .toList();
        return new PhonemeDrillResponse(key, MEO.get(key), words);
    }

    private static double round(double value) {
        return Math.round(value * 10) / 10.0;
    }
}
