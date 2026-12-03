# Prompt sửa lỗi đợt 1 (trước bảo vệ)

Chép phần dưới đường kẻ vào một phiên mới sau khi đã trả lời mục "Quyết định".

## Quyết định cần chốt trước

| # | Câu hỏi | Mặc định đề xuất |
|---|---|---|
| Q1 | V2-01: máy chủ giới hạn thời gian trả lời và không thưởng lượt dưới 1 giây? | Có |
| Q2 | V2-03: thêm thao tác khôi phục nội dung người học (thêm API)? | Có |
| Q3 | V2-14: dựng DB demo mới, giữ nguyên DB dev? | Có |

---

Sửa đợt 1 theo `roadmap/DANH_GIA_TRAI_NGHIEM_V2.md` (mục 8 và 10), nhánh `huynh_gia_pho_be`.

Ràng buộc:
- Theo `CLAUDE.md`; backend dùng `/be-code` (đối chiếu TK ↔ roadmap ↔ báo cáo ↔ code trước), giao diện dùng `/fe-page`. Không viết comment trong mã.
- Không đọc/in `.env`. Chạy AI, giọng đọc, phát âm, thanh toán bằng bản giả: đặt `AI_PROVIDER=fake` cho tiến trình khởi động và kiểm `moPhong=true` trước khi gọi bất kỳ lệnh AI nào.
- Không xóa dữ liệu. Không commit/push khi chưa được yêu cầu. Không sửa migration đã phát hành.
- Quyết định: Q1 = …, Q2 = …, Q3 = …

Việc, theo thứ tự:
1. **V2-02** `frontend/src/app/layout.js`: bỏ stylesheet Google Fonts, tự lưu font (`next/font/local`), giữ đủ glyph tiếng Việt và IPA. Xong khi bản build không còn request tới `fonts.googleapis.com`/`gstatic.com` và nhìn sáng/tối ở 390, 1280 không lệch.
2. **V2-01** `ReviewService`: thời gian tính = min(số client, khoảng cách thực, 120 s), chặn tổng theo thời lượng phiên; lượt quá nhanh không cộng điểm/phút/chuỗi; không phá gửi bù offline. Test: 20 lượt trong 2 giây; gửi bù.
3. **V2-05** `PracticeSubmissionService.check`: khóa lựa chọn ghép đã kiểm, nộp bài dùng lựa chọn đầu. Test dò cặp.
4. **V2-03**: thông báo chủ bộ/thẻ khi bị ẩn; nhãn "Đã bị ẩn" ở trang bộ và danh sách; khôi phục có lý do + nhật ký trong sổ quản trị. Test ẩn → thông báo → khôi phục → thư viện 200.
5. **V2-06, V2-15**: ghi provider đang dùng vào log khởi động; cập nhật `huong-dan/04_HAN_CHE_DA_BIET.md` khớp code.
6. **V2-14**: viết cách dựng DB demo sạch từ migration + seed (không đụng DB hiện có).

Kiểm xong:
- `./mvnw -B test` (chạy một mình), `npm test`, `npm run lint -- --quiet`, `next build`, e2e mock 3 lượt, e2e thật.
- Bấm tay trên localhost từng lỗi theo bước tái hiện trong báo cáo, chụp ảnh sau sửa vào `docs/kiem-thu/anh-danh-gia/` tiền tố `SAU-`.
- Cập nhật tick/"Đã làm" trong roadmap BE, báo cáo bàn giao (`/fe-report`), Postman (`/postman-sync`) nếu thêm API.
- Báo cáo: kết quả từng việc, việc nào chưa làm và vì sao. Tắt server đã bật.
