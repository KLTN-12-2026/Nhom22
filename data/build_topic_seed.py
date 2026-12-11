import json
import sys
from pathlib import Path

from import_library import DECKS, XLSX_DIR
from library_deck_titles import TOPIC_TITLES
from xlsx_io import read_dicts

ROOT = Path(__file__).resolve().parent.parent
SQL_OUT = ROOT / "backend" / "k28" / "src" / "main" / "resources" / "db" / "seed" / "R__library_chu_de.sql"

HEAD = """INSERT INTO nguoi_dung (email, ten_hien_thi, trang_thai, password_hash)
VALUES ('library-editor@vocab.local', 'VocabLearning', 'BI_KHOA', NULL)
ON DUPLICATE KEY UPDATE email = email;

SET @topic_author = (SELECT id FROM nguoi_dung WHERE email = 'library-editor@vocab.local');
SET @topic_now = UTC_TIMESTAMP(3);
"""

TAIL = """
INSERT INTO bo_the (chu_so_huu_id, chu_de_id, ten, mo_ta, trinh_do, muc_tieu, quyen_truy_cap, trang_thai_kiem_duyet, bo_mau)
SELECT @topic_author, topic.id, topic.ten, topic.mo_ta, catalog.trinh_do, catalog.muc_tieu, 'RIENG_TU', 'BINH_THUONG', TRUE
FROM JSON_TABLE(@topic_catalog, '$[*]' COLUMNS (
    chu_de VARCHAR(100) PATH '$.chuDe',
    ten_moi VARCHAR(150) PATH '$.tenMoi',
    trinh_do VARCHAR(20) PATH '$.trinhDo',
    muc_tieu VARCHAR(20) PATH '$.mucTieu'
)) catalog
JOIN chu_de topic ON topic.ten = catalog.chu_de
WHERE NOT EXISTS (
    SELECT 1 FROM bo_the existing
    WHERE existing.chu_so_huu_id = @topic_author AND existing.ten IN (topic.ten, catalog.ten_moi)
      AND existing.chu_de_id = topic.id AND existing.bo_mau = TRUE AND existing.xoa_at IS NULL
);

INSERT INTO the_tu_vung (bo_the_id, tu, tu_loai, nghia_vi, phien_am, vi_du_en, dich_vi, do_kho, nguon)
SELECT deck.id, catalog.tu, catalog.tu_loai, catalog.nghia, catalog.phien_am, catalog.vi_du, catalog.dich,
       catalog.do_kho, catalog.nguon
FROM JSON_TABLE(@topic_catalog, '$[*]' COLUMNS (
    chu_de VARCHAR(100) PATH '$.chuDe',
    ten_moi VARCHAR(150) PATH '$.tenMoi',
    NESTED PATH '$.the[*]' COLUMNS (
        tu VARCHAR(100) PATH '$.tu',
        tu_loai VARCHAR(30) PATH '$.loai',
        phien_am VARCHAR(100) PATH '$.ipa',
        nghia VARCHAR(500) PATH '$.nghia',
        vi_du VARCHAR(300) PATH '$.viDu',
        dich VARCHAR(300) PATH '$.dich',
        do_kho INT PATH '$.doKho',
        nguon VARCHAR(500) PATH '$.nguon'
    )
)) catalog
JOIN chu_de topic ON topic.ten = catalog.chu_de
JOIN bo_the deck ON deck.id = (
    SELECT MIN(candidate.id) FROM bo_the candidate
    WHERE candidate.chu_so_huu_id = @topic_author AND candidate.ten IN (topic.ten, catalog.ten_moi)
      AND candidate.chu_de_id = topic.id
      AND candidate.bo_mau = TRUE AND candidate.xoa_at IS NULL
)
WHERE NOT EXISTS (
    SELECT 1 FROM the_tu_vung existing
    WHERE existing.bo_the_id = deck.id AND existing.tu = catalog.tu
);
"""


def sql_text(value):
    return value.replace("\\", "\\\\").replace("'", "''")


def main():
    sys.stdout.reconfigure(encoding="utf-8")
    catalog = []
    for slug, (topic, goal, level) in DECKS.items():
        cards = []
        for row in read_dicts(XLSX_DIR / f"{slug}.xlsx")[1]:
            cards.append({
                "tu": row["tu"].strip(),
                "loai": row["tuLoai"] or None,
                "ipa": row["phienAm"] or None,
                "nghia": row["nghiaVi"].strip(),
                "viDu": row["viDuEn"] or None,
                "dich": row["dichVi"] or None,
                "doKho": int(row["doKho"]) if row["doKho"] else 1,
                "nguon": row["nguon"] or None,
            })
        catalog.append({"chuDe": topic, "tenMoi": TOPIC_TITLES[slug], "mucTieu": goal, "trinhDo": level, "the": cards})

    lines = ",\n".join(json.dumps(deck, ensure_ascii=False) for deck in catalog)
    body = f"SET @topic_catalog = '[\n{sql_text(lines)}\n]';\n"
    SQL_OUT.write_text(HEAD + "\n" + body + TAIL, encoding="utf-8", newline="\n")
    print(f"{SQL_OUT.name}: {len(catalog)} decks, {sum(len(d['the']) for d in catalog)} cards")


if __name__ == "__main__":
    main()
