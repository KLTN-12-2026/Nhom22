import json
import sys
from datetime import timedelta

import seed_demo_bulk as b

OWNERS = [e for e in (sys.argv[2:] if len(sys.argv) > 2 else ["huynhgiapho2004@gmail.com", "huynhgiapho1234@gmail.com"])]
OWN_DECKS = [
    ("Từ vựng phỏng vấn xin việc", "Những từ mình hay gặp khi luyện phỏng vấn bằng tiếng Anh.", [
        ("strength", "noun", "điểm mạnh", "My biggest strength is teamwork.", "Điểm mạnh lớn nhất của tôi là làm việc nhóm."),
        ("weakness", "noun", "điểm yếu", "I am working on my weakness in public speaking.", "Tôi đang khắc phục điểm yếu khi nói trước đám đông."),
        ("salary", "noun", "lương", "What salary do you expect?", "Bạn mong muốn mức lương bao nhiêu?"),
        ("deadline", "noun", "hạn chót", "I always finish tasks before the deadline.", "Tôi luôn hoàn thành việc trước hạn chót."),
        ("promotion", "noun", "sự thăng chức", "She got a promotion last year.", "Cô ấy được thăng chức năm ngoái."),
        ("reliable", "adjective", "đáng tin cậy", "My manager says I am reliable.", "Quản lý nói tôi là người đáng tin cậy.")]),
    ("Đi du lịch Đà Lạt", "Từ vựng cho chuyến đi Đà Lạt cuối tuần.", [
        ("pine", "noun", "cây thông", "The hills are covered with pine trees.", "Những ngọn đồi phủ đầy cây thông."),
        ("foggy", "adjective", "có sương mù", "It is foggy early in the morning.", "Sáng sớm trời có sương mù."),
        ("homestay", "noun", "nhà nghỉ nhà dân", "We booked a cozy homestay.", "Chúng tôi đặt một homestay ấm cúng."),
        ("strawberry", "noun", "dâu tây", "We picked strawberries at the farm.", "Chúng tôi hái dâu tây ở nông trại."),
        ("waterfall", "noun", "thác nước", "The waterfall is beautiful in the rainy season.", "Thác nước rất đẹp vào mùa mưa.")]),
    ("Tiếng Anh cho lập trình viên", "Từ vựng hay gặp khi đọc tài liệu kỹ thuật.", [
        ("deploy", "verb", "triển khai", "We deploy the app every Friday.", "Chúng tôi triển khai ứng dụng mỗi thứ Sáu."),
        ("bug", "noun", "lỗi phần mềm", "I fixed a bug in the login page.", "Tôi đã sửa một lỗi ở trang đăng nhập."),
        ("repository", "noun", "kho mã nguồn", "Clone the repository first.", "Hãy sao chép kho mã nguồn trước."),
        ("refactor", "verb", "tái cấu trúc mã", "Let's refactor this function.", "Hãy tái cấu trúc hàm này."),
        ("latency", "noun", "độ trễ", "The latency is too high.", "Độ trễ quá cao."),
        ("query", "noun", "truy vấn", "This query is slow.", "Truy vấn này chạy chậm.")]),
]


def swap_password(email):
    row = b.mysql(f"SELECT id, COALESCE(password_hash,'') FROM nguoi_dung WHERE email={b.q(email)}")
    if not row:
        return None
    uid, old = int(row[0][0]), row[0][1]
    b.mysql(f"UPDATE nguoi_dung SET password_hash={b.q(b.PW_HASH)} WHERE id={uid};")
    return uid, old


def restore_password(uid, old):
    b.mysql(f"UPDATE nguoi_dung SET password_hash={'NULL' if old == '' else b.q(old)} WHERE id={uid};")


def owner_person(uid, email, c):
    decks = [int(r[0]) for r in b.mysql(f"SELECT id FROM bo_the WHERE chu_so_huu_id={uid} AND xoa_at IS NULL")]
    name = b.mysql(f"SELECT ten_hien_thi FROM nguoi_dung WHERE id={uid}")[0][0]
    return {"id": uid, "email": email, "name": name, "kind": "CHAM", "plan": "PREMIUM", "joined": 75, "skill": 0.84,
            "new_per_day": 12, "trinh_do": "TRUNG_CAP", "muc_tieu": "TOEIC", "phut": 20, "annual": False, "client": c, "decks": decks}


def ensure_premium(p):
    if b.mysql(f"SELECT COUNT(*) FROM giao_dich_thanh_toan WHERE ma_don LIKE 'SEED-{p['id']}-%'")[0][0] != "0":
        return
    b.seed_billing([dict(p, plan="PREMIUM", joined=150)])


def more_decks(p, want):
    lib = p["client"].call("GET", "/api/v1/library/decks?nguon=MAU&size=100")["items"]
    have = {int(r[0]) for r in b.mysql(f"SELECT bo_nguon_id FROM bo_the WHERE chu_so_huu_id={p['id']} AND bo_nguon_id IS NOT NULL AND xoa_at IS NULL")}
    picks = [d for d in lib if int(d["id"]) not in have and (d.get("soThe") or 0) >= 40][:want]
    for d in picks:
        try:
            r = p["client"].call("POST", f"/api/v1/decks/{d['id']}/copy", headers={"Idempotency-Key": f"owner-{p['id']}-{d['id']}"})
            p["decks"].append(int(r["id"]))
        except RuntimeError as e:
            print("copy bỏ qua:", str(e)[:160])


def own_decks(p):
    made = []
    for i, (ten, mo_ta, cards) in enumerate(OWN_DECKS):
        if b.mysql(f"SELECT COUNT(*) FROM bo_the WHERE chu_so_huu_id={p['id']} AND ten={b.q(ten)} AND xoa_at IS NULL")[0][0] != "0":
            continue
        d = p["client"].call("POST", "/api/v1/decks", {"ten": ten, "moTa": mo_ta, "trinhDo": "TRUNG_CAP", "quyenTruyCap": "RIENG_TU"})
        for tu, loai, nghia, vd, dich in cards:
            p["client"].call("POST", f"/api/v1/decks/{d['id']}/cards", {"tu": tu, "tuLoai": loai, "nghiaVi": nghia, "viDuEn": vd, "dichVi": dich})
        made.append(int(d["id"]))
    return made


def ask_publish(c, deck_id, msg):
    try:
        c.call("POST", f"/api/v1/decks/{deck_id}/publish-requests", {"loiNhan": msg, "guiDuyet": True})
        return True
    except RuntimeError as e:
        print("xin công khai bỏ qua:", str(e)[:160])
        return False


def admin_queue():
    demo = b.mysql(f"SELECT id, email FROM nguoi_dung WHERE email LIKE '%@{b.DOMAIN}' AND email <> 'hocvien@{b.DOMAIN}' ORDER BY id")
    done = int(b.mysql(f"SELECT COUNT(*) FROM yeu_cau_cong_khai y JOIN nguoi_dung u ON u.id=y.nguoi_gui_id WHERE u.email LIKE '%@{b.DOMAIN}'")[0][0])
    pub = 0
    if done == 0:
        for uid, email in demo[:16]:
            c = b.Client(email).login()
            p = {"id": int(uid), "client": c}
            ten, mo_ta, cards = OWN_DECKS[int(uid) % len(OWN_DECKS)]
            d = c.call("POST", "/api/v1/decks", {"ten": f"{ten} của tôi", "moTa": mo_ta, "trinhDo": "CO_BAN", "quyenTruyCap": "RIENG_TU"})
            for tu, loai, nghia, vd, dich in cards:
                c.call("POST", f"/api/v1/decks/{d['id']}/cards", {"tu": tu, "tuLoai": loai, "nghiaVi": nghia, "viDuEn": vd, "dichVi": dich})
            pub += ask_publish(c, d["id"], "Mình soạn bộ này khi tự học, mong được chia sẻ cho mọi người.")
    ids = [int(r[0]) for r in demo]
    sql = []
    if b.mysql(f"SELECT COUNT(*) FROM xac_minh_hssv x JOIN nguoi_dung u ON u.id=x.nguoi_dung_id WHERE u.email LIKE '%@{b.DOMAIN}'")[0][0] == "0":
        schools = ["Đại học Duy Tân", "Đại học Bách khoa Đà Nẵng", "Đại học Kinh tế Đà Nẵng", "Đại học Sư phạm Đà Nẵng", "THPT Phan Châu Trinh",
                   "Đại học Ngoại ngữ Đà Nẵng", "Đại học FPT Đà Nẵng", "Cao đẳng Công nghệ Đà Nẵng", "Đại học Đông Á", "THPT Lê Quý Đôn"]
        rows = []
        for i, uid in enumerate(ids[16:26]):
            at = b.NOW_UTC - timedelta(days=i % 5, hours=2 * i + 1)
            rows.append((uid, "EMAIL", schools[i % len(schools)], "CHO_DUYET", at, at))
        sql.append(b.insert("xac_minh_hssv", ["nguoi_dung_id", "phuong_thuc", "ten_truong", "trang_thai", "created_at", "updated_at"], rows))
    cards = b.mysql("SELECT t.id, t.tu, t.nghia_vi, t.bo_the_id FROM the_tu_vung t JOIN bo_the bt ON bt.id=t.bo_the_id "
                    "WHERE bt.bo_mau = TRUE AND t.xoa_at IS NULL ORDER BY RAND(11) LIMIT 14")
    reasons = [("SAI_NOI_DUNG", "Nghĩa tiếng Việt chưa đúng với câu ví dụ."), ("SAI_CHINH_TA", "Từ tiếng Anh bị sai chính tả."),
               ("KHAC", "Phiên âm không khớp với cách đọc chuẩn.")]
    reps = []
    for i, (tid, tu, nghia, bid) in enumerate(cards):
        uid = ids[(i * 5 + 1) % len(ids)]
        ly, mo = reasons[i % len(reasons)]
        at = b.NOW_UTC - timedelta(days=i % 9, hours=i + 2)
        snap = json.dumps({"tu": tu, "nghiaVi": nghia, "boTheId": bid}, ensure_ascii=False)
        reps.append((uid, "THE_TU_VUNG", int(tid), ly, mo, snap, "CHO_XU_LY", at, at))
    users = b.mysql(f"SELECT id, ten_hien_thi FROM nguoi_dung WHERE email LIKE '%@{b.DOMAIN}' ORDER BY RAND(5) LIMIT 6")
    for i, (target, name) in enumerate(users):
        uid = ids[(i * 11 + 4) % len(ids)]
        if int(target) == uid:
            continue
        ly = ["TEN_KHONG_PHU_HOP", "SPAM", "QUAY_ROI"][i % 3]
        at = b.NOW_UTC - timedelta(days=i, hours=3)
        reps.append((uid, "NGUOI_DUNG", int(target), ly, "Người dùng này có hành vi không phù hợp trên bảng xếp hạng.",
                     json.dumps({"tenHienThi": name}, ensure_ascii=False), "CHO_XU_LY", at, at))
    sql.append(b.insert("bao_cao_noi_dung", ["nguoi_bao_cao_id", "loai_doi_tuong", "doi_tuong_id", "ly_do", "mo_ta", "noi_dung_json", "trang_thai",
                                             "created_at", "updated_at"], reps, ignore=True))
    tickets = []
    for i in range(12):
        loai, ut, title, body = b.TICKETS[(i + 3) % len(b.TICKETS)]
        at = b.NOW_UTC - timedelta(hours=3 * i + 1)
        tickets.append((ids[(i * 3 + 2) % len(ids)], title, body, loai, ut, "DANG_MO", at, at))
    sql.append(b.insert("phieu_ho_tro", ["nguoi_dung_id", "tieu_de", "mo_ta", "loai_van_de", "do_uu_tien", "trang_thai", "created_at", "updated_at"], tickets))
    b.mysql("\n".join(sql))
    print(f"admin: {pub} yêu cầu công khai mới, {len(reps)} báo cáo, {len(tickets)} phiếu hỗ trợ đang mở")


def main():
    people = []
    for email in OWNERS:
        sw = swap_password(email)
        if not sw:
            print("không có tài khoản", email)
            continue
        uid, old = sw
        try:
            c = b.Client(email).login()
            p = owner_person(uid, email, c)
            ensure_premium(p)
            more_decks(p, 4)
            mine = own_decks(p)
            p["decks"] += mine
            b.seed_history([p], skip_done=False)
            b.seed_practice([p], force=True)
            for d in mine[:2]:
                ask_publish(c, d, "Bộ mình tự soạn, nhờ admin duyệt giúp.")
            people.append(p)
        finally:
            restore_password(uid, old)
    if people:
        b.rebuild_daily(people)
        b.seed_badges(people)
        b.summary(people)
    admin_queue()


if __name__ == "__main__":
    main()
