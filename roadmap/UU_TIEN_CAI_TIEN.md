# Hạng mục cải tiến theo thứ tự ưu tiên

Lập ngày 03/12/2026 sau đợt đánh giá UX và sản phẩm. Trạng thái: ✅ đã làm, 🔑 chờ khóa/tài khoản ngoài, 👤 cần người làm, ⬜ chưa làm.

## P0 — Sai thì mất điểm ngay khi demo

| # | Hạng mục | Trạng thái |
|---|---|---|
| 1 | Ôn sớm không được giãn lịch (`SM2-VN-3`) | ✅ 03/12 |
| 2 | `/hom-nay` hiện khối bắt đầu khi chưa có thẻ | ✅ 03/12 |
| 3 | Bỏ lời chứng thực hư cấu và câu "Điểm máy chấm" ở trang chủ | ✅ 03/12 |
| 4 | Bộ lớp 12 trong thư viện: xóa đoạn "Phần 'mô tả' của bạn tôi hiểu là…" khỏi mô tả. Vào tài khoản chủ bộ → Bộ của tôi → Sửa | 👤 dữ liệu DB |
| 5 | Đổi tên hiển thị "Người yêu cũ" đang đứng tên một bộ mẫu. Cá nhân → Hồ sơ | 👤 dữ liệu DB |
| 6 | Bộ lớp 12: thống nhất người biên soạn (mô tả ghi cô Nguyễn Linh Chi, thẻ ghi "VocabLearning — tự biên soạn") | 👤 |
| 7 | Gọi thật ít nhất một lần: DeepSeek, Azure TTS, Azure chấm phát âm, VNPay sandbox. Không kịp thì nói rõ là mô phỏng | 🔑 |
| 8 | Diễn tập demo 8–10 phút (B5.4, F5.4) | 👤 |

## P1 — Quyết định người học có nhớ thật không

| # | Hạng mục | Trạng thái |
|---|---|---|
| 9 | Chiều Việt → Anh bắt gõ từ; gõ sai chỉ được chọn Quên, lệch một ký tự thêm Khó; BE kiểm lại | ✅ 03/12 |
| 10 | Trả lời sai bài luyện kéo lịch ôn chiều tương ứng về ngày mai | ✅ 03/12 |
| 11 | Nút chấm hiện lịch dự kiến (`duKien`) | ✅ 03/12 |
| 12 | Mặt sau thẻ hiện bản dịch câu ví dụ và ảnh; phím P đọc từ | ✅ 03/12 |
| 13 | Đáp án nhiễu ưu tiên cùng từ loại | ✅ 03/12 |
| 14 | `/hoc` báo trước khi học riêng một bộ sẽ không giới hạn từ mới (giữ quy tắc TC-09) | ✅ 03/12 |
| 15 | Đo hiệu quả: 20–30 người, 7 ngày, kiểm tra trước, sau và sau một tuần | 👤 |
| 16 | Thống nhất giọng: IPA thẻ đang là Anh–Anh, TTS và chấm phát âm là en-US. Chọn một giọng rồi sửa IPA hoặc cấu hình | 👤 quyết định |
| 17 | Tối đa 3 câu ví dụ mỗi từ (`viDuThem`, V61) | ✅ 03/12 |
| 18 | Bước học lại chấm lại dưới 2 phút thì giữ nguyên, chờ phiên sau (`SM2-VN-4`) | ✅ 03/12 |
| 19 | Thay SM-2 bằng FSRS khi có đủ lịch sử ôn | ⬜ chưa đủ dữ liệu |

## P2 — Giữ người dùng ở lại

| # | Hạng mục | Trạng thái |
|---|---|---|
| 20 | Thư viện trên điện thoại gom bộ lọc vào một nút | ✅ 03/12 |
| 21 | Bỏ cách nói kỹ thuật ("máy chủ chấm") ở Luyện tập, Thành tích, Tổng kết tuần, trang chủ | ✅ 03/12 |
| 22 | Một nút "Học 10 phút" trộn thẻ đến hạn, từ làm sai gần đây và từ mới, tự chọn chiều có nhiều thẻ đến hạn | ✅ 03/12 |
| 23 | Học thử 5 từ không cần tài khoản (`/hoc-thu`) | ✅ 03/12 |
| 24 | Web push nhắc học (code xong; cần đặt khóa VAPID rồi thử thật) | 🔑 |
| 25 | Mất mạng giữa phiên vẫn học hết phiên, tự gửi sau (chưa hỗ trợ tải lại trang khi mất mạng) | ✅ 03/12 |
| 26 | Linh vật thu nhỏ dưới 1280 px, chừa chỗ cuối trang trên điện thoại | ✅ 03/12 |
| 27 | Bỏ Flashcard khỏi Luyện tập; lật thẻ chỉ còn ở Hôm nay và `/hoc` (giữ Ôn riêng từ lỗi vì là bài AI riêng) | ✅ 03/12 |

## P3 — Chất lượng kỹ thuật và nội dung

| # | Hạng mục | Trạng thái |
|---|---|---|
| 28 | Sửa 3 tệp test FE lỗi sẵn và test `FR04LibrarySearchTest` | ✅ 03/12 |
| 29 | CI GitHub Actions chạy test BE, test và build FE (chưa chạy lần nào trên GitHub) | ✅ 03/12 |
| 30 | ESLint 0 lỗi, đã thêm vào CI | ✅ 03/12 |
| 31 | Test TC-28, E2E Playwright đã có; còn Lighthouse (F4.4) | ⬜ một phần |
| 32 | Cập nhật mockup | bỏ theo yêu cầu 03/12 |
| 33 | Đồng bộ Postman | 🔑 |
| 34 | 1.000 từ TOEIC có người kiểm duyệt ghi tên | 👤 |
| 35 | Hỏi ý kiến pháp lý về từ điển FVDP (GPL) trước khi bán gói | 👤 |

## Đợt sửa sau đánh giá hội đồng (03/12/2026)

| # | Hạng mục | Trạng thái |
|---|---|---|
| 39 | `SM2-VN-5`: từ mới được hỏi lại trong phiên, bước cách nhau 1 phút | ✅ 03/12 |
| 40 | Hàng chờ offline gửi từ mọi trang, báo khi bị từ chối, giữ cả khi hết đăng nhập | ✅ 03/12 |
| 41 | Sửa chữ sai về lịch ôn và "từ làm sai gần đây"; linh vật ẩn trong phiên, không nhắc tuần cho tài khoản mới | ✅ 03/12 |
| 42 | `VI_EN` bắt buộc câu gõ; tự nhận đồng nghĩa tối đa Khó; siết lệch một chữ | ✅ 03/12 |
| 43 | Bài luyện sai đưa khoảng ôn về 1 ngày, ghi `keo_lich_on` | ✅ 03/12 |
| 44 | `viDuThem` vào CSV và xuất dữ liệu; nút học lên đầu `/hom-nay`; thư viện báo trước khi bộ vượt giới hạn Free (giữ 300) | ✅ 03/12 |

## P4 — Để sau cùng

| # | Hạng mục | Trạng thái |
|---|---|---|
| 36 | Xem lại giới hạn Free 300 thẻ (bộ lớp 12 có 471 thẻ) | 👤 quyết định |
| 37 | Gói cho giáo viên: lớp học, giao bộ thẻ, theo dõi học viên | ⬜ hoãn theo mục 38 |
| 38 | Ngừng thêm tính năng quản trị, ưu đãi, linh vật đến khi có người học thật | quy tắc |
