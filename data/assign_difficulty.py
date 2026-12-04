import collections
import json
import re
import sys
from pathlib import Path

from xlsx_io import read_dicts, read_table, write_rows

ROOT = Path(__file__).resolve().parent.parent
XLSX_DIR = ROOT / "data" / "xlsx"
SEED_DIR = ROOT / "backend" / "k28" / "src" / "main" / "resources" / "db" / "seed"
SEED_FILES = ["R__library_starter.sql", "R__library_daily_life.sql"]
SQL_OUT = SEED_DIR / "R__library_zz_do_kho.sql"
REPORT_OUT = ROOT / "data" / "do_kho_ngoai_danh_sach.xlsx"

NGSL_BANDS = ((700, 1), (1700, 2))
NGSL_LAST_BAND = 3
SPECIALIZED_LISTS = (("TSL_12_stats.xlsx", 4), ("NAWL_12_stats.xlsx", 5))
EVERYDAY_OVERRIDES = {"airport": 2, "fever": 3, "hello": 1, "hungry": 2, "pillow": 3}


def read_rows(path):
    return [row for row in read_table(path) if not row[0].startswith("##")]


def load(list_dir):
    ranks = {row[0].strip().lower(): int(row[1]) for row in read_rows(list_dir / "NGSL_12_stats.xlsx")[1:]}
    forms = {}
    for row in read_rows(list_dir / "NGSL_12_lemmatized_for_teaching.xlsx"):
        head = row[0].strip().lower()
        for form in row:
            if form.strip():
                forms.setdefault(form.strip().lower(), head)
    specialized = {}
    for name, level in SPECIALIZED_LISTS:
        for row in read_rows(list_dir / name)[1:]:
            specialized.setdefault(row[0].strip().lower(), level)
    return ranks, forms, specialized


def token_level(token, ranks, forms, specialized):
    head = token if token in ranks else forms.get(token)
    if head in ranks:
        return next((level for limit, level in NGSL_BANDS if ranks[head] <= limit), NGSL_LAST_BAND)
    return specialized.get(token)


def word_level(word, lists):
    text = word.strip().lower()
    if text in EVERYDAY_OVERRIDES:
        return EVERYDAY_OVERRIDES[text]
    whole = token_level(text, *lists)
    if whole is not None:
        return whole
    levels = [token_level(token, *lists) for token in re.findall(r"[a-z']+", text)]
    if len(levels) > 1 and all(level is not None for level in levels):
        return max(levels)
    return None


def seed_words():
    words = set()
    for name in SEED_FILES:
        text = (SEED_DIR / name).read_text(encoding="utf-8")
        words.update(m.replace("''", "'") for m in re.findall(r'"tu"\s*:\s*"((?:[^"\\]|\\.)*)"', text))
    return words


def main(list_dir, baseline_dir):
    lists = load(Path(list_dir))
    baseline = Path(baseline_dir) if baseline_dir else XLSX_DIR
    levels = {}
    off_list = {}

    def assign(word, current):
        key = word.strip().lower()
        level = word_level(word, lists)
        if level is None:
            off_list.setdefault(key, current)
        else:
            levels[key] = level
        return level

    for path in sorted(XLSX_DIR.glob("*.xlsx")):
        fields, rows = read_dicts(baseline / path.name)
        for row in rows:
            level = assign(row["tu"], row["doKho"])
            if level is not None:
                row["doKho"] = str(level)
        write_rows(path, fields, [[int(row[f]) if f == "doKho" and row[f] else row[f] for f in fields] for row in rows])
    for word in seed_words():
        assign(word, "")

    catalog = json.dumps([{"tu": w, "doKho": levels[w]} for w in sorted(levels)], ensure_ascii=False,
                         separators=(",", ":"))
    literal = catalog.replace("\\", "\\\\").replace("'", "''").replace("},{", "},\n{")
    SQL_OUT.write_text(
        f"SET @difficulty_catalog = '{literal}';\n\n"
        "UPDATE the_tu_vung card\n"
        "JOIN bo_the deck ON deck.id = card.bo_the_id AND deck.bo_mau = TRUE\n"
        "JOIN JSON_TABLE(@difficulty_catalog, '$[*]' COLUMNS (\n"
        "    tu VARCHAR(100) PATH '$.tu',\n"
        "    do_kho INT PATH '$.doKho'\n"
        ")) catalog ON LOWER(TRIM(card.tu)) = catalog.tu COLLATE utf8mb4_0900_ai_ci\n"
        "SET card.do_kho = catalog.do_kho, card.version = card.version + 1, card.updated_at = UTC_TIMESTAMP(3)\n"
        "WHERE card.do_kho <> catalog.do_kho;\n",
        encoding="utf-8", newline="\n")

    write_rows(REPORT_OUT, ["tu", "doKhoCu"], sorted(off_list.items()))

    print("listed", len(levels), "levels", dict(sorted(collections.Counter(levels.values()).items())),
          "off_list", len(off_list))


if __name__ == "__main__":
    main(sys.argv[1], sys.argv[2] if len(sys.argv) > 2 else None)
