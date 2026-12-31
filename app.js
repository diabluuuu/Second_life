// 1. Cấu hình
const $ = id => document.getElementById(id);
const STATS = { health: ['Sức khỏe', '#ef6a6a'], happiness: ['Hạnh phúc', '#f2b84b'], smarts: ['Trí tuệ', '#5eb3f6'], looks: ['Ngoại hình', '#c58cf2'] };
const STAGES = [[0, 'baby', 'Trẻ nhỏ'], [6, 'child', 'Thiếu nhi'], [13, 'teen', 'Thiếu niên'], [18, 'adult', 'Trưởng thành'], [60, 'elder', 'Người già']];
const NAMES = ['Minh Anh', 'Gia Bảo', 'Khánh Linh', 'Đức Huy', 'Thảo Vy', 'Quang Khải', 'Ngọc Diệp', 'Tuấn Kiệt', 'Bảo Trâm', 'Hoàng Nam'];
const LOCATIONS = [
  ['Hà Nội', 'Việt Nam'], ['TP.HCM', 'Việt Nam'], ['Đà Nẵng', 'Việt Nam'], ['Cần Thơ', 'Việt Nam'],
  ['Tokyo', 'Nhật Bản'], ['Osaka', 'Nhật Bản'], ['New York', 'Hoa Kỳ'], ['San Francisco', 'Hoa Kỳ'],
  ['Paris', 'Pháp'], ['London', 'Anh'], ['Seoul', 'Hàn Quốc'], ['Singapore', 'Singapore']
];
const TRAITS = [
  { name: 'Tò mò', fx: { smarts: 8 } },
  { name: 'Hoạt bát', fx: { happiness: 8 } },
  { name: 'Khỏe khoắn', fx: { health: 8 } },
  { name: 'Duyên dáng', fx: { looks: 8 } },
  { name: 'Thực tế', fx: { smarts: 4, money: 20 } },
  { name: 'Mơ mộng', fx: { happiness: 5, looks: 4 } }
];
const BIRTH_LINES = [
  (loc, fam, tr) => `Bạn cất tiếng khóc chào đời tại ${loc}, trong một gia đình ${fam}. Tính cách bẩm sinh: ${tr}.`,
  (loc, fam, tr) => `Một buổi sáng rạng rỡ ở ${loc}, bạn ra đời giữa gia đình ${fam} (tính cách: ${tr}).`,
  (loc, fam, tr) => `Hành trình mới bắt đầu tại ${loc} — gia đình ${fam}, mang nét tính cách ${tr}.`,
  (loc, fam, tr) => `Bạn mở mắt lần đầu tiên ở ${loc}, được đón chào bởi gia đình ${fam}. Thiên hướng: ${tr}.`
];
const FAMILIES = [['nghèo khó', 0, 'poor'], ['bình dân', 10, 'normal'], ['khá giả', 100, 'rich'], ['giàu có', 1000, 'wealthy']];
const DEGREE_RANK = { college: 1, uni: 2, master: 3, phd: 4 };
const DEGREE_LABEL = { college: 'Cao đẳng', uni: 'Đại học', master: 'Thạc sĩ', phd: 'Tiến sĩ' };
const DEGREE_SHORT = { college: 'CĐ', uni: 'ĐH', master: 'ThS', phd: 'TS' };
const EDU_TABS = [['uni', 'Đại học / VB2'], ['college', 'Cao đẳng / Nghề'], ['master', 'Thạc sĩ'], ['phd', 'Tiến sĩ']];
const EDU_PROGRAMS = {
  college: { years: 2, tuition: 10 },
  uni: { years: 4, tuition: 20 },
  master: { years: 2, tuition: 35 },
  phd: { years: 3, tuition: 45 }
};
const CAREERS = [
  { id: 'it', name: 'Công nghệ thông tin', icon: '💻', salary: 240, req: { smarts: 60 }, strictDegree: false, school: 'ĐH Công nghệ', collegeSchool: 'CĐ Công nghệ', uniYears: 4 },
  { id: 'medical', name: 'Y tế', icon: '🩺', salary: 280, req: { smarts: 65, health: 50 }, strictDegree: true, school: 'ĐH Y Dược', collegeSchool: 'CĐ Y tế', uniYears: 6 },
  { id: 'education', name: 'Giáo dục', icon: '📚', salary: 160, req: { smarts: 50, happiness: 45 }, strictDegree: true, school: 'ĐH Sư phạm', collegeSchool: 'CĐ Sư phạm', uniYears: 4 },
  { id: 'business', name: 'Kinh doanh', icon: '💼', salary: 210, req: { smarts: 45, happiness: 45 }, strictDegree: false, school: 'ĐH Kinh tế', collegeSchool: 'CĐ Kinh tế', uniYears: 4 },
  { id: 'finance', name: 'Tài chính', icon: '📈', salary: 250, req: { smarts: 60 }, strictDegree: false, school: 'ĐH Tài chính - Ngân hàng', collegeSchool: 'CĐ Tài chính', uniYears: 4 },
  { id: 'creative', name: 'Sáng tạo / Thiết kế', icon: '🎨', salary: 175, req: { happiness: 50, looks: 45 }, strictDegree: false, school: 'ĐH Mỹ thuật & Thiết kế', collegeSchool: 'CĐ Thiết kế', uniYears: 4 },
  { id: 'engineering', name: 'Kỹ thuật / Xây dựng', icon: '🏗️', salary: 220, req: { smarts: 55, health: 50 }, strictDegree: true, school: 'ĐH Kiến trúc & Kỹ thuật', collegeSchool: 'CĐ Kỹ thuật', uniYears: 4 },
  { id: 'law', name: 'Luật', icon: '⚖️', salary: 250, req: { smarts: 65 }, strictDegree: true, school: 'ĐH Luật', collegeSchool: 'CĐ Pháp lý', uniYears: 4 },
  { id: 'media', name: 'Truyền thông / Giải trí', icon: '🎬', salary: 190, req: { looks: 55, happiness: 50 }, strictDegree: false, school: 'ĐH Báo chí & Truyền thông', collegeSchool: 'CĐ Truyền thông', uniYears: 4 },
  { id: 'fb', name: 'F&B / Nông nghiệp', icon: '🍜', salary: 145, req: { health: 45 }, strictDegree: false, school: 'ĐH Nông Lâm & Thực phẩm', collegeSchool: 'CĐ Nghề Ẩm thực', uniYears: 4 }
];

let events = [], S, activeEduTab = 'uni';

const rand = (a, b) => Math.floor(Math.random() * (b - a + 1)) + a;
const pick = list => list[rand(0, list.length - 1)];
const clamp = v => Math.max(0, Math.min(100, v));
const money = v => `${v.toLocaleString('vi-VN')} triệu ₫`;
const getCareer = id => CAREERS.find(c => c.id === id);
const show = id => ['start', 'game', 'over'].forEach(s => $(s).hidden = s !== id);

function pickWeighted(pool) {
  let total = 0;
  const weights = pool.map(e => {
    const w = S.used.has(e.id) ? 1 : 3;
    total += w;
    return w;
  });
  let r = Math.random() * total;
  for (let i = 0; i < pool.length; i++) {
    r -= weights[i];
    if (r <= 0) return pool[i];
  }
  return pool[pool.length - 1];
}

function button(text, onClick, cls = '') {
  const b = document.createElement('button');
  b.type = 'button';
  b.textContent = text;
  if (cls) b.className = cls;
  b.onclick = onClick;
  return b;
}

// 2. Khởi tạo
function initStatsDOM() {
  if ($('stats').children.length) return;
  $('stats').innerHTML = Object.entries(STATS).map(([k, [label, color]]) =>
    `<div class="stat" data-stat="${k}"><span>${label}</span><div class="bar"><i style="width:0%;background:${color}"></i></div><span class="val">0%</span></div>`
  ).join('');
}

function newLife() {
  const [family, cash, familyKey] = pick(FAMILIES);
  const [city, country] = pick(LOCATIONS);
  const trait = pick(TRAITS);
  S = {
    name: $('nameInput').value.trim() || pick(NAMES),
    age: 0,
    city,
    country,
    location: country === city ? city : `${city}, ${country}`,
    trait: trait.name,
    family,
    familyKey,
    money: cash + (trait.fx.money || 0),
    salary: 0,
    educationLevel: 'Chưa đi học',
    school: '',
    major: null,
    degrees: [],
    study: null,
    jobId: null,
    job: 'Chưa có',
    jobYears: 0,
    actedThisYear: false,
    switchedThisYear: false,
    health: clamp(rand(68, 98) + (trait.fx.health || 0)),
    happiness: clamp(rand(58, 98) + (trait.fx.happiness || 0)),
    smarts: clamp(rand(28, 88) + (trait.fx.smarts || 0)),
    looks: clamp(rand(28, 88) + (trait.fx.looks || 0)),
    flags: new Set(),
    used: new Set(),
    turningPointsUsed: new Set(),
    lastSeen: {},
    eventCount: {},
    pets: new Set(),
    lastOutcome: null,
    queue: [],
    stage: null,
    sceneKey: '',
    cause: ''
  };
  initStatsDOM();
  closeJobModal();
  closeEduModal();
  $('log').replaceChildren();
  updateLogCount();
  show('game');
  log(pick(BIRTH_LINES)(S.location, family, trait.name));
  render();
  showNext();
}

// 3. Vòng lặp năm & Chọn sự kiện
function nextYear() {
  S.age++;
  S.actedThisYear = false;
  S.switchedThisYear = false;
  S.lastOutcome = null;
  if (S.jobId) S.jobYears++;

  for (const k of ['happiness', 'smarts', 'looks']) S[k] = clamp(S[k] + rand(-2, 2));
  S.health = clamp(S.health + rand(-2, 2) - (S.age > 45 ? 1 : 0) - (S.age > 70 ? 2 : 0));

  if (S.age === 6 && (S.educationLevel === 'Chưa đi học' || S.educationLevel === 'Mẫu giáo')) {
    S.educationLevel = 'Tiểu học';
    S.school = 'Trường Tiểu học';
  }
  if (S.age === 12 && S.educationLevel === 'Tiểu học') {
    S.educationLevel = 'THCS';
    S.school = 'Trường THCS';
  }
  if (S.age === 16 && S.educationLevel === 'THCS' && !S.flags.has('dropout')) {
    S.educationLevel = 'THPT';
    S.school = 'Trường THPT';
  }

  if (S.study) {
    S.money -= S.study.tuition;
    S.smarts = clamp(S.smarts + 2);
    S.study.yearsLeft--;
    if (S.study.yearsLeft <= 0) completeStudy();
  }

  if (S.age >= 18) S.money += S.salary - (S.salary ? Math.round(S.salary * 0.6) : 5);

  const event = chooseEvent();
  if (!event) log('Một năm bình yên trôi qua.');
  if (checkDeath()) return;
  render();
  showNext(event);
}

function eligible(e) {
  if (e.once !== false && S.used.has(e.id)) return false;
  if (e.once === false && ((S.lastSeen[e.id] !== undefined && S.age - S.lastSeen[e.id] < 9) || (S.eventCount[e.id] || 0) >= 4)) return false;
  if (e.id === 'promotion' && !S.jobId) return false;
  if (e.studying && !S.study) return false;
  if (e.job && e.job !== S.jobId) return false;
  if (e.isTurningPoint && S.turningPointsUsed.has(e.job)) return false;
  if (e.flag && !S.flags.has(e.flag)) return false;
  if (e.notFlag && S.flags.has(e.notFlag)) return false;
  if (e.minAge !== undefined && S.age < e.minAge) return false;
  if (e.maxAge !== undefined && S.age > e.maxAge) return false;
  return true;
}

function chooseEvent() {
  const fixedList = events.filter(e => e.at === S.age && eligible(e));
  if (fixedList.length) return pick(fixedList);

  while (S.queue.length) {
    const nextId = S.queue.shift();
    const queued = events.find(e => e.id === nextId);
    if (queued) return queued;
  }

  if (S.jobId) {
    const turning = events.find(e => e.isTurningPoint && e.job === S.jobId && eligible(e));
    if (turning && (S.jobYears >= 5 || Math.random() < 0.22)) return turning;
  }

  const careerPool = S.jobId ? events.filter(e => e.job === S.jobId && !e.isTurningPoint && e.at === undefined && !e.queued && eligible(e)) : [];
  const eduPool = S.study ? events.filter(e => e.studying && e.at === undefined && !e.queued && eligible(e)) : [];
  const familyPool = S.flags.has('married') ? events.filter(e => e.category === 'family' && !e.job && !e.studying && e.at === undefined && !e.queued && eligible(e)) : [];
  const lifePool = events.filter(e => !e.job && !e.studying && e.category !== 'family' && e.at === undefined && !e.queued && eligible(e));

  if (!careerPool.length && !eduPool.length && !familyPool.length && !lifePool.length) return null;
  const triggerChance = S.age <= 17 ? 0.85 : 0.8;
  if (Math.random() >= triggerChance) return null;

  const r = Math.random();
  if (eduPool.length && r < 0.28) return pickWeighted(eduPool);
  if (familyPool.length && r < 0.48) return pickWeighted(familyPool);
  if (careerPool.length && (!lifePool.length || r < 0.72)) return pickWeighted(careerPool);
  if (lifePool.length) return pickWeighted(lifePool);
  if (familyPool.length) return pickWeighted(familyPool);
  return pickWeighted(eduPool.length ? eduPool : careerPool);
}

function doActivity(type) {
  if (S.actedThisYear) return;
  S.actedThisYear = true;
  if (type === 'study') {
    const gain = rand(3, 6);
    const mood = rand(1, 3);
    S.smarts = clamp(S.smarts + gain);
    S.happiness = clamp(S.happiness - mood);
    const text = 'Bạn dành thời gian đọc sách và trau dồi kiến thức.';
    S.lastOutcome = { text, deltas: [{ label: `Trí tuệ +${gain}`, pos: true }, { label: `Hạnh phúc -${mood}`, pos: false }] };
    log(text, 'log-edu');
  } else if (type === 'exercise') {
    const hGain = rand(3, 6);
    const lGain = rand(1, 3);
    S.health = clamp(S.health + hGain);
    S.looks = clamp(S.looks + lGain);
    const text = 'Bạn tập thể dục đều đặn, cơ thể khỏe khoắn hơn.';
    S.lastOutcome = { text, deltas: [{ label: `Sức khỏe +${hGain}`, pos: true }, { label: `Ngoại hình +${lGain}`, pos: true }] };
    log(text);
  } else if (type === 'work') {
    if (S.salary > 0 && S.smarts >= 60 && Math.random() < 0.45) {
      const raise = rand(15, 40);
      S.salary += raise;
      S.happiness = clamp(S.happiness + 4);
      const text = `Nỗ lực trong công việc giúp bạn được tăng lương (+${raise} triệu/năm).`;
      S.lastOutcome = { text, deltas: [{ label: `Lương +${raise} tr`, pos: true }, { label: 'Hạnh phúc +4', pos: true }] };
      log(text, 'log-career');
    } else {
      const bonus = rand(10, 25);
      S.money += bonus;
      S.health = clamp(S.health - 2);
      const text = `Bạn nhận thêm việc ngoài giờ, kiếm được ${bonus} triệu ₫.`;
      S.lastOutcome = { text, deltas: [{ label: `Tiền +${bonus} tr`, pos: true }, { label: 'Sức khỏe -2', pos: false }] };
      log(text);
    }
  }
  render();
  showNext();
}

function renderEventBox(event) {
  const box = $('eventBox');
  if (!event) {
    box.hidden = true;
    box.className = '';
    box.replaceChildren();
    return;
  }
  const badge = document.createElement('span');
  badge.className = 'badge';
  box.className = '';
  if (event.isTurningPoint) {
    const career = getCareer(event.job);
    badge.classList.add('badge-turning');
    badge.textContent = `⚡ Sự kiện Bước Ngoặt${career ? ' · ' + career.name : ''}`;
    box.classList.add('is-turning');
  } else if (event.job) {
    const career = getCareer(event.job);
    badge.classList.add('badge-career');
    badge.textContent = `💼 Nghề nghiệp · ${career ? career.name : event.job}`;
    box.classList.add('is-career');
  } else if (event.category === 'family') {
    badge.classList.add('badge-family');
    badge.textContent = '💞 Gia đình & Hôn nhân';
    box.classList.add('is-family');
  } else if (event.studying || event.category === 'edu') {
    badge.classList.add('badge-edu');
    badge.textContent = '🎓 Sự kiện Học vấn';
    box.classList.add('is-edu');
  } else {
    badge.classList.add('badge-life');
    badge.textContent = '✨ Sự kiện đời thường';
  }
  const text = document.createElement('p');
  text.textContent = event.text;
  box.replaceChildren(badge, text);
  box.hidden = false;
}

function renderOutcomeBox(hasEvent) {
  const box = $('outcomeBox');
  if (hasEvent || !S.lastOutcome) {
    box.hidden = true;
    box.replaceChildren();
    return;
  }
  const badge = document.createElement('span');
  badge.className = 'badge badge-outcome';
  badge.textContent = '📌 Kết quả lựa chọn';
  const p = document.createElement('p');
  p.textContent = S.lastOutcome.text;
  box.replaceChildren(badge, p);
  if (S.lastOutcome.deltas && S.lastOutcome.deltas.length) {
    const row = document.createElement('div');
    row.className = 'delta-list';
    S.lastOutcome.deltas.forEach(d => {
      const chip = document.createElement('span');
      chip.className = `delta-chip ${d.pos ? 'pos' : 'neg'}`;
      chip.textContent = d.label;
      row.append(chip);
    });
    box.append(row);
  }
  box.hidden = false;
}

function renderLifeTools(hasEvent) {
  const tools = $('lifeTools');
  tools.replaceChildren();
  if (S.age < 6) return;
  const locked = Boolean(hasEvent);
  const bStudy = button('📚 Tự học', () => doActivity('study'));
  bStudy.disabled = locked || S.actedThisYear;
  const bEx = button('🏃 Tập thể dục', () => doActivity('exercise'));
  bEx.disabled = locked || S.actedThisYear;
  tools.append(bStudy, bEx);
  if (S.age >= 18 && S.age < 65) {
    const bWork = button('💼 Làm thêm / Phấn đấu', () => doActivity('work'));
    bWork.disabled = locked || S.actedThisYear;
    tools.append(bWork);
  }
  if (S.age >= 18 && S.age <= 55) {
    const bEdu = button('🎓 Học vấn / Bằng cấp', () => openEduModal());
    bEdu.disabled = locked;
    tools.append(bEdu);
  }
  if (S.age >= 18 && S.age < 60) {
    const bJob = button('🔄 Chuyển nghề', openJobModal);
    bJob.disabled = locked || S.switchedThisYear;
    tools.append(bJob);
  }
  if (tools.children.length % 2 === 1) tools.lastElementChild.classList.add('span-2');
}

function showNext(event) {
  const box = $('actions');
  box.replaceChildren();
  renderEventBox(event);
  renderOutcomeBox(Boolean(event));
  renderLifeTools(Boolean(event));
  if (!event) {
    if (!S.lastOutcome) {
      const hint = document.createElement('p');
      hint.className = 'idle-hint';
      hint.textContent = S.age === 0
        ? 'Nhấn "+1 Năm" để bắt đầu hành trình khôn lớn.'
        : 'Chọn hoạt động ở cột trái (nếu muốn) hoặc nhấn "+1 Năm" để tiếp tục.';
      box.append(hint);
    }
    box.append(button('+1 Năm (Tiếp theo)', nextYear, 'primary'));
    return;
  }
  S.used.add(event.id);
  S.lastSeen[event.id] = S.age;
  S.eventCount[event.id] = (S.eventCount[event.id] || 0) + 1;
  if (event.isTurningPoint && event.job) S.turningPointsUsed.add(event.job);
  const logCls = event.isTurningPoint ? 'log-turning' : event.job ? 'log-career' : event.category === 'family' ? 'log-family' : (event.studying || event.category === 'edu') ? 'log-edu' : '';
  log(event.text, logCls);
  event.choices.forEach(c => box.append(button(c.label, () => choose(c))));
}

function choose(choice) {
  const odds = choice.odds ?? 0.5;
  const out = choice.fail && Math.random() > odds ? choice.fail : choice;
  const fx = out.effects || {};
  const deltas = [];
  let shouldOpenEdu = false;

  for (const [k, v] of Object.entries(fx)) {
    if (k in STATS) {
      S[k] = clamp(S[k] + v);
      if (v) deltas.push({ label: `${STATS[k][0]} ${v > 0 ? '+' : ''}${v}`, pos: v > 0 });
    } else if (k === 'money') {
      S.money += v;
      if (v) deltas.push({ label: `Tiền ${v > 0 ? '+' : ''}${v} tr`, pos: v > 0 });
    } else if (k === 'salary') {
      S.salary = v;
      deltas.push({ label: `Lương ${v} tr/năm`, pos: v > 0 });
    } else if (k === 'salaryDelta') {
      if (S.salary > 0) {
        S.salary = Math.max(0, S.salary + v);
        if (v) deltas.push({ label: `Lương ${v > 0 ? '+' : ''}${v} tr/năm`, pos: v > 0 });
      }
    } else if (k === 'education' || k === 'educationLevel') {
      S.educationLevel = v;
      deltas.push({ label: `Học vấn: ${v}`, pos: true });
    } else if (k === 'school') {
      S.school = v;
    } else if (k === 'job') {
      S.job = v;
    } else if (k === 'enroll' && v && v.type && v.major) {
      if (startStudy(v.type, v.major, true)) {
        const c = getCareer(v.major);
        deltas.push({ label: `Nhập học ${DEGREE_SHORT[v.type]} ${c ? c.name : v.major}`, pos: true });
      }
    } else if (k === 'openEdu' && v) {
      shouldOpenEdu = true;
    } else if (k === 'addPet' && v) {
      if (!S.pets.has(v)) {
        S.pets.add(v);
        deltas.push({ label: v === 'dog' ? '🐶 Nuôi chó' : '🐱 Nuôi mèo', pos: true });
      }
    } else if (k === 'jobId') {
      if (v) {
        const c = getCareer(v);
        if (c && (!c.strictDegree || hasUniOrAbove(c.id))) {
          S.jobId = v;
          S.jobYears = 0;
          S.flags.add('worker');
          if (!fx.job) S.job = c.name;
          deltas.push({ label: `Nghề: ${fx.job || c.name}`, pos: true });
        }
      } else {
        S.jobId = null;
        S.jobYears = 0;
        S.flags.delete('worker');
      }
    }
  }
  if (out.setFlag) {
    S.flags.add(out.setFlag);
    if (out.setFlag === 'married') deltas.push({ label: 'Đã kết hôn', pos: true });
    if (out.setFlag === 'divorced') deltas.push({ label: 'Đã ly hôn', pos: false });
    if (out.setFlag === 'parent') deltas.push({ label: 'Có con', pos: true });
  }
  if (out.clearFlag) {
    const clears = Array.isArray(out.clearFlag) ? out.clearFlag : [out.clearFlag];
    clears.forEach(f => S.flags.delete(f));
  }
  if (out.next) S.queue.push(out.next);
  const text = Array.isArray(out.results) && out.results.length ? pick(out.results) : (out.result || 'Bạn quyết định như vậy và tiếp tục bước sang trang mới.');
  S.lastOutcome = { text, deltas };
  log(text);
  if (checkDeath(out.death)) return;
  render();
  showNext();
  if (shouldOpenEdu) openEduModal('uni');
}

// 4. Hệ thống Giáo dục & Bằng cấp
function getBestDegreeFor(major) {
  let best = null;
  for (const d of S.degrees) {
    if (d.major !== major) continue;
    if (!best || DEGREE_RANK[d.type] > DEGREE_RANK[best]) best = d.type;
  }
  return best;
}

function hasDegree(type, major) {
  return S.degrees.some(d => d.type === type && d.major === major);
}

function hasUniOrAbove(major) {
  const best = getBestDegreeFor(major);
  return best === 'uni' || best === 'master' || best === 'phd';
}

function hasAnyUni() {
  return S.degrees.some(d => DEGREE_RANK[d.type] >= DEGREE_RANK.uni);
}

function highestEduRank() {
  const order = ['Chưa đi học', 'Mẫu giáo', 'Tiểu học', 'THCS', 'THPT', 'Cao đẳng', 'Đại học', 'Thạc sĩ', 'Tiến sĩ'];
  return order.indexOf(S.educationLevel);
}

function canEnroll(type, major) {
  if (S.study) return { ok: false, reason: 'Đang theo học chương trình khác' };
  if (S.age < 18) return { ok: false, reason: 'Chưa đủ 18 tuổi' };
  if (hasDegree(type, major)) return { ok: false, reason: 'Đã có bằng này' };
  if (type === 'college' || type === 'uni') return { ok: true, reason: '' };
  if (type === 'master') return hasAnyUni() ? { ok: true, reason: '' } : { ok: false, reason: 'Cần có bằng Đại học trước' };
  if (type === 'phd') return hasDegree('master', major) ? { ok: true, reason: '' } : { ok: false, reason: 'Cần bằng Thạc sĩ đúng ngành' };
  return { ok: false, reason: '' };
}

function startStudy(type, major, silent = false) {
  const career = getCareer(major);
  if (!career || !EDU_PROGRAMS[type]) return false;
  if (!canEnroll(type, major).ok) return false;
  const years = type === 'uni' ? career.uniYears : EDU_PROGRAMS[type].years;
  const school = type === 'college' ? career.collegeSchool : career.school;
  S.study = { type, major, school, yearsLeft: years, totalYears: years, tuition: EDU_PROGRAMS[type].tuition };
  S.school = school;
  if (type === 'uni') S.flags.add('uni');
  if (!silent) {
    const text = `Bạn đăng ký học ${DEGREE_LABEL[type]} ngành ${career.name} tại ${school} (${years} năm, ${S.study.tuition} tr/năm).`;
    S.lastOutcome = { text, deltas: [{ label: `Nhập học ${DEGREE_SHORT[type]} ${career.name}`, pos: true }] };
    log(text, 'log-edu');
  }
  return true;
}

function completeStudy() {
  const st = S.study;
  const career = getCareer(st.major);
  const label = `${DEGREE_SHORT[st.type]} ${career.name}`;
  if (!hasDegree(st.type, st.major)) S.degrees.push({ type: st.type, major: st.major, label });
  const levelName = DEGREE_LABEL[st.type];
  const order = ['Chưa đi học', 'Mẫu giáo', 'Tiểu học', 'THCS', 'THPT', 'Cao đẳng', 'Đại học', 'Thạc sĩ', 'Tiến sĩ'];
  if (order.indexOf(levelName) >= highestEduRank()) {
    S.educationLevel = levelName;
    S.major = st.major;
    S.school = st.school;
  }
  if (st.type === 'uni') S.flags.add('uni');
  if (st.type === 'master') S.flags.add('master');
  if (st.type === 'phd') S.flags.add('phd');
  S.happiness = clamp(S.happiness + 10);
  S.smarts = clamp(S.smarts + 5);
  let bonusNote = '';
  if (S.jobId === st.major && S.salary > 0) {
    const raise = st.type === 'phd' ? 60 : st.type === 'master' ? 40 : 25;
    S.salary += raise;
    bonusNote = ` Lương tăng +${raise} tr/năm!`;
  }
  log(`🎓 Chúc mừng! Bạn tốt nghiệp ${levelName} ngành ${career.name} (${st.school}).${bonusNote}`, 'log-edu');
  S.study = null;
}

function dropStudy() {
  if (!S.study) return;
  const career = getCareer(S.study.major);
  const text = `Bạn tạm dừng chương trình ${DEGREE_LABEL[S.study.type]} ngành ${career ? career.name : S.study.major}.`;
  S.lastOutcome = { text, deltas: [{ label: 'Tạm dừng học', pos: false }] };
  log(text, 'log-edu');
  S.study = null;
  render();
  renderEduModal(activeEduTab);
}

function openEduModal(defaultTab = 'uni') {
  if (S.age < 18 || S.age > 55) return;
  activeEduTab = defaultTab;
  renderEduModal(activeEduTab);
  $('eduModal').hidden = false;
}

function closeEduModal() {
  $('eduModal').hidden = true;
}

function renderEduModal(tab) {
  activeEduTab = tab;
  const status = $('eduStatus');
  status.replaceChildren();
  if (S.study) {
    const c = getCareer(S.study.major);
    const wrap = document.createElement('div');
    wrap.className = 'edu-active-box';
    const info = document.createElement('span');
    info.textContent = `Đang học ${DEGREE_LABEL[S.study.type]} · ${c.name} (${S.study.school}) — còn ${S.study.yearsLeft}/${S.study.totalYears} năm (${S.study.tuition} tr/năm)`;
    wrap.append(info, button('Nghỉ học', dropStudy));
    status.append(wrap);
  } else {
    status.textContent = S.jobId
      ? 'Bạn có thể học thêm Văn bằng 2 hoặc Cao học song song với công việc hiện tại.'
      : 'Chọn một chương trình để theo học và mở khóa các ngành nghề chuyên môn cao.';
  }

  const tabs = $('eduTabs');
  tabs.replaceChildren();
  EDU_TABS.forEach(([key, label]) => {
    tabs.append(button(label, () => renderEduModal(key), `edu-tab${key === tab ? ' active' : ''}`));
  });

  const list = $('eduList');
  list.replaceChildren();
  CAREERS.forEach(career => {
    const check = canEnroll(tab, career.id);
    const years = tab === 'uni' ? career.uniYears : EDU_PROGRAMS[tab].years;
    const tuition = EDU_PROGRAMS[tab].tuition;
    const school = tab === 'college' ? career.collegeSchool : career.school;
    const owned = hasDegree(tab, career.id);

    const item = document.createElement('div');
    item.className = `job-item${owned ? ' is-current' : !check.ok ? ' is-locked' : ''}`;

    const meta = document.createElement('div');
    meta.className = 'job-meta';

    const title = document.createElement('div');
    title.className = 'job-title';
    title.textContent = `${career.icon} ${DEGREE_LABEL[tab]} ${career.name}`;

    const sub = document.createElement('div');
    sub.className = 'job-sub';
    sub.textContent = `${school} · ${years} năm · Học phí ${tuition} tr/năm`;

    const note = document.createElement('div');
    note.className = `job-req${check.ok || owned ? '' : ' unmet'}`;
    note.textContent = owned
      ? 'Đã hoàn thành bằng cấp này'
      : check.ok
        ? (career.strictDegree ? 'Mở khóa ứng tuyển ngành bắt buộc bằng' : 'Giúp tăng lương khởi điểm & thăng tiến')
        : check.reason;

    meta.append(title, sub, note);

    const btn = button(owned ? 'Đã có' : 'Đăng ký học', () => {
      if (startStudy(tab, career.id)) {
        closeEduModal();
        render();
        showNext();
      }
    }, 'job-btn');
    btn.disabled = !check.ok;
    item.append(meta, btn);
    list.append(item);
  });
}

// 5. Hệ thống chuyển nghề
function meetsReq(career) {
  return Object.entries(career.req).every(([k, min]) => S[k] >= min);
}

function formatReq(career) {
  return Object.entries(career.req).map(([k, min]) => `${STATS[k][0]} ≥ ${min}`).join(' · ');
}

function canEnterCareer(career) {
  if (career.strictDegree && !hasUniOrAbove(career.id)) {
    return { allowed: false, reason: `Bắt buộc bằng ĐH ${career.name}` };
  }
  return { allowed: true, reason: '' };
}

function calcCareerSalary(career, isLateral) {
  const best = getBestDegreeFor(career.id);
  let base = isLateral ? Math.round(career.salary * 0.7) : career.salary;
  if (best === 'phd') base = Math.round(base * 1.5);
  else if (best === 'master') base = Math.round(base * 1.3);
  else if (best === 'uni' && !career.strictDegree) base = Math.round(base * 1.15);
  else if (best === 'college' && !career.strictDegree) base = Math.round(base * 1.1);
  return base;
}

function openJobModal() {
  if (S.age < 18 || S.age >= 60 || S.switchedThisYear) return;
  $('jobHint').textContent = 'Các ngành Y tế, Luật, Kỹ thuật, Giáo dục bắt buộc có bằng Đại học đúng chuyên ngành. Có bằng cao hơn (ĐH/ThS/TS) sẽ tăng mạnh lương khởi điểm.';
  const list = $('jobList');
  list.replaceChildren();

  CAREERS.forEach(career => {
    const isCurrent = S.jobId === career.id;
    const access = canEnterCareer(career);
    const ok = meetsReq(career);
    const best = getBestDegreeFor(career.id);
    const estSalary = calcCareerSalary(career, access.allowed && !ok);

    const item = document.createElement('div');
    item.className = `job-item${isCurrent ? ' is-current' : !access.allowed ? ' is-locked' : ''}`;

    const meta = document.createElement('div');
    meta.className = 'job-meta';

    const title = document.createElement('div');
    title.className = 'job-title';
    title.textContent = `${career.icon} ${career.name}`;

    const sub = document.createElement('div');
    sub.className = 'job-sub';
    sub.textContent = `Lương dự kiến: ${estSalary} tr/năm${best ? ` (ưu đãi bằng ${DEGREE_SHORT[best]})` : ''}`;

    const deg = document.createElement('div');
    deg.className = 'job-deg';
    deg.textContent = career.strictDegree
      ? `Bằng cấp: Bắt buộc ĐH (${career.school})`
      : 'Bằng cấp: Linh hoạt (có bằng đúng ngành tăng lương)';

    const req = document.createElement('div');
    req.className = `job-req${access.allowed && ok ? '' : ' unmet'}`;
    req.textContent = !access.allowed ? `Khóa: ${access.reason}` : `Yêu cầu chỉ số: ${formatReq(career)}`;

    meta.append(title, sub, deg, req);

    let btn;
    if (isCurrent) {
      btn = button('Đang làm', () => {}, 'job-btn');
      btn.disabled = true;
    } else if (!access.allowed) {
      btn = button('Đi học ngành này', () => {
        closeJobModal();
        openEduModal('uni');
      }, 'job-btn go-edu');
    } else {
      btn = button(
        ok ? 'Ứng tuyển' : 'Đổi ngang',
        () => switchCareer(career, !ok),
        `job-btn${!ok ? ' lateral' : ''}`
      );
    }

    item.append(meta, btn);
    list.append(item);
  });

  $('jobModal').hidden = false;
}

function closeJobModal() {
  $('jobModal').hidden = true;
}

function switchCareer(career, isLateral) {
  if (!canEnterCareer(career).allowed) return false;
  const newSalary = calcCareerSalary(career, isLateral);
  S.jobId = career.id;
  S.job = career.name;
  S.salary = newSalary;
  S.jobYears = 0;
  S.switchedThisYear = true;
  S.flags.add('worker');
  if (isLateral) {
    S.happiness = clamp(S.happiness - 3);
    const text = `Bạn chuyển ngang sang ngành ${career.name} (${newSalary} tr/năm). Cần thời gian thích nghi.`;
    S.lastOutcome = { text, deltas: [{ label: `Lương ${newSalary} tr/năm`, pos: true }, { label: 'Hạnh phúc -3', pos: false }] };
    log(text, 'log-career');
  } else {
    S.happiness = clamp(S.happiness + 4);
    const text = `Bạn chính thức gia nhập ngành ${career.name} với mức lương ${newSalary} tr/năm.`;
    S.lastOutcome = { text, deltas: [{ label: `Lương ${newSalary} tr/năm`, pos: true }, { label: 'Hạnh phúc +4', pos: true }] };
    log(text, 'log-career');
  }
  closeJobModal();
  render();
  showNext();
  return true;
}

// 6. Khung Cảnh Sống 2D
function personSvg(x, y, scale, shirt, hair, skin = '#f4c7a1', extra = '') {
  return `<g transform="translate(${x} ${y}) scale(${scale})">
    <ellipse cx="0" cy="0" rx="12" ry="3.5" fill="#00000028"/>
    <rect x="-6" y="-18" width="5" height="17" rx="2" fill="#2c3550"/>
    <rect x="1" y="-18" width="5" height="17" rx="2" fill="#2c3550"/>
    <rect x="-9" y="-39" width="18" height="23" rx="5" fill="${shirt}"/>
    <circle cx="0" cy="-49" r="9.5" fill="${skin}"/>
    <path d="M-10 -50 Q0 -63 10 -50 Q6 -54 0 -54 Q-6 -54 -10 -50Z" fill="${hair}"/>
    <circle cx="-3" cy="-48" r="1.2" fill="#1e1828"/>
    <circle cx="3" cy="-48" r="1.2" fill="#1e1828"/>
    <path d="M-3 -44 Q0 -42 3 -44" stroke="#7a4c3e" stroke-width="1.3" fill="none" stroke-linecap="round"/>
    ${extra}
  </g>`;
}

function dogSvg(x, y) {
  return `<g transform="translate(${x} ${y})">
    <ellipse cx="0" cy="1" rx="13" ry="3" fill="#00000028"/>
    <path d="M-12 -10 Q-20 -16 -17 -22" stroke="#b97a45" stroke-width="3" fill="none" stroke-linecap="round"/>
    <rect x="-10" y="-13" width="20" height="11" rx="5" fill="#d4935a"/>
    <rect x="-8" y="-5" width="4" height="6" rx="1.5" fill="#a86a38"/>
    <rect x="4" y="-5" width="4" height="6" rx="1.5" fill="#a86a38"/>
    <circle cx="9" cy="-16" r="7" fill="#d4935a"/>
    <ellipse cx="5" cy="-18" rx="3" ry="5" fill="#9c6132" transform="rotate(-15 5 -18)"/>
    <circle cx="12" cy="-17" r="1.2" fill="#1e1828"/>
    <circle cx="15" cy="-14" r="1.5" fill="#2b1b17"/>
    <circle cx="11" cy="-13" r="1.2" fill="#f07b8a"/>
  </g>`;
}

function catSvg(x, y) {
  return `<g transform="translate(${x} ${y})">
    <ellipse cx="0" cy="1" rx="10" ry="2.8" fill="#00000028"/>
    <path d="M8 -5 Q17 -10 15 -20" stroke="#e8a45c" stroke-width="2.8" fill="none" stroke-linecap="round"/>
    <ellipse cx="0" cy="-9" rx="8" ry="9" fill="#f2b872"/>
    <circle cx="0" cy="-21" r="6.5" fill="#f2b872"/>
    <polygon points="-6,-24 -5,-31 0,-26" fill="#e09446"/>
    <polygon points="6,-24 5,-31 0,-26" fill="#e09446"/>
    <circle cx="-2.4" cy="-21" r="1.1" fill="#1e1828"/>
    <circle cx="2.4" cy="-21" r="1.1" fill="#1e1828"/>
    <circle cx="0" cy="-19" r="1" fill="#f07b8a"/>
    <rect x="-4" y="-3" width="3" height="4" rx="1" fill="#d99a52"/>
    <rect x="1" y="-3" width="3" height="4" rx="1" fill="#d99a52"/>
  </g>`;
}

function buildSceneSvg(stageFile) {
  const themes = {
    poor: { sky1: '#53628a', sky2: '#b38b7d', ground: '#4e6c45', house: '#a47d5a', roof: '#7c4e32', door: '#4e3120', win: '#e9d38e', neighbor: '#6e5c57', w: 96, h: 52 },
    normal: { sky1: '#3f76b5', sky2: '#9ec5e6', ground: '#4b804e', house: '#e3d8c8', roof: '#b45340', door: '#6b4226', win: '#9ed9f7', neighbor: '#8b8399', w: 120, h: 64 },
    rich: { sky1: '#2f6aa8', sky2: '#8ed6f2', ground: '#418a57', house: '#f4efe6', roof: '#3c5f8a', door: '#5a3a22', win: '#ffe59c', neighbor: '#a29fb6', w: 148, h: 78 },
    wealthy: { sky1: '#254f8c', sky2: '#f2c89b', ground: '#377c50', house: '#faf4ea', roof: '#2d3b5c', door: '#7a5425', win: '#ffdf7e', neighbor: '#c4b8aa', w: 176, h: 92 }
  };
  const t = themes[S.familyKey] || themes.normal;
  const houseX = 320 - t.w / 2;
  const houseY = 142 - t.h;
  const isElder = stageFile === 'elder';
  const isAdult = stageFile === 'adult' || isElder;
  const isBaby = stageFile === 'baby';
  const isChild = stageFile === 'child';
  const isTeen = stageFile === 'teen';

  const charScale = isBaby ? 0.56 : isChild ? 0.72 : isTeen ? 0.88 : 1.0;
  const charShirt = S.study ? '#4d8ef0' : S.jobId ? '#38b583' : isElder ? '#9b8bb4' : '#f2b84b';
  const charHair = isElder ? '#e0dde8' : '#241c30';
  const charExtra = S.study
    ? `<polygon points="-11,-57 0,-64 11,-57 0,-52" fill="#231c35"/><line x1="11" y1="-57" x2="11" y2="-48" stroke="#f2b84b" stroke-width="1.5"/>`
    : S.jobId === 'medical'
      ? `<rect x="-3" y="-37" width="6" height="19" fill="#eef5ff"/>`
      : '';

  let people = '';
  if (!isAdult) {
    people += personSvg(276, 152, 0.96, '#5c7cd4', '#2a2238');
    people += personSvg(364, 152, 0.92, '#d46b94', '#3d2432');
  } else {
    if (S.flags.has('married')) people += personSvg(366, 152, 0.96, '#d9789e', isElder ? '#d8d5e0' : '#3a222b');
    if (S.flags.has('parent')) people += personSvg(272, 152, 0.68, '#f0a64b', '#2b2030');
  }
  if (S.pets.has('dog')) people += dogSvg(232, 155);
  if (S.pets.has('cat')) people += catSvg(408, 155);
  people += personSvg(320, 154, charScale, charShirt, charHair, '#f4c7a1', charExtra);

  const extraFloor = S.familyKey === 'wealthy'
    ? `<rect x="${houseX + 18}" y="${houseY - 26}" width="${t.w - 36}" height="26" fill="${t.house}" stroke="#d8cfc0"/><polygon points="${houseX + 10},${houseY - 26} ${320},${houseY - 46} ${houseX + t.w - 10},${houseY - 26}" fill="${t.roof}"/>`
    : '';
  const roof = `<polygon points="${houseX - 10},${houseY} ${320},${houseY - 28} ${houseX + t.w + 10},${houseY}" fill="${t.roof}"/>`;
  const windows = `<rect x="${houseX + 14}" y="${houseY + 14}" width="22" height="18" rx="3" fill="${t.win}" stroke="#ffffff55"/><rect x="${houseX + t.w - 36}" y="${houseY + 14}" width="22" height="18" rx="3" fill="${t.win}" stroke="#ffffff55"/>`;
  const fence = Array.from({ length: 16 }, (_, i) => `<rect x="${i * 42 + 6}" y="128" width="6" height="16" rx="1" fill="#e6dccf99"/>`).join('');

  return `<svg viewBox="0 0 640 180" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg">
    <defs><linearGradient id="skyG" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="${t.sky1}"/><stop offset="100%" stop-color="${t.sky2}"/></linearGradient></defs>
    <rect width="640" height="180" fill="url(#skyG)"/>
    <circle cx="536" cy="40" r="22" fill="#ffe799" opacity="0.9"/>
    <g fill="#ffffff55"><ellipse cx="120" cy="38" rx="32" ry="12"/><ellipse cx="146" cy="34" rx="22" ry="10"/><ellipse cx="420" cy="48" rx="28" ry="10"/></g>
    <path d="M0 132 Q160 88 320 120 Q480 86 640 124 L640 180 L0 180Z" fill="#2d4c42" opacity="0.5"/>
    <rect x="44" y="88" width="62" height="54" fill="${t.neighbor}" opacity="0.72"/>
    <polygon points="38,88 75,66 112,88" fill="#4f4259" opacity="0.78"/>
    <rect x="526" y="82" width="70" height="60" fill="${t.neighbor}" opacity="0.72"/>
    <polygon points="520,82 561,58 602,82" fill="#4f4259" opacity="0.78"/>
    <rect x="0" y="138" width="640" height="42" fill="${t.ground}"/>
    <rect x="0" y="134" width="640" height="4" fill="#d8cbb866"/>
    ${fence}
    <g>
      <rect x="150" y="102" width="12" height="42" rx="3" fill="#5e4028"/>
      <circle cx="156" cy="90" r="24" fill="#2f7a4c"/><circle cx="142" cy="98" r="16" fill="#3b945c"/><circle cx="170" cy="98" r="16" fill="#296e43"/>
    </g>
    <g>
      <rect x="478" y="106" width="11" height="38" rx="3" fill="#5e4028"/>
      <circle cx="484" cy="94" r="22" fill="#2f7a4c"/><circle cx="470" cy="100" r="14" fill="#3b945c"/>
    </g>
    ${extraFloor}
    <rect x="${houseX}" y="${houseY}" width="${t.w}" height="${t.h}" rx="3" fill="${t.house}" stroke="#00000022"/>
    ${roof}
    <rect x="${320 - 12}" y="${142 - 30}" width="24" height="30" rx="2" fill="${t.door}"/>
    ${windows}
    <rect x="255" y="142" width="130" height="38" rx="4" fill="#6f665d55"/>
    ${people}
  </svg>`;
}

function renderScene(stageFile, stageLabel) {
  const status = S.study
    ? `Đang học ${S.study.school}`
    : S.jobId
      ? `Đi làm · ${S.job}`
      : S.age < 6
        ? 'Cùng ba mẹ tại nhà'
        : S.age < 18
          ? `Tuổi học trò · ${S.educationLevel}`
          : S.job;
  const key = `${S.familyKey}|${stageFile}|${S.study ? S.study.school : ''}|${S.jobId || ''}|${S.flags.has('married')}|${S.flags.has('parent')}|${S.pets.has('dog')}|${S.pets.has('cat')}`;
  $('sceneCaption').textContent = `${stageLabel} · ${status}`;
  if (S.sceneKey === key) return;
  S.sceneKey = key;

  $('sceneSvg').innerHTML = buildSceneSvg(stageFile);

  const sImg = $('sceneImg');
  sImg.hidden = true;
  sImg.onload = () => { sImg.hidden = false; };
  sImg.onerror = () => { sImg.hidden = true; };
  sImg.src = `./assets/scenes/${S.familyKey}_${stageFile}.png`;

  const aImg = $('avatarImg');
  aImg.hidden = true;
  aImg.onload = () => { aImg.hidden = false; };
  aImg.onerror = () => { aImg.hidden = true; };
  aImg.src = `./assets/avatars/${stageFile}.png`;
  aImg.alt = stageLabel;

  const banner = $('sceneBanner');
  banner.classList.remove('scene-pop');
  void banner.offsetWidth;
  banner.classList.add('scene-pop');
}

// 7. Kết thúc
function checkDeath(forced) {
  if (forced) S.cause = forced;
  else if (S.health <= 0) S.cause = 'Sức khỏe cạn kiệt';
  else if (S.age > 70 && Math.random() < (S.age - 70) * 0.006) S.cause = 'Tuổi già';
  else if (S.age > 3 && Math.random() < 0.001) S.cause = 'Tai nạn bất ngờ';
  else return false;

  closeJobModal();
  closeEduModal();
  const degreeText = S.degrees.length ? S.degrees.map(d => d.label).join(', ') : 'Không có';
  const statusText = S.flags.has('married') ? 'Đã kết hôn' : S.flags.has('divorced') ? 'Đã ly hôn' : 'Độc thân';
  const petList = [];
  if (S.pets.has('dog')) petList.push('Chó');
  if (S.pets.has('cat')) petList.push('Mèo');
  const rows = [
    ['Tên', S.name],
    ['Tuổi thọ', `${S.age} tuổi`],
    ['Nguyên nhân mất', S.cause],
    ['Hôn nhân', statusText],
    ['Thú cưng', petList.length ? petList.join(', ') : 'Không'],
    ['Học vấn', S.educationLevel],
    ['Bằng cấp', degreeText],
    ['Nghề nghiệp', S.job],
    ['Tài sản cuối', money(S.money)],
    ['Xuất thân', `${S.location}, gia đình ${S.family} (${S.trait})`]
  ];
  $('summary').replaceChildren(...rows.flatMap(([k, v]) => ['dt', 'dd'].map((tag, i) => {
    const el = document.createElement(tag);
    el.textContent = i ? v : k;
    return el;
  })));
  show('over');
  return true;
}

// 8. Hiển thị & Khởi động
function updateLogCount() {
  const n = $('log').children.length;
  $('logCount').textContent = n ? `${n} sự kiện` : '';
}

function log(text, cls = '') {
  const li = document.createElement('li');
  if (cls) li.className = cls;
  li.textContent = `${S.age} tuổi: ${text}`;
  $('log').append(li);
  $('log').scrollTop = $('log').scrollHeight;
  updateLogCount();
}

function render() {
  const [, stageFile, stageLabel] = STAGES.findLast(s => S.age >= s[0]);
  S.stage = stageFile;
  $('name').textContent = S.name;
  $('stage').textContent = stageLabel;
  $('age').textContent = `${S.age} tuổi`;
  $('money').textContent = money(S.money);
  const rel = S.flags.has('married')
    ? (S.flags.has('parent') ? ' · Đã kết hôn & có con' : ' · Đã kết hôn')
    : S.flags.has('divorced')
      ? (S.flags.has('parent') ? ' · Đã ly hôn (có con)' : ' · Đã ly hôn')
      : S.age < 18 ? ' · Ở cùng ba mẹ' : '';
  $('origin').textContent = `🏠 ${S.location} · ${S.family} · ${S.trait}${rel}`;

  const studyText = S.study ? ` (đang học ${DEGREE_SHORT[S.study.type]} ${getCareer(S.study.major).name}, còn ${S.study.yearsLeft} năm)` : '';
  $('education').textContent = `🎓 Học vấn: ${S.educationLevel}${studyText}`;

  const career = getCareer(S.jobId);
  const icon = career ? `${career.icon} ` : '💼 ';
  const salaryText = S.salary > 0 ? ` (${S.salary} tr/năm)` : '';
  $('career').textContent = `${icon}${S.job}${salaryText}`;

  const degBox = $('degrees');
  degBox.replaceChildren();
  if (!S.degrees.length) {
    const chip = document.createElement('span');
    chip.className = 'degree-chip none';
    chip.textContent = 'Chưa có bằng cấp';
    degBox.append(chip);
  } else {
    S.degrees.forEach(d => {
      const chip = document.createElement('span');
      chip.className = 'degree-chip';
      chip.textContent = d.label;
      degBox.append(chip);
    });
  }

  const petBox = $('pets');
  petBox.replaceChildren();
  if (S.pets.has('dog')) {
    const p = document.createElement('span');
    p.className = 'pet-chip';
    p.textContent = '🐶 Nuôi chó';
    petBox.append(p);
  }
  if (S.pets.has('cat')) {
    const p = document.createElement('span');
    p.className = 'pet-chip';
    p.textContent = '🐱 Nuôi mèo';
    petBox.append(p);
  }

  for (const k of Object.keys(STATS)) {
    const row = $('stats').querySelector(`[data-stat="${k}"]`);
    if (!row) continue;
    row.querySelector('.bar i').style.width = `${S[k]}%`;
    row.querySelector('.val').textContent = `${S[k]}%`;
  }

  renderScene(stageFile, stageLabel);
}

$('randomBtn').onclick = () => $('nameInput').value = pick(NAMES);
$('startBtn').onclick = newLife;
$('nameInput').addEventListener('keydown', e => {
  if (e.key === 'Enter' && !$('startBtn').disabled) newLife();
});
$('againBtn').onclick = () => show('start');
$('closeJobBtn').onclick = closeJobModal;
$('closeEduBtn').onclick = closeEduModal;
$('jobModal').addEventListener('click', e => { if (e.target === $('jobModal')) closeJobModal(); });
$('eduModal').addEventListener('click', e => { if (e.target === $('eduModal')) closeEduModal(); });
document.addEventListener('keydown', e => {
  if (e.key !== 'Escape') return;
  if (!$('jobModal').hidden) closeJobModal();
  if (!$('eduModal').hidden) closeEduModal();
});
fetch('./data/events.json')
  .then(r => { if (!r.ok) throw new Error(r.status); return r.json(); })
  .then(data => { events = data.events; $('startBtn').disabled = false; })
  .catch(() => $('error').textContent = 'Không tải được data/events.json. Hãy chạy qua GitHub Pages hoặc máy chủ cục bộ, và kiểm tra cú pháp JSON.');
