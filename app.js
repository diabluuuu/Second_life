// 1. Cấu hình
const $ = id => document.getElementById(id);
const STATS = { health: ['Sức khỏe', '#ef6a6a'], happiness: ['Hạnh phúc', '#f2b84b'], smarts: ['Trí tuệ', '#5eb3f6'], looks: ['Ngoại hình', '#c58cf2'] };
const STAGES = [[0, 'baby', '👶', 'Trẻ nhỏ'], [6, 'child', '🧒', 'Thiếu nhi'], [13, 'teen', '🧑‍🎓', 'Thiếu niên'], [18, 'adult', '🧑', 'Trưởng thành'], [60, 'elder', '🧓', 'Người già']];
const NAMES = ['Minh Anh', 'Gia Bảo', 'Khánh Linh', 'Đức Huy', 'Thảo Vy', 'Quang Khải', 'Ngọc Diệp', 'Tuấn Kiệt'];
const COUNTRIES = ['Việt Nam', 'Nhật Bản', 'Hoa Kỳ', 'Pháp', 'Brazil'];
const FAMILIES = [['nghèo khó', 0], ['bình dân', 10], ['khá giả', 100], ['giàu có', 1000]];
const EDU_LEVELS = ['Chưa đi học', 'Mẫu giáo', 'Tiểu học', 'THCS', 'THPT', 'Trung cấp nghề', 'Đại học', 'Thạc sĩ'];

let events = [], S;

const rand = (a, b) => Math.floor(Math.random() * (b - a + 1)) + a;
const pick = list => list[rand(0, list.length - 1)];
const clamp = v => Math.max(0, Math.min(100, v));
const money = v => `${v.toLocaleString('vi-VN')} triệu ₫`;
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
    job: 'Chưa có',
    actedThisYear: false,
    health: rand(70, 100),
    happiness: rand(60, 100),
    smarts: rand(30, 90),
    looks: rand(30, 90),
    flags: new Set(),
    used: new Set(),
    queue: [],
    stage: null,
    cause: ''
  };
  initStatsDOM();
  $('log').replaceChildren();
  show('game');
  log(`Bạn chào đời tại ${S.country}, trong một gia đình ${family}.`);
  render();
  showNext();
}

// 3. Vòng lặp năm
function nextYear() {
  S.age++;
  S.actedThisYear = false;
  for (const k of ['happiness', 'smarts', 'looks']) S[k] = clamp(S[k] + rand(-2, 2));
  S.health = clamp(S.health + rand(-2, 2) - (S.age > 45 ? 1 : 0) - (S.age > 70 ? 2 : 0));

  // Tự động cập nhật bậc học cơ bản theo độ tuổi nếu chưa có sự kiện ghi đè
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
  return !(e.once !== false && S.used.has(e.id))
    && (!e.flag || S.flags.has(e.flag))
    && (!e.notFlag || !S.flags.has(e.notFlag));
}

function chooseEvent() {
  const fixed = events.find(e => e.at === S.age && eligible(e));
  if (fixed) return fixed;
  while (S.queue.length) {
    const nextId = S.queue.shift();
    const queued = events.find(e => e.id === nextId);
    if (queued) return queued;
  }
  const pool = events.filter(e => e.at === undefined && !e.queued && eligible(e) && S.age >= e.minAge && S.age <= e.maxAge);
  return pool.length && Math.random() < 0.6 ? pick(pool) : null;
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

function showNext(event) {
  const box = $('actions');
  box.replaceChildren();
  if (!event) {
    box.append(button('+1 Năm (Tiếp theo)', nextYear, 'primary'));
    if (S.age >= 6 && !S.actedThisYear) {
      const sub = document.createElement('div');
      sub.className = 'sub-actions';
      sub.append(button('📚 Tự học', () => doActivity('study')));
      sub.append(button('🏃 Tập thể dục', () => doActivity('exercise')));
      if (S.age >= 18 && S.age < 65) {
        sub.append(button('💼 Làm thêm / Phấn đấu', () => doActivity('work')));
      }
      box.append(sub);
    }
    return;
  }
  S.used.add(event.id);
  log(event.text);
  event.choices.forEach(c => box.append(button(c.label, () => choose(c))));
}

function choose(choice) {
  const odds = choice.odds ?? 0.5;
  const out = choice.fail && Math.random() > odds ? choice.fail : choice;
  for (const [k, v] of Object.entries(out.effects || {})) {
    if (k in STATS) S[k] = clamp(S[k] + v);
    else if (k === 'money') S.money += v;
    else if (k === 'salary') S.salary = v;
    else if (k === 'salaryDelta') S.salary = Math.max(0, S.salary + v);
    else if (k === 'education') S.education = v;
    else if (k === 'job') S.job = v;
  }
  if (out.setFlag) S.flags.add(out.setFlag);
  if (out.next) S.queue.push(out.next);
  log(out.result);
  if (checkDeath(out.death)) return;
  render();
  showNext();
}

// 4. Kết thúc
function checkDeath(forced) {
  if (forced) S.cause = forced;
  else if (S.health <= 0) S.cause = 'Sức khỏe cạn kiệt';
  else if (S.age > 70 && Math.random() < (S.age - 70) * 0.006) S.cause = 'Tuổi già';
  else if (S.age > 3 && Math.random() < 0.002) S.cause = 'Tai nạn bất ngờ';
  else return false;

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

// 5. Hiển thị
function log(text) {
  const li = document.createElement('li');
  li.textContent = `${S.age} tuổi: ${text}`;
  $('log').append(li);
  $('log').scrollTop = $('log').scrollHeight;
}

function render() {
  $('name').textContent = S.name;
  $('age').textContent = `${S.age} tuổi`;
  $('origin').textContent = `${S.country}, gia đình ${S.family}`;
  const salaryText = S.salary > 0 ? ` (${S.salary} tr/năm)` : '';
  $('career').textContent = `${S.education} · ${S.job}${salaryText}`;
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

// 6. Khởi động
$('randomBtn').onclick = () => $('nameInput').value = pick(NAMES);
$('startBtn').onclick = newLife;
$('nameInput').addEventListener('keydown', e => {
  if (e.key === 'Enter' && !$('startBtn').disabled) newLife();
});
$('againBtn').onclick = () => show('start');
fetch('./data/events.json')
  .then(r => { if (!r.ok) throw new Error(r.status); return r.json(); })
  .then(data => { events = data.events; $('startBtn').disabled = false; })
  .catch(() => $('error').textContent = 'Không tải được data/events.json. Hãy chạy qua GitHub Pages hoặc máy chủ cục bộ, và kiểm tra cú pháp JSON.');