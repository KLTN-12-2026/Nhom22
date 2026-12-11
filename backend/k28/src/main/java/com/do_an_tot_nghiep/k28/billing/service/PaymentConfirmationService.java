package com.do_an_tot_nghiep.k28.billing.service;

import com.do_an_tot_nghiep.k28.common.realtime.LoaiSuKien;
import com.do_an_tot_nghiep.k28.common.realtime.RealtimeService;
import com.do_an_tot_nghiep.k28.admin.entity.enums.AdminSection;
import com.do_an_tot_nghiep.k28.admin.service.AdminInboxService;
import com.do_an_tot_nghiep.k28.account.service.AccountService;
import com.do_an_tot_nghiep.k28.billing.config.BillingProperties;
import com.do_an_tot_nghiep.k28.billing.entity.GiaoDichThanhToan;
import com.do_an_tot_nghiep.k28.billing.entity.enums.CongThanhToan;
import com.do_an_tot_nghiep.k28.billing.entity.enums.TrangThaiGiaoDich;
import com.do_an_tot_nghiep.k28.billing.gateway.KetQuaCong;
import com.do_an_tot_nghiep.k28.billing.gateway.PaymentGateway;
import com.do_an_tot_nghiep.k28.billing.gateway.VnpaySigner;
import com.do_an_tot_nghiep.k28.billing.repository.GiaoDichThanhToanRepository;
import java.time.Clock;
import java.time.Instant;
import java.util.Map;
import java.util.Optional;
import java.util.TreeMap;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import tools.jackson.databind.json.JsonMapper;

@Slf4j
@Service
@RequiredArgsConstructor
public class PaymentConfirmationService {

    public enum KetQuaXacNhan {
        DA_GHI_NHAN("00", "Confirm Success"),
        KHONG_THAY_DON("01", "Order not found"),
        DA_XAC_NHAN_TRUOC("02", "Order already confirmed"),
        SAI_SO_TIEN("04", "invalid amount"),
        SAI_CHU_KY("97", "Invalid signature"),
        LOI_KHAC("99", "Unknown error");

        public final String rspCode;
        public final String message;

        KetQuaXacNhan(String rspCode, String message) {
            this.rspCode = rspCode;
            this.message = message;
        }
    }

    public record XacNhan(KetQuaXacNhan ketQua, String maDon) {
    }

    private final GiaoDichThanhToanRepository giaoDich;
    private final EntitlementService entitlements;
    private final AccountService accounts;
    private final PaymentGateway gateway;
    private final BillingProperties props;
    private final JsonMapper jsonMapper;
    private final Clock clock;
    private final RealtimeService realtime;
    private final AdminInboxService inbox;

    @Transactional
    public XacNhan confirm(Map<String, String> thamSo, boolean returnUrl) {
        KetQuaCong cong = gateway.xacMinh(thamSo);
        if (!cong.chuKyHopLe()) {
            return new XacNhan(KetQuaXacNhan.SAI_CHU_KY, null);
        }
        if (cong.maDon() == null) {
            return new XacNhan(KetQuaXacNhan.KHONG_THAY_DON, null);
        }
        boolean vnpay = gateway.cong() == CongThanhToan.VNPAY;
        boolean chiDoc = vnpay && returnUrl;
        Optional<GiaoDichThanhToan> tim = chiDoc ? giaoDich.findByMaDon(cong.maDon()) : khoaDon(cong.maDon());
        if (tim.isEmpty() || tim.get().getCong() != gateway.cong()) {
            return new XacNhan(KetQuaXacNhan.KHONG_THAY_DON, null);
        }
        GiaoDichThanhToan don = tim.get();
        if (don.getSoTien() != cong.soTien()) {
            log.warn("Payment amount mismatch for order {}", don.getMaDon());
            return new XacNhan(KetQuaXacNhan.SAI_SO_TIEN, null);
        }
        if (chiDoc) {
            return new XacNhan(KetQuaXacNhan.DA_GHI_NHAN, don.getMaDon());
        }
        boolean dangCho = don.getTrangThai() == TrangThaiGiaoDich.CHO_THANH_TOAN;
        boolean doiSoatDonHetHan = vnpay && cong.thanhCong() && don.getTrangThai() == TrangThaiGiaoDich.HET_HAN
                && !(don.getMaGiaoDichCong() != null && "00".equals(don.getMaPhanHoi()));
        if (!dangCho && !doiSoatDonHetHan) {
            return new XacNhan(KetQuaXacNhan.DA_XAC_NHAN_TRUOC, don.getMaDon());
        }
        if (vnpay && (!maHopLe(cong.maPhanHoi()) || !maHopLe(thamSo.get("vnp_TransactionStatus"))
                || cong.thanhCong() && !thanhToanHopLe(cong, thamSo))) {
            return new XacNhan(KetQuaXacNhan.LOI_KHAC, null);
        }
        Instant now = clock.instant();
        String duLieu = jsonMapper.writeValueAsString(new TreeMap<>(thamSo));
        if (doiSoatDonHetHan || !now.isBefore(don.getTaoAt().plus(props.orderTtl()))) {
            if (vnpay && cong.thanhCong()) {
                inbox.record(AdminSection.THANH_TOAN, don.getMaDon(), "DOI_SOAT",
                        "Giao dịch thu tiền sau hạn cần đối soát", true);
                log.warn("VNPAY payment received for expired order {}. Reconcile transaction {} in merchant portal",
                        don.getMaDon(), cong.maGiaoDichCong());
            }
            don.ketThuc(TrangThaiGiaoDich.HET_HAN, vnpay && !cong.thanhCong() ? null : cong.maGiaoDichCong(),
                    cong.maPhanHoi(), duLieu, now);
        } else if (cong.thanhCong()) {
            don.ketThuc(TrangThaiGiaoDich.THANH_CONG, cong.maGiaoDichCong(), cong.maPhanHoi(), duLieu, now);
            entitlements.activate(don.getNguoiDungId(), don.getGoiMa(), don.getChuKy(), now, don.isNangCap());
        } else {
            don.ketThuc(TrangThaiGiaoDich.THAT_BAI, cong.maGiaoDichCong(), cong.maPhanHoi(), duLieu, now);
        }
        realtime.toUser(don.getNguoiDungId(), LoaiSuKien.THANH_TOAN, don.getMaDon());
        realtime.adminChanged("THANH_TOAN", don.getMaDon());
        return new XacNhan(KetQuaXacNhan.DA_GHI_NHAN, don.getMaDon());
    }

    private Optional<GiaoDichThanhToan> khoaDon(String maDon) {
        return giaoDich.findOwnerIdByMaDon(maDon).flatMap(chuDon -> {
            accounts.lockForUpdate(chuDon);
            return giaoDich.findForUpdateByMaDon(maDon);
        });
    }

    private static boolean maHopLe(String ma) {
        return ma != null && ma.matches("[0-9]{2}");
    }

    private static boolean thanhToanHopLe(KetQuaCong cong, Map<String, String> thamSo) {
        return cong.maGiaoDichCong() != null && cong.maGiaoDichCong().matches("[0-9]{1,50}")
                && VnpaySigner.ngayHopLe(thamSo.get("vnp_PayDate"));
    }
}
