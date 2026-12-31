// 1. Cấu hình
const $ = id => document.getElementById(id);
const STATS = { health: ['Sức khỏe', '#ef6a6a'], happiness: ['Hạnh phúc', '#f2b84b'], smarts: ['Trí tuệ', '#5eb3f6'], looks: ['Ngoại hình', '#c58cf2'] };
const STAGES = [[0, 'baby', '👶', 'Trẻ nhỏ'], [6, 'child', '🧒', 'Thiếu nhi'], [13, 'teen', '🧑‍🎓', 'Thiếu niên'], [18, 'adult', '🧑', 'Trưởng thành'], [60, 'elder', '🧓', 'Người già']];
const NAMES = ['Minh Anh', 'Gia Bảo', 'Khánh Linh', 'Đức Huy', 'Thảo Vy', 'Quang Khải', 'Ngọc Diệp', 'Tuấn Kiệt'];
const COUNTRIES = ['Việt Nam', 'Nhật Bản', 'Hoa Kỳ', 'Pháp', 'Brazil'];
const FAMILIES = [['nghèo khó', 0], ['bình dân', 10], ['khá giả', 100], ['giàu có', 1000]];
const EDU_LEVELS = ['Chưa đi học', 'Mẫu giáo', 'Tiểu học', 'THCS', 'THPT', 'Trung cấp nghề', 'Đại học', 'Thạc sĩ'];
const CAREERS = [
  { id: 'it', name: 'Công nghệ thông tin', icon: '💻', salary: 240, req: { smarts: 60 } },
  { id: 'medical', name: 'Y tế', icon: '🩺', salary: 260, req: { smarts: 65, health: 50 } },
  { id: 'education', name: 'Giáo dục', icon: '📚', salary: 150, req: { smarts: 50, happiness: 45 } },
  { id: 'business', name: 'Kinh doanh', icon: '💼', salary: 210, req: { smarts: 45, happiness: 45 } },
  { id: 'finance', name: 'Tài chính', icon: '📈', salary: 250, req: { smarts: 60 } },
  { id: 'creative', name: 'Sáng tạo / Thiết kế', icon: '🎨', salary: 170, req: { happiness: 50, looks: 45 } },
  { id: 'engineering', name: 'Kỹ thuật / Xây dựng', icon: '🏗️', salary: 200, req: { smarts: 55, health: 50 } },
  { id: 'law', name: 'Luật', icon: '⚖️', salary: 230, req: { smarts: 65 } },
  { id: 'media', name: 'Truyền thông / Giải trí', icon: '🎬', salary: 190, req: { looks: 55, happiness: 50 } },
  { id: 'fb', name: 'F&B / Nông nghiệp', icon: '🍜', salary: 140, req: { health: 45 } }
];

let events = [], S;

const rand = (a, b) => Math.floor(Math.random() * (b - a + 1)) + a;
const pick = list => list[rand(0, list.length - 1)];
const clamp = v => Math.max(0, Math.min(100, v));
const money = v => `${v.toLocaleString('vi-VN')} triệu ₫`;
const getCareer = id => CAREERS.find(c => c.id === id);
const show = id => ['start', 'game', 'over'].forEach(s => $(s).hidden = s !== id);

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
  const [family, cash] = pick(FAMILIES);
  S = {
    name: $('nameInput').value.trim() || pick(NAMES),
    age: 0,
    country: pick(COUNTRIES),
    family,
    money: cash,
    salary: 0,
    education: 'Chưa đi học',
    jobId: null,
    job: 'Chưa có',
    jobYears: 0,
    actedThisYear: false,
    switchedThisYear: false,
    health: rand(70, 100),
    happiness: rand(60, 100),
    smarts: rand(30, 90),
    looks: rand(30, 90),
    flags: new Set(),
    used: new Set(),
    turningPointsUsed: new Set(),
    lastSeen: {},
    eventCount: {},
    queue: [],
    stage: null,
    cause: ''
  };
  initStatsDOM();
  closeJobModal();
  $('log').replaceChildren();
  show('game');
  log(`Bạn chào đời tại ${S.country}, trong một gia đình ${family}.`);
  render();
  showNext();
}

// 3. Vòng lặp năm & Chọn sự kiện
function nextYear() {
  S.age++;
  S.actedThisYear = false;
  S.switchedThisYear = false;
  if (S.jobId) S.jobYears++;

  for (const k of ['happiness', 'smarts', 'looks']) S[k] = clamp(S[k] + rand(-2, 2));
  S.health = clamp(S.health + rand(-2, 2) - (S.age > 45 ? 1 : 0) - (S.age > 70 ? 2 : 0));

  if (S.age === 6 && EDU_LEVELS.indexOf(S.education) < 2) S.education = 'Tiểu học';
  if (S.age === 11 && EDU_LEVELS.indexOf(S.education) < 3) S.education = 'THCS';
  if (S.age === 15 && EDU_LEVELS.indexOf(S.education) < 4) S.education = 'THPT';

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
  if (e.job && e.job !== S.jobId) return false;
  if (e.isTurningPoint && S.turningPointsUsed.has(e.job)) return false;
  if (e.flag && !S.flags.has(e.flag)) return false;
  if (e.notFlag && S.flags.has(e.notFlag)) return false;
  if (e.minAge !== undefined && S.age < e.minAge) return false;
  if (e.maxAge !== undefined && S.age > e.maxAge) return false;
  return true;
}

function chooseEvent() {
  const fixed = events.find(e => e.at === S.age && eligible(e));
  if (fixed) return fixed;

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
  const lifePool = events.filter(e => !e.job && e.at === undefined && !e.queued && eligible(e));

  if (!careerPool.length && !lifePool.length) return null;
  if (Math.random() >= 0.72) return null;
  if (careerPool.length && lifePool.length) return pick(Math.random() < 0.48 ? careerPool : lifePool);
  return pick(careerPool.length ? careerPool : lifePool);
}

function doActivity(type) {
  if (S.actedThisYear) return;
  S.actedThisYear = true;
  if (type === 'study') {
    S.smarts = clamp(S.smarts + rand(3, 6));
    S.happiness = clamp(S.happiness - rand(1, 3));
    log('Bạn dành thời gian đọc sách và trau dồi kiến thức.');
  } else if (type === 'exercise') {
    S.health = clamp(S.health + rand(3, 6));
    S.looks = clamp(S.looks + rand(1, 3));
    log('Bạn tập thể dục đều đặn, cơ thể khỏe khoắn hơn.');
  } else if (type === 'work') {
    if (S.salary > 0 && S.smarts >= 60 && Math.random() < 0.45) {
      const raise = rand(15, 40);
      S.salary += raise;
      S.happiness = clamp(S.happiness + 4);
      log(`Nỗ lực trong công việc giúp bạn được tăng lương (+${raise} triệu/năm).`);
    } else {
      const bonus = rand(10, 25);
      S.money += bonus;
      S.health = clamp(S.health - 2);
      log(`Bạn nhận thêm việc ngoài giờ, kiếm được ${bonus} triệu ₫.`);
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
  } else {
    badge.classList.add('badge-life');
    badge.textContent = '✨ Sự kiện đời thường';
  }
  const text = document.createElement('p');
  text.textContent = event.text;
  box.replaceChildren(badge, text);
  box.hidden = false;
}

function showNext(event) {
  const box = $('actions');
  box.replaceChildren();
  renderEventBox(event);
  if (!event) {
    box.append(button('+1 Năm (Tiếp theo)', nextYear, 'primary'));
    if (S.age >= 6) {
      const sub = document.createElement('div');
      sub.className = 'sub-actions';
      if (!S.actedThisYear) {
        sub.append(button('📚 Tự học', () => doActivity('study')));
        sub.append(button('🏃 Tập thể dục', () => doActivity('exercise')));
        if (S.age >= 18 && S.age < 65) sub.append(button('💼 Làm thêm / Phấn đấu', () => doActivity('work')));
      }
      if (S.age >= 18 && S.age < 60) {
        const switchBtn = button('🔄 Chuyển nghề', openJobModal);
        switchBtn.disabled = S.switchedThisYear;
        sub.append(switchBtn);
      }
      if (sub.children.length) box.append(sub);
    }
    return;
  }
  S.used.add(event.id);
  S.lastSeen[event.id] = S.age;
  S.eventCount[event.id] = (S.eventCount[event.id] || 0) + 1;
  if (event.isTurningPoint && event.job) S.turningPointsUsed.add(event.job);
  log(event.text, event.isTurningPoint ? 'log-turning' : event.job ? 'log-career' : '');
  event.choices.forEach(c => box.append(button(c.label, () => choose(c))));
}

function choose(choice) {
  const odds = choice.odds ?? 0.5;
  const out = choice.fail && Math.random() > odds ? choice.fail : choice;
  const fx = out.effects || {};
  for (const [k, v] of Object.entries(fx)) {
    if (k in STATS) S[k] = clamp(S[k] + v);
    else if (k === 'money') S.money += v;
    else if (k === 'salary') S.salary = v;
    else if (k === 'salaryDelta') { if (S.salary > 0) S.salary = Math.max(0, S.salary + v); }
    else if (k === 'education') S.education = v;
    else if (k === 'job') S.job = v;
    else if (k === 'jobId') {
      S.jobId = v;
      S.jobYears = 0;
      if (v) {
        S.flags.add('worker');
        if (!fx.job) {
          const c = getCareer(v);
          if (c) S.job = c.name;
        }
      } else {
        S.flags.delete('worker');
      }
    }
  }
  if (out.setFlag) S.flags.add(out.setFlag);
  if (out.next) S.queue.push(out.next);
  log(out.result);
  if (checkDeath(out.death)) return;
  render();
  showNext();
}

// 4. Hệ thống chuyển nghề
function meetsReq(career) {
  return Object.entries(career.req).every(([k, min]) => S[k] >= min);
}

function formatReq(career) {
  return Object.entries(career.req).map(([k, min]) => `${STATS[k][0]} ≥ ${min}`).join(' · ');
}

function openJobModal() {
  if (S.age < 18 || S.age >= 60 || S.switchedThisYear) return;
  $('jobHint').textContent = 'Đủ chỉ số để nhận mức lương chuẩn. Nếu chưa đạt, bạn vẫn có thể đổi ngành ngang với mức lương giảm 30%.';
  const list = $('jobList');
  list.replaceChildren();

  CAREERS.forEach(career => {
    const isCurrent = S.jobId === career.id;
    const ok = meetsReq(career);
    const item = document.createElement('div');
    item.className = `job-item${isCurrent ? ' is-current' : ''}`;

    const meta = document.createElement('div');
    meta.className = 'job-meta';

    const title = document.createElement('div');
    title.className = 'job-title';
    title.textContent = `${career.icon} ${career.name}`;

    const sub = document.createElement('div');
    sub.className = 'job-sub';
    sub.textContent = `Lương chuẩn: ${career.salary} triệu/năm`;

    const req = document.createElement('div');
    req.className = `job-req${ok ? '' : ' unmet'}`;
    req.textContent = `Yêu cầu: ${formatReq(career)}`;

    meta.append(title, sub, req);

    const btn = button(
      isCurrent ? 'Đang làm' : ok ? 'Ứng tuyển' : 'Đổi ngang',
      () => switchCareer(career, !ok),
      `job-btn${!isCurrent && !ok ? ' lateral' : ''}`
    );
    btn.disabled = isCurrent;

    item.append(meta, btn);
    list.append(item);
  });

  $('jobModal').hidden = false;
}

function closeJobModal() {
  $('jobModal').hidden = true;
}

function switchCareer(career, isLateral) {
  const newSalary = isLateral ? Math.round(career.salary * 0.7) : career.salary;
  S.jobId = career.id;
  S.job = career.name;
  S.salary = newSalary;
  S.jobYears = 0;
  S.switchedThisYear = true;
  S.flags.add('worker');
  if (isLateral) {
    S.happiness = clamp(S.happiness - 3);
    log(`Bạn chuyển ngang sang ngành ${career.name} (${newSalary} tr/năm). Cần thời gian làm quen với môi trường mới.`, 'log-career');
  } else {
    S.happiness = clamp(S.happiness + 4);
    log(`Bạn chính thức gia nhập ngành ${career.name} với mức lương ${newSalary} tr/năm.`, 'log-career');
  }
  closeJobModal();
  render();
  showNext();
}

// 5. Kết thúc
function checkDeath(forced) {
  if (forced) S.cause = forced;
  else if (S.health <= 0) S.cause = 'Sức khỏe cạn kiệt';
  else if (S.age > 70 && Math.random() < (S.age - 70) * 0.006) S.cause = 'Tuổi già';
  else if (S.age > 3 && Math.random() < 0.001) S.cause = 'Tai nạn bất ngờ';
  else return false;

  closeJobModal();
  const rows = [
    ['Tên', S.name],
    ['Tuổi thọ', `${S.age} tuổi`],
    ['Nguyên nhân mất', S.cause],
    ['Học vấn', S.education],
    ['Nghề nghiệp', S.job],
    ['Tài sản cuối', money(S.money)],
    ['Xuất thân', `${S.country}, gia đình ${S.family}`]
  ];
  $('summary').replaceChildren(...rows.flatMap(([k, v]) => ['dt', 'dd'].map((tag, i) => {
    const el = document.createElement(tag);
    el.textContent = i ? v : k;
    return el;
  })));
  show('over');
  return true;
}

// 6. Hiển thị
function log(text, cls = '') {
  const li = document.createElement('li');
  if (cls) li.className = cls;
  li.textContent = `${S.age} tuổi: ${text}`;
  $('log').append(li);
  $('log').scrollTop = $('log').scrollHeight;
}

function render() {
  $('name').textContent = S.name;
  $('age').textContent = `${S.age} tuổi`;
  $('origin').textContent = `${S.country}, gia đình ${S.family}`;
  const career = getCareer(S.jobId);
  const icon = career ? `${career.icon} ` : '';
  const salaryText = S.salary > 0 ? ` (${S.salary} tr/năm)` : '';
  $('career').textContent = `${S.education} · ${icon}${S.job}${salaryText}`;
  $('money').textContent = money(S.money);

  for (const k of Object.keys(STATS)) {
    const row = $('stats').querySelector(`[data-stat="${k}"]`);
    if (!row) continue;
    row.querySelector('.bar i').style.width = `${S[k]}%`;
    row.querySelector('.val').textContent = `${S[k]}%`;
  }

  const [, file, emoji, label] = STAGES.findLast(s => S.age >= s[0]);
  if (S.stage === file) return;
  S.stage = file;
  const img = $('avatarImg'), fallback = $('avatarEmoji');
  fallback.textContent = emoji;
  fallback.hidden = false;
  img.hidden = true;
  img.onload = () => { img.hidden = false; fallback.hidden = true; };
  img.onerror = () => { img.hidden = true; fallback.hidden = false; };
  img.src = `./assets/avatars/${file}.png`;
  img.alt = $('stage').textContent = label;
  $('avatar').classList.remove('grow');
  void $('avatar').offsetWidth;
  $('avatar').classList.add('grow');
}

// 7. Khởi động
$('randomBtn').onclick = () => $('nameInput').value = pick(NAMES);
$('startBtn').onclick = newLife;
$('nameInput').addEventListener('keydown', e => {
  if (e.key === 'Enter' && !$('startBtn').disabled) newLife();
});
$('againBtn').onclick = () => show('start');
$('closeJobBtn').onclick = closeJobModal;
$('jobModal').addEventListener('click', e => {
  if (e.target === $('jobModal')) closeJobModal();
});
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && !$('jobModal').hidden) closeJobModal();
});
fetch('./data/events.json')
  .then(r => { if (!r.ok) throw new Error(r.status); return r.json(); })
  .then(data => { events = data.events; $('startBtn').disabled = false; })
  .catch(() => $('error').textContent = 'Không tải được data/events.json. Hãy chạy qua GitHub Pages hoặc máy chủ cục bộ, và kiểm tra cú pháp JSON.');
