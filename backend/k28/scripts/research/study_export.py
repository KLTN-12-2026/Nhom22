import argparse
import hashlib
import hmac
import random
import statistics
import subprocess
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[4] / "data"))
from xlsx_io import read_dicts, write_rows

CONTAINER = "vocab-mysql-1"


def participant_code(secret, user_id):
    digest = hmac.new(secret.encode("utf-8"), str(user_id).encode("utf-8"), hashlib.sha256).hexdigest()
    return "P" + digest[:10].upper()


def sql_string(value):
    return "'" + value.replace("\\", "\\\\").replace("'", "''") + "'"


def parse_tsv(text):
    lines = [line.rstrip("\r").split("\t") for line in text.split("\n") if line.rstrip("\r")]
    return [dict(zip(lines[0], line)) for line in lines[1:]]


def query(statement, container):
    command = ["docker", "exec", "-i", container, "sh", "-c",
               'MYSQL_PWD="$MYSQL_ROOT_PASSWORD" mysql --default-character-set=utf8mb4 --batch -uroot "$MYSQL_DATABASE"']
    done = subprocess.run(command, input=statement.encode("utf-8"), capture_output=True, check=False)
    if done.returncode:
        sys.exit(done.stderr.decode("utf-8", "replace"))
    return parse_tsv(done.stdout.decode("utf-8"))


def export_statement(emails, start, end):
    people = ",".join(sql_string(email) for email in emails)
    window = f"between {sql_string(start)} and date_add({sql_string(end)}, interval 1 day)"
    return f"""
select u.id as user_id, h.trinh_do as trinh_do,
  (select count(*) from lich_su_on l where l.nguoi_dung_id = u.id and l.created_at {window}) as so_luot_on,
  (select count(*) from lich_su_on l where l.nguoi_dung_id = u.id and l.created_at {window} and l.danh_gia <> 'QUEN') as so_luot_nho,
  (select count(distinct date(l.created_at)) from lich_su_on l where l.nguoi_dung_id = u.id and l.created_at {window}) as so_ngay_hoc,
  (select coalesce(sum(l.thoi_gian), 0) from lich_su_on l where l.nguoi_dung_id = u.id and l.created_at {window}) as thoi_gian_ms,
  (select count(distinct t.the_id) from lich_su_on l join tien_do_the t on t.id = l.tien_do_id
     where l.nguoi_dung_id = u.id and l.created_at {window}) as so_the_da_hoc,
  (select count(*) from lan_lam_bai a where a.nguoi_dung_id = u.id and a.nop_at {window}) as so_bai_luyen
from nguoi_dung u left join ho_so_hoc_tap h on h.nguoi_dung_id = u.id
where u.email in ({people})
order by u.id;
"""


def anonymise(rows, secret):
    return [{"ma": participant_code(secret, row["user_id"]),
             **{key: value for key, value in row.items() if key != "user_id"}} for row in rows]


def make_forms(words, size, seed):
    pool = list(words)
    if len(pool) < 2 * size:
        raise ValueError(f"need at least {2 * size} words, got {len(pool)}")
    random.Random(seed).shuffle(pool)
    return pool[:size], pool[size:2 * size]


def compare(rows):
    gains = [float(row["sau"]) - float(row["truoc"]) for row in rows if row.get("truoc") and row.get("sau")]
    if len(gains) < 2:
        raise ValueError("need at least 2 participants with both scores")
    mean = statistics.fmean(gains)
    deviation = statistics.stdev(gains)
    return {"n": len(gains), "mean_gain": round(mean, 3), "sd_gain": round(deviation, 3),
            "paired_t": round(mean / (deviation / len(gains) ** 0.5), 3) if deviation else None,
            "effect_size_dz": round(mean / deviation, 3) if deviation else None}


def read_xlsx(path):
    return read_dicts(path)[1]


def write_xlsx(path, rows):
    header = list(rows[0])
    write_rows(path, header, [[row[name] for name in header] for row in rows])


def main(argv):
    parser = argparse.ArgumentParser()
    commands = parser.add_subparsers(dest="command", required=True)
    export = commands.add_parser("export")
    export.add_argument("--emails", required=True)
    export.add_argument("--from", dest="start", required=True)
    export.add_argument("--to", dest="end", required=True)
    export.add_argument("--secret-file", required=True)
    export.add_argument("--out", required=True)
    export.add_argument("--container", default=CONTAINER)
    forms = commands.add_parser("forms")
    forms.add_argument("--words", required=True)
    forms.add_argument("--size", type=int, default=30)
    forms.add_argument("--seed", type=int, required=True)
    forms.add_argument("--out", required=True)
    score = commands.add_parser("compare")
    score.add_argument("--scores", required=True)
    args = parser.parse_args(argv)

    if args.command == "export":
        emails = [line.strip() for line in Path(args.emails).read_text(encoding="utf-8").splitlines() if line.strip()]
        secret = Path(args.secret_file).read_text(encoding="utf-8").strip()
        if not emails or len(secret) < 16:
            sys.exit("need at least one email and a secret of 16 characters or more")
        rows = anonymise(query(export_statement(emails, args.start, args.end), args.container), secret)
        if not rows:
            sys.exit("no matching participants")
        write_xlsx(args.out, rows)
        print(len(rows), "participants written")
    elif args.command == "forms":
        first, second = make_forms(read_xlsx(args.words), args.size, args.seed)
        write_xlsx(args.out, [{"de": name, "tu": row["tu"], "nghiaVi": row["nghiaVi"]}
                             for name, items in (("A", first), ("B", second)) for row in items])
        print("two forms of", args.size, "words written")
    else:
        print(compare(read_xlsx(args.scores)))


if __name__ == "__main__":
    main(sys.argv[1:])
