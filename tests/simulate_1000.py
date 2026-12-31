import collections
import json
import math
import random
import statistics
from pathlib import Path

DATA_PATH = Path(__file__).resolve().parent.parent / "data" / "events.json"

STATS = ("health", "happiness", "smarts", "looks")
LOCATIONS = [
    ("Hà Nội", "Việt Nam"), ("TP.HCM", "Việt Nam"), ("Đà Nẵng", "Việt Nam"), ("Cần Thơ", "Việt Nam"),
    ("Tokyo", "Nhật Bản"), ("Osaka", "Nhật Bản"), ("New York", "Hoa Kỳ"), ("San Francisco", "Hoa Kỳ"),
    ("Paris", "Pháp"), ("London", "Anh"), ("Seoul", "Hàn Quốc"), ("Singapore", "Singapore"),
]
TRAITS = [
    {"name": "Tò mò", "fx": {"smarts": 8}},
    {"name": "Hoạt bát", "fx": {"happiness": 8}},
    {"name": "Khỏe khoắn", "fx": {"health": 8}},
    {"name": "Duyên dáng", "fx": {"looks": 8}},
    {"name": "Thực tế", "fx": {"smarts": 4, "money": 20}},
    {"name": "Mơ mộng", "fx": {"happiness": 5, "looks": 4}},
]
FAMILIES = [("nghèo khó", 0), ("bình dân", 10), ("khá giả", 100), ("giàu có", 1000)]
DEGREE_RANK = {"college": 1, "uni": 2, "master": 3, "phd": 4}
DEGREE_LABEL = {"college": "Cao đẳng", "uni": "Đại học", "master": "Thạc sĩ", "phd": "Tiến sĩ"}
DEGREE_SHORT = {"college": "CĐ", "uni": "ĐH", "master": "ThS", "phd": "TS"}
EDU_ORDER = ["Chưa đi học", "Mẫu giáo", "Tiểu học", "THCS", "THPT", "Cao đẳng", "Đại học", "Thạc sĩ", "Tiến sĩ"]
EDU_PROGRAMS = {
    "college": {"years": 2, "tuition": 10},
    "uni": {"years": 4, "tuition": 20},
    "master": {"years": 2, "tuition": 35},
    "phd": {"years": 3, "tuition": 45},
}
CAREERS = [
    {"id": "it", "name": "Công nghệ thông tin", "salary": 240, "req": {"smarts": 60}, "strictDegree": False, "school": "ĐH Công nghệ", "collegeSchool": "CĐ Công nghệ", "uniYears": 4},
    {"id": "medical", "name": "Y tế", "salary": 280, "req": {"smarts": 65, "health": 50}, "strictDegree": True, "school": "ĐH Y Dược", "collegeSchool": "CĐ Y tế", "uniYears": 6},
    {"id": "education", "name": "Giáo dục", "salary": 160, "req": {"smarts": 50, "happiness": 45}, "strictDegree": True, "school": "ĐH Sư phạm", "collegeSchool": "CĐ Sư phạm", "uniYears": 4},
    {"id": "business", "name": "Kinh doanh", "salary": 210, "req": {"smarts": 45, "happiness": 45}, "strictDegree": False, "school": "ĐH Kinh tế", "collegeSchool": "CĐ Kinh tế", "uniYears": 4},
    {"id": "finance", "name": "Tài chính", "salary": 250, "req": {"smarts": 60}, "strictDegree": False, "school": "ĐH Tài chính - Ngân hàng", "collegeSchool": "CĐ Tài chính", "uniYears": 4},
    {"id": "creative", "name": "Sáng tạo / Thiết kế", "salary": 175, "req": {"happiness": 50, "looks": 45}, "strictDegree": False, "school": "ĐH Mỹ thuật & Thiết kế", "collegeSchool": "CĐ Thiết kế", "uniYears": 4},
    {"id": "engineering", "name": "Kỹ thuật / Xây dựng", "salary": 220, "req": {"smarts": 55, "health": 50}, "strictDegree": True, "school": "ĐH Kiến trúc & Kỹ thuật", "collegeSchool": "CĐ Kỹ thuật", "uniYears": 4},
    {"id": "law", "name": "Luật", "salary": 250, "req": {"smarts": 65}, "strictDegree": True, "school": "ĐH Luật", "collegeSchool": "CĐ Pháp lý", "uniYears": 4},
    {"id": "media", "name": "Truyền thông / Giải trí", "salary": 190, "req": {"looks": 55, "happiness": 50}, "strictDegree": False, "school": "ĐH Báo chí & Truyền thông", "collegeSchool": "CĐ Truyền thông", "uniYears": 4},
    {"id": "fb", "name": "F&B / Nông nghiệp", "salary": 145, "req": {"health": 45}, "strictDegree": False, "school": "ĐH Nông Lâm & Thực phẩm", "collegeSchool": "CĐ Nghề Ẩm thực", "uniYears": 4},
]
CAREER_MAP = {c["id"]: c for c in CAREERS}
STRICT_CAREERS = {c["id"] for c in CAREERS if c["strictDegree"]}


def rand(a, b):
    return random.randint(a, b)


def pick(items):
    return items[rand(0, len(items) - 1)]


def clamp(v):
    return max(0, min(100, v))


def js_round(val):
    return int(math.floor(val + 0.5)) if val >= 0 else -int(math.floor(-val + 0.5))


def pick_weighted(state, pool):
    weights = [1 if e["id"] in state["used"] else 3 for e in pool]
    total = sum(weights)
    r = random.random() * total
    for e, w in zip(pool, weights):
        r -= w
        if r <= 0:
            return e
    return pool[-1]


def meets_req(state, career):
    return all(state[k] >= mn for k, mn in career["req"].items())


def get_best_degree_for(state, major):
    best = None
    for d in state["degrees"]:
        if d["major"] != major:
            continue
        if best is None or DEGREE_RANK[d["type"]] > DEGREE_RANK[best]:
            best = d["type"]
    return best


def has_degree(state, dtype, major):
    return any(d["type"] == dtype and d["major"] == major for d in state["degrees"])


def has_uni_or_above(state, major):
    return get_best_degree_for(state, major) in ("uni", "master", "phd")


def has_any_uni(state):
    return any(DEGREE_RANK[d["type"]] >= DEGREE_RANK["uni"] for d in state["degrees"])


def can_enroll(state, dtype, major):
    if state["study"] is not None or state["age"] < 18 or has_degree(state, dtype, major):
        return False
    if dtype in ("college", "uni"):
        return True
    if dtype == "master":
        return has_any_uni(state)
    if dtype == "phd":
        return has_degree(state, "master", major)
    return False


def start_study(state, dtype, major):
    career = CAREER_MAP.get(major)
    if not career or dtype not in EDU_PROGRAMS or not can_enroll(state, dtype, major):
        return False
    years = career["uniYears"] if dtype == "uni" else EDU_PROGRAMS[dtype]["years"]
    school = career["collegeSchool"] if dtype == "college" else career["school"]
    state["study"] = {
        "type": dtype,
        "major": major,
        "school": school,
        "yearsLeft": years,
        "totalYears": years,
        "tuition": EDU_PROGRAMS[dtype]["tuition"],
        "startedAt": state["age"],
    }
    state["school"] = school
    if dtype == "uni":
        state["flags"].add("uni")
    return True


def complete_study(state):
    st = state["study"]
    career = CAREER_MAP[st["major"]]
    label = f"{DEGREE_SHORT[st['type']]} {career['name']}"
    if not has_degree(state, st["type"], st["major"]):
        state["degrees"].append({"type": st["type"], "major": st["major"], "label": label})
    level_name = DEGREE_LABEL[st["type"]]
    if EDU_ORDER.index(level_name) >= EDU_ORDER.index(state["educationLevel"]):
        state["educationLevel"] = level_name
        state["major"] = st["major"]
        state["school"] = st["school"]
    if st["type"] == "uni":
        state["flags"].add("uni")
    if st["type"] == "master":
        state["flags"].add("master")
    if st["type"] == "phd":
        state["flags"].add("phd")
    state["happiness"] = clamp(state["happiness"] + 10)
    state["smarts"] = clamp(state["smarts"] + 5)
    if state["jobId"] == st["major"] and state["salary"] > 0:
        state["salary"] += 60 if st["type"] == "phd" else 40 if st["type"] == "master" else 25
    state["study"] = None


def calc_career_salary(state, career, is_lateral):
    best = get_best_degree_for(state, career["id"])
    base = js_round(career["salary"] * 0.7) if is_lateral else career["salary"]
    if best == "phd":
        base = js_round(base * 1.5)
    elif best == "master":
        base = js_round(base * 1.3)
    elif best == "uni" and not career["strictDegree"]:
        base = js_round(base * 1.15)
    elif best == "college" and not career["strictDegree"]:
        base = js_round(base * 1.1)
    return base


def can_enter_career(state, career):
    return not (career["strictDegree"] and not has_uni_or_above(state, career["id"]))


def switch_career(state, career, is_lateral):
    if not can_enter_career(state, career):
        return False
    state["jobId"] = career["id"]
    state["job"] = career["name"]
    state["salary"] = calc_career_salary(state, career, is_lateral)
    state["jobYears"] = 0
    state["switchedThisYear"] = True
    state["flags"].add("worker")
    state["happiness"] = clamp(state["happiness"] + (-3 if is_lateral else 4))
    return True


def new_life(life_id):
    family, cash = pick(FAMILIES)
    city, country = pick(LOCATIONS)
    trait = pick(TRAITS)
    return {
        "life_id": life_id,
        "age": 0,
        "city": city,
        "country": country,
        "trait": trait["name"],
        "family": family,
        "money": cash + trait["fx"].get("money", 0),
        "salary": 0,
        "educationLevel": "Chưa đi học",
        "school": "",
        "major": None,
        "degrees": [],
        "study": None,
        "jobId": None,
        "job": "Chưa có",
        "jobYears": 0,
        "actedThisYear": False,
        "switchedThisYear": False,
        "health": clamp(rand(68, 98) + trait["fx"].get("health", 0)),
        "happiness": clamp(rand(58, 98) + trait["fx"].get("happiness", 0)),
        "smarts": clamp(rand(28, 88) + trait["fx"].get("smarts", 0)),
        "looks": clamp(rand(28, 88) + trait["fx"].get("looks", 0)),
        "flags": set(),
        "used": set(),
        "turningPointsUsed": set(),
        "lastSeen": {},
        "eventCount": {},
        "pets": set(),
        "queue": [],
        "cause": "",
    }


def eligible(state, ev):
    eid = ev["id"]
    if ev.get("once") is not False and eid in state["used"]:
        return False
    if ev.get("once") is False and (
        (eid in state["lastSeen"] and state["age"] - state["lastSeen"][eid] < 9)
        or state["eventCount"].get(eid, 0) >= 4
    ):
        return False
    if eid == "promotion" and not state["jobId"]:
        return False
    if ev.get("studying") and not state["study"]:
        return False
    if ev.get("job") and ev["job"] != state["jobId"]:
        return False
    if ev.get("isTurningPoint") and ev.get("job") in state["turningPointsUsed"]:
        return False
    if ev.get("flag") and ev["flag"] not in state["flags"]:
        return False
    if ev.get("notFlag") and ev["notFlag"] in state["flags"]:
        return False
    if "minAge" in ev and state["age"] < ev["minAge"]:
        return False
    if "maxAge" in ev and state["age"] > ev["maxAge"]:
        return False
    return True


def choose_event(state, events):
    fixed_list = [e for e in events if e.get("at") == state["age"] and eligible(state, e)]
    if fixed_list:
        return pick(fixed_list)
    while state["queue"]:
        next_id = state["queue"].pop(0)
        queued = next((e for e in events if e["id"] == next_id), None)
        if queued:
            return queued
    if state["jobId"]:
        turning = next(
            (e for e in events if e.get("isTurningPoint") and e.get("job") == state["jobId"] and eligible(state, e)),
            None,
        )
        if turning and (state["jobYears"] >= 5 or random.random() < 0.22):
            return turning
    career_pool = [e for e in events if e.get("job") == state["jobId"] and not e.get("isTurningPoint") and "at" not in e and not e.get("queued") and eligible(state, e)] if state["jobId"] else []
    edu_pool = [e for e in events if e.get("studying") and "at" not in e and not e.get("queued") and eligible(state, e)] if state["study"] else []
    family_pool = [e for e in events if e.get("category") == "family" and not e.get("job") and not e.get("studying") and "at" not in e and not e.get("queued") and eligible(state, e)] if "married" in state["flags"] else []
    life_pool = [e for e in events if not e.get("job") and not e.get("studying") and e.get("category") != "family" and "at" not in e and not e.get("queued") and eligible(state, e)]

    if not career_pool and not edu_pool and not family_pool and not life_pool:
        return None
    if random.random() >= (0.85 if state["age"] <= 17 else 0.8):
        return None
    r = random.random()
    if edu_pool and r < 0.28:
        return pick_weighted(state, edu_pool)
    if family_pool and r < 0.48:
        return pick_weighted(state, family_pool)
    if career_pool and (not life_pool or r < 0.72):
        return pick_weighted(state, career_pool)
    if life_pool:
        return pick_weighted(state, life_pool)
    if family_pool:
        return pick_weighted(state, family_pool)
    return pick_weighted(state, edu_pool if edu_pool else career_pool)


def check_death(state, forced=None):
    if forced:
        state["cause"] = forced
    elif state["health"] <= 0:
        state["cause"] = "Sức khỏe cạn kiệt"
    elif state["age"] > 70 and random.random() < (state["age"] - 70) * 0.006:
        state["cause"] = "Tuổi già"
    elif state["age"] > 3 and random.random() < 0.001:
        state["cause"] = "Tai nạn bất ngờ"
    else:
        return False
    return True


def do_activity(state, kind):
    if state["actedThisYear"]:
        return
    state["actedThisYear"] = True
    if kind == "study":
        state["smarts"] = clamp(state["smarts"] + rand(3, 6))
        state["happiness"] = clamp(state["happiness"] - rand(1, 3))
    elif kind == "exercise":
        state["health"] = clamp(state["health"] + rand(3, 6))
        state["looks"] = clamp(state["looks"] + rand(1, 3))
    elif kind == "work":
        if state["salary"] > 0 and state["smarts"] >= 60 and random.random() < 0.45:
            state["salary"] += rand(15, 40)
            state["happiness"] = clamp(state["happiness"] + 4)
        else:
            state["money"] += rand(10, 25)
            state["health"] = clamp(state["health"] - 2)


def run_simulation(num_lives=1000, seed=42):
    random.seed(seed)
    data = json.loads(DATA_PATH.read_text(encoding="utf-8"))
    events = data["events"]

    ids = [e["id"] for e in events]
    dups = [k for k, v in collections.Counter(ids).items() if v > 1]
    idset = set(ids)
    missing_next = [c.get("next") for e in events for c in e["choices"] if c.get("next") and c.get("next") not in idset]

    missing_results = []
    for e in events:
        for ci, c in enumerate(e["choices"]):
            has_r = bool(c.get("result")) or (isinstance(c.get("results"), list) and len(c["results"]) > 0 and all(bool(x) for x in c["results"]))
            if not has_r:
                missing_results.append((e["id"], ci, "choice"))
            if "fail" in c:
                f = c["fail"]
                has_fr = bool(f.get("result")) or (isinstance(f.get("results"), list) and len(f["results"]) > 0 and all(bool(x) for x in f["results"]))
                if not has_fr:
                    missing_results.append((e["id"], ci, "fail"))

    crashes = []
    bad_numbers = []
    out_of_bounds = []
    immortals = []
    stuck_study = []
    strict_violations = []
    studying_ev_without_study = []
    promotion_unemployed = []
    unemployed_with_salary = []
    retire_flag_conflict = []
    dup_tp = []
    repeat_violations = []
    empty_outcomes = 0

    event_counts = collections.Counter()
    tp_counts = collections.Counter()
    death_ages = []
    death_causes = collections.Counter()
    end_money = []
    career_entered = collections.Counter()
    career_normal_ev = collections.Counter()
    career_tp_ev = collections.Counter()
    degree_totals = collections.Counter()
    openings = []
    marry_count = 0
    divorce_count = 0
    family_ev_total = 0
    pet_dog = 0
    pet_cat = 0
    pet_both = 0

    for life_id in range(1, num_lives + 1):
        s = new_life(life_id)
        seen_history = collections.defaultdict(list)
        tp_fired = collections.Counter()
        opening = []
        ever_married = False
        ever_divorced = False
        try:
            while s["age"] < 150:
                s["age"] += 1
                s["actedThisYear"] = False
                s["switchedThisYear"] = False
                if s["jobId"]:
                    s["jobYears"] += 1

                for k in ("happiness", "smarts", "looks"):
                    s[k] = clamp(s[k] + rand(-2, 2))
                s["health"] = clamp(s["health"] + rand(-2, 2) - (1 if s["age"] > 45 else 0) - (2 if s["age"] > 70 else 0))

                if s["age"] == 6 and s["educationLevel"] in ("Chưa đi học", "Mẫu giáo"):
                    s["educationLevel"] = "Tiểu học"
                    s["school"] = "Trường Tiểu học"
                if s["age"] == 12 and s["educationLevel"] == "Tiểu học":
                    s["educationLevel"] = "THCS"
                    s["school"] = "Trường THCS"
                if s["age"] == 16 and s["educationLevel"] == "THCS" and "dropout" not in s["flags"]:
                    s["educationLevel"] = "THPT"
                    s["school"] = "Trường THPT"

                if s["study"]:
                    s["money"] -= s["study"]["tuition"]
                    s["smarts"] = clamp(s["smarts"] + 2)
                    s["study"]["yearsLeft"] -= 1
                    if s["age"] - s["study"]["startedAt"] > 8:
                        stuck_study.append(f"Kiếp #{life_id}: kẹt học {s['study']}")
                    if s["study"]["yearsLeft"] <= 0:
                        grad_major = s["study"]["major"]
                        complete_study(s)
                        if s["age"] < 60 and s["jobId"] != grad_major and CAREER_MAP[grad_major]["strictDegree"]:
                            if switch_career(s, CAREER_MAP[grad_major], not meets_req(s, CAREER_MAP[grad_major])):
                                career_entered[grad_major] += 1

                if s["age"] >= 18:
                    s["money"] += s["salary"] - (js_round(s["salary"] * 0.6) if s["salary"] else 5)

                if s["jobId"] in STRICT_CAREERS and not has_uni_or_above(s, s["jobId"]):
                    strict_violations.append(f"Kiếp #{life_id} tuổi {s['age']}: làm {s['jobId']} không có bằng ĐH")

                for k in ("age", "money", "salary", *STATS):
                    v = s[k]
                    if v is None or (isinstance(v, float) and (math.isnan(v) or math.isinf(v))):
                        bad_numbers.append(f"Kiếp #{life_id} tuổi {s['age']}: {k}={v}")
                for k in STATS:
                    if not (0 <= s[k] <= 100):
                        out_of_bounds.append(f"Kiếp #{life_id} tuổi {s['age']}: {k}={s[k]}")

                ev = choose_event(s, events)
                if check_death(s):
                    break

                if ev is not None:
                    eid = ev["id"]
                    event_counts[eid] += 1
                    if len(opening) < 5:
                        opening.append(eid)
                    if ev.get("category") == "family":
                        family_ev_total += 1
                    if seen_history[eid]:
                        gap = s["age"] - seen_history[eid][-1]
                        if gap < 9:
                            repeat_violations.append(f"Kiếp #{life_id}: '{eid}' lặp sau {gap} năm")
                    seen_history[eid].append(s["age"])
                    if ev.get("studying") and not s["study"]:
                        studying_ev_without_study.append(f"Kiếp #{life_id}: '{eid}' khi study=None")
                    if eid == "promotion" and not s["jobId"]:
                        promotion_unemployed.append(f"Kiếp #{life_id}: 'promotion' khi jobId=None")
                    if ev.get("isTurningPoint"):
                        tp_counts[ev["job"]] += 1
                        career_tp_ev[ev["job"]] += 1
                        tp_fired[ev["job"]] += 1
                        if tp_fired[ev["job"]] > 1:
                            dup_tp.append(f"Kiếp #{life_id}: TP '{eid}' lặp {tp_fired[ev['job']]}")
                    elif ev.get("job"):
                        career_normal_ev[ev["job"]] += 1

                    s["used"].add(eid)
                    s["lastSeen"][eid] = s["age"]
                    s["eventCount"][eid] = s["eventCount"].get(eid, 0) + 1
                    if ev.get("isTurningPoint") and ev.get("job"):
                        s["turningPointsUsed"].add(ev["job"])

                    choice = pick(ev["choices"])
                    odds = choice.get("odds", 0.5)
                    out = choice["fail"] if choice.get("fail") and random.random() > odds else choice
                    text = pick(out["results"]) if isinstance(out.get("results"), list) and out["results"] else out.get("result", "")
                    if not text:
                        empty_outcomes += 1

                    fx = out.get("effects") or {}
                    for k, v in fx.items():
                        if k in STATS:
                            s[k] = clamp(s[k] + v)
                        elif k == "money":
                            s["money"] += v
                        elif k == "salary":
                            s["salary"] = v
                        elif k == "salaryDelta":
                            if s["salary"] > 0:
                                s["salary"] = max(0, s["salary"] + v)
                        elif k in ("education", "educationLevel"):
                            s["educationLevel"] = v
                        elif k == "school":
                            s["school"] = v
                        elif k == "job":
                            s["job"] = v
                        elif k == "enroll" and v:
                            start_study(s, v["type"], v["major"])
                        elif k == "openEdu" and v:
                            start_study(s, "uni", pick(CAREERS)["id"])
                        elif k == "addPet" and v:
                            s["pets"].add(v)
                        elif k == "jobId":
                            if v:
                                c = CAREER_MAP.get(v)
                                if c and can_enter_career(s, c):
                                    s["jobId"] = v
                                    s["jobYears"] = 0
                                    s["flags"].add("worker")
                                    if "job" not in fx:
                                        s["job"] = c["name"]
                            else:
                                s["jobId"] = None
                                s["jobYears"] = 0
                                s["flags"].discard("worker")
                    if out.get("setFlag"):
                        s["flags"].add(out["setFlag"])
                        if out["setFlag"] == "married":
                            ever_married = True
                        if out["setFlag"] == "divorced":
                            ever_divorced = True
                    if out.get("clearFlag"):
                        clears = out["clearFlag"] if isinstance(out["clearFlag"], list) else [out["clearFlag"]]
                        for f in clears:
                            s["flags"].discard(f)
                    if out.get("next"):
                        s["queue"].append(out["next"])
                    if eid == "retire" and "worker" in s["flags"]:
                        retire_flag_conflict.append(f"Kiếp #{life_id}: nghỉ hưu còn cờ worker")
                    if s["jobId"] is None and s["salary"] > 0 and s["job"] not in ("Đã nghỉ hưu", "Cố vấn"):
                        unemployed_with_salary.append(f"Kiếp #{life_id} tuổi {s['age']}: jobId=None salary={s['salary']} sau '{eid}'")
                    if check_death(s, out.get("death")):
                        break
                else:
                    if s["age"] >= 6 and not s["actedThisYear"] and random.random() < 0.5:
                        acts = ["study", "exercise"]
                        if 18 <= s["age"] < 65:
                            acts.append("work")
                        do_activity(s, pick(acts))

                    if 18 <= s["age"] <= 45 and s["study"] is None:
                        if s["age"] <= 25 and not has_any_uni(s) and random.random() < 0.55:
                            start_study(s, "uni", pick(CAREERS)["id"])
                        elif has_any_uni(s) and s["age"] <= 35 and random.random() < 0.12:
                            uni_majors = [d["major"] for d in s["degrees"] if d["type"] == "uni"]
                            if uni_majors:
                                m = pick(uni_majors)
                                if not has_degree(s, "master", m):
                                    start_study(s, "master", m)
                                elif not has_degree(s, "phd", m) and random.random() < 0.45:
                                    start_study(s, "phd", m)
                        elif s["age"] <= 40 and random.random() < 0.08:
                            missing_strict = [c for c in CAREERS if c["strictDegree"] and not has_uni_or_above(s, c["id"])]
                            if missing_strict:
                                start_study(s, "uni", pick(missing_strict)["id"])

                    if 18 <= s["age"] < 60 and not s["switchedThisYear"]:
                        allowed = [c for c in CAREERS if can_enter_career(s, c)]
                        if s["jobId"] is None and allowed and (s["study"] is None or random.random() < 0.4):
                            target = pick(allowed)
                            if switch_career(s, target, not meets_req(s, target)):
                                career_entered[target["id"]] += 1
                        elif s["jobId"] is not None and random.random() < 0.16:
                            others = [c for c in allowed if c["id"] != s["jobId"]]
                            if others:
                                target = pick(others)
                                if switch_career(s, target, not meets_req(s, target)):
                                    career_entered[target["id"]] += 1

            for eid, ages in seen_history.items():
                if len(ages) > 4:
                    repeat_violations.append(f"Kiếp #{life_id}: '{eid}' lặp {len(ages)} lần")
            if not s["cause"] or s["age"] > 120:
                immortals.append(f"Kiếp #{life_id}: age={s['age']} cause={s['cause']}")

            for d in s["degrees"]:
                degree_totals[d["type"]] += 1
            if ever_married:
                marry_count += 1
            if ever_divorced:
                divorce_count += 1
            if "dog" in s["pets"]:
                pet_dog += 1
            if "cat" in s["pets"]:
                pet_cat += 1
            if "dog" in s["pets"] and "cat" in s["pets"]:
                pet_both += 1
            openings.append(tuple(opening))
            death_ages.append(s["age"])
            death_causes[s["cause"]] += 1
            end_money.append(s["money"])
        except Exception as exc:
            crashes.append(f"Kiếp #{life_id}: {type(exc).__name__}: {exc}")

    never_ev = [e["id"] for e in events if event_counts[e["id"]] == 0]
    never_tp = [e["id"] for e in events if e.get("isTurningPoint") and tp_counts[e["job"]] == 0]
    family_events = [e["id"] for e in events if e.get("category") == "family"]
    family_zero = [eid for eid in family_events if event_counts[eid] == 0]

    # Opening sequence diversity stats
    op_counter = collections.Counter(openings)
    unique_openings = len(op_counter)
    consecutive_same = sum(1 for i in range(1, len(openings)) if openings[i] == openings[i - 1])
    total_pairs = num_lives * (num_lives - 1) // 2
    matching_pairs = sum(cnt * (cnt - 1) // 2 for cnt in op_counter.values())
    pair_collision_pct = matching_pairs / total_pairs * 100

    print(f"=== GIẢ LẬP {num_lives} CUỘC ĐỜI (seed={seed}) ===")
    print(f"Tổng sự kiện: {len(events)} | ID trùng: {dups} | Missing next: {missing_next}")
    print(f"Thiếu result/results (tĩnh): {len(missing_results)} | Outcome rỗng (runtime): {empty_outcomes}")
    print(f"Crash: {len(crashes)} | NaN/None: {len(bad_numbers)} | Stat ngoài [0,100]: {len(out_of_bounds)} | Bất tử >120: {len(immortals)}")
    print(f"Kẹt học mãi: {len(stuck_study)} | Làm ngành bắt buộc không bằng: {len(strict_violations)}")
    print(f"Sự kiện studying khi không học: {len(studying_ev_without_study)}")
    print(f"Promotion khi thất nghiệp: {len(promotion_unemployed)} | jobId=None còn lương: {len(unemployed_with_salary)} | Nghỉ hưu còn worker: {len(retire_flag_conflict)}")
    print(f"Lặp vi phạm (gap<9 hoặc >4 lần): {len(repeat_violations)} | TP lặp: {len(dup_tp)}")
    print(f"Sự kiện 0 lần: {never_ev}")
    print(f"TP 0 lần: {never_tp}")
    print(f"Đa dạng mở đầu (5 sự kiện đầu): {unique_openings}/{num_lives} chuỗi duy nhất | Liên tiếp trùng: {consecutive_same} | Tỷ lệ cặp trùng: {pair_collision_pct:.4f}%")
    print(f"Top 3 chuỗi mở đầu phổ biến nhất: {op_counter.most_common(3)}")
    print(f"Drama hôn nhân ({len(family_events)} sự kiện): {family_ev_total} lượt nổ | 0 lần: {family_zero} | Kết hôn: {marry_count} | Ly hôn: {divorce_count}")
    print(f"Thú cưng: nuôi chó={pet_dog} | nuôi mèo={pet_cat} | cả hai={pet_both}")
    print(f"Tuổi thọ: min={min(death_ages)}, median={statistics.median(death_ages):.1f}, mean={statistics.mean(death_ages):.1f}, max={max(death_ages)}")
    print(f"Nguyên nhân mất: {dict(death_causes)}")
    print(f"Tài sản cuối: min={min(end_money)}, median={statistics.median(end_money):.0f}, max={max(end_money)}")
    print(f"Tổng bằng cấp đã tốt nghiệp: {dict(degree_totals)}")
    print("Thống kê 10 ngành nghề:")
    for c in CAREERS:
        cid = c["id"]
        tag = "BẮT BUỘC" if c["strictDegree"] else "LINH HOẠT"
        print(f"  {cid:12s} [{tag}] | Vào ngành: {career_entered[cid]:3d} | EV thường: {career_normal_ev[cid]:4d} | TP: {career_tp_ev[cid]:3d}")

    assert not dups and not missing_next and not missing_results and empty_outcomes == 0
    assert not crashes and not bad_numbers and not out_of_bounds and not immortals
    assert not stuck_study and not strict_violations and not studying_ev_without_study
    assert not promotion_unemployed and not unemployed_with_salary and not retire_flag_conflict
    assert not repeat_violations and not dup_tp and not never_ev and not never_tp and not family_zero


if __name__ == "__main__":
    run_simulation(1000, seed=42)
