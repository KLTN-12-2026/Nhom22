# Rà soát hồ sơ khóa luận Nhóm 22

**Đề tài** — Xây dựng hệ thống học từ vựng tiếng Anh ứng dụng thuật toán lặp lại ngắt quãng (SRS) tích hợp AI  
**Giảng viên hướng dẫn** — ThS. Lương Thị Thu Phương  
**Scrum Master** — Huỳnh Gia Pho  
**Ngày đối chiếu** — 05/12/2026, giờ Việt Nam

## 1. Phạm vi đã kiểm

- **Hồ sơ chính.** Thư mục Drive “Bản chỉnh sửa”, sáu thư mục con, 16 tệp nội dung tải được (11 Word, 5 Excel) và 7 mục tên bắt đầu bằng ký hiệu khóa Office. Trình kết nối Drive báo chưa đăng nhập. Đã đọc và tải qua liên kết chia sẻ. SHA-256 của tệp đọc ở cuối báo cáo. [Thư mục hồ sơ](https://drive.google.com/drive/folders/1jtBfpUd2uNqjC692qX-llOAo0ibGz9uF)
- **Hồ sơ bổ sung.** Dùng bản tại `SUA_TAI_LIEU/12_Ban_final` để đọc `4.Product-Backlog.docx` và ba phụ lục MySQL v72, vì bốn tệp vắng trên Drive. Test Case Sprint 1 trên Drive là `.xlsm`, bản cục bộ là `.xlsx`. Một số Word và Sprint Backlog cùng tên có SHA khác. Nhận xét dùng bản Drive trừ nơi chỉ đích danh bản cục bộ. Bản cục bộ khác SHA được nhận diện ở §6.
- **Mẫu.** 20 tệp Nhóm 5 tại `C:/doantotnghiep/TL_KLTN_FINAL_NHOM 5/TL_KLTN_FINAL_NHOM 5/`, gồm 15 Word và 5 Excel. Mẫu dùng để so khung, bố cục, thứ tự các phần và kết cấu biểu mẫu. Hồ sơ lịch sử trong `docs/` của kho mã chỉ dùng để đối chiếu phụ.
- **Mã nguồn.** Snapshot xuất bằng `git archive` tại `47f1c92cb8b68cd0908dd3ab81fac98c01720388`, 04/12/2026 10:18:56 +07, cập nhật README và ảnh. `git ls-remote origin refs/heads/main` trả `1f3dff1600cb09cb0325b00019adc5ed150a925d`, 04/12 10:19:09 +07, merge PR #69. `git merge-base --is-ancestor` trả 0. Phạm vi `47f1c92..1f3dff1` có 15 commit chỉ xuất hiện trên lịch sử của `main`, đều là merge, gồm cả các merge có ngày trước 47f1c92. `git diff --exit-code` giữa hai mốc trả 0, cây tệp trùng nhau. Kiểm thử dùng snapshot sạch. Mọi dẫn chiếu mã dùng SHA `47f1c92` trừ nơi ghi SHA khác. Đường dẫn Java rút gọn từ `backend/k28/src/main/java/com/do_an_tot_nghiep/k28/`. [Commit hồ sơ](https://github.com/KLTN-12-2026/Nhom22/commit/47f1c92cb8b68cd0908dd3ab81fac98c01720388) · [Đầu main đã kiểm](https://github.com/KLTN-12-2026/Nhom22/commit/1f3dff1600cb09cb0325b00019adc5ed150a925d)
- **Danh tính.** Các bìa có MSSV và trang Thông tin dự án thống nhất 5 cặp. Lê Hữu Thảo — 28212241493, Phạm Ngọc Thái — 28211106637, Huỳnh Gia Pho — 28211152416, Trần Văn Màu — 28212306184, Nguyễn Đình Nhật Quân — 28211100097. Tên đề tài, Nhóm 22 và tên GVHD thống nhất trong các trang đã kiểm. Mở đầu chỉ in họ tên. **Cần xác minh** bản bìa đã duyệt có chữ ký, mã phiên bản hoặc xác nhận riêng.
- **Word và Excel.** Word 16 mở chỉ đọc, phân trang và xuất PDF tạm. Đối chiếu OOXML, TOC/SEQ/PAGE, font, màu chữ trên PDF, trang bắt đầu của mục cấp 1 và ảnh minh chứng chọn lọc. “Tr.” bên dưới là thứ tự trang PDF tính từ bìa. Màu trong ảnh raster, chữ nhỏ trong ảnh và chất lượng bản in cần kiểm trực quan trên bản in. Excel đọc ô có nội dung, so ID và hai vòng, đếm độc lập và chạy `CalculateFullRebuild` trên Excel 16 chỉ đọc, tắt macro và cập nhật liên kết ngoài. Chưa kiểm toàn bộ trang in của mỗi Excel. Đích link commit và đường dẫn tệp được xác minh trong phạm vi nêu dưới đây.
- **Phần chưa xem.** Không thấy `CHAY_CODE_VA_UX.md`, log gốc Maven/Playwright và trace của lượt nhóm báo cáo, bản có phê duyệt, slide dự kiến hay chứng từ chi phí thực trả. Ba tài liệu đầu Mở đầu đã gộp trong `0.Mở đầu.docx`. Bản Nhóm 22 riêng của tệp bìa, Lời cảm ơn và Lời cam đoan vắng trên Drive. Bốn tệp chỉ có ở bản cục bộ chưa xác nhận được đã nộp. Danh mục từng tệp ở §4.

### 1.1. Kiểm tra độc lập trong lượt này

| Kiểm tra | Lệnh và môi trường | Kết quả |
|---|---|---|
| Frontend unit và build | `npm ci --no-audit --no-fund`, `npm test`, `npm run build` ở `frontend` của snapshot, Windows, Node 22.23.5, Next.js 16.4.6 | 204 đạt, 0 lỗi, 0 bỏ qua. Build production đạt sau khi cài dependencies trong snapshot. |
| Backend chọn lọc | `.\mvnw.cmd -B "-Dtest=FR06SrsCalculatorTest,FR06StudySessionTest,FR06ReviewTest,FR05ExcelTest,FR05ExcelSnapshotTest,FR07SubmissionTest,FR11StatisticsTest,FR09AiTaskTest,FR10PronunciationTest,FR15BillingTest,FR15EntitlementTest,FR13AdminTest" test`, JDK 21.0.12, Docker 29.9.3, profile `test`, Testcontainers MySQL 8.4, Redis, RustFS, Mailpit | Lượt đầu MySQL báo deadlock khóa Flyway 1213, 145 test được báo với 94 lỗi context, 0 assertion fail. Lượt lặp trên container sạch đạt 145/145, Flyway lên V72, dịch vụ ngoài dùng cấu hình kiểm thử. |
| Lược đồ độc lập | `mysql -BN --default-character-set=utf8mb4` trong container `mysql:8.4` tạm. Nạp 72 tập lệnh versioned vào một DB và DDL cục bộ vào DB còn lại, truy `information_schema` | Trùng 67 bảng nghiệp vụ, 686 định nghĩa cột được so, 105 ánh xạ khóa ngoại và quy tắc cập nhật/xóa, 341 dòng chỉ mục, 147 điều kiện CHECK. DDL có thêm `flyway_schema_history` với 10 cột và 2 dòng chỉ mục. Hai CSV khớp phạm vi đã xuất. Bảng Word có đủ 686 dòng cột và 105 dòng khóa ngoại khớp kết quả SQL sau khi chuẩn hóa ký tự ngắt dòng vô hình. |
| Excel | Excel 16 `CalculateFullRebuild` và đếm độc lập theo ID, vòng, Sprint, trạng thái | 679 ca lịch sử, 21 ca rà soát khớp ba Test Case và nguồn Test Report. `Total!F11:F12` là 639 và 632. |
| Trình duyệt | `npm run test:e2e -- --list` tại snapshot sạch | Liệt kê 11 lượt trên desktop và Pixel 7. |
| Chạy trình duyệt và UX | `npm run test:e2e -- --workers=1 --timeout=35000` với `E2E_REAL=1` và `APP_FRONTEND_URL=http://localhost:3100`, Chrome desktop và Pixel 7, Next production, Docker Compose profile `dev`, MySQL/Redis/RustFS/Mailpit, provider ngoài `fake`. Chạy riêng `playwright test --project=desktop --grep statistics --workers=1 --timeout=35000`, lặp với `--grep payment` và `--grep admin` với cùng môi trường. | Lượt mặc định 6 đạt, 5 bỏ qua theo cờ cấu hình. Lượt có `E2E_REAL=1` và origin lệch nhận HTTP 403 khi đăng nhập/đăng ký. Sau khi đặt origin đúng, lượt đầy đủ 7 đạt (đăng ký/Mailpit/SRS, học thử và offline), 1 thất bại (luyện tập trên fixture mặc định, HTTP 422), 3 không chạy do nhóm serial. Chạy riêng đạt thanh toán fake và khóa/mở khóa quản trị. Ca thống kê thất bại tại điều kiện hiển thị “Tổng quan” khi dữ liệu rỗng. Tổng hợp qua các lượt đã chạy, 9 đạt và 2 thất bại của runner ở snapshot. |

**Kiểm UI bổ sung trên snapshot.** `node audit-same-origin.mjs` và `node audit-practice-stats.mjs` là kịch bản tạm dùng Chrome/Playwright với API `dev`, tài khoản demo và bộ riêng trên database thử. UI17 trả HTTP 200 khi xem trước một dòng hợp lệ và một dòng thiếu nghĩa, commit đúng một dòng, bộ hiện `lantern` và tải được `.xlsx` có cột `tu`, `nghiaVi`. Tệp `.csv` hiện cảnh báo. Người học mở `/quan-tri` nhận màn “Không có quyền truy cập”. Các route `/`, `/thu-vien`, `/hoc-thu`, `/dang-nhap` trả 200 và chiều rộng tài liệu bằng viewport ở 360/390 px tại thời điểm đo. Bộ thẻ rỗng trả HTTP 422 `BUSINESS_RULE` và hiện cảnh báo. Với 6 thẻ tạo mới, phiên Chọn nghĩa có 5 câu, nộp được và lịch sử tăng một. Khi đã có hoạt động, bộ lọc thống kê trả 30 ngày và bảng hiện 30 dòng. Phạm vi thiết bị thật và màn nhỏ có đăng nhập còn giới hạn.

Các số 704/704, 41/41 và 12/12 của hồ sơ thuộc lượt nhóm ghi lại. Google OAuth, VNPay Sandbox, Azure Speech/TTS và DeepSeek thật cần cấu hình của môi trường thử. Kết quả dùng `fake` và kịch bản Playwright chặn API chỉ xác nhận phạm vi của lượt tương ứng.

## 2. Lỗi cần sửa trước

| ID | Mức | Tệp chính | Lý do |
|---|---|---|---|
| HS-01 | Nghiêm trọng | Drive, Configuration Management, Database | Thiếu Product Backlog và ba phụ lục V72 trong gói chia sẻ. |
| KT-01 | Nghiêm trọng | Plan, Tóm tắt, Test Plan, Test Report, ba Test Case | Kết quả thiếu hiện vật gốc. Mốc hồ sơ có 11 lượt Playwright và vắng ca Excel được ghi đạt. |
| KT-02 | Lớn | Test Case Sprint 2, Test Report, Plan, Tóm tắt | Ca thống kê và luyện tập có phạm vi xác nhận khác kịch bản ở mốc hồ sơ. |
| KT-03 | Lớn | Test Case Sprint 1–3, Test Report, Tóm tắt | Kết quả lịch sử thiếu người/ngày, còn Failed/Blocked và chưa truy được phiếu lỗi. |
| CN-02 | Lớn | User Story, Product Backlog, UI, Test Case Sprint 3 | Công khai cần mô tả quyền duyệt theo nguồn bộ. |
| CN-03 | Lớn | UI, Test Plan, Test Case Sprint 1 | Ca Excel thiếu biên 1 MiB, sheet đầu, bản xem trước hết hạn và đối chiếu quyền. |
| QL-01 | Lớn | Proposal, Plan, Test Plan, Sprint Backlog, Meeting Report, Reflection, Tóm tắt | Ba Sprint nộp và S1–S11 chồng lấn, cần định danh mỗi loại mốc. |
| QL-02 | Lớn | Sprint Backlog, Plan, Tóm tắt, Reflection | Tổng giờ cộng đúng cột G, căn cứ ghi giờ và ý nghĩa cột ngày còn thiếu. |
| HS-02 | Lớn | Các trang phê duyệt Word | Thông tin nhất quán, bản phê duyệt chưa thấy chứng cứ. |
| UI-01 | Lớn | UI, Tóm tắt | Ảnh bản chạy thiếu luồng trọng yếu và một số ảnh đang tải hoặc trống. |
| YC-01 | Lớn | Product Backlog, User Story, Test Plan, Tóm tắt | Truy vết PB/FR/UI/TC còn hở ở từ điển, khách học thử và chức năng sau Sprint. |

## 3. Phát hiện chi tiết

### HS-01 — Thành phần hồ sơ Drive thiếu so với danh mục · Nghiêm trọng

- **Vị trí.** `12.ProjectConfigurationManagement.docx` tr. 8 §2.1 Bảng 1 dòng 4 “4.Product-Backlog.docx”. `6.ProjectDatabase.docx` tr. 51 §2.5 “MySQL_v72_DDL.sql, Tu_dien_MySQL_v72.csv và Khoa_ngoai_MySQL_v72.csv”. Tóm tắt tr. 17 §4.2 dẫn lược đồ V72.
- **Đối chiếu và tác động.** Drive thư mục 02 có Proposal, Plan, User Story và một tệp khóa. Thư mục 03 có 5, 6 và một tệp khóa. Bốn tệp được nêu tồn tại cục bộ và đã đọc. Người phản biện nhận link Drive thiếu bảng PB và căn cứ tái lập dữ liệu.
- **Thay thế và kiểm lại.** Bổ sung link, tên và SHA của bốn tệp đã chốt vào danh mục và gói nộp. Mở từng link bằng phiên chỉ có quyền xem và xác minh SHA. Slide bảo vệ ở Configuration Management tr. 10 §2.5 giữ trạng thái dự kiến cho đến khi có tệp.

### HS-02 — Chưa xác minh bìa đã duyệt và phê duyệt · Lớn · Cần xác minh

- **Vị trí.** Mở đầu tr. 1–2, khối danh sách. Word số 1–7, 11–13 tr. 2–4 “THÔNG TIN DỰ ÁN”, “THÔNG TIN TÀI LIỆU”, “PHÊ DUYỆT TÀI LIỆU”, gồm số 4 bản cục bộ. Các ô chữ ký trống, ngày để chờ. Meeting Report có ngày ghi tại mục phê duyệt và khối chữ ký cuối biên bản.
- **Đối chiếu và tác động.** Các thông tin nhất quán như §1. Mẫu Proposal tr. 2–4 cho vị trí khối thông tin và phiếu ký. Bản chia sẻ cho phép xác nhận thông tin nhận dạng, còn tình trạng phê duyệt cần chứng cứ riêng.
- **Thay thế và kiểm lại.** Ghi “Bản rà soát 05/12/2026, chờ đối chiếu bản phê duyệt” trong danh mục. Đối chiếu 5 cặp tên/MSSV, thứ tự bìa, vai trò và học vị với bản đã duyệt. Điền xác nhận theo quy định của khoa khi có căn cứ.

### HS-03 — Khung bìa và hệ số trang theo quy ước khác nhau · Nhỏ

- **Vị trí.** Tóm tắt tr. 1 “TÓM TẮT BÁO CÁO” dùng khung hoa văn và danh sách như Proposal. Tr. 2–5 hiện Trang 1–4, Lời cảm ơn tr. 6 hiện Trang 5. Word số 1–7, 11–13 đánh số từ trang thông tin tài liệu (tr. 3), số 4 theo bản cục bộ.
- **Đối chiếu và tác động.** Mẫu Tóm tắt Nhóm 5 tr. 1 dùng khung đường thẳng, có dòng cơ quan chủ quản. Mẫu tr. 2–3 không hiện số, Lời cảm ơn tr. 4 hiện Trang 1. Mẫu Proposal tr. 2–6 không hiện số, Giới thiệu bắt đầu số 1. Mở đầu Nhóm 22 vẫn giữ đúng kiểu khung ở mẫu Mở đầu tr. 1–2. Các hệ trang khác nhau gây khó ghép và đối chiếu.
- **Thay thế và kiểm lại.** Chốt bìa Tóm tắt và điểm bắt đầu đánh số với mẫu khoa xác nhận. Chỉnh section/page number, cập nhật toàn bộ mục lục và danh mục rồi mở đích đầu, giữa, cuối trong PDF. Giữ tên đề tài và dữ liệu Nhóm 22.

### HS-04 — Font trang phê duyệt và chân trang thiếu đồng nhất · Nhỏ

- **Vị trí.** Word số 1–7, 11–13 tr. 4, vùng dấu chờ trong cột “Ngày”, có Calibri khoảng 11 pt xen Times New Roman. User Story từ tr. 3 còn một số số trang dùng Calibri. Số 4 là bản cục bộ.
- **Đối chiếu và tác động.** PDF xuất bằng Word nhận diện font trực tiếp. Các TOC/SEQ chính tồn tại. Nội dung mục lục/danh mục kiểm được chủ yếu Times New Roman 13 pt, chữ đen. Các số trang in trích được trong danh mục khớp chú thích tương ứng. Font ở chỗ chờ và số trang lệch style khi ghép.
- **Thay thế và kiểm lại.** Gán style cho ô ngày và trường PAGE, cập nhật trường rồi kiểm trang 3–6. In thử các bảng kéo dài như Database tr. 46–51 để so tiêu đề lặp, đường kẻ và đoạn cắt.

### HS-05 — Chú thích ảnh UI17 dùng tên nghiệp vụ mới cho ảnh CSV · Nhỏ

- **Vị trí.** UI tr. 30 §2.17, Hình 19 “Nhập hoặc xuất Excel trong hồ sơ gốc” và mục tương ứng ở Danh mục hình. Trong ảnh ghi “Nhập thẻ từ tệp CSV”.
- **Đối chiếu và tác động.** Bảng 20 giải thích đã chuyển sang `.xlsx`. Ảnh lịch sử và chức năng hiện tại bị trộn ngay ở tên hình, dù mã đổi ở `09d06ca`. `yeu_cau_nhap_csv` là tên vật lý trong `V7__csv_import_idempotency.sql:1`.
- **Thay thế và kiểm lại.** Đổi Hình 19 thành “UI17 – Nhập CSV trong thiết kế lịch sử”, thêm ảnh Excel ở §3.2. Cập nhật danh mục rồi kiểm hình và bản xuất.

### HS-06 — Sai định danh đuôi tệp Sprint 1 và dư tệp khóa · Nhỏ

- **Vị trí.** Configuration Management tr. 9 §2.2 Bảng 2 dòng 11 ghi `8.1.ProjectTestCaseSprint1.xlsx`. Drive phát hành `8.1.ProjectTestCaseSprint1.xlsm`. Bảy mục `~$` liệt kê ở §4.
- **Đối chiếu và tác động.** Mẫu và bản cục bộ dùng `.xlsx`. Package Drive mở được khi tắt macro, không có part `vbaProject`. Bảy mục phụ tải về 162–165 byte, chữ ký không phải OOXML ZIP. Người đọc có thể chọn sai bản.
- **Thay thế và kiểm lại.** Ghi đúng định danh bản Drive hoặc phát hành `.xlsx` sau khi so công thức, hình và dữ liệu trên bản sao. Đóng trình soạn thảo trước khi đóng gói và mở thử danh mục ở chế độ chỉ đọc.

### KT-01 — Kết quả chạy 05/12 chưa đủ truy nguyên · Nghiêm trọng · Cần xác minh

- **Vị trí.** Plan tr. 15 §8.3 ghi “704/704” và “204/204”, tr. 18 §11 dẫn `CHAY_CODE_VA_UX.md`. Tóm tắt tr. 21 §5.2 ghi “12/12 Playwright” và “41/41”. Test Report `TestReportSprint1!B29`, `TestReportSprint2!A30`, `TestReportSprint3!A30` lặp cùng số. Test Plan tr. 12 §3.2 ghi Playwright có Excel. Test Case Sprint 1 `Ca kiểm tra bản hiện tại!A10:M10` ghi `S1-EXL-01` Passed/Playwright, Test Report `Nguồn kết quả!C269:J269` tổng hợp từ đó. Test Case Sprint 3 `Ca kiểm tra bản hiện tại!F10:I10` viện dẫn chính báo cáo thiếu cho `S3-SPK-01`.
- **Đối chiếu.** `frontend/playwright.config.mjs:5–14`, bốn tệp `frontend/e2e` và `--list` tại `47f1c92` cho 11 lượt, không có Excel. Working tree ngoài snapshot có sửa chưa commit ở `frontend/e2e/core-flows.spec.mjs`, gồm thêm ca Excel và đổi bước luyện tập, thống kê. Sự có mặt của thay đổi này chỉ giúp nhận diện khả năng runner khác SHA. Bộ backend có ca Excel và phát âm, lượt kiểm độc lập ở §1.1 chứng minh phạm vi riêng. Hai lần chạy độc lập và số nhóm ghi cần giữ danh tính riêng.
- **Tác động.** Trạng thái Passed của ca Excel và số tổng trình duyệt chưa thể quy cho mốc Git nộp. Ca phát âm mô phỏng cũng thiếu log gốc có mã ca và môi trường. Đây là thiếu chứng cứ, chưa kết luận ca chưa từng chạy.
- **Thay thế và kiểm lại.** Ghi “Số liệu do nhóm ghi, cần xác minh log gốc và phiên bản kịch bản”. Nộp `CHAY_CODE_VA_UX.md`, lệnh, SHA ứng dụng và SHA hoặc diff đã lưu của runner, danh sách test, ngày chạy, provider, log và trace tương ứng. Nếu chạy lại, phát hành một đợt mới với định danh riêng rồi sửa cả 3 nguồn tổng hợp.

### KT-02 — Hai ca Sprint 2 diễn giải rộng hơn kiểm thử ở SHA hồ sơ · Lớn

- **Vị trí.** Test Case Sprint 2 `Ca kiểm tra bản hiện tại!C10:I10` (S2-PRC-01) “Tạo bộ 6 thẻ” và `C14:I14` (S2-STA-01) “API trả phạm vi 30 ngày … bảng … 30 dòng”. Test Report `Nguồn kết quả!469:473`, `TestReportSprint2!A18:G20`, Tóm tắt tr. 21 §5.2, Plan tr. 15 §8.3.
- **Đối chiếu.** `frontend/e2e/core-flows.spec.mjs:51–74` đăng nhập tài khoản demo, dùng dữ liệu sẵn và xác nhận lịch sử tăng một. Ca thống kê dòng 76–88 chờ URL chứa `30` rồi mới kiểm bảng. `frontend/src/app/(app)/thong-ke/page.js:211–248` giữ khoảng ngày bằng state và gửi mốc `tu/den`. Snapshot test thiếu xác nhận trực tiếp API và 30 dòng. Plan tr. 15 đã ghi từng gặp lỗi kỳ vọng URL. Lượt độc lập đúng SHA thấy HTTP 422 khi runner luyện tập tạo phiên trên fixture mặc định. Runner thống kê chạy riêng dừng tại dòng 80 vì trang ở trạng thái trống, chưa tới bước kiểm URL. Kịch bản tạm bổ sung đạt cả hai luồng sau khi chuẩn bị fixture và kiểm trực tiếp API như §1.1. 
- **Tác động.** Nhãn Passed hiện gộp hành vi mong đợi và những điều runner ở mốc này chưa quan sát. Lỗi fixture, selector hoặc URL có thể che kết quả nghiệp vụ.
- **Thay thế và kiểm lại.** Nếu có runner khác, đính bản test đúng và trace. Nếu dùng SHA hồ sơ, ghi dữ liệu demo hoặc thêm bước tạo đúng 6 thẻ. Với thống kê, bắt response `/api/v1/statistics/overview` sau khi áp dụng bộ lọc, kiểm khoảng bao gồm đúng 30 ngày theo múi giờ và số dòng hiển thị. Đổi trạng thái khi có kết quả.

### KT-03 — Kết quả lịch sử có thiếu thông tin vòng chạy và phiếu lỗi · Lớn

- **Vị trí.** Test Report `Nguồn kết quả!C3:J702`. Có 61 ca lịch sử Sprint 1 ghi Passed thiếu ít nhất một trong người/ngày, ví dụ `G13:H19`, `G29:H33`. 9 ca Failed ở các dòng 35, 79, 99, 134, 264, 422, 497, 569, 596. Dòng 83 `FUNC-KD3-02` Blocked. Những dòng mã giống tương ứng xuất hiện ở các tab mô-đun trong ba Test Case. Tóm tắt tr. 21 Bảng 6 chỉ nêu tổng ca lịch sử.
- **Đối chiếu.** Đếm theo cột J, ưu tiên vòng 2 có dữ liệu. Sprint 1 lịch sử 266 gồm 260 Passed, 5 Failed, 1 Blocked. Sprint 2 lịch sử 193 gồm 192 Passed, 1 Failed. Sprint 3 lịch sử 220 gồm 217 Passed, 3 Failed, trong đó một ca Xưởng thẻ AI thuộc giao diện cũ. Không thấy mã ca trùng hoặc thiếu khi so 700 dòng theo ID và trạng thái giữa ba Test Case và Test Report. Dòng nhóm `FUNCTION_SHOW` là tiêu đề, không phải mã ca. Một số kết quả Sprint 3 ghi 22/10, ví dụ dòng 497, 569 và 596, trước ngày bắt đầu kế hoạch 05/11. **Cần xác minh** đó là kiểm sớm, dữ liệu kế thừa hay ngày ghi nhầm.
- **Tác động.** 679 là số ca nguồn. Kết quả cũ giữ được giá trị lịch sử, trong đó 61 ca thiếu căn cứ vòng chạy và 9 Failed chưa có liên kết phiếu đóng/mở để đánh giá chất lượng hiện tại.
- **Thay thế và kiểm lại.** Thêm phụ bảng ca lịch sử còn thiếu minh chứng, giữ trạng thái gốc, bổ sung mã hiện vật, người/ngày, build và ánh xạ phiếu lỗi từ nguồn có thật. Với ca không truy được, ghi “Cần xác minh”. Nếu chạy lại, tạo vòng hoặc đợt mới. Đối chiếu J với ô kết quả vòng 1/vòng 2 và biên bản, đồng thời giữ dữ liệu lịch sử.

### KT-04 — Công thức tổng hợp khớp lần này nhưng dễ bỏ ca mới · Nhỏ

- **Vị trí.** Test Report `TestReportSprint1!D8:D15,D18:F21,D26:D27`, `TestReportSprint2!C8:C15,C18:E22,C27:C28`, `TestReportSprint3!C8:C15,C18:E22,C27:C28` đếm nguồn cố định tới 702. Các ô đếm “Đang thực hiện” `D12/C12/C12` nhập 0. `Nguồn kết quả!J3:J702` sử dụng trạng thái vòng 2 nếu có. Ba Test Case có giới hạn dòng theo từng tab, ví dụ Sprint 2 `Hôm nay!B4:F5` chỉ đếm ID GUI/FUNC trong từ dòng 11 đến 31.
- **Đối chiếu và tác động.** Tính lại Excel khớp 700 dòng hiện hữu, 679 lịch sử và 21 rà soát. Sheet tổng hiện tại đúng 10 đạt, 0 thất bại, 7 chưa chạy, 4 bị chặn. Khi nối ca sau hàng cuối, đặt ID mới ngoài quy ước hay dùng trạng thái đang chạy, một số tổng có thể đứng yên. Ô tổng hợp không có kiểm cân bằng giữa số dòng và tổng nhóm trạng thái.
- **Thay thế và kiểm lại.** Dùng Excel Table hoặc vùng có cơ chế mở rộng, validation cột trạng thái theo bộ nhãn chung, và một ô đối chiếu tổng số ID nguồn với các nhóm trạng thái. Thêm ca kiểm thử ở ngay sau ranh giới và đổi lần lượt trạng thái trên bản sao. Kiểm thêm trường hợp ca chưa có vòng 2, tránh trộn số “vòng 2 đã chạy” với “trạng thái cuối”.

### YC-01 — Bản đồ truy vết thiếu hàng cho chức năng ngoài phân nhóm gốc · Lớn

- **Vị trí.** User Story tr. 18 §5.15 “Tra từ điển và thêm từ nhanh”, tr. 23 §5.25 “Học thử khi chưa đăng nhập”. Product Backlog cục bộ tr. 11 PB06 gắn User Story 12, 15 với FR-09, tr. 14 PB12 gắn Story 8, 15 với FR-04, tr. 19 danh mục PB01–PB20. Tóm tắt tr. 10 Bảng 2 dùng cùng danh mục. UI tr. 68 Bảng 58 ghi Học thử và Từ điển/tìm kiếm nhưng thiếu mã tương ứng như với UI55–UI63. Test Plan tr. 9 §2.1–2.3 thiếu hàng riêng cho hai chức năng, Test Case Sprint 1 `Ca kiểm tra bản hiện tại!M15` chỉ trỏ User Story 25.
- **Đối chiếu.** `dictionary/controller/DictionaryController.java:19` cung cấp API tra từ riêng và `SecurityConfig.java:58` cho truy cập công khai. Kho mã có `FR16DictionaryTest.java`. Học thử có `frontend/src/app/(public)/hoc-thu/page.js` theo route `/hoc-thu` và `frontend/e2e/trial.spec.mjs:4`. `docs/TRUY_VET_FR_API_TC.md` dừng ở FR-15. Phần giải thích theo ngữ cảnh bằng AI của Story 15 có thể liên kết FR-09, tra cứu cơ bản cần dòng riêng.
- **Tác động.** Hai liên kết cho Story 15 hiện khó giải thích khi hỏi phần chức năng nào đã nghiệm thu. Khách dùng thử dễ bị nhầm với thử gói Premium sau đăng nhập.
- **Thay thế và kiểm lại.** Thêm ma trận theo hành vi, đối tượng, PB/Story, FR, UI/route, TC và trạng thái. Ghi rõ hai dòng tra cứu từ điển và giải thích AI, cấp mã chính thức cho FR-16 nếu nhóm đã duyệt. Làm tương tự cho học thử khách, AI hội thoại/ôn cá nhân và công khai bản sao phát sinh. So ma trận với route thật, controller và ca thực thi, giữ mục chưa gán ở trạng thái chờ.

### YC-02 — Phiên bản phạm vi thanh toán và thuật ngữ thử gói · Lớn

- **Vị trí.** Proposal tr. 9–10 §2.5.3–2.5.4, User Story tr. 21 §5.22 “Có thể thử gói nếu đủ điều kiện”, PB10 tr. 13 bản cục bộ, Tóm tắt tr. 10 Bảng 2 và tr. 25 §6.7. Đối chiếu thêm TK ở `docs/PHAN_TICH_THIET_KE_HE_THONG_HOC_TU_VUNG_K28.md:26,196,1072`.
- **Đối chiếu và tác động.** Đoạn lịch sử TK dòng 26 ghi quyết định ngày 10/11 bỏ gói miễn phí và thử gói. Tiêu chí FR-15 dòng 196 dựng lại phạm vi 22/11 gồm FREE có hạn mức và Premium dùng thử có điều kiện. Mã `billing/controller/BillingController.java:116–123` và `FR15EntitlementTest` xác nhận phân luồng quyền/giao dịch, E2E thanh toán chọn cổng mock. Nếu thiếu nhãn thời điểm, phản biện có thể lấy trạng thái 10/11 làm yêu cầu cuối.
- **Thay thế và kiểm lại.** Ghi “Phạm vi cuối tại 47f1c92 gồm Free có hạn mức, Pro, Premium và thử Premium khi đủ điều kiện. Học thử 5 từ của khách là luồng riêng”. Nêu trạng thái thật/Sandbox/mô phỏng của thanh toán và nhãn dữ liệu doanh thu mẫu. Hỏi nhóm xác nhận mốc quyết định 22/11 và kiểm chuyển gói, hết hạn, biên nhận theo TC-21–24.

### CN-01 — Mô tả SRS cần thêm điều kiện ghi điểm và đồng bộ · Lớn

- **Vị trí.** Proposal tr. 8 §2.3 “cập nhật lịch theo bốn mức”; User Story tr. 15 §5.9–5.10 “Hai chiều học có lịch độc lập”; PB04 tr. 10 bản cục bộ “gửi lại lượt ôn đã có mã chống trùng”; UI tr. 31–33 §2.18–2.20; Tóm tắt tr. 7 §1.2 và tr. 14 §3.6; Test Case Sprint 2 `Ca kiểm tra bản hiện tại!A12:M13`.
- **Đối chiếu.** `frontend/src/app/(app)/hoc-phien/page.js:147,272–310` chọn hướng gõ Việt–Anh và hàng đợi gửi lại. `learning/controller/LearningController.java:78–84` gọi `ReviewService.java:83–86,233,296` kiểm hướng và điều kiện bằng chứng. `learning/service/SrsCalculator.java:17,34,88–136,170–174` phân nhánh học mới, ôn và học lại với Quên/Khó/Nhớ/Dễ. `V8__learning.sql:1–25,88–108` có khóa riêng theo người/thẻ/chiều và khóa mục phiên. Backend đã chạy nhóm `FR06SrsCalculatorTest`, `FR06StudySessionTest` và `FR06ReviewTest`. Hai ca offline Playwright giả lập API và kiểm replay trong cùng môi trường trình duyệt.
- **Tác động.** Đọc mô tả hiện tại dễ hiểu rằng bốn lựa chọn là bằng chứng nhớ ngang nhau, hoặc đồng bộ offline đã được kiểm trên nhiều thiết bị với server thật.
- **Thay thế và kiểm lại.** Mô tả chiều, trạng thái, mức tự đánh giá và bằng chứng hồi tưởng mà server nhận. Nêu lưu cục bộ khi mất mạng sau khi đã có phiên, gửi lại theo thứ tự, xác nhận theo phản hồi máy chủ và cảnh báo khi server từ chối. Bổ sung ca mới, học lại, ôn sớm, trả lại kết quả qua cùng mã và kiểm 2 chiều của cùng một thẻ. Nếu tuyên bố đồng bộ nhiều thiết bị, cung cấp ca riêng trên hai client.

### CN-02 — Luồng công khai thiếu nhánh tác giả bộ nguồn · Lớn

- **Vị trí.** User Story tr. 20 §5.19 “Quản trị viên … duyệt hoặc từ chối”; Product Backlog tr. 15 PB15 và tr. 16 PB16 bản cục bộ; UI tr. 68 Bảng 58 “Người học theo dõi yêu cầu. Quản trị duyệt hàng chờ”; Test Case Sprint 3 `Ca kiểm tra bản hiện tại!A13:M13` mô tả tác giả bộ nguồn duyệt, trạng thái Untested.
- **Đối chiếu.** `frontend/src/components/content/PublishRequestReview.js:22` có chế độ tác giả và quản trị. `content/service/PublishRequestService.java:105–110,280–282` định tuyến theo quan hệ của yêu cầu với bộ nguồn. Bản sao từ bộ có tác giả đủ điều kiện dùng nhánh chủ bộ nguồn. Ca bộ tự tạo hoặc bộ nguồn thuộc nhánh quản trị dùng hàng chờ phù hợp. `V72__ban_chup_cong_khai.sql` và `FR04PublishRequestTest.java` là căn cứ snapshot và kiểm phía server.
- **Tác động.** Thiếu phần ai duyệt trong storyboard và đặc tả làm hướng dẫn sai tài khoản khi demo. Test Report `TestReportSprint3!A20:G20` đã nhắc tác giả nhưng thiếu ca đối xứng quản trị.
- **Thay thế và kiểm lại.** Viết điều kiện phân luồng tác giả nguồn/quản trị, trạng thái sau duyệt và ảnh hưởng lên bản công khai. Chạy riêng ca chủ bộ nguồn, tài khoản người học khác, quản trị, duyệt/từ chối và thay đổi bộ sau phê duyệt. Đối chiếu UI60/UI61 và trạng thái trên thư viện.

### CN-03 — Đặc tả và ca Excel thiếu điều kiện biên, sheet đầu và quyền · Lớn

- **Vị trí.** Test Plan tr. 10 §2.4 “1 MiB và 1.000 dòng dữ liệu”, UI tr. 30 §2.17 Bảng 20, PB03 tr. 9 bản cục bộ, Test Case Sprint 1 `Ca kiểm tra bản hiện tại!A10:M13`, Tóm tắt tr. 21 §5.2. Ca hiện tại có tệp lỗi, CSV, biên dòng và trùng. Ba ca sau đều Untested trong workbook.
- **Đối chiếu.** `frontend/src/components/content/ExcelImport.js:80–86,113–184`, `content/controller/ExcelController.java:27–46`, `ExcelImportParser.java:27–43,70–78,135–145` dùng `.xlsx`, sheet đầu, 1.048.576 byte và tối đa 1.000 dòng dữ liệu không trống sau tiêu đề. `ExcelPreviewService.java:18–23` tạo snapshot theo user/bộ. `ExcelPreviewRulesService.java:147–176` phân biệt trùng thẻ hiện có và trùng dòng. `ExcelCommitService.java:30–40` so thao tác gửi lại và tải snapshot theo người dùng. `FR05ExcelTest.java:88–126,177–183,225–254` cùng `FR05ExcelSnapshotTest.java` đã chạy ở §1.1. `V7__csv_import_idempotency.sql:1` là bảng khóa nhập lịch sử. Cấu hình UI dùng chữ “1 MB” cho đúng giá trị byte của 1 MiB.
- **Tác động.** Tiêu chí “dòng” có thể bị đọc thành số dòng vật lý, kể cả trống hoặc sheet khác. Tài liệu cũng thiếu ca bộ không thuộc quyền và thao tác xác nhận khi bản xem trước không còn hợp lệ.
- **Thay thế và kiểm lại.** Viết “Tệp .xlsx tối đa 1 MiB, dùng trang tính đầu, tính tối đa 1.000 dòng dữ liệu không trống sau tiêu đề. Xem trước phân loại hợp lệ, lỗi, trùng. Chỉ xác nhận các dòng hợp lệ được chọn”. Bổ sung ca 1 MiB/1 MiB+1, hai sheet với dữ liệu đối nghịch, bộ người khác, snapshot hết hạn, gửi lại yêu cầu cùng mã và chọn hỗn hợp dòng. Khi cập nhật Test Report, ghi bằng chứng đã chạy từ đúng loại test.

### CN-04 — Vai trò, hạn mức và mức tin cậy của dịch vụ cần gắn vào ảnh và ca · Lớn

- **Vị trí.** Proposal tr. 10 §2.5.4, User Story tr. 16–17 §5.12–5.13, UI tr. 73 Hình 63, Tóm tắt tr. 21 §5.2 và tr. 24–25 §6.6–6.7, Test Plan tr. 10 §2.4 và tr. 12 §3.1. Workbook Sprint 1 `Ca kiểm tra bản hiện tại!A16:M16`, Sprint 2 `A15:M17`, Sprint 3 `A10:M12` cùng tên sheet và Report `Nguồn kết quả!269:275,469:476,697:702`.
- **Đối chiếu.** `SecurityConfig.java:55–61` cho route công khai theo nhóm và yêu cầu ADMIN cho API quản trị. `AiConfig.java:17–22` yêu cầu khoá DeepSeek, `SpeechConfig.java:16–23` và `TtsConfig.java:30–39` yêu cầu cấu hình Azure. `PronunciationController.java:37–59`, `PronunciationService.java:105–131` ghi kết quả với cờ mô phỏng. `backend/k28/.env.example:25–39` cấu hình demo provider. Sprint 2 ghi `S2-PAY-01` mock còn `S2-PAY-02` Sandbox Blocked. Sprint 3 `S3-SPK-01` fake, Azure và DeepSeek thật Blocked, Sprint 1 Google OAuth thật Blocked. Ảnh góc phát âm tr. 73 hiện bước chọn nội dung, chưa thấy bản ghi và phản hồi.
- **Tác động.** “Azure Speech cung cấp giọng đọc và chấm phát âm”, “VNPay xử lý”, ảnh tài khoản và ảnh doanh thu có thể bị trích như bằng chứng dịch vụ thật nếu đứng tách khỏi phần mô tả cấu hình.
- **Thay thế và kiểm lại.** Gắn nhãn dữ liệu demo, provider và trạng thái ngay tại mỗi bảng/ảnh. Ghi “Mô phỏng đã kiểm theo log tương ứng”, “Sandbox chờ cấu hình” hoặc “Dịch vụ thật chờ cấu hình”. Kiểm AI tạo nháp rồi chọn lưu, quota theo gói, phát âm có/thiếu âm vị, từ chối quyền mic, giao dịch được xác nhận trước cấp gói và doanh thu chỉ lấy giao dịch thành công. Khi đủ quyền, lưu log nhà cung cấp và dữ liệu thử đã ẩn định danh. Không suy ra mức hiệu quả học từ một phiên demo.

### CN-05 — Test Plan chưa khóa tiêu chí nghiệm thu và các ca phi chức năng · Lớn

- **Vị trí.** Test Plan tr. 11 §2.7 “các luồng trọng yếu đạt … lỗi nghiêm trọng có xử lý”, tr. 13 §4.1. Plan tr. 15 §8.1–8.4 và Tóm tắt tr. 21 §5.2. Test Case hiện tại có 21 ca, gồm các dòng chưa chạy của Sprint 1–3. 
- **Đối chiếu.** `docs/TRUY_VET_FR_API_TC.md` và TK §19 ở SHA hồ sơ có lớp mã TC-01…24, trong đó có biên bản sao lưu/khôi phục và hiệu năng `docs/kiem-thu/TC19_BIEN_BAN_SAO_LUU_KHOI_PHUC.md`, `TC20_BIEN_BAN_HIEU_NANG.md`. Workbook lại dùng mã GUI/FUNC và S1/S2/S3. TC-24 đặc tả ranh giới thời gian doanh thu, còn `S3-REV-01` mới kiểm xuất Excel và đang Untested. 
- **Tác động.** Số ca đã điền chưa cho phép kết luận mọi tiêu chí trọng yếu, kiểm phân quyền, hiệu năng và khôi phục đã đạt tại mốc cuối.
- **Thay thế và kiểm lại.** Chốt danh sách P0, tiêu chí đạt, benchmark, môi trường và người xác nhận. Gắn mã TC, nhóm ca tự động, biên bản, SHA và lần kiểm gần nhất. Báo độ phủ các luồng/tiêu chí đã chốt thay vì cộng trùng số mã giữa các bộ.

### UI-01 — Ảnh bản chạy còn thiếu trạng thái đích và điều kiện chụp · Lớn

- **Vị trí.** UI tr. 68 §3.2 “Ảnh được ghi trong đợt rà soát 05/12/2026”; tr. 69–75 Hình 57–67. Hình 59 thư viện dừng ở khối tải, Hình 61 Hôm nay là trạng thái chưa có thẻ, Hình 63 đang ở bước chọn thẻ, Hình 65 bảng tài khoản còn khối tải. Hình 64 có màn từ chối quyền. Tóm tắt tr. 22–25 §6, Hình 24 ghi rõ doanh thu là dữ liệu mẫu.
- **Đối chiếu.** Tr. 30 Hình 19 và tr. 32 Hình 21 thuộc thiết kế lịch sử. `frontend/src/components/content/ExcelImport.js:274–372,413–545` có thông báo lỗi, ánh xạ, lọc, dữ liệu trùng và xác nhận. `frontend/src/app/(app)/hoc-phien/page.js:33–34,147,272–310,345` có khởi tạo theo phiên, hướng gõ và hàng đợi. UI Brief GT04–GT05, GT07–GT08, GT10–GT12 đặt yêu cầu riêng về bốn mức học, chữ dài, màn điện thoại và trạng thái. Các ảnh mobile 57–59 chủ yếu là trang công khai. Kết quả kích thước kiểm được ở §1.1.
- **Tác động.** Ảnh minh họa màn trống/tải có giá trị riêng, còn thiếu chứng cứ thao tác đích, dữ liệu và quyền trên desktop và điện thoại.
- **Thay thế và kiểm lại.** Chụp nhóm ảnh có chú thích route, vai trò, viewport, SHA, fixture/provider, trạng thái và điều kiện: Excel xem trước/commit, SRS hai chiều/offline, admin đã tải xong/từ chối, phát âm có kết quả, lỗi rỗng và thanh toán mock. So ở 360/390 px với tiêu chí không tràn ngang, nút tương tác, chữ dài và thanh điều hướng che nội dung. Giữ ảnh lịch sử khi cần mô tả tiến hóa UI.

### UI-02 — Bảng điều hướng thiếu ngữ cảnh tham số và điểm vào sửa · Nhỏ

- **Vị trí.** UI tr. 12 Bảng 1–2, UI14 và UI16 gộp “Tạo và sửa” với đường dẫn tạo. UI19/UI20 ghi `/hoc-phien`, `/hoc-tong-ket`. Tr. 29, 32–33 lặp các đường dẫn rút gọn. Tr. 68 Bảng 58 có URL dài quấn qua dòng.
- **Đối chiếu.** Các route cơ sở được đối chiếu trong cây `frontend/src/app`. `hoc-phien/page.js:33–34` và `hoc-tong-ket/page.js:27–28` đọc `id` từ query. `CardEditDialog.js:7` triển khai sửa thẻ từ màn hình có bộ/thẻ. Truy cập route thẳng và đi bằng nút là hai bước khác nhau.
- **Tác động.** Người xem nhập đường dẫn trực tiếp dễ gặp trạng thái thiếu phiên hoặc nhầm trang tạo với thao tác sửa.
- **Thay thế và kiểm lại.** Ghi “Mở từ phiên đã tạo, `/hoc-phien?id=<sessionId>`; tổng kết dùng ID phiên” và liệt kê riêng quyền/điểm bấm sửa từ chi tiết. Dùng hyperlink thật cho URL dài và mở thử từng route bằng tài khoản tương ứng.

### DL-01 — Cần chú thích phạm vi dump và tên vật lý CSV · Nhỏ

- **Vị trí.** Database tr. 10 §2.1.1 “67 bảng nghiệp vụ, 686 cột và 105 ràng buộc khóa ngoại”, tr. 46–51 §2.4–2.5. Tóm tắt tr. 17 §4.2. Phụ lục cục bộ `MySQL_v72_DDL.sql`, `Tu_dien_MySQL_v72.csv` và `Khoa_ngoai_MySQL_v72.csv`.
- **Đối chiếu.** So DDL và migration ở §1.1 xác nhận ba số nghiệp vụ. Bản dump gồm thêm bảng kỹ thuật Flyway, phạm vi đếm của hai CSV chỉ gồm bảng nghiệp vụ. `V7__csv_import_idempotency.sql:1` giữ tên `yeu_cau_nhap_csv`. Luồng Excel ở `ExcelController.java:27–46` và repository nhập vẫn dùng tên bảng đã tồn tại. Bảng khóa ngoại trong Word kéo dài nhiều trang và lặp tiêu đề. 
- **Tác động.** Người đếm trực tiếp dump sẽ thấy 68 bảng và 696 cột. Tên bảng CSV có thể bị hiểu là định dạng nhập còn được hỗ trợ.
- **Thay thế và kiểm lại.** Thêm chú thích ngay cạnh số đếm “DDL 68 bảng/696 cột gồm 1 bảng kỹ thuật Flyway. Phạm vi 67/686/105 là bảng nghiệp vụ. Tên vật lý CSV phục vụ tương thích lược đồ, UI/API hiện nhập .xlsx”. Kiểm lại cùng database trống và đối chiếu mẫu bảng/CSV qua từng trường, không đổi migration lịch sử.

### QL-01 — Mốc lịch ba Sprint và nhịp kỹ thuật cần bảng nối · Lớn

- **Vị trí.** Proposal tr. 11 §3.2 Bảng 3, Plan tr. 10–11 §4.1–4.2, Test Plan tr. 10 §2.6, Sprint Backlog `Sprint 1!C3:H4`, `Sprint 2!C3:H4`, `Sprint 3!C3:H4` và `Total!A9:C12`, Meeting Report tr. 32–33, 42–43, 54–55, Reflection tr. 8 §3.2, Tóm tắt tr. 11 Bảng 3 và tr. 19 §5.1.
- **Đối chiếu.** `roadmap/SPRINT_PLAN.md:58–183` theo nhịp tuần. Sprint hồ sơ 1 giao S1–S3 theo ngày, nhưng nội dung bộ thẻ nhập/xuất thiết kế kỹ thuật ở S4. Sprint hồ sơ 2 giao S3–S6 theo ngày với SRS phần lớn ở S5. Sprint hồ sơ 3 giao S6–S8 theo ngày, trong khi phát âm, duyệt và giao dịch tiếp tục ở S9. S10 là ổn định/kiểm thử, S11 bàn giao. Các biên bản 24/25, 34/35, 46/47 ghi ngày kiểm lại và họp tổng kết. Commit `cf0912b` 13/10, `701996e` 03/11, `eeae9a0` 07/11, `064255f` 03/12, `09d06ca` 04/12 xác nhận thay đổi mã/tài liệu tại mốc commit.
- **Tác động.** Dùng tên “Sprint 1” ở hai hệ làm lệch chức năng, lịch và lý do trễ. Ngày họp tổng kết chỉ chứng minh mốc cuộc họp, ngày commit chỉ chứng minh mốc ghi thay đổi.
- **Thay thế và kiểm lại.** Thêm ma trận theo đợt hồ sơ, các tuần roadmap giao nhau, nhóm PB/FR, ngày kế hoạch, ngày họp, ngày kiểm lại, ngày commit và hiện vật xác nhận hoàn tất. Mốc 10/12 là hoàn tất nội bộ dự kiến và 14/12 bàn giao dự kiến. Ở trang Thông tin dự án tr. 2 của Word số 1–7, 11–13 nên đổi “Thời gian kết thúc” thành “Hoàn tất nội bộ dự kiến” hoặc ghi cả hai mốc. Tách các sửa SRS/Excel sau họp Sprint 3 thành ổn định trước bàn giao.

### QL-02 — Căn cứ tính giờ và dự toán còn thiếu ở mức đầu việc · Lớn · Cần xác minh

- **Vị trí.** Sprint Backlog `Sprint 1!G79:G136,AO79:AQ136`, `Sprint 2!G79:G136,AK79:AM136`, `Sprint 3!G86:G150,AH86:AJ150`, `Total!F11:F12`. Plan tr. 12 §5, Tóm tắt tr. 11 Bảng 4 và Reflection tr. 8 §3.2 ghi “639 giờ so với 632 giờ ước tính”.
- **Đối chiếu.** Cộng độc lập các giá trị cột G của 3 Sprint cho 221/219, 206/204 và 212/209 giờ ghi nhận/ước tính, đúng tổng 639/632. Cột G nhập tĩnh. Ví dụ `Sprint 1!G80` nhập 5 cho họp kế hoạch, dải ngày của dòng này bằng 0. `G85` bằng 4 còn dải theo ngày cộng ra 10. Các dải nhiều dòng giảm dần, phù hợp khả năng là giờ còn lại của burndown. **Cần xác minh** đơn vị chuỗi ngày và nguồn số giờ G. Công thức phân bổ công việc nhóm chia “All team” cho 5, hai người chia đôi khi có cặp được kê. Ngày hoàn thành ở hầu hết dòng là ước tính, ví dụ `AP81:AQ84`. 
- **Tác động.** Có thể bảo vệ phép cộng và quy ước phân bổ, chưa đủ chứng minh timesheet thực tế hoặc chi phí đã chi. Chênh 7 giờ là chênh hai cột của workbook.
- **Thay thế và kiểm lại.** Đổi tên dải ngày thành “Giờ còn lại theo ngày” nếu nhóm xác nhận. Gắn nguồn ghi giờ, người xác nhận và ghi phương pháp phân bổ, tách mốc ước tính khỏi ngày xác nhận thực hiện. Nếu chưa có nguồn thì ghi “639 giờ theo bảng phân công”, 632 giờ kế hoạch, chưa có đơn giá/chứng từ. So tổng theo người và sprint với các dòng nguồn và đối chiếu chứng từ từng nhóm chi phí trước khi ghi tiền.

### QL-03 — Mốc họp, ngày xong và từ ngữ “trễ” cần giữ đúng nghĩa · Nhỏ

- **Vị trí.** Meeting Report biên bản 24/25 tr. 32–33, 34/35 tr. 42–43, 46/47 tr. 54–55. Sprint Backlog `H1,H3,G2,G4` ba sheet và `Total!A9:C12`. Reflection tr. 8 §3.2 và Tóm tắt tr. 11, 19.
- **Đối chiếu và tác động.** Chênh ngày của ba lần họp so với hạn là 13/11/10 ngày. Chênh của ba buổi họp có mục kiểm lại là 12/10/8 ngày. Các biên bản kiểm lại vẫn có công việc ghi hạn “Cuộc họp tiếp theo”. Điều này để ngỏ ngày ca thực sự hoàn tất. Một ô “Trễ” cần nói rõ đang tính ngày sự kiện nào.
- **Thay thế và kiểm lại.** Đổi nhãn thành “Họp tổng kết sau hạn kế hoạch (ngày)” và “Buổi có nội dung kiểm thử lại sau hạn (ngày)”. Chỉ điền ngày xong cho từng đầu việc nếu có xác nhận từ log, artifact hoặc biên bản có kết quả. So ba cặp ngày và giờ Việt Nam với lịch sử Git và workbook ca.


### 3.1. Đường kiểm các nghiệp vụ chính

| Luồng trên màn hình | API, lớp xử lý và dữ liệu tại `47f1c92` | Mức bằng chứng đã xem |
|---|---|---|
| UI18–UI21, ôn hai chiều | `LearningController.java:78–84` → `ReviewService.java:141–167,296` → `SrsCalculator.java:88–136` → `V8__learning.sql:1–25,88–115` và `V64__lich_su_on_cau_tra_loi.sql:1–3` | FR06 đã chạy. Phiên qua Mailpit học hai thẻ với API cục bộ. Offline dùng API giả lập ở desktop/Pixel 7. |
| UI17, nhập/xuất bộ | `ExcelController.java:27–46` → `ExcelImportParser.java:27–43,70–78`, `ExcelPreviewService.java:18–23`, `ExcelCommitService.java:30–40` → `V7__csv_import_idempotency.sql:1` | Hai nhóm FR05 đã chạy và có kiểm UI bổ sung ở §1.1. |
| UI23–UI26, luyện và lịch sử | `PracticeController.java:46–62,82–103` → `PracticeSubmissionService.java:52` → `V11__practice.sql:1,32,94` | `FR07SubmissionTest` đã chạy. Bộ riêng 6 thẻ/5 câu cho kết quả và lịch sử tăng một. Bộ trống trả 422. |
| UI35, thống kê | `StatisticsController.java:37–57` → `StatisticsService.java:65–74` → `V8__learning.sql:115` và `V11__practice.sql:94` | `FR11StatisticsTest` đã chạy. API và bảng có 30 dòng sau khi tạo hoạt động ở môi trường dev. |
| UI29–UI32, AI | `AiController.java:44–87` → tác vụ và bản nháp theo `V15__jobs_ai.sql:75,112`, loại ảnh AI ở `V59__bo_anh_ai.sql` | `FR09AiTaskTest` đã chạy. Ca lịch sử tạo ảnh không đại diện cho chức năng tạo thẻ hiện hành. |
| UI33–UI34, phát âm | `PronunciationController.java:37–59` → `PronunciationService.java:105–131` → `V20__speaking.sql` | `FR10PronunciationTest` đã chạy. Azure thật và mic thật chưa kiểm. |
| UI47, quyền và nhật ký | `SecurityConfig.java:55–61,99–109` và `V14__admin.sql:1` | `FR13AdminTest` và ca khóa/mở khóa Playwright đã chạy. Người học mở route quản trị nhận thông báo từ chối. |
| UI55–UI59, thanh toán và doanh thu | `PaymentConfirmationService.java:56–67` → `V21__billing.sql:25,48`. `AdminBillingController.java:78–80` → `RevenueService`. `frontend/src/app/(app)/quan-tri/doanh-thu/page.js:137–146,161` dựng Excel ở trình duyệt từ dữ liệu API | `FR15BillingTest`, `FR15EntitlementTest` và Playwright gói Pro cổng fake đã chạy. Ảnh doanh thu của hồ sơ dùng dữ liệu mẫu. `S3-REV-01` Untested, lượt này đọc mã xuất doanh thu. |
| UI62–UI63, phiếu hỗ trợ | `SupportTicketController.java:21` và `AdminSupportTicketController.java:25` → `V46__support_tickets.sql:1,23` | `S3-HOT-01` chưa chạy trong hồ sơ và được đối chiếu tĩnh lượt này. |

Ví dụ đối chiếu SM2-VN-7 trong `SrsCalculator.java:86–136`. Khi học mới, Quên hẹn lại 1 phút, Khó lần đầu 5 phút, Nhớ bước đầu 10 phút rồi có thể ra lịch ngày, Dễ lần đầu chuyển lịch 4 ngày. Khi đang ôn, Quên vào học lại với mốc 10 phút. Khi đang học lại, Nhớ và Dễ chuyển lịch lần lượt 1 và 2 ngày. Ôn sớm với mức khác Quên có nhánh giữ trạng thái. Các khoảng này gắn với trạng thái đầu vào và quy tắc chấm của server.


## 4. Độ phủ theo file

Số đếm đầu cột là số ID quy về tệp, gồm cả “Cần xác minh”. Một ID có thể ảnh hưởng nhiều tệp. Mẫu Nhóm 5 và tài liệu lịch sử dùng để so cấu trúc hoặc mốc.

| Tệp hồ sơ | Phần đã kiểm | Số và ID | Phần còn thiếu |
|---|---|---|---|
| Drive / 0.Mở đầu.docx | 4 tr., hai khung bìa, thứ tự, danh tính và hai lời đầu | 1 · HS-02 | Bản bìa có xác nhận |
| Drive / Tóm Tắt Nhóm 22(final).docx | 26 tr., bìa, TOC, danh mục, kế hoạch/chi phí, PB, CSDL, ảnh, kết quả | 16 · HS-01, HS-03, KT-01, KT-02, KT-03, YC-01, YC-02, CN-01, CN-03, CN-04, CN-05, UI-01, DL-01, QL-01, QL-02, QL-03 | Log ca đã nêu, đánh giá người học độc lập |
| Drive / 1. Proposal.docx | 12 tr., bìa, thông tin, phê duyệt, §1–3, tác nhân, phạm vi, lịch | 7 · HS-02, HS-03, HS-04, YC-02, CN-01, CN-04, QL-01 | Bản duyệt |
| Drive / 2. Projet_Plan.docx | 18 tr., §1–11, thành viên, lịch, rủi ro, nguồn chi phí, chất lượng | 8 · HS-02, HS-03, HS-04, KT-01, KT-02, CN-05, QL-01, QL-02 | CHAY_CODE_VA_UX.md, chứng từ chi phí, bản duyệt |
| Drive / 3.ProjectUserStrory.docx | 23 tr., 25 story, vai trò, điều kiện, tiêu chí, định dạng | 8 · HS-02, HS-03, HS-04, YC-01, YC-02, CN-01, CN-02, CN-04 | Bản duyệt và mã truy vết chốt |
| Cục bộ / 4.Product-Backlog.docx | 19 tr., PB01–PB20, ưu tiên, tác nhân, liên kết chức năng | 9 · HS-01, HS-02, HS-03, HS-04, YC-01, YC-02, CN-01, CN-02, CN-03 | Phiên bản đã nộp trên Drive |
| Drive / 5.ProjectUserInterfaceDesign.docx | 75 tr., nhóm UI01–UI63, route, ảnh thiết kế và ảnh chạy chọn lọc | 11 · HS-02, HS-03, HS-04, HS-05, YC-01, CN-01, CN-02, CN-03, CN-04, UI-01, UI-02 | Ảnh các trạng thái đích, toàn bộ route trên thiết bị thật |
| Drive / 6.ProjectDatabase.docx | 51 tr., 67 bảng, 686 dòng từ điển Word và 105 FK so schema, hình quan hệ | 5 · HS-01, HS-02, HS-03, HS-04, DL-01 | Phụ lục chính thức trên Drive |
| Cục bộ / MySQL_v72_DDL.sql | Nạp schema riêng và so metadata với 72 migration | 2 · HS-01, DL-01 | Bản Drive |
| Cục bộ / Tu_dien_MySQL_v72.csv | 686 dòng so tên bảng/cột/kiểu/NULL/khóa/default/extra | 2 · HS-01, DL-01 | Bản Drive |
| Cục bộ / Khoa_ngoai_MySQL_v72.csv | 105 dòng so bảng/cột nguồn đích và tên ràng buộc | 2 · HS-01, DL-01 | Bản Drive |
| Drive / 7.ProjectTestPlan.docx | 13 tr., mức/phạm vi, mốc, nghiệm thu và môi trường | 9 · HS-02, HS-03, HS-04, KT-01, YC-01, CN-03, CN-04, CN-05, QL-01 | Bản duyệt và hiện vật các ca theo mốc |
| Drive / 8.1.ProjectTestCaseSprint1.xlsm | Mọi tab có dữ liệu, 266 ca lịch sử, 7 ca hiện tại, hai vòng, Excel/OAuth | 7 · HS-06, KT-01, KT-03, KT-04, CN-03, CN-04, YC-01 | 61 dòng thiếu người/ngày, trace đợt gốc |
| Drive / 8.1.ProjectTestCaseSprint2.xlsx | Mọi tab, 193 ca lịch sử, 8 ca hiện tại, SRS, luyện tập, thống kê, gói và quản trị | 6 · KT-01, KT-02, KT-03, KT-04, CN-01, CN-04 | Trace gốc, Sandbox |
| Drive / 8.1.ProjectTestCaseSprint3.xlsx | Mọi tab, 220 ca lịch sử, 6 ca hiện tại, AI/phát âm/quyền/phiếu/doanh thu | 6 · KT-01, KT-03, KT-04, CN-02, CN-04, CN-05 | Log fake gốc, Azure/DeepSeek thật, mốc ca 22/10 |
| Drive / 9.ProjectTestReport.xlsx | 4 tab, 700 ID, hai vòng, tính lại thống kê, so ghi chú | 6 · KT-01, KT-02, KT-03, KT-04, CN-02, CN-04 | Log gốc và phiếu lỗi |
| Drive / 10.ProjectSprintBacklog.xlsx | 4 tab, lịch/ngày trễ, giờ theo người và nhóm, công thức | 3 · QL-01, QL-02, QL-03 | Timesheet hoặc minh chứng hoàn thành từng dòng |
| Drive / 11.ProjectMeetingReport.docx | 55 tr., 47 biên bản, mốc họp kiểm/tổng kết, chữ ký | 5 · HS-02, HS-03, HS-04, QL-01, QL-03 | Xác nhận và hiện vật hoàn tất từng đầu việc |
| Drive / 12.ProjectConfigurationManagement.docx | 10 tr., danh mục, sáu link SHA, code và CI | 5 · HS-01, HS-02, HS-03, HS-04, HS-06 | Bản duyệt và liên kết phụ lục đầy đủ |
| Drive / 13.ProjectReflection.docx | 9 tr., kết quả, ngày trễ, 639/632, SRS/Excel và hạn chế | 7 · HS-02, HS-03, HS-04, CN-04, QL-01, QL-02, QL-03 | Kết quả người học ngoài nhóm và xác nhận timesheet |
| Drive / ~$ Proposal.docx | Tên và kích thước tệp khóa Office | 1 · HS-06 | 162 byte, không có cấu trúc Word |
| Drive / ~$ProjectUserInterfaceDesign.docx | Tên và kích thước tệp khóa Office | 1 · HS-06 | 162 byte, không có cấu trúc Word |
| Drive / ~$8.1.ProjectTestCaseSprint1.xlsx | Tên và kích thước tệp khóa Office | 1 · HS-06 | 165 byte, không có cấu trúc workbook |
| Drive / ~$9.ProjectTestReport.xlsx | Tên và kích thước tệp khóa Office | 1 · HS-06 | 165 byte, không có cấu trúc workbook |
| Drive / ~$ProjectTestPlan.docx | Tên và kích thước tệp khóa Office | 1 · HS-06 | 162 byte, không có cấu trúc Word |
| Drive / ~$10.ProjectSprintBacklog.xlsx | Tên và kích thước tệp khóa Office | 1 · HS-06 | 165 byte, không có cấu trúc workbook |
| Drive / ~$.ProjectMeetingReport.docx | Tên và kích thước tệp khóa Office | 1 · HS-06 | 162 byte, không có cấu trúc Word |
| CHAY_CODE_VA_UX.md | Dẫn chiếu từ Plan và Test Case Sprint 3 | 1 · KT-01 | Vắng trong thư mục Drive, bản cục bộ final và cây Git mốc hồ sơ |
| Bìa trong/ngoài bản duyệt Nhóm 22 | So Mở đầu và bìa các Word | 1 · HS-02 | Chưa có tệp hoặc xác nhận riêng |
| LỜI CẢM ƠN Nhóm 22 dạng tệp riêng | Đã đọc Mở đầu tr. 3 | 0 | Không thấy tệp riêng trong Drive |
| LỜI CAM ĐOAN Nhóm 22 dạng tệp riêng | Đã đọc Mở đầu tr. 4 | 0 | Không thấy tệp riêng trong Drive |
| Slide bảo vệ dự kiến | Danh mục Configuration Management tr. 10 | 1 · HS-01 | Chưa thấy tệp, đang ghi dự kiến |

### 4.1. Tệp mẫu đã đối chiếu

| Tệp mẫu | Phần đã kiểm | Số lỗi / giới hạn |
|---|---|---|
| 0.Mở đầu.docx | Tr. 1–4, khung, vị trí danh sách, thứ tự hai lời đầu | — / mẫu |
| 1. Proposal.docx | Bìa, khối 2–6, mục lục, danh mục, lịch và nguồn lực | — / mẫu |
| 2. Projet_Plan.docx | Khối thông tin, cấu trúc kế hoạch, bảng mốc, dự toán | — / mẫu |
| 3.ProjectUserStrory.docx | Tiêu đề, điều kiện, tác nhân và tiêu chí story | — / mẫu |
| 4.Product-Backlog.docx | Khối hồ sơ, bảng ưu tiên và đặc tả PB | — / mẫu |
| 5.ProjectUserInterfaceDesign.docx | Sơ đồ điều hướng, ảnh có chú thích và bảng nút | — / mẫu |
| 6.ProjectDatabase.docx | Cách trình bày sơ đồ, bảng trường và mô tả dữ liệu | — / mẫu |
| 7.ProjectTestPlan.docx | Phạm vi, lịch, kế hoạch, môi trường và vai trò | — / mẫu |
| 8.1.ProjectTestCaseSprint1.xlsx | Trang tổng và cấu trúc kết quả hai vòng | — / mẫu |
| 8.1.ProjectTestCaseSprint2.xlsx | Trang tổng, ca GUI/FUNC và hai vòng | — / mẫu |
| 8.1.ProjectTestCaseSprint3.xlsx | Trang tổng, ca GUI/FUNC và hai vòng | — / mẫu |
| 9.ProjectTestReport.xlsx | Bảng kết quả, mẫu số, nhóm lỗi, trạng thái | — / mẫu |
| 10.ProjectSprintBacklog.xlsx | Lịch theo Sprint, giờ, dải ngày và tổng hợp | — / mẫu |
| 11.ProjectMeetingReport.docx | Mục lục, mẫu biên bản và khối chữ ký | — / mẫu |
| 12.ProjectConfigurationManagement.docx | Danh mục tài liệu, cấu hình và trình bày | — / mẫu |
| 13.ProjectReflection.docx | Mục tiêu, đánh giá, khó khăn và bài học | — / mẫu |
| Bia trong và bia ngoai _Baocao_Tomtat.docx | Hai trang bìa riêng và định danh phiên bản | — / mẫu |
| LỜI CAM ĐOAN.docx | Cấu trúc cam đoan và khối tên ký | — / mẫu |
| LỜI CẢM ƠN.docx | Cấu trúc và khối ngày/tên | — / mẫu |
| Tóm Tắt Nhóm 5(final).docx | Bìa, mục lục, lời cảm ơn, bố cục nội dung và số trang | — / mẫu |

### 4.2. Hiện vật lịch sử tại commit hồ sơ

| Tệp | Phần dùng đối chiếu | Số lỗi / giới hạn |
|---|---|---|
| docs/6.ProjectDatabase.docx | Bảng và lược đồ lịch sử | — / dùng V72 để kết luận bản hiện tại |
| docs/6.ProjectDatabase_VocabLearning.docx | Bảng và lược đồ lịch sử | — / phiên bản hồ sơ riêng |
| docs/6.ProjectDatabase_capnhat_V58.docx | Mốc lược đồ V58 | — / trước V72 |
| docs/9.ProjectTestReport_Sprint1.xlsx | Workbook báo cáo Sprint 1 lịch sử | — / bản chính là Test Report Drive |
| docs/10.ProjectSprintBacklog_Sprint1.xlsx | Workbook phân công Sprint 1 lịch sử | — / bản chính là Sprint Backlog Drive |

## 5. Mâu thuẫn chéo và câu hỏi phản biện

### 5.1. Số liệu cần thống nhất

| Sprint hồ sơ | Khoảng kế hoạch | Buổi kiểm lại / chênh ngày | Họp tổng kết / chênh ngày | Giờ ghi nhận / ước tính | Ca lịch sử | Ca rà soát (đạt / lỗi / chưa chạy / chặn) |
|---|---|---|---|---:|---:|---|
| 1 | 28/09–17/10 | 29/10 / 12 | 30/10 / 13 | 221 / 219 | 266 | 7 (3 / 0 / 3 / 1) |
| 2 | 18/10–04/11 | 14/11 / 10 | 15/11 / 11 | 206 / 204 | 193 | 8 (6 / 0 / 1 / 1) |
| 3 | 05/11–20/11 | 28/11 / 8 | 30/11 / 10 | 212 / 209 | 220 | 6 (1 / 0 / 3 / 2) |
| Tổng | — | — | — | 639 / 632 | 679 | 21 (10 / 0 / 7 / 4) |

Nguồn là Sprint Backlog, Test Report, ba Test Case và các biên bản 24/25, 34/35, 46/47. Số 679 gồm 669 Passed, 9 Failed, 1 Blocked theo trạng thái cuối nguồn. Các đơn vị đếm workbook, JUnit, Node và Playwright cần giữ riêng.

### 5.2. Câu hỏi phản biện

1. Runner nào đã sinh 12/12 Playwright và Passed cho Excel? Bản lưu, lệnh, log, trace và xác nhận 30 dòng thống kê nằm ở đâu?
2. Một thẻ có hai tiến độ độc lập thế nào? Quên/Khó/Nhớ/Dễ xử lý theo trạng thái nào? Khi gửi lại một lượt ôn hai lần, server chốt trạng thái nào?
3. Vì sao DDL còn tên CSV nhưng nhập/xuất Excel? Tệp hai sheet, dòng trống/trùng, tệp quá mức và snapshot hết hạn ảnh hưởng ra sao?
4. Ai duyệt công khai bộ tự tạo, bộ sao chép của người khác và bộ từ nhánh quản trị? Minh chứng quyền và từ chối ở đâu?
5. Free, học thử của khách và thử Premium khác nhau ở điều kiện nào? Giao dịch minh họa là fake, Sandbox hay giao dịch thật? Quyền gói cập nhật theo mốc nào?
6. Ảnh góc phát âm xác nhận bước nào? Có mẫu ghi âm, đầu ra provider, cờ mô phỏng và ca từ chối mic riêng không?
7. Có thể xác nhận 61 ca thiếu người/ngày và 9 Failed lịch sử từ log hoặc phiếu nào? Các ca Sprint 3 ngày 22/10 lấy từ build hoặc thiết kế nào?
8. Vì sao Sprint hồ sơ 1 kết thúc 17/10 nhưng roadmap đặt nội dung/nhập ở S4? Ngày họp tổng kết và ngày tích hợp SRS/Excel khác nhau thế nào?
9. Số 639 giờ lấy từ sổ ghi nào? Dải ngày mang đơn vị gì? Căn cứ chia giờ theo nhóm, đơn giá và chứng từ chi phí ở đâu?
10. Nhóm định đo khả năng ghi nhớ theo chỉ số nào, trong bao lâu và trên nhóm người học nào? Kết quả chạy phần mềm và hiệu quả học cần hai bộ bằng chứng.

## 6. Mã băm và phiên bản tệp đã dùng

SHA-256 tính trên tệp tải từ Drive và các bản nguồn cục bộ đã đọc.

### 6.1. Drive và tài liệu cục bộ dùng bổ sung

| Tệp | Thư mục nguồn | SHA-256 |
|---|---|---|
| [0.Mở đầu.docx](https://drive.google.com/file/d/1fAA0OpV-F4Www3k4pjjmB9AwLf9y119b/view) | 01_Bia_va_loi_dau | `a93ab5aa12084d98ee8269565a9450e7fde49fd5f40f7dde72a0f1d183ba24b9` |
| [Tóm Tắt Nhóm 22(final).docx](https://drive.google.com/file/d/1vGV4Bw69pFdT4tqChErbAUJllCLJot1d/view) | 01_Bia_va_loi_dau | `c20a415b53c7eada576645b0d28a0502e965e9b0e40684bac51055e4e1c512b3` |
| [1. Proposal.docx](https://drive.google.com/file/d/1P8J5Z_QvuqpQ22oBXpzeQ6CxnJ8oVNmh/view) | 02_De_xuat_ke_hoach_yeu_cau | `666708cde8edb70c6618c746afa91fb054274a892065f44e358ae9d6aa689478` |
| [2. Projet_Plan.docx](https://drive.google.com/file/d/1E-GDQntNoFFwItn4WJu0u170zKR__UDA/view) | 02_De_xuat_ke_hoach_yeu_cau | `2ee25362a7f6f2c6fbe3e61a6255229a9bb62f27e23102ed57a8c2491224be7b` |
| [3.ProjectUserStrory.docx](https://drive.google.com/file/d/11DSF6dXfBYG2E3tKL4yG6maz_8fcp6sw/view) | 02_De_xuat_ke_hoach_yeu_cau | `6ad122fa659ee99d72ed7eb364b3594cdecb7c697636d14c2b2d18fd0ff83d5a` |
| [5.ProjectUserInterfaceDesign.docx](https://drive.google.com/file/d/1r1X3E1Obg7-r0lQAnqBrq4pKs2ImrCrd/view) | 03_Thiet_ke | `065a1864151fd93e701575c7ad19c0cac7322b188569d50e9cd6c1f5f9931a2d` |
| [6.ProjectDatabase.docx](https://drive.google.com/file/d/1WzfrikPaiGpZnuOQlo2jThMYVz1X2nMi/view) | 03_Thiet_ke | `6224e50a3bb3f6d022f731e3b53bedbe229dd06fe3e34f12a28a9156b7b9cd19` |
| [7.ProjectTestPlan.docx](https://drive.google.com/file/d/1ItPS85hRz2MVZGnGG0p4gRkWwdA_0F7p/view) | 04_Kiem_thu | `c3bc3c5f89ae4000cbb65cf06841d03c1f0b2ca6a90e1ebf794583075b0b44eb` |
| [8.1.ProjectTestCaseSprint1.xlsm](https://drive.google.com/file/d/12clAH9Mx6__fR-oZXLEbbSIGQ5cDoBod/view) | 04_Kiem_thu | `654df7ca5a52db4b7dfb72300878a537fa26b6cab9a89e2ed3b78505cb82e035` |
| [8.1.ProjectTestCaseSprint2.xlsx](https://drive.google.com/file/d/1XtbX-W9_COhStScGIAS2JNGJ8pJO90nq/view) | 04_Kiem_thu | `99d287f8b18d82e844cb423eafee2d7c484d229c1c3d1bd9a7d2157dfba04dab` |
| [8.1.ProjectTestCaseSprint3.xlsx](https://drive.google.com/file/d/1AlDsCHIe1bv6GCb6I0OBdLv6UX2Ky1jA/view) | 04_Kiem_thu | `70e828fdd6486e33f9e28d84d248e582957f4f8d7826804047be0c389ef49ccb` |
| [9.ProjectTestReport.xlsx](https://drive.google.com/file/d/1DfmBo1JakY8l2de67pT66Zw0b8xDTi5t/view) | 04_Kiem_thu | `65dbe91f7455f732c2ed9c4052f3ee53eb429b33c3754c5d83c11c981ec8b9d9` |
| [10.ProjectSprintBacklog.xlsx](https://drive.google.com/file/d/1SYlee9opk1Gjbkh0QCMnzsB4HkJyiNUt/view) | 05_Sprint_Backlog | `8ef559698671f7e4f35fd1c57ab8a9617ac07bb84de5a16eb6a3a3b2b3a1b927` |
| [11.ProjectMeetingReport.docx](https://drive.google.com/file/d/1Spurq1H5Uc4FppE3VxNGRXFnxxPvYrkq/view) | 06_Quan_ly_va_tong_ket | `dfa083b929be1ece41bd08206af717dbfce90088e71fcd4d3b26e69c61ff1b2d` |
| [12.ProjectConfigurationManagement.docx](https://drive.google.com/file/d/1X0VeOJhRk_iB6kxktDMf1jMBYrUs4CM1/view) | 06_Quan_ly_va_tong_ket | `af5bfdec7dbcc541772c78b9b01bea06d9dc235ba18fc9179ba9f099a4c951d3` |
| [13.ProjectReflection.docx](https://drive.google.com/file/d/1TIeyPLQ5aO0aO77rku7khNk0uAbu00U5/view) | 06_Quan_ly_va_tong_ket | `6a40b726996438a84fc22ae2b4ea5ba48bf0a7833f4a9666dbe7d27d368e1a70` |
| 4.Product-Backlog.docx | Cục bộ / 02_De_xuat_ke_hoach_yeu_cau | `5f7fcb04e943306edba4f12717233da71b961295f46ee45ffbc91f793f26d236` |
| Khoa_ngoai_MySQL_v72.csv | Cục bộ / 03_Thiet_ke | `89ca844bc670ace13b1583367aa4eb0285f508660dc5d0c6199c7ec161f1c193` |
| MySQL_v72_DDL.sql | Cục bộ / 03_Thiet_ke | `b3dce5cb8e0fb1e03844d93ecbaf62cbde839ab333b1e2227a14609ccaec5524` |
| Tu_dien_MySQL_v72.csv | Cục bộ / 03_Thiet_ke | `a51775767a3aaf5351c2b7610702519a03048b7823214247a3db0fdc149c2ca5` |

### 6.2. Bản cục bộ khác với bản Drive

Cùng tên được so theo SHA hoặc ghi rõ khác đuôi. Những cặp còn lại trong thư mục cục bộ và Drive có cùng nội dung byte.

| Tệp cục bộ | Tệp Drive | SHA-256 của bản cục bộ |
|---|---|---|
| 2. Projet_Plan.docx | 2. Projet_Plan.docx | `3b9fc2294ed8b6131050259b0794e2cd632866b2fb9001667939215b6c545dee` |
| 3.ProjectUserStrory.docx | 3.ProjectUserStrory.docx | `4ef1661a34cb31139992da9b352cfadecd8d9f4d7ea8e28d38d2a019cfef3b72` |
| 5.ProjectUserInterfaceDesign.docx | 5.ProjectUserInterfaceDesign.docx | `dd1d73a121e575c1c0356d05aeff36e04ab1c72604162b2402245218f368fd7c` |
| 6.ProjectDatabase.docx | 6.ProjectDatabase.docx | `421ad455fd32276c9ebda71dc725478927ca2fe9039b619d0f190c4dce4d5594` |
| 8.1.ProjectTestCaseSprint1.xlsx | 8.1.ProjectTestCaseSprint1.xlsm | `2d30079125fb6f6aff4f7db1da7313506c12abea80bb778e1769d00ff4f5b1e2` |
| 10.ProjectSprintBacklog.xlsx | 10.ProjectSprintBacklog.xlsx | `6ccf29354d3c805fad0c95ed134225a1b2c5a24f35c6c537873c55e7144dd91f` |
| 12.ProjectConfigurationManagement.docx | 12.ProjectConfigurationManagement.docx | `0b4639f099e916a69a04dabfe59260730854a2af158814be982d8b9c893facdc` |

### 6.3. Mẫu Nhóm 5

| Tệp mẫu | SHA-256 |
|---|---|
| 0.Mở đầu.docx | `e3f4ec50d865ec1c14671281281ffb258d0d636641fec0d7bd04c3e417ba4230` |
| 1. Proposal.docx | `a552af54b2da9fef8e117a56f0ee4e38558e41c226625c9dc5e6c852156ed161` |
| 10.ProjectSprintBacklog.xlsx | `cc2b6ac7183dbcb07c229dc21b1450e8c77a4b93ece6cd844b123d54e158ee31` |
| 11.ProjectMeetingReport.docx | `6412ed1361a5db2c8bf8430293b60c6f9936b479d3e4a80e51b4ba049950683c` |
| 12.ProjectConfigurationManagement.docx | `447db8808c0976d28d100f5be21935e04306cca2948a14385870e893a116e812` |
| 13.ProjectReflection.docx | `9f811f08fdf918d7f8a064e9706ba0acafb90f87aeca40adc1926a73b06f657c` |
| 2. Projet_Plan.docx | `cb75b36925725e51d2bdafd39dc195bbeefbf90252466058bb72c3335f6dad7f` |
| 3.ProjectUserStrory.docx | `205a2439dd155574121ff5ca7626fb4860faa67022cb1e54b262784dbb84b07f` |
| 4.Product-Backlog.docx | `08ea3d461a14f4bac4bd1fdb314bcc9e7c41d5bb1cd5ec0a28786e3c4faceb94` |
| 5.ProjectUserInterfaceDesign.docx | `31b55e5c90f8bddf84cc985220cbb20e4837381adbaa2dceb33a46312094d44d` |
| 6.ProjectDatabase.docx | `882fe2ef415b079af2012b7bec0b5efcc6dc9749851196f49de41994b7c1a4f3` |
| 7.ProjectTestPlan.docx | `9925d9d3421d35337939e69932c2f934daa7d360aebc9cddcdcb6158626f5566` |
| 8.1.ProjectTestCaseSprint1.xlsx | `de8b36cf3bf838a6f8da048221efd2a2c6122d92fc0adf0a58a2d727652aee61` |
| 8.1.ProjectTestCaseSprint2.xlsx | `d912243f63ed45d5406572a0b1bed4c39f7af1aed8c6e5caa3e7e3a1fc86906a` |
| 8.1.ProjectTestCaseSprint3.xlsx | `1b4ebb6fd25f81e9a2877380e1a0b225148efc0edd42b79974068854dd7d2a6c` |
| 9.ProjectTestReport.xlsx | `ba015d79d45860aefd79a5994caf4fd089c9f4c267f04fbd0f6b998b3efc91d7` |
| Bia trong và bia ngoai _Baocao_Tomtat.docx | `8b611e5afc4f43c4c06eb2c52c3106cbf42cfd85d39409699cbc923320365a47` |
| LỜI CAM ĐOAN.docx | `0f185e7f7637dd22c1d044ce66ae85e96322139d641efcc4b8fdfef538bf2793` |
| LỜI CẢM ƠN.docx | `e440b54bd28796d5de81d73c6d58321b828c4fe19ecfde984fc249c13bb9076e` |
| Tóm Tắt Nhóm 5(final).docx | `ce0139391d843eb7024bce86659b983735baa819b9d10cab6082bff8f446e372` |

