import csv
import json
import sys
import unicodedata
from itertools import zip_longest

from build_topic_seed import ROOT, SQL_OUT, sql_text
from import_library import DECKS, XLSX_DIR
from library_deck_titles import TOPIC_TITLES
from xlsx_io import read_dicts


OUTPUT = SQL_OUT.with_name("R__library_x_mo_rong.sql")
SOURCE = "VocabLearning — tự biên soạn"
SCHOOL_SOURCE = f"{SOURCE}, chuyên đề ôn Tiếng Anh 12"

TOPIC_POOLS = {
    "van-phong": "office tuyen-dung starter7",
    "tai-chinh": "finance starter7 starter8",
    "du-lich": "airport travel_services giao-thong",
    "nha-hang": "hotel_food am-thuc travel_services",
    "mua-sam": "delivery starter6 thoi-trang",
    "tuyen-dung": "career van-phong starter7",
    "giao-tiep": "starter1 starter2 daily7 tinh-ban",
    "hop-dong": "starter8 nha-o tai-chinh",
    "marketing": "mang-xa-hoi sales starter6",
    "san-xuat": "delivery logistics technology",
    "cong-nghe": "technology mang-xa-hoi office_tech",
    "suc-khoe": "clinic daily4 health health_actions",
    "giao-duc": "education listening school_skills",
    "nha-o": "city daily1 gia-dinh",
    "giai-tri": "am-nhac listening so-thich",
    "giao-thong": "daily3 city du-lich",
    "gia-dinh": "daily1 relationships nha-o",
    "moi-truong": "environment daily6 dong-vat",
    "the-thao": "bong-da daily7 health",
    "am-thuc": "daily2 hotel_food health_actions",
    "thoi-trang": "fashion clothing_shop",
    "am-nhac": "arts media so-thich",
    "so-thich": "daily7 giai-tri am-nhac",
    "cam-xuc": "daily5 relationships cai-lon",
    "tinh-ban": "relationships cai-lon cam-xuc",
    "dong-vat": "wildlife conservation",
    "khoa-hoc": "science technology environment",
    "lich-su": "heritage giai-tri social",
    "tin-tuc": "media social",
    "mang-xa-hoi": "media technology cong-nghe",
}

DAILY_POOLS = [
    "gia-dinh nha-o starter1 relationships",
    "am-thuc hotel_food health_actions",
    "giao-thong starter2 city du-lich",
    "clinic suc-khoe health health_actions",
    "cam-xuc relationships cai-lon starter3",
    "moi-truong environment dong-vat",
    "so-thich the-thao giai-tri starter2",
]

STARTER_TOPICS = ["giao-tiep", "mua-sam", "giao-tiep", "giao-tiep",
                  "van-phong", "mua-sam", "tai-chinh", "hop-dong"]
STARTER_POOLS = [
    "daily0 giao-tiep daily1 daily2 starter2",
    "giao-thong mua-sam nha-hang giao-tiep",
    "cai-lon school_skills office cam-xuc",
    "school_skills starter3 social cai-lon",
    "van-phong giao-thong office du-lich",
    "delivery mua-sam san-xuat nha-hang",
    "tai-chinh tuyen-dung san-xuat van-phong",
    "hop-dong tai-chinh starter7 office",
]

EXAMS = [
    ("TOEIC", "TOEIC Listening Part 1–2 · Chuyện gì đang diễn ra?",
     "van-phong", "CO_BAN", "TOEIC Listening", "photo starter5 daily3 van-phong hotel_food",
     "Quan sát một cảnh ở văn phòng, cửa hàng hoặc nhà ga. Luyện miêu tả hành động và trả lời câu hỏi ngắn về nơi chốn, thời gian và người thực hiện."),
    ("TOEIC", "TOEIC Listening Part 3–4 · Khi loa sân bay gọi tên bạn",
     "du-lich", "TRUNG_CAP", "TOEIC Listening", "airport du-lich travel_services listening giao-thong",
     "Nghe thông báo đổi cổng, hội thoại ở quầy vé hoặc hướng dẫn tìm hành lý. Tập bắt chi tiết về địa điểm, giờ khởi hành và bước tiếp theo."),
    ("TOEIC", "TOEIC Reading Part 5–6 · Email trước giờ tan ca",
     "van-phong", "TRUNG_CAP", "TOEIC Reading", "office van-phong starter7 starter6 tuyen-dung",
     "Đọc thư bàn giao, thư đổi lịch và thông báo nội bộ. Dùng ngữ cảnh để chọn từ loại, cụm từ và từ nối khi điền chỗ trống."),
    ("TOEIC", "TOEIC Reading Part 7 · Kiện hàng đi đâu mất?",
     "san-xuat", "TRUNG_CAP", "TOEIC Reading", "delivery san-xuat mua-sam starter6 starter7",
     "Đối chiếu email của khách, xác nhận đơn hàng và thông báo giao nhận. Tập xác định mã theo dõi, tình trạng hàng và phương án xử lý."),
    ("TOEIC", "TOEIC Reading Part 7 · Hồ sơ về trước giờ phỏng vấn",
     "tuyen-dung", "NANG_CAO", "TOEIC Reading", "tuyen-dung career starter7 office van-phong",
     "Đối chiếu tin tuyển dụng, thư mời phỏng vấn và thông báo nhận việc. Tập tìm yêu cầu hồ sơ, mốc thời gian và điều kiện làm việc."),
    (None, "IELTS Listening · Ghi đúng tên, số và lối rẽ",
     "giao-duc", "CO_BAN", "IELTS Listening", "listening giao-thong giao-duc giai-tri education",
     "Luyện từ vựng cho dạng điền biểu mẫu và điền nhãn bản đồ qua tình huống đăng ký lớp, hỏi đường trong trường và đặt tour."),
    (None, "IELTS Reading · Đọc về thiên nhiên trước khi hết giờ",
     "moi-truong", "NANG_CAO", "IELTS Reading", "environment moi-truong conservation wildlife",
     "Tập nhận ra cách diễn đạt tương đương trong bài đọc về bảo tồn và khí hậu. Ôn các cụm giúp xác định ý chính, nguyên nhân và hệ quả."),
    (None, "IELTS Writing Task 1 · Khi đường biểu đồ đổi hướng",
     "giao-duc", "TRUNG_CAP", "IELTS Writing", "chart chart_related",
     "Viết đoạn tổng quan từ biểu đồ tự biên soạn, so sánh số liệu và chọn cách diễn đạt phù hợp cho các thay đổi, tỷ lệ và dự báo."),
    (None, "IELTS Writing Task 2 · Thành phố đáng sống cần gì?",
     "giao-thong", "NANG_CAO", "IELTS Writing", "city social argument environment",
     "Luyện lập luận về đi lại, nhà ở và môi trường đô thị. Dùng từ vựng để nêu quan điểm, cân nhắc đánh đổi và đưa ví dụ."),
    (None, "IELTS Speaking · Kể về một người bạn ngưỡng mộ",
     "cam-xuc", "TRUNG_CAP", "IELTS Speaking", "role_models relationships cam-xuc relationship_actions",
     "Tập nói theo cue card về một người có ảnh hưởng đến bạn. Dùng các từ chỉ tính cách, trải nghiệm và hành động để kể câu chuyện có chi tiết."),
]

SCHOOL = [
    ("Điều gì làm nên con người mình?", "lich-su", "Con người, bản sắc và mối quan hệ",
     [(1, 76), (428, 455)]),
    ("Thành phố lớn lên thế nào?", "moi-truong", "Môi trường, đô thị và du lịch",
     [(77, 155), (456, 460)]),
    ("Nghề ngày mai có gì khác?", "tuyen-dung", "Nghề nghiệp và công nghệ",
     [(156, 227)]),
    ("Tò mò như một nhà khoa học", "khoa-hoc", "Khám phá, học tập và sức khỏe",
     [(228, 293), (461, 471)]),
    ("Từ bản tin đến chuyện cộng đồng", "tin-tuc", "Truyền thông và các vấn đề xã hội",
     [(294, 356)]),
    ("Nói có ý, viết có mạch", "giao-duc", "Cụm động từ, từ nối và diễn đạt quan điểm",
     [(357, 427)]),
]

SQL = """
SET @expansion_editor = (SELECT id FROM nguoi_dung WHERE email = 'library-editor@vocab.local');

INSERT INTO bo_the (chu_so_huu_id, chu_de_id, ten, mo_ta, trinh_do, muc_tieu,
                    quyen_truy_cap, trang_thai_kiem_duyet, bo_mau)
SELECT @expansion_editor, topic.id, entry.ten, entry.mo_ta, entry.trinh_do, entry.muc_tieu,
       'RIENG_TU', 'BINH_THUONG', TRUE
FROM JSON_TABLE(@expansion_catalog, '$[*]' COLUMNS (
    ten VARCHAR(150) PATH '$.ten',
    cu VARCHAR(150) PATH '$.cu',
    chu_de VARCHAR(100) PATH '$.chuDe',
    mo_ta VARCHAR(1000) PATH '$.moTa',
    trinh_do VARCHAR(20) PATH '$.trinhDo',
    muc_tieu VARCHAR(20) PATH '$.mucTieu'
)) entry
JOIN chu_de topic ON topic.ten = entry.chu_de
WHERE NOT EXISTS (
    SELECT 1 FROM bo_the deck
    WHERE deck.bo_mau AND deck.xoa_at IS NULL AND deck.chu_so_huu_id = @expansion_editor
      AND deck.ten IN (entry.ten, entry.cu)
);

SET @expansion_decks = (
    SELECT JSON_OBJECTAGG(ten, id)
    FROM (
        SELECT entry.ten, deck.id,
               ROW_NUMBER() OVER (PARTITION BY entry.ten ORDER BY deck.ten = entry.ten DESC, deck.id) AS choice
        FROM JSON_TABLE(@expansion_catalog, '$[*]' COLUMNS (
            ten VARCHAR(150) PATH '$.ten',
            cu VARCHAR(150) PATH '$.cu'
        )) entry
        JOIN bo_the deck ON deck.bo_mau AND deck.xoa_at IS NULL AND deck.chu_so_huu_id = @expansion_editor
            AND deck.ten IN (entry.ten, entry.cu)
    ) ranked
    WHERE choice = 1
);

UPDATE bo_the deck
JOIN JSON_TABLE(@expansion_catalog, '$[*]' COLUMNS (
    ten VARCHAR(150) PATH '$.ten',
    chu_de VARCHAR(100) PATH '$.chuDe',
    trinh_do VARCHAR(20) PATH '$.trinhDo',
    muc_tieu VARCHAR(20) PATH '$.mucTieu'
)) entry ON deck.id = JSON_EXTRACT(@expansion_decks, CONCAT('$.', JSON_QUOTE(entry.ten)))
JOIN chu_de topic ON topic.ten = entry.chu_de
SET deck.ten = entry.ten, deck.chu_de_id = COALESCE(deck.chu_de_id, topic.id),
    deck.muc_tieu = entry.muc_tieu, deck.trinh_do = entry.trinh_do,
    deck.version = deck.version + 1, deck.updated_at = UTC_TIMESTAMP(3)
WHERE deck.ten <> entry.ten OR deck.chu_de_id IS NULL
   OR NOT (deck.muc_tieu <=> entry.muc_tieu AND deck.trinh_do = entry.trinh_do);

INSERT INTO the_tu_vung (bo_the_id, tu, tu_loai, nghia_vi, phien_am, vi_du_en, dich_vi, do_kho, nguon)
WITH capacity AS (
    SELECT deck.id, entry.target - CAST((
        SELECT COUNT(*) FROM the_tu_vung card
        WHERE card.bo_the_id = deck.id AND card.xoa_at IS NULL AND NOT card.an_kiem_duyet
    ) AS SIGNED) AS remaining
    FROM JSON_TABLE(@expansion_catalog, '$[*]' COLUMNS (
        ten VARCHAR(150) PATH '$.ten',
        target INT PATH '$.soThe'
    )) entry
    JOIN bo_the deck ON deck.id = JSON_EXTRACT(@expansion_decks, CONCAT('$.', JSON_QUOTE(entry.ten)))
), missing AS (
    SELECT capacity.id, capacity.remaining, card.*,
           ROW_NUMBER() OVER (PARTITION BY capacity.id ORDER BY card.sequence_no) AS choice
    FROM JSON_TABLE(@expansion_catalog, '$[*]' COLUMNS (
        ten VARCHAR(150) PATH '$.ten',
        NESTED PATH '$.the[*]' COLUMNS (
            sequence_no FOR ORDINALITY,
            tu VARCHAR(100) PATH '$.tu',
            loai VARCHAR(30) PATH '$.loai',
            nghia VARCHAR(500) PATH '$.nghia',
            ipa VARCHAR(100) PATH '$.ipa',
            vi_du VARCHAR(300) PATH '$.viDu',
            dich VARCHAR(300) PATH '$.dich',
            do_kho INT PATH '$.doKho',
            nguon VARCHAR(500) PATH '$.nguon'
        )
    )) card
    JOIN capacity ON capacity.id = JSON_EXTRACT(@expansion_decks, CONCAT('$.', JSON_QUOTE(card.ten)))
    WHERE capacity.remaining > 0 AND NOT EXISTS (
        SELECT 1 FROM the_tu_vung existing WHERE existing.bo_the_id = capacity.id AND existing.tu = card.tu
    )
)
SELECT id, tu, loai, nghia, ipa, vi_du, dich, do_kho, nguon
FROM missing WHERE choice <= remaining
ORDER BY id, sequence_no;

INSERT INTO nhan (ten)
SELECT DISTINCT entry.nhan
FROM JSON_TABLE(@expansion_catalog, '$[*]' COLUMNS (
    NESTED PATH '$.nhan[*]' COLUMNS (nhan VARCHAR(50) PATH '$')
)) entry
WHERE entry.nhan IS NOT NULL
  AND NOT EXISTS (SELECT 1 FROM nhan existing WHERE existing.ten = entry.nhan);

INSERT INTO the_nhan (the_id, nhan_id)
SELECT card.id, tag.id
FROM JSON_TABLE(@expansion_catalog, '$[*]' COLUMNS (
    ten VARCHAR(150) PATH '$.ten',
    NESTED PATH '$.nhan[*]' COLUMNS (nhan VARCHAR(50) PATH '$')
)) entry
JOIN nhan tag ON tag.ten = entry.nhan
JOIN the_tu_vung card ON card.bo_the_id = JSON_EXTRACT(@expansion_decks, CONCAT('$.', JSON_QUOTE(entry.ten)))
WHERE card.xoa_at IS NULL AND NOT card.an_kiem_duyet
  AND NOT EXISTS (SELECT 1 FROM the_nhan link WHERE link.the_id = card.id AND link.nhan_id = tag.id);
"""


def word_key(word):
    folded = unicodedata.normalize("NFKD", word.strip().casefold())
    return "".join(char for char in folded if not unicodedata.combining(char))


def workbook(slug):
    _, rows = read_dicts(XLSX_DIR / f"{slug}.xlsx")
    return [
        dict(tu=row["tu"], loai=row["tuLoai"], ipa=row["phienAm"], nghia=row["nghiaVi"],
             viDu=row["viDuEn"], dich=row["dichVi"], doKho=int(row["doKho"]),
             nguon=row["nguon"] or SOURCE)
        for row in rows
    ]


def existing_catalog(name, source):
    sql = SQL_OUT.with_name(f"R__library_{name}.sql").read_text(encoding="utf-8")
    literal = sql.split(" = '[", 1)[1].split("]';", 1)[0]
    decks = json.loads("[" + literal.replace("''", "'") + "]")
    level = {"MOI_BAT_DAU": 1, "CO_BAN": 2, "TRUNG_CAP": 3, "NANG_CAO": 4}
    for deck in decks:
        for card in deck["the"]:
            card.update(doKho=level[deck["trinhDo"]], nguon=source)
    return decks


def candidates(base, pool_names, pools):
    chosen = {word_key(card["tu"]): card for card in base}
    for row in zip_longest(*(pools[name] for name in pool_names.split())):
        for card in row:
            if card is not None:
                chosen.setdefault(word_key(card["tu"]), card)
    return list(chosen.values())


def selection(base, pool_names, count, pools):
    chosen = candidates(base, pool_names, pools)
    if len(chosen) < count:
        raise ValueError(f"Expected {count} cards, found {len(chosen)} with {pool_names}")
    return chosen[:count]


def deck(name, topic, goal, level, description, cards, old=None, tags=(), reserve=()):
    return dict(ten=name, cu=old, chuDe=topic, mucTieu=goal, trinhDo=level,
                moTa=description, the=cards, nhan=list(tags), reserve=reserve)


def extend_deck(name, old, topic, goal, level, description, base, pool, pools):
    cards = candidates(base, pool, pools)
    if len(cards) < 60:
        raise ValueError(f"Expected at least 60 cards for {name}")
    return deck(name, topic, goal, level, description, cards[:60], old=old, reserve=cards[60:65])


def subpool(pools, sources, terms):
    words = {card["tu"]: card for name in sources.split() for card in pools[name]}
    return [words[term] for term in terms.split("|")]


def main():
    pools = {slug: workbook(slug) for slug in DECKS}
    pools.update({slug: workbook(slug) for slug in ("bong-da", "cai-lon")})
    school = workbook("lop-12")
    school_pools = {
        "role_models": (1, 35), "heritage": (36, 76), "environment": (77, 130), "city": (131, 155),
        "career": (156, 192), "technology": (193, 227), "science": (228, 249),
        "education": (250, 293), "media": (294, 313), "social": (314, 356),
        "school_skills": (357, 427), "argument": (382, 427),
        "relationships": (428, 455), "health": (461, 471),
    }
    pools.update({name: school[start - 1:end] for name, (start, end) in school_pools.items()})

    daily = existing_catalog("daily_life", SOURCE)
    starter = existing_catalog("starter", SOURCE)
    pools.update({f"daily{i}": item["the"] for i, item in enumerate(daily)})
    pools.update({f"starter{i}": item["the"] for i, item in enumerate(starter, 1)})
    with (ROOT / "data" / "library_exam_cards.tsv").open(encoding="utf-8", newline="") as source:
        for card in csv.DictReader(source, delimiter="\t"):
            name = card.pop("group")
            card.update(doKho=3, nguon=SOURCE)
            pools.setdefault(name, []).append(card)

    pools["chart_related"] = subpool(
        pools, "tai-chinh city environment social starter8 san-xuat marketing tin-tuc career technology van-phong",
        "forecast|data|output|productivity|revenue|expense|profit|loss|sales|market share|balance|budget|quarterly|"
        "deficit|surplus|population|overpopulation|congestion|cost of living|standard of living|inflation|"
        "investment|unemployment|poverty|income|wage|salary|trade|export|import|emission|carbon footprint|cash flow"
    )
    pools["finance"] = subpool(
        pools, "starter6 starter7 starter8 marketing career tin-tuc",
        "reimbursement|estimate|allocate|collateral|surplus|deficit|quote|sales|quota|retail price|"
        "wholesale|conversion rate|market share|salary|income|wage|economy|inflation|benchmark|discrepancy"
    )
    pools["travel_services"] = subpool(
        pools, "nha-hang listening giao-thong starter5 starter6 airport",
        "shuttle bus|terminal|ticket|passenger|lobby|fare|timetable|platform|reservation|"
        "single room|check out|room service|vacancy|receptionist|hotel|waiting list|lost property|"
        "reference number|entrance hall|next to|opposite|bring along|fully booked"
    )
    pools["hotel_food"] = subpool(
        pools, "nha-hang am-thuc travel_services starter6 listening",
        "reservation|appetizer|main course|dessert|beverage|chef|vegetarian|allergy|"
        "takeaway|single room|room service|amenities|vacancy|housekeeping|banquet|"
        "lobby|suite|cuisine|portion|catering|spicy|occupancy|check out|complimentary|"
        "recipe|ingredient|seasoning|garnish|in advance|fully booked|reference number|waiting list"
    )
    pools["logistics"] = subpool(
        pools, "starter6 starter7 mua-sam san-xuat photo",
        "procurement|vendor|bid|estimate|invoice|shipment|purchase|confirm|stock|"
        "tracking number|shipping fee|defective|in stock|out of stock|load|loading bay|"
        "wheel a cart|stack|sort"
    )
    pools["office_tech"] = subpool(
        pools, "van-phong mang-xa-hoi starter5 technology cong-nghe",
        "device|printer|attachment|hacker|phishing|scam|privacy|automation|automatic|algorithm|"
        "data|machine learning|email|gadget|correspondence"
    )
    pools["health_actions"] = subpool(
        pools, "health the-thao am-thuc starter1 daily4",
        "hygiene|nutrition|balanced diet|obesity|lifestyle|mental health|vaccine|disease|"
        "treatment|cure|symptom|warm up|stretch|workout|endurance|muscle|"
        "rest|exercise|healthy|hurt|feel better|hungry|broth|ingredient"
    )
    pools["clothing_shop"] = subpool(
        pools, "mua-sam starter2 marketing tinh-ban photo",
        "size|fitting room|price|discount|bargain|purchase|receipt|refund|exchange|"
        "in stock|out of stock|brand|affordable|clearance sale|retailer|display case|fold|"
        "reach for|wedding|groom|bride|packaging|customer|retail price"
    )
    pools["arts"] = subpool(
        pools, "giai-tri so-thich lich-su starter4",
        "concert|festival|exhibition|museum|audience|performance|stage|venue|intermission|"
        "premiere|gallery|rehearsal|photography|pottery|origami|craft|knitting|"
        "temple|monument|artifact|folklore|legend|convey|articulate"
    )
    pools["conservation"] = subpool(
        pools, "environment moi-truong wildlife",
        "biodiversity|habitat|species|endangered|extinct|extinction|wildlife|ecosystem|"
        "poaching|reserve|conservation|conserve|deforestation|protect|ecotourism|"
        "climate change|flood|drought|pollution|landfill|"
        "greenhouse gas|carbon footprint|heatwave"
    )
    pools["relationship_actions"] = subpool(
        pools, "tinh-ban cai-lon gia-dinh starter3 daily7 cam-xuc",
        "friend|friendship|trust|share|promise|forgive|apologize|relationship|make up|"
        "hang out|acquaintance|loyal|supportive|grow up|look after|get together|"
        "encourage|confident|regret|rely on|argue|disagree|misunderstand"
    )
    pools["sales"] = pools["mua-sam"] + pools["starter6"]

    catalog = [
        extend_deck(TOPIC_TITLES[slug], topic, topic, goal, level, f"Từ vựng theo chủ đề {topic.lower()}.",
                    pools[slug], TOPIC_POOLS[slug], pools)
        for slug, (topic, goal, level) in DECKS.items()
    ]
    for item, pool in zip(daily[1:], DAILY_POOLS, strict=True):
        catalog.append(extend_deck(item["ten"], item["ten"], item["chuDe"], item["mucTieu"], item["trinhDo"],
                                   item["moTa"], item["the"], pool, pools))
    for item, topic_slug, pool in zip(starter, STARTER_TOPICS, STARTER_POOLS, strict=True):
        catalog.append(extend_deck(item["ten"], item["ten"], DECKS[topic_slug][0], item["mucTieu"], item["trinhDo"],
                                   item["moTa"], item["the"], pool, pools))

    for goal, name, slug, level, skill, pool, description in EXAMS:
        first_pool, *remaining = pool.split()
        base = pools[first_pool] if first_pool in {"chart", "photo"} else []
        pool = " ".join(remaining) if base else pool
        tags = (skill,) if goal else ("IELTS", skill)
        catalog.append(deck(name, DECKS[slug][0], goal, level, description,
                            selection(base, pool, 80, pools), tags=tags))

    school_indices = []
    for title, slug, focus, ranges in SCHOOL:
        indices = [index for first, last in ranges for index in range(first - 1, last)]
        school_indices.extend(indices)
        cards = [dict(school[index], nguon=SCHOOL_SOURCE) for index in indices]
        catalog.append(deck(f"Tiếng Anh 12 · {title}", DECKS[slug][0], None, "TRUNG_CAP",
                            f"{focus}. Chuyên đề ôn từ vựng tự biên soạn cho học sinh lớp 12.",
                            cards, tags=("Tiếng Anh 12",)))
    if sorted(school_indices) != list(range(len(school))):
        raise ValueError("The school decks must cover every workbook row exactly once")

    catalog.append(deck("60 từ bỏ túi cho một tuần bất ngờ", "Khác", None, "CO_BAN",
                        "Đổi lịch hẹn, tra cứu tin tức, đi lại, mua sắm và xử lý những việc nhỏ trong tuần.",
                        selection([], "daily3 office mua-sam media daily4 daily6 starter2", 60, pools),
                        tags=("Từ vựng tổng hợp",)))
    return catalog


def write(catalog, *, output=OUTPUT, expected_count=62, prefix="", minimum_size=51):
    if len(catalog) != expected_count or len({word_key(item["ten"]) for item in catalog}) != len(catalog):
        raise ValueError(f"Expected {expected_count} decks with unique names")
    sizes = dict(tu=100, loai=30, ipa=100, nghia=500, viDu=300, dich=300, nguon=500)
    blocks = []
    for item in catalog:
        size = len(item["the"])
        cards = [*item["the"], *item["reserve"]]
        if not minimum_size <= size <= 200 or len({word_key(card["tu"]) for card in cards}) != len(cards):
            raise ValueError(f"Invalid card count or duplicate word: {item['ten']}")
        for card in cards:
            if (any(not card[key].strip() or len(card[key]) > length for key, length in sizes.items())
                    or not (card["ipa"].startswith("/") and card["ipa"].endswith("/"))
                    or not 1 <= card["doKho"] <= 5):
                raise ValueError(f"Invalid card in {item['ten']}: {card}")
        metadata = {key: value for key, value in item.items() if key not in {"the", "reserve"}}
        header = json.dumps(dict(metadata, soThe=size), ensure_ascii=False)
        body = ",\n".join("  " + json.dumps(card, ensure_ascii=False) for card in cards)
        blocks.append(header[:-1] + ', "the": [\n' + body + "\n]}")

    data = sql_text(",\n".join(blocks))
    output.write_text(prefix + f"SET @expansion_catalog = '[\n{data}\n]';\n" + SQL, encoding="utf-8", newline="\n")


if __name__ == "__main__":
    sys.stdout.reconfigure(encoding="utf-8")
    library = main()
    write(library)
    print(f"{OUTPUT.name}: {len(library)} decks, {sum(len(item['the']) for item in library)} cards")
