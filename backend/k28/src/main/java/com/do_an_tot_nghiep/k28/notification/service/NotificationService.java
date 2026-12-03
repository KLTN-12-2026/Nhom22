package com.do_an_tot_nghiep.k28.notification.service;

import com.do_an_tot_nghiep.k28.common.realtime.LoaiSuKien;
import com.do_an_tot_nghiep.k28.common.realtime.RealtimeService;
import com.do_an_tot_nghiep.k28.account.dto.ReminderTarget;
import com.do_an_tot_nghiep.k28.common.exception.ApiException;
import com.do_an_tot_nghiep.k28.common.exception.ErrorCode;
import com.do_an_tot_nghiep.k28.common.mail.MailService;
import com.do_an_tot_nghiep.k28.common.web.PageResponse;
import com.do_an_tot_nghiep.k28.learning.service.DailyUsageService;
import com.do_an_tot_nghiep.k28.learning.service.StreakService;
import com.do_an_tot_nghiep.k28.notification.dto.NotificationListResponse;
import com.do_an_tot_nghiep.k28.notification.dto.NotificationQuery;
import com.do_an_tot_nghiep.k28.notification.dto.NotificationResponse;
import com.do_an_tot_nghiep.k28.notification.dto.NotificationUpdateRequest;
import com.do_an_tot_nghiep.k28.notification.entity.ThongBao;
import com.do_an_tot_nghiep.k28.notification.entity.enums.LoaiThongBao;
import com.do_an_tot_nghiep.k28.notification.mapper.NotificationMapper;
import com.do_an_tot_nghiep.k28.notification.repository.ThongBaoRepository;
import java.time.Clock;
import java.time.Duration;
import java.time.Instant;
import java.time.LocalDate;
import java.time.ZoneId;
import java.time.ZonedDateTime;
import java.time.format.DateTimeFormatter;
import java.util.Collections;
import java.util.List;
import java.util.Set;
import java.util.stream.Collectors;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Propagation;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.util.HtmlUtils;

@Service
@RequiredArgsConstructor
public class NotificationService {

    static final String REMINDER_LINK = "/hom-nay";
    static final String SETTINGS_LINK = "/ca-nhan/thong-bao";
    static final Set<Integer> MOC_EMAIL = Set.of(-30, 10);
    static final Duration HAN_MOC = Duration.ofMinutes(60);
    private static final DateTimeFormatter GIO = DateTimeFormatter.ofPattern("HH:mm");

    private final Clock clock;
    private final ThongBaoRepository notifications;
    private final NotificationMapper mapper;
    private final DailyUsageService dailyUsage;
    private final MailService mail;
    private final RealtimeService realtime;
    private final PushService push;

    @Value("${app.frontend-url}")
    private String frontendUrl;

    @Transactional(readOnly = true)
    public NotificationListResponse list(Long userId, NotificationQuery query) {
        return new NotificationListResponse(
                notifications.countByNguoiDungIdAndHienThiTrueAndDaDocAtIsNull(userId),
                PageResponse.of(notifications
                        .inbox(userId, query.chuaDoc(), PageRequest.of(query.page(), query.size()))
                        .map(mapper::toResponse)));
    }

    @Transactional
    public NotificationResponse update(Long userId, Long id, NotificationUpdateRequest request) {
        ThongBao thongBao = notifications.findByIdAndNguoiDungIdAndHienThiTrue(id, userId)
                .orElseThrow(() -> new ApiException(ErrorCode.NOT_FOUND, "Không tìm thấy thông báo"));
        thongBao.markRead(request.daDoc(), clock.instant());
        return mapper.toResponse(notifications.saveAndFlush(thongBao));
    }

    @Transactional(propagation = Propagation.MANDATORY)
    public boolean create(
            Long userId,
            LoaiThongBao loai,
            LocalDate ngay,
            String tieuDe,
            String noiDung,
            String lienKet,
            boolean hienThi,
            boolean guiEmail
    ) {
        return create(userId, loai, ngay, 0, tieuDe, noiDung, lienKet, hienThi, guiEmail);
    }

    private boolean create(
            Long userId,
            LoaiThongBao loai,
            LocalDate ngay,
            int mocNhac,
            String tieuDe,
            String noiDung,
            String lienKet,
            boolean hienThi,
            boolean guiEmail
    ) {
        boolean created = notifications.insertOnce(userId, loai.name(), ngay, tieuDe, noiDung, lienKet,
                hienThi, guiEmail, mocNhac, clock.instant()) == 1;
        if (created && hienThi) {
            realtime.toUser(userId, LoaiSuKien.THONG_BAO_MOI, null);
        }
        return created;
    }

    @Transactional
    public boolean remind(ReminderTarget target, Instant now) {
        ZoneId zone = ZoneId.of(target.muiGio());
        ZonedDateTime local = now.atZone(zone);
        LocalDate ngay = local.toLocalDate();
        ZonedDateTime gioHoc = ZonedDateTime.of(ngay, target.gioNhac(), zone);
        Integer moc = null;
        for (int phut : target.mocNhac()) {
            ZonedDateTime den = gioHoc.plusMinutes(phut);
            if (den.toLocalDate().equals(ngay) && !den.isAfter(local)
                    && Duration.between(den, local).compareTo(HAN_MOC) <= 0) {
                moc = phut;
            }
        }
        if (moc == null) {
            return false;
        }
        int soLuot = dailyUsage.validReviews(target.id(), ngay);
        if (soLuot >= StreakService.LUOT_TOI_THIEU_CHUOI) {
            return false;
        }
        String gio = target.gioNhac().format(GIO);
        String tieuDe = tieuDe(moc);
        String noiDung = "Giờ học hôm nay: " + gio + ". Bạn đã ôn " + soLuot + "/"
                + StreakService.LUOT_TOI_THIEU_CHUOI + " lượt. "
                + (moc < 0 ? "Chuẩn bị ôn vài thẻ để giữ chuỗi ngày học." : "Ôn thêm vài thẻ để giữ chuỗi ngày học.");
        boolean guiEmail = target.nhanEmail() && emailMoc(target.mocNhac()).contains(moc);
        boolean created = create(target.id(), LoaiThongBao.NHAC_HOC, ngay, moc, tieuDe, noiDung, REMINDER_LINK,
                target.nhanTrongUngDung(), guiEmail);
        if (created && target.nhanTrongUngDung()) {
            notifications.markOlderRemindersRead(target.id(), LoaiThongBao.NHAC_HOC.name(), ngay, moc, now);
            push.requestReminder(target.id());
        }
        if (created && guiEmail) {
            mail.send(target.email(), tieuDe, reminderHtml(target.tenHienThi(), noiDung));
        }
        return created;
    }

    static Set<Integer> emailMoc(List<Integer> mocNhac) {
        Set<Integer> chosen = mocNhac.stream().filter(MOC_EMAIL::contains).collect(Collectors.toSet());
        return chosen.isEmpty() && !mocNhac.isEmpty() ? Set.of(Collections.min(mocNhac)) : chosen;
    }

    static String tieuDe(int moc) {
        if (moc < 0) {
            return "Còn " + khoang(-moc) + " đến giờ học";
        }
        if (moc == 0) {
            return "Đến giờ học rồi";
        }
        return "Bạn đã trễ giờ học " + khoang(moc);
    }

    private static String khoang(int phut) {
        return phut % 60 == 0 ? phut / 60 + " tiếng" : phut + " phút";
    }

    private String reminderHtml(String tenHienThi, String noiDung) {
        return "<p>Chào " + HtmlUtils.htmlEscape(tenHienThi) + ",</p>"
                + "<p>" + HtmlUtils.htmlEscape(noiDung) + "</p>"
                + "<p><a href=\"" + frontendUrl + REMINDER_LINK + "\">Vào học ngay</a></p>"
                + "<p style=\"font-size:12px;color:#666\">Không muốn nhận email nhắc học? "
                + "<a href=\"" + frontendUrl + SETTINGS_LINK + "\">Tắt trong cài đặt thông báo</a>.</p>";
    }
}
