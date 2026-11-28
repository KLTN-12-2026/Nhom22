# VocabLearning — Frontend

Ứng dụng web tiếng Việt của VocabLearning, xây dựng bằng Next.js và React. Giao diện cung cấp không gian quản lý bộ thẻ từ vựng, tài khoản cá nhân và thiết lập học tập.

## Yêu cầu

- Node.js 22 LTS và npm.
- Backend VocabLearning đang chạy, mặc định tại `http://localhost:8080`.

## Chạy frontend

Mở terminal trong thư mục `frontend` và thực hiện:

```powershell
Copy-Item .env.example .env.local
npm ci
npm run dev
```

Chỉ cần sao chép file môi trường trong lần thiết lập đầu tiên.

Mở **[VocabLearning](http://localhost:3000)** trên trình duyệt. Khi đăng ký tài khoản trên máy cá nhân, mở [Mailpit](http://localhost:8025) để đọc email xác thực.

## Kết nối backend

File `.env.local` sử dụng các giá trị:

```dotenv
API_URL=http://localhost:8080
NEXT_PUBLIC_API_MOCKING=disabled
```

| Biến | Ý nghĩa |
|---|---|
| `API_URL` | Địa chỉ gốc của backend, không bao gồm `/api/v1` |
| `NEXT_PUBLIC_API_MOCKING` | Đặt `disabled` để sử dụng backend thật |

Frontend gọi `/api/*` trên cùng địa chỉ website. Next.js chuyển tiếp yêu cầu tới backend, giữ cookie phiên đăng nhập và cơ chế CSRF.

Nếu backend chạy ở địa chỉ khác, cập nhật `API_URL` rồi khởi động lại frontend. Khi đổi cổng hoặc địa chỉ website, cập nhật `APP_FRONTEND_URL` ở backend tương ứng.

## Build và chạy

Thiết lập `API_URL` trước khi build, sau đó chạy:

```powershell
npm run build
npm run start
```

Truy cập [localhost:3000](http://localhost:3000). Backend cần tiếp tục chạy để sử dụng các chức năng có dữ liệu và đăng nhập.

## Lệnh thường dùng

| Lệnh | Chức năng |
|---|---|
| `npm ci` | Cài đặt thư viện theo file khóa phiên bản |
| `npm run dev` | Chạy môi trường phát triển |
| `npm run build` | Tạo bản build |
| `npm run start` | Chạy bản build |
| `npm run lint` | Kiểm tra quy tắc mã nguồn |
| `npm test` | Chạy kiểm thử |

## Xử lý lỗi kết nối

- **Không tải được dữ liệu:** kiểm tra backend đã chạy và `API_URL` trỏ đúng địa chỉ; mở [Health check](http://localhost:8080/actuator/health/readiness) nếu dùng cổng mặc định.
- **Cổng 3000 đang được sử dụng:** dừng ứng dụng đang chiếm cổng hoặc chạy `npm run dev -- --port 3001`, đồng thời đổi `APP_FRONTEND_URL` của backend thành `http://localhost:3001`.
- **Thay đổi cấu hình chưa có hiệu lực:** dừng frontend bằng `Ctrl+C` rồi chạy lại; nếu dùng bản build, build lại trước khi chạy.

Để dừng frontend, nhấn `Ctrl+C` trong terminal đang chạy.

## Phạm vi đã tích hợp đến B1.12

- Đăng ký, xác thực/gửi lại email, đăng nhập/đăng xuất, quên/đặt lại/đổi mật khẩu và nút Google theo endpoint backend.
- Khởi đầu, hồ sơ, thiết lập học/nhắc học; dùng tên trường và `version` backend. Khi xung đột, tải lại trước khi sửa tiếp.
- Bộ cá nhân: tạo/sửa/xóa, yêu thích; mục tiêu bộ độc lập hồ sơ và có thể bỏ chọn.
- Thẻ: từ, từ loại, IPA, nghĩa, ví dụ/bản dịch, độ khó 1–5, nguồn, nhãn, ảnh và hai vai trò âm thanh. Cảnh báo trùng không chặn lưu.
- Thư viện công khai, phân trang, bộ mẫu; sao chép với key giữ theo người dùng/bộ nguồn khi thử lại hoặc tải lại trang. Bản sao sửa độc lập.
- Quản trị chủ đề/nhãn B1.7 dành cho ADMIN. CSV B1.12 đã mở tại `/bo-the/{id}/nhap-csv`: multipart, ánh xạ, preview, chọn dòng, commit atomic/Idempotency-Key và export blob. Các chức năng học SRS/luyện tập ở giai đoạn sau vẫn chưa mở.

CSV dùng UTF-8/BOM, comma và quote RFC4180; import 1 MB/1000 dòng. Dòng lỗi không chọn được, trùng chỉ cảnh báo. Sau lần gửi commit, khóa selection và lưu key theo user/bộ trong sessionStorage để retry cùng yêu cầu sau reload. Export không chứa media/tiến độ; ô nguy hiểm thêm dấu nháy đơn, không bỏ khi nhập lại. [Hợp đồng CSV](../docs/luong-backend/B1.12-csv.md), [file bệnh viện124 từ](`data/csv/co-gi-trong-benh-vien.csv` (tệp mẫu không còn trong checkout)), [bàn giao chung](../ban-giao-cho%20fe/SPRINT_1_BAO_CAO_BE_BAN_GIAO_CHO_FE.md).

Nhập CSV dùng teal/icon upload, Xuất CSV xanh lá/icon download, token sáng/tối. Thẻ thư viện có cột phải cho media/đọc; tùy chọn ảnh ở bên phải toolbar, mobile media xuống dưới. CSS/mockup dùng cùng nguồn chuẩn qua ui:sync/ui:check.

Âm thanh tải lên không bắt buộc. Nút **Đọc từ / Đọc câu ví dụ** dùng [Web Speech API](https://developer.mozilla.org/en-US/docs/Web/API/SpeechSynthesis), cho chọn Anh-Mỹ, Anh-Anh, Anh-Úc, Anh-Canada hoặc tất cả giọng tiếng Anh. Tự động ưu tiên tên giọng có Natural/Neural, rồi Google, rồi giọng mặc định trong vùng đã chọn; đây là xếp hạng theo metadata, không phải kết quả đo chất lượng. Nếu vùng không có giọng thì dùng giọng tiếng Anh khác có sẵn; lựa chọn giọng cụ thể được ưu tiên. Danh sách và chất lượng phụ thuộc thiết bị; giọng trực tuyến cần mạng. Có tệp âm thanh thì thẻ giữ nút nghe tệp riêng. Không tạo `amTuId`/`amCauId` giả, không đưa giọng trình duyệt lên storage. Chưa tích hợp Azure Speech hoặc dịch vụ TTS có khóa. Kiểm tra tự động không xác nhận chất lượng âm thanh nghe được.

FE và mockup dùng SVG cùng nét, không dùng emoji. Thanh bên desktop có nút thu gọn/mở rộng; trên điện thoại giữ thanh dưới với icon và tên. Màu hành động: xanh dương lưu/tạo/sao chép, xanh dương đậm (`--edit`, #1762ad) sửa, xanh ngọc nghe, đỏ xóa, trung tính điều hướng/hủy. Chữ/icon và trạng thái focus vẫn thể hiện chức năng, không dựa riêng vào màu.

### Mock và kiểm tra

`NEXT_PUBLIC_API_MOCKING=enabled` chỉ mock endpoint nền `GET /api/v1/public/ping` với `{ status, serverTime }`. Auth/nội dung đi tới backend thật; các handler demo cũ không được nạp. Mockup HTML dùng demo riêng và không chứng minh backend đã được kiểm thử. `npm test` dùng Node test runner, không dùng Vitest. `/_ui` chỉ mở ở dev; production trả404.

### Bản xem trước cổng 3100

```powershell
$env:NEXT_DIST_DIR='.next-check/fe011-build'
npm run build
npm run start -- -p 3100
```

Dùng cùng `NEXT_DIST_DIR` khi build/start. Với OAuth/email, backend đặt `APP_FRONTEND_URL=http://localhost:3100`. Upload đi trực tiếp bằng URL ký; cấu hình CORS của bucket phải chứa origin website. Cấu hình local `backend/k28/docker/s3-cors.json` hỗ trợ3000 và3100 (localhost/127.0.0.1); cổng khác cần bổ sung và chạy lại bước cấu hình bucket trong hướng dẫn backend. Đây là CORS storage, không thay quyền ownership của API.

**Hiển thị ảnh:** mặc định bật ở đầu danh sách thẻ của bộ cá nhân và thư viện. Tắt thì chỉ tải ảnh khi bấm **Xem ảnh**; bật thì ảnh gần vùng đang xem tự tải qua endpoint media đúng quyền. Lựa chọn được nhớ trên trình duyệt, không thêm trường vào thiết lập tài khoản của BE. Hàng nút tự xuống dòng để không bị cắt trên màn hình nhỏ.

## Trang chờ backend

Các trang `/thanh-toan-goi`, `/thanh-toan-ket-qua`, `/thanh-toan-lich-su` và `/quan-tri/thanh-toan` đã nối API billing. Mua gói tạo đơn qua backend và chuyển tới `paymentUrl`; trang kết quả đọc trạng thái máy chủ, kiểm tra lại mỗi 3 giây khi chờ xác nhận. Lịch sử có phân trang và mở biên nhận HTML từ API. Quản trị đọc toàn bộ các trang giao dịch/gói người dùng, lọc và xuất CSV trên dữ liệu nhận được; lưu cấu hình kèm `version`, gặp 409 phải tải lại. Quản trị và lịch sử làm mới mỗi 30 giây và khi quay lại cửa sổ; quản trị có nút Làm mới. Hạn mức AI/ảnh không thuộc API sửa gói nên không xuất hiện trong biểu mẫu này. Không dùng fixture hoặc sessionStorage thanh toán. Backend và cấu hình cổng thanh toán phải chạy đúng; kiểm tra sandbox trước khi sử dụng thực tế.

Các trang đã có mã nhưng gọi endpoint backend chưa tồn tại (phiên học, luyện tập, sổ tay, thống kê, `/decks/{id}/progress`, quản trị tài khoản/bộ mẫu/nhật ký; thuộc B2.3–B2.11) được che bởi `FeatureGate` (danh sách `FUTURE` trong `src/components/layout/FeatureGate.js`) và ẩn khỏi điều hướng `AppShell`. Khi backend xong bước tương ứng, gỡ route khỏi `FUTURE`. Trang `/hoc` và `/hoc-phien` dùng `trangThai` `CHUA_TRA_LOI`/`DA_TRA_LOI` và chưa gửi `cheDo` (thuộc B2.6).

## Đồng bộ giao diện

Giữ phong cách giấy và logo cũ; nút chuyển sáng/tối nằm trên thanh đầu trang,
lưu lựa chọn trong trình duyệt. Các màu nút theo chức năng: indigo (chính),
vàng (bắt đầu học), xanh dương đậm (sửa), teal (media), trái tim đỏ (yêu thích), đỏ rượu (nguy hiểm).

CSS dùng chung và biểu tượng do frontend/scripts/sync-ui.mjs đồng bộ sang mockups/shared.
Sau sửa giao diện chạy `npm run ui:sync`, kiểm tra bằng `npm run ui:check`.
Nguồn yêu cầu hiện hành: design/YEU_CAU_GIAO_DIEN.md.

Thiết lập học có vùng giọng, danh sách giọng tiếng Anh, tốc độ và nghe thử; lưu riêng trên trình duyệt bằng `vocab:speech`. Thiết lập cũ vẫn được đọc, tốc độ mặc định mới là 1×. Runtime `public/speech.js` dùng chung FE và mockup, chờ danh sách giọng tối đa 8 giây qua `voiceschanged` và polling, hủy cả lượt chờ khi đổi/dừng đọc; thông báo lỗi nếu không tìm được giọng. Nghe thử không thay đổi thiết lập đã lưu. Không thêm thư viện bọc Web Speech vì chúng không cung cấp thêm giọng.
Tên linh vật sửa trong bảng tương tác, tối đa 24 ký tự, lưu bằng `vocab:mascot:name`. Nút giao diện chọn Sáng / Tối / Theo thiết bị, lưu `vocab:theme`; chế độ tự động theo thay đổi của hệ thống.

Linh vật hỗ trợ kéo bằng chuột/cảm ứng, Alt + phím mũi tên và đặt lại góc mặc định. Vị trí tương đối lưu trong `vocab:mascot:position`, giới hạn trong viewport và được căn lại khi đổi kích thước màn hình.

## Giới hạn đã biết

- Đếm ngược 429 (`useCooldown`) dùng header `Retry-After` của BE (giây); thiếu header thì mặc định 60 giây.
- Onboarding (`/bat-dau`) gọi tuần tự 3 PUT/PATCH, không nằm trong một giao dịch; bước đã xong được ghi nhớ nên bấm gửi lại chỉ lặp phần còn lỗi (thiết lập học ghi sau cùng).
- `tests/contract-server.mjs` là fixture thủ công, không script nào gọi; không có `test:contract` hay Playwright.

## Xóa tài khoản (UI44)

`/ca-nhan/du-lieu` triển khai giao diện từ `mockups/dot3/ca-nhan-du-lieu.html`, có lối vào trong tab tài khoản, menu cài đặt và trang Bảo mật. Người dùng đọc phạm vi xử lý, tích xác nhận rồi nhập lại email và mật khẩu hiện tại. Tài khoản chỉ dùng Google và chưa đặt mật khẩu để trống; `/me` hiện chưa trả cờ cho biết đã có mật khẩu, nên việc kiểm tra bắt buộc do backend quyết định.

Trang gọi `POST /api/v1/me/deletion-requests` qua cookie/CSRF thật. Lỗi email/mật khẩu hiện tại trường; lỗi 422 quản trị viên cuối và lỗi kết nối hiện trong hộp xác nhận. Không tự gửi lại yêu cầu xóa khi lỗi mạng, khóa thao tác gửi trùng và đóng hộp trong lúc gửi.

Khi nhận 202, frontend hủy các query đang chạy, đặt lại CSRF và điều hướng tải trang đầy đủ sang `/yeu-cau-xoa-tai-khoan` ngoài layout cần đăng nhập. Điều hướng này bỏ toàn bộ cache tài khoản trong bộ nhớ; không gọi `queryClient.clear()` trên cây giao diện đang bảo vệ để tránh chuyển nhầm về đăng nhập. Chỉ mã, phạm vi, trạng thái và thời điểm yêu cầu được giữ trong sessionStorage để hiển thị biên nhận; không lưu email hay mật khẩu. Trang kết quả không gọi API riêng tư và ghi rõ trạng thái tại thời điểm gửi, chờ email khi xóa hoàn tất. Nếu không đọc được biên nhận, trang hướng dẫn kiểm tra email mà không khẳng định một yêu cầu đã được tạo.

Kiểm tra hợp đồng gửi, lỗi, biên nhận và dọn phiên: `node --test tests/account-deletion.test.mjs`. Đây là kiểm tra giả lập HTTP, không xóa tài khoản thật.

## Kết nối API đợt 3 (17/11/2026)

Đã thay fixture của 9 trang AI/phát âm/gợi ý/bản đồ kỹ năng/tổng kết tuần/thành tích bằng API backend. [Bảng rà soát và giới hạn](../docs/frontend/API_AUDIT_2026-11-17.md). Tác vụ AI được theo dõi theo requestId; lưu thẻ có Idempotency-Key khi retry; phát âm gửi WAV PCM mono 16 kHz/16 bit. Không tự tạo điểm hoặc phản hồi mẫu ở frontend. Nếu backend dùng provider fake, giao diện vẫn ghi rõ nguồn mô phỏng theo phản hồi máy chủ.

## Quản trị huy hiệu và thử thách (UI54)

Trang `/quan-tri/dong-luc` bổ sung trở lại UI54 theo yêu cầu mới, có lối vào trong menu quản trị. Hai tab Huy hiệu/Thử thách đọc API quản trị thật, hỗ trợ tạo/sửa, xác nhận bật/tắt và phân trang. Ghi kèm `version`; lỗi xung đột yêu cầu tải lại danh mục. Thử thách đã có tiến độ không được đổi mục tiêu. Không có thao tác cộng điểm thủ công hoặc xóa thành tích.

Cần backend có migration `V34__admin_motivation.sql`; khởi động lại backend sau khi cập nhật mã. [Hợp đồng API và quy tắc](../docs/luong-backend/B3.6a-quan-tri-dong-luc.md). Mockup HTML vẫn là bản demo độc lập, không phải nguồn dữ liệu frontend.


## Tiếp nhận hỗ trợ

Trang `/quan-tri/tiep-nhan-ho-tro` triển khai giao diện từ `mockups/dot3/tiep-nhan-ho-tro.html`,
có lối vào trong nhóm Hằng ngày của menu quản trị. `/tiep-nhan-ho-tro` chuyển tới trang này;
layout quản trị yêu cầu vai trò ADMIN.

Có thống kê, tìm mã/nội dung/tên/email không phân biệt dấu, lọc loại/ưu tiên, sắp xếp,
phân trang 6 phiếu và tab trạng thái đồng bộ URL. Chi tiết có lịch sử, phản hồi tối đa
2000 ký tự, giải quyết/mở lại và đổi ưu tiên. Khi giải quyết phải nhập kết quả xử lý;
lưu lỗi giữ bản nháp và xung đột yêu cầu mở lại phiếu.

Hai trang sử dụng API backend thật qua `src/lib/support-api.js`, cookie đăng nhập và CSRF:

- `/phieu-ho-tro`: `GET /api/v1/support-tickets` lấy phiếu của tài khoản hiện tại;
  `POST /api/v1/support-tickets` tạo phiếu với tiêu đề tối đa 150 và mô tả tối đa 5000 ký tự.
  Bấm tiêu đề phiếu để xem nội dung đầy đủ, trạng thái và toàn bộ lịch sử phản hồi.
- `/quan-tri/tiep-nhan-ho-tro`: `GET /api/v1/admin/support-tickets` lấy danh sách kèm người gửi;
  `POST /api/v1/admin/support-tickets/{id}/respond` gửi phản hồi, trạng thái, ưu tiên và `version`.
  Khi có xung đột phiên bản, đóng chi tiết rồi mở lại trước khi lưu tiếp.

Danh sách tải hết các trang API (100 phiếu/yêu cầu) rồi tìm kiếm, lọc và phân trang trên giao diện.
Hai màn làm mới cache sau khi tạo/xử lý, khi nhận sự kiện SSE, mỗi 30 giây khi đang mở trang và
khi quay lại cửa sổ. Có nút Làm mới để tải thủ công; phản hồi mới cũng cập nhật trong chi tiết học viên đang mở.
Lỗi gửi giữ nguyên nội dung để thử lại. Không dùng localStorage hoặc phiếu mẫu làm nguồn dữ liệu.
Backend cần áp dụng migration `V46__support_tickets.sql` và `V48__support_ticket_notifications.sql`.
Thông báo phản hồi do backend tạo. Mockup HTML vẫn là demo độc lập.

Kiểm tra kết nối HTTP (giả lập phản hồi backend), ánh xạ dữ liệu và quy tắc nhập liệu bằng
`node --test tests/support-api.test.mjs tests/support-admin.test.mjs tests/support-tickets.test.mjs tests/realtime.test.mjs`.
