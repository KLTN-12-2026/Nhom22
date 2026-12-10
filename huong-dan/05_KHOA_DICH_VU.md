# Lấy và gắn khóa dịch vụ thật

Cập nhật 01/12/2026 (AI văn bản chuyển sang DeepSeek `deepseek-flash`, giọng đọc chuyển sang Azure TTS, bỏ Google Imagen). Hướng dẫn từng bước để chuyển 5 dịch vụ từ bản mô phỏng (`fake`) sang dịch vụ thật, kèm cách kiểm tra và cách xử lý lỗi.

> Giao diện trang quản trị của nhà cung cấp và bảng giá có thể thay đổi. Tên menu ở đây đúng tại thời điểm viết. Nếu khác, tìm theo từ khóa trong ngoặc.

## 0. Tổng quan

| # | Dịch vụ | Dùng cho (bước, màn hình) | Biến bật | Biến khóa | Tốn phí |
|---|---|---|---|---|---|
| 1 | DeepSeek (AI văn bản) | B3.2, B3.3, B3.26, B3.29, B3.30: tạo thẻ (UI29), giải thích ngữ cảnh (UI30), sửa câu (UI31), giải thích câu sai, ôn tập riêng, hội thoại AI, Hỏi Mực | `AI_PROVIDER=deepseek` | `DEEPSEEK_API_KEY` | Có, nạp trước |
| 2 | Azure TTS | B3.4a: phát âm thẻ, bài nghe (UI19, UI24) | `TTS_PROVIDER=azure` | `AZURE_SPEECH_KEY`, `AZURE_SPEECH_REGION` (chung với mục 3) | 0,5 triệu ký tự/tháng miễn phí (F0) |
| 3 | Azure Speech | B3.4b: chấm phát âm (luyện nói) | `SPEECH_PROVIDER=azure` | `AZURE_SPEECH_KEY`, `AZURE_SPEECH_REGION` | Có gói miễn phí F0 |
| 4 | VNPay sandbox | B3.12a: thanh toán gói (UI55) | `PAYMENT_PROVIDER=vnpay` | `VNPAY_TMN_CODE`, `VNPAY_HASH_SECRET` | Không (sandbox) |
| 5 | Google OAuth | B1.x: đăng nhập bằng Google | luôn bật | `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` | Không |

Mỗi dịch vụ bật độc lập. Có thể bật DeepSeek mà vẫn để TTS, chấm phát âm, VNPay ở `fake`. TTS và chấm phát âm dùng chung một khóa Azure nhưng bật riêng (`TTS_PROVIDER`, `SPEECH_PROVIDER`). Tính năng sinh ảnh minh họa bằng Google Imagen đã bỏ (01/12/2026); ảnh thẻ chỉ còn do người học tự tải lên, nên không còn `IMAGE_PROVIDER`, `GOOGLE_AI_API_KEY`, `IMAGEN_MODEL`.

### Quy tắc chung

1. **Nơi ghi khóa:**
   - Dev: `backend/k28/.env`, tạo từ `.env.example`.
   - Production: `backend/k28/.env.prod`, tạo từ `.env.prod.example`.
   - Cả hai đều đã nằm trong `.gitignore`. **Không** ghi khóa vào `application*.yaml`, mã nguồn, Postman, ảnh chụp hay báo cáo.
2. **Bật mà thiếu khóa thì server không khởi động.** Log báo rõ, ví dụ `DEEPSEEK_API_KEY is required when app.ai.provider=deepseek`. Đây là chủ ý để không chạy nhầm bản mô phỏng.
3. **Đổi biến xong phải khởi động lại BE:**
   - Dev: dừng rồi chạy lại `spring-boot:run`.
   - Prod: `docker compose --env-file .env.prod -f docker-compose.prod.yml up -d api`.
4. **Kết quả từ dịch vụ thật có `moPhong: false`.** FE sẽ bỏ nhãn "Mô phỏng". Đây là dấu hiệu nhanh nhất để biết đã bật đúng.
5. **Lộ khóa thì làm ngay:**
   - Thu hồi khóa trên trang nhà cung cấp và tạo khóa mới.
   - Nếu khóa đã lọt vào git, đổi khóa là bắt buộc; xóa lịch sử git là không đủ.
6. **Mỗi người dùng có hạn mức AI theo ngày và theo gói** (`FREE`/`PRO`/`PREMIUM`, bảng `han_muc_dich_vu`). Hạn mức này giới hạn chi phí khi dùng khóa thật. Ngoài ra nên giữ số dư nạp trước ở mức nhỏ (xem từng mục).

Dev không cần nạp biến thủ công. `application.yaml` tự đọc `.env` qua `spring.config.import: optional:file:.env[.properties]`. Chỉ cần sửa `.env` rồi chạy lại:

```bash
./mvnw spring-boot:run -Dspring-boot.run.profiles=dev
```

---

## 1. DeepSeek (AI văn bản)

Một khóa dùng cho mọi tác vụ AI văn bản. BE gọi API tương thích OpenAI của DeepSeek, model `deepseek-flash`.

### 1.1 Lấy khóa

1. Vào <https://platform.deepseek.com> và đăng nhập (tạo tài khoản nếu chưa có).
2. **Nạp tiền:**
   - Vào **Top up** và nạp trước (prepaid). Vài USD đủ cho demo vì `deepseek-flash` rẻ.
   - Hết số dư thì mọi lệnh gọi trả `402 Insufficient Balance`.
3. **Tạo khóa:** vào **API keys → Create new API key**, đặt tên `vocab-learning`.
4. Sao chép khóa dạng `sk-...` ngay. Trang chỉ hiện khóa **một lần**.

### 1.2 Gắn vào hệ thống

```dotenv
AI_PROVIDER=deepseek
DEEPSEEK_API_KEY=sk-...
DEEPSEEK_MODEL=deepseek-flash
```

| Biến | Mặc định | Ghi chú |
|---|---|---|
| `DEEPSEEK_MODEL` | `deepseek-flash` | Tên cũ `deepseek-v4-flash` vẫn được nhận nhưng đã ngừng; `deepseek-v4-pro` mạnh hơn và đắt hơn |
| `DEEPSEEK_BASE_URL` | `https://api.deepseek.com` | Chỉ đổi khi dùng proxy tương thích |

Cấu hình cố định trong `application.yaml`: `temperature 0.2`, `max-output-tokens 8000` (gửi thành `max_tokens`), connect timeout 5s, read timeout 90s.

Mỗi lệnh gọi gửi:

- `thinking: {type: disabled}`: tắt chế độ suy luận (mặc định của `deepseek-flash` là bật) để trả nhanh, rẻ và để `temperature` có hiệu lực.
- `response_format: {type: json_object}`: DeepSeek không hỗ trợ `json_schema`, nên BE nối JSON Schema của từng tác vụ vào chỉ dẫn hệ thống; BE vẫn tự kiểm cấu trúc, sai thì `SAI_SCHEMA`.

### 1.3 Kiểm tra

1. **Kiểm khóa trước, không qua BE.** Lệnh này trả danh sách model nếu khóa đúng (phải thấy `deepseek-flash`):
   ```bash
   curl -s https://api.deepseek.com/models -H "Authorization: Bearer $DEEPSEEK_API_KEY"
   ```
   Xem số dư: `curl -s https://api.deepseek.com/user/balance -H "Authorization: Bearer $DEEPSEEK_API_KEY"`.
2. **Khởi động BE.** Log không có `IllegalStateException`.
3. **Thử tạo thẻ:**
   - Đăng nhập `an@vocab.local` và vào UI29 `/ai-xuong-the`.
   - Hoặc gọi thẳng `POST /api/v1/ai/card-drafts` với một đoạn văn ngắn.
   - Hỏi `GET /api/v1/ai/requests/{id}` đến khi `trangThai = HOAN_TAT`.
   - Kết quả phải có `moPhong: false` và `nhaCungCap: "deepseek"`.
4. **Thử thêm** giải thích ngữ cảnh (UI30) và sửa câu (UI31), kiểm như bước 3.
5. **Ghi kết quả:** tick B3.2, B3.3 trong `roadmap/TienDoDuKien_backend.md`, có ngày và model đã dùng.

### 1.4 Lỗi thường gặp

| Hiện tượng | Mã lỗi trong `yeu_cau_ai.ma_loi` | Nguyên nhân | Cách xử lý |
|---|---|---|---|
| Lỗi ngay | `NCC_XAC_THUC` | 401/403: khóa sai hoặc bị thu hồi | Tạo khóa mới |
| Lỗi ngay | `NCC_HET_SO_DU` | 402: hết số dư | Nạp thêm tiền |
| Thử lại nhiều lần rồi lỗi | `NCC_GIOI_HAN` | 429: vượt giới hạn tốc độ/đồng thời | Chờ rồi gửi lại |
| Lỗi ngay | `NCC_TU_CHOI` | 400/422: tên model sai hoặc tham số không hợp lệ | Đổi `DEEPSEEK_MODEL` về `deepseek-flash` |
| Lỗi ngay | `SAI_SCHEMA` | Model trả JSON sai cấu trúc hoặc bị cắt cụt (`finish_reason = length`) | Hiếm; thử lại |
| Lỗi ngay | `NCC_TU_CHOI_ND` | Bộ lọc an toàn chặn (`finish_reason = content_filter`) | Đổi đoạn văn đầu vào |
| Thử lại | `NCC_RONG` | DeepSeek trả nội dung rỗng ở chế độ JSON | Tự thử lại |
| Thử lại | `NCC_LOI_5XX`, `KET_NOI` | DeepSeek lỗi, quá tải (503) hoặc mạng | Tự thử lại tối đa 3 lần, giãn cách 5s→5 phút |

Xem lỗi: Admin → UI51 "Dịch vụ", hoặc `GET /api/v1/ai/history` của người dùng.

---

## 2. Azure TTS (giọng đọc mẫu)

Từ 01/12/2026 giọng đọc mẫu dùng **Azure Speech** với **cùng khóa** của chấm phát âm (mục 3). Gói F0 có 0,5 triệu ký tự giọng neural miễn phí mỗi tháng; mỗi từ/câu chỉ gọi một lần rồi lưu cache, nên quy mô demo không tốn tiền. OpenAI TTS vẫn dùng được nếu muốn (mục 2.5).

### 2.1 Lấy khóa

Dùng chung `AZURE_SPEECH_KEY` và `AZURE_SPEECH_REGION` lấy ở mục 3.1. Không cần tạo tài nguyên mới.

### 2.2 Gắn vào hệ thống

```dotenv
TTS_PROVIDER=azure
AZURE_SPEECH_KEY=<KEY 1>
AZURE_SPEECH_REGION=southeastasia
AZURE_TTS_VOICE=en-US-AvaNeural
```

| Biến | Mặc định | Ghi chú |
|---|---|---|
| `AZURE_TTS_VOICE` | `en-US-AvaNeural` | Giọng neural en-US, khớp IPA giọng Mỹ và chấm phát âm `en-US`. Có thể dùng `en-US-JennyNeural`, `en-US-AndrewNeural`. Không dùng giọng HD/Dragon vì không nằm trong mức miễn phí. Phải có dạng `xx-XX-TenNeural`, sai thì BE không khởi động |

- **Endpoint BE gọi:** `POST https://<region>.tts.speech.microsoft.com/cognitiveservices/v1`.
- **Header:** `Ocp-Apim-Subscription-Key`, `Content-Type: application/ssml+xml`, `X-Microsoft-OutputFormat: audio-24khz-48kbitrate-mono-mp3`, `User-Agent`.
- **Thân:** SSML `<speak xml:lang="en-US"><voice name="...">văn bản</voice></speak>`, văn bản đã thoát ký tự XML.
- Connect timeout 5s, read timeout 20s. Bật mà thiếu khóa thì log báo `AZURE_SPEECH_KEY is required when app.tts.provider=azure`.
- **Cache:** khóa cache gồm nhà cung cấp, định dạng, giọng, ngôn ngữ, phiên bản `tts-v1`. Đổi từ OpenAI sang Azure hay đổi giọng thì tự tạo âm thanh mới, không lẫn bản cũ.

### 2.3 Kiểm tra

1. **Kiểm khóa trước, không qua BE.** Lệnh này tạo tệp `test.mp3` nghe được nếu khóa và vùng đúng:
   ```bash
   curl -s -o test.mp3 -w "%{http_code}\n" -X POST "https://southeastasia.tts.speech.microsoft.com/cognitiveservices/v1" -H "Ocp-Apim-Subscription-Key: $AZURE_SPEECH_KEY" -H "Content-Type: application/ssml+xml" -H "X-Microsoft-OutputFormat: audio-24khz-48kbitrate-mono-mp3" -H "User-Agent: vocab-learning" --data "<speak version='1.0' xml:lang='en-US'><voice name='en-US-AvaNeural'>receipt</voice></speak>"
   ```
2. Mở một thẻ chưa có âm thanh và bấm nút loa, tương đương `GET /api/v1/cards/{id}/audio`.
3. Phải nghe được giọng thật (không phải âm "bíp" mô phỏng), `moPhong: false`. Gọi lần 2 phải lấy từ cache, không tốn ký tự.
4. Ghi kết quả: tick B3.4a trong roadmap.

### 2.4 Lỗi thường gặp

| Hiện tượng | Nguyên nhân | Cách xử lý |
|---|---|---|
| 503, log `NCC_TU_CHOI` | 401/403: khóa sai hoặc sai `AZURE_SPEECH_REGION`; 400: tên giọng không tồn tại | So vùng ở trang *Keys and Endpoint*; kiểm tên giọng trong *Voice Gallery* của Speech Studio |
| 503, log `NCC_GIOI_HAN` | 429: F0 hết ký tự trong tháng hoặc gửi quá nhanh | Chờ tháng sau hoặc nâng S0 |
| 503, log `SAI_DINH_DANG` | Azure trả dữ liệu không phải MP3 | Hiếm; kiểm `X-Microsoft-OutputFormat` |

### 2.5 Tùy chọn: OpenAI TTS

Dùng khi không muốn dùng Azure. Cần nạp tiền trước ở <https://platform.openai.com> (Settings → Billing), đặt budget ở Settings → Limits, tạo khóa `sk-proj-...` ở Settings → API keys.

```dotenv
TTS_PROVIDER=openai
OPENAI_API_KEY=sk-proj-...
TTS_MODEL=gpt-4o-mini-tts
TTS_VOICE=alloy
```

`OPENAI_BASE_URL` mặc định `https://api.openai.com/v1`. Thiếu khóa thì log báo `OPENAI_API_KEY is required when app.tts.provider=openai`. Lỗi: 401/403/400 → `NCC_TU_CHOI`, 429 (hết số dư) → `NCC_GIOI_HAN`.

---

## 3. Azure Speech (chấm phát âm)

### 3.1 Lấy khóa

1. Vào <https://portal.azure.com> và đăng nhập.
   - Sinh viên có thể dùng **Azure for Students** (<https://azure.microsoft.com/free/students>), có tín dụng miễn phí và không cần thẻ.
2. **Tạo tài nguyên:**
   - Chọn **Create a resource**, tìm **Speech** (thuộc *Azure AI services*), rồi **Create**.
3. **Điền thông tin:**

   | Trường | Giá trị |
   |---|---|
   | Subscription | Gói của bạn (ví dụ *Azure for Students*) |
   | Resource group | Tạo mới `vocab-rg` |
   | Region | **Southeast Asia** (giá trị biến: `southeastasia`) |
   | Name | `vocab-speech` (tên duy nhất toàn cầu) |
   | Pricing tier | **Free F0**: giới hạn giờ âm thanh mỗi tháng, đủ cho demo. **Standard S0** khi cần nhiều hơn |

4. Bấm **Review + create**, rồi **Create**, rồi **Go to resource**.
5. Vào **Resource Management → Keys and Endpoint**:
   - Sao chép **KEY 1**.
   - Ghi lại **Location/Region**, ví dụ `southeastasia`.
   - Có 2 khóa để đổi khóa không gián đoạn: dùng KEY 2 trong lúc tạo lại KEY 1.

Mỗi subscription chỉ được một tài nguyên F0 cho Speech. Nếu nút F0 bị mờ thì đã có một tài nguyên F0 khác.

### 3.2 Gắn vào hệ thống

```dotenv
SPEECH_PROVIDER=azure
AZURE_SPEECH_KEY=<KEY 1>
AZURE_SPEECH_REGION=southeastasia
```

- **Vùng:** chỉ chữ thường và số, đúng tên vùng của tài nguyên (`southeastasia`, `eastasia`, `japaneast`...). Sai định dạng thì BE không khởi động; sai vùng thì lỗi 401.
- **Endpoint BE gọi:** `https://<region>.stt.speech.microsoft.com/speech/recognition/conversation/cognitiveservices/v1?language=en-US&format=detailed`.
- **Header:** `Ocp-Apim-Subscription-Key` và `Pronunciation-Assessment`.
- **Âm thanh gửi đi:** WAV PCM, ngôn ngữ `en-US`, dài 0,3–15 giây, tối đa 512 KB. FE đã ghi âm đúng định dạng này.

### 3.3 Kiểm tra

1. **Kiểm khóa trước, không qua BE.** Kết quả `200` và một chuỗi token dài là khóa đúng:
   ```bash
   curl -s -o /dev/null -w "%{http_code}\n" -X POST "https://southeastasia.api.cognitive.microsoft.com/sts/v1.0/issueToken" -H "Ocp-Apim-Subscription-Key: $AZURE_SPEECH_KEY" -H "Content-Length: 0"
   ```
2. **Khởi động BE**, rồi vào màn luyện nói và đọc một từ, tương đương `POST /api/v1/pronunciation/assessments` (multipart).
3. **Xem kết quả:**
   - Gọi `GET /api/v1/pronunciation/assessments/{id}`.
   - Phải có điểm thật (độ chính xác, trôi chảy, hoàn chỉnh) và `moPhong: false`.
   - Nói sai rõ ràng thì điểm phải thấp. Bản mô phỏng luôn trả điểm cố định.
4. **Ghi kết quả:** tick B3.4b trong roadmap.

### 3.4 Lỗi thường gặp

| Hiện tượng | Nguyên nhân | Cách xử lý |
|---|---|---|
| `NCC_XAC_THUC` / 401 | Khóa sai, hoặc khóa đúng nhưng sai `AZURE_SPEECH_REGION` | So vùng ở trang *Keys and Endpoint* |
| `NCC_GIOI_HAN` / 429 | F0 hết giờ âm thanh trong tháng, hoặc vượt số request đồng thời | Chờ tháng sau hoặc nâng lên S0 |
| "Không nghe thấy giọng nói" | `RecognitionStatus` là `NoMatch` / `InitialSilenceTimeout` | Thu lại gần micro hơn; kiểm tra file không rỗng |
| `SAI_DINH_DANG` | Âm thanh không phải WAV PCM | Kiểm tra bộ ghi âm FE |

---

## 4. VNPay sandbox (thanh toán)

Sandbox dùng tiền ảo và thẻ test, không mất phí. Production cần hợp đồng với VNPay và **không** nằm trong phạm vi đồ án.

### 4.1 Lấy khóa

1. **Đăng ký merchant test:**
   - Vào [form đăng ký merchant sandbox](https://pay.vnpaytest.vn/dev-registration) và điền thông tin. Địa chỉ `sandbox.vnpayment.vn/devreg/` chuyển hướng đến form này.
   - Form có 4 ô: tên website, địa chỉ website, email, **IPN URL**. Chạy tunnel (mục 4.2) trước để có URL IPN, vì form khai IPN ngay lúc đăng ký. Email phải là email thật.
   - VNPay gửi email kích hoạt; mở link trong 15 phút.
2. **Đọc email thông tin tích hợp** (gửi sau khi kích hoạt; kiểm tra cả thư rác). Email có:

   | Thông tin | Gắn vào |
   |---|---|
   | Mã website `vnp_TmnCode` (8 ký tự) | `VNPAY_TMN_CODE` |
   | Chuỗi bí mật `vnp_HashSecret` (32 ký tự) | `VNPAY_HASH_SECRET` |
   | URL thanh toán `https://sandbox.vnpaytest.vn/paymentv2/vpcpay.html` | `VNPAY_PAY_URL` (đã là mặc định) |
   | Thẻ test NCB `9704198526191432198`, `NGUYEN VAN A`, `07/15`, OTP `123456` | Dùng khi thử thanh toán |

3. **URL IPN.** Đây là URL VNPay gọi máy chủ BE để báo kết quả và là bước dễ quên nhất.
   - Khai trong ô IPN URL của form đăng ký. Trang merchant cũ `sandbox.vnpayment.vn/merchantv2` không còn dùng cho tài khoản đăng ký qua form mới. Khi URL tunnel đổi, đăng ký merchant mới với URL mới hoặc gửi `TmnCode` và URL IPN mới tới `kythuatctt@vnpay.vn`.
   - URL: `https://<domain công khai>/api/v1/billing/vnpay/ipn`.
   - URL phải truy cập được từ Internet. `localhost` **không** dùng được.

### 4.2 URL công khai khi chạy dev

IPN cần đi từ Internet vào máy dev. Dùng Cloudflare Tunnel (miễn phí, không cần tài khoản):

```bash
cloudflared tunnel --url http://localhost:8080
```

- Lệnh in ra địa chỉ dạng `https://abc-xyz.trycloudflare.com`.
- Đăng ký URL IPN là `https://abc-xyz.trycloudflare.com/api/v1/billing/vnpay/ipn`.
- Địa chỉ đổi mỗi lần chạy lại, nên phải đăng ký lại IPN. Dùng named tunnel nếu cần địa chỉ cố định.
- Nếu Quick Tunnel trả `429` lúc cấp URL, dùng domain HTTPS của môi trường test hoặc named tunnel. Kiểm tra URL IPN bằng một GET không kèm chữ ký. HTTP `200` với `RspCode: "97"` xác nhận endpoint truy cập được từ Internet.

Return URL **không** cần công khai, vì trình duyệt của người dùng tự chuyển hướng về đó. Dev giữ mặc định `http://localhost:8080/api/v1/billing/vnpay/return`.

### 4.3 Gắn vào hệ thống

Dev (`.env`):

```dotenv
PAYMENT_PROVIDER=vnpay
VNPAY_TMN_CODE=XXXXXXXX
VNPAY_HASH_SECRET=XXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXX
VNPAY_PAY_URL=https://sandbox.vnpaytest.vn/paymentv2/vpcpay.html
VNPAY_RETURN_URL=http://localhost:8080/api/v1/billing/vnpay/return
APP_FRONTEND_URL=http://localhost:3000
```

Production (`.env.prod`):

- Chỉ cần `PAYMENT_PROVIDER`, `VNPAY_TMN_CODE` và `VNPAY_HASH_SECRET`.
- `VNPAY_RETURN_URL` và `APP_FRONTEND_URL` được `docker-compose.prod.yml` tự đặt theo `DOMAIN`.
- URL IPN đăng ký với VNPay: `https://<DOMAIN>/api/v1/billing/vnpay/ipn`. Nginx đã chuyển `/api/` vào BE, và endpoint này mở công khai trong `SecurityConfig`.

Cách hệ thống làm việc với VNPay:

- BE ký tham số bằng **HMAC-SHA512** với `vnp_Version 2.1.0`. Số tiền gửi đi bằng số tiền đã tính ưu đãi và khấu trừ trên BE, nhân 100. Với cổng VNPAY, giá của mỗi chu kỳ và số tiền gửi sang cổng phải từ 5.000 ₫.
- Đơn hết hạn sau 15 phút.
- IPN trả `{"RspCode":"00","Message":"Confirm Success"}` theo chuẩn VNPay. Các mã khác:
  - `01`: không thấy đơn.
  - `02`: đơn đã xác nhận trước đó. VNPay gọi lại thì không cộng gói hai lần.
  - `04`: sai số tiền.
  - `97`: sai chữ ký.
  - `99`: lỗi khác.
- Return URL kiểm chữ ký, mã merchant, mã đơn và số tiền rồi chuyển về FE tại `/thanh-toan-ket-qua?maDon=...` hoặc `?loi=...`. Với VNPAY, chỉ IPN được ghi kết quả và kích hoạt gói. UI57 kiểm tra lại mỗi 2 giây, tối đa 60 giây, rồi cho phép kiểm tra lại thủ công.
- Khi chuyển sang `vnpay`, nên tắt công cụ demo: `BILLING_DEMO_TOOLS=false`.

### 4.4 Kiểm tra

1. Khởi động BE (và tunnel nếu chạy dev).
2. Đăng nhập một tài khoản `FREE` và chọn gói ở UI55, tương đương `POST /api/v1/billing/checkouts`. Kết quả `paymentUrl` phải trỏ tới `sandbox.vnpaytest.vn`.
3. **Trên trang VNPay:**
   - Chọn **Thẻ nội địa và tài khoản ngân hàng**, rồi ngân hàng **NCB**.
   - Nhập thẻ test VNPay công bố:

     | Trường | Giá trị |
     |---|---|
     | Số thẻ | `9704198526191432198` |
     | Tên chủ thẻ | `NGUYEN VAN A` |
     | Ngày phát hành | `07/15` |
     | OTP | `123456` |

4. **Sau khi thanh toán:**
   - Trình duyệt về trang kết quả FE, và `GET /api/v1/billing/transactions/{maDon}` trả trạng thái thành công.
   - Gói người dùng chuyển thành gói vừa mua.
5. **Kiểm IPN:** trên trang merchant sandbox, mở giao dịch và xác nhận IPN đã nhận `00`. Có thể đóng tab VNPAY khi cổng đã báo thành công rồi mở lịch sử để kiểm tra IPN tự cập nhật đơn. Return URL chỉ đưa người dùng về kết quả.
6. **Thử nhánh hủy:** bấm "Hủy giao dịch" trên trang VNPay. Sau khi nhận IPN hủy hợp lệ, đơn chuyển thất bại và gói giữ nguyên.
7. **Ghi kết quả:** tick B3.12a khi đã lưu mã đơn sandbox, thời điểm và bằng chứng IPN `00` cho giao dịch thành công. Loại khóa và chữ ký khỏi bằng chứng.

### 4.5 Lỗi thường gặp

| Hiện tượng | Nguyên nhân | Cách xử lý |
|---|---|---|
| VNPay báo "Sai chữ ký" (code 70) | `VNPAY_HASH_SECRET` sai hoặc thừa khoảng trắng | Sao chép lại từ email và bỏ dấu cách ở cuối |
| VNPay báo "Website chưa được phê duyệt" (code 03/71) | `VNPAY_TMN_CODE` sai | Kiểm tra email đăng ký |
| Trang FE báo `?loi=SAI_CHU_KY` | Return URL bị sửa tham số, hoặc BE dùng secret khác lúc tạo đơn | Khởi động lại BE sau khi đổi secret và tạo đơn mới |
| Thanh toán xong nhưng gói không đổi | IPN chưa tới hoặc chưa được ghi nhận | Kiểm tra URL IPN công khai, lịch sử gửi IPN trên merchant và log BE |
| Báo "Giao dịch đã quá thời gian chờ" | Quá 15 phút | Nếu VNPay đã báo thành công, đối soát mã giao dịch và `vnp_PayDate` trên merchant trước khi thanh toán lại. IPN thành công đến muộn được ghi nhận để đối soát, đơn vẫn hết hạn và gói chưa được cấp. |

---

## 5. Google OAuth (đăng nhập bằng Google)

Đây là OAuth client cho nút "Đăng nhập với Google".

### 5.1 Lấy khóa

1. Vào <https://console.cloud.google.com> và chọn hoặc tạo project `vocab-learning`.
2. **Cấu hình màn hình đồng ý:**
   - Vào **APIs & Services → OAuth consent screen** (giao diện mới: **Google Auth Platform → Branding/Audience**).
   - User type: **External**.
   - App name `VocabLearning`, support email và developer email của bạn.
   - Scopes: chỉ cần `openid`, `.../auth/userinfo.email`, `.../auth/userinfo.profile`. Đây là scope cơ bản nên không cần Google duyệt.
   - Publishing status *Testing*: thêm email tester ở **Test users** (tối đa 100). Chỉ những email này đăng nhập được.
   - Muốn ai cũng đăng nhập được thì bấm **Publish app**.
3. **Tạo client:**
   - Vào **Credentials → Create credentials → OAuth client ID**.
   - Application type: **Web application**, Name: `vocab-web`.
   - **Authorized redirect URIs**, phải khớp từng ký tự:
     - `http://localhost:8080/api/v1/auth/google/callback` (dev)
     - `https://<DOMAIN>/api/v1/auth/google/callback` (production)
   - Authorized JavaScript origins: không cần, vì luồng chạy ở BE.
4. Sao chép **Client ID** (`....apps.googleusercontent.com`) và **Client secret** (`GOCSPX-...`).

### 5.2 Gắn vào hệ thống

```dotenv
GOOGLE_CLIENT_ID=1234567890-xxxx.apps.googleusercontent.com
GOOGLE_CLIENT_SECRET=GOCSPX-...
GOOGLE_REDIRECT_URI=http://localhost:8080/api/v1/auth/google/callback
```

- Production: `GOOGLE_REDIRECT_URI` được compose tự đặt `https://${DOMAIN}/api/v1/auth/google/callback`.
- Dev đang có giá trị giả `dev-google-client-id` để BE khởi động được. Nút Google chỉ chạy khi thay bằng khóa thật.

### 5.3 Kiểm tra

1. Mở FE `/dang-nhap` và bấm **Đăng nhập với Google**. Luồng đi: `/api/v1/auth/google/start` → trang Google → callback.
2. **Đăng nhập bằng email tester chưa có tài khoản.** Sau đó:
   - Hệ thống tạo tài khoản mới và người dùng về FE ở trạng thái đã đăng nhập.
   - `GET /api/v1/me` trả đúng email.
3. **Thử với email đã có tài khoản mật khẩu.** BE không tự gộp: nó báo cần liên kết, người dùng đăng nhập bằng mật khẩu rồi xác nhận liên kết (hạn 10 phút). Lần sau đăng nhập Google vào đúng tài khoản cũ.
4. **Email Google chưa xác minh** thì BE báo `EMAIL_NOT_VERIFIED`.
5. **Ghi kết quả:** ghi vào mục B1 tương ứng trong roadmap.

### 5.4 Lỗi thường gặp

| Hiện tượng | Nguyên nhân | Cách xử lý |
|---|---|---|
| Google báo `redirect_uri_mismatch` | URI đăng ký khác `GOOGLE_REDIRECT_URI` (http/https, cổng, dấu `/` cuối) | Sửa cho khớp tuyệt đối |
| `Access blocked: app has not completed verification` / `403 access_denied` | App đang *Testing* và email không nằm trong Test users | Thêm email tester hoặc Publish app |
| `invalid_client` | Client secret sai hoặc đã bị đặt lại | Tạo secret mới |
| Callback xong nhưng không đăng nhập | Truy cập FE và BE khác host (`127.0.0.1` vs `localhost`), cookie không theo | Dùng thống nhất `localhost` |

---

## 6. Danh sách kiểm tra khi có khóa

| Việc | Lệnh hoặc nơi xem | Đạt khi |
|---|---|---|
| Khóa nằm ngoài git | `git status` không thấy `.env`, `.env.prod` | ✅ |
| BE khởi động | Log không có `IllegalStateException ... is required` | ✅ |
| DeepSeek | UI29 tạo bản nháp | `moPhong: false`, `nhaCungCap: deepseek` |
| Azure TTS | Nút loa trên thẻ mới | Giọng thật `en-US-AvaNeural`, lần 2 lấy cache |
| Azure Speech | Luyện nói một từ | Điểm thay đổi theo cách đọc, `moPhong: false` |
| VNPay | Mua gói bằng thẻ NCB test | Gói đổi, IPN `00` trên trang merchant |
| Google OAuth | Đăng nhập bằng email tester | Vào được; email đã có tài khoản thì phải liên kết, không tạo trùng |
| Giới hạn chi phí | Số dư DeepSeek nhỏ, Azure F0 | Đã đặt |
| Roadmap | `roadmap/TienDoDuKien_backend.md` | Tick B3.2, B3.3, B3.4a, B3.4b, B3.12a có ngày |

Khi demo trước hội đồng mà mạng yếu hoặc hết hạn mức, có thể đặt lại các `*_PROVIDER=fake` và khởi động lại. Giao diện vẫn chạy đủ, kết quả gắn nhãn "Mô phỏng".
