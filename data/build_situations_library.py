from pathlib import Path

from build_library_expansion import SOURCE, SQL_OUT, deck, word_key, write
from build_life_library import TOPICS


COLLECTION_TAG = "Tiếng Anh theo tình huống"
OUTPUT = SQL_OUT.with_name("R__library_y_tinh_huong.sql")
INPUT = Path(__file__).with_name("library_situations.txt")
LEVELS = {"MOI_BAT_DAU": 1, "CO_BAN": 2, "TRUNG_CAP": 3, "NANG_CAO": 4}


def build():
    catalog = []
    for line in INPUT.read_text(encoding="utf-8").splitlines():
        if not line or line.startswith("#"):
            continue
        if line.startswith("[") and line.endswith("]"):
            slug, level, title, description, *goal = line[1:-1].split("|")
            topic = TOPICS[slug]
            target, = goal or ["GIAO_TIEP"]
            goal_tag = {"GIAO_TIEP": "Giao tiếp", "TOEIC": "TOEIC"}[target]
            tags = (COLLECTION_TAG, topic, goal_tag)
            catalog.append(deck(title, topic, target, level, description, [], tags=tags))
        else:
            word, part_of_speech, ipa, meaning, example, translation = line.split("|")
            current = catalog[-1]
            current["the"].append(dict(tu=word, loai=part_of_speech, ipa=f"/{ipa}/", nghia=meaning,
                                      viDu=example, dich=translation, doKho=LEVELS[current["trinhDo"]],
                                      nguon=SOURCE))

    sizes = [len(item["the"]) for item in catalog]
    if len(sizes) != len(set(sizes)):
        raise ValueError(f"Situation decks must have different sizes: {sizes}")

    words = [word_key(card["tu"]) for item in catalog for card in item["the"]]
    if len(words) != len(set(words)):
        raise ValueError("The situation catalog contains a repeated term")
    return catalog


if __name__ == "__main__":
    catalog = build()
    write(catalog, output=OUTPUT, expected_count=22, minimum_size=6)
    print(f"{OUTPUT.name}: {len(catalog)} decks, {sum(len(item['the']) for item in catalog)} cards")
