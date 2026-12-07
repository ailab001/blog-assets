"""당첨번호 원본(JSON) → 웹용 압축 파일. 사용: python web/build_data.py <출력 경로>"""
import json
import sys
from datetime import datetime, timezone

import requests

SRC = "https://raw.githubusercontent.com/visionary153/lotto-api/main/results/all.json"

def main(out: str) -> None:
    raw = requests.get(SRC, timeout=60).json()
    draws = [[d["round"], d["date"], *d["numbers"], d["bonus"]] for d in sorted(raw, key=lambda d: d["round"])]
    assert all(len(d) == 9 for d in draws) and draws[-1][0] == len(draws), "회차 누락 확인 필요"
    doc = {"updated": datetime.now(timezone.utc).isoformat(timespec="seconds"), "source": SRC, "draws": draws}
    with open(out, "w") as f:
        json.dump(doc, f, ensure_ascii=False, separators=(",", ":"))
    print(f"{out}: {len(draws)}회차, 최신 {draws[-1][0]}회 ({draws[-1][1]})")

if __name__ == "__main__":
    main(sys.argv[1])
