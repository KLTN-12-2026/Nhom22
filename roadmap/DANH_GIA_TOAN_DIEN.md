# Đánh giá toàn diện VocabLearning (03/12/2026)

Đối tượng: working tree nhánh `huynh_gia_pho_be` (HEAD `4b70de8` + 47 tệp sửa, 2 mục chưa theo dõi). Nhãn bằng chứng: **TH** = đã tái hiện, **CODE** = suy ra từ code, **CK** = chưa kiểm.

## 1. Kết luận

1. Dùng được để học từ vựng cơ bản, nhưng đợt sửa 39 làm hỏng đúng phần lõi: trong phiên, bấm chấm liên tục được nhận mà lịch không đổi, thẻ quay lại ngay, tiến độ phồng ra và thống kê "nhớ" bị thổi lên 98%.
2. Điểm: **5,7/10** nếu bảo vệ ngày mai; **7,0/10** sau khi sửa P0–P1.
3. Chí mạng: số liệu ghi nhớ không đáng tin và chưa có bằng chứng người học nhớ hơn; thư viện công khai còn lộ đoạn trả lời của AI trong mô tả bộ lớp 12.

## 0. Môi trường và sự cố khi kiểm

| Việc | Kết quả |
|---|---|
| Server đang chạy sẵn `:8080` | **Code cũ** (khởi động 10:26, Java sửa 10:52). Không dùng để kết luận, không tắt |
| Phiên Claude khác chạy song song cùng thư mục | Chạy `mvn test`, dựng rồi tắt `:8081`/`:3001`, giành `target/` |
| BE test lần 1 (tại chỗ) | 691 test: 1 failure, 84 error `AbstractIntegrationTest.class does not exist` (do giành `target/`) |
| BE test lần 2 (bản sao trong thư mục tạm) | **691/691 pass**, 6 phút 40 giây |
| FE `npm test` / lint / build | 194/194 pass · 0 lỗi · build OK |
| FE e2e (mock) | Lượt đầu 4 pass, 2 fail (`trial`), lặp 3 lần fail 6/6; lượt `CI=1` sau đó 6 pass, 1 skip. Nghi dùng lại server `:3100` của tiến trình khác (**CODE**, chưa chứng minh) |
| E2E thật | 1/1 pass trên `:3002` (code mới). Không chạy trên `:3000` vì BE sau nó cũ |
| Bản dùng để kiểm | BE `:8082` (jar từ bản sao), FE build `:3002`; đã tắt sau khi kiểm |
| ⚠️ Gọi dịch vụ thật | 1 yêu cầu "giải thích ngữ cảnh" gửi vào `:8082` (fake) trả nội dung thật, `model=deepseek-flash`: rất có khả năng worker `:8080` nhận job chung và gọi DeepSeek **1 lần**. Đã ngừng gọi AI |
| Dữ liệu để lại trong DB dev | Migration V63; các tài khoản `qa-eval-*@test.local`, `e2e-*@test.local` cùng bộ thẻ, phiếu hỗ trợ "QA …", 1 đơn thanh toán mô phỏng; đã hiện trên bảng xếp hạng. Không xóa gì |
| Rủi ro còn lại | `:8080` cũ chạy trên DB đã có `keo_lich_on`: xóa tài khoản trên server cũ sẽ vướng khóa ngoại nếu user có dòng ở bảng đó (**CODE**). Khởi động lại BE |
| Tệp đã đổi theo yêu cầu thêm giữa phiên | Bỏ skill `ui-mockup`, `fe-from-mockup`; thêm `fe-page`; sửa `ui-brief`, `be-code`, `be-chat`, `fe-report`, `CLAUDE.md`, `AGENTS.md`; đồng bộ `.agents/skills`. Bản gốc: `.claude/backup/2026-12-03-truoc-khi-bo-mockup/`. Thư mục `mockups/`, `sync-ui.mjs`, cấu hình `mockups` trong `launch.json` **chưa đụng** |
| Tệp build | `.next-3001` bị build đè, thêm `.next-eval`, `frontend/test-results` đổi (đều ngoài Git) |

## 2. Điểm có trọng số

| Tiêu chí | TS | Ngày mai | Sau P0–P1 | Bằng chứng chính | Lý do trừ |
|---|---|---|---|---|---|
| Ghi nhớ | 20 | 4,5 | 6,5 | E01, E03, E04, E20 | Chấm vô tác dụng vẫn tính; cửa gian lận; phạt quá tay; không đo hiệu quả |
| Giao diện | 15 | 6,0 | 7,0 | 1.118 lượt chụp, mục 3 | Vỡ 768–1023 px; linh vật che nút; trang phiếu hỗ trợ, hạn mức AI vỡ bố cục |
| Trải nghiệm | 15 | 5,5 | 7,0 | E01, E11, E13, E16 | Vòng lặp trong phiên; mất form đăng ký; popup chồng nội dung |
| Đúng và ổn định | 15 | 6,5 | 7,5 | 691 BE, 194 FE, mục 5 | Test xanh nhưng không bắt E01; CSV vòng tròn làm bẩn dữ liệu |
| Kiến trúc | 10 | 7,0 | 7,0 | Phân tầng theo module, 63 migration | Hai bản chuẩn hóa đáp án FE/BE; trang 600–960 dòng; hàng đợi job dùng chung không phân biệt cấu hình |
| Bảo mật | 10 | 6,5 | 7,5 | IDOR mục 6 | Hồ sơ người khác mở cho khách; khóa đăng nhập người khác; thiếu CSP; prod mặc định cổng giả |
| Nội dung | 5 | 5,5 | 7,0 | 233 thẻ seed đã đọc | Seed khá; DB demo bẩn, mô tả lộ lời AI |
| Khác biệt | 5 | 5,0 | 5,5 | Mục 7 | Hai chiều + tiếng Việt là đáng kể; SM-2 sau FSRS |
| Tài liệu và demo | 5 | 4,0 | 7,0 | E18, E30 | `BE_RESULT` bỏ trống; README thiếu tính năng lõi; chưa diễn tập; CI chưa chạy |
| **Tổng** | 100 | **5,7** | **7,0** | | |

| Vai | Điểm | Câu chốt |
|---|---|---|
| Giảng viên phản biện | 5,5 | Khối lượng lớn, kiểm chứng hiệu quả bằng không |
| Khoa học ghi nhớ | 4,5 | Dữ liệu ôn lẫn lượt vô nghĩa và lượt tự khai |
| UI/UX | 6,0 | Có bản sắc, nhưng tablet vỡ và quá nhiều thứ nổi |
| QA phá hệ thống | 5,5 | Một nút bấm liên tục là lộ lỗi lõi |
| Bảo mật | 6,5 | Phân quyền tốt, riêng tư mặc định kém |
| Người học mất kiên nhẫn | 5,0 | "Bấm Nhớ hoài sao từ này cứ quay lại?" |

## 3. Bảng giao diện

Chụp 360/390/768/1024/1280/1920 sáng và tối, thêm 640 px (tương đương zoom 200% ở 1280). Ảnh: thư mục `shots/` và `sheets/` trong `C:/Users/huynh/AppData/Local/Temp/claude/6906325fbab0607d/bd2373a4-7db2-4433-b825-6a98686c6ae9/scratchpad`.
Chung: tải đủ 1.118 lượt, 0 lượt lỗi điều hướng, không thấy `undefined/NaN`; `prefers-reduced-motion` ở `/hom-nay` không còn animation chạy; tiêu đề tab đã riêng cho hầu hết trang.
Hiệu ứng cản học: linh vật nổi (che nút, chữ), bong bóng gợi ý ở kết quả/tổng kết, hướng dẫn phủ màn ở tài khoản mẫu. Chữ kỹ thuật/sai hành vi: E07, E09, E13.

| Màn hình | Điểm | Tràn ngang | Vùng bấm <44 px @390 | Ghi chú |
|---|---|---|---|---|
| `/%5Fui` | — | — | — | CHƯA KIỂM (trang `_ui` chỉ dùng khi dev) |
| `/ai-giai-thich` | 6 | 768 | 10/27 |  |
| `/ai-lich-su` | 4 | 768 | 9/60 | E21 |
| `/ai-viet-cau` | 6 | 768 | 10/27 |  |
| `/ai-xuong-the` | 6 | 768 | 10/28 |  |
| `/ban-do-lam-chu` | 7 | 768 | 3/24 |  |
| `/bang-xep-hang` | 5 | 768 | 10/34 | Tên rác |
| `/bat-dau` | 8 | không | 1/9 |  |
| `/bo-the` | 6 | 768 | 7/45 | Linh vật che "Sửa"; E06 |
| `/bo-the/[id]` | 7 | 768 | 6/74 |  |
| `/bo-the/[id]/nhap-csv` | 7 | 768 | 3/20 | E12 |
| `/bo-the/[id]/the-tao` | 7 | 768 | 3/59 | Form rất dài |
| `/bo-the/[id]/tien-do` | 7 | 768 | 3/50 |  |
| `/bo-the/tao` | 7 | 768 | 3/24 |  |
| `/ca-nhan` | 6 | 768 | 14/42 | Thẻ ngân hàng trang trí; axe |
| `/ca-nhan/bao-mat` | 8 | 768 | 4/32 |  |
| `/ca-nhan/du-lieu` | 7 | 768 | 3/27 |  |
| `/ca-nhan/giao-dien` | 7 | 768 | 3/27 |  |
| `/ca-nhan/hoc-tap` | 6 | 768 | 3/60 | Nút lưu y=3502 |
| `/ca-nhan/rieng-tu` | 5 | 768 | 3/25 | Mặc định công khai |
| `/ca-nhan/thong-bao` | 7 | 768 | 7/34 |  |
| `/goi-y` | 6 | 768 | 3/17 | Trạng thái rỗng sơ sài |
| `/hoc` | 6 | 768 | 3/20 | Nút bắt đầu y=2082; tên bộ rác |
| `/hoc-phien` | 5 | không | 3/13 | E01, E04; thiếu h1 |
| `/hoc-tong-ket` | 6 | 768 | 7/23 | Bong bóng che số liệu |
| `/hoi-thoai-ai` | 6 | 768 | 10/26 | Tương phản |
| `/hom-nay` | 6 | 768 | 10/52 | E06, E22; trang cao ~7400 px |
| `/luyen-tap` | 5 | 768 | 7/25 | Nút bắt đầu y=3995; E09 |
| `/luyen-tap-ket-qua` | 6 | 768 | 8/30 | Bong bóng che đáp án |
| `/luyen-tap-lam-bai` | 6 | không | 9/14 | Tiêu đề bị cắt; thiếu h1 |
| `/luyen-tap-lich-su` | 5 | 768 | 8/24 | select không nhãn (critical) |
| `/muc-tieu-thi` | 7 | 768 | 3/22 |  |
| `/on-tap-ca-nhan` | 5 | 768 | 10/26 | Nghĩa rác lặp |
| `/phat-am` | 6 | 768 | 5/22 | Mô phỏng |
| `/phat-am-am-vi` | 6 | 768 | 3/18 |  |
| `/phat-am-lich-su` | 6 | 768 | 3/21 |  |
| `/phieu-ho-tro` | 3 | 768 | 3/26 | E17 |
| `/quan-tri` | 7 | 768 | 3/17 | Mobile nhiều vùng bấm nhỏ |
| `/quan-tri/bao-cao` | 6 | không | 15/21 | Bảng cuộn ngang mobile |
| `/quan-tri/bo-mau` | 6 | không | 55/69 | 55/69 vùng bấm nhỏ |
| `/quan-tri/chu-de` | 6 | không | 46/58 | Chủ đề trùng nghĩa |
| `/quan-tri/dich-vu` | 6 | không | 30/37 | axe |
| `/quan-tri/doanh-thu` | 6 | không | 21/28 | Dữ liệu giả không ghi rõ |
| `/quan-tri/dong-luc` | 7 | không | 21/29 |  |
| `/quan-tri/duyet-cong-khai` | 7 | không | 6/12 |  |
| `/quan-tri/khuyen-mai` | 7 | không | 12/18 |  |
| `/quan-tri/nhat-ky` | 6 | không | 46/63 | Dữ liệu thử |
| `/quan-tri/tac-vu` | 6 | không | 36/46 |  |
| `/quan-tri/tai-khoan` | 5 | không | 90/100 | 90/100 vùng bấm nhỏ; tài khoản thử |
| `/quan-tri/thanh-toan` | 5 | không | 30/49 | E07 |
| `/quan-tri/thong-bao` | 7 | không | 11/17 |  |
| `/quan-tri/tiep-nhan-ho-tro` | 6 | không | 20/30 | Phiếu thử không dấu |
| `/quan-tri/uu-dai` | 6 | không | 16/25 | Chỉ đo tự động |
| `/quan-tri/xac-minh-hssv` | 6 | không | 13/19 | Chỉ đo tự động |
| `/so-tay` | 5 | 768 | 19/71 | Nghĩa rác lặp; vùng bấm nhỏ |
| `/thanh-tich` | 6 | 768 | 4/20 | definition-list |
| `/thanh-toan-goi` | 5 | 768 | 4/21 | E07; nút sâu |
| `/thanh-toan-ket-qua` | 5 | 768 | 3/20 | E37 |
| `/thanh-toan-lich-su` | 5 | 768 | 3/20 | E07 |
| `/thong-ke` | 5 | 768 | 5/24 | E03; axe |
| `/tiep-nhan-ho-tro` | 6 | 768 | 3/17 | Route cũ, user thường thấy "Không có quyền" |
| `/tong-ket-tuan` | 6 | 768 | 4/26 | definition-list |
| `/yeu-cau-cong-khai` | 7 | 768 | 3/21 |  |
| `/chon-khu-vuc` | 6 | 768 | 14/60 | User thường được đưa về Hôm nay |
| `/dang-ky` | 6 | không | 2/13 | E11 |
| `/dang-nhap` | 8 | không | 2/12 |  |
| `/dat-lai-mat-khau` | 7 | không | 1/9 | Token sai vẫn hiện form |
| `/quen-mat-khau` | 8 | không | 1/9 |  |
| `/xac-thuc-email` | 7 | không | 1/8 |  |
| `/` | 7 | không | 1/16 | Nút chính dưới màn đầu 390; thẻ tự đổi 10 giây |
| `/chinh-sach` | 7 | không | 1/8 | Ghi rõ bản nháp |
| `/gioi-thieu` | 6 | không | 2/13 | Tương phản tối |
| `/hoc-thu` | 8 | không | 1/10 | Gọn, một việc |
| `/huong-dan` | 7 | không | 1/14 |  |
| `/tac-gia/[id]` | 4 | không | 15/30 | E05, E10, tương phản |
| `/thu-vien` | 5 | không | 11/36 | Dữ liệu bẩn; 11/36 vùng bấm nhỏ |
| `/thu-vien/[id]` | 3 | không | 3/122 | E02 |
| `/tim-kiem` | 7 | không | 2/15 |  |
| `/tu-dien` | 7 | không | 6/17 |  |

## 4. 15 điều tệ nhất

| ID | Mức | NT | Lỗi | Vị trí · tái hiện → thực tế / mong đợi |
|---|---|---|---|---|
| E01 | Chí mạng | TH | Chấm bước ngắn quá sớm vẫn được nhận, không đổi gì, thẻ quay lại ngay (hồi quy từ mục 39) | `ReviewService.java:176`, `SrsCalculator.java:26,92`. Phiên 4 từ mới, lật và bấm "Nhớ" liên tục → bộ đếm thành `9 / 13 thẻ`, Khó/Nhớ/Dễ cùng ghi "10 phút", bấm không có tác dụng. API: 40 lần "Dễ" trong vài giây đều 201, `version` đứng yên. Mong: không nhận lượt vô tác dụng, hoặc chờ đủ giờ, nói rõ |
| E02 | Chí mạng | TH | Mô tả bộ công khai lớp 12 còn câu AI: "Phần 'mô tả' của bạn tôi hiểu là… do script lấy từ chủ đề, không nằm trong CSV" | `/thu-vien/249`, khách xem được. Đã ghi là mục 4 từ trước, vẫn còn |
| E03 | Cao | TH | Lượt vô tác dụng vẫn vào thống kê | Sau E01: `soLuotOn` 5→45 trên 2 thẻ, `tyLeNho` 98%, đạt chuỗi ngày bằng bấm liên tục. `ReviewService.java:172`. Trái TC-08/FR-11 "không cộng trùng" |
| E04 | Cao | TH | `tuNhanDung` mở "Khó" cho mọi chuỗi gõ bừa | `ReviewService.java:284`; `VI_EN` gõ `zzz` → bấm "Từ tôi gõ cũng đúng nghĩa" → 201. Không lưu câu gõ hay cờ vào `lich_su_on`. Mong: chỉ nhận từ đồng nghĩa có trong từ điển, hoặc không tăng khoảng ôn, và ghi lại |
| E05 | Cao | TH | Khách xem hồ sơ và nhật ký học 1 năm của **bất kỳ** user theo ID tuần tự, kể cả người không công khai bộ nào | `GET /api/v1/library/authors/{id}` và `/activity` → 200 (tên, gói, ngày tham gia, huy hiệu). `V32__privacy_leaderboard.sql:4-5` mặc định bật. Mong: mặc định tắt, 404 nếu không có nội dung công khai |
| E06 | Cao | TH | 768–1023 px tràn ngang mọi trang đăng nhập, chuông và avatar bị cắt | `.header-status`; scrollWidth 839/768 (Pro), +143 px (Free), +8 px ở 900 |
| E07 | Cao | TH | Giao diện thanh toán nói "VNPay", "nhập thông tin thẻ trên trang của VNPay" khi đang chạy cổng giả, không có chữ "mô phỏng" | `thanh-toan-goi/page.js:259`, `thanh-toan-lich-su/page.js:35`; `huong-dan/04_HAN_CHE_DA_BIET.md:14` khẳng định ngược lại |
| E08 | Cao | CODE | Một lỗi gõ ở bài luyện đưa khoảng ôn bất kỳ (kể cả 365 ngày) về 1 ngày, chuỗi 2; lần "Nhớ" sau chỉ 3 ngày. Với TTS giả, bài nghe-viết là tiếng bíp | `TienDoTheRepository.java:346-361`, `FakeTtsClient.java`. TH phần 4 ngày → 1 ngày cho 5 thẻ. FE đọc bằng giọng trình duyệt ở `SpeakButton.js:40`; bài nghe-viết CK |
| E09 | Cao | TH | Lời hứa "trả lời sai thì được ôn lại sớm / hỏi lại ngày mai" sai với từ đang học: chỉ thẻ `ON_TAP` bị kéo | Điều kiện `trang_thai = 'ON_TAP'` (`TienDoTheRepository.java:336,358`) so với `hoc-tong-ket/page.js:265`, `luyen-tap/page.js:134`, `TodayRoadmap.js:37` (phần điều kiện là CODE) |
| E10 | Cao | TH | Dữ liệu demo bẩn: tác giả "Người yêu cũ", "Ma Da bá dá bà dù", bộ "AI smoke…", "B110-…" tên lặp 3 lần, nghĩa "invoice" lặp hàng chục dòng | `/thu-vien`, `/tac-gia/29`, `/bang-xep-hang`, `/hoc`, `/so-tay` |
| E11 | TB | TH | Đăng ký: bấm "Điều khoản sử dụng" rồi quay lại thì mất hết dữ liệu đã gõ | `dang-ky/page.js:121`. Mong: mở tab mới hoặc hộp thoại |
| E12 | TB | TH | CSV xuất rồi nhập lại làm dính vĩnh viễn `'` vào trường bắt đầu `= + - @` (hậu tố như `-ness` rất thường gặp) | `CsvExportService.safeCell`; nhập không gỡ. `'-2`, `'@cmd`, cả `viDuThem` |
| E13 | TB | TH | "Bước cách nhau 1 phút" sai: sau Quên (1′) hoặc Khó (5′) chấm "Nhớ" ngay được nhận | `STEP_TOLERANCE` 9′ chỉ chặn khi còn > 9′ |
| E14 | TB | TH | Ai cũng khóa đăng nhập người khác 1 giờ bằng 20 lần sai (cần ≥ 4 IP); đúng mật khẩu từ IP sạch vẫn 429, `Retry-After 3598` | `RateLimiter.Policy.LOGIN_EMAIL`, `LoginService.java:44` |
| E15 | TB | CODE | Prod mặc định `PAYMENT_PROVIDER=fake`, không chặn khởi động: quên đổi là người dùng nhận gói không mất tiền | `application.yaml:129`, `.env.prod.example:33` |

## Lỗi còn lại

| ID | Mức | NT | Lỗi | Vị trí / ghi chú |
|---|---|---|---|---|
| E16 | TB | TH | Linh vật che chữ và nút ("Sửa" ở `/bo-the` 390 px, 768 px); bong bóng gợi ý che đáp án ở kết quả luyện và tổng kết | mọi trang mobile |
| E17 | TB | TH | `/phieu-ho-tro` 390 px: nút "Tạo phiếu hỗ trợ", "Làm mới" bị bóp thành cột chữ | |
| E18 | TB | CODE | `roadmap/TienDoDuKien_backend.md:333` ghi kiểm chứng là `./mvnw -B test` **BE_RESULT** (chưa điền) | Lời khai không có kết quả |
| E19 | TB | TH | CI `.github/workflows/ci.yml` chưa từng có trên GitHub: commit chứa nó chưa push; đợt 39–44 chưa commit | `gh run list --workflow ci.yml` → 404 |
| E20 | Cao | CK | Không có bằng chứng người học nhớ hơn (mục 15 👤) | |
| E21 | TB | TH | `/ai-lich-su`: hạn mức hiện dính chữ "10/10Tạo thẻ bằng AI" | 390, 768 |
| E22 | TB | TH | Hướng dẫn nổi: Tab chỉ đứng ở nút được làm sáng, không tới "Để sau" (Esc đóng được); hiện lại ở tài khoản mẫu mỗi phiên trình duyệt mới | `/hom-nay` với `an@` |
| E23 | TB | TH | Vùng bấm < 44 px: `/quan-tri/tai-khoan` 90/100, `/quan-tri/bo-mau` 55/69, `/so-tay` 19/71, `/hom-nay` 17/63 (390 px, gồm cả liên kết chữ) | |
| E24 | TB | TH | axe: `select-name` (critical) `/luyen-tap-lich-su`; tương phản `/hoi-thoai-ai`, `/tac-gia/[id]`, `/ca-nhan`, `/gioi-thieu` (tối); `definition-list` 3 trang; `role-img-alt` `/thong-ke`; vùng cuộn không focus 5 trang | |
| E25 | TB | TH | Nút chính nằm sâu ở 390 px: `/luyen-tap` y=3995, `/hoc` 2082, `/thanh-toan-goi` 2035, `/ca-nhan/hoc-tap` 3502, `/` 902 | đo phần tử `.btn-primary/.btn-accent` đầu tiên |
| E26 | TB | CODE | Thiếu CSP, `X-Frame-Options`/`frame-ancestors`; còn `X-Powered-By` | `next.config.mjs`, `docker/nginx/templates` |
| E27 | Thấp | TH | Tên bộ và thẻ chỉ gồm ký tự rộng 0 được lưu | `POST /decks`, `/cards` |
| E28 | Thấp | TH | `/learning/today?ngay=2026-13-45` trả 200 (lỗi đã báo 02/12, chưa sửa) | |
| E29 | Thấp | CODE | Xuất dữ liệu thiếu đăng ký push, báo cáo đã gửi, yêu cầu công khai, phản hồi phiếu; `viDuThem` xuất thành chuỗi JSON lồng; `xac_minh_hssv` còn tên trường sau xóa tài khoản | `AccountDataExporter`, `AccountDataEraser` |
| E30 | TB | CODE | Tài liệu lệch: README gốc không nhắc SRS, luyện tập, AI, thanh toán; `CLAUDE.md` nói `huong-dan/` chưa có; `huong-dan/04` nói web push "hoãn" (đã làm V62); đề bài nói TC tới 29, TK có TC-36; `Giải thích SRS…md` còn `SM2-VN-1` | |
| E31 | TB | CODE | Đột biến lọt: xóa dòng `DELETE FROM keo_lich_on` trong `AccountDataEraser` thì `FR14AccountDeletionTest` không có dữ liệu để bắt; `OutboxSync` không có test; không test nào bắt E01 ở mức phiên | |
| E32 | Thấp | CODE | Hàng chờ offline: một lượt luôn trả 5xx/429 chặn mọi lượt sau trong phiên đó; mục không có `userId` bị tài khoản khác gửi thử | `review-outbox.mjs` |
| E33 | Thấp | CODE | Job AI lấy nhà cung cấp lúc tạo, model lúc chạy: hai instance lệch cấu hình cho ra nội dung thật gắn nhãn "mô phỏng" | quan sát ở mục 0 |
| E34 | Thấp | TH | Bundle mỗi trang công khai ~890–920 kB JS, ~320 kB CSS (đã giải nén), 47–67 request; load 0,7 s trên localhost | |
| E35 | Thấp | CODE | `react-hook-form` cài mà không dùng; `docs/~$ProjectDatabase.docx` và 4 bản `.docx` trùng trong Git; trang `luyen-tap-lam-bai` 962 dòng | |
| E36 | Thấp | TH | Nội dung seed: trùng `breakfast`, `forecast`; headword "brush my teeth" gắn cứng "my"; "set the table = dọn bàn ăn" dễ hiểu thành dọn đi. IPA bộ nhập từ `data/csv` là Anh–Anh, TTS en-US | 233/328 thẻ seed đã đọc; bản quyền FVDP (GPL) chưa hỏi |
| E37 | Thấp | TH | Kết quả thanh toán lỗi in mã UUID trần cho người học | `/thanh-toan-ket-qua?maDon=DH000` |

### Tự phản biện lỗi nặng
| Lỗi | Phản bác | Phán quyết |
|---|---|---|
| E01 | "Lịch không đổi nên vô hại" | Bác: tiến độ phiên phồng, thống kê và chuỗi sai (E03). Giữ Chí mạng |
| E02 | "Chỉ là dữ liệu DB dev" | Đúng nếu demo trên môi trường sạch. Giữ Chí mạng cho kịch bản demo trên DB này |
| E05 | "Hồ sơ tác giả là chủ ý" | Không áp cho người không phải tác giả và quản trị viên. Giữ Cao |
| E08 | "Sai thì phải phạt" | Phạt hợp lý; đưa 365 ngày về 1 vì một lỗi chính tả thì không. Giữ Cao, cần quyết định |
| E12 | "Chống CSV injection" | Chống khi xuất là đúng; không gỡ khi nhập là lỗi |
| Xóa tài khoản vướng `keo_lich_on` | Nghi ngờ lỗi Chí mạng ở eraser | **Bác bỏ**: user chỉ có tiến độ trên thẻ của mình, dòng được xóa trước |
| 85 lỗi test BE | Nghi hồi quy | **Bác bỏ**: bản cô lập 691/691 |

## 5. Đợt sửa 39–44

| Mục | Phán quyết | Bằng chứng | Hồi quy / còn thiếu |
|---|---|---|---|
| 39 `SM2-VN-5` hỏi lại trong phiên | **Không đạt** | Thẻ được hỏi lại | E01, E03, E13 |
| 40 Hàng chờ offline | **Đạt** | TH: mất mạng → rời sang `/bo-the` → gửi, hàng chờ rỗng; xóa cookie giữa phiên → chuyển đăng nhập, giữ 1 kết quả, đăng nhập lại gửi 201 | Tải lại khi mất mạng chưa hỗ trợ; E32 |
| 41 Chữ lịch ôn, linh vật | **Một phần** | TH: linh vật ẩn ở `/hoc-phien`; chữ "không ảnh hưởng lịch" đã bỏ | Chữ mới lại sai với từ đang học (E09). Không nhắc tuần cho tài khoản mới: CODE |
| 42 `VI_EN` bắt buộc gõ, siết lệch chữ | **Một phần** | TH: thiếu câu gõ → 400; `cat/cut`, `affect/effect` bị chặn; `give  UP.`, `colour` được nhận | E04 phá chính mục này |
| 43 Bài luyện sai về 1 ngày | **Đạt đặc tả, rủi ro** | TH: 5 thẻ 4→1 ngày, chuỗi 2; 5 dòng `keoLichOn` trong tệp xuất | E08, E09, E31 |
| 44 `viDuThem` CSV/xuất, nút học, báo giới hạn | **Một phần** | TH: CSV và xuất có ví dụ thêm; `/hom-nay` nút học y≈231–373; bộ 471 thẻ khóa nút, báo "0/300" | E12 |

## 6. Bảo mật và phá hệ thống (đã tái hiện)

| Phép thử | Kết quả |
|---|---|
| User B gọi ~40 endpoint với ID tài nguyên của A (bộ, thẻ, phiên, bài luyện, sổ tay, tiến độ, đơn, tệp, AI, phiếu) | Toàn bộ 404 (một số 400 do body), không lộ dữ liệu. Chưa thử chéo: hội thoại AI, thông báo, yêu cầu công khai, phát âm |
| Khách quét 222 endpoint | 195×401; còn lại là auth/public/vnpay đúng chủ ý |
| User thường gọi 66 endpoint quản trị | 66×403 |
| CSRF thiếu / cookie cũ sau đăng xuất / đổi mật khẩu | 403 / 401 / phiên khác 401, phiên hiện tại giữ |
| Tệp HTML giả PNG, SVG, gắn tệp của người khác | 422 / 422 / 404 |
| XSS qua tên bộ; SSRF qua endpoint push | React escape; danh sách host cho phép (CODE) |
| 10 lượt chấm song song; 6 lượt sao chép song song | Đúng 1 thành công |
| Phiếu hỗ trợ thứ 11 | 429 |
| Đổi `X-Forwarded-For` khi gọi thẳng BE | Né được giới hạn theo IP (đã ghi trong hạn chế; Nginx prod ghi đè) |
| SMTP chết | Đăng ký vẫn 201; `/actuator/health` thành DOWN toàn app |
| S3 chết | Xin URL tải lên vẫn 201; thư viện chạy |
| Redis chết lúc khởi động | App không khởi động. Redis chết khi đang chạy: CK |
| Khóa trong lịch sử Git (mẫu `sk-`, `AIza`, `GOCSPX-`, `ghp_`) | Không thấy |

## 6b. Ma trận FR/TC

| FR | Kết quả |
|---|---|
| FR-01 Tài khoản | Đạt (Google CK) |
| FR-02 Hồ sơ/kế hoạch | Đạt |
| FR-03 Bộ/thẻ | Một phần: E27 |
| FR-04 Thư viện | Một phần: E02, E05, E10 |
| FR-05 CSV | Một phần: E12 |
| FR-06 SRS/phiên | Không đạt: E01, E04, E13 |
| FR-07 Bài cố định | Một phần: E08, E09 |
| FR-08 Từ khó/gợi ý | Đạt (test) |
| FR-09 AI | Một phần: mô phỏng |
| FR-10 Phát âm | Một phần: mô phỏng, micro CK |
| FR-11 Thống kê | Không đạt "chỉ sự kiện hợp lệ": E03 |
| FR-12 Thưởng/nhắc | Đạt theo test; push thật CK |
| FR-13 Quản trị | Đạt phân quyền; thao tác ghi CK |
| FR-14 Dữ liệu cá nhân | Một phần: E29; xóa trên UI CK |
| FR-15 Gói/thanh toán | Một phần: cổng giả, E07, E15 |

"Đạt (test)" = dựa bộ test tự động chạy lại hôm nay, không bấm tay.

| TC | Kết quả |
|---|---|
| TC-01 | Đạt (test; xác thực thử thật) |
| TC-02 | Đạt (TH + test) |
| TC-03 | Đạt (TH song song + test) |
| TC-04 | Một phần: E12 |
| TC-05 | Đạt (test) |
| TC-06 | Đạt (test) |
| TC-07 | Đạt (test) |
| TC-08 | Một phần: trùng đúng 1 (TH) nhưng thưởng lượt ôn phồng E03 |
| TC-09 | Đạt (test); nửa đêm CK trên UI |
| TC-10 | Đạt (test) |
| TC-11 | Đạt (test) |
| TC-12 | Đạt (test, AI giả) |
| TC-13 | Đạt (test) |
| TC-14 | Đạt (test); micro CK |
| TC-15 | Đạt (test) |
| TC-16 | Đạt (test); UI CK |
| TC-17 | Đạt (test) |
| TC-18 | Một phần: E06, E22; không có test gắn mã |
| TC-19 | CK lại (chỉ có biên bản) |
| TC-20 | CK lại (chỉ có biên bản) |
| TC-21 | Đạt (test, cổng giả) |
| TC-22 | Đạt (TH giới hạn thẻ + test) |
| TC-23 | Đạt (test) |
| TC-24 | Đạt (test) |
| TC-25 | Đạt (TH + test) |
| TC-26 | Đạt (test) |
| TC-27 | Đạt (test) |
| TC-28 | Đạt (TH giới hạn + test) |
| TC-29 | Đạt (test) |
| TC-30 | Suy ra: không có test gắn mã |
| TC-31 | Đạt (test) |
| TC-32 | Đạt (test) |
| TC-33 | Đạt (test) |
| TC-34 | Đạt (test) |
| TC-35 | Đạt (test) |
| TC-36 | Đạt (test, AI giả) |

## 7. Góc nhìn người học và so sánh

**Luồng khách → thẻ đầu tiên (390 px, TH):** học thử 11 lần bấm → đăng ký ~4 → mở thư xác thực → đăng nhập 2 → thiết lập 5 bước ~7 lần chạm → 1 lần "Học 10 phút". Tổng ~26 lần bấm chưa kể gõ. Tự có bộ khởi động 8 từ: tốt.

| Lúc bỏ app | Vì sao |
|---|---|
| Phút 3 của phiên đầu | Cùng một từ quay lại liên tục, ba nút cùng "10 phút" (E01) |
| Đăng ký | Xem điều khoản là gõ lại từ đầu (E11) |
| Ngày 3 | Linh vật, bong bóng, hướng dẫn, bảng tin, đếm ngược cùng tranh chỗ |
| Tuần 2 | Sai một chữ ở bài luyện, từ đã thuộc quay về ngày mai (E08) |
| Gặp bộ lớp 12 | 471 thẻ, Free 300: không sao chép được bộ nổi bật nhất |

Tuần sau quay lại? Người cần ôn theo bộ tự soạn tiếng Việt: có thể. Người đã dùng Anki/Duolingo: chưa có lý do.

| Điểm | VocabLearning | Đối chiếu (nguồn tra 03/12/2026) |
|---|---|---|
| Thuật toán | SM-2 biến thể | Anki 23.10+ có sẵn FSRS ([manual](https://docs.ankiweb.net/manual/deck-options), [FAQ](https://faqs.ankiweb.net/what-spaced-repetition-algorithm)) |
| Mô hình có kiểm chứng | Không | Duolingo công bố half-life regression kèm số đo và dữ liệu ([Settles & Meeder 2016](https://preview.aclanthology.org/fix_video/P16-1174.pdf), [blog](https://blog.duolingo.com/how-we-learn-how-you-learn)) |
| Offline | Chỉ giữ lượt chấm khi không tải lại | Quizlet: offline thuộc gói trả phí theo các bài đánh giá bên thứ ba ([ví dụ](https://learn.org/free-college-resources/quizlet-free-vs-paid)), chưa xác nhận trang chính thức. Offline của Duolingo: không tra được |
| Âm thanh người bản xứ | Giả lập/giọng trình duyệt | Memrise nêu mỗi từ có người thật đọc ([memrise.com](https://www.memrise.com/en-us)); offline Pro: nguồn mâu thuẫn ([llms.txt](https://www.memrise.com/llms.txt)) |
| Hai chiều có lịch riêng, giao diện và nghĩa tiếng Việt, CSV/AI soạn thẻ | Có | Lợi thế thật nhưng không độc quyền (Anki làm được bằng 2 loại thẻ) |

## 8. 20 câu hội đồng hỏi xoáy

| # | Câu hỏi | Trả lời trung thực | Đuối lý ở |
|---|---|---|---|
| 1 | Bằng chứng người học nhớ hơn? | Chưa đo. Mới đúng quy tắc | Toàn bộ giá trị đề tài |
| 2 | Vì sao SM-2 mà không FSRS? | Đơn giản, giải thích được; chưa đủ dữ liệu | Không có số so sánh |
| 3 | `SM2-VN-5` đã thử người dùng nào chưa? | Chưa | E01 lộ ngay |
| 4 | "Nhớ 98%" tính thế nào? | Từ mọi lượt, gồm lượt vô tác dụng | E03 |
| 5 | Chống tự lừa mình ở chiều Việt→Anh? | Bắt gõ, nhưng nút "cũng đúng nghĩa" bỏ qua | E04 |
| 6 | Sao 5 phiên bản thuật toán trong một ngày? | Sửa sau đánh giá, chưa ổn định | Quy trình |
| 7 | AI có thật không? | Mặc định mô phỏng; DeepSeek cần khóa | Chưa trình biên bản gọi thật |
| 8 | Chấm phát âm có thật? | Mô phỏng | FR-10 |
| 9 | Thanh toán có thật? | Cổng giả | E07 trên giao diện |
| 10 | Người khác xem được gì của tôi? | Tên, gói, lịch học 1 năm, kể cả khách | E05 |
| 11 | Quên đổi biến môi trường prod? | Cổng giả chạy thật | E15 |
| 12 | 691 test sao lọt E01? | Test theo đơn vị quy tắc, không mô phỏng phiên | Chiến lược test |
| 13 | CI xanh chưa? | Chưa từng chạy | E19 |
| 14 | Chịu tải? | Có biên bản TC-20; lần này không đo lại | Không có số mới, chưa thử 10.000 thẻ |
| 15 | Từ điển có hợp pháp để bán? | FVDP GPL, chưa hỏi | E36 |
| 16 | Ai kiểm duyệt 1.000 từ? | Chưa ai ký tên | Mục 34 |
| 17 | Vì sao nhiều tính năng quản trị, ưu đãi, linh vật? | Mở rộng quá phạm vi | Lõi còn lỗi |
| 18 | Tablet dùng được không? | Vỡ ở 768–1023 | E06 |
| 19 | Mất mạng rồi tải lại? | Chưa hỗ trợ | Không phải offline thật |
| 20 | Phần nào do AI viết, em hiểu tới đâu? | Nêu đúng phần mình đọc và kiểm | Đợt sửa chưa ai chạy thử trên giao diện |

## 9. Việc sửa

| P | Việc | Tệp | Công | +điểm | Kiểm xong khi | Cờ |
|---|---|---|---|---|---|---|
| P0 | Chặn lượt vô tác dụng: không ghi, không cộng; thẻ chờ đủ giờ hoặc rời phiên; sửa bộ đếm và nhãn nút | `ReviewService`, `SrsCalculator`, `hoc-phien/page.js`, `study-queue.mjs` | M | 0,5 | Test phiên: bấm 40 lần không tăng `soLuotOn`; 4 từ không thành 13 | ❓ quy tắc |
| P0 | Sửa mô tả bộ lớp 12, đổi tên tác giả, dọn dữ liệu thử (hoặc demo trên DB sạch) | DB | S | 0,2 | Duyệt `/thu-vien`, bảng xếp hạng | 👤 |
| P0 | Khởi động lại BE đúng code, commit, push, CI xanh | git | S | 0,1 | Run `ci.yml` pass | 👤 |
| P0 | Điền `BE_RESULT` bằng số thật | roadmap BE | S | 0,05 | | |
| P0 | Ghi "Mô phỏng" ở gói, lịch sử, kết quả thanh toán | 3 trang FE | S | 0,1 | Chụp màn hình khi `provider=fake` | |
| P1 | `tuNhanDung` không tăng khoảng ôn hoặc chỉ nhận đồng nghĩa; lưu câu gõ | `ReviewService`, migration | M | 0,15 | `zzz` không giãn lịch | ❓ |
| P1 | Phạt bài luyện theo tỷ lệ; áp cả thẻ đang học hoặc sửa chữ | `TienDoTheRepository`, 4 trang chữ | M | 0,1 | Test 365 ngày; đối chiếu chữ | ❓ |
| P1 | Hồ sơ công khai mặc định tắt, 404 khi không có nội dung công khai | `LibrarySearch/Author`, migration, `rieng-tu` | M | 0,15 | Khách gọi ID thường → 404 | ❓ |
| P1 | Header 768–1023; phiếu hỗ trợ 390; hạn mức AI; linh vật không che nút | CSS | S–M | 0,2 | scrollWidth = innerWidth ở 768/900 | |
| P1 | Link điều khoản mở tab mới | `dang-ky/page.js` | S | 0,05 | Quay lại còn dữ liệu | |
| P1 | Diễn tập demo; README gốc thêm tính năng lõi | README | S | 0,15 | Chạy 10 phút không vấp | 👤 |
| P2 | Gỡ `'` khi nhập CSV do hệ thống xuất | `CsvRowValidator` | S | 0,05 | Vòng tròn giữ nguyên | |
| P2 | Chặn prod khởi động với cổng giả; thêm CSP, `frame-ancestors` | config, nginx | S | 0,1 | Boot prod fail khi fake | |
| P2 | Khóa đăng nhập theo email chuyển sang làm chậm | `RateLimiter` | S | 0,05 | Mật khẩu đúng không bị khóa 1 giờ | |
| P2 | Đo hiệu quả 20–30 người, 7 ngày | | L | 0,5 | Số trước/sau | 👤 |
| P3 | axe, vùng bấm, tab hướng dẫn, nút chính lên đầu | FE | M | 0,15 | axe 0 critical/serious | |
| P3 | Test eraser có `keo_lich_on`; test `OutboxSync`; test mô phỏng nhiều ngày | test | M | 0,05 | Đột biến bị bắt | |
| P3 | Gọi thật Azure, VNPay sandbox | | M | 0,2 | Biên bản | 🔑 |
| P4 | FSRS; ký duyệt nội dung; pháp lý từ điển; dọn docs/bundle | | L | 0,2 | | 👤 ❓ |

## 10. Nên cắt khỏi demo

- Linh vật chủ động nói, bong bóng gợi ý, đếm ngược giờ học.
- Ưu đãi, mã khuyến mãi, xác minh HSSV, doanh thu: chỉ lướt, đừng bảo vệ.
- Hội thoại AI, chấm âm vị nếu không có khóa thật.
- Thẻ thành viên kiểu thẻ ngân hàng ở hồ sơ.
- `mockups/` (đã bỏ khỏi quy trình; xóa thư mục và `sync-ui.mjs` nếu muốn).

## 11. Điểm thật sự tốt

| # | Điểm | Đã thử bác bỏ |
|---|---|---|
| 1 | Phân quyền: ~40 phép chéo tài khoản và 66 endpoint quản trị không lọt | Còn 4 nhóm chưa thử chéo; E05 là lỗi thiết kế công khai, không phải IDOR sở hữu |
| 2 | 691 test BE + 194 FE pass trên bản cô lập | Không bắt E01, E04 |
| 3 | Kết quả chấm không mất khi rớt mạng hoặc hết phiên | Không sống qua tải lại khi offline |
| 4 | Đường vào nhanh: học thử không tài khoản, tự có bộ khởi động | ~26 lần bấm vẫn dài |
| 5 | Bộ seed nghĩa Việt, IPA, ví dụ có dịch chất lượng khá; nhận diện "phiếu thi" nhất quán sáng/tối | Chỉ đọc 233 thẻ; DB thật bẩn |

## 12. Chưa kiểm được

| Hạng mục | Lý do |
|---|---|
| Lighthouse | Chưa cài; tải gói cần bạn đồng ý |
| So với mockup | Bỏ theo yêu cầu giữa phiên (61 mockup chỉ kịp mở: không lỗi JS, không tràn 390) |
| Xóa tài khoản trên giao diện | Cần hỏi trước; chỉ dựa `FR14AccountDeletionTest` |
| Google đăng nhập, VNPay, Azure TTS/Speech, push, DeepSeek chủ ý | Cần khóa, tốn tiền |
| Ghi âm micro, kéo thả, upload ảnh/âm thanh trên giao diện | Chỉ thử API tải ảnh |
| Phiên 5/10/20 phút hết giờ, qua nửa đêm, đổi múi giờ, mô phỏng nhiều ngày bằng đồng hồ giả | Chỉ dựa test tự động |
| Thao tác ghi của quản trị, kiểm duyệt, báo cáo | Không bấm để tránh đổi dữ liệu; dựa test |
| 10.000 thẻ, N+1, index, tải 50 người | Không đo |
| Trình đọc màn hình thật; zoom 200% | Chỉ đo bằng bề rộng 640 px, axe |
| Xem mắt đủ 1.118 ảnh | Đo tự động tất cả; xem bằng mắt qua bảng ghép (chủ yếu 390 sáng, một phần 1280, 768, tối) |

### Tỷ lệ phủ

| Nhóm | Phủ |
|---|---|
| Trang FE: chụp và đo | 78/79 (98%) |
| Endpoint: kiểm quyền | 223/223 (khách 222 + đăng xuất) |
| Endpoint: chức năng gọi thật | 61/223 (27%) |
| Migration | 63/63 qua test |
| FR | 15/15 có phán quyết, phần lớn dựa test |
| TC (36 trong TK) | 6 có tái hiện tay; 2 chưa kiểm lại (19, 20); còn lại dựa test hoặc suy ra |
| Mockup đối chiếu | 0/68 (đã bỏ) |

**Không phải kiểm toàn bộ**: xem bảng trên và mục 12.

## Phụ lục A. Endpoint BE (223)

Quyền: đã gọi bằng khách (và bằng user thường nếu là quản trị). Chức năng: ĐÃ KIỂM = gọi với dữ liệu thật trong phiên này hoặc qua trang đã chụp; còn lại SUY RA TỪ CODE + bộ test 691.

| Method | Path | Quyền | Chức năng |
|---|---|---|---|
| GET | `/api/v1/admin/announcements` | ĐÃ KIỂM | SUY RA TỪ CODE |
| POST | `/api/v1/admin/announcements` | ĐÃ KIỂM | SUY RA TỪ CODE |
| PUT | `/api/v1/admin/announcements/{id}` | ĐÃ KIỂM | SUY RA TỪ CODE |
| DELETE | `/api/v1/admin/announcements/{id}` | ĐÃ KIỂM | SUY RA TỪ CODE |
| GET | `/api/v1/admin/audit-logs` | ĐÃ KIỂM | SUY RA TỪ CODE |
| GET | `/api/v1/admin/badges` | ĐÃ KIỂM | SUY RA TỪ CODE |
| POST | `/api/v1/admin/badges` | ĐÃ KIỂM | SUY RA TỪ CODE |
| PUT | `/api/v1/admin/badges/{id}` | ĐÃ KIỂM | SUY RA TỪ CODE |
| PATCH | `/api/v1/admin/cards/{id}` | ĐÃ KIỂM | SUY RA TỪ CODE |
| DELETE | `/api/v1/admin/cards/{id}` | ĐÃ KIỂM | SUY RA TỪ CODE |
| GET | `/api/v1/admin/challenges` | ĐÃ KIỂM | SUY RA TỪ CODE |
| POST | `/api/v1/admin/challenges` | ĐÃ KIỂM | SUY RA TỪ CODE |
| PUT | `/api/v1/admin/challenges/{id}` | ĐÃ KIỂM | SUY RA TỪ CODE |
| GET | `/api/v1/admin/dashboard` | ĐÃ KIỂM | SUY RA TỪ CODE |
| GET | `/api/v1/admin/dashboard/queue` | ĐÃ KIỂM | SUY RA TỪ CODE |
| GET | `/api/v1/admin/decks` | ĐÃ KIỂM | SUY RA TỪ CODE |
| POST | `/api/v1/admin/decks` | ĐÃ KIỂM | SUY RA TỪ CODE |
| GET | `/api/v1/admin/decks/{id}` | ĐÃ KIỂM | SUY RA TỪ CODE |
| PATCH | `/api/v1/admin/decks/{id}` | ĐÃ KIỂM | SUY RA TỪ CODE |
| DELETE | `/api/v1/admin/decks/{id}` | ĐÃ KIỂM | SUY RA TỪ CODE |
| GET | `/api/v1/admin/decks/{id}/cards` | ĐÃ KIỂM | SUY RA TỪ CODE |
| POST | `/api/v1/admin/decks/{id}/cards` | ĐÃ KIỂM | SUY RA TỪ CODE |
| GET | `/api/v1/admin/jobs` | ĐÃ KIỂM | SUY RA TỪ CODE |
| GET | `/api/v1/admin/jobs/summary` | ĐÃ KIỂM | SUY RA TỪ CODE |
| GET | `/api/v1/admin/jobs/{id}` | ĐÃ KIỂM | SUY RA TỪ CODE |
| GET | `/api/v1/admin/offers` | ĐÃ KIỂM | SUY RA TỪ CODE |
| PUT | `/api/v1/admin/offers/{ma}` | ĐÃ KIỂM | SUY RA TỪ CODE |
| GET | `/api/v1/admin/payments` | ĐÃ KIỂM | SUY RA TỪ CODE |
| GET | `/api/v1/admin/payments/{maDon}` | ĐÃ KIỂM | SUY RA TỪ CODE |
| GET | `/api/v1/admin/plans` | ĐÃ KIỂM | SUY RA TỪ CODE |
| PUT | `/api/v1/admin/plans/{ma}` | ĐÃ KIỂM | SUY RA TỪ CODE |
| GET | `/api/v1/admin/promotions` | ĐÃ KIỂM | SUY RA TỪ CODE |
| POST | `/api/v1/admin/promotions` | ĐÃ KIỂM | SUY RA TỪ CODE |
| PUT | `/api/v1/admin/promotions/{id}` | ĐÃ KIỂM | SUY RA TỪ CODE |
| GET | `/api/v1/admin/publish-requests` | ĐÃ KIỂM | SUY RA TỪ CODE |
| GET | `/api/v1/admin/publish-requests/{id}/cards` | ĐÃ KIỂM | SUY RA TỪ CODE |
| GET | `/api/v1/admin/publish-requests/{id}/changes` | ĐÃ KIỂM | SUY RA TỪ CODE |
| POST | `/api/v1/admin/publish-requests/{id}/decision` | ĐÃ KIỂM | SUY RA TỪ CODE |
| GET | `/api/v1/admin/reports` | ĐÃ KIỂM | SUY RA TỪ CODE |
| POST | `/api/v1/admin/reports/{id}/resolve` | ĐÃ KIỂM | SUY RA TỪ CODE |
| GET | `/api/v1/admin/revenue` | ĐÃ KIỂM | SUY RA TỪ CODE |
| GET | `/api/v1/admin/service-quotas` | ĐÃ KIỂM | SUY RA TỪ CODE |
| PUT | `/api/v1/admin/service-quotas` | ĐÃ KIỂM | SUY RA TỪ CODE |
| GET | `/api/v1/admin/service-usage` | ĐÃ KIỂM | SUY RA TỪ CODE |
| GET | `/api/v1/admin/student-verifications` | ĐÃ KIỂM | SUY RA TỪ CODE |
| POST | `/api/v1/admin/student-verifications/{id}/decision` | ĐÃ KIỂM | SUY RA TỪ CODE |
| GET | `/api/v1/admin/subscriptions` | ĐÃ KIỂM | SUY RA TỪ CODE |
| POST | `/api/v1/admin/subscriptions/expiry-check` | ĐÃ KIỂM | SUY RA TỪ CODE |
| PATCH | `/api/v1/admin/subscriptions/{id}/expiry` | ĐÃ KIỂM | SUY RA TỪ CODE |
| GET | `/api/v1/admin/support-tickets` | ĐÃ KIỂM | SUY RA TỪ CODE |
| POST | `/api/v1/admin/support-tickets/{id}/respond` | ĐÃ KIỂM | SUY RA TỪ CODE |
| GET | `/api/v1/admin/tags` | ĐÃ KIỂM | SUY RA TỪ CODE |
| POST | `/api/v1/admin/tags` | ĐÃ KIỂM | SUY RA TỪ CODE |
| GET | `/api/v1/admin/tags/{id}` | ĐÃ KIỂM | SUY RA TỪ CODE |
| PUT | `/api/v1/admin/tags/{id}` | ĐÃ KIỂM | SUY RA TỪ CODE |
| DELETE | `/api/v1/admin/tags/{id}` | ĐÃ KIỂM | SUY RA TỪ CODE |
| GET | `/api/v1/admin/topics` | ĐÃ KIỂM | SUY RA TỪ CODE |
| POST | `/api/v1/admin/topics` | ĐÃ KIỂM | SUY RA TỪ CODE |
| GET | `/api/v1/admin/topics/{id}` | ĐÃ KIỂM | SUY RA TỪ CODE |
| PUT | `/api/v1/admin/topics/{id}` | ĐÃ KIỂM | SUY RA TỪ CODE |
| DELETE | `/api/v1/admin/topics/{id}` | ĐÃ KIỂM | SUY RA TỪ CODE |
| GET | `/api/v1/admin/users` | ĐÃ KIỂM | SUY RA TỪ CODE |
| GET | `/api/v1/admin/users/{id}` | ĐÃ KIỂM | SUY RA TỪ CODE |
| PATCH | `/api/v1/admin/users/{id}/avatar` | ĐÃ KIỂM | SUY RA TỪ CODE |
| PUT | `/api/v1/admin/users/{id}/roles` | ĐÃ KIỂM | SUY RA TỪ CODE |
| PATCH | `/api/v1/admin/users/{id}/status` | ĐÃ KIỂM | SUY RA TỪ CODE |
| POST | `/api/v1/ai/card-drafts` | ĐÃ KIỂM | SUY RA TỪ CODE |
| POST | `/api/v1/ai/card-drafts/{id}/commit` | ĐÃ KIỂM | SUY RA TỪ CODE |
| POST | `/api/v1/ai/context-explanations` | ĐÃ KIỂM | ĐÃ KIỂM |
| POST | `/api/v1/ai/conversations` | ĐÃ KIỂM | SUY RA TỪ CODE |
| GET | `/api/v1/ai/conversations` | ĐÃ KIỂM | SUY RA TỪ CODE |
| GET | `/api/v1/ai/conversations/{id}` | ĐÃ KIỂM | SUY RA TỪ CODE |
| POST | `/api/v1/ai/conversations/{id}/messages` | ĐÃ KIỂM | SUY RA TỪ CODE |
| GET | `/api/v1/ai/history` | ĐÃ KIỂM | SUY RA TỪ CODE |
| POST | `/api/v1/ai/muc-questions` | ĐÃ KIỂM | SUY RA TỪ CODE |
| GET | `/api/v1/ai/requests/{id}` | ĐÃ KIỂM | ĐÃ KIỂM |
| POST | `/api/v1/ai/sentence-feedback` | ĐÃ KIỂM | ĐÃ KIỂM |
| GET | `/api/v1/announcements` | ĐÃ KIỂM | SUY RA TỪ CODE |
| GET | `/api/v1/auth/csrf` | ĐÃ KIỂM | ĐÃ KIỂM |
| POST | `/api/v1/auth/forgot-password` | ĐÃ KIỂM | ĐÃ KIỂM |
| GET | `/api/v1/auth/google/start` | ĐÃ KIỂM | SUY RA TỪ CODE |
| POST | `/api/v1/auth/login` | ĐÃ KIỂM | ĐÃ KIỂM |
| POST | `/api/v1/auth/logout` | ĐÃ KIỂM (đăng xuất) | ĐÃ KIỂM |
| POST | `/api/v1/auth/register` | ĐÃ KIỂM | ĐÃ KIỂM |
| POST | `/api/v1/auth/resend-verification` | ĐÃ KIỂM | SUY RA TỪ CODE |
| POST | `/api/v1/auth/reset-password` | ĐÃ KIỂM | SUY RA TỪ CODE |
| POST | `/api/v1/auth/verify-email` | ĐÃ KIỂM | ĐÃ KIỂM |
| GET | `/api/v1/badges` | ĐÃ KIỂM | SUY RA TỪ CODE |
| POST | `/api/v1/billing/checkouts` | ĐÃ KIỂM | ĐÃ KIỂM |
| GET | `/api/v1/billing/plans` | ĐÃ KIỂM | ĐÃ KIỂM |
| POST | `/api/v1/billing/quotes` | ĐÃ KIỂM | SUY RA TỪ CODE |
| GET | `/api/v1/billing/transactions` | ĐÃ KIỂM | SUY RA TỪ CODE |
| GET | `/api/v1/billing/transactions/{maDon}` | ĐÃ KIỂM | SUY RA TỪ CODE |
| GET | `/api/v1/billing/transactions/{maDon}/receipt` | ĐÃ KIỂM | SUY RA TỪ CODE |
| GET | `/api/v1/billing/vnpay/ipn` | ĐÃ KIỂM | SUY RA TỪ CODE |
| GET | `/api/v1/billing/vnpay/return` | ĐÃ KIỂM | SUY RA TỪ CODE |
| PATCH | `/api/v1/cards/{id}` | ĐÃ KIỂM | SUY RA TỪ CODE |
| DELETE | `/api/v1/cards/{id}` | ĐÃ KIỂM | SUY RA TỪ CODE |
| GET | `/api/v1/cards/{id}/audio` | ĐÃ KIỂM | ĐÃ KIỂM |
| POST | `/api/v1/cards/{id}/progress/reset` | ĐÃ KIỂM | SUY RA TỪ CODE |
| PUT | `/api/v1/cards/{id}/progress/suspend` | ĐÃ KIỂM | SUY RA TỪ CODE |
| GET | `/api/v1/challenges` | ĐÃ KIỂM | SUY RA TỪ CODE |
| GET | `/api/v1/decks` | ĐÃ KIỂM | ĐÃ KIỂM |
| POST | `/api/v1/decks` | ĐÃ KIỂM | ĐÃ KIỂM |
| GET | `/api/v1/decks/copies` | ĐÃ KIỂM | SUY RA TỪ CODE |
| GET | `/api/v1/decks/for-you` | ĐÃ KIỂM | SUY RA TỪ CODE |
| GET | `/api/v1/decks/{id}` | ĐÃ KIỂM | ĐÃ KIỂM |
| PATCH | `/api/v1/decks/{id}` | ĐÃ KIỂM | ĐÃ KIỂM |
| DELETE | `/api/v1/decks/{id}` | ĐÃ KIỂM | ĐÃ KIỂM |
| GET | `/api/v1/decks/{id}/cards` | ĐÃ KIỂM | ĐÃ KIỂM |
| POST | `/api/v1/decks/{id}/cards` | ĐÃ KIỂM | ĐÃ KIỂM |
| GET | `/api/v1/decks/{id}/cards/{cardId}/files/{role}` | ĐÃ KIỂM | SUY RA TỪ CODE |
| POST | `/api/v1/decks/{id}/copy` | ĐÃ KIỂM | ĐÃ KIỂM |
| GET | `/api/v1/decks/{id}/export` | ĐÃ KIỂM | ĐÃ KIỂM |
| PUT | `/api/v1/decks/{id}/favorite` | ĐÃ KIỂM | SUY RA TỪ CODE |
| DELETE | `/api/v1/decks/{id}/favorite` | ĐÃ KIỂM | SUY RA TỪ CODE |
| POST | `/api/v1/decks/{id}/imports/preview` | ĐÃ KIỂM | ĐÃ KIỂM |
| GET | `/api/v1/decks/{id}/progress` | ĐÃ KIỂM | ĐÃ KIỂM |
| GET | `/api/v1/decks/{id}/publish-changes` | ĐÃ KIỂM | SUY RA TỪ CODE |
| POST | `/api/v1/decks/{id}/publish-requests` | ĐÃ KIỂM | ĐÃ KIỂM |
| GET | `/api/v1/dictionary/by-meaning` | ĐÃ KIỂM | SUY RA TỪ CODE |
| GET | `/api/v1/dictionary/entries/{id}` | ĐÃ KIỂM | SUY RA TỪ CODE |
| GET | `/api/v1/dictionary/lookup` | ĐÃ KIỂM | SUY RA TỪ CODE |
| GET | `/api/v1/dictionary/suggest` | ĐÃ KIỂM | SUY RA TỪ CODE |
| GET | `/api/v1/events/stream` | ĐÃ KIỂM | SUY RA TỪ CODE |
| POST | `/api/v1/files/upload-requests` | ĐÃ KIỂM | ĐÃ KIỂM |
| GET | `/api/v1/files/{id}` | ĐÃ KIỂM | ĐÃ KIỂM |
| DELETE | `/api/v1/files/{id}` | ĐÃ KIỂM | ĐÃ KIỂM |
| POST | `/api/v1/files/{id}/complete` | ĐÃ KIỂM | ĐÃ KIỂM |
| POST | `/api/v1/imports/{id}/commit` | ĐÃ KIỂM | ĐÃ KIỂM |
| GET | `/api/v1/leaderboard` | ĐÃ KIỂM | ĐÃ KIỂM |
| GET | `/api/v1/leaderboard/users/{id}` | ĐÃ KIỂM | ĐÃ KIỂM |
| GET | `/api/v1/leaderboard/weekly-honors` | ĐÃ KIỂM | ĐÃ KIỂM |
| GET | `/api/v1/learning/confusing-pairs` | ĐÃ KIỂM | SUY RA TỪ CODE |
| GET | `/api/v1/learning/history` | ĐÃ KIỂM | ĐÃ KIỂM |
| GET | `/api/v1/learning/recommendations` | ĐÃ KIỂM | SUY RA TỪ CODE |
| POST | `/api/v1/learning/sessions` | ĐÃ KIỂM | ĐÃ KIỂM |
| GET | `/api/v1/learning/sessions/{id}` | ĐÃ KIỂM | ĐÃ KIỂM |
| POST | `/api/v1/learning/sessions/{id}/finish` | ĐÃ KIỂM | ĐÃ KIỂM |
| POST | `/api/v1/learning/sessions/{id}/reviews` | ĐÃ KIỂM | ĐÃ KIỂM |
| GET | `/api/v1/learning/streak` | ĐÃ KIỂM | SUY RA TỪ CODE |
| POST | `/api/v1/learning/streak/restore` | ĐÃ KIỂM | SUY RA TỪ CODE |
| GET | `/api/v1/learning/today` | ĐÃ KIỂM | ĐÃ KIỂM |
| GET | `/api/v1/library/authors/{id}` | ĐÃ KIỂM | ĐÃ KIỂM |
| GET | `/api/v1/library/authors/{id}/activity` | ĐÃ KIỂM | ĐÃ KIỂM |
| GET | `/api/v1/library/decks` | ĐÃ KIỂM | ĐÃ KIỂM |
| GET | `/api/v1/library/decks/{id}` | ĐÃ KIỂM | ĐÃ KIỂM |
| GET | `/api/v1/library/decks/{id}/cards/{cardId}/files/{role}` | ĐÃ KIỂM | ĐÃ KIỂM |
| GET | `/api/v1/library/highlights` | ĐÃ KIỂM | SUY RA TỪ CODE |
| GET | `/api/v1/library/search` | ĐÃ KIỂM | SUY RA TỪ CODE |
| GET | `/api/v1/library/search/authors` | ĐÃ KIỂM | SUY RA TỪ CODE |
| GET | `/api/v1/library/search/cards` | ĐÃ KIỂM | SUY RA TỪ CODE |
| GET | `/api/v1/me` | ĐÃ KIỂM | ĐÃ KIỂM |
| PATCH | `/api/v1/me` | ĐÃ KIỂM | ĐÃ KIỂM |
| PUT | `/api/v1/me/avatar` | ĐÃ KIỂM | SUY RA TỪ CODE |
| GET | `/api/v1/me/avatar` | ĐÃ KIỂM | SUY RA TỪ CODE |
| DELETE | `/api/v1/me/avatar` | ĐÃ KIỂM | SUY RA TỪ CODE |
| GET | `/api/v1/me/card-usage` | ĐÃ KIỂM | ĐÃ KIỂM |
| GET | `/api/v1/me/data-export` | ĐÃ KIỂM | ĐÃ KIỂM |
| POST | `/api/v1/me/deletion-requests` | ĐÃ KIỂM | SUY RA TỪ CODE |
| GET | `/api/v1/me/exam-goal` | ĐÃ KIỂM | SUY RA TỪ CODE |
| PUT | `/api/v1/me/exam-goal` | ĐÃ KIỂM | SUY RA TỪ CODE |
| DELETE | `/api/v1/me/exam-goal` | ĐÃ KIỂM | SUY RA TỪ CODE |
| GET | `/api/v1/me/learning-settings` | ĐÃ KIỂM | ĐÃ KIỂM |
| PUT | `/api/v1/me/learning-settings` | ĐÃ KIỂM | ĐÃ KIỂM |
| GET | `/api/v1/me/notification-settings` | ĐÃ KIỂM | SUY RA TỪ CODE |
| PUT | `/api/v1/me/notification-settings` | ĐÃ KIỂM | SUY RA TỪ CODE |
| GET | `/api/v1/me/onboarding-tour` | ĐÃ KIỂM | SUY RA TỪ CODE |
| PUT | `/api/v1/me/onboarding-tour` | ĐÃ KIỂM | SUY RA TỪ CODE |
| POST | `/api/v1/me/onboarding-tour/start` | ĐÃ KIỂM | SUY RA TỪ CODE |
| PUT | `/api/v1/me/password` | ĐÃ KIỂM | ĐÃ KIỂM |
| GET | `/api/v1/me/plan` | ĐÃ KIỂM | SUY RA TỪ CODE |
| GET | `/api/v1/me/privacy-settings` | ĐÃ KIỂM | SUY RA TỪ CODE |
| PUT | `/api/v1/me/privacy-settings` | ĐÃ KIỂM | SUY RA TỪ CODE |
| GET | `/api/v1/me/publish-requests` | ĐÃ KIỂM | SUY RA TỪ CODE |
| GET | `/api/v1/me/push-subscription` | ĐÃ KIỂM | SUY RA TỪ CODE |
| PUT | `/api/v1/me/push-subscription` | ĐÃ KIỂM | SUY RA TỪ CODE |
| POST | `/api/v1/me/push-subscription/remove` | ĐÃ KIỂM | SUY RA TỪ CODE |
| GET | `/api/v1/me/service-quota` | ĐÃ KIỂM | SUY RA TỪ CODE |
| GET | `/api/v1/me/student-offer` | ĐÃ KIỂM | SUY RA TỪ CODE |
| POST | `/api/v1/me/student-offer/claim` | ĐÃ KIỂM | SUY RA TỪ CODE |
| POST | `/api/v1/me/student-verifications` | ĐÃ KIỂM | SUY RA TỪ CODE |
| GET | `/api/v1/me/subscription` | ĐÃ KIỂM | SUY RA TỪ CODE |
| POST | `/api/v1/me/subscription/cancel` | ĐÃ KIỂM | SUY RA TỪ CODE |
| POST | `/api/v1/me/subscription/trial` | ĐÃ KIỂM | SUY RA TỪ CODE |
| GET | `/api/v1/notebook` | ĐÃ KIỂM | SUY RA TỪ CODE |
| PUT | `/api/v1/notebook/{cardId}` | ĐÃ KIỂM | SUY RA TỪ CODE |
| DELETE | `/api/v1/notebook/{cardId}` | ĐÃ KIỂM | SUY RA TỪ CODE |
| GET | `/api/v1/notifications` | ĐÃ KIỂM | SUY RA TỪ CODE |
| PATCH | `/api/v1/notifications/{id}` | ĐÃ KIỂM | SUY RA TỪ CODE |
| GET | `/api/v1/practice/history` | ĐÃ KIỂM | ĐÃ KIỂM |
| POST | `/api/v1/practice/mistakes/retry` | ĐÃ KIỂM | SUY RA TỪ CODE |
| GET | `/api/v1/practice/personal-review` | ĐÃ KIỂM | SUY RA TỪ CODE |
| POST | `/api/v1/practice/personal-review/plan` | ĐÃ KIỂM | SUY RA TỪ CODE |
| GET | `/api/v1/practice/recent-cards` | ĐÃ KIỂM | SUY RA TỪ CODE |
| POST | `/api/v1/practice/sessions` | ĐÃ KIỂM | ĐÃ KIỂM |
| GET | `/api/v1/practice/sessions/{id}` | ĐÃ KIỂM | ĐÃ KIỂM |
| POST | `/api/v1/practice/sessions/{id}/questions/{questionId}/ai-explanation` | ĐÃ KIỂM | ĐÃ KIỂM |
| GET | `/api/v1/practice/sessions/{id}/questions/{questionId}/audio` | ĐÃ KIỂM | ĐÃ KIỂM |
| POST | `/api/v1/practice/sessions/{id}/questions/{questionId}/check` | ĐÃ KIỂM | ĐÃ KIỂM |
| POST | `/api/v1/practice/sessions/{id}/submissions` | ĐÃ KIỂM | ĐÃ KIỂM |
| POST | `/api/v1/pronunciation/assessments` | ĐÃ KIỂM | SUY RA TỪ CODE |
| GET | `/api/v1/pronunciation/assessments/{id}` | ĐÃ KIỂM | SUY RA TỪ CODE |
| GET | `/api/v1/pronunciation/history` | ĐÃ KIỂM | SUY RA TỪ CODE |
| GET | `/api/v1/pronunciation/phonemes` | ĐÃ KIỂM | SUY RA TỪ CODE |
| GET | `/api/v1/pronunciation/phonemes/drill` | ĐÃ KIỂM | SUY RA TỪ CODE |
| DELETE | `/api/v1/pronunciation/recordings/{id}` | ĐÃ KIỂM | SUY RA TỪ CODE |
| GET | `/api/v1/public/ping` | ĐÃ KIỂM | SUY RA TỪ CODE |
| GET | `/api/v1/public/tags` | ĐÃ KIỂM | SUY RA TỪ CODE |
| GET | `/api/v1/public/topics` | ĐÃ KIỂM | SUY RA TỪ CODE |
| DELETE | `/api/v1/publish-requests/{id}` | ĐÃ KIỂM | SUY RA TỪ CODE |
| GET | `/api/v1/publish-requests/{id}/cards` | ĐÃ KIỂM | SUY RA TỪ CODE |
| GET | `/api/v1/publish-requests/{id}/changes` | ĐÃ KIỂM | SUY RA TỪ CODE |
| POST | `/api/v1/publish-requests/{id}/decision` | ĐÃ KIỂM | SUY RA TỪ CODE |
| POST | `/api/v1/reports` | ĐÃ KIỂM | SUY RA TỪ CODE |
| GET | `/api/v1/rewards/history` | ĐÃ KIỂM | SUY RA TỪ CODE |
| GET | `/api/v1/statistics/activity` | ĐÃ KIỂM | SUY RA TỪ CODE |
| GET | `/api/v1/statistics/cards` | ĐÃ KIỂM | SUY RA TỪ CODE |
| GET | `/api/v1/statistics/overview` | ĐÃ KIỂM | ĐÃ KIỂM |
| GET | `/api/v1/statistics/skills` | ĐÃ KIỂM | SUY RA TỪ CODE |
| GET | `/api/v1/statistics/weekly-summary` | ĐÃ KIỂM | ĐÃ KIỂM |
| POST | `/api/v1/support-tickets` | ĐÃ KIỂM | ĐÃ KIỂM |
| GET | `/api/v1/support-tickets` | ĐÃ KIỂM | ĐÃ KIỂM |

## Phụ lục B. Migration (63)

Tất cả được Flyway áp trong 691 test (ĐÃ KIỂM). V63 đọc thêm và áp vào DB dev.

`V1__account`, `V2__file`, `V3__file_cleanup`, `V4__content`, `V5__library_metadata`, `V6__deck_copy_idempotency`, `V7__csv_import_idempotency`, `V8__learning`, `V9__phien_hoc_bo_the`, `V10__phien_hoc_che_do`, `V11__practice`, `V12__nhac_hoc_default_false`, `V13__so_tay_an_tu`, `V14__admin`, `V15__jobs_ai`, `V16__engagement`, `V17__notification`, `V18__ai_card_drafts`, `V19__tts_cache`, `V20__speaking`, `V21__billing`, `V22__entitlements`, `V23__billing_admin`, `V24__privacy`, `V25__moderation`, `V26__service_ops`, `V27__subscription_cancellation`, `V28__dashboard_highlights`, `V29__publish_requests`, `V30__dictionary`, `V31__streak_restore`, `V32__privacy_leaderboard`, `V33__weekly_honors`, `V34__admin_motivation`, `V35__billing_offers`, `V36__practice_recent_source`, `V37__phien_hoc_hoc_tu_do`, `V38__report_reasons`, `V39__user_reports`, `V40__restore_missing_versions`, `V41__report_reason_length`, `V42__audit_actions_merge`, `V43__onboarding_tour`, `V44__giao_dien`, `V45__giao_dien_them`, `V46__support_tickets`, `V47__drop_premium_samples`, `V48__support_ticket_notifications`, `V49__practice_check_lock`, `V50__free_tier_limits`, `V51__giao_dien_an_ban_giay`, `V52__bo_giao_dien`, `V53__plan_conversion`, `V54__ca_nhan_hoa`, `V55__nguon_ho_so_loi`, `V56__nhac_hoc_nhieu_moc`, `V57__hoi_muc`, `V58__chon_moc_nhac`, `V59__bo_anh_ai`, `V60__motivation_look`, `V61__vi_du_them`, `V62__dang_ky_day`, `V63__keo_lich_on`

## Phụ lục C. Mockup (68)

CHƯA KIỂM đối chiếu (bỏ theo yêu cầu). Chỉ mở ở 390 px.

`_previews/chu-dao-2026-11-21.html`, `_previews/dashboard-2026-11-21.html`, `_previews/goi-thanh-vien-2026-11-22.html`, `_previews/lam-lai-2026-11-24.html`, `_previews/mau-sac-2026-11-21.html`, `_previews/quan-tri-2026-11-21.html`, `_previews/quan-tri-so-2026-11-21.html`, `dot1/bat-dau.html`, `dot1/bo-the-chi-tiet.html`, `dot1/bo-the-tao.html`, `dot1/bo-the.html`, `dot1/ca-nhan-bao-mat.html`, `dot1/ca-nhan-hoc-tap.html`, `dot1/ca-nhan-thong-bao.html`, `dot1/ca-nhan.html`, `dot1/dang-ky.html`, `dot1/dang-nhap.html`, `dot1/dat-lai-mat-khau.html`, `dot1/nhap-csv.html`, `dot1/quan-tri-chu-de.html`, `dot1/quen-mat-khau.html`, `dot1/the-tao.html`, `dot1/thu-vien-chi-tiet.html`, `dot1/thu-vien.html`, `dot1/xac-thuc-email.html`, `dot2/bo-the-tien-do.html`, `dot2/hoc-phien.html`, `dot2/hoc-tong-ket.html`, `dot2/hoc.html`, `dot2/hom-nay.html`, `dot2/luyen-tap-ket-qua.html`, `dot2/luyen-tap-lam-bai.html`, `dot2/luyen-tap-lich-su.html`, `dot2/luyen-tap.html`, `dot2/quan-tri-bo-mau.html`, `dot2/quan-tri-nhat-ky.html`, `dot2/quan-tri-tai-khoan.html`, `dot2/so-tay.html`, `dot2/thong-ke.html`, `dot3/ai-giai-thich.html`, `dot3/ai-lich-su.html`, `dot3/ai-viet-cau.html`, `dot3/ai-xuong-the.html`, `dot3/ban-do-lam-chu.html`, `dot3/bao-cao-noi-dung.html`, `dot3/ca-nhan-du-lieu.html`, `dot3/goi-y.html`, `dot3/phat-am-lich-su.html`, `dot3/phat-am.html`, `dot3/phieu-ho-tro.html`, `dot3/quan-ly-thanh-toan.html`, `dot3/quan-ly-thong-ke.html`, `dot3/quan-tri-bao-cao.html`, `dot3/quan-tri-dich-vu.html`, `dot3/quan-tri-dong-luc.html`, `dot3/quan-tri-tac-vu.html`, `dot3/quan-tri-thong-bao.html`, `dot3/quan-tri-tong-quan.html`, `dot3/thanh-tich.html`, `dot3/thanh-toan-goi.html`, `dot3/thanh-toan-ket-qua.html`, `dot3/thanh-toan-lich-su.html`, `dot3/thong-bao.html`, `dot3/tiep-nhan-ho-tro.html`, `dot3/tong-ket-tuan.html`, `gd0/chinh-sach.html`, `gd0/huong-dan.html`, `gd0/trang-chu.html`

## Phụ lục D. Route không phải trang

| Route | Trạng thái |
|---|---|
| `/api/v1/learning/confusing-pairs` (route handler) | SUY RA TỪ CODE |
| `/api/v1/notebook` (route handler) | SUY RA TỪ CODE |
| `/api/v1/notebook/[id]` (route handler) | SUY RA TỪ CODE |
| `/api/v1/practice/[...slug]` (route handler) | SUY RA TỪ CODE |
| `/api/v1/statistics/cards` (route handler) | SUY RA TỪ CODE |
| `/api/v1/statistics/overview` (route handler) | SUY RA TỪ CODE |
| `/api/v1/statistics/skills` (route handler) | SUY RA TỪ CODE |
