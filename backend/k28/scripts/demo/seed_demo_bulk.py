import http.cookiejar
import json
import random
import subprocess
import sys
import tempfile
import time
import unicodedata
import urllib.error
import urllib.request
from collections import defaultdict
from datetime import datetime, timedelta, timezone, date

sys.stdout.reconfigure(encoding="utf-8")
BASE = sys.argv[1] if len(sys.argv) > 1 else "http://localhost:8080"
N_USERS = int(sys.argv[2]) if len(sys.argv) > 2 else 60
CONTAINER = "vocab-mysql-1"
DB = "vocab_learn"
DOMAIN = "demo.vocab.local"
PASSWORD = "Vocab@12345"
PW_HASH = "$2b$10$U55bodQ/vyIqV8rqVNz.WuPkr2DcNqsgUAhHB4pfZgvHm9hMKBhmy"
VN = timedelta(hours=7)
NOW_UTC = datetime.now(timezone.utc).replace(tzinfo=None)
TODAY = (NOW_UTC + VN).date()
rng = random.Random(20261218)

HO = ["Nguyễn", "Trần", "Lê", "Phạm", "Hoàng", "Huỳnh", "Phan", "Vũ", "Võ", "Đặng", "Bùi", "Đỗ", "Hồ", "Ngô", "Dương", "Lý", "Đinh", "Trương", "Mai", "Tạ"]
DEM = ["Văn", "Thị", "Minh", "Thu", "Ngọc", "Gia", "Hoài", "Thanh", "Quốc", "Bảo", "Khánh", "Đức", "Phương", "Hải", "Tuấn", "Mỹ", "Anh", "Hữu", "Kim", "Xuân"]
TEN = ["An", "Bình", "Châu", "Dung", "Duy", "Giang", "Hà", "Hạnh", "Hiếu", "Hòa", "Huy", "Khoa", "Lan", "Linh", "Long", "Mai", "My", "Nam", "Ngân", "Nhi",
       "Phát", "Phúc", "Quân", "Quyên", "Sơn", "Tâm", "Thảo", "Trang", "Trí", "Trinh", "Tú", "Uyên", "Vy", "Yến", "Khang", "Đạt", "Hân", "Lộc", "Nhung", "Vinh"]

TICKETS = [
    ("KY_THUAT", "CAO", "Không phát được âm thanh của thẻ", "Khi bấm nút loa trên thẻ thì không nghe gì, mình đã thử trên Chrome và Edge."),
    ("THANH_TOAN", "NGHIEM_TRONG", "Đã trừ tiền nhưng chưa lên gói Pro", "Mình thanh toán qua VNPAY lúc sáng, ngân hàng báo trừ tiền nhưng tài khoản vẫn là Free."),
    ("HOC_VU", "TRUNG_BINH", "Lịch ôn dồn quá nhiều thẻ", "Sau 3 ngày nghỉ, hôm nay có hơn 120 thẻ cần ôn. Có cách nào giãn lịch không ạ?"),
    ("KHAC", "THAP", "Đề xuất thêm bộ từ IELTS Speaking Part 3", "Mong ứng dụng có thêm bộ từ cho phần thảo luận Part 3."),
    ("KY_THUAT", "TRUNG_BINH", "Trang thống kê tải chậm", "Mở trang thống kê mất khoảng 5–6 giây mới hiện biểu đồ."),
    ("HOC_VU", "THAP", "Nghĩa của từ 'commute' chưa sát", "Thẻ commute đang dịch là 'đi lại', nên ghi rõ 'đi làm hằng ngày'."),
    ("THANH_TOAN", "CAO", "Muốn đổi từ gói tháng sang gói năm", "Mình đang dùng Pro tháng, muốn chuyển sang năm thì có được trừ phần còn lại không?"),
    ("KY_THUAT", "THAP", "Chế độ tối bị lóa ở trang luyện tập", "Nền trang luyện tập vẫn sáng khi bật chế độ tối."),
    ("KHAC", "TRUNG_BINH", "Xin xác nhận ưu đãi học sinh sinh viên", "Mình đã gửi thẻ sinh viên 2 ngày nhưng chưa thấy duyệt."),
    ("HOC_VU", "TRUNG_BINH", "Muốn đặt lại tiến độ một bộ thẻ", "Mình muốn học lại bộ TOEIC từ đầu, có nút đặt lại tiến độ không?"),
]
REPLIES = [
    "Chào bạn, đội ngũ đã kiểm tra và khắc phục. Bạn tải lại trang giúp mình nhé.",
    "Cảm ơn bạn đã góp ý, nội dung đã được cập nhật trong bản mới.",
    "Giao dịch đã được đối soát thành công, gói của bạn đã kích hoạt.",
]
REPORT_REASONS = [("SAI_NOI_DUNG", "Câu ví dụ dịch chưa đúng ngữ cảnh."), ("SAI_CHINH_TA", "Có từ bị gõ sai chính tả ở mặt sau."),
                  ("KHONG_PHU_HOP", "Một vài ví dụ không phù hợp với trình độ của bộ."), ("KHAC", "Phiên âm của vài từ không khớp với âm thanh.")]


def slug(s):
    s = s.replace("đ", "d").replace("Đ", "D")
    return "".join(c for c in unicodedata.normalize("NFD", s) if unicodedata.category(c) != "Mn").lower()


def q(v):
    if v is None:
        return "NULL"
    if isinstance(v, bool):
        return "TRUE" if v else "FALSE"
    if isinstance(v, (int, float)):
        return str(v)
    if isinstance(v, datetime):
        return "'" + v.strftime("%Y-%m-%d %H:%M:%S.") + f"{v.microsecond // 1000:03d}'"
    if isinstance(v, date):
        return "'" + v.isoformat() + "'"
    return "'" + str(v).replace("\\", "\\\\").replace("'", "''") + "'"


def mysql(sql):
    with tempfile.NamedTemporaryFile("w", encoding="utf-8", suffix=".sql", delete=False) as f:
        f.write("SET NAMES utf8mb4;\n" + sql)
        path = f.name
    with open(path, "rb") as fh:
        r = subprocess.run(["docker", "exec", "-i", CONTAINER, "sh", "-c",
                            f'mysql -uroot -p"$MYSQL_ROOT_PASSWORD" --default-character-set=utf8mb4 -N -B {DB}'],
                           stdin=fh, capture_output=True)
    err = r.stderr.decode("utf-8", "replace").replace("mysql: [Warning] Using a password on the command line interface can be insecure.", "").strip()
    if r.returncode != 0:
        raise RuntimeError(err[:2000])
    return [line.split("\t") for line in r.stdout.decode("utf-8").splitlines() if line]


def insert(table, cols, rows, chunk=800, ignore=False):
    out = []
    for i in range(0, len(rows), chunk):
        part = rows[i:i + chunk]
        vals = ",\n".join("(" + ",".join(q(v) for v in r) + ")" for r in part)
        out.append(f"INSERT {'IGNORE ' if ignore else ''}INTO {table} ({','.join(cols)}) VALUES\n{vals};")
    return "\n".join(out)


class Client:
    def __init__(self, email):
        self.email = email
        self.jar = http.cookiejar.CookieJar()
        self.op = urllib.request.build_opener(urllib.request.HTTPCookieProcessor(self.jar))
        self.csrf = None

    def call(self, method, path, body=None, headers=None, ok=(200, 201, 202, 204)):
        data = json.dumps(body).encode() if body is not None else None
        req = urllib.request.Request(BASE + path, data=data, method=method)
        if data is not None:
            req.add_header("Content-Type", "application/json")
        if method != "GET":
            req.add_header("X-XSRF-TOKEN", self.csrf)
        for k, v in (headers or {}).items():
            req.add_header(k, v)
        try:
            resp = self.op.open(req)
            code, text = resp.status, resp.read().decode()
        except urllib.error.HTTPError as e:
            code, text = e.code, e.read().decode()
        payload = json.loads(text) if text and text.lstrip()[:1] in "{[" else text
        if code not in ok:
            raise RuntimeError(f"{self.email} {method} {path} -> {code} {str(payload)[:300]}")
        return payload

    def login(self):
        self.csrf = json.loads(self.op.open(BASE + "/api/v1/auth/csrf").read().decode())["token"]
        self.call("POST", "/api/v1/auth/login", {"email": self.email, "password": PASSWORD})
        self.csrf = json.loads(self.op.open(BASE + "/api/v1/auth/csrf").read().decode())["token"]
        return self


def make_people():
    people = []
    used = set()
    kinds = ["CHAM"] * 14 + ["DEU"] * 20 + ["LUOI"] * 14 + ["BO"] * 12
    for i in range(N_USERS):
        while True:
            ho, dem, ten = rng.choice(HO), rng.choice(DEM), rng.choice(TEN)
            name = f"{ho} {dem} {ten}"
            if name not in used:
                used.add(name)
                break
        email = f"{slug(ten)}.{slug(ho)}{i + 1:02d}@{DOMAIN}"
        kind = "CHAM" if i == 0 else kinds[i % len(kinds)]
        r = rng.random()
        plan = "PREMIUM" if i == 0 or r < 0.2 else ("PRO" if r < 0.55 else "FREE")
        joined = 75 if i == 0 else rng.randint(20, 120)
        people.append({
            "email": email, "name": name if i else "Phạm Thu Hà", "kind": kind, "plan": plan,
            "joined": joined, "skill": rng.uniform(0.62, 0.93),
            "new_per_day": rng.choice([5, 8, 10, 10, 12, 15, 20]),
            "trinh_do": rng.choice(["MOI_BAT_DAU", "CO_BAN", "CO_BAN", "TRUNG_CAP", "TRUNG_CAP", "NANG_CAO"]),
            "muc_tieu": rng.choice(["GIAO_TIEP", "GIAO_TIEP", "TOEIC"]),
            "phut": rng.choice([5, 10, 10, 15, 20, 30]),
            "annual": rng.random() < 0.3,
        })
    people[0]["email"] = f"hocvien@{DOMAIN}"
    return people


def seed_accounts(people):
    users = []
    for p in people:
        created = NOW_UTC - timedelta(days=p["joined"], hours=rng.randint(0, 20))
        last_login = NOW_UTC - timedelta(days=0 if p["kind"] in ("CHAM", "DEU") else rng.randint(1, 30), hours=rng.randint(0, 6))
        users.append((p["email"], PW_HASH, p["name"], "HOAT_DONG", created, created, last_login, created))
    mysql(insert("nguoi_dung", ["email", "password_hash", "ten_hien_thi", "trang_thai", "email_xac_thuc_at", "created_at",
                                "dang_nhap_cuoi_at", "updated_at"], users, ignore=True))
    ids = dict(mysql(f"SELECT email, id FROM nguoi_dung WHERE email LIKE '%@{DOMAIN}'"))
    for p in people:
        p["id"] = int(ids[p["email"]])
    uid_list = ",".join(str(p["id"]) for p in people)
    sql = [f"INSERT IGNORE INTO nguoi_dung_vai_tro (nguoi_dung_id, vai_tro_id) SELECT u.id, r.id FROM nguoi_dung u JOIN vai_tro r ON r.ma='USER' WHERE u.id IN ({uid_list});"]
    sql.append(insert("ho_so_hoc_tap", ["nguoi_dung_id", "trinh_do", "muc_tieu", "phut_moi_ngay", "tu_moi_moi_ngay", "da_hoan_tat_khoi_dau", "buoc_huong_dan"],
                      [(p["id"], p["trinh_do"], p["muc_tieu"], p["phut"], p["new_per_day"], True, "HOAN_TAT") for p in people], ignore=True))
    sql.append(insert("cai_dat_thong_bao", ["nguoi_dung_id", "gio_nhac"],
                      [(p["id"], rng.choice(["07:00:00", "12:30:00", "20:00:00", "21:30:00"])) for p in people], ignore=True))
    sql.append(insert("cai_dat_rieng_tu", ["nguoi_dung_id", "cong_khai_hoat_dong", "tham_gia_xep_hang"],
                      [(p["id"], rng.random() < 0.6, rng.random() < 0.93) for p in people], ignore=True))
    mysql("\n".join(sql))
    seed_billing(people)


def seed_billing(people):
    have = {int(r[0]) for r in mysql(f"SELECT DISTINCT nguoi_dung_id FROM giao_dich_thanh_toan WHERE ma_don LIKE 'SEED-%'")}
    prices = {"PRO": (79000, 599000), "PREMIUM": (129000, 999000)}
    tx, subs = [], []
    n = 0
    for p in people:
        if p["id"] in have:
            continue
        plan = p["plan"]
        churn = plan == "FREE" and rng.random() < 0.35
        if plan == "FREE" and not churn:
            continue
        goi = plan if plan != "FREE" else rng.choice(["PRO", "PRO", "PREMIUM"])
        start = NOW_UTC - timedelta(days=min(p["joined"], 360) - rng.randint(0, 5))
        months = []
        if p["annual"] and not churn:
            months = [start]
        else:
            t = start
            stop = NOW_UTC - timedelta(days=rng.randint(20, 60)) if churn else NOW_UTC
            while t < stop:
                months.append(t)
                t += timedelta(days=30)
        if not months:
            continue
        cycle = "NAM" if p["annual"] and not churn else "THANG"
        for j, t in enumerate(months):
            for status in (["THAT_BAI"] if rng.random() < 0.12 else []) + (["HET_HAN"] if rng.random() < 0.06 else []) + ["THANH_CONG"]:
                n += 1
                amount = prices[goi][1 if cycle == "NAM" else 0]
                code = f"SEED-{p['id']}-{n:05d}"
                tx.append((code, p["id"], goi, cycle, amount, amount, "MO_PHONG", status,
                           None if status == "HET_HAN" else f"MP{p['id']:05d}{n:05d}",
                           {"THANH_CONG": "00", "THAT_BAI": "24"}.get(status), t, None if status == "HET_HAN" else t + timedelta(minutes=2)))
                t += timedelta(minutes=7)
        last = months[-1]
        end = last + timedelta(days=365 if cycle == "NAM" else 30)
        if len(months) > 1:
            subs.append((p["id"], goi, months[0], last, "HET_HAN", None, "MUA"))
        if churn:
            if rng.random() < 0.4:
                subs.append((p["id"], goi, last, end - timedelta(days=10), "DA_HUY", end - timedelta(days=12), "MUA"))
            else:
                subs.append((p["id"], goi, last, end, "HET_HAN", None, "MUA"))
        else:
            if end <= NOW_UTC:
                end = NOW_UTC + timedelta(days=rng.randint(3, 25))
            subs.append((p["id"], goi, last, end, "HIEU_LUC", None, "MUA"))
    sql = insert("giao_dich_thanh_toan", ["ma_don", "nguoi_dung_id", "goi_ma", "chu_ky", "so_tien", "gia_goc", "cong", "trang_thai",
                                          "ma_giao_dich_cong", "ma_phan_hoi", "tao_at", "hoan_tat_at"], tx, ignore=True)
    act = {s[0] for s in subs if s[4] == "HIEU_LUC"}
    if act:
        sql += f"\nUPDATE dang_ky_goi SET trang_thai='HET_HAN' WHERE trang_thai='HIEU_LUC' AND nguoi_dung_id IN ({','.join(map(str, act))});"
    sql += "\n" + insert("dang_ky_goi", ["nguoi_dung_id", "goi_ma", "bat_dau_at", "het_han_at", "trang_thai", "huy_at", "nguon"], subs)
    if tx:
        mysql(sql)
    print(f"billing: {len(tx)} giao dịch, {len(subs)} đăng ký gói")


def copy_decks(people):
    lib = Client(people[0]["email"]).login().call("GET", "/api/v1/library/decks?nguon=MAU&size=100")["items"]
    lib = [d for d in lib if (d.get("soThe") or 0) >= 40]
    for p in people:
        c = Client(p["email"]).login()
        p["client"] = c
        k = 2 if p["plan"] == "FREE" else (4 if p is people[0] else rng.choice([2, 3, 3]))
        prefer = [d for d in lib if ("TOEIC" in d["ten"]) == (p["muc_tieu"] == "TOEIC")] or lib
        picks = rng.sample(prefer, min(k, len(prefer)))
        if p["plan"] == "FREE":
            picks = [d for d in picks if (d.get("soThe") or 0) <= 80][:2]
        p["decks"] = []
        for d in picks:
            try:
                r = c.call("POST", f"/api/v1/decks/{d['id']}/copy", headers={"Idempotency-Key": f"bulk-{p['id']}-{d['id']}"})
                p["decks"].append(int(r["id"]))
            except RuntimeError as e:
                print("copy bỏ qua:", str(e)[:160])
    print(f"đã sao chép {sum(len(p['decks']) for p in people)} bộ")


def active_days(p):
    first = TODAY - timedelta(days=min(p["joined"], 75))
    days = []
    kind = p["kind"]
    stop = TODAY - timedelta(days=rng.randint(8, 30)) if kind == "BO" else TODAY
    prob = {"CHAM": 0.93, "DEU": 0.72, "LUOI": 0.38, "BO": 0.65}[kind]
    streak = 0
    if kind == "CHAM":
        streak = min((TODAY - first).days + 1, rng.randint(14, 60))
    elif kind == "DEU":
        streak = rng.randint(2, 9)
    d = first
    while d <= stop:
        forced = (TODAY - d).days < streak
        if d == TODAY and kind != "CHAM" and rng.random() < 0.5:
            forced = False
            if rng.random() < 0.5:
                d += timedelta(days=1)
                continue
        if forced or rng.random() < prob:
            days.append((d, forced))
        d += timedelta(days=1)
    return days


def rate(skill, is_new):
    r = rng.random()
    f = (1 - skill) * (0.9 if is_new else 0.55)
    if r < f:
        return "QUEN"
    if r < f + 0.16:
        return "KHO"
    if r < 0.86:
        return "NHO"
    return "DE"


def step(state, rating, at):
    s = dict(state)
    k, ef = s["khoangOnNgay"], s["ef"]
    if rating == "QUEN":
        s.update(trangThai="HOC_LAI" if s["trangThai"] == "ON_TAP" else "DANG_HOC", khoangOnNgay=0, chuoiThanhCong=0,
                 soLanQuen=s["soLanQuen"] + 1, ef=round(max(1.3, ef - 0.2), 2), buocHoc=0)
        due = at + timedelta(minutes=10)
    else:
        if rating == "KHO":
            nk, ef = max(1, round(k * 1.2)), max(1.3, ef - 0.15)
        elif rating == "NHO":
            nk = 1 if k == 0 else (3 if k == 1 else round(k * ef))
        else:
            nk, ef = (4 if k == 0 else round(k * ef * 1.3)), ef + 0.15
        nk = min(365, max(1, nk))
        s.update(trangThai="ON_TAP", khoangOnNgay=nk, chuoiThanhCong=s["chuoiThanhCong"] + 1, ef=round(ef, 2), buocHoc=0)
        due = at + timedelta(days=nk)
    s["version"] = s["version"] + 1
    s["hanOnAt"] = due.strftime("%Y-%m-%dT%H:%M:%S.") + f"{due.microsecond // 1000:03d}Z"
    return s, due


def seed_history(people, skip_done=True):
    done = {int(r[0]) for r in mysql(f"SELECT DISTINCT t.nguoi_dung_id FROM tien_do_the t JOIN nguoi_dung u ON u.id=t.nguoi_dung_id WHERE u.email LIKE '%@{DOMAIN}'")} if skip_done else set()
    todo = [p for p in people if p["id"] not in done and p["decks"]]
    if not todo:
        print("lịch sử ôn: đã có, bỏ qua")
        return
    all_decks = [d for p in todo for d in p["decks"]]
    cards = defaultdict(list)
    for tid, bid in mysql(f"SELECT id, bo_the_id FROM the_tu_vung WHERE bo_the_id IN ({','.join(map(str, all_decks))}) AND xoa_at IS NULL ORDER BY bo_the_id, id"):
        cards[int(bid)].append(int(tid))
    mx = mysql("SELECT (SELECT COALESCE(MAX(id),0) FROM tien_do_the),(SELECT COALESCE(MAX(id),0) FROM phien_hoc),(SELECT COALESCE(MAX(id),0) FROM lich_su_on)")[0]
    next_td, next_ph, next_ls = int(mx[0]) + 1000, int(mx[1]) + 1000, int(mx[2]) + 5000
    td_rows, ph_rows, pht_rows, ls_rows, pts_rows = [], [], [], [], []
    for p in todo:
        learned = {int(r[0]) for r in mysql(f"SELECT the_id FROM tien_do_the WHERE nguoi_dung_id={p['id']} AND chieu_hoc='EN_VI'")}
        queue = [(cid, bid) for bid in p["decks"] for cid in cards[bid] if cid not in learned]
        new_cards = list(queue)
        progress = {}
        for d, forced in active_days(p):
            hour = rng.randint(6, 22)
            if d == TODAY:
                hour = min(hour, max(0, (NOW_UTC + VN).hour - 2))
            t = datetime(d.year, d.month, d.day, hour, rng.randint(0, 59), rng.randint(0, 59), rng.randint(0, 999) * 1000) - VN
            due = [cid for cid, st in progress.items() if st["due"] <= t]
            rng.shuffle(due)
            due = due[:rng.randint(25, 80)]
            want_new = p["new_per_day"] if rng.random() < 0.85 else 0
            fresh = []
            while new_cards and len(fresh) < want_new:
                fresh.append(new_cards.pop(0))
            items = [(cid, bid, False) for cid, bid in [(c, progress[c]["bo"]) for c in due]] + [(c, b, True) for c, b in fresh]
            if forced and len(items) < 5:
                extra = [c for c in progress if c not in due][:5 - len(items)]
                items += [(c, progress[c]["bo"], False) for c in extra]
            if not items:
                continue
            by_deck = defaultdict(list)
            for it in items:
                by_deck[it[1]].append(it)
            daily = 0
            for bid, its in by_deck.items():
                ph_id = next_ph
                next_ph += 1
                start = t
                for order, (cid, _, is_new) in enumerate(its, 1):
                    if cid not in progress:
                        progress[cid] = {"id": next_td, "bo": bid, "due": t, "created": t,
                                         "s": {"ef": 2.5, "buocHoc": 0, "hanOnAt": None, "version": 0, "soLanQuen": 0,
                                               "trangThai": "MOI", "khoangOnNgay": 0, "chuoiThanhCong": 0}}
                        next_td += 1
                    pr = progress[cid]
                    rating = rate(p["skill"], is_new)
                    ms = rng.randint(1500, 7000) if rating in ("NHO", "DE") else rng.randint(4000, 14000)
                    t += timedelta(milliseconds=ms + rng.randint(800, 2500))
                    before = pr["s"]
                    after, due_at = step(before, rating, t)
                    pr["s"], pr["due"], pr["last"] = after, due_at, t
                    ls_rows.append((next_ls, p["id"], f"seed-{p['id']}-{next_ls}", ph_id, pr["id"], rating, ms,
                                    json.dumps(before), json.dumps(after), "SM2-VN-7", t, t))
                    next_ls += 1
                    pht_rows.append((ph_id, cid, "EN_VI", order, "DA_TRA_LOI", start, t))
                    so = 1 if daily < 100 else 0
                    daily += 1
                    pts_rows.append((p["id"], "ON_THE", f"{pr['id']}:{d.isoformat()}", 1, so, d, t, t))
                quy = 3 if len(its) <= 8 else (5 if len(its) <= 15 else (10 if len(its) <= 35 else 20))
                ph_rows.append((ph_id, p["id"], bid, "EN_VI", "Asia/Ho_Chi_Minh", start, t + timedelta(seconds=3), "KET_THUC", quy, "THUONG", False,
                                start, t + timedelta(seconds=3), 1))
                t += timedelta(minutes=rng.randint(2, 40))
        for cid, pr in progress.items():
            s = pr["s"]
            td_rows.append((pr["id"], p["id"], cid, "EN_VI", s["trangThai"], s["buocHoc"], s["ef"], s["khoangOnNgay"], s["chuoiThanhCong"],
                            s["soLanQuen"], pr["due"], pr["created"], pr["last"], s["version"]))
    mysql(insert("phien_hoc", ["id", "nguoi_dung_id", "bo_the_id", "chieu_hoc", "mui_gio", "bat_dau_at", "ket_thuc_at", "trang_thai", "quy_thoi_gian",
                               "che_do", "hoc_tu_do", "created_at", "updated_at", "version"], ph_rows))
    mysql(insert("tien_do_the", ["id", "nguoi_dung_id", "the_id", "chieu_hoc", "trang_thai", "buoc_hoc", "ef", "khoang_on_ngay", "chuoi_thanh_cong",
                                 "so_lan_quen", "han_on_at", "created_at", "updated_at", "version"], td_rows))
    for i in range(0, len(ls_rows), 6000):
        mysql(insert("lich_su_on", ["id", "nguoi_dung_id", "client_event_id", "phien_id", "tien_do_id", "danh_gia", "thoi_gian", "truoc_json",
                                    "sau_json", "phien_ban_thuat_toan", "created_at", "updated_at"], ls_rows[i:i + 6000], chunk=500))
        mysql(insert("phien_hoc_the", ["phien_id", "the_id", "chieu_hoc", "thu_tu", "trang_thai", "created_at", "updated_at"], pht_rows[i:i + 6000], chunk=1000))
        mysql(insert("so_diem_thuong", ["nguoi_dung_id", "loai_su_kien", "su_kien_id", "diem_goc", "so_diem", "ngay_dia_phuong", "created_at", "updated_at"],
                     pts_rows[i:i + 6000], chunk=1000, ignore=True))
    print(f"lịch sử ôn: {len(ph_rows)} phiên, {len(ls_rows)} lượt ôn, {len(td_rows)} tiến độ thẻ")


def seed_practice(people, force=False):
    have = set() if force else {int(r[0]) for r in mysql(f"SELECT DISTINCT b.nguoi_dung_id FROM bai_luyen b JOIN nguoi_dung u ON u.id=b.nguoi_dung_id WHERE u.email LIKE '%@{DOMAIN}'")}
    kinds = ["CHON_NGHIA", "CHON_TU", "DIEN_CHO_TRONG", "NHAP_TU_THEO_NGHIA"]
    made = 0
    for p in people:
        if p["id"] in have or not p["decks"] or p["kind"] == "BO" and rng.random() < 0.5:
            continue
        n = rng.randint(1, 3) if p["plan"] == "FREE" else rng.randint(4, 12)
        if p is people[0] or force:
            n = 14
        c = p["client"]
        for j in range(n):
            loai = rng.choice(kinds)
            try:
                s = c.call("POST", "/api/v1/practice/sessions", {"loaiBai": loai, "soCau": 10, "boTheId": rng.choice(p["decks"])})
            except RuntimeError as e:
                print("luyện tập bỏ qua:", str(e)[:140])
                break
            keys = {int(r[0]): json.loads(r[1]) for r in mysql(f"SELECT id, dap_an_json FROM cau_hoi_bai_luyen WHERE bai_id={int(s['id'])}")}
            answers = []
            for qs in s["cauHoi"]:
                key = keys.get(int(qs["id"])) or {}
                right = rng.random() < p["skill"]
                if "luaChonId" in key:
                    opts = [o["id"] for o in key.get("luaChon", [])] or ["o1", "o2", "o3", "o4"]
                    pick = key["luaChonId"] if right else rng.choice([o for o in opts if o != key["luaChonId"]] or opts)
                    answers.append({"cauHoiId": qs["id"], "luaChonId": pick})
                else:
                    word = key.get("noiDung") or "demo"
                    answers.append({"cauHoiId": qs["id"], "noiDung": word if right else word[:-1] + "x"})
            try:
                c.call("POST", f"/api/v1/practice/sessions/{s['id']}/submissions",
                       {"submitKey": f"bulk-{s['id']}", "thoiGian": rng.randint(60000, 300000), "traLoi": answers})
                made += 1
            except RuntimeError as e:
                print("nộp bài bỏ qua:", str(e)[:140])
    print(f"luyện tập: {made} bài")
    shift_practice(people)


def shift_practice(people):
    ids = ",".join(str(p["id"]) for p in people)
    rows = mysql(f"""SELECT a.id, a.bai_id, a.nguoi_dung_id FROM lan_lam_bai a
                     WHERE a.nguoi_dung_id IN ({ids}) AND a.submit_key LIKE 'bulk-%' AND a.nop_at >= UTC_TIMESTAMP(3) - INTERVAL 1 DAY ORDER BY a.id""")
    days = defaultdict(set)
    for r in mysql(f"SELECT nguoi_dung_id, DATE(created_at + INTERVAL 7 HOUR) FROM lich_su_on WHERE nguoi_dung_id IN ({ids}) GROUP BY 1, 2"):
        days[int(r[0])].add(r[1])
    sql = []
    for lan, bai, uid in rows:
        pool = sorted(days[int(uid)]) or [TODAY.isoformat()]
        d = datetime.fromisoformat(rng.choice(pool))
        at = d + timedelta(hours=rng.randint(7, 22), minutes=rng.randint(0, 59)) - VN
        sql.append(f"UPDATE bai_luyen SET created_at={q(at)}, updated_at={q(at)} WHERE id={bai};")
        sql.append(f"UPDATE lan_lam_bai SET nop_at={q(at + timedelta(minutes=4))}, created_at={q(at)}, updated_at={q(at + timedelta(minutes=4))} WHERE id={lan};")
        sql.append(f"UPDATE tra_loi_bai_luyen SET created_at={q(at + timedelta(minutes=4))}, updated_at={q(at + timedelta(minutes=4))} WHERE lan_lam_id={lan};")
        sql.append(f"UPDATE so_diem_thuong SET ngay_dia_phuong={q((at + VN).date())}, created_at={q(at)}, updated_at={q(at)} "
                   f"WHERE nguoi_dung_id={uid} AND loai_su_kien='BAI_LUYEN' AND su_kien_id='{lan}';")
    sql.append(f"DELETE FROM su_dung_dich_vu WHERE nguoi_dung_id IN ({ids}) AND loai='LUYEN_TAP';")
    if sql:
        mysql("\n".join(sql))


def rebuild_daily(people):
    ids = ",".join(str(p["id"]) for p in people)
    mysql(f"""
DELETE FROM su_dung_hoc_ngay WHERE nguoi_dung_id IN ({ids});
INSERT INTO su_dung_hoc_ngay (nguoi_dung_id, ngay_dia_phuong, so_the_moi, so_luot_hop_le, diem, created_at, updated_at, version)
SELECT x.nguoi_dung_id, x.ngay, COALESCE(n.so_moi, 0), COALESCE(l.so_luot, 0), LEAST(100 + COALESCE(x.diem_luyen, 0), x.diem), x.dau, x.cuoi, 1
FROM (SELECT nguoi_dung_id, ngay_dia_phuong AS ngay, SUM(so_diem) AS diem, SUM(CASE WHEN loai_su_kien='BAI_LUYEN' THEN so_diem ELSE 0 END) AS diem_luyen,
             MIN(created_at) AS dau, MAX(created_at) AS cuoi
      FROM so_diem_thuong WHERE nguoi_dung_id IN ({ids}) GROUP BY nguoi_dung_id, ngay_dia_phuong) x
LEFT JOIN (SELECT nguoi_dung_id, DATE(created_at + INTERVAL 7 HOUR) AS ngay, COUNT(*) AS so_luot FROM lich_su_on
           WHERE nguoi_dung_id IN ({ids}) GROUP BY 1, 2) l ON l.nguoi_dung_id = x.nguoi_dung_id AND l.ngay = x.ngay
LEFT JOIN (SELECT nguoi_dung_id, ngay, COUNT(*) AS so_moi FROM (
               SELECT nguoi_dung_id, tien_do_id, DATE(MIN(created_at) + INTERVAL 7 HOUR) AS ngay FROM lich_su_on
               WHERE nguoi_dung_id IN ({ids}) GROUP BY nguoi_dung_id, tien_do_id) f GROUP BY 1, 2) n
          ON n.nguoi_dung_id = x.nguoi_dung_id AND n.ngay = x.ngay;
""")


def seed_badges(people):
    ids = ",".join(str(p["id"]) for p in people)
    badges = {r[1]: int(r[0]) for r in mysql("SELECT id, ma FROM huy_hieu")}
    sql = []
    for ma, n in (("BUOC_DAU", 1), ("ON_100", 100)):
        if ma in badges:
            sql.append(f"""INSERT IGNORE INTO nguoi_dung_huy_hieu (nguoi_dung_id, huy_hieu_id, nhan_at, created_at, updated_at)
SELECT nguoi_dung_id, {badges[ma]}, created_at, created_at, created_at FROM (
  SELECT nguoi_dung_id, created_at, ROW_NUMBER() OVER (PARTITION BY nguoi_dung_id ORDER BY created_at) rn FROM lich_su_on WHERE nguoi_dung_id IN ({ids})) z WHERE rn = {n};""")
    if "DIEM_500" in badges:
        sql.append(f"""INSERT IGNORE INTO nguoi_dung_huy_hieu (nguoi_dung_id, huy_hieu_id, nhan_at, created_at, updated_at)
SELECT nguoi_dung_id, {badges['DIEM_500']}, MIN(created_at), MIN(created_at), MIN(created_at) FROM (
  SELECT nguoi_dung_id, created_at, SUM(so_diem) OVER (PARTITION BY nguoi_dung_id ORDER BY created_at, id) c FROM so_diem_thuong WHERE nguoi_dung_id IN ({ids})) z
WHERE c >= 500 GROUP BY nguoi_dung_id;""")
    if "LUYEN_10" in badges:
        sql.append(f"""INSERT IGNORE INTO nguoi_dung_huy_hieu (nguoi_dung_id, huy_hieu_id, nhan_at, created_at, updated_at)
SELECT nguoi_dung_id, {badges['LUYEN_10']}, nop_at, nop_at, nop_at FROM (
  SELECT nguoi_dung_id, nop_at, ROW_NUMBER() OVER (PARTITION BY nguoi_dung_id ORDER BY nop_at) rn FROM lan_lam_bai WHERE nguoi_dung_id IN ({ids})) z WHERE rn = 10;""")
    days = defaultdict(list)
    for uid, d in mysql(f"SELECT nguoi_dung_id, ngay_dia_phuong FROM su_dung_hoc_ngay WHERE nguoi_dung_id IN ({ids}) AND so_luot_hop_le >= 5 ORDER BY 1, 2"):
        days[int(uid)].append(date.fromisoformat(d))
    rows = []
    for uid, ds in days.items():
        run, prev, got = 0, None, {}
        for d in ds:
            run = run + 1 if prev and (d - prev).days == 1 else 1
            prev = d
            for ma, n in (("CHUOI_3", 3), ("CHUOI_7", 7)):
                if run >= n and ma not in got and ma in badges:
                    got[ma] = datetime(d.year, d.month, d.day, 14) - VN
        rows += [(uid, badges[ma], at, at, at) for ma, at in got.items()]
    if rows:
        sql.append(insert("nguoi_dung_huy_hieu", ["nguoi_dung_id", "huy_hieu_id", "nhan_at", "created_at", "updated_at"], rows, ignore=True))
    mysql("\n".join(sql))


def seed_support_and_reports(people):
    if mysql(f"SELECT COUNT(*) FROM phieu_ho_tro p JOIN nguoi_dung u ON u.id=p.nguoi_dung_id WHERE u.email LIKE '%@{DOMAIN}'")[0][0] != "0":
        print("phiếu hỗ trợ/báo cáo: đã có, bỏ qua")
        return
    admin = mysql("SELECT id FROM nguoi_dung WHERE email='admin@vocab.local'")
    admin_id = int(admin[0][0]) if admin else None
    mx = int(mysql("SELECT COALESCE(MAX(id),0) FROM phieu_ho_tro")[0][0]) + 100
    tickets, replies = [], []
    for i in range(24):
        p = rng.choice(people)
        loai, ut, title, body = TICKETS[i % len(TICKETS)]
        at = NOW_UTC - timedelta(days=rng.randint(0, 40), hours=rng.randint(0, 23))
        solved = admin_id is not None and rng.random() < 0.55
        tid = mx + i
        tickets.append((tid, p["id"], title, body, loai, ut, "DA_GIAI_QUYET" if solved else "DANG_MO", at, at + timedelta(hours=5 if solved else 0)))
        if solved:
            replies.append((tid, admin_id, rng.choice(REPLIES), "Đã phản hồi và đóng phiếu", at + timedelta(hours=5), at + timedelta(hours=5)))
    sql = [insert("phieu_ho_tro", ["id", "nguoi_dung_id", "tieu_de", "mo_ta", "loai_van_de", "do_uu_tien", "trang_thai", "created_at", "updated_at"], tickets)]
    if replies:
        sql.append(insert("phan_hoi_phieu_ho_tro", ["phieu_id", "nguoi_xu_ly_id", "noi_dung", "hanh_dong", "created_at", "updated_at"], replies))
    decks = mysql("SELECT id, ten, COALESCE(mo_ta,''), chu_so_huu_id FROM bo_the WHERE bo_mau = TRUE AND xoa_at IS NULL ORDER BY RAND(7) LIMIT 18")
    reports = []
    for j, (bid, ten, mo_ta, owner) in enumerate(decks):
        p = people[(j * 7 + 3) % len(people)]
        ly_do, mo = REPORT_REASONS[j % len(REPORT_REASONS)]
        at = NOW_UTC - timedelta(days=rng.randint(0, 25), hours=rng.randint(0, 23))
        snap = json.dumps({"ten": ten, "moTa": mo_ta, "boMau": True, "chuSoHuuId": owner}, ensure_ascii=False)
        handled = admin_id is not None and j % 3 == 0
        reports.append((p["id"], "BO_THE", int(bid), ly_do, mo, snap, "DA_GIU" if handled else "CHO_XU_LY",
                        admin_id if handled else None, "Đã kiểm tra, nội dung vẫn phù hợp để giữ lại." if handled else None,
                        at + timedelta(hours=8) if handled else None, at, at))
    sql.append(insert("bao_cao_noi_dung", ["nguoi_bao_cao_id", "loai_doi_tuong", "doi_tuong_id", "ly_do", "mo_ta", "noi_dung_json", "trang_thai",
                                           "nguoi_xu_ly_id", "ly_do_xu_ly", "xu_ly_at", "created_at", "updated_at"], reports, ignore=True))
    mysql("\n".join(sql))
    print(f"phiếu hỗ trợ: {len(tickets)}, báo cáo nội dung: {len(reports)}")


def summary(people):
    ids = ",".join(str(p["id"]) for p in people)
    r = mysql(f"""SELECT (SELECT COUNT(*) FROM nguoi_dung WHERE id IN ({ids})),
                         (SELECT COUNT(*) FROM bo_the WHERE chu_so_huu_id IN ({ids}) AND xoa_at IS NULL),
                         (SELECT COUNT(*) FROM phien_hoc WHERE nguoi_dung_id IN ({ids})),
                         (SELECT COUNT(*) FROM lich_su_on WHERE nguoi_dung_id IN ({ids})),
                         (SELECT COUNT(*) FROM tien_do_the WHERE nguoi_dung_id IN ({ids})),
                         (SELECT COUNT(*) FROM tien_do_the WHERE nguoi_dung_id IN ({ids}) AND han_on_at <= UTC_TIMESTAMP(3)),
                         (SELECT COUNT(*) FROM lan_lam_bai WHERE nguoi_dung_id IN ({ids})),
                         (SELECT COUNT(*) FROM giao_dich_thanh_toan WHERE nguoi_dung_id IN ({ids})),
                         (SELECT COUNT(*) FROM dang_ky_goi WHERE nguoi_dung_id IN ({ids}) AND trang_thai='HIEU_LUC'),
                         (SELECT COUNT(*) FROM nguoi_dung_huy_hieu WHERE nguoi_dung_id IN ({ids}))""")[0]
    labels = ["học viên", "bộ thẻ", "phiên học", "lượt ôn", "tiến độ thẻ", "thẻ đến hạn", "bài luyện đã nộp", "giao dịch", "gói đang hiệu lực", "huy hiệu"]
    for k, v in zip(labels, r):
        print(f"  {k}: {v}")


def main():
    t0 = time.time()
    people = make_people()
    seed_accounts(people)
    copy_decks(people)
    seed_history(people)
    seed_practice(people)
    rebuild_daily(people)
    seed_badges(people)
    seed_support_and_reports(people)
    summary(people)
    print(f"xong sau {time.time() - t0:.0f}s; đăng nhập mẫu: hocvien@{DOMAIN} / {PASSWORD}")


if __name__ == "__main__":
    main()
