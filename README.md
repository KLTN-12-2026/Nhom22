<div align="center">

<img src="frontend/public/app-icon.svg" alt="VocabLearning" width="96">

# VocabLearning

**Học từ vựng tiếng Anh, ôn đúng lúc sắp quên.**

Nền tảng web dành cho người Việt học từ vựng Giao tiếp và TOEIC với ôn tập ngắt quãng hai chiều, luyện tập đa dạng và trợ lý AI.

[![CI](https://github.com/KLTN-12-2026/Nhom22/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/KLTN-12-2026/Nhom22/actions/workflows/ci.yml)
![Java 21](https://img.shields.io/badge/Java-21-orange)
![Spring Boot 4](https://img.shields.io/badge/Spring%20Boot-4-6DB33F)
![Next.js 16](https://img.shields.io/badge/Next.js-16-black)
![MySQL 8.4](https://img.shields.io/badge/MySQL-8.4-4479A1)

[Tính năng](#tính-năng) · [Giao diện](#giao-diện) · [Kiến trúc](#kiến-trúc) · [Bắt đầu nhanh](#bắt-đầu-nhanh) · [Tài liệu](#tài-liệu)

<img src="docs/images/trang-chu.png" alt="Trang chủ VocabLearning" width="900">

</div>

## Tính năng

### Dành cho người học

| | |
|---|---|
| **Ôn tập ngắt quãng** | Thuật toán `SM2-VN`, lịch riêng cho hai chiều Anh → Việt và Việt → Anh |
| **Kế hoạch mỗi ngày** | Lộ trình theo số phút bạn có, ưu tiên thẻ quá hạn, chia nhỏ lịch ôn khi nghỉ nhiều ngày |
| **Luyện tập** | Chọn nghĩa, chọn từ, ghép từ, điền chỗ trống, nghe viết và nhiều dạng khác |
| **Sổ tay từ khó** | Tự gom từ hay sai để luyện lại |
| **Trợ lý AI** | Tạo thẻ từ văn bản, giải thích theo ngữ cảnh, sửa câu, hội thoại |
| **Phát âm** | Giọng đọc mẫu và chấm phát âm |
| **Bộ thẻ và thư viện** | Tự tạo, nhập/xuất Excel, sao chép bộ mẫu, chia sẻ công khai có kiểm duyệt |
| **Động lực** | Chuỗi ngày học, thử thách tuần, bảng xếp hạng, huy hiệu |
| **Gói dịch vụ** | Free, Pro, Premium, thanh toán qua VNPay |

### Dành cho quản trị viên

- Duyệt nội dung công khai, xử lý báo cáo vi phạm và phiếu hỗ trợ.
- Quản lý tài khoản, vai trò, bộ mẫu, chủ đề, huy hiệu và thử thách.
- Quản lý gói, giao dịch, ưu đãi, mã khuyến mãi; xuất báo cáo doanh thu ra Excel.
- Theo dõi tác vụ nền, dịch vụ ngoài và nhật ký thao tác.

## Giao diện

<table>
<tr>
<td width="50%"><img src="docs/images/hom-nay.png" alt="Kế hoạch học hôm nay"><br><sub><b>Hôm nay:</b> lộ trình ôn tập, chuỗi ngày và mục tiêu</sub></td>
<td width="50%"><img src="docs/images/luyen-tap.png" alt="Chọn dạng bài luyện tập"><br><sub><b>Luyện tập:</b> chọn dạng bài kèm ví dụ minh họa</sub></td>
</tr>
<tr>
<td width="50%"><img src="docs/images/thu-vien.png" alt="Thư viện bộ thẻ"><br><sub><b>Thư viện:</b> lọc theo mục tiêu, chủ đề, trình độ</sub></td>
<td width="50%"><img src="docs/images/quan-tri-doanh-thu.png" alt="Báo cáo doanh thu"><br><sub><b>Quản trị:</b> báo cáo doanh thu (dữ liệu mẫu)</sub></td>
</tr>
</table>

<div align="center">
<img src="docs/images/di-dong.png" alt="Giao diện trên điện thoại" width="280"><br>
<sub>Tương thích màn hình điện thoại</sub>
</div>

## Kiến trúc

```mermaid
flowchart LR
    U[Trình duyệt] --> F[Next.js]
    F -->|/api| B[Spring Boot API]
    B --> M[(MySQL 8.4)]
    B --> R[(Redis)]
    B --> S[(RustFS / S3)]
    B --> E[AI · Giọng nói · VNPay · Google · Email]
```

| Thành phần | Công nghệ |
|---|---|
| Frontend | Next.js 16, React 19, JavaScript, TanStack Query, Zod |
| Backend | Java 21, Spring Boot 4, Spring Security, Spring Data JPA, Flyway |
| Dữ liệu | MySQL 8.4, Redis (phiên đăng nhập, bộ đệm), RustFS (tệp, giao thức S3) |
| Vận hành | Docker Compose, Nginx, GitHub Actions |
| Kiểm thử | JUnit, Testcontainers, Node test runner, Playwright |

## Bắt đầu nhanh

**Yêu cầu:** Docker Desktop và Node.js 22. JDK 21 chỉ cần khi chạy backend ngoài Docker.

### 1. Backend và dịch vụ phụ trợ

```powershell
Copy-Item backend/k28/.env.example backend/k28/.env
```

```powershell
cd backend/k28; docker compose --profile app up -d --build
```

### 2. Frontend

Mở terminal mới tại thư mục gốc:

```powershell
cd frontend; Copy-Item .env.example .env.local; npm ci; npm run dev
```

Mở [localhost:3000](http://localhost:3000).

### 3. Tài khoản dùng thử

Profile `dev` nạp sẵn dữ liệu mẫu. Mật khẩu chung: `Vocab@12345`.

| Email | Vai trò |
|---|---|
| `admin@vocab.local` | Quản trị viên |
| `an@vocab.local` | Người học, gói Pro |
| `binh@vocab.local` | Người học, gói Premium |
| `chi@vocab.local` | Người học, gói Pro |

> Các tài khoản này chỉ dành cho máy cá nhân. Khi chưa cấu hình khóa thật, AI, giọng nói và thanh toán chạy bằng nhà cung cấp mô phỏng có ghi nhãn. Xem [cách lấy và gắn khóa](huong-dan/05_KHOA_DICH_VU.md).

### Địa chỉ trên máy cá nhân

| Dịch vụ | Địa chỉ |
|---|---|
| Website | http://localhost:3000 |
| API | http://localhost:8080/api/v1 |
| Swagger UI | http://localhost:8080/swagger-ui/index.html |
| Hộp thư kiểm tra (Mailpit) | http://localhost:8025 |
| Lưu trữ tệp (RustFS Console) | http://localhost:9001 |

Dừng backend (dữ liệu vẫn được giữ trong Docker volumes):

```powershell
cd backend/k28; docker compose --profile app down
```

## Kiểm thử

Backend (cần Docker đang chạy):

```powershell
cd backend/k28; .\mvnw.cmd verify
```

Frontend:

```powershell
cd frontend; npm test; npm run lint; npm run build
```

## Cấu trúc dự án

```text
backend/k28/   API Spring Boot, migration, Docker Compose
frontend/      Ứng dụng Next.js
data/          Dữ liệu bộ thẻ (.xlsx) và công cụ nhập
docs/          Phân tích thiết kế, luồng nghiệp vụ, OpenAPI
huong-dan/     Cài đặt, triển khai, vận hành
roadmap/       Kế hoạch và tiến độ
```

## Tài liệu

| Tài liệu | Nội dung |
|---|---|
| [Cài đặt môi trường phát triển](huong-dan/01_CAI_DAT_DEV.md) | Chạy máy dev, tài khoản mẫu |
| [Triển khai production](huong-dan/02_TRIEN_KHAI_PRODUCTION.md) | Docker Compose, Nginx, HTTPS |
| [Vận hành](huong-dan/03_VAN_HANH.md) | Log, health check, sao lưu, kiểm tra tải |
| [Khóa dịch vụ](huong-dan/05_KHOA_DICH_VU.md) | AI, giọng nói, VNPay, Google OAuth |
| [Giới hạn đã biết](huong-dan/04_HAN_CHE_DA_BIET.md) | Phạm vi hiện tại |
| [Phân tích thiết kế hệ thống](docs/PHAN_TICH_THIET_KE_HE_THONG_HOC_TU_VUNG_K28.md) | Yêu cầu, mô hình dữ liệu, kiểm thử |
| [OpenAPI](docs/api/openapi.json) | Đặc tả API |
| [Backend](backend/README.md) · [Frontend](frontend/README.md) | Chi tiết từng phần |

---

<div align="center"><sub>Khóa luận tốt nghiệp · Nhóm 22 · KLTN 12-2026</sub></div>
