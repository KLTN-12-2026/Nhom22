# Đánh giá trải nghiệm V2 — VocabLearning (03/12/2026)

Đối tượng: nhánh `huynh_gia_pho_be`, HEAD `064255f`. Chạy trên localhost (BE `:8081`, FE `:3001`, bản build `:3100`). Không sửa mã, không commit, không xóa dữ liệu.

**Nhãn:** TH = đã thấy khi chạy · MÃ = đọc code (`tệp:dòng`) · SR = suy ra. Điểm chỉ dựa TH/MÃ. Mọi "vai" là **vai đóng** bằng kịch bản và gọi API, **không phải khảo sát người thật**.

> **Sự cố phải biết:** BE dev đang gọi **DeepSeek thật** (kết quả `moPhong=false`, `model=deepseek-flash`). Tôi đã gọi **3 yêu cầu "giải thích ngữ cảnh" thật** trước khi phát hiện, trái yêu cầu "chỉ dùng bản giả". Đã ngừng mọi lệnh AI sau đó. Không đọc `.env`. TTS là bản giả; không gọi phát âm, không mở cổng thanh toán.

## 1. Một trang

**Tổng điểm: 6,3/10.** Lõi chạy được, kiểm thử xanh, bảo mật tốt. Điểm bị kéo xuống vì: số liệu học gian được, kiểm duyệt hở hai đầu, trang đầu phụ thuộc Google Fonts, chưa có bằng chứng nhớ lâu hơn.

| 5 điểm mạnh nhất | Bằng chứng |
|---|---|
| Phân quyền và phòng thủ | TH: IDOR 404, người dùng gọi admin 403, thiếu CSRF 403, XSS không chạy, CSV thoát công thức |
| Bộ kiểm thử | TH: BE 708/708, FE 206/206, lint sạch, build được, e2e thật 1/1 |
| Ghi lượt ôn chắc | TH: hai tab → 201 + 409 `VERSION_CONFLICT`; gửi lại không cộng trùng; luyện nhập từ xem đáp án rồi nộp vẫn bị khóa đáp án đầu (0/5, 2 lần) |
| Đường vào nhanh | TH: học thử 1 lần bấm (2,7–3,5 s); tài khoản mới có sẵn bộ 8 từ |
| Giao diện ổn định | TH: khách 15, người học 45, admin 17 route × 6 bề rộng × sáng/tối, 0 tràn ngang; axe chỉ còn `target-size` ở trang đăng nhập/đăng ký |

| 5 điểm tệ nhất | Mã |
|---|---|
| 95 lượt "Dễ" trong ~13 s → 190 phút học, đạt mục tiêu, hạng 2 tuần | V2-01 |
| Trang đầu treo trên 20 s ở 4/8 lần tải do Google Fonts chặn render | V2-02 |
| Ẩn nội dung do báo cáo: không hoàn tác được, chủ bộ không biết, vẫn thấy "Công khai" | V2-03 |
| Sửa thẻ sau khi duyệt là công khai ngay, không duyệt lại | V2-04 |
| Ghép từ: bấm "kiểm tra" từng cặp không giới hạn → 100 điểm | V2-05 |

## 2. Bảng điểm

| Nhóm | TS | Điểm | 3 bằng chứng mạnh nhất | Để +1 |
|---|---|---|---|---|
| Hiệu quả ghi nhớ và phương pháp | 20 | **5,5** | TH mô phỏng: SM-2 đúng công thức, hai chiều lịch riêng · TH: thẻ mới chấm toàn "Khó" kẹt 5 phút mãi · TH: 9 lần quên/64 ngày, EF chạm 1,3, không đổi cách học | Xử lý leech và bước "Khó"; khớp từ mới với thời gian; có số đo trước/sau |
| Trải nghiệm người học | 20 | **6,5** | TH: đăng ký → thẻ đầu ~20 lần bấm, ~9 s tới thẻ · TH: phiên đầu buộc chờ ~60 s · TH: không chọn được phiên 3 phút (400) | Cho học trước, xác thực sau hoặc nối học thử vào tài khoản; lấp thời gian chờ |
| Độ đúng, ổn định | 15 | **6,5** | TH: 708 + 206 test xanh · TH: V2-01, V2-03, V2-05 · TH: e2e mock chập chờn (3/7 rồi 2/6 lỗi, khác ca) | Sửa V2-01/03/05, e2e mock xanh 3 lượt liền |
| Nội dung học | 10 | **5,5** | Đọc đủ 328 thẻ seed: nghĩa, IPA, ví dụ, dịch tốt · mỗi thẻ 1 ví dụ, không âm thanh thật, không ảnh · độ khó lệch (`hello` 3, `fever` 5), trùng `breakfast`, `forecast` | Âm thanh thật, sửa độ khó, ≥2 ví dụ cho bộ demo |
| Giao diện và truy cập | 10 | **7,0** | TH: 0 tràn ngang · TH: `/hom-nay` 31 lần Tab tới nút học (1 nếu dùng skip link); sai ở VI→EN focus rơi về `body` · TH: 200% chữ không tràn, giảm chuyển động được tôn trọng | Sửa carousel đăng nhập, focus, 404; thử trình đọc màn hình thật |
| Phạm vi chức năng | 5 | **6,5** | FR-01…15 đều có màn và API · phát âm, TTS, thanh toán mô phỏng/sandbox · thừa: ưu đãi, linh vật, huy hiệu nhiều lớp | Một lần chạy thật Azure; ẩn phần thừa khi demo |
| Quản trị và vận hành | 10 | **6,5** | TH: khóa/mở, cấp/thu quyền, phiếu, duyệt, HSSV, gói, hạn mức, khuyến mãi, bộ mẫu, CSV chạy được · TH: không hoàn tác ẩn bộ người học · TH: tác vụ lỗi (8) chỉ đọc | Hoàn tác kiểm duyệt, chạy lại tác vụ, sao lưu có lịch |
| Bảo mật, riêng tư | 5 | **7,0** | TH: ma trận tấn công ở mục 7 · TH: VI→EN gửi sẵn đáp án; bảng xếp hạng lộ `goiMa` · chính sách còn là bản nháp, không nói tới Google Fonts | Tự lưu font, ẩn đáp án, chốt chính sách |
| Hiệu năng, mã, test | 5 | **6,0** | TH: FCP `/` 2,3–4,9 s, chặn font còn 0,28 s · TH: `/hom-nay` 0,4–0,85 s, 88–103 request; 3G chậm 16,3 s · biên bản tải cũ 16/11 chỉ 4 API đọc | Bỏ chặn font, tách bundle, đo lại tải có ghi lượt ôn |

**Tổng có trọng số: 6,3.**

### Đối chiếu báo cáo cũ

| Báo cáo cũ nói | Thực tế lần này |
|---|---|
| `huong-dan/04` đã sửa lệch (E30) | Vẫn lệch: nói thống kê quản trị, tác vụ, thông báo, UI46, UI54 đã cắt; nói DeepSeek chưa gọi thật (MÃ + TH) |
| "0 axe serious/critical" trên 67–78 trang | Quét thêm `wcag22aa` còn `target-size` ở trang xác thực (TH) |
| E04 đã sửa | Đúng phần không giãn lịch; `zzzz` vẫn được tính một lượt "Khó" (TH) |
| "Công khai không qua duyệt" đã sửa | Duyệt có chạy; nhưng sửa sau duyệt không duyệt lại (TH) |
| E2E mock 6 đạt | Không ổn định (TH) |
| E10 dữ liệu bẩn | Còn nguyên; lần kiểm này **làm bẩn thêm** (mục 12) |
| `CHAM_DIEM_GIAO_DIEN`: khách 9/10, quản trị 8/10 | Cao quá: tự chấm, 1920 chỉ đo máy; `/` treo vì font, bảng quản trị bị cắt ở 390, 1920 là cột hẹp chữ nhỏ. Tôi chấm 7 |
| Giáo sư 8 / 7 / 6 | Tôi chấm 7,5 / 6,5 / 5,0 |
| TC-19 sao lưu PASS | Biên bản 16/11, lúc đó 32 migration; nay hơn 60. Chưa diễn tập lại |
| E01, `Mua gói` | E01 không còn (TH: chờ đủ giờ). Mua gói qua UI vẫn chưa kiểm |

## 3. Mười sáu vai

| Vai | Đã làm (bề rộng) | Số bấm · tới giá trị đầu | Ma sát, điểm bỏ cuộc | Điểm |
|---|---|---|---|---|
| Khách | Trang đầu → học thử (390, 1280) | 1 · 2,7–3,5 s | Font treo trang đầu; 404 không có đường về theo nhận diện (TH) | 7 |
| Mới bắt đầu | Đăng ký → Mailpit → đăng nhập → 5 bước → học (390) | ~12 tới đăng nhập + 8 thiết lập · thẻ đầu ~9 s sau đó | Xác thực email, chờ 60 s giữa phiên; cả 8 thẻ hẹn 1 ngày. 1280 chưa chạy trọn | 6 |
| Nâng cao | Chuỗi "Dễ" mô phỏng; nút "Tôi biết từ này rồi" (MÃ) | Lịch 4→8→28→102→365 ngày | Bộ "mới bắt đầu" lẫn độ khó 3–4. Không đo bấm | 6 |
| Ôn TOEIC | Bộ TOEIC, luyện tập, mục tiêu thi (390) | Không đo riêng | Dự báo thi khóa gói; mỗi từ 1 ví dụ | 6 |
| Hay quên | Mô phỏng 9 lần quên | — | Không có can thiệp ngoài sổ tay (TH sim) | 5 |
| Nhớ nhanh | Mô phỏng toàn "Nhớ"/"Dễ" | 10 phút → 1 → 6 → 15 → 38 ngày | Ổn | 7 |
| Lười học | Phiên mặc định, mục tiêu ngày (390) | `/hom-nay` 1 bấm "Học 5 phút" | Gian được chuỗi trong vài giây | 5 |
| Chỉ có 3 phút | Thử phiên 3 phút | — | Chỉ 5/10/20 (TH 400) | 5 |
| Bỏ 2 tuần quay lại | `binh@` (10 quá hạn); màn cứu lịch dựng bằng dữ liệu giả ở trình duyệt | — | Ngưỡng cứu lịch chưa đạt nên chưa thấy thật; logic dựa test | 6 |
| Miễn phí | Tới giới hạn thẻ, AI, luyện (390) | — | AI giải thích 2/ngày; dùng thử đòi thêm 2 ngày học | 6 |
| Trả phí | Xem màn Pro bằng `an@` (390, 1280, 1920) | — | Pro vẫn bị bật hộp mời Premium ở tổng kết tuần. **Chưa mua qua UI** | 6 |
| Chỉ dùng điện thoại | Quét 360, 390 | — | Bảng quản trị cắt cột; còn lại ổn | 7 |
| Mạng yếu | 3G chậm + CPU 4×; mất mạng | `/` FCP 13,3 s (9,3 s không font) | Tải lại khi mất mạng ra trang lỗi trình duyệt | 4 |
| Chỉ bàn phím | Đăng nhập, học, khóa tài khoản (1280) | 14 Tab tới ô email; 31 Tab tới nút học; 16 tới nút khóa | 9 nút carousel đứng trước email; focus rơi sau câu sai | 6 |
| Gian lận điểm | API + phiên học | 95 lượt/13 s; ghép từ 8–11 lần "kiểm tra" → 100 | Thành công 3 đường; thất bại 1 đường (nhập từ) | 3 |
| Quản trị viên | Mục 6 | — | Không hoàn tác ẩn, không chạy lại tác vụ | 6 |

Ghi chú đo: với tài khoản còn phiên dở, bấm "Học 5 phút" ở `/hom-nay` trả 422 (V2-26).

## 4. Hiệu quả ghi nhớ

### Chuỗi chấm (TH, chạy `SrsCalculator` đã biên dịch)

| Chuỗi | Khoảng kế tiếp | Nhận xét |
|---|---|---|
| Toàn Nhớ | 10 ph, 1, 6, 15, 38, 95, 238, 365 ngày | Đúng dạng SM-2 |
| Toàn Dễ | 4, 8, 28, 102, 365 ngày | Nhảy nhanh; tự khai ở EN→VI |
| Thẻ mới toàn Khó | 5 ph mãi | Không bao giờ tốt nghiệp |
| Nhớ, Nhớ, rồi Khó×8 | 2,3,4,5,6,7,8,10 ngày | EF 2,36→1,38 |
| Quên sau 15 ngày | 10 ph, 1, 6, 12, 24 ngày | Hồi phục chậm hơn, EF 1,96 |
| Quên lặp | 9 lần/64 ngày, EF 1,3 | Không treo, không gợi ý đổi cách học |
| Thẻ 15 ngày trễ 60 ngày, Nhớ | 38 ngày | Không thưởng độ trễ |

### Tải (mô phỏng 60 ngày, 10% quên, một chiều, 20 s/lượt)

| Từ mới/ngày | Lượt/ngày tuần 1 → tuần 9 | Phút tuần 9 |
|---|---|---|
| 5 | 15 → 33 | ~11 |
| 10 | 33 → 65 | ~21 (mục tiêu mặc định 10) |
| 20 | 67 → 134 | ~44 |

Bật cả hai chiều thì tải xấp xỉ gấp đôi (SR). `bat-dau/page.js:142` hứa mặc định 5 từ mới, nhưng đi đường thường không chỉnh thì lưu 10 (TH).

### So với chuẩn

| Điểm | VocabLearning | Nguồn |
|---|---|---|
| SM-2 | EF 2,5/1,3, công thức giữ nguyên; thêm bước phút, 4 mức | [SuperMemo](https://super-memory.com/english/ol/sm2.htm) |
| Anki | Hard 1,2, easy bonus 1,3 trùng; lapse tối thiểu 1 ngày | [Deck options](https://docs.ankiweb.net/deck-options.html) |
| Leech | Anki: 8 lần quên thì gắn nhãn và treo. Ở đây: không | [Leeches](https://docs.ankiweb.net/manual/leeches.md) |
| FSRS | Mô hình D/S/R, tối ưu theo dữ liệu | [Thuật toán](https://github.com/open-spaced-repetition/awesome-fsrs/wiki/The-Algorithm), [benchmark](https://github.com/open-spaced-repetition/srs-benchmark) |
| Duolingo | Half-life regression | [Blog](https://blog.duolingo.com/spaced-repetition-for-learning/), [Settles & Meeder](https://aclanthology.org/P16-1174/) (chỉ đọc tiêu đề) |
| Quizlet | Có chế độ lặp ngắt quãng | [Help](https://help.quizlet.com/hc/en-ca/articles/48324742264077-Studying-with-Spaced-Repetition) |

Benchmark FSRS không có dòng SM-2, nên **không** được nói "kém SM-2 gốc bao nhiêu %".

- **Hằng số chưa có căn cứ:** 9 phút, 12 giờ, 1/4 sau lỗi luyện, 30 ngày "đã biết", 70/20/10, `GIAY_MOI_LUOT=20`, trần 120 s/lượt. `docs/GIAI_THICH_HANG_SO_SRS.md` tự nhận điều này.
- **Nhớ chủ động:** VI→EN bắt gõ, máy chủ kiểm. EN→VI là lật thẻ tự khai.
- **Bằng chứng nhớ tốt hơn: không có.** Cần đo: tỷ lệ nhớ sau 7 và 30 ngày so nhóm đối chứng, tỷ lệ nhớ thực so khoảng ôn, số phút/từ giữ được, tỷ lệ bỏ. Kịch bản đã có ở `docs/kiem-thu/DO_HIEU_QUA_HOC_7_NGAY.md`, chưa chạy.

### Nội dung seed (đọc đủ 328 thẻ, 16 bộ)

| Mặt | Kết quả |
|---|---|
| Nghĩa, IPA (Mỹ), ví dụ, dịch | Tốt, không thấy lỗi nặng |
| Âm thanh, ảnh, ví dụ thêm | Không có |
| Độ khó | `hello` 3; `hungry`, `airport`, `pillow` 4; `fever` 5; nhiều từ ngoài danh sách tần suất |
| Trùng | `breakfast`, `forecast` |
| Nguồn | Từ điển FVDP GPL v2+; độ khó từ NGSL/TSL/NAWL CC BY-SA 4.0. Chưa hỏi ý kiến pháp lý cho việc bán |

## 5. Ma trận chức năng

| FR | Trạng thái | Ghi chú |
|---|---|---|
| 01 Tài khoản | Chạy | Google chưa kiểm |
| 02 Hồ sơ, kế hoạch | Một phần | Mặc định từ mới lệch câu hứa; không có 3 phút |
| 03 Bộ, thẻ | Chạy | |
| 04 Thư viện | Một phần | V2-04, dữ liệu bẩn |
| 05 CSV | Chạy (test) | Không bấm lại lần này |
| 06 SRS, phiên | Một phần | V2-01, V2-07, V2-08 |
| 07 Bài luyện | Một phần | V2-05 |
| 08 Từ khó, gợi ý | Chạy | Chưa xử lý leech |
| 09 AI | Chạy thật trên dev (3 lệnh) | Chất lượng chưa đánh giá có hệ thống |
| 10 Phát âm | Mô phỏng | Micro chưa kiểm |
| 11 Thống kê | Chạy nhưng tin không được | V2-01 |
| 12 Thưởng, nhắc | Một phần | Gian được; push thật chưa gửi |
| 13 Quản trị | Một phần | V2-03, V2-19 |
| 14 Dữ liệu cá nhân | Chạy | Xuất đã kiểm; xóa chỉ dựa test |
| 15 Gói, thanh toán | Mô phỏng/sandbox | Không thanh toán |

| Phần | Đề xuất |
|---|---|
| Học, bộ thẻ, thư viện, sổ tay, thống kê cơ bản | Giữ |
| Linh vật, hộp mời nâng cấp, bảng tin trang Hôm nay | Ẩn khi demo |
| Huy hiệu + thử thách + xếp hạng + điểm | Gộp thành một trang động lực |
| Ưu đãi, mã khuyến mãi, HSSV, doanh thu | Giữ mã, không bảo vệ sâu |
| Hội thoại AI, điểm âm vị khi chưa có khóa | Ẩn |
| Gợi ý, ôn riêng từ hồ sơ lỗi, sổ tay | Gộp |

**Thiếu so với đối thủ:** FSRS và xử lý leech tự động (Anki, nguồn trên); âm thanh người thật; học khi mở lại lúc mất mạng (V2-25); nhập `.apkg`. Hai mục cuối là SR, chưa tra nguồn đối thủ.

**Giá và lý do trả tiền:** Free / Pro 79k (599k/năm) / Premium 129k (999k/năm). Free không giới hạn số bộ, 300 thẻ, 2 lượt giải thích AI và 15 bài luyện/ngày. Lý do trả tiền yếu khi phát âm còn mô phỏng. **Quay lại:** chuỗi (nghỉ 1 ngày/tuần), huy hiệu, xếp hạng, thông báo; xếp hạng mất ý nghĩa vì V2-01.

## 6. Quản trị và vận hành

| Thao tác | Cách kiểm | Kết quả |
|---|---|---|
| Cấp/thu quyền, khóa/mở | UI + API | Đạt; phiên cũ chết ngay |
| Trả lời phiếu | UI | Đạt, người học nhận thông báo |
| Xử lý báo cáo | UI, lặp bằng API | Ẩn được; không hoàn tác (V2-03) |
| Duyệt công khai | UI, lặp bằng API | Đạt; V2-04; nhãn "Bản sao" sai cho bộ tự tạo (V2-18) |
| HSSV từ chối | API quản trị | Đạt; không thông báo (V2-12) |
| Sửa gói, hạn mức (đã hoàn nguyên) | API quản trị | 200 |
| Khuyến mãi (tạo rồi tắt) | API quản trị | 201/200 |
| Bộ mẫu (tạo, thẻ, công khai, về riêng tư) | API quản trị | 201/200 |
| Xuất CSV tài khoản, nhật ký, doanh thu | UI | 195 / 1038 / 13 dòng |

**Thiếu khi có sự cố:** hoàn tác kiểm duyệt; chạy lại tác vụ lỗi; cảnh báo; chi phí AI theo tiền; thao tác hàng loạt mới thấy ở ô chọn tài khoản, chưa thử.
**Triển khai, sao lưu, log:** `huong-dan/02`, `03` có lệnh sao lưu/khôi phục/kiểm và log JSON kèm `requestId`. Không lịch sao lưu tự động, Redis không sao lưu, không giám sát/cảnh báo (MÃ/tài liệu). Tôi **không** diễn tập triển khai hay khôi phục.

## 7. Kỹ thuật, riêng tư

| Phép thử (TH) | Kết quả |
|---|---|
| IDOR: bộ, thẻ, xuất, tiến độ, sao chép, thư viện, phiên, giao dịch, biên nhận | 404 |
| Tệp, AI, phát âm của người khác | Không trả 200 |
| Người dùng gọi admin; thiếu CSRF; gán thừa trường | 403; 403; bỏ qua |
| XSS; công thức CSV; HTML giả ảnh | Không chạy; được thoát; bị từ chối |
| Xuất dữ liệu cá nhân | Không thấy bí mật |
| Thu quyền, khóa | Phiên cũ 401/403 |
| Giới hạn tần suất | Có ở đăng nhập, đăng ký (`RateLimiter`); **không** có ở lượt ôn |
| Test | BE 708/0 lỗi · FE 206/206 · lint, build đạt · e2e mock chập chờn (`page.goto` quá 60 s) · e2e thật 1/1 |
| Hiệu năng bản build | `/dang-nhap` LCP 4–18,6 s; 3G chậm: `/` ~575 KB; tĩnh 3,2 MB, CSS 508 KB |
| CI | `.github/workflows` chạy mvn test, lint, test, build, e2e (MÃ). Chưa xem kết quả trên GitHub |

## 8. Danh sách lỗi

Công: S < nửa ngày, M 1–2 ngày, L > 2 ngày. Không có lỗi mức Chặn.

### Cao (đều tái hiện ≥ 2 lần)

**V2-01 · Phút học, chuỗi, điểm, xếp hạng gian được** · TH×2 · `anh-danh-gia/TH-gian-lan-*.png`
- Tái hiện: mở phiên, gửi 95 lượt "Dễ" liền tay, `thoiGianTraLoiMs=120000`; lần hai 15 lượt/1,6 s → 30 phút.
- Mong: thời gian do máy chủ giới hạn. Thực tế: 190 phút, đạt mục tiêu, 60 điểm, hạng 2 tuần, xong thử thách, "nhớ 100%".
- Nguyên nhân: `ReviewService.java:43,175` tin số của client; không giới hạn nhịp; phiên bộ thẻ bỏ giới hạn từ mới (`:131`).
- Ảnh hưởng: thống kê, xếp hạng, thử thách, lòng tin dữ liệu.
- Sửa: lấy `min(client, now − lượt trước trong phiên, 120 s)`; lượt dưới ~1 s không tính thưởng; giới hạn tần suất. Công S–M. **Cần quyết định** nếu đổi quy tắc TK.
- Rủi ro: lượt gửi bù từ hàng chờ offline có khoảng cách ngắn, phải dùng mốc client có chặn tổng theo thời lượng phiên.
- Test: 20 lượt trong 2 s → phút học ≤ thời gian thực; gửi bù offline vẫn đúng.

**V2-02 · Google Fonts chặn render** · TH (8 lượt tải bản build)
- Tái hiện: tải `/` 8 lần: 4 lần treo > 20 s, còn lại 7–15 s; chặn font còn 140–190 ms.
- Mong: chữ hiện ngay. Nguyên nhân: `frontend/src/app/layout.js:38-42`. Mức treo phụ thuộc mạng máy kiểm.
- Ảnh hưởng: mọi trang, e2e, demo, riêng tư (IP gửi Google).
- Sửa: tự lưu font bằng `next/font/local`. Công S. Rủi ro: lệch hình chữ, dấu tiếng Việt, IPA. Test: build không còn URL `fonts.googleapis`; đo FCP.

**V2-03 · Ẩn nội dung: một chiều và im lặng** · TH×2 (bộ 366, 368) · `TH-chu-bo-bi-an.png`
- Tái hiện: duyệt công khai → người khác báo cáo → admin "Ẩn".
- Mong: chủ bộ được báo kèm lý do; admin khôi phục được. Thực tế: người khác 404; chủ vẫn thấy "Công khai/Đã duyệt", không thông báo; `PATCH /admin/decks/{id}` 404; gửi lại 422 "Bộ đã được công khai".
- Nguyên nhân: `ContentModerationService.java:59-86` chỉ có chiều ẩn; `bo-the/[id]/page.js:78` không hiển thị trạng thái ẩn; hiện/ẩn lại chỉ có cho bộ mẫu.
- Sửa: thao tác khôi phục có lý do + nhật ký; thông báo chủ bộ; nhãn "Đã bị ẩn". Công M. Rủi ro: khôi phục nhầm nội dung vi phạm. Test: ẩn → thông báo → khôi phục → thư viện 200.

**V2-04 · Sửa sau duyệt công khai ngay** · TH×2 · `TH-sua-sau-duyet-hien-ngay.png` · **Cần quyết định**
- Tái hiện: duyệt bộ, `PATCH /cards/{id}` đổi nghĩa, người khác thấy nội dung mới.
- Mong: thay đổi vào hàng duyệt lại, hoặc ít nhất đánh dấu cho admin. Hiện là chủ ý: `PublishRequestPanel.js:95`.
- Ảnh hưởng: kiểm duyệt vô nghĩa với người cố ý. Sửa tối thiểu: cờ "đã đổi sau duyệt" trong sổ admin (S–M); đầy đủ: bản chụp khi duyệt (L). Rủi ro: hàng duyệt phình. Test: sửa sau duyệt xuất hiện ở sổ admin.

### Vừa

| Mã | Lỗi · bằng chứng · tái hiện | Mong / thực tế | Nguyên nhân | Ảnh hưởng | Sửa · công · rủi ro | Test thêm |
|---|---|---|---|---|---|---|
| V2-05 | Ghép từ lộ đáp án · TH×2: thử từng cặp qua `/check`, 8–11 lần → 1/1, 100 điểm | Lần kiểm đầu bị khóa như nhập từ / không khóa | `PracticeSubmissionService.java:131-141,166` | Điểm luyện, bản đồ làm chủ | Khóa cặp đã kiểm · S · đổi trải nghiệm ghép | Kiểm sai rồi kiểm đúng cùng ô trái vẫn tính sai |
| V2-06 | BE dev gọi AI thật, tài liệu nói chưa · TH (3 lệnh) | Dev mặc định giả hoặc báo rõ / chạy thật, tốn tiền | Cấu hình cục bộ (không đọc `.env`) | Chi phí, độ tin tài liệu | Đặt `AI_PROVIDER=fake` khi kiểm; in provider lúc khởi động · S · không | Log khởi động có provider |
| V2-07 | Thẻ mới toàn "Khó" kẹt 5 ph · TH mô phỏng | Sau vài lần được tiến / không bao giờ | `SrsCalculator` bước học | Người do dự | "Khó" ở bước cuối cho tốt nghiệp ngắn · S · **cần quyết định** | Chuỗi K×6 rời bước học |
| V2-08 | Leech không được xử lý · TH mô phỏng | Ngưỡng quên → gợi ý sửa thẻ/tạm ngưng / chỉ ghi sổ tay, tạm ngưng phải tự bấm | Không có logic trong `StudySessionService` | Người hay quên | Gợi ý ở ngưỡng 8 · M · **cần quyết định** | 8 lần quên sinh gợi ý |
| V2-09 | Từ mới mặc định vượt thời gian · TH | 10 phút đủ / tuần 9 ~21 phút; chữ hứa 5, lưu 10 | `bat-dau/page.js:142` và mặc định thiết lập | Quá tải, bỏ học | Mặc định 5, cảnh báo tải · S · test cũ | Onboarding không chỉnh lưu 5 |
| V2-10 | VI→EN gửi sẵn đáp án trong hàng đợi · TH (đọc payload) | Chỉ trả sau khi nộp / trường `tu` có sẵn | DTO hàng đợi | Gian lận, lòng tin | Ẩn `tu`, kiểm ở máy chủ · M · chấm offline cần đáp án | Payload VI_EN không có `tu` |
| V2-11 | Thư khóa bảo "trả lời thư này" từ `no-reply`, không `Reply-To` · TH×2 | Có kênh khiếu nại / không | `AdminUserService.java:181-186` | Người bị khóa | Nêu địa chỉ hỗ trợ hoặc đặt `Reply-To` · S | Thư có địa chỉ liên hệ |
| V2-12 | Quyết định HSSV không báo · TH×1 | Thông báo hoặc thư / không có, chỉ thấy khi mở trang gói | `StudentOfferService.java:140-170` | Người xin ưu đãi | Gửi thông báo · S | Từ chối sinh thông báo |
| V2-13 | Carousel đăng nhập: nút 20×8, 9 điểm dừng Tab trước email · TH | Đạt 2.5.8 / axe serious | `AuthDemoCard.js:45` | Bàn phím, cảm ứng | Vùng bấm 24 px, đưa sau form trong thứ tự Tab · S | axe `wcag22aa` |
| V2-14 | Dữ liệu demo bẩn · TH | Demo sạch / tên thử trên xếp hạng, chủ đề trùng, nghĩa lặp | Dữ liệu | Buổi bảo vệ | DB demo mới từ migration + seed · S · không xóa DB cũ | Kịch bản dựng demo |
| V2-15 | `huong-dan/04` lỗi thời · MÃ+TH | Khớp code / sai nhiều mục | Tài liệu | Giảng viên đối chiếu | Cập nhật · S | — |

### Thấp

| Mã | Lỗi (bằng chứng) | Mong → sửa (công) · rủi ro · test |
|---|---|---|
| V2-16 | VI→EN gõ sai, focus rơi `body`; phím 1–4 vẫn chạy (TH) | Focus vào kết quả hoặc nút chấm; `hoc-phien/page.js:433-437` (S) · test bàn phím |
| V2-17 | "Cũng đúng nghĩa" nhận `zzzz` là "Khó", vẫn tính lượt (TH) | Không thưởng điểm lượt tự nhận; `ReviewService.java:298` (S, cần quyết định) |
| V2-18 | Hộp duyệt ghi bộ tự tạo là "Bản sao… sao chép từ chính nó" (TH) | Tách nhãn theo loại (S) |
| V2-19 | Tác vụ lỗi chỉ đọc, 8 lỗi không chạy lại (TH) | Nút chạy lại cho loại an toàn (M) · rủi ro gọi trùng AI |
| V2-20 | 404 không nhận diện, không header; xác thực lỗi in UUID (TH) | `app/not-found.js`; giấu mã sau "Chi tiết" (S) |
| V2-21 | Tổng kết tuần tự bật hộp mời Premium cho Pro (TH) | Chỉ mở khi bấm (S, cần quyết định) |
| V2-22 | Bảng xếp hạng trả `goiMa` (TH+MÃ `LeaderboardEntryResponse.java:8`) | Bỏ nếu không cần (S) · FE đang hiện gói |
| V2-23 | E2E mock chập chờn (TH) | Sửa V2-02, chặn font trong test (S) |
| V2-24 | Không có phiên 3 phút (TH; `StudySessionService.java:62,88`) | Thêm 3 (S, **cần quyết định**) |
| V2-25 | Mất mạng tải lại là trang lỗi trình duyệt (TH) | Service worker cho vỏ phiên (L) · rủi ro cache cũ |
| V2-26 | `/hom-nay` còn phiên dở: "1 thẻ cần ôn", bấm "Học 5 phút" → 422 "chưa có thẻ nào" kèm UUID (TH×2 · `TH-hom-nay-phien-dang-do-390.png`); nguyên nhân chưa xác định | Số và nút khớp nhau; ẩn UUID (S–M) · test cùng trạng thái |
| V2-27 | Độ khó, trùng từ trong seed (đọc) | Sửa file difficulty, không đổi headword (S) |
| V2-28 | Chính sách là bản nháp, không nêu Google Fonts (TH) | Chốt nội dung, nêu bên thứ ba (S) |

## 9. Hội đồng

| Giảng viên | Điểm | Lý do |
|---|---|---|
| Dễ | 7,5 | Khối lượng lớn, chạy được, test nhiều |
| Thường | 6,5 | Làm chắc phần ghi dữ liệu; ôm rộng, nhiều phần mô phỏng |
| Khắt khe | 5,0 | Không bằng chứng nhớ hơn; số liệu gian được; kiểm duyệt hở |

| # | Câu hỏi | Trả lời trung thực nên nói |
|---|---|---|
| 1 | Bằng chứng nhớ tốt hơn? | Chưa có. Có kịch bản đo, chưa chạy |
| 2 | Sao không FSRS? | SM-2 giải thích được, chưa đủ dữ liệu tối ưu; đánh đổi là kém cá nhân hóa |
| 3 | Hằng số 9 phút, 12 giờ, 1/4 từ đâu? | Lựa chọn thiết kế, chưa kiểm chứng |
| 4 | Có gian được điểm không? | Có: thời gian client, ghép từ, tự khai EN→VI |
| 5 | Từ quên mãi thì sao? | Vào sổ tay; chưa tự treo hay đổi cách học |
| 6 | 10 phút/ngày chịu được bao nhiêu từ mới? | Khoảng 5; 10 từ thành ~21 phút ở tuần 9 (mô phỏng) |
| 7 | AI thật hay giả? | DeepSeek đã chạy trên máy dev; chưa đánh giá chất lượng có hệ thống |
| 8 | Phát âm, giọng đọc, thanh toán? | Mô phỏng hoặc sandbox |
| 9 | Duyệt xong tác giả đổi nội dung? | Công khai ngay; là lỗ hổng đã biết |
| 10 | Ẩn nhầm thì khôi phục sao? | Hiện không có trên giao diện hay API |
| 11 | 708 test sao còn lỗi? | Test theo quy tắc đơn lẻ, thiếu ca lạm dụng và vòng đời kiểm duyệt |
| 12 | Chịu tải bao nhiêu? | Biên bản 16/11: 50 người, 4 API đọc, p95 < 110 ms; chưa đo ghi |
| 13 | Mất dữ liệu thì sao? | Có script sao lưu, chạy tay; biên bản cũ, chưa diễn tập lại |
| 14 | Từ điển có được dùng thương mại? | FVDP GPL, có ghi nguồn; chưa tư vấn pháp lý |
| 15 | Phần nào em tự hiểu, phần nào AI viết? | Nói đúng phần đã đọc và tự giải thích được; chuẩn bị đi qua `SrsCalculator`, `ReviewService` |

## 10. Lộ trình sửa

Điểm tăng là ước lượng, không cộng dồn tuyệt đối.

| Đợt | Việc | Công | +điểm | Xong khi |
|---|---|---|---|---|
| **1 · trước bảo vệ (1 ngày)** | V2-02 tự lưu font | S | 0,15 | Không còn request Google; FCP `/` < 1 s trên bản build |
| | V2-01 chặn thời gian và thưởng theo máy chủ | S–M | 0,20 | 20 lượt/2 s không tạo quá thời gian thực |
| | V2-05 khóa kiểm ghép từ | S | 0,05 | Dò cặp không ra 100 |
| | V2-03 phần báo chủ bộ + nhãn "Đã bị ẩn" + khôi phục | M | 0,15 | Ẩn → thông báo → khôi phục được |
| | V2-14 DB demo sạch; V2-15 tài liệu; V2-06 đặt provider khi demo | S | 0,15 | Xếp hạng, thư viện không còn tên thử |
| **2 · một tuần** | V2-04, V2-07, V2-08, V2-09 (sau khi bạn quyết) | M | 0,25 | Test chuỗi và tải đạt |
| | V2-10…V2-13, V2-16…V2-23, V2-26…V2-28 | M | 0,20 | axe sạch `wcag22aa`; e2e 3 lượt xanh |
| | Âm thanh thật cho bộ demo; một biên bản Azure/VNPay sandbox (cần khóa) | M | 0,15 | Có biên bản |
| | Diễn tập khôi phục và tải có ghi lượt ôn | S | 0,10 | Biên bản mới |
| **3 · sau khóa luận** | Đo người học 7–30 ngày | L | 0,40 | Số trước/sau hai nhóm |
| | So FSRS trên `lich_su_on`; V2-25 offline; bản chụp duyệt; sao lưu có lịch và cảnh báo | L | 0,30 | Có số so sánh |

## 11. Chưa kiểm

| Hạng mục | Lý do |
|---|---|
| Khảo sát người thật, hiệu quả ghi nhớ | Cần người, nhiều ngày |
| Trình đọc màn hình thật | Chỉ xem cây trợ năng khi học |
| Lighthouse | Chưa cài, không tải thêm |
| N+1, truy vấn chậm, 10.000 thẻ, tải mới | Không truy cập DB trực tiếp (lệnh bị từ chối), không đo |
| Nửa đêm, múi giờ, xóa tài khoản | Chỉ dựa test tự động |
| Phiên 5/10/20 phút hết giờ, mô phỏng nhiều ngày trên UI | Mô phỏng ở mức bộ tính |
| Màn cứu lịch với dữ liệu thật | Dữ liệu chưa đạt ngưỡng; ảnh `GIALAP-` là giả lập ở trình duyệt |
| Mua gói, hủy, hoàn tiền; Google; push; micro; ghi âm; DeepSeek chủ ý; Azure | Cần khóa, tốn tiền hoặc bị cấm |
| Học offline trên UI | Chỉ e2e mock |
| Mắt người cho mọi ảnh | Đo máy toàn bộ; xem mắt một phần (khách 390/1920, người học 390/1920/1280 tối, admin 390/1920). 360, 768, 1024 chỉ đo máy |
| 16 vai ở cả 390 và 1280 | Chỉ khách và nút học đo ở cả hai; số bấm của vài vai không đo |
| Triển khai production, khôi phục, CI trên GitHub | Không chạy |

## 12. Dữ liệu tôi để lại trong DB dev

- 3 tài khoản `danhgia-v2-*@vocab.local`; khoảng 40 bộ "Bộ thử hạn mức…" và các bộ "V2 …" (366, 367, 368; 366 và 368 đang bị ẩn).
- Lượt ôn gian lận làm một tài khoản thử đứng cao trên **bảng xếp hạng tuần**.
- Phiếu #22 đã trả lời, báo cáo, yêu cầu công khai, 1 bộ mẫu "V2 bộ mẫu thử" (riêng tư), mã `V2DG…` (đã tắt), 1 yêu cầu HSSV (đã từ chối) kèm ảnh 1×1.
- Gói Pro và một hạn mức đã sửa rồi hoàn nguyên (version tăng, có nhật ký). Một lần cấp rồi thu quyền, khóa rồi mở.
- 3 lệnh AI thật. Không xóa gì.

## 13. Sau sửa đợt 1 (03/12/2026)

Điểm ở trên là trước khi sửa, chưa chấm lại. Ảnh: `docs/kiem-thu/anh-danh-gia/SAU-*`.

| Lỗi | Trạng thái | Kiểm |
|---|---|---|
| V2-01 | Sửa: chặn theo thời gian thực của phiên; dưới 1 giây không tính | TH: 12 lượt/0,7 s → +765 ms, 0 lượt tính. Còn: phiên mở sẵn lâu vẫn khai được bằng thời gian đã trôi; thống kê tỷ lệ nhớ vẫn gồm lượt nhanh; người chấm thật dưới 1 giây cũng không được tính |
| V2-02 | Sửa: `next/font` tự lưu font | TH: 0 request Google Fonts. Chưa đo lại FCP. Build vẫn cần mạng để tải font |
| V2-03 | Sửa cho bộ và thẻ | TH + test. Đầu ra AI chưa khôi phục được |
| V2-05 | Sửa | TH: dò còn 1/5 + test |
| V2-06 | Có log `External providers` | TH: máy dev vẫn `ai=deepseek, payment=vnpay`; muốn giả phải đổi biến môi trường |
| V2-14 | Mới có hướng dẫn DB sạch (`DON_DU_LIEU_DEMO.md` mục 4) | Chưa dựng thử |
| V2-15 | Cập nhật `huong-dan/04` | |
| V2-23 | Hết chập chờn trong 3 lượt e2e mock | TH |

Đợt sửa để thêm trong DB dev: migration V68, 1 tài khoản `e2e-*` (cùng các lượt chạy e2e lỗi trước đó nếu đã tạo được), vài bộ "V2 sau sửa…", báo cáo và thông báo đi kèm.

## 14. Sau sửa đợt 2 (03/12/2026)

Điểm ở mục 2 **chưa chấm lại**. Chi tiết kiểm chứng: roadmap BE bước B5.6.

| Mã | Trạng thái |
|---|---|
| V2-04 | Giảm nhẹ: gắn cờ cho quản trị viên; nội dung vẫn công khai ngay |
| V2-07, 09, 11, 12, 16, 17, 18, 20, 21, 24, 26, 28 | Đã sửa |
| V2-08 | Gợi ý ở ngưỡng 8, không tự tạm ngưng |
| V2-13 | Đã sửa vùng bấm và thứ tự Tab; chưa chạy lại axe |
| V2-19 | Chỉ chạy lại tác vụ xóa tài khoản; 8 tác vụ AI lỗi trong DB dev vẫn chỉ đọc |
| V2-27 | Sửa độ khó `hello`, `hungry`, `airport`, `pillow`, `fever`; chưa xử lý từ trùng |
| V2-10 | Quyết định 03/12/2026: giữ như hiện tại để chấm được khi mất mạng; là hạn chế đã biết |
| V2-22, V2-25 | Không làm |
