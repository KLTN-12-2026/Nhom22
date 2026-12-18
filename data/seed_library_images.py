import argparse
import csv
import hashlib
import json
import os
import re
import subprocess
import sys
from collections import Counter
from dataclasses import dataclass
from pathlib import Path


DATA = Path(__file__).resolve().parent
PHOTO_DIR = DATA / "library_photos"
SAMPLE_OWNER = "library-editor@vocab.local"
READ_CARDS = f"""
SELECT JSON_ARRAY(b.id, c.id, b.ten, c.tu, c.nghia_vi, c.vi_du_en, x.tep_id)
FROM bo_the b
JOIN nguoi_dung u ON u.id = b.chu_so_huu_id
JOIN the_tu_vung c ON c.bo_the_id = b.id AND c.xoa_at IS NULL
LEFT JOIN the_tep x ON x.the_id = c.id AND x.vai_tro = 'ANH'
WHERE b.bo_mau AND b.xoa_at IS NULL AND u.email = '{SAMPLE_OWNER}'

"""


@dataclass(frozen=True)
class Card:
    deck_id: int
    id: int
    deck: str
    word: str
    meaning: str
    example: str | None
    file_id: int | None


@dataclass(frozen=True)
class Asset:
    object_key: str
    sha256: str
    content: bytes


def mysql(container, sql):
    command = [
        "docker", "exec", "-i", container, "sh", "-c",
        'MYSQL_PWD="$MYSQL_PASSWORD" mysql --default-character-set=utf8mb4 '
        '-u "$MYSQL_USER" -D "$MYSQL_DATABASE" -BNr',
    ]
    result = subprocess.run(command, input=sql.encode("utf-8"), capture_output=True, check=True)
    return result.stdout.decode("utf-8").splitlines()


def rules():
    with (DATA / "library_photo_senses.tsv").open(encoding="utf-8", newline="") as source:
        return [
            (
                re.compile(row["word"], re.I), re.compile(row["meaning"], re.I),
                re.compile(row["example"], re.I), row["photo"],
            )
            for row in csv.DictReader(source, delimiter="\t")
        ]


def match_cards(cards):
    selectors = rules()
    by_word = {
        word: [(meaning, example, photo) for term, meaning, example, photo in selectors if term.fullmatch(word)]
        for word in {card.word for card in cards}
    }
    matched = {}
    for card in cards:
        photos = {
            photo for meaning, example, photo in by_word[card.word]
            if meaning.search(card.meaning) and example.search(card.example or "")
        }
        if len(photos) > 1:
            raise ValueError(f"Ambiguous photograph for {card.word!r} ({card.meaning!r})")
        if photos:
            matched[card] = photos.pop()
    return matched


def load_photos(names):
    assets = {}
    for name in sorted(names):
        if not re.fullmatch(r"[a-z0-9-]+[.]jpg", name):
            raise ValueError(f"Invalid photo filename {name!r}")
        content = (PHOTO_DIR / name).read_bytes()
        if len(content) > 2 * 1024 * 1024 or not content.startswith(b"\xff\xd8\xff"):
            raise ValueError(f"Invalid JPEG for {name}")
        checksum = hashlib.sha256(content).hexdigest()
        assets[name] = Asset(f"seed/library-photos/{checksum}.jpg", checksum, content)
    return assets


def upload_assets(assets, endpoint, bucket):
    import boto3
    from botocore.config import Config
    from botocore.exceptions import ClientError

    s3 = boto3.client(
        "s3",
        endpoint_url=endpoint,
        region_name="us-east-1",
        aws_access_key_id=os.environ["S3_ACCESS_KEY"],
        aws_secret_access_key=os.environ["S3_SECRET_KEY"],
        config=Config(s3={"addressing_style": "path"}),
    )
    for asset in {item.object_key: item for item in assets}.values():
        try:
            head = s3.head_object(Bucket=bucket, Key=asset.object_key)
        except ClientError as error:
            if error.response["Error"]["Code"] not in {"404", "NotFound", "NoSuchKey"}:
                raise
            s3.put_object(
                Bucket=bucket, Key=asset.object_key, Body=asset.content,
                ContentType="image/jpeg", Metadata={"sha256": asset.sha256},
            )
        else:
            if head["ContentLength"] != len(asset.content) or head["Metadata"].get("sha256") != asset.sha256:
                raise ValueError(f"Unexpected image already occupies {asset.object_key}")


def write_links(container, assignments):
    payload = [
        [card.id, card.word, card.meaning, card.example, asset.object_key, asset.sha256, len(asset.content)]
        for card, asset in assignments.items()
    ]
    encoded = json.dumps(payload, ensure_ascii=False).encode("utf-8").hex()
    result = mysql(container, f"""
        CREATE TEMPORARY TABLE library_image_seed AS
        SELECT * FROM JSON_TABLE(CONVERT(0x{encoded} USING utf8mb4), '$[*]' COLUMNS (
            card_id BIGINT PATH '$[0]', word VARCHAR(100) PATH '$[1]', meaning VARCHAR(500) PATH '$[2]',
            example VARCHAR(300) PATH '$[3]', object_key VARCHAR(200) PATH '$[4]',
            sha256 CHAR(64) PATH '$[5]', bytes BIGINT PATH '$[6]'
        )) AS assets;
        ALTER TABLE library_image_seed ADD PRIMARY KEY (card_id);
        START TRANSACTION;
        SET @owner = (SELECT id FROM nguoi_dung WHERE email = '{SAMPLE_OWNER}');
        SELECT c.id FROM library_image_seed s
        JOIN the_tu_vung c ON c.id = s.card_id ORDER BY c.id FOR UPDATE OF c;
        CREATE TEMPORARY TABLE library_image_pending AS
        SELECT s.* FROM library_image_seed s
        JOIN the_tu_vung c ON c.id = s.card_id AND c.xoa_at IS NULL
          AND BINARY c.tu = BINARY s.word AND BINARY c.nghia_vi = BINARY s.meaning
          AND (BINARY c.vi_du_en <=> BINARY s.example)
        JOIN bo_the b ON b.id = c.bo_the_id AND b.xoa_at IS NULL
          AND b.bo_mau AND b.chu_so_huu_id = @owner
        WHERE NOT EXISTS (
            SELECT 1 FROM the_tep x WHERE x.the_id = c.id AND x.vai_tro = 'ANH'
        );
        INSERT INTO tep_tin (chu_so_huu_id, object_key, mime_type, kich_thuoc, checksum, loai, hoan_tat_at)
        SELECT DISTINCT @owner, p.object_key, 'image/jpeg', p.bytes, p.sha256, 'ANH', UTC_TIMESTAMP(3)
        FROM library_image_pending p
        WHERE NOT EXISTS (SELECT 1 FROM tep_tin t WHERE t.object_key = p.object_key);
        INSERT INTO the_tep (the_id, tep_id, vai_tro)
        SELECT p.card_id, t.id, 'ANH'
        FROM library_image_pending p JOIN tep_tin t ON t.object_key = p.object_key
        WHERE t.chu_so_huu_id = @owner AND t.hoan_tat_at IS NOT NULL
          AND t.xoa_at IS NULL AND t.trang_thai_xoa = 'CON_HIEU_LUC'
          AND t.checksum = p.sha256 AND t.kich_thuoc = p.bytes;
        SET @added = ROW_COUNT();
        UPDATE the_tu_vung c
        JOIN library_image_pending p ON p.card_id = c.id
        JOIN the_tep x ON x.the_id = c.id AND x.vai_tro = 'ANH'
        SET c.version = c.version + 1, c.updated_at = UTC_TIMESTAMP(3);
        COMMIT;
        SELECT @added;
    """)
    return int(result[-1])


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--apply", action="store_true")
    parser.add_argument("--mysql-container", default="vocab-mysql-1")
    parser.add_argument("--s3-endpoint", default="http://localhost:9000")
    parser.add_argument("--bucket", default=os.environ.get("S3_BUCKET", "vocab-files"))
    parser.add_argument("--report", type=Path)
    parser.add_argument("--tag", help="consider only cards with this library tag")
    args = parser.parse_args()
    sys.stdout.reconfigure(encoding="utf-8")

    query = READ_CARDS
    if args.tag:
        tag_hex = args.tag.encode("utf-8").hex()
        query += f"""
            AND EXISTS (
                SELECT 1 FROM the_nhan link
                JOIN nhan tag ON tag.id = link.nhan_id
                WHERE link.the_id = c.id AND tag.ten = CONVERT(0x{tag_hex} USING utf8mb4)
            )
        """
    cards = [Card(*json.loads(row)) for row in mysql(args.mysql_container, query + " ORDER BY b.id, c.id;")]
    matched = match_cards(cards)
    missing = [card for card in cards if card.file_id is None and card not in matched]
    assignments = {card: visual for card, visual in matched.items() if card.file_id is None}
    if args.report:
        with args.report.open("w", newline="", encoding="utf-8-sig") as target:
            report = csv.writer(target, delimiter="\t")
            report.writerow(["term", "meaning", "cards_missing_image"])
            for (word, meaning), count in Counter((card.word, card.meaning) for card in missing).most_common():
                report.writerow([word, meaning, count])
    print(
        f"{len(cards)} cards in {len({card.deck_id for card in cards})} sample decks | "
        f"{len(cards) - len(missing) - len(assignments)} existing | "
        f"{len(assignments)} planned | {len(missing)} without matched photographs",
        flush=True,
    )
    if not args.apply or not assignments:
        return
    assets = load_photos(set(assignments.values()))
    upload_assets(assets.values(), args.s3_endpoint, args.bucket)
    added = write_links(args.mysql_container, {card: assets[visual] for card, visual in assignments.items()})
    print(f"{added} image links added using {len({asset.object_key for asset in assets.values()})} JPEGs")
    if added != len(assignments):
        raise SystemExit("Some cards changed during import. Run again to verify remaining assignments.")


if __name__ == "__main__":
    main()
