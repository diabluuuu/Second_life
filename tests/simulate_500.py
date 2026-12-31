import collections
import json
import math
import random
import statistics
from pathlib import Path

DATA_PATH = Path(__file__).resolve().parent.parent / "data" / "events.json"

STATS = ("health", "happiness", "smarts", "looks")
FAMILIES = [("nghèo khó", 0), ("bình dân", 10), ("khá giả", 100), ("giàu có", 1000)]
EDU_LEVELS = [
    "Chưa đi học",
    "Mẫu giáo",
    "Tiểu học",
    "THCS",
    "THPT",
    "Trung cấp nghề",
    "Đại học",
    "Thạc sĩ",
]
CAREERS = [
    {"id": "it", "name": "Công nghệ thông tin", "salary": 240, "req": {"smarts": 60}},
    {"id": "medical", "name": "Y tế", "salary": 260, "req": {"smarts": 65, "health": 50}},
    {"id": "education", "name": "Giáo dục", "salary": 150, "req": {"smarts": 50, "happiness": 45}},
    {"id": "business", "name": "Kinh doanh", "salary": 210, "req": {"smarts": 45, "happiness": 45}},
    {"id": "finance", "name": "Tài chính", "salary": 250, "req": {"smarts": 60}},
    {"id": "creative", "name": "Sáng tạo / Thiết kế", "salary": 170, "req": {"happiness": 50, "looks": 45}},
    {"id": "engineering", "name": "Kỹ thuật / Xây dựng", "salary": 200, "req": {"smarts": 55, "health": 50}},
    {"id": "law", "name": "Luật", "salary": 230, "req": {"smarts": 65}},
    {"id": "media", "name": "Truyền thông / Giải trí", "salary": 190, "req": {"looks": 55, "happiness": 50}},
    {"id": "fb", "name": "F&B / Nông nghiệp", "salary": 140, "req": {"health": 45}},
]
CAREER_MAP = {c["id"]: c for c in CAREERS}

ADULT_EVENTS = {
    "marry", "child_birth", "buy_house", "startup", "startup_win",
    "university", "graduate", "promotion", "retire", "lottery",
    "stock_wave", "masters",
}
YOUTH_EVENTS = {
    "first_step", "kindergarten", "school", "talent",
    "highschool_exam", "university", "part_time_uni", "graduate",
}


def rand(a, b):
    return random.randint(a, b)


def pick(items):
    return items[rand(0, len(items) - 1)]


def clamp(v):
    return max(0, min(100, v))


def meets_req(state, career):
    return all(state[k] >= mn for k, mn in career["req"].items())


def js_round(val):
    return int(math.floor(val + 0.5)) if val >= 0 else -int(math.floor(-val + 0.5))


def new_life(life_id):
    family, cash = pick(FAMILIES)
    return {
        "life_id": life_id,
        "age": 0,
        "family": family,
        "money": cash,
        "salary": 0,
        "education": "Chưa đi học",
        "jobId": None,
        "job": "Chưa có",
        "jobYears": 0,
        "actedThisYear": False,
        "switchedThisYear": False,
        "health": rand(70, 100),
        "happiness": rand(60, 100),
        "smarts": rand(30, 90),
        "looks": rand(30, 90),
        "flags": set(),
        "used": set(),
        "turningPointsUsed": set(),
        "lastSeen": {},
        "eventCount": {},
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
    fixed = next((e for e in events if e.get("at") == state["age"] and eligible(state, e)), None)
    if fixed:
        return fixed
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
    career_pool = (
        [
            e for e in events
            if e.get("job") == state["jobId"]
            and not e.get("isTurningPoint")
            and "at" not in e
            and not e.get("queued")
            and eligible(state, e)
        ]
        if state["jobId"]
        else []
    )
    life_pool = [
        e for e in events
        if not e.get("job") and "at" not in e and not e.get("queued") and eligible(state, e)
    ]
    if not career_pool and not life_pool:
        return None
    if random.random() >= 0.72:
        return None
    if career_pool and life_pool:
        return pick(career_pool if random.random() < 0.48 else life_pool)
    return pick(career_pool if career_pool else life_pool)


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


def switch_career(state, career, is_lateral):
    new_salary = js_round(career["salary"] * 0.7) if is_lateral else career["salary"]
    state["jobId"] = career["id"]
    state["job"] = career["name"]
    state["salary"] = new_salary
    state["jobYears"] = 0
    state["switchedThisYear"] = True
    state["flags"].add("worker")
    if is_lateral:
        state["happiness"] = clamp(state["happiness"] - 3)
    else:
        state["happiness"] = clamp(state["happiness"] + 4)


def run_simulation(num_lives=500, seed=42):
    random.seed(seed)
    data = json.loads(DATA_PATH.read_text(encoding="utf-8"))
    events = data["events"]

    # Trackers
    crashes = []
    bad_numbers = []
    out_of_bounds = []
    immortals = []

    underage_adult = []
    elderly_youth = []
    wrong_job = []
    promotion_unemployed = []
    unemployed_with_salary = []
    masters_while_retired_or_unemployed = []
    late_startup_win = []
    career_after_retire_note = []
    queued_event_unseen_age_check = []
    neg_salary = []
    job_title_mismatch = []
    retire_flag_conflict = []
    duplicate_turning_points = []
    spam_events = []
    high_repeat_events = []
    school_while_working = []
    child_while_unmarried_or_old = []
    graduate_without_uni_or_weird_job = []
    debt_extreme = []

    event_counts = collections.Counter()
    tp_counts = collections.Counter()
    death_ages = []
    death_causes = collections.Counter()
    end_money = []
    end_salaries = []
    death_le_25 = 0
    death_le_20 = 0
    alive_gt_100 = 0
    alive_gt_120 = 0

    career_qualified_ever = collections.Counter()
    career_entered_qualified = collections.Counter()
    career_entered_lateral = collections.Counter()
    career_normal_ev = collections.Counter()
    career_tp_ev = collections.Counter()
    switch_after_60_possible = 0

    for life_id in range(1, num_lives + 1):
        s = new_life(life_id)
        seen_history = collections.defaultdict(list)
        tp_fired_per_career = collections.Counter()
        qual_this_life = set()
        entered_this_life_note = False
        startup_age = None
        retired = False

        def validate_state(context):
            for k in ("age", "money", "salary", *STATS):
                v = s[k]
                if v is None or (isinstance(v, float) and (math.isnan(v) or math.isinf(v))):
                    bad_numbers.append(f"Kiếp #{life_id} tuổi {s['age']} ({context}): {k}={v}")
            for k in STATS:
                if not (0 <= s[k] <= 100):
                    out_of_bounds.append(f"Kiếp #{life_id} tuổi {s['age']} ({context}): {k}={s[k]}")
            if s["salary"] < 0:
                neg_salary.append(f"Kiếp #{life_id} tuổi {s['age']} ({context}): salary={s['salary']}")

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

                if s["age"] == 6 and EDU_LEVELS.index(s["education"]) < 2:
                    s["education"] = "Tiểu học"
                if s["age"] == 11 and EDU_LEVELS.index(s["education"]) < 3:
                    s["education"] = "THCS"
                if s["age"] == 15 and EDU_LEVELS.index(s["education"]) < 4:
                    s["education"] = "THPT"

                if s["age"] >= 18:
                    s["money"] += s["salary"] - (js_round(s["salary"] * 0.6) if s["salary"] else 5)

                if s["age"] >= 18:
                    for c in CAREERS:
                        if meets_req(s, c):
                            qual_this_life.add(c["id"])

                if s["age"] >= 60 and s["age"] < 60 and retired and not entered_this_life_note:
                    switch_after_60_possible += 1
                    entered_this_life_note = True

                validate_state("nextYear")

                ev = choose_event(s, events)
                if check_death(s):
                    break

                if ev is not None:
                    eid = ev["id"]
                    event_counts[eid] += 1
                    if eid in seen_history[eid] or seen_history[eid]:
                        gap = s["age"] - seen_history[eid][-1]
                        if gap < 6:
                            spam_events.append(f"Kiếp #{life_id}: '{eid}' lặp lại sau {gap} năm (tuổi {seen_history[eid][-1]} -> {s['age']})")
                    seen_history[eid].append(s["age"])

                    if ev.get("isTurningPoint"):
                        tp_counts[ev["job"]] += 1
                        career_tp_ev[ev["job"]] += 1
                        tp_fired_per_career[ev["job"]] += 1
                        if tp_fired_per_career[ev["job"]] > 1:
                            duplicate_turning_points.append(f"Kiếp #{life_id} tuổi {s['age']}: TP '{eid}' của ngành '{ev['job']}' kích hoạt lần {tp_fired_per_career[ev['job']]}")
                    elif ev.get("job"):
                        career_normal_ev[ev["job"]] += 1

                    # Anomaly checks on event firing
                    if s["age"] < 15 and (ev.get("job") or eid in ADULT_EVENTS):
                        underage_adult.append(f"Kiếp #{life_id} tuổi {s['age']}: dính '{eid}' ({ev['text'][:55]}...)")
                    if s["age"] >= 75 and eid in YOUTH_EVENTS:
                        elderly_youth.append(f"Kiếp #{life_id} tuổi {s['age']}: dính '{eid}' ({ev['text'][:55]}...)")
                    if ev.get("job") and ev["job"] != s["jobId"]:
                        wrong_job.append(f"Kiếp #{life_id} tuổi {s['age']}: '{eid}' yêu cầu job='{ev['job']}' nhưng jobId='{s['jobId']}'")
                    if eid == "promotion" and s["jobId"] is None:
                        promotion_unemployed.append(
                            f"Kiếp #{life_id} tuổi {s['age']}: 'promotion' kích hoạt khi jobId=None, job='{s['job']}', salary={s['salary']}"
                        )
                    if eid == "masters" and (s["jobId"] is None or retired):
                        masters_while_retired_or_unemployed.append(
                            f"Kiếp #{life_id} tuổi {s['age']}: 'masters' khi jobId={s['jobId']}, job='{s['job']}', salary={s['salary']}"
                        )
                    if eid == "startup_win" and startup_age is not None and s["age"] - startup_age > 3:
                        late_startup_win.append(
                            f"Kiếp #{life_id}: góp vốn startup tuổi {startup_age}, tận tuổi {s['age']} mới nhận tin mua lại (trễ {s['age'] - startup_age} năm)"
                        )
                    if eid == "startup_win" and retired:
                        career_after_retire_note.append(
                            f"Kiếp #{life_id} tuổi {s['age']}: 'startup_win' nổ sau khi đã nghỉ hưu"
                        )
                    if eid == "marry" and s["jobId"] is None and s["age"] == 28:
                        pass
                    if eid == "part_time_uni" and s["jobId"] is not None:
                        school_while_working.append(
                            f"Kiếp #{life_id} tuổi {s['age']}: 'part_time_uni' khi đang đi làm jobId='{s['jobId']}' ({s['job']})"
                        )
                    if eid == "graduate" and s["jobId"] is not None:
                        graduate_without_uni_or_weird_job.append(
                            f"Kiếp #{life_id} tuổi {s['age']}: 'graduate' (cầm bằng đi xin việc) khi đã đang làm '{s['job']}' (jobId='{s['jobId']}', salary={s['salary']})"
                        )

                    # Apply state updates just like showNext(event)
                    s["used"].add(eid)
                    s["lastSeen"][eid] = s["age"]
                    s["eventCount"][eid] = s["eventCount"].get(eid, 0) + 1
                    if ev.get("isTurningPoint") and ev.get("job"):
                        s["turningPointsUsed"].add(ev["job"])

                    choice = pick(ev["choices"])
                    if eid == "startup" and choice["label"] == "Góp vốn":
                        startup_age = s["age"]

                    odds = choice.get("odds", 0.5)
                    out = choice["fail"] if choice.get("fail") and random.random() > odds else choice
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
                        elif k == "education":
                            s["education"] = v
                        elif k == "job":
                            s["job"] = v
                        elif k == "jobId":
                            s["jobId"] = v
                            s["jobYears"] = 0
                            if v:
                                s["flags"].add("worker")
                                if "job" not in fx:
                                    c = CAREER_MAP.get(v)
                                    if c:
                                        s["job"] = c["name"]
                            else:
                                s["flags"].discard("worker")
                    if out.get("setFlag"):
                        s["flags"].add(out["setFlag"])
                    if out.get("next"):
                        s["queue"].append(out["next"])

                    if eid == "retire":
                        retired = True
                        if "worker" in s["flags"]:
                            retire_flag_conflict.append(f"Kiếp #{life_id} tuổi {s['age']}: đã nghỉ hưu ('{s['job']}') nhưng cờ 'worker' vẫn còn")

                    if s["jobId"] is None and s["salary"] > 0 and s["job"] not in ("Đã nghỉ hưu", "Cố vấn"):
                        unemployed_with_salary.append(
                            f"Kiếp #{life_id} tuổi {s['age']}: jobId=None, job='{s['job']}' nhưng salary={s['salary']} (sau event '{eid}')"
                        )

                    if s["jobId"] is not None and s["salary"] <= 0:
                        job_title_mismatch.append(
                            f"Kiếp #{life_id} tuổi {s['age']}: jobId='{s['jobId']}' ({s['job']}) nhưng salary={s['salary']} (sau event '{eid}')"
                        )

                    validate_state(f"choose:{eid}")
                    if check_death(s, out.get("death")):
                        break

                else:
                    # Free turn: simulate yearly activity & career switching
                    if s["age"] >= 6 and not s["actedThisYear"] and random.random() < 0.5:
                        acts = ["study", "exercise"]
                        if 18 <= s["age"] < 65:
                            acts.append("work")
                        do_activity(s, pick(acts))

                    is_uni_student = (s["jobId"] is None and s["job"] == "Sinh viên" and 18 <= s["age"] <= 21)
                    if 18 <= s["age"] <= 55 and not s["switchedThisYear"]:
                        if s["jobId"] is None and not is_uni_student:
                            qualified = [c for c in CAREERS if meets_req(s, c)]
                            if qualified and random.random() < 0.7:
                                target = pick(qualified)
                                switch_career(s, target, False)
                                career_entered_qualified[target["id"]] += 1
                            else:
                                target = pick(CAREERS)
                                ok = meets_req(s, target)
                                switch_career(s, target, not ok)
                                if ok:
                                    career_entered_qualified[target["id"]] += 1
                                else:
                                    career_entered_lateral[target["id"]] += 1
                        elif s["jobId"] is not None and random.random() < 0.15:
                            others = [c for c in CAREERS if c["id"] != s["jobId"]]
                            qualified = [c for c in others if meets_req(s, c)]
                            if qualified and random.random() < 0.7:
                                target = pick(qualified)
                                switch_career(s, target, False)
                                career_entered_qualified[target["id"]] += 1
                            else:
                                target = pick(others)
                                ok = meets_req(s, target)
                                switch_career(s, target, not ok)
                                if ok:
                                    career_entered_qualified[target["id"]] += 1
                                else:
                                    career_entered_lateral[target["id"]] += 1

                    validate_state("freeTurn")

            for eid, ages in seen_history.items():
                if len(ages) > 4:
                    high_repeat_events.append(f"Kiếp #{life_id}: '{eid}' xuất hiện {len(ages)} lần tại tuổi {ages}")

            if not s["cause"] and s["age"] >= 150:
                immortals.append(f"Kiếp #{life_id}: sống tới {s['age']} tuổi không chết (health={s['health']})")
            elif s["age"] > 120:
                immortals.append(f"Kiếp #{life_id}: sống quá 120 tuổi ({s['age']} tuổi, cause='{s['cause']}')")

            if s["money"] < -2000:
                debt_extreme.append(f"Kiếp #{life_id}: nợ cực sâu {s['money']} tr ở tuổi {s['age']}")

            death_ages.append(s["age"])
            death_causes[s["cause"] or "Chưa chết (>150)"] += 1
            end_money.append(s["money"])
            end_salaries.append(s["salary"])
            if s["age"] <= 20:
                death_le_20 += 1
            if s["age"] <= 25:
                death_le_25 += 1
            if s["age"] > 100:
                alive_gt_100 += 1
            if s["age"] > 120:
                alive_gt_120 += 1

            for cid in qual_this_life:
                career_qualified_ever[cid] += 1

        except Exception as exc:
            crashes.append(f"Kiếp #{life_id} tuổi {s['age']}: {type(exc).__name__}: {exc}")

    # Zero-trigger checks
    never_triggered = [e["id"] for e in events if event_counts[e["id"]] == 0]
    tp_never_triggered = [
        f"{e['id']} (ngành {e['job']})"
        for e in events
        if e.get("isTurningPoint") and tp_counts[e["job"]] == 0
    ]

    print(f"=== KẾT QUẢ GIẢ LẬP {num_lives} CUỘC ĐỜI (seed={seed}) ===")
    print(f"Tổng sự kiện trong data/events.json: {len(events)}")
    print()

    print("--- 1. LỖI KỸ THUẬT / SẬP GAME ---")
    print(f"Crash: {len(crashes)}")
    print(f"NaN/None/Inf: {len(bad_numbers)}")
    print(f"Chỉ số ngoài [0, 100]: {len(out_of_bounds)}")
    print(f"Lương âm: {len(neg_salary)}")
    print(f"Sống > 120 tuổi / bất tử: {len(immortals)}")
    for lst in (crashes, bad_numbers, out_of_bounds, neg_salary, immortals):
        for sample in lst[:3]:
            print("  !", sample)
    print()

    print("--- 2. SAI MỐC TUỔI & VÔ LÝ LOGIC ---")
    def show_group(label, lst, limit=3):
        print(f"{label}: {len(lst)}")
        for sample in lst[:limit]:
            print("  -", sample)

    show_group("Trẻ em (<15 tuổi) dính sự kiện người lớn", underage_adult)
    show_group("Cụ già (>=75 tuổi) dính sự kiện đi học/ra trường", elderly_youth)
    show_group("Sự kiện nghề sai jobId", wrong_job)
    show_group("'promotion' kích hoạt khi đang thất nghiệp/sinh viên (jobId=None)", promotion_unemployed)
    show_group("'masters' kích hoạt khi không đi làm hoặc đã nghỉ hưu", masters_while_retired_or_unemployed)
    show_group("'graduate' (mới ra trường xin việc) khi đã đang đi làm", graduate_without_uni_or_weird_job)
    show_group("'part_time_uni' (tìm việc làm thêm SV) khi đã có job chính", school_while_working)
    show_group("'startup_win' nổ trễ >3 năm sau khi góp vốn", late_startup_win)
    show_group("'startup_win' nổ sau khi đã nghỉ hưu", career_after_retire_note)
    show_group("jobId=None nhưng vẫn còn lương (ngoài nghỉ hưu/cố vấn)", unemployed_with_salary)
    show_group("jobId!=None nhưng salary<=0", job_title_mismatch)
    print(f"Số kiếp nghỉ hưu ở tuổi 60 vẫn còn cờ 'worker': {len(retire_flag_conflict)}")
    print(f"Số kiếp sau nghỉ hưu (60+) UI vẫn hiện nút 'Chuyển nghề' (không chặn): {switch_after_60_possible}/{num_lives}")
    print()

    print("--- 3. SPAM HOẶC CHẾT YỂU SỰ KIỆN ---")
    show_group("Lặp lại < 6 năm", spam_events)
    show_group("Lặp lại > 4 lần/kiếp", high_repeat_events)
    show_group("Turning Point nổ > 1 lần cho cùng ngành/kiếp", duplicate_turning_points)
    print(f"Sự kiện 0 lần xuất hiện: {never_triggered}")
    print(f"Turning Point 0 lần xuất hiện: {tp_never_triggered}")
    top_ev = event_counts.most_common(8)
    print("Top 8 sự kiện xuất hiện nhiều nhất:", top_ev)
    least_ev = sorted(event_counts.items(), key=lambda x: x[1])[:8]
    print("8 sự kiện xuất hiện ít nhất (>0):", least_ev)
    print()

    print("--- 4. CÂN BẰNG CỰC ĐOAN ---")
    print(
        f"Tuổi thọ: min={min(death_ages)}, median={statistics.median(death_ages):.1f}, "
        f"mean={statistics.mean(death_ages):.1f}, max={max(death_ages)}"
    )
    print(
        f"Chết <= 20 tuổi: {death_le_20} ({death_le_20/num_lives*100:.1f}%) | "
        f"Chết <= 25 tuổi: {death_le_25} ({death_le_25/num_lives*100:.1f}%) | "
        f"Sống > 100 tuổi: {alive_gt_100} | Sống > 120 tuổi: {alive_gt_120}"
    )
    print("Nguyên nhân mất:", dict(death_causes))
    debt_cnt = sum(1 for m in end_money if m < 0)
    print(
        f"Tài sản cuối (triệu ₫): min={min(end_money)}, median={statistics.median(end_money):.0f}, "
        f"max={max(end_money)} | Kết thúc nợ (<0): {debt_cnt} ({debt_cnt/num_lives*100:.1f}%)"
    )
    print(f"Nợ cực sâu (< -2000 tr): {len(debt_extreme)}")
    print()
    print("Thống kê 10 ngành nghề (trên 500 kiếp):")
    for c in CAREERS:
        cid = c["id"]
        print(
            f"  {cid:12s} | Đủ ĐK tự nhiên: {career_qualified_ever[cid]:3d}/500 ({career_qualified_ever[cid]/num_lives*100:5.1f}%)"
            f" | Vào thẳng: {career_entered_qualified[cid]:3d} | Đổi ngang: {career_entered_lateral[cid]:3d}"
            f" | EV thường: {career_normal_ev[cid]:3d} | TP: {career_tp_ev[cid]:3d}"
        )


if __name__ == "__main__":
    run_simulation(500, seed=42)
