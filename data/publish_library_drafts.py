import argparse
import os
import sys

from build_library_expansion import SOURCE, existing_catalog, main as previous_library
from build_life_library import build
from build_situations_library import build as build_situations
from import_library import Api


def main():
    sys.stdout.reconfigure(encoding="utf-8")
    parser = argparse.ArgumentParser()
    parser.add_argument("--situations", action="store_true", help="publish only the situation decks")
    args = parser.parse_args()
    password = os.environ.get("VOCAB_PASSWORD")
    if not password:
        raise SystemExit("Set VOCAB_PASSWORD for an administrator of the target environment")
    if args.situations:
        catalog = build_situations()
    else:
        starter = existing_catalog("daily_life", SOURCE)[0]
        catalog = [*previous_library(), *build(), starter, *build_situations()]
    expected = {item["ten"]: len(item["the"]) for item in catalog}
    api = Api()
    api.refresh_csrf()
    api.call("POST", "/auth/login", {
        "email": os.environ.get("VOCAB_EMAIL", "admin@vocab.local"),
        "password": password,
    })
    api.refresh_csrf()
    try:
        managed = {}
        for item in api.pages("/admin/decks"):
            name = item["ten"]
            if name not in expected:
                continue
            if name in managed:
                raise ValueError(f"Multiple admin decks are named {name}")
            managed[name] = item
        if missing := expected.keys() - managed.keys():
            raise ValueError(f"Run the Flyway drafts before publishing: {sorted(missing)}")
        for name, item in managed.items():
            if item["soThe"] != expected[name]:
                raise ValueError(f"Expected {expected[name]} cards for {name}, found {item['soThe']}")

        published = 0
        for name, item in managed.items():
            if item["trangThaiKiemDuyet"] != "BINH_THUONG" or item["quyenTruyCap"] != "RIENG_TU":
                continue
            response = api.call("PATCH", f"/admin/decks/{item['id']}", {
                "quyenTruyCap": "CONG_KHAI",
                "version": item["version"],
                "lyDo": "Xuất bản bộ từ vựng biên soạn cho thư viện",
            })
            if response["quyenTruyCap"] != "CONG_KHAI":
                raise RuntimeError(f"Publication failed for {name}")
            published += 1
        print(f"Published {published} drafts through /admin/decks")
    finally:
        api.call("POST", "/auth/logout")


if __name__ == "__main__":
    main()
