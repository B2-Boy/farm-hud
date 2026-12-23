// Farm HUD: แชทเฮดเกมฟาร์มสำหรับการ์ด "เกษตรตามใจพี่ที่ต่างโลก"
// ตัวเกมอยู่ในกรอบแยก (game/farm.html) เซฟเก็บไว้กับไฟล์แชต และส่งให้ AI แค่สถานะล่าสุด
const KEY = 'farm_hud';
const SIZE = 58;
const BASE = new URL('.', import.meta.url).pathname;
const ctx = () => SillyTavern.getContext();
const icon = path => `<svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${path}</svg>`;

const PERSONA = [
    '[ระบบเกษตรตามใจ: กติกาเสียงของระบบ]',
    '{{user}} มี "ระบบ" แบบในซีรีส์จีน มีแต่ {{user}} ที่ได้ยิน ชาวบ้านไม่รู้ว่ามีและไม่ได้ยิน ระบบเรียก {{user}} ว่า "โฮสต์"',
    'นิสัยระบบ: กวน ๆ แซวเก่ง ประชดแบบน่าเอ็นดู ไม่หยาบคาย ไม่ด่า ไม่ดูถูกจนเจ็บ และเข้าข้างโฮสต์เสมอ',
    'เวลาจะให้ระบบพูด ให้แทรกไม่เกินหนึ่งบรรทัดสั้น ๆ ต่อคำตอบ ขึ้นบรรทัดใหม่ว่า 【ระบบ】 ตามด้วยคำพูด เฉพาะตอนมีเรื่องให้แซว ฉากซึ้งหรือจริงจังให้ระบบเงียบ',
    'ระบบห้ามแจกเงิน ของ สกิล รางวัล หรือประกาศผลภารกิจเอง ตัวเกมจัดการเรื่องนั้นแล้ว',
].join('\n');

let head, win, trash, frame = null, frameChat = null, drag = null, warned = false;

function settings() {
    const all = ctx().extensionSettings;
    all[KEY] ??= { side: 'right', y: null, hidden: false };
    return all[KEY];
}
function card() {
    const c = ctx();
    return c.groupId || c.characterId === undefined ? null : c.characters[c.characterId] ?? null;
}
const hasOldWidget = () => (card()?.data?.extensions?.regex_scripts ?? []).some(r => !r.disabled && /farmUI/.test(r.replaceString ?? ''));
function isFarmChat() {
    const c = card();
    return !!c && (!!c.data?.extensions?.[KEY] || c.name.includes('เกษตรตามใจ') || hasOldWidget());
}

// ---------- เซฟ ----------
const mirrorKey = () => `${KEY}_${ctx().chatId}`;
// เซฟหลักอยู่ในไฟล์แชต มีสำเนาในเครื่องกันกรณีปิดแอปก่อนไฟล์แชตถูกเขียน
function stored() {
    const main = ctx().chatMetadata?.[KEY] ?? null;
    let copy = null;
    try { copy = JSON.parse(localStorage.getItem(mirrorKey())); } catch { /* ไม่มีสำเนา */ }
    return copy && (!main || copy.rev > main.rev) ? copy : main;
}

window.FarmHud = {
    load() {
        const data = stored();
        return data ? JSON.stringify(data.s) : null;
    },
    save(json, status) {
        if (ctx().chatId !== frameChat) return;
        const data = { rev: (stored()?.rev ?? 0) + 1, s: JSON.parse(json), status };
        ctx().chatMetadata[KEY] = data;
        try { localStorage.setItem(mirrorKey(), JSON.stringify(data)); } catch { /* พื้นที่เต็ม ใช้ไฟล์แชตอย่างเดียว */ }
        ctx().saveMetadataDebounced();
        badge();
    },
    busy: () => document.body.dataset.generating === 'true',
    posted() {
        const note = win.querySelector('.farm-hud-toast');
        note.hidden = false;
        clearTimeout(note.timer);
        note.timer = setTimeout(() => { note.hidden = true; }, 2600);
    },
};

// ---------- สิ่งที่ส่งให้ AI ----------
function inject(type) {
    let text = '';
    if (type !== 'quiet' && isFarmChat()) {
        const status = stored()?.status;
        text = status ? `${PERSONA}\n[สถานะฟาร์มล่าสุด เกมคำนวณแล้ว ใช้ตามนี้ ห้ามแก้ตัวเลขเอง: ${status}]` : PERSONA;
    }
    // position 1 = แทรกในแชต, depth 1, role 0 = system
    ctx().setExtensionPrompt(KEY, text, 1, 1, false, 0);
}
globalThis.farmHudInterceptor = async (_chat, _size, _abort, type) => inject(type);

// ---------- หน้าต่าง ----------
function loadFrame() {
    if (frame && frameChat === ctx().chatId) return;
    dropFrame();
    frameChat = ctx().chatId;
    frame = document.createElement('iframe');
    frame.title = 'เกมฟาร์ม';
    frame.src = `${BASE}game/farm.html`;
    win.querySelector('.farm-hud-body').append(frame);
}
function dropFrame() {
    frame?.remove();
    frame = null;
    frameChat = null;
}
function badge() {
    if (!head) return;
    const s = stored()?.s;
    const due = !s?.sys || s.sys.ci.day !== s.day;
    head.querySelector('.farm-hud-badge').textContent = due ? '!' : '';
    win.querySelector('.farm-hud-sys').classList.toggle('dot', !!s?.sys && due);
}
function bounds() {
    const top = document.getElementById('top-bar')?.getBoundingClientRect().bottom ?? 0;
    const form = document.getElementById('send_form')?.getBoundingClientRect().top || window.innerHeight;
    return { top: top + 6, bottom: Math.min(form, window.innerHeight) - 6 };
}
// ปิดอยู่: เกาะขอบจอ ลากได้ / เปิดอยู่: แชทเฮดขึ้นมุมบน หน้าต่างอยู่ใต้
function place() {
    if (drag?.moved) return;
    const s = settings(), b = bounds(), open = !win.hidden;
    const lowest = Math.max(b.top, b.bottom - SIZE);
    const y = open ? b.top : Math.min(Math.max(s.y ?? lowest - 40, b.top), lowest);
    head.style.top = `${y}px`;
    head.style.left = `${open || s.side === 'right' ? window.innerWidth - SIZE - 8 : 8}px`;
    if (open) {
        win.style.top = `${b.top + SIZE + 8}px`;
        win.style.height = `${Math.max(200, b.bottom - b.top - SIZE - 8)}px`;
    }
}
function openWin() {
    win.hidden = false;
    place();
    loadFrame();
    if (hasOldWidget() && !warned) {
        warned = true;
        toastr.warning('การ์ดนี้ยังมีกล่องเกมแบบเก่าอยู่ ใช้การ์ดเวอร์ชันแชทเฮดแทน ไม่งั้นเซฟจะแยกกันเป็นสองชุด', 'Farm HUD', { timeOut: 9000 });
    }
}
function closeWin() {
    win.hidden = true;
    place();
}
const toggle = () => (win.hidden ? openWin() : closeWin());
function refresh() {
    const show = isFarmChat() && !settings().hidden;
    if (!show) win.hidden = true;
    head.hidden = !show;
    badge();
    place();
}
function overTrash() {
    const a = head.getBoundingClientRect(), t = trash.getBoundingClientRect();
    return Math.hypot(a.left + a.width / 2 - t.left - t.width / 2, a.top + a.height / 2 - t.top - t.height / 2) < 56;
}

function build() {
    head = document.createElement('button');
    head.id = 'farm-hud-head';
    head.type = 'button';
    head.hidden = true;
    head.title = 'ฟาร์มตามใจพี่';
    head.innerHTML = '<span aria-hidden="true">🌾</span><i class="farm-hud-badge"></i>';
    win = document.createElement('div');
    win.id = 'farm-hud-win';
    win.hidden = true;
    win.innerHTML = '<div class="farm-hud-bar"><span>เกษตรตามใจพี่</span>'
        + '<button type="button" class="farm-hud-btn farm-hud-sys" title="ระบบ" aria-label="เปิดหน้าระบบ">🤖</button>'
        + `<button type="button" class="farm-hud-btn farm-hud-close" title="ปิด" aria-label="ปิดหน้าต่าง">${icon('<path d="M6 6l12 12M18 6L6 18"/>')}</button>`
        + '</div><div class="farm-hud-toast" hidden>ส่งเข้าแชทแล้ว กด ✕ เพื่อไปอ่าน</div><div class="farm-hud-body"></div>';
    trash = document.createElement('div');
    trash.id = 'farm-hud-trash';
    trash.textContent = '✕';
    document.body.append(win, head, trash);
    win.querySelector('.farm-hud-close').addEventListener('click', closeWin);
    win.querySelector('.farm-hud-sys').addEventListener('click', () => frame?.contentWindow?.SYS?.toggle());
    // ไม่ให้ SillyTavern ตีความการแตะในหน้าต่างว่าเป็นการแตะนอกเมนู
    for (const el of [head, win]) el.addEventListener('click', e => e.stopPropagation());

    head.addEventListener('pointerdown', e => {
        drag = { x: e.clientX, y: e.clientY, left: head.offsetLeft, top: head.offsetTop, moved: false };
        head.setPointerCapture(e.pointerId);
    });
    head.addEventListener('pointermove', e => {
        if (!drag) return;
        const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
        if (!drag.moved && Math.abs(dx) + Math.abs(dy) < 8) return;
        drag.moved = true;
        win.hidden = true;
        head.classList.add('drag');
        trash.classList.add('on');
        trash.style.top = `${bounds().bottom - 66}px`;
        head.style.left = `${drag.left + dx}px`;
        head.style.top = `${drag.top + dy}px`;
        trash.classList.toggle('hot', overTrash());
    });
    const drop = e => {
        if (!drag) return;
        const { moved } = drag;
        const s = settings();
        if (moved && overTrash()) {
            s.hidden = true;
            head.hidden = true;
            toastr.info('เปิดแชทเฮดอีกครั้งได้จากเมนูไม้กายสิทธิ์ข้างช่องพิมพ์');
        } else if (moved) {
            s.side = head.offsetLeft + SIZE / 2 < window.innerWidth / 2 ? 'left' : 'right';
            s.y = head.offsetTop;
        }
        drag = null;
        head.classList.remove('drag');
        trash.classList.remove('on', 'hot');
        if (moved) ctx().saveSettingsDebounced();
        else if (e.type === 'pointerup') toggle();
        place();
    };
    head.addEventListener('pointerup', drop);
    head.addEventListener('pointercancel', drop);
    head.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggle(); } });
    window.addEventListener('resize', place);
    window.visualViewport?.addEventListener('resize', place);

    const item = document.createElement('div');
    item.id = 'farm-hud-menu';
    item.className = 'list-group-item flex-container flexGap5 interactable';
    item.tabIndex = 0;
    item.innerHTML = '<div class="extensionsMenuExtensionButton">🌾</div><span>แชทเฮดฟาร์ม เปิด/ซ่อน</span>';
    item.addEventListener('click', () => {
        const s = settings();
        s.hidden = !s.hidden;
        ctx().saveSettingsDebounced();
        refresh();
        if (!isFarmChat()) toastr.info('แชตนี้ไม่ใช่การ์ดเกษตร จึงไม่มีแชทเฮด');
    });
    document.getElementById('extensionsMenu')?.append(item);
}

function init() {
    build();
    const { eventSource, eventTypes } = ctx();
    eventSource.on(eventTypes.CHAT_CHANGED, () => {
        win.hidden = true;
        dropFrame();
        ctx().setExtensionPrompt(KEY, '', 1, 1, false, 0);
        setTimeout(refresh, 50);
    });
    setTimeout(refresh, 50);
}
init();
