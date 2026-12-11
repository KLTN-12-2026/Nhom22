package com.do_an_tot_nghiep.k28.billing.service;

import com.do_an_tot_nghiep.k28.common.realtime.LoaiSuKien;
import com.do_an_tot_nghiep.k28.common.realtime.RealtimeService;
import com.do_an_tot_nghiep.k28.account.service.AccountService;
import com.do_an_tot_nghiep.k28.learning.service.DailyUsageService;
import com.do_an_tot_nghiep.k28.learning.service.StreakService;
import com.do_an_tot_nghiep.k28.billing.config.BillingProperties;
import com.do_an_tot_nghiep.k28.billing.dto.CancelSubscriptionRequest;
import com.do_an_tot_nghiep.k28.billing.dto.CheckoutRequest;
import com.do_an_tot_nghiep.k28.billing.dto.CheckoutResponse;
import com.do_an_tot_nghiep.k28.billing.dto.CurrentPlanResponse;
import com.do_an_tot_nghiep.k28.billing.dto.PlanResponse;
import com.do_an_tot_nghiep.k28.billing.dto.QuoteResponse;
import com.do_an_tot_nghiep.k28.billing.dto.SubscriptionResponse;
import com.do_an_tot_nghiep.k28.billing.dto.TransactionQuery;
import com.do_an_tot_nghiep.k28.billing.dto.TransactionResponse;
import com.do_an_tot_nghiep.k28.billing.entity.ChuongTrinhUuDai;
import com.do_an_tot_nghiep.k28.billing.entity.DangKyGoi;
import com.do_an_tot_nghiep.k28.billing.entity.GiaoDichThanhToan;
import com.do_an_tot_nghiep.k28.billing.entity.GoiDichVu;
import com.do_an_tot_nghiep.k28.billing.entity.enums.CongThanhToan;
import com.do_an_tot_nghiep.k28.billing.entity.enums.MaUuDai;
import com.do_an_tot_nghiep.k28.billing.entity.enums.NguonDangKy;
import com.do_an_tot_nghiep.k28.billing.entity.enums.TrangThaiGiaoDich;
import com.do_an_tot_nghiep.k28.billing.entity.enums.TrangThaiDangKy;
import com.do_an_tot_nghiep.k28.billing.gateway.PaymentGateway;
import com.do_an_tot_nghiep.k28.billing.mapper.BillingMapper;
import com.do_an_tot_nghiep.k28.billing.repository.GiaoDichThanhToanRepository;
import com.do_an_tot_nghiep.k28.billing.repository.ChuongTrinhUuDaiRepository;
import com.do_an_tot_nghiep.k28.billing.repository.DangKyGoiRepository;
import com.do_an_tot_nghiep.k28.billing.repository.GoiDichVuRepository;
import com.do_an_tot_nghiep.k28.common.exception.ApiException;
import com.do_an_tot_nghiep.k28.common.exception.ErrorCode;
import com.do_an_tot_nghiep.k28.common.quota.QuotaService;
import com.do_an_tot_nghiep.k28.common.web.PageResponse;
import com.do_an_tot_nghiep.k28.common.quota.entity.enums.LoaiDichVu;
import com.do_an_tot_nghiep.k28.account.service.TokenService;
import java.security.SecureRandom;
import org.springframework.jdbc.core.simple.JdbcClient;
import tools.jackson.databind.json.JsonMapper;
import java.time.Clock;
import java.time.Instant;
import java.time.ZoneId;
import java.time.format.DateTimeFormatter;
import java.time.temporal.ChronoUnit;
import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.Optional;
import java.util.stream.Collectors;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class BillingService {

    private static final String KY_TU_MA = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ";
    private static final SecureRandom RANDOM = new SecureRandom();
    private static final DateTimeFormatter NGAY_MA = DateTimeFormatter.ofPattern("yyyyMMdd");

    private final GoiDichVuRepository goiDichVu;
    private final GiaoDichThanhToanRepository giaoDich;
    private final DangKyGoiRepository dangKyGoi;
    private final EntitlementService entitlements;
    private final PaymentGateway gateway;
    private final QuotaService quota;
    private final AccountService accounts;
    private final BillingMapper mapper;
    private final ReceiptRenderer receipts;
    private final BillingProperties props;
    private final Clock clock;
    private final RealtimeService realtime;
    private final PricingService pricing;
    private final JdbcClient jdbc;
    private final JsonMapper json;
    private final ChuongTrinhUuDaiRepository uuDai;
    private final DailyUsageService dailyUsage;

    @Transactional(readOnly = true)
    public List<PlanResponse> plans() {
        return goiDichVu.findByHoatDongTrueOrderByGiaThangAsc().stream()
                .map(goi -> {
                    Map<LoaiDichVu, Integer> hanMuc = quota.hanMucNgay(goi.getMa());
                    return mapper.toResponse(goi, hanMuc.get(LoaiDichVu.AI_TAO_THE),
                            hanMuc.get(LoaiDichVu.AI_GIAI_THICH), hanMuc.get(LoaiDichVu.AI_SUA_CAU),
                            hanMuc.get(LoaiDichVu.PHAT_AM), hanMuc.get(LoaiDichVu.TTS),
                            hanMuc.get(LoaiDichVu.LUYEN_TAP), hanMuc.get(LoaiDichVu.HOI_THOAI));
                })
                .toList();
    }

    @Transactional(readOnly = true)
    public SubscriptionResponse subscription(Long nguoiDungId) {
        Instant now = clock.instant();
        return entitlements.latest(nguoiDungId)
                .map(dangKy -> subscriptionResponse(dangKy, now))
                .orElseGet(() -> {
                    Integer conThieu = trialDaysMissing(nguoiDungId);
                    return new SubscriptionResponse(null, null, "CHUA_CO_GOI", null, null, null,
                            null, null, null, null, conThieu != null && conThieu == 0, conThieu);
                });
    }

    private Integer trialDaysMissing(Long nguoiDungId) {
        if (entitlements.admin(nguoiDungId)) {
            return null;
        }
        return uuDai.findByMa(MaUuDai.DUNG_THU)
                .filter(ChuongTrinhUuDai::isHoatDong)
                .map(ct -> (int) Math.max(0, ct.getSoNgayHocToiThieu() - dailyUsage.qualifyingDays(nguoiDungId)))
                .orElse(null);
    }

    @Transactional(readOnly = true)
    public CurrentPlanResponse currentPlan(Long nguoiDungId) {
        Instant now = clock.instant();
        boolean quanTri = entitlements.admin(nguoiDungId);
        if (quanTri) {
            return new CurrentPlanResponse(EntitlementService.GOI_QUAN_TRI, tenGoi(EntitlementService.GOI_QUAN_TRI),
                    true, null, null, null, null);
        }
        return entitlements.current(nguoiDungId)
                .map(dangKy -> new CurrentPlanResponse(dangKy.getGoiMa(), tenGoi(dangKy.getGoiMa()), false,
                        dangKy.getBatDauAt(), dangKy.getHetHanAt(), soNgayConLai(dangKy, accounts.zoneOf(nguoiDungId), now),
                        dangKy.getNguon()))
                .orElseGet(() -> {
                    String goiMa = entitlements.planCode(nguoiDungId).orElse(EntitlementService.GOI_MIEN_PHI);
                    return new CurrentPlanResponse(goiMa, tenGoi(goiMa), false, null, null, null, null);
                });
    }

    @Transactional
    public SubscriptionResponse cancelSubscription(Long nguoiDungId, CancelSubscriptionRequest request) {
        DangKyGoi dangKy = dangKyGoi.findForUpdate(request.id())
                .filter(item -> item.getNguoiDungId().equals(nguoiDungId))
                .orElseThrow(() -> new ApiException(ErrorCode.NOT_FOUND, "Không tìm thấy đăng ký gói"));
        Instant now = clock.instant().truncatedTo(ChronoUnit.MILLIS);
        if (dangKy.getTrangThai() == TrangThaiDangKy.DA_HUY) {
            return subscriptionResponse(dangKy, now);
        }
        if (!Objects.equals(dangKy.getVersion(), request.version())) {
            throw new ApiException(ErrorCode.VERSION_CONFLICT, "Gói đã thay đổi, vui lòng tải lại trước khi hủy");
        }
        if (!dangKy.hieuLucLuc(now)) {
            throw new ApiException(ErrorCode.BUSINESS_RULE, "Chỉ hủy được gói đang còn hiệu lực");
        }
        dangKy.huy(now);
        dangKyGoi.saveAndFlush(dangKy);
        realtime.toUser(nguoiDungId, LoaiSuKien.GOI_THAY_DOI, null);
        return subscriptionResponse(dangKy, now);
    }

    @Transactional(readOnly = true)
    public QuoteResponse quote(Long nguoiDungId, CheckoutRequest request) {
        requireNotAdmin(nguoiDungId);
        PricingService.Quote quote = pricing.quote(nguoiDungId, request.goiMa(), request.chuKy(), request.maKhuyenMai(),
                clock.instant());
        return new QuoteResponse(quote.goi().getMa(), quote.goi().getTen(), quote.chuKy(), quote.giaGoc(),
                quote.giamGia(), quote.khauTru(), quote.soTien(),
                quote.khuyenMai() == null ? null : quote.khuyenMai().getMa(),
                quote.khuyenMai() == null ? null : quote.khuyenMai().getTen(), quote.uuDaiHssv(), quote.nangCap(),
                gateway.cong() == CongThanhToan.MO_PHONG);
    }

    @Transactional
    public CheckoutResponse checkout(Long nguoiDungId, CheckoutRequest request, String ipKhach, String key) {
        accounts.lockForUpdate(nguoiDungId);
        requireNotAdmin(nguoiDungId);
        String hash = null;
        if (key != null) {
            if (!key.matches("[A-Za-z0-9._:-]{1,128}")) {
                throw new ApiException(ErrorCode.VALIDATION_FAILED, "Idempotency-Key",
                        "Khóa yêu cầu không đúng định dạng");
            }
            hash = TokenService.sha256(json.writeValueAsString(request));
            Optional<CheckoutKey> previous = jdbc.sql("""
                    SELECT giao_dich_id, payload_hash FROM khoa_thanh_toan WHERE nguoi_dung_id = ? AND khoa = ?
                    """).params(nguoiDungId, key)
                    .query((rs, rowNum) -> new CheckoutKey(rs.getLong(1), rs.getString(2))).optional();
            if (previous.isPresent()) {
                CheckoutKey saved = previous.get();
                if (!saved.payloadHash().equals(hash)) {
                    throw new ApiException(ErrorCode.CONFLICT, "Idempotency-Key",
                            "Khóa yêu cầu đã được dùng với nội dung thanh toán khác");
                }
                return checkoutResponse(giaoDich.findById(saved.transactionId()).orElseThrow(), ipKhach);
            }
        }
        Instant now = clock.instant().truncatedTo(ChronoUnit.MILLIS);
        String maKhuyenMai = PricingService.normalizePromotionCode(request.maKhuyenMai());
        List<GiaoDichThanhToan> dangCho = giaoDich.findByNguoiDungIdAndTrangThaiAndTaoAtAfterOrderByTaoAtDescIdDesc(
                nguoiDungId, TrangThaiGiaoDich.CHO_THANH_TOAN, now.minus(props.orderTtl()));
        boolean coDonGoiKhac = dangCho.stream().anyMatch(don -> !don.getGoiMa().equalsIgnoreCase(request.goiMa()));
        if (!coDonGoiKhac) {
            Optional<GiaoDichThanhToan> donCu = dangCho.stream()
                    .filter(don -> don.getChuKy() == request.chuKy()
                            && Objects.equals(don.getMaKhuyenMaiYeuCau(), maKhuyenMai))
                    .findFirst();
            if (donCu.isPresent()) {
                GiaoDichThanhToan don = donCu.get();
                saveCheckoutKey(nguoiDungId, key, hash, don.getId());
                return checkoutResponse(don, ipKhach);
            }
        }
        PricingService.Quote quote = pricing.quote(nguoiDungId, request.goiMa(), request.chuKy(), maKhuyenMai, now);
        GoiDichVu goi = quote.goi();
        if (coDonGoiKhac && dangCho.stream().anyMatch(don -> !don.getGoiMa().equals(goi.getMa()))) {
            throw new ApiException(ErrorCode.CONFLICT,
                    "Bạn đang có đơn thanh toán gói khác chưa hoàn tất. Hãy hoàn tất đơn đó hoặc thử lại sau 15 phút");
        }
        GiaoDichThanhToan don = GiaoDichThanhToan.builder()
                .maDon(maDon(now))
                .nguoiDungId(nguoiDungId)
                .goiMa(goi.getMa())
                .chuKy(request.chuKy())
                .soTien(quote.soTien())
                .giaGoc(quote.giaGoc())
                .giamGia(quote.giamGia())
                .khauTru(quote.khauTru())
                .khuyenMaiId(quote.khuyenMai() == null ? null : quote.khuyenMai().getId())
                .maKhuyenMai(quote.khuyenMai() == null ? null : quote.khuyenMai().getMa())
                .maKhuyenMaiYeuCau(maKhuyenMai)
                .uuDaiHssv(quote.uuDaiHssv())
                .nangCap(quote.nangCap())
                .cong(gateway.cong())
                .trangThai(TrangThaiGiaoDich.CHO_THANH_TOAN)
                .taoAt(now)
                .build();
        CheckoutResponse response = checkoutResponse(don, ipKhach);
        giaoDich.saveAndFlush(don);
        realtime.adminChanged("THANH_TOAN", don.getMaDon());
        saveCheckoutKey(nguoiDungId, key, hash, don.getId());
        return response;
    }

    private void saveCheckoutKey(Long userId, String key, String hash, Long transactionId) {
        if (key != null) {
            jdbc.sql("INSERT INTO khoa_thanh_toan (nguoi_dung_id, khoa, payload_hash, giao_dich_id) VALUES (?, ?, ?, ?)")
                    .params(userId, key, hash, transactionId).update();
        }
    }

    private record CheckoutKey(Long transactionId, String payloadHash) {
    }

    private CheckoutResponse checkoutResponse(GiaoDichThanhToan don, String ipKhach) {
        Instant hanThanhToan = don.getTaoAt().plus(props.orderTtl());
        boolean dangCho = don.getTrangThai() == TrangThaiGiaoDich.CHO_THANH_TOAN && clock.instant().isBefore(hanThanhToan);
        String paymentUrl = don.getPaymentUrl();
        boolean doiCong = (dangCho || paymentUrl == null) && don.getCong() != gateway.cong();
        boolean urlCu = dangCho && paymentUrl != null && !gateway.laUrlHienTai(paymentUrl);
        if (doiCong || urlCu) {
            throw new ApiException(ErrorCode.CONFLICT,
                    "Cấu hình cổng thanh toán đã thay đổi. Vui lòng thử lại sau khi đơn hiện tại hết hạn");
        }
        if (dangCho) {
            pricing.kiemTraSoTienCong(don.getSoTien(), "chuKy");
        }
        if (paymentUrl == null) {
            don.ganUrlThanhToan(gateway.taoUrl(don, ipKhach, hanThanhToan));
        }
        return new CheckoutResponse(don.getMaDon(), don.getPaymentUrl(), don.getSoTien(),
                don.getGiaGoc(), don.getGiamGia(), don.getKhauTru(), don.getMaKhuyenMai(),
                hanThanhToan, don.getCong() == CongThanhToan.MO_PHONG);
    }

    @Transactional
    public SubscriptionResponse startTrial(Long nguoiDungId) {
        requireNotAdmin(nguoiDungId);
        ChuongTrinhUuDai dungThu = uuDai.findForUpdate(MaUuDai.DUNG_THU)
                .filter(ChuongTrinhUuDai::isHoatDong)
                .orElseThrow(() -> new ApiException(ErrorCode.BUSINESS_RULE, "Chương trình dùng thử đang tạm dừng"));
        if (dangKyGoi.existsByNguoiDungId(nguoiDungId)) {
            throw new ApiException(ErrorCode.BUSINESS_RULE,
                    "Dùng thử chỉ dành cho tài khoản chưa từng có gói, mỗi tài khoản được dùng thử một lần");
        }
        long conThieu = dungThu.getSoNgayHocToiThieu() - dailyUsage.qualifyingDays(nguoiDungId);
        if (conThieu > 0) {
            throw new ApiException(ErrorCode.BUSINESS_RULE, "Học thêm " + conThieu
                    + " ngày (mỗi ngày ít nhất " + StreakService.LUOT_TOI_THIEU_CHUOI
                    + " lượt ôn) để mở dùng thử", Map.of("quyenLoi", "CHUA_DU_DIEU_KIEN_DUNG_THU",
                    "soNgayConThieu", conThieu));
        }
        Instant now = clock.instant().truncatedTo(ChronoUnit.MILLIS);
        DangKyGoi dangKy = entitlements.grant(nguoiDungId, dungThu.getGoiMa(), NguonDangKy.DUNG_THU,
                dungThu.getSoNgay(), now);
        return subscriptionResponse(dangKy, now);
    }

    private void requireNotAdmin(Long nguoiDungId) {
        if (entitlements.admin(nguoiDungId)) {
            throw new ApiException(ErrorCode.BUSINESS_RULE, "goiMa",
                    "Tài khoản quản trị đã có đầy đủ quyền lợi Premium, không cần mua gói");
        }
    }

    @Transactional
    public TransactionResponse transaction(Long nguoiDungId, String maDon) {
        Instant now = clock.instant();
        giaoDich.hetHanNeuQuaHan(maDon, now.minus(props.orderTtl()), now);
        GiaoDichThanhToan don = giaoDich.findByMaDonAndNguoiDungId(maDon, nguoiDungId)
                .orElseThrow(() -> new ApiException(ErrorCode.NOT_FOUND, "Không tìm thấy đơn thanh toán"));
        return mapper.toResponse(don, tenGoi(don.getGoiMa()));
    }

    @Transactional
    public PageResponse<TransactionResponse> transactions(Long nguoiDungId, TransactionQuery query) {
        Instant now = clock.instant();
        giaoDich.hetHanQuaHanCuaNguoiDung(nguoiDungId, now.minus(props.orderTtl()), now);
        PageRequest pageable = PageRequest.of(query.page(), query.size(),
                Sort.by(Sort.Order.desc("taoAt"), Sort.Order.desc("id")));
        Map<String, String> tenGoi = goiDichVu.findAll().stream()
                .collect(Collectors.toMap(GoiDichVu::getMa, GoiDichVu::getTen));
        return PageResponse.of((query.trangThai() == null
                ? giaoDich.findByNguoiDungId(nguoiDungId, pageable)
                : giaoDich.findByNguoiDungIdAndTrangThai(nguoiDungId, query.trangThai(), pageable))
                .map(don -> mapper.toResponse(don, tenGoi.getOrDefault(don.getGoiMa(), don.getGoiMa()))));
    }

    @Transactional(readOnly = true)
    public String receipt(Long nguoiDungId, String maDon) {
        GiaoDichThanhToan don = giaoDich.findByMaDonAndNguoiDungId(maDon, nguoiDungId)
                .orElseThrow(() -> new ApiException(ErrorCode.NOT_FOUND, "Không tìm thấy đơn thanh toán"));
        if (don.getTrangThai() != TrangThaiGiaoDich.THANH_CONG) {
            throw new ApiException(ErrorCode.BUSINESS_RULE, "Chỉ giao dịch thành công mới có biên nhận");
        }
        return receipts.render(don, tenGoi(don.getGoiMa()), accounts.me(nguoiDungId));
    }

    private String tenGoi(String goiMa) {
        return goiDichVu.findByMa(goiMa).map(GoiDichVu::getTen).orElse(goiMa);
    }

    private SubscriptionResponse subscriptionResponse(DangKyGoi dangKy, Instant now) {
        boolean hieuLuc = dangKy.hieuLucLuc(now);
        String trangThai = dangKy.getTrangThai() == TrangThaiDangKy.DA_HUY ? "DA_HUY"
                : hieuLuc ? "HIEU_LUC" : "HET_HAN";
        Long soNgay = hieuLuc ? soNgayConLai(dangKy, accounts.zoneOf(dangKy.getNguoiDungId()), now) : null;
        return new SubscriptionResponse(dangKy.getGoiMa(), tenGoi(dangKy.getGoiMa()), trangThai,
                dangKy.getBatDauAt(), dangKy.getHetHanAt(), soNgay, dangKy.getId().toString(),
                dangKy.getVersion(), dangKy.getHuyAt(), dangKy.getNguon(), false, null);
    }

    private static Long soNgayConLai(DangKyGoi dangKy, ZoneId zone, Instant now) {
        return ChronoUnit.DAYS.between(now.atZone(zone).toLocalDate(), dangKy.getHetHanAt().atZone(zone).toLocalDate());
    }

    private String maDon(Instant now) {
        StringBuilder ma = new StringBuilder("DH").append(NGAY_MA.format(now.atZone(props.businessZone())));
        for (int i = 0; i < 8; i++) {
            ma.append(KY_TU_MA.charAt(RANDOM.nextInt(KY_TU_MA.length())));
        }
        return ma.toString();
    }
}
