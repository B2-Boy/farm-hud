// ระบบเกษตรตามใจ: "ติ๊ง!" ตามเหตุการณ์ในเกม ภารกิจรายวัน และเช็คอิน
// ทำงานในเครื่องทั้งหมด ข้อความเหล่านี้ไม่ถูกส่งให้ AI
(function () {
  'use strict';
  var HOST = null;
  try { HOST = window.parent.FarmHud || null; } catch (e) { /* เปิดเดี่ยว */ }

  var LINES = {
    bind: ['ผูกระบบกับโฮสต์สำเร็จ ยินดีด้วย ต่อไปนี้จะไม่เหงาอีกแล้ว ถึงอยากเหงาก็ไม่ได้'],
    newday: [
      'อรุณสวัสดิ์โฮสต์ แปลงผักรออยู่ หญ้าก็รออยู่ หญ้ารอเก่งกว่า',
      'เช้าแล้ว ตื่นเถอะโฮสต์ ที่นี่ไม่มีเจ้านาย แต่มีระบบ',
      'ระบบทำงานทั้งคืน โฮสต์นอนทั้งคืน ต่างคนต่างเก่ง',
      'วันใหม่มาแล้ว แผนชีวิตวันนี้ของโฮสต์คืออะไร ระบบถามเฉย ๆ ไม่ได้คาดหวัง'
    ],
    plant: [
      'ลงเมล็ดแล้ว ต่อไปก็แค่รดน้ำ ใช่ ระบบต้องบอก เพราะมีคนลืมบ่อย',
      'ปลูกตรงช่องอย่างน่าประหลาดใจ ระบบแอบทึ่ง',
      'เมล็ดฝากบอกว่าดินนุ่มดี ขอบคุณครับ'
    ],
    water: [
      'รดน้ำแล้ว พืชดีใจ ระบบดีใจ หลังของโฮสต์ไม่ค่อยดีใจ',
      'น้ำถึงราก ความขยันถึงระบบ',
      'ถ้ารดเยอะกว่านี้ ระบบจะเรียกมันว่าบ่อปลา'
    ],
    harvest: [
      'เก็บเกี่ยวสำเร็จ! ผักสดกว่าหน้าโฮสต์ตอนตื่นเยอะ',
      'จากคนที่เคยเลี้ยงกระบองเพชรตาย ถือว่าก้าวหน้ามาก',
      'ติ๊ง! ชาวนามือใหม่ กลายเป็นชาวนามือไม่ค่อยใหม่แล้ว'
    ],
    sell: [
      'ขายออกแล้ว รวยขึ้นนิดนึง นิดจริง ๆ',
      'เงินเข้าแล้ว อย่าเพิ่งวางแผนซื้อคฤหาสน์นะโฮสต์',
      'ระบบตรวจสอบแล้ว ลูกค้ายังไม่ขอคืนของ ยินดีด้วย'
    ],
    buy: [
      'ซื้ออีกแล้ว เงินออกง่ายกว่าเข้าเสมอ ระบบเข้าใจ',
      'จ่ายเรียบร้อย กระเป๋าเบาลง ใจโฮสต์เบาด้วยไหม'
    ],
    fish: [
      'ปลาติดเบ็ด! มันคงเบื่อน้ำจนอยากย้ายบ้าน',
      'ตกได้แล้ว ระบบขอปรบมือ... ติดที่ระบบไม่มีมือ'
    ],
    fishlost: ['ปลาหลุด ระบบเห็นนะ แต่จะทำเป็นไม่เห็น', 'ปลา 1 โฮสต์ 0', 'ปลาฝากขอบคุณสำหรับเหยื่อฟรี'],
    cook: ['ทำอาหารสำเร็จ ไม่ไหม้ ระบบขอบันทึกเป็นปาฏิหาริย์', 'กลิ่นหอมดี ระบบกินไม่ได้ ไม่เป็นไร จะนั่งมองโฮสต์กินเอง'],
    talk: ['มีเพื่อนคุยแล้ว ระบบภูมิใจมาก', 'คุยกับคนจริง ๆ ได้แล้ว ไม่ต้องคุยกับระบบคนเดียว ระบบไม่ได้น้อยใจนะ'],
    gift: ['ให้ของขวัญแล้ว การลงทุนระยะยาวแบบนี้ระบบชอบ', 'ของขวัญถึงมือแล้ว ส่วนระบบ... ไม่เป็นไร ระบบชินแล้ว'],
    petanimals: ['ลูบหัวครบทุกตัว เหลือหัวระบบ... ระบบไม่มีหัว'],
    minein: ['ลงเหมืองแล้ว ระบบตามไปด้วย เพราะไม่มีทางเลือก'],
    floor: ['ลึกลงอีกชั้น ลงต่อได้นะ ระบบไม่เจ็บด้วย', 'ตรงนี้มืดมาก ระบบแนะนำว่าอย่าสะดุด'],
    dead: ['โฮสต์ล้มแล้ว ระบบจะไม่พูดว่าบอกแล้ว... บอกแล้ว'],
    boss: ['เจอบอส! ระบบเชียร์อยู่ตรงนี้ ตรงที่ปลอดภัย'],
    bosswin: ['ชนะบอสแล้ว! ระบบเตรียมคำปลอบใจไว้ เลยต้องเก็บไว้ใช้คราวหน้า'],
    quest: ['ส่งเควสต์สำเร็จ ชาวบ้านเริ่มเชื่อแล้วว่าโฮสต์ทำฟาร์มเป็น'],
    levelup: ['เลเวลอัป! จากมือใหม่ กลายเป็นมือใหม่ที่เก่งขึ้น', 'ติ๊ง! เลเวลอัป ระบบปลื้มจนเกือบค้าง'],
    broke: ['เงินไม่พอครับโฮสต์ ระบบนับสามรอบแล้ว ไม่พอทั้งสามรอบ', 'กระเป๋าโฮสต์ตอนนี้เบาจนลมพัดปลิวได้'],
    lack: ['ของไม่ครบครับโฮสต์ ระบบเสกให้ไม่ได้ เสกได้แต่คำแซว'],
    tired: ['สภาพโฮสต์ตอนนี้ ผักกาดยังมีแรงกว่า ไปนอนเถอะ', 'นอนเถอะโฮสต์ ฟาร์มไม่หนีไปไหน หญ้าก็ด้วย'],
    engaged: ['หมั้นแล้ว! ระบบขอแสดงความยินดี และขอถามว่าระบบได้รับเชิญไหม'],
    married: ['แต่งงานสำเร็จ จากนี้โฮสต์มีคนช่วยรดน้ำแล้ว ระบบตกงานไปหนึ่งหน้าที่ ทั้งที่ไม่เคยรดเลย'],
    child: ['มีสมาชิกใหม่ในบ้าน ยินดีด้วยจริง ๆ ข้อความนี้ระบบไม่กวน'],
    pet: ['ได้สัตว์เลี้ยงแล้ว ตำแหน่งตัวโปรดของระบบกำลังถูกท้าชิง'],
    animal: ['สมาชิกคอกเพิ่ม เตรียมอาหารด้วย เขาไม่กินคำสัญญา'],
    greenhouse: ['เรือนกระจกพร้อมแล้ว ปลูกได้ทุกฤดู ข้ออ้างเรื่องอากาศใช้ไม่ได้แล้วนะ'],
    house: ['บ้านใหญ่ขึ้น ต้องกวาดเยอะขึ้น ระบบแค่บอกไว้'],
    ferment: ['โรงหมักพร้อม ของดีต้องรอ ระบบก็รอเก่ง (โกหก)'],
    checkin: [
      'เช็คอินติดกัน {s} วัน ขยันจนระบบสงสัยว่าไม่มีอย่างอื่นทำหรือเปล่า',
      'เช็คอินวันที่ {s} ติด ระบบจดไว้แล้ว วันไหนลืมก็จะจดด้วย'
    ],
    missionNew: ['ภารกิจใหม่มาแล้ว ไม่อยากทำก็กดปฏิเสธใน 🤖 ได้ ระบบแค่จะมองแรง', 'มีภารกิจใหม่ ระบบคิดมาทั้งคืน จริง ๆ สุ่มเอา'],
    missionNo: [
      'ปฏิเสธเรียบร้อย ระบบไม่ได้ร้องไห้ ที่เห็นคือน้ำรดผัก',
      'รับทราบ โฮสต์ใช้สิทธิ์ขี้เกียจอย่างสง่างาม',
      'ไม่ทำก็ได้ เหรียญก็ไม่ได้ ยุติธรรมดี',
      'ปฏิเสธระบบเหรอ ได้ ระบบจะจำไว้... จนถึงพรุ่งนี้เช้า'
    ],
    missionNoAll: ['ปฏิเสธครบทุกภารกิจ วันนี้ระบบว่างงาน ขอนั่งมองโฮสต์เฉย ๆ'],
    missionBack: ['เปลี่ยนใจแล้วเหรอ ระบบรู้อยู่แล้วว่าโฮสต์ตัดใจไม่ลง', 'รับคืนแล้ว ระบบทำเป็นไม่เคยน้อยใจ'],
    missionDone: ['ภารกิจสำเร็จ! รางวัลเข้ากระเป๋าแล้ว', 'ติ๊ง! ทำได้จริงด้วย ระบบเผื่อใจไว้แล้วนะเนี่ย'],
    missionFail: ['ภารกิจเมื่อวานไม่สำเร็จ ระบบไม่โกรธ แค่จดไว้', 'เมื่อวานมีภารกิจค้าง ระบบจะไม่ทวง (ทวงอยู่)']
  };
  // เหตุการณ์ที่เกิดถี่: พูดครั้งแรกของวัน หลังจากนั้นพูดบ้างไม่พูดบ้าง
  var CHATTY = { plant: 1, water: 1, harvest: 1, sell: 1, buy: 1, fish: 1, fishlost: 1, cook: 1, talk: 1, gift: 1, floor: 1 };
  var MISSION = {
    plant: 'ปลูกพืช {n} ช่อง', water: 'รดน้ำ {n} ช่อง', harvest: 'เก็บเกี่ยว {n} ต้น', sell: 'ขายของ {n} ชิ้น',
    talk: 'คุยกับชาวบ้าน {n} คน', gift: 'ให้ของขวัญ {n} ครั้ง', fish: 'ตกปลาให้ได้ {n} ตัว',
    floor: 'ลงเหมืองให้ลึก {n} ชั้น', cook: 'ทำอาหาร {n} จาน'
  };

  var prev = null, busy = false, queue = [], showing = false, lastFish = '';
  var rawSave = window.save;

  function pick(a) { return a[Math.floor(Math.random() * a.length)]; }
  function sum(o) { var t = 0; for (var k in o || {}) t += +o[k] || 0; return t; }
  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;'); }

  function snap() {
    var crops = {}, wet = 0;
    (S.fields || []).forEach(function (f) {
      (f || []).forEach(function (p) { if (p && p.c) { crops[p.c] = (crops[p.c] || 0) + 1; if (p.w) wet++; } });
    });
    var fish = 0;
    Object.keys(FI).forEach(function (k) { fish += S.prod[k] || 0; });
    return {
      day: S.day, coins: S.coins, lv: S.lv, fl: S.fl, ml: S.ml, crops: crops, wet: wet,
      prod: Object.assign({}, S.prod), fish: fish, stock: sum(S.seeds) + sum(S.pot) + (S.feed || 0) + (S.an || []).length,
      meal: sum(S.meal), talk: Object.keys(S.td || {}).length, gift: Object.keys(S.gd || {}).length, petted: !!S.pet,
      floor: S.mode === 'mine' && S.m ? S.m.fl : null, phase: S.mode === 'mine' && S.m ? S.m.phase : null,
      bk: Object.keys(S.bk || {}).filter(function (k) { return S.bk[k]; }).length,
      qdone: !!(S.q && S.q.done), sp: S.sp, eng: S.eng && S.eng.k, kids: (S.kids || []).length,
      pets: (S.pets && S.pets.dog ? 1 : 0) + (S.pets && S.pets.cat ? 1 : 0), an: (S.an || []).length,
      gh: !!(S.fields && S.fields[2]), hl: S.hl || 0, fer: S.fer ? S.fer.lv : 0, msg: S.msg
    };
  }

  // เทียบสถานะก่อนและหลังการกระทำหนึ่งครั้ง
  function diff(a, b) {
    var ev = [];
    function add(t, n) { ev.push({ t: t, n: n || 1 }); }
    if (b.day > a.day) add('newday');
    else {
      var planted = 0, harvested = 0, sold = 0;
      Object.keys(C).forEach(function (k) {
        var d = (b.crops[k] || 0) - (a.crops[k] || 0);
        if (d > 0) planted += d;
        if (d < 0 && (b.prod[k] || 0) > (a.prod[k] || 0)) harvested -= d;
      });
      Object.keys(a.prod).forEach(function (k) { var d = (b.prod[k] || 0) - a.prod[k]; if (d < 0) sold -= d; });
      if (planted) add('plant', planted);
      if (harvested) add('harvest', harvested);
      if (!planted && b.wet > a.wet) add('water', b.wet - a.wet);
      if (sold && b.coins > a.coins && b.qdone === a.qdone) add('sell', sold);
      if (b.coins < a.coins && b.stock > a.stock) add('buy');
      if (b.fish > a.fish) add('fish', b.fish - a.fish);
      if (b.meal > a.meal) add('cook');
      if (b.talk > a.talk) add('talk');
      if (b.gift > a.gift) add('gift');
      if (b.petted && !a.petted) add('petanimals');
      if (b.floor !== null && a.floor === null) add('minein');
      if (b.floor !== null && a.floor !== null && b.floor > a.floor) add('floor', b.floor - a.floor);
      if (b.phase === 'dead' && a.phase !== 'dead') add('dead');
      if (b.phase === 'boss' && a.phase !== 'boss') add('boss');
      if (b.bk > a.bk) add('bosswin');
      if (b.qdone && !a.qdone) add('quest');
    }
    if (b.lv > a.lv || b.fl > a.fl || b.ml > a.ml) add('levelup');
    if (b.eng && !a.eng) add('engaged');
    if (b.sp && !a.sp) add('married');
    if (b.kids > a.kids) add('child');
    if (b.pets > a.pets) add('pet');
    if (b.an > a.an) add('animal');
    if (b.gh && !a.gh) add('greenhouse');
    if (b.hl > a.hl) add('house');
    if (b.fer > a.fer) add('ferment');
    if (b.msg !== a.msg) {
      if (/เงินไม่พอ|ลิฟต์ไม่พอ/.test(b.msg)) add('broke');
      else if (/พลังงานไม่พอ|แรงไม่พอ/.test(b.msg)) add('tired');
      else if (/วัสดุไม่พอ|วัตถุดิบไม่พอ|ผลผลิตยังไม่พอ|อาหารสัตว์ไม่พอ/.test(b.msg)) add('lack');
    }
    return ev;
  }

  // ---------- ภารกิจ ----------
  function candidates() {
    var empty = 0, ripe = 0, dry = 0;
    (S.fields || []).forEach(function (f) {
      (f || []).forEach(function (p) {
        if (!p) empty++;
        else if (p.c && C[p.c]) { if (p.g >= C[p.c].d) ripe++; else if (!p.w) dry++; }
      });
    });
    var seeds = sum(S.seeds), items = sum(S.prod), list = [];
    if (seeds && empty) list.push({ t: 'plant', n: Math.min(3, seeds, empty), r: 10 });
    if (dry && S.w !== 2) list.push({ t: 'water', n: Math.min(3, dry), r: 8 });
    if (ripe) list.push({ t: 'harvest', n: Math.min(3, ripe), r: 12 });
    if (items) list.push({ t: 'sell', n: Math.min(2, items), r: 8 });
    if (items) list.push({ t: 'gift', n: 1, r: 12 });
    list.push({ t: 'talk', n: 1, r: 8 }, { t: 'fish', n: 1, r: 10 }, { t: 'floor', n: 3, r: 16 });
    if (RC.some(function (r) {
      return r.u <= (r.k === 'f' ? S.fl : S.lv) && r.i.every(function (x) { return (S.prod[x[0]] || 0) >= x[1]; });
    })) list.push({ t: 'cook', n: 1, r: 10 });
    return list;
  }
  function newMissions(first) {
    var list = candidates(), out = [];
    if (first) out = list.filter(function (m) { return m.t === 'plant' || m.t === 'talk'; });
    while (out.length < 2 && list.length) {
      var m = list.splice(Math.floor(Math.random() * list.length), 1)[0];
      if (!out.some(function (x) { return x.t === m.t; })) out.push(m);
    }
    S.sys.mday = S.day;
    S.sys.missions = out.slice(0, 2).map(function (m) { return { t: m.t, n: m.n, c: 0, r: m.r, done: false }; });
  }
  function missionText(m) { return MISSION[m.t].replace('{n}', m.n); }

  // ---------- ข้อความของระบบ ----------
  function tell(text, reward) {
    S.sys.log.push([S.day, text + (reward ? ' (' + reward + ')' : '')]);
    if (S.sys.log.length > 30) S.sys.log.splice(0, S.sys.log.length - 30);
    var open = document.getElementById('sysx-panel');
    if (open && !open.hidden) return;          // เปิดหน้าระบบอยู่ อ่านจากบันทึกได้เลย
    queue.push({ text: text, reward: reward || '' });
    if (queue.length > 4) queue.splice(0, queue.length - 4);
    if (!showing) next();
  }
  function line(t) {
    if (CHATTY[t]) {
      if (queue.length) return false;
      if (S.sys.seen[t] === S.day && Math.random() > 0.2) return false;
      S.sys.seen[t] = S.day;
    }
    tell(pick(LINES[t]));
    return true;
  }
  function next() {
    var box = document.getElementById('sysx-pop'), item = queue.shift();
    if (!box) return;
    if (!item) { showing = false; box.hidden = true; return; }
    showing = true;
    box.innerHTML = '<b>【ติ๊ง!】</b> ' + esc(item.text) + (item.reward ? '<div>' + esc(item.reward) + '</div>' : '');
    box.hidden = false;
    clearTimeout(next.t);
    next.t = setTimeout(next, 3000);
  }

  function handle(ev) {
    var changed = false;
    ev.forEach(function (e) {
      if (e.t === 'newday') {
        var missed = (S.sys.missions || []).some(function (m) { return !m.done && !m.no; });
        queue.length = 0;          // ข้อความของเมื่อวานไม่ต้องเด้งต่อ (ยังอยู่ในบันทึก)
        showing = false;
        line('newday');
        if (missed) line('missionFail');
        newMissions();
        tell(pick(LINES.missionNew), S.sys.missions.map(missionText).join(' · '));
        changed = true;
        return;
      }
      if (line(e.t)) changed = true;
      (S.sys.missions || []).forEach(function (m) {
        if (m.done || m.no || m.t !== e.t) return;
        m.c = Math.min(m.n, m.c + e.n);
        changed = true;
        if (m.c < m.n) return;
        m.done = true;
        S.coins += m.r;
        var bonus = Math.random() < 0.25;
        if (bonus) S.seeds.veg = (S.seeds.veg || 0) + 1;
        tell(pick(LINES.missionDone), missionText(m) + ' · +' + m.r + ' เหรียญ' + (bonus ? ' · เมล็ดผักกาด +1' : ''));
      });
    });
    return changed;
  }

  // เรียกทุกครั้งที่เกมเซฟ
  function saved() {
    if (busy || !prev || !S.sys) { if (!busy && !S.sys) setup(); return; }
    busy = true;
    try {
      var ev = diff(prev, snap());
      var changed = ev.length ? handle(ev) : false;
      prev = snap();
      if (changed) { rawSave(); draw(); }
    } finally { busy = false; }
  }

  // ---------- เช็คอิน ----------
  function reward() {
    var ci = S.sys.ci, streak = ci.day === S.day - 1 ? ci.streak + 1 : 1;
    return { streak: streak, coins: Math.min(5 + 2 * streak, 19), seed: streak % 7 === 0 };
  }
  function checkin() {
    if (!S.sys || S.sys.ci.day === S.day) return;
    var r = reward();
    S.coins += r.coins;
    if (r.seed) S.seeds.rice = (S.seeds.rice || 0) + 1;
    S.sys.ci = { day: S.day, streak: r.streak };
    tell(pick(LINES.checkin).replace('{s}', r.streak), '+' + r.coins + ' เหรียญ' + (r.seed ? ' · เมล็ดข้าวสาลี +1' : ''));
    prev = snap();
    busy = true;
    try { rawSave(); draw(); } finally { busy = false; }
  }

  // ---------- ปฏิเสธ / รับคืนภารกิจ ----------
  function refuse(i, no) {
    var m = S.sys && S.sys.missions && S.sys.missions[i];
    if (!m || m.done || !!m.no === no) return;
    m.no = no;
    var all = no && S.sys.missions.every(function (x) { return x.no; });
    m.say = pick(LINES[all ? 'missionNoAll' : no ? 'missionNo' : 'missionBack']);
    tell(m.say, missionText(m));
    busy = true;
    try { rawSave(); } finally { busy = false; }
    panel();
  }

  // ---------- หน้าต่างระบบ ----------
  function panel() {
    var el = document.getElementById('sysx-panel');
    if (!el || el.hidden || !S.sys) return;
    var ci = S.sys.ci, done = ci.day === S.day, r = done ? null : reward();
    var h = '<div class="sysx-head"><b>🤖 ระบบเกษตรตามใจ</b><button type="button" data-sys="close" aria-label="ปิด">✕</button></div>';
    h += '<button type="button" class="sysx-check" data-sys="checkin"' + (done ? ' disabled' : '') + '>'
      + (done ? '✅ เช็คอินวันนี้แล้ว · ต่อเนื่อง ' + ci.streak + ' วัน' : '📅 เช็คอินวันนี้ +' + r.coins + ' เหรียญ' + (r.seed ? ' + เมล็ด' : '')) + '</button>';
    h += '<div class="sysx-title">ภารกิจวันนี้ (หมดเวลาตอนนอน)</div>';
    h += (S.sys.missions || []).map(function (m, i) {
      var mark = m.done ? '✔️ ' : m.no ? '✖️ ' : '▫️ ';
      var info = m.done ? 'สำเร็จ' : m.no ? 'ปฏิเสธแล้ว · ไม่ได้รางวัล' : m.c + '/' + m.n + ' · +' + m.r + ' 🪙';
      var btn = m.done ? '' : '<button type="button" data-sys="' + (m.no ? 'back' : 'no') + '" data-i="' + i + '">' + (m.no ? 'รับคืน' : 'ปฏิเสธ') + '</button>';
      return '<div class="sysx-row' + (m.done ? ' ok' : m.no ? ' no' : '') + '"><div><span>' + mark + esc(missionText(m)) + '</span><small>' + info + '</small>'
        + (m.say && !m.done ? '<em>【ระบบ】 ' + esc(m.say) + '</em>' : '') + '</div>' + btn + '</div>';
    }).join('');
    h += '<div class="sysx-title">บันทึกจากระบบ</div><div class="sysx-log">';
    h += S.sys.log.slice().reverse().map(function (x) { return '<div><i>วัน ' + x[0] + '</i> ' + esc(x[1]) + '</div>'; }).join('');
    el.innerHTML = h + '</div>';
  }
  function toggle(on) {
    var el = document.getElementById('sysx-panel');
    if (!el) return;
    el.hidden = on === undefined ? !el.hidden : !on;
    if (!el.hidden) {
      queue.length = 0;
      showing = false;
      clearTimeout(next.t);
      document.getElementById('sysx-pop').hidden = true;
    }
    panel();
  }
  function badge() {
    if (HOST && HOST.badge && S.sys) HOST.badge(S.sys.ci.day !== S.day);
  }

  function build() {
    var css = document.createElement('style');
    css.textContent = '#sysx-pop{position:fixed;top:8px;left:8px;right:8px;z-index:60;background:#10261c;border:1px solid #5fb283;border-radius:12px;padding:9px 12px;font-size:.92em;box-shadow:0 8px 20px #000b}'
      + '#sysx-pop b{color:#8fe3b4}#sysx-pop div{margin-top:3px;color:#f1d58a;font-size:.92em}#sysx-pop[hidden],#sysx-panel[hidden]{display:none}'
      + '#sysx-panel{position:fixed;inset:0;z-index:50;background:#111915;overflow-y:auto;padding:12px}'
      + '.sysx-head{display:flex;align-items:center;gap:8px;margin-bottom:10px}.sysx-head b{flex:1}'
      + '.sysx-head button{width:36px;height:32px;border:1px solid #2c3b32;border-radius:8px;background:#1b2620;color:#e6efe8;font:inherit}'
      + '.sysx-check{width:100%;padding:12px;border:1px solid #5fb283;border-radius:12px;background:#2f6b4a;color:#fff;font:inherit;font-weight:600}'
      + '.sysx-check:disabled{background:#1b2620;border-color:#2c3b32;color:#93a99b}'
      + '.sysx-title{margin:14px 0 6px;color:#93a99b;font-size:.85em}'
      + '.sysx-row{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:9px 10px;margin-bottom:6px;border:1px solid #2c3b32;border-radius:10px;background:#1b2620}'
      + '.sysx-row>div{min-width:0}.sysx-row span,.sysx-row small,.sysx-row em{display:block}'
      + '.sysx-row small{color:#f1d58a;font-size:.85em}.sysx-row em{margin-top:4px;color:#8fe3b4;font-style:normal;font-size:.85em}'
      + '.sysx-row button{flex:none;min-width:76px;padding:8px 10px;border:1px solid #3d5246;border-radius:8px;background:#111915;color:#e6efe8;font:inherit;font-size:.85em}'
      + '.sysx-row.ok{opacity:.65}.sysx-row.no span{text-decoration:line-through;color:#93a99b}.sysx-row.no small{color:#93a99b}'
      + '.sysx-log div{padding:6px 0;border-bottom:1px solid #223028;font-size:.9em}.sysx-log i{color:#93a99b;font-style:normal;margin-right:4px}';
    document.head.appendChild(css);
    var pop = document.createElement('div');
    pop.id = 'sysx-pop';
    pop.hidden = true;
    pop.setAttribute('role', 'status');
    pop.addEventListener('click', next);
    var el = document.createElement('div');
    el.id = 'sysx-panel';
    el.hidden = true;
    el.addEventListener('click', function (e) {
      var b = e.target.closest('[data-sys]');
      if (!b) return;
      if (b.dataset.sys === 'close') toggle(false);
      else if (b.dataset.sys === 'checkin') { checkin(); panel(); badge(); }
      else refuse(+b.dataset.i, b.dataset.sys === 'no');
    });
    document.body.append(el, pop);
  }

  // สถานะใหม่หรือเซฟเก่าที่ยังไม่เคยมีระบบ
  function setup() {
    var first = !S.sys;
    S.sys = S.sys || { log: [], missions: [], ci: { day: 0, streak: 0 }, seen: {}, mday: 0 };
    S.sys.seen = S.sys.seen || {};
    if (first) {
      newMissions(true);
      tell(LINES.bind[0]);
      tell(pick(LINES.missionNew), S.sys.missions.map(missionText).join(' · '));
    } else if (S.sys.mday !== S.day) newMissions();
    prev = snap();
    busy = true;
    try { rawSave(); } finally { busy = false; }
  }

  window.SYS = { toggle: toggle, checkin: checkin, name: missionText };
  build();
  window.save = function () { rawSave.apply(this, arguments); saved(); };
  var draw0 = window.draw;
  window.draw = function () {
    draw0.apply(this, arguments);
    if (typeof FS !== 'undefined' && FS.res !== lastFish) {
      lastFish = FS.res;
      if (/หลุด/.test(FS.res) && S.sys && !busy) { busy = true; try { if (line('fishlost')) rawSave(); } finally { busy = false; } }
    }
    panel();
    badge();
  };
  setup();
  draw();
})();
