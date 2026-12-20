// 原生液态玻璃外壳桥接层：系统 SwiftUI 按钮调用这里，把命令转回网页逻辑
window.qkNative = {
  state() {
    const dialog = document.querySelector('dialog');
    const running = !!s.run;
    const remainingSec = Math.max(0, Math.ceil(((s.run?.left || s.run?.end - Date.now()) || s.min * 60000) / 1000));
    return {
      name: s.name,
      minutes: s.min,
      running,
      paused: !!s.run?.left,
      lock: !!s.lock,
      seat: s.seat,
      seatName: seatName(s.seat),
      remainingSec,
      scene: s.light,
      place: s.place || 'classroom',
      placeName: (typeof PLACES !== 'undefined' && PLACES[s.place]) ? PLACES[s.place].name : '教室',
      tutorName: (typeof PLACES !== 'undefined' && PLACES[s.place]) ? PLACES[s.place].tutor : '',
      date: document.getElementById('date')?.textContent || '',
      dialogOpen: !!dialog?.open,
      dialogClass: dialog?.open ? dialog.className : null
    };
  },
  command(cmd, data = {}) {
    try {
      switch (cmd) {
        case 'start': begin(); break;
        case 'pause': pauseClass(); break;
        case 'resume': resumeClass(); break;
        case 'end': askEnd(); break;
        case 'time': setTime(data.value); break;
        case 'custom': plan(); break;
        case 'seat': seats(); break;
        case 'chooseSeat': choose(data.index); break;
        case 'scene': lighting(data.index); break;
        case 'tool': tool(data.index); break;
        case 'music': tool(0); break;
        case 'environment': tool(5); break;
        case 'tutor': Tutor.open(); break;
        case 'tutorSettings': Tutor.settings(); break;
        case 'records': stats(); break;
        case 'shield': protect(); break;
      }
    } catch (e) { console.error('qkNative command failed', cmd, e); }
  }
};

// 标记 body 为原生模式，CSS 会隐藏网页里的重复控件
if (location.search.match(/native=1/) || window.webkit?.messageHandlers?.qk) {
  document.body.classList.add('native');
}

// 触摸屏幕（点击、拖动、滚动弹窗）时通知原生层重置 5 秒自动收起计时
let lastTouchSent = 0;
function touchNotify() {
  const now = Date.now();
  if (now - lastTouchSent < 120) return;
  lastTouchSent = now;
  try { window.webkit?.messageHandlers?.qk?.postMessage(JSON.stringify({ touch: now })); } catch (e) {}
}

function nativeNotify(extra) {
  try {
    const msg = window.qkNative.state();
    if (extra) Object.assign(msg, extra);
    window.webkit?.messageHandlers?.qk?.postMessage(JSON.stringify(msg));
  } catch (e) {}
}

document.addEventListener('pointerdown', touchNotify, true);
document.addEventListener('pointermove', e => { if (e.buttons || e.pointerType === 'touch') touchNotify(); }, true);
document.addEventListener('touchmove', touchNotify, { capture: true, passive: true });
document.addEventListener('scroll', touchNotify, true);
addEventListener('keydown', touchNotify, true);

// 课程状态、计时和弹窗变化都会推到原生层
const _render = render;
render = function () { _render.apply(this, arguments); nativeNotify(); };
setInterval(nativeNotify, 400);
document.addEventListener('visibilitychange', nativeNotify);
// dialog 没有 open/close 事件，改写 showModal/close 让原生层立即收到状态
const _showModal = HTMLDialogElement.prototype.showModal;
HTMLDialogElement.prototype.showModal = function () { _showModal.apply(this, arguments); nativeNotify(); };
const _closeModal = HTMLDialogElement.prototype.close;
HTMLDialogElement.prototype.close = function () { _closeModal.apply(this, arguments); nativeNotify(); };

