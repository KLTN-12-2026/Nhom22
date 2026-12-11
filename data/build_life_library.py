import csv
from collections import Counter, defaultdict

from build_library_expansion import (
    DECKS, ROOT, SOURCE, SQL_OUT, candidates, deck, existing_catalog, main as previous_library,
    sql_text, word_key, workbook, write,
)


OUTPUT = SQL_OUT.with_name("R__library_y_doi_song.sql")
TOPICS = {
    **{slug: name for slug, (name, _, _) in DECKS.items()},
    "khac": "Khác",
    "utilities": "Điện nước & sửa chữa",
    "money": "Tiền bạc cá nhân",
    "civic": "Dịch vụ công & giấy tờ",
    "safety": "An toàn & ứng phó",
    "care": "Chăm sóc cá nhân",
    "access": "Cộng đồng & khả năng tiếp cận",
}
TOPIC_DESCRIPTIONS = {
    "utilities": "Sự cố điện nước, thiết bị gia đình và dịch vụ sửa chữa.",
    "money": "Chi tiêu, hóa đơn, giao dịch và lập ngân sách cá nhân.",
    "civic": "Biểu mẫu, hồ sơ, lịch hẹn và giao tiếp tại quầy tiếp nhận.",
    "safety": "Vị trí, cảnh báo, trợ giúp, sơ tán và an toàn nơi công cộng.",
    "care": "Thói quen vệ sinh, chăm sóc cá nhân và chuẩn bị đồ dùng.",
    "access": "Tiếp cận công trình, đi lại, giao tiếp và tham gia hoạt động cộng đồng.",
}
POOL_SOURCES = {
    "office-extra": "office office-vocab starter7",
    "business-numbers": "chart tai-chinh starter7 marketing",
    "public-service": "civic listening travel-documents giao-tiep",
    "transit": "transport-vocab daily3 city-vocab access",
    "travel": "travel-vocab hotel listening city-vocab",
    "hotel": "hotel-vocab travel-documents civic housing",
    "food-service": "food hotel-vocab home-cooking health-vocab",
    "food-extra": "food home-cooking daily2",
    "groceries": "food daily2 mua-sam home-cooking",
    "clothes": "fashion wardrobe mua-sam",
    "fashion-extra": "fashion wardrobe personal-care",
    "occasion": "wardrobe fashion family-vocab event-vocab",
    "warehouse": "delivery production-vocab photo",
    "production": "production-vocab repair business-numbers",
    "career-change": "career employment finance education",
    "greetings": "social-basics starter1 starter2 daily7",
    "discuss": "starter3 school-phrases cai-lon",
    "relationships": "people cam-xuc tinh-ban",
    "boundaries": "starter4 cai-lon people",
    "friendship": "friendship-vocab social-basics family-vocab",
    "housing-legal": "housing legal civic finance",
    "service-legal": "legal delivery mua-sam finance",
    "home": "housing home-routine repair",
    "moving": "housing home-routine repair transport-vocab",
    "small-business": "marketing delivery finance office",
    "social-net": "web media remote tech",
    "devices": "tech technology tech-safety",
    "tech-support": "tech remote office repair",
    "tech-safety": "web technology civic",
    "pharmacy": "clinic health-vocab health personal-care",
    "campus": "education listening access learning",
    "study": "learning education school-phrases office",
    "events": "event-vocab listening culture-vocab",
    "event-planning": "event-vocab office access community",
    "road": "transport-vocab daily3 safety access",
    "chores": "daily1 home-routine daily0 food",
    "family": "family-vocab home-routine people personal-care",
    "weather": "climate daily6 safety",
    "green": "environment climate civic-news",
    "fitness": "sports-vocab health clinic daily7",
    "stage": "art-vocab event-vocab photo",
    "art": "art-vocab event-vocab culture-vocab",
    "outdoors": "leisure wildlife travel-vocab climate",
    "hobbies": "leisure art-vocab learning",
    "feelings": "cam-xuc people daily5 health",
    "lab": "science science-vocab technology learning",
    "space": "science science-vocab climate",
    "museum": "culture-vocab art-vocab event-vocab civic",
    "culture": "heritage culture-vocab family-vocab",
    "news": "media civic-news web starter4",
    "city-news": "civic-news city-vocab social finance",
    "community": "social civic-news access people",
    "utilities": "repair safety housing",
    "emergency": "safety clinic climate",
    "personal-care": "care health wardrobe daily0",
    "accessibility": "access access-school listening transport-vocab",
}
BASE_POOLS = {
    "office-vocab": "van-phong", "travel-vocab": "du-lich", "hotel-vocab": "nha-hang",
    "transport-vocab": "giao-thong", "home-cooking": "am-thuc", "wardrobe": "thoi-trang",
    "production-vocab": "san-xuat", "employment": "tuyen-dung", "social-basics": "giao-tiep",
    "friendship-vocab": "tinh-ban", "housing": "nha-o", "legal": "hop-dong", "home-routine": "gia-dinh",
    "web": "mang-xa-hoi", "tech": "cong-nghe", "health-vocab": "suc-khoe", "learning": "giao-duc",
    "event-vocab": "giai-tri", "family-vocab": "gia-dinh", "climate": "moi-truong",
    "sports-vocab": "the-thao", "art-vocab": "am-nhac", "leisure": "so-thich",
    "science-vocab": "khoa-hoc", "culture-vocab": "lich-su", "civic-news": "tin-tuc",
}
SCHOOL_POOLS = {
    "heritage": (36, 76), "environment": (77, 130), "city-vocab": (131, 155),
    "career": (156, 192), "technology": (193, 227), "science": (228, 249),
    "education": (250, 293), "media": (294, 313), "social": (314, 356),
    "school-phrases": (357, 427), "people": (428, 455), "health": (461, 471),
}


def read_tsv(filename):
    with (ROOT / "data" / filename).open(encoding="utf-8", newline="") as source:
        yield from csv.DictReader(source, delimiter="\t")


def build_pools(previous):
    pools = {slug: workbook(slug) for slug in (*DECKS, "bong-da", "cai-lon")}
    for slug, item in zip(DECKS, previous[:30], strict=True):
        pools[slug] = item["the"]
    pools.update({name: workbook(slug) for name, slug in BASE_POOLS.items()})
    school = workbook("lop-12")
    pools.update({name: school[first - 1:last] for name, (first, last) in SCHOOL_POOLS.items()})
    pools["city"] = pools["city-vocab"] + pools["nha-o"] + pools["giao-thong"]
    for index, item in enumerate(existing_catalog("daily_life", SOURCE)):
        pools[f"daily{index}"] = item["the"] if index == 0 else previous[29 + index]["the"]
    for index, item in enumerate(previous[37:45], 1):
        pools[f"starter{index}"] = item["the"]
    pools["travel-documents"] = [
        card for card in pools["travel-vocab"]
        if word_key(card["tu"]) in {"passport", "visa", "customs", "boarding pass", "itinerary", "travel insurance"}
    ]
    pools["access-school"] = [
        card for card in school if word_key(card["tu"]) in {"disability", "equality", "facility", "amenity", "public transport"}
    ]
    pools["finance"] = pools["tai-chinh"] + pools["starter7"] + pools["starter8"]
    for filename in ("library_exam_cards.tsv", "library_life_cards.tsv"):
        for card in read_tsv(filename):
            group = card.pop("group")
            pools.setdefault(group, []).append(dict(card, doKho=2, nguon=SOURCE))
    pools["access-help"] = pools["access-school"] + pools["listening"] + pools["transit"]
    pools["pharmacy-shop"] = [
        card for name in ("mua-sam", "delivery", "clinic") for card in pools[name]
        if card["tu"] in {"available", "price", "receipt", "in stock", "out of stock", "order", "dosage",
                          "pharmacy", "follow-up visit", "over the counter", "bandage", "pain relief", "referral"}
    ]
    def build_group(group):
        sources = POOL_SOURCES[group]
        for source in sources.split():
            if source in POOL_SOURCES and source not in built:
                build_group(source)
        pools[group] = candidates(pools.get(group, []), sources, pools)
        built.add(group)

    built = set()
    for group in POOL_SOURCES:
        if group not in built:
            build_group(group)
    return pools


def build():
    previous = previous_library()
    old_names = {word_key(item["ten"]) for item in previous}
    pools = build_pools(previous)
    frequency = Counter()
    uses = defaultdict(list)

    def add_comparison(cards, deck_no):
        for card in cards:
            uses[word_key(card["tu"])].append(deck_no)

    for deck_no, item in enumerate(previous):
        add_comparison(item["the"], deck_no)
    catalog = []
    for item in read_tsv("library_life_decks.tsv"):
        title = item["title"]
        topic = TOPICS[item["topic"]]
        primary, *secondary = item["pools"].split()
        ordered = candidates(pools[primary][:20], " ".join([primary, *secondary]), pools)
        lead = ordered[:20]
        other = sorted(enumerate(ordered[20:]), key=lambda entry: (
            entry[0] // 8 + frequency[word_key(entry[1]["tu"])], entry[0],
        ))
        cards = []
        reserve = []
        overlap = Counter()
        for card in [*lead, *(card for _, card in other)]:
            occurrences = uses[word_key(card["tu"])]
            if len(cards) < 60 and all(overlap[deck_no] < 45 for deck_no in occurrences):
                cards.append(card)
                overlap.update(occurrences)
            else:
                reserve.append(card)
        if len(cards) != 60 or word_key(title) in old_names:
            raise ValueError(f"Invalid or repeated life deck {title}: {len(cards)} cards")
        frequency.update(word_key(card["tu"]) for card in cards)
        add_comparison(cards, len(previous) + len(catalog))
        catalog.append(deck(title, topic, "GIAO_TIEP", item["level"], item["description"],
                            cards, tags=("Đời sống thực tế", topic), reserve=reserve[:5]))
    if {item["chuDe"] for item in catalog} != set(TOPICS.values()):
        raise ValueError("The life catalog must cover every topic")
    return catalog


def topic_seed():
    values = ",\n".join(
        f"('{sql_text(TOPICS[slug])}', '{sql_text(description)}')" for slug, description in TOPIC_DESCRIPTIONS.items()
    )
    return f"INSERT INTO chu_de (ten, mo_ta) VALUES\n{values}\nAS new_topic\nON DUPLICATE KEY UPDATE mo_ta = new_topic.mo_ta;\n\n"


if __name__ == "__main__":
    catalog = build()
    write(catalog, output=OUTPUT, expected_count=66, prefix=topic_seed())
    print(f"{OUTPUT.name}: {len(catalog)} drafts, {sum(len(item['the']) for item in catalog)} cards")
