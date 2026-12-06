# CODEX vòng 9 — sửa lỗi từ `BAO_CAO_TEST_VONG_2.md` (mục 8)

## Quy tắc cho Codex
- Không viết comment trong code/config. Không commit.
- Dùng token CSS sẵn có (`frontend/src/styles/mockup-tokens.css`), không thêm màu/cỡ chữ lẻ.
- Thêm hoặc cập nhật test (`node --test` phía FE).
- Trước khi báo xong: `cd frontend && npm run lint && npm test` đều phải đạt.
- Tick `[x]` vào ô từng việc, ghi chú ngắn ở "Ghi chú của Codex".

---

## Frontend

### F1 · R2-019 🟢 — Ghép từ: không cho chọn trùng nghĩa
- File gợi ý: `frontend/src/app/(app)/luyen-tap-lam-bai/page.js` (khối câu dạng Ghép từ, các ô `select` "Chọn nghĩa…"), logic thuần tách ra `frontend/src/lib/` nếu cần để test; test mới trong `frontend/tests/`.
- Hiện trạng: mỗi `select` liệt kê đủ mọi nghĩa của câu. Chọn cùng một nghĩa cho hai từ chỉ lộ ra khi nộp: `POST /practice/sessions/{id}/submissions` → 400 "Nghĩa không thuộc câu hỏi hoặc bị ghép hai lần".
- Việc: trong mỗi ô, nghĩa đã được chọn ở ô khác thì `disabled` (giữ nguyên nghĩa đang chọn của chính ô đó và tùy chọn "Chọn nghĩa…"); bỏ chọn ở ô này thì nghĩa đó dùng lại được ở ô khác. Không đổi hợp đồng API, không đổi cách nộp.
- Tiêu chí xác nhận:
  - [x] `/luyen-tap-lam-bai` dạng Ghép từ: chọn "đi chạy bộ" ở ô 1 thì ở ô 2–5 tùy chọn đó bị `disabled`; đổi ô 1 sang nghĩa khác thì "đi chạy bộ" dùng lại được.
  - [x] Không còn đường chọn trùng bằng chuột hoặc bàn phím; nộp đủ các cặp khác nhau vẫn ra kết quả bình thường (không 400).
  - [x] Bài đã lưu tạm trên máy (khôi phục sau tải lại) nếu có cặp trùng cũ thì không làm hỏng ô chọn (cặp trùng bị bỏ chọn hoặc giữ ô đầu).
  - [x] Test đơn vị cho hàm tính nghĩa còn khả dụng của từng ô.
- Ghi chú của Codex: Mỗi câu khóa nghĩa đã chọn ở các ô khác và mở lại ngay khi đổi hoặc bỏ chọn. Khi tải lại bản nháp, giữ ô đầu tiên theo thứ tự hiển thị và bỏ các cặp trùng phía sau. API nộp bài giữ nguyên hợp đồng.

## Kiểm chứng vòng 9
- `npm run lint` đạt, 0 lỗi và 18 cảnh báo.
- `npm test` đạt 211/211, gồm 4 ca mới về chọn nghĩa và khôi phục bản nháp.
- `npm run build` đạt.
- Playwright với backend dev xác nhận khóa và mở lại nghĩa, thao tác bằng bàn phím, khôi phục bản nháp và nộp bài trả HTTP 201. Kiểm tra giao diện sáng và tối ở 390, 768 và 1280 px, không cuộn ngang toàn trang.
