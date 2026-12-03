/* Message extras: client-side add-on, loaded by every page via linkdev.js. No backend changes. */
(function () {
  if (window.__mx) return;
  var MX = (window.__mx = { v: '1.0', mods: [], feats: [] });
  var LS = 'mx.v1';
  var AR = function () { var l = ''; try { l = localStorage.getItem('handle-locale') || ''; } catch (e) {} l = l || document.documentElement.lang || 'ar'; return l.slice(0, 2) !== 'en'; };
  var T = (MX.T = function (a, e) { return AR() ? a : e; });
  var st = {};
  try { st = JSON.parse(localStorage.getItem(LS) || '{}'); } catch (e) { st = {}; }
  MX.get = function (k, d) { return st[k] === undefined ? d : st[k]; };
  MX.set = function (k, v) {
    st[k] = v;
    try { localStorage.setItem(LS, JSON.stringify(st)); } catch (e) { MX.toast(T('المساحة ممتلئة', 'Storage full')); }
  };
  MX.all = function () { return st; };
  MX.reset = function () { st = {}; localStorage.removeItem(LS); };
  MX.$ = function (s, r) { return (r || document).querySelector(s); };
  MX.$$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  MX.h = function (tag, attrs) {
    var el = document.createElement(tag);
    if (attrs) for (var k in attrs) {
      var v = attrs[k];
      if (v == null || v === false) continue;
      if (k === 'class') el.className = v;
      else if (k === 'style') el.style.cssText = v;
      else if (k.slice(0, 2) === 'on') el.addEventListener(k.slice(2), v);
      else if (k === 'html') el.innerHTML = v;
      else el.setAttribute(k, v === true ? '' : v);
    }
    for (var i = 2; i < arguments.length; i++) {
      var c = arguments[i];
      if (c == null || c === false) continue;
      if (Array.isArray(c)) c.forEach(function (x) { if (x != null && x !== false) el.append(x.nodeType ? x : document.createTextNode(x)); });
      else el.append(c.nodeType ? c : document.createTextNode(c));
    }
    return el;
  };
  var h = MX.h;
  MX.css = function (txt) { var s = h('style', { 'data-mx': '1' }); s.textContent = txt; document.head.appendChild(s); return s; };
  MX.feature = function (id, ar, en) { MX.feats.push({ id: id, ar: ar, en: en }); };
  MX.module = function (name, fn) {
    MX.mods.push(name);
    var run = function () { try { fn(MX); } catch (e) { console.warn('[mx] module ' + name + ' failed', e); } };
    if (document.body) run(); else document.addEventListener('DOMContentLoaded', run);
  };
  MX.toast = function (msg, ms) {
    var t = h('div', { class: 'mx-toast', role: 'status' }, msg);
    document.body.appendChild(t);
    requestAnimationFrame(function () { t.classList.add('on'); });
    setTimeout(function () { t.classList.remove('on'); setTimeout(function () { t.remove(); }, 300); }, ms || 2200);
  };
  /* write text into the React-controlled composer */
  MX.composer = function () { return MX.$('.chat-composer textarea'); };
  MX.setText = function (val, caret) {
    var ta = MX.composer(); if (!ta) { MX.toast(T('افتح محادثة الأول', 'Open a chat first')); return false; }
    var setter = Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, 'value').set;
    setter.call(ta, val);
    if (caret != null) { try { ta.setSelectionRange(caret, caret); } catch (e) {} }
    MX._guard = true; ta.dispatchEvent(new Event('input', { bubbles: true })); MX._guard = false;
    return true;
  };
  MX.insert = function (txt) {
    var ta = MX.composer(); if (!ta) { MX.toast(T('افتح محادثة الأول', 'Open a chat first')); return false; }
    var s = ta.selectionStart == null ? ta.value.length : ta.selectionStart, e = ta.selectionEnd == null ? s : ta.selectionEnd;
    var v = ta.value.slice(0, s) + txt + ta.value.slice(e);
    MX.setText(v, s + txt.length); ta.focus(); return true;
  };
  /* hand a generated file to one of the app's own file inputs (its own upload code does the rest) */
  MX.sendFile = function (file, kind) {
    var label = { sticker: 'ملصق', media: 'صورة أو فيديو', doc: 'مستند' }[kind || 'media'];
    var inp = MX.$$('.chat-composer input[type=file]').filter(function (i) { return (i.getAttribute('aria-label') || '').indexOf(label) > -1; })[0];
    if (!inp) { MX.toast(T('افتح محادثة الأول', 'Open a chat first')); return false; }
    var dt = new DataTransfer(); dt.items.add(file); inp.files = dt.files;
    inp.dispatchEvent(new Event('change', { bubbles: true })); return true;
  };
  MX.download = function (blobOrUrl, name) {
    var url = typeof blobOrUrl === 'string' ? blobOrUrl : URL.createObjectURL(blobOrUrl);
    var a = h('a', { href: url, download: name }); document.body.appendChild(a); a.click(); a.remove();
    if (typeof blobOrUrl !== 'string') setTimeout(function () { URL.revokeObjectURL(url); }, 4000);
  };
  MX.canvasBlob = function (cv, type, q) { return new Promise(function (r) { cv.toBlob(r, type || 'image/png', q); }); };
  MX.modal = function (title, body, opts) {
    opts = opts || {};
    var close = function () { ov.remove(); document.removeEventListener('keydown', esc, true); if (opts.onclose) opts.onclose(); };
    var esc = function (e) { if (e.key === 'Escape') { e.stopPropagation(); close(); } };
    var card = h('div', { class: 'mx-card', role: 'dialog', 'aria-label': title, style: opts.wide ? 'max-width:720px' : '' },
      h('div', { class: 'mx-card-h' }, h('b', null, title), h('button', { class: 'mx-x', 'aria-label': T('إغلاق', 'Close'), onclick: close }, '✕')),
      h('div', { class: 'mx-card-b' }, body));
    var ov = h('div', { class: 'mx-ov', onmousedown: function (e) { if (e.target === ov) close(); } }, card);
    document.body.appendChild(ov); document.addEventListener('keydown', esc, true);
    return { close: close, card: card, ov: ov };
  };
  MX.btn = function (label, fn, cls) { return h('button', { type: 'button', class: 'mx-b ' + (cls || ''), onclick: fn }, label); };
  MX.vars = function (t) {
    var d = new Date(), L = AR() ? 'ar-EG' : 'en-GB';
    return String(t).replace(/\{(date|time|day|chat|hijri)\}/g, function (m, k) {
      try {
        if (k === 'date') return new Intl.DateTimeFormat(L, { day: 'numeric', month: 'long', year: 'numeric' }).format(d);
        if (k === 'time') return new Intl.DateTimeFormat(L, { hour: '2-digit', minute: '2-digit' }).format(d);
        if (k === 'day') return new Intl.DateTimeFormat(L, { weekday: 'long' }).format(d);
        if (k === 'hijri') return new Intl.DateTimeFormat('ar-SA-u-ca-islamic-umalqura-nu-latn', { day: 'numeric', month: 'long', year: 'numeric' }).format(d);
        if (k === 'chat') return MX.chatName();
      } catch (e) {}
      return m;
    });
  };
  MX.chatName = function () { var n = MX.$('main header .truncate.font-semibold'); return n ? n.textContent.trim() : ''; };

  MX.css([
    ':root{--mx-r:14px}',
    '.mx-toast{position:fixed;left:50%;bottom:90px;transform:translate(-50%,20px);opacity:0;background:var(--popover,#222);color:var(--popover-foreground,#eee);border:1px solid var(--border,#444);padding:10px 16px;border-radius:999px;font-size:13px;z-index:2147483600;transition:.25s;pointer-events:none;box-shadow:0 6px 24px #0006}',
    '.mx-toast.on{opacity:1;transform:translate(-50%,0)}',
    '.mx-ov{position:fixed;inset:0;background:#000a;z-index:2147483500;display:flex;align-items:center;justify-content:center;padding:12px;backdrop-filter:blur(3px)}',
    '.mx-card{background:var(--popover,#1c1b19);color:var(--popover-foreground,#eee);border:1px solid var(--border,#444);border-radius:20px;width:100%;max-width:520px;max-height:92dvh;display:flex;flex-direction:column;box-shadow:0 20px 60px #000a;font-family:inherit}',
    '.mx-card-h{display:flex;align-items:center;justify-content:space-between;padding:14px 16px;border-bottom:1px solid var(--border,#444);font-size:15px}',
    '.mx-card-b{padding:14px 16px;overflow:auto;display:flex;flex-direction:column;gap:12px;font-size:13px}',
    '.mx-x{background:none;border:0;color:inherit;font-size:16px;cursor:pointer;opacity:.7;padding:4px 8px}',
    '.mx-b{background:var(--secondary,#333);color:var(--secondary-foreground,#eee);border:1px solid var(--border,#444);border-radius:999px;padding:7px 14px;font-size:13px;cursor:pointer;font-family:inherit}',
    '.mx-b:hover{filter:brightness(1.2)}.mx-b.pri{background:var(--primary,#d4a84b);color:var(--primary-foreground,#111);border-color:transparent;font-weight:600}',
    '.mx-b.sm{padding:4px 10px;font-size:12px}.mx-b.on{outline:2px solid var(--primary,#d4a84b)}',
    '.mx-row{display:flex;flex-wrap:wrap;gap:8px;align-items:center}',
    '.mx-in{background:var(--muted,#2a2926);color:inherit;border:1px solid var(--input,#555);border-radius:12px;padding:8px 12px;font-size:14px;font-family:inherit;outline:none;min-width:0}',
    '.mx-in:focus{border-color:var(--primary,#d4a84b)}',
    '.mx-lbl{font-size:12px;opacity:.7}',
    '.mx-grid{display:grid;gap:6px}',
    '.mx-sec{font-size:12px;opacity:.65;margin-top:6px}',
    '@media (max-width:640px){.mx-ov{align-items:flex-end;padding:0}.mx-card{max-width:none;border-radius:20px 20px 0 0;max-height:88dvh;padding-bottom:env(safe-area-inset-bottom)}.mx-card-b{padding:12px 14px}}',
    '@media (pointer:coarse){.mx-b{min-height:40px}.mx-b.sm{min-height:34px}.mx-x{min-width:40px;min-height:40px}.mx-in{min-height:42px;font-size:16px}}',
    '.mx-card-b>*{flex-shrink:0}',
    '.mx-et{padding:3px;scrollbar-width:none}.mx-et::-webkit-scrollbar{display:none}.mx-et .mx-b{flex:none;white-space:nowrap}',
    '.mx-b{white-space:nowrap}','.mx-card .mx-del{width:28px;height:28px;font-size:13px;display:flex;align-items:center;justify-content:center;padding:0}','@media (pointer:coarse){.mx-card .mx-del{width:34px;height:34px}}','.mx-card input[type=color]{height:34px;min-width:44px}','.mx-et.mx-wrap{flex-wrap:wrap;overflow:visible}'
  ].join('\n'));

  /* ---- feature registry shown in "what's new" ---- */
  MX.feature('core', 'منصة الإضافات: تخزين محلي + نوافذ + إشعارات صغيرة', 'Extras platform: local storage, dialogs, toasts');
})();
window.__mx && window.__mx.module('emoji', function (MX) {
  var h = MX.h, T = MX.T;
  var CATS = [
    ['😀', T('وجوه', 'Faces'), '😀😃😄😁😆😅🤣😂🙂🙃😉😊😇🥰😍🤩😘😗☺️😚😙🥲😋😛😜🤪😝🤑🤗🤭🫢🫣🤫🤔🫡🤐🤨😐😑😶🫥😏😒🙄😬🤥😌😔😪🤤😴😷🤒🤕🤢🤮🤧🥵🥶🥴😵🤯🤠🥳🥸😎🤓🧐😕🫤😟🙁☹️😮😯😲😳🥺🥹😦😧😨😰😥😢😭😱😖😣😞😓😩😫🥱😤😡😠🤬😈👿💀☠️💩🤡👹👺👻👽👾🤖😺😸😹😻😼😽🙀😿😾🙈🙉🙊'],
    ['👋', T('أيادي', 'Hands'), '👋🤚🖐️✋🖖🫱🫲🫳🫴👌🤌🤏✌️🤞🫰🤟🤘🤙👈👉👆🖕👇☝️🫵👍👎✊👊🤛🤜👏🙌🫶👐🤲🤝🙏✍️💅🤳💪🦾🦵🦶👂🦻👃🧠🫀🫁🦷🦴👀👁️👅👄🫦👶🧒👦👧🧑👱👨🧔👩🧓👴👵🙍🙎🙅🙆💁🙋🧏🙇🤦🤷👮🕵️💂🥷👷🫅🤴👸👳👲🧕🤵👰🤰🫃🫄🍼👼🎅🤶🦸🦹🧙🧚🧛🧜🧝🧞🧟💆💇🚶🏃💃🕺👯🧖🧗🤺🏇⛷️🏂🏌️🏄🚣🏊⛹️🏋️🚴🚵🤸🤼🤽🤾🤹🧘🛀🛌'],
    ['❤️', T('قلوب ورموز', 'Hearts'), '❤️🧡💛💚💙💜🖤🤍🤎💔❤️‍🔥❤️‍🩹❣️💕💞💓💗💖💘💝💟☮️✝️☪️🕉️☸️✡️🔯🕎☯️☦️🛐⛎♈♉♊♋♌♍♎♏♐♑♒♓🆔⚛️🉑☢️☣️📴📳🈶🈚🈸🈺🈷️✴️🆚💮🉐㊙️㊗️🈴🈵🈹🈲🅰️🅱️🆎🆑🅾️🆘❌⭕🛑⛔📛🚫💯💢♨️🚷🚯🚳🚱🔞📵🚭❗❕❓❔‼️⁉️🔅🔆〽️⚠️🚸🔱⚜️🔰♻️✅🈯💹❇️✳️❎🌐💠Ⓜ️🌀💤🏧🚾♿🅿️🛗🈳🈂️🛂🛃🛄🛅🚹🚺🚼⚧🚻🚮🎦📶🈁🔣ℹ️🔤🔡🔠🆖🆗🆙🆒🆕🆓0️⃣1️⃣2️⃣3️⃣4️⃣5️⃣6️⃣7️⃣8️⃣9️⃣🔟🔢#️⃣*️⃣⏏️▶️⏸️⏯️⏹️⏺️⏭️⏮️⏩⏪⏫⏬◀️🔼🔽➡️⬅️⬆️⬇️↗️↘️↙️↖️↕️↔️↪️↩️⤴️⤵️🔀🔁🔂🔄🔃🎵🎶➕➖➗✖️♾️💲💱™️©️®️〰️➰➿🔚🔙🔛🔝🔜✔️☑️🔘🔴🟠🟡🟢🔵🟣⚫⚪🟤🔺🔻🔸🔹🔶🔷🔳🔲▪️▫️◾◽◼️◻️🟥🟧🟨🟩🟦🟪⬛⬜🟫🔈🔇🔉🔊🔔🔕📣📢💬💭🗯️♠️♣️♥️♦️🃏🎴🀄🕐🕑🕒🕓🕔🕕🕖🕗🕘🕙🕚🕛'],
    ['🐶', T('حيوانات', 'Animals'), '🐶🐱🐭🐹🐰🦊🐻🐼🐻‍❄️🐨🐯🦁🐮🐷🐽🐸🐵🐒🦍🦧🐔🐧🐦🐤🐣🐥🦆🦅🦉🦇🐺🐗🐴🦄🐝🪱🐛🦋🐌🐞🐜🪰🪲🪳🦟🦗🕷️🕸️🦂🐢🐍🦎🦖🦕🐙🦑🦐🦞🦀🐡🐠🐟🐬🐳🐋🦈🦭🐊🐅🐆🦓🦍🦣🐘🦛🦏🐪🐫🦒🦘🦬🐃🐂🐄🐎🐖🐏🐑🦙🐐🦌🐕🐩🦮🐈🐈‍⬛🪶🐓🦃🦤🦚🦜🦢🦩🕊️🐇🦝🦨🦡🦫🦦🦥🐁🐀🐿️🦔🐾🐉🐲🌵🎄🌲🌳🌴🪵🌱🌿☘️🍀🎍🪴🎋🍃🍂🍁🍄🐚🪨🌾💐🌷🌹🥀🪷🌺🌸🌼🌻🌞🌝🌛🌜🌚🌕🌖🌗🌘🌑🌒🌓🌔🌙🌎🌍🌏🪐💫⭐🌟✨⚡☄️💥🔥🌪️🌈☀️🌤️⛅🌥️☁️🌦️🌧️⛈️🌩️🌨️❄️☃️⛄🌬️💨💧💦🫧☔☂️🌊🌫️'],
    ['🍕', T('أكل', 'Food'), '🍏🍎🍐🍊🍋🍌🍉🍇🍓🫐🍈🍒🍑🥭🍍🥥🥝🍅🍆🥑🥦🥬🥒🌶️🫑🌽🥕🫒🧄🧅🥔🍠🥐🥯🍞🥖🥨🧀🥚🍳🧈🥞🧇🥓🥩🍗🍖🦴🌭🍔🍟🍕🫓🥪🥙🧆🌮🌯🫔🥗🥘🫕🥫🍝🍜🍲🍛🍣🍱🥟🦪🍤🍙🍚🍘🍥🥠🥮🍢🍡🍧🍨🍦🥧🧁🍰🎂🍮🍭🍬🍫🍿🍩🍪🌰🥜🍯🥛🍼🫖☕🍵🧃🥤🧋🍶🍺🍻🥂🍷🥃🍸🍹🧉🍾🧊🥄🍴🍽️🥣🥡🥢🧂'],
    ['⚽', T('نشاط', 'Activity'), '⚽🏀🏈⚾🥎🎾🏐🏉🥏🎱🪀🏓🏸🏒🏑🥍🏏🪃🥅⛳🪁🏹🎣🤿🥊🥋🎽🛹🛼🛷⛸️🥌🎿⛷️🏂🪂🏋️🤼🤸⛹️🤺🤾🏌️🏇🧘🏄🏊🤽🚣🧗🚵🚴🏆🥇🥈🥉🏅🎖️🏵️🎗️🎫🎟️🎪🤹🎭🩰🎨🎬🎤🎧🎼🎹🥁🪘🎷🎺🪗🎸🪕🎻🎲♟️🎯🎳🎮🎰🧩'],
    ['🚗', T('سفر', 'Travel'), '🚗🚕🚙🚌🚎🏎️🚓🚑🚒🚐🛻🚚🚛🚜🦯🦽🦼🛴🚲🛵🏍️🛺🚨🚔🚍🚘🚖🚡🚠🚟🚃🚋🚞🚝🚄🚅🚈🚂🚆🚇🚊🚉✈️🛫🛬🛩️💺🛰️🚀🛸🚁🛶⛵🚤🛥️🛳️⛴️🚢⚓🪝⛽🚧🚦🚥🚏🗺️🗿🗽🗼🏰🏯🏟️🎡🎢🎠⛲⛱️🏖️🏝️🏜️🌋⛰️🏔️🗻🏕️⛺🛖🏠🏡🏘️🏚️🏗️🏭🏢🏬🏣🏤🏥🏦🏨🏪🏫🏩💒🏛️⛪🕌🛕🕍⛩️🕋'],
    ['💡', T('أشياء', 'Objects'), '⌚📱📲💻⌨️🖥️🖨️🖱️🖲️🕹️🗜️💽💾💿📀📼📷📸📹🎥📽️🎞️📞☎️📟📠📺📻🎙️🎚️🎛️🧭⏱️⏲️⏰🕰️⌛⏳📡🔋🪫🔌💡🔦🕯️🪔🧯🛢️💸💵💴💶💷🪙💰💳💎⚖️🪜🧰🪛🔧🔨⚒️🛠️⛏️🪚🔩⚙️🪤🧱⛓️🧲🔫💣🧨🪓🔪🗡️⚔️🛡️🚬⚰️🪦⚱️🏺🔮📿🧿💈⚗️🔭🔬🕳️🩹🩺💊💉🩸🧬🦠🧫🧪🌡️🧹🪠🧺🧻🚽🚰🚿🛁🛀🧼🪥🪒🧽🪣🧴🛎️🔑🗝️🚪🪑🛋️🛏️🛌🧸🪆🖼️🪞🪟🛍️🛒🎁🎈🎏🎀🪄🪅🎊🎉🎎🏮🎐🧧✉️📩📨📧💌📥📤📦🏷️🪧📪📫📬📭📮📯📜📃📄📑🧾📊📈📉🗒️🗓️📆📅🗑️📇🗃️🗳️🗄️📋📁📂🗂️🗞️📰📓📔📒📕📗📘📙📚📖🔖🧷🔗📎🖇️📐📏🧮📌📍✂️🖊️🖋️✒️🖌️🖍️📝✏️🔍🔎🔏🔐🔒🔓'],
    ['🏳️', T('أعلام', 'Flags'), '🏁🚩🎌🏴🏳️🏳️‍🌈🏳️‍⚧️🏴‍☠️🇪🇬🇸🇦🇦🇪🇰🇼🇶🇦🇧🇭🇴🇲🇯🇴🇱🇧🇸🇾🇮🇶🇵🇸🇾🇪🇱🇾🇹🇳🇩🇿🇲🇦🇸🇩🇹🇷🇮🇷🇵🇰🇮🇳🇨🇳🇯🇵🇰🇷🇺🇸🇬🇧🇫🇷🇩🇪🇮🇹🇪🇸🇵🇹🇳🇱🇧🇷🇦🇷🇲🇽🇨🇦🇦🇺🇷🇺🇺🇦🇿🇦🇳🇬🇰🇪🇪🇹']
  ];
  var KW = { '😂': 'ضحك laugh lol funny', '😍': 'حب love heart eyes', '😭': 'بكاء cry sad', '😎': 'cool كول', '🔥': 'نار fire hot', '❤️': 'قلب heart love', '👍': 'تمام ok like good', '👎': 'dislike سيء', '🙏': 'شكرا please thanks dua', '😊': 'سعيد smile happy', '😢': 'حزين sad', '😡': 'غضب angry', '🥰': 'حب love', '😘': 'بوسة kiss', '🤔': 'تفكير think hmm', '😴': 'نوم sleep', '🎉': 'احتفال party', '💯': 'مية 100', '👏': 'تصفيق clap', '🤝': 'اتفاق deal handshake', '🌹': 'وردة rose flower', '🕌': 'جامع مسجد mosque', '☪️': 'اسلام islam', '🌙': 'قمر moon', '⭐': 'نجمة star', '💔': 'كسر قلب broken', '😅': 'عرق sweat nervous', '🤣': 'ضحك rofl', '😁': 'ابتسامة grin', '🙄': 'ملل eyeroll', '😱': 'خوف scream', '🤯': 'مصدوم mindblown', '🥳': 'احتفال party', '😇': 'ملاك angel', '😈': 'شيطان devil', '👀': 'عيون eyes', '💀': 'جمجمة dead skull', '🤡': 'مهرج clown', '💩': 'خرا poop', '👻': 'شبح ghost', '🍕': 'بيتزا pizza', '☕': 'قهوة coffee', '🍔': 'برجر burger', '⚽': 'كورة football', '🏆': 'كأس trophy', '🚀': 'صاروخ rocket', '💻': 'لابتوب laptop', '📱': 'موبايل phone', '🎮': 'العاب game', '📚': 'كتب books study', '🇪🇬': 'مصر egypt', '🇸🇦': 'السعودية saudi' };
  var CODES = { smile: '😄', grin: '😁', joy: '😂', lol: '😂', rofl: '🤣', heart: '❤️', love: '😍', fire: '🔥', thumbsup: '👍', '+1': '👍', '-1': '👎', ok: '👌', clap: '👏', pray: '🙏', cry: '😭', sad: '😢', angry: '😡', cool: '😎', wink: '😉', kiss: '😘', think: '🤔', sleep: '😴', party: '🥳', tada: '🎉', hundred: '💯', skull: '💀', ghost: '👻', eyes: '👀', rocket: '🚀', star: '⭐', sun: '☀️', moon: '🌙', rose: '🌹', gift: '🎁', cake: '🎂', pizza: '🍕', coffee: '☕', soccer: '⚽', trophy: '🏆', egypt: '🇪🇬', mosque: '🕌', muscle: '💪', wave: '👋', shrug: '🤷', facepalm: '🤦', sweat: '😅', scream: '😱', mindblown: '🤯', angel: '😇', devil: '😈', clown: '🤡', poop: '💩', broken: '💔', check: '✅', x: '❌', warning: '⚠️', question: '❓', bulb: '💡', money: '💰', phone: '📱', laptop: '💻', book: '📚', music: '🎵', game: '🎮', camera: '📷', mail: '✉️', lock: '🔒', key: '🔑', bell: '🔔', time: '⏰', zzz: '💤', boom: '💥', sparkles: '✨', rainbow: '🌈', cloud: '☁️', snow: '❄️', coolface: '😎', nerd: '🤓', hug: '🤗', pleading: '🥺', salute: '🫡', melt: '🫠', sob: '😭', yum: '😋', rolling: '🙄', zany: '🤪', monocle: '🧐', drool: '🤤', vomit: '🤮', sneeze: '🤧', hot: '🥵', cold: '🥶', pensive: '😔', relieved: '😌', smirk: '😏', neutral: '😐', unamused: '😒' };
  var EMO = { ':)': '🙂', ':-)': '🙂', ':D': '😃', ':-D': '😃', 'xD': '😆', 'XD': '😆', ':(': '🙁', ':-(': '🙁', ":'(": '😢', ';)': '😉', ';-)': '😉', ':P': '😛', ':p': '😛', ':O': '😮', ':o': '😮', ':*': '😘', '<3': '❤️', '</3': '💔', ':/': '😕', ':|': '😐', 'B)': '😎', '^_^': '😊', '-_-': '😑', 'T_T': '😭', ':3': '😺' };
  var TONES = ['', '🏻', '🏼', '🏽', '🏾', '🏿'];
  var TONEABLE = /^[👋🤚🖐✋🖖🫱🫲🫳🫴👌🤌🤏✌🤞🫰🤟🤘🤙👈👉👆👇☝🫵👍👎✊👊🤛🤜👏🙌🫶👐🤲🙏✍💅🤳💪👂👃👶🧒👦👧🧑👱👨👩🧓👴👵]/u;
  var tone = function () { return MX.get('tone', 0); };
  var applyTone = function (e) { var t = tone(); if (!t || !TONEABLE.test(e)) return e; var cp = Array.from(e); return cp[0] + TONES[t] + cp.slice(1).join(''); };
  MX.emojiCats = CATS; MX.emojiKW = KW;
  MX.recents = function () { return MX.get('emoji.recent', []); };
  MX.pushRecent = function (e) { var r = MX.recents().filter(function (x) { return x !== e; }); r.unshift(e); MX.set('emoji.recent', r.slice(0, 32)); };

  /* ------- emoji picker panel ------- */
  var pick; // active picker
  MX.openPicker = function (onPick, opts) {
    opts = opts || {};
    var cat = 'recent', q = '';
    var grid = h('div', { class: 'mx-eg' }), tabs = h('div', { class: 'mx-et' });
    var search = h('input', { class: 'mx-in', placeholder: T('ابحث عن إيموجي (مثلاً: قلب، fire)', 'Search emoji (e.g. heart, fire)'), style: 'width:100%' });
    var toneRow = h('div', { class: 'mx-row' }, h('span', { class: 'mx-lbl' }, T('لون البشرة', 'Skin tone')),
      TONES.map(function (t, i) { return h('button', { type: 'button', class: 'mx-b sm' + (tone() === i ? ' on' : ''), onclick: function () { MX.set('tone', i); toneRow.querySelectorAll('button').forEach(function (b, j) { b.classList.toggle('on', j === i); }); render(); } }, applyTone('👍') === '👍' && i ? '👍' + t : '👍' + t); }));
    function items() {
      if (q) {
        var ql = q.toLowerCase(), out = [];
        CATS.forEach(function (c) { Array.from(c[2].match(/\p{Extended_Pictographic}(?:\uFE0F|\u200D\p{Extended_Pictographic}|\p{Emoji_Modifier})*|\p{Regional_Indicator}{2}|[#*0-9]\uFE0F?\u20E3/gu) || []).forEach(function (e) { if ((KW[e] || KW[e + '\uFE0F'] || '').toLowerCase().indexOf(ql) > -1 && out.indexOf(e) < 0) out.push(e); }); });
        for (var k in CODES) if (k.indexOf(ql) > -1 && out.indexOf(CODES[k]) < 0) out.push(CODES[k]);
        return out;
      }
      if (cat === 'recent') return MX.recents();
      var c = CATS.filter(function (x) { return x[1] === cat; })[0];
      return c ? Array.from(c[2].match(/\p{Extended_Pictographic}(?:\uFE0F|\u200D\p{Extended_Pictographic}|\p{Emoji_Modifier})*|\p{Regional_Indicator}{2}|[#*0-9]\uFE0F?\u20E3/gu) || []) : [];
    }
    function render() {
      grid.replaceChildren();
      var it = items();
      if (!it.length) grid.append(h('div', { class: 'mx-lbl', style: 'grid-column:1/-1;padding:20px;text-align:center' }, cat === 'recent' && !q ? T('لسه مفيش إيموجي مستخدم', 'No recent emoji yet') : T('مفيش نتايج', 'No results')));
      it.forEach(function (e) {
        var shown = applyTone(e);
        grid.append(h('button', { type: 'button', class: 'mx-eb', title: KW[e] || '', onclick: function () { MX.pushRecent(e); if (onPick) onPick(shown, e); if (opts.keep === false) pick && pick.close(); } }, shown));
      });
      tabs.querySelectorAll('button').forEach(function (b) { b.classList.toggle('on', b.dataset.c === cat && !q); });
    }
    [['recent', '🕘', T('الأخيرة', 'Recent')]].concat(CATS.map(function (c) { return [c[1], c[0], c[1]]; })).forEach(function (c) {
      tabs.append(h('button', { type: 'button', class: 'mx-b sm', 'data-c': c[0], title: c[2], onclick: function () { cat = c[0]; q = ''; search.value = ''; render(); } }, c[1]));
    });
    search.addEventListener('input', function () { q = search.value.trim(); render(); });
    var body = h('div', { class: 'mx-pk' }, search, tabs, grid, toneRow);
    if (opts.embed) { render(); return { el: body, render: render }; }
    if (pick) pick.close();
    pick = MX.modal(T('اختر إيموجي', 'Pick emoji'), body, { onclose: function () { pick = null; } });
    render(); setTimeout(function () { search.focus(); }, 50);
    return pick;
  };

  MX.css([
    '.mx-pk{display:flex;flex-direction:column;gap:8px}',
    '.mx-et{display:flex;gap:4px;overflow-x:auto;padding-bottom:2px}',
    '.mx-eg{display:grid;grid-template-columns:repeat(auto-fill,minmax(42px,1fr));gap:2px;max-height:300px;overflow:auto;min-height:120px}',
    '.mx-eb{font-size:26px;background:none;border:0;border-radius:10px;cursor:pointer;padding:4px;line-height:1.2;font-family:"Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif}',
    '.mx-eb:hover{background:var(--accent,#333)}',
    '.mx-composer-emoji{flex:none;display:inline-flex;align-items:center;justify-content:center;width:36px;height:36px;background:none;border:0;cursor:pointer;font-size:20px;padding:0;border-radius:999px;line-height:1;opacity:.85}',
    '.chat-composer [data-composer-field],.chat-composer textarea{min-width:0}',
    '@media (max-width:520px){.mx-composer-emoji{width:32px;height:32px;font-size:18px}}',
    '.mx-composer-emoji:hover{background:var(--accent,#333);opacity:1}'
  ].join('\n'));

  /* ------- composer button injection ------- */
  function ensureBtn() {
    var f = MX.$('.chat-composer [data-composer-field]');
    if (!f || f.querySelector('.mx-composer-emoji')) return;
    var b = h('button', { type: 'button', class: 'mx-composer-emoji', title: T('إيموجي وملصقات (Ctrl+E)', 'Emoji & stickers (Ctrl+E)'), 'aria-label': T('إيموجي', 'Emoji'), onclick: function () { MX.openPicker(function (e) { MX.insert(e); }); } }, '😊');
    var st = h('button', { type: 'button', class: 'mx-composer-emoji', title: T('استوديو الملصقات', 'Sticker studio'), 'aria-label': T('استوديو الملصقات', 'Sticker studio'), onclick: function () { MX.openStudio && MX.openStudio(); } }, '✨');
    f.append(b, st);
  }
  MX.ensureComposerBtn = ensureBtn;
  new MutationObserver(function () { ensureBtn(); }).observe(document.body, { childList: true, subtree: true });
  ensureBtn();
  document.addEventListener('keydown', function (e) {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'e') { e.preventDefault(); MX.openPicker(function (x) { MX.insert(x); }); }
  });

  /* ------- shortcodes / emoticons / text snippets auto-expand ------- */
  document.addEventListener('input', function (e) {
    if (MX._guard) return;
    var ta = e.target; if (!ta || ta.id !== 'message' || ta.tagName !== 'TEXTAREA') return;
    var s = ta.selectionStart, v = ta.value;
    if (s == null) return;
    var before = v.slice(0, s), m;
    if (MX.get('auto.codes', true) && (m = before.match(/:([a-z0-9_+\-]{2,20}):$/i)) && CODES[m[1].toLowerCase()]) {
      var em = CODES[m[1].toLowerCase()]; MX.setText(before.slice(0, before.length - m[0].length) + em + v.slice(s), before.length - m[0].length + em.length); return;
    }
    if (MX.get('auto.emoticons', true) && /[ \n]$/.test(before)) {
      var w = before.slice(0, -1).split(/[\s]/).pop();
      if (EMO[w] && (before.length - 1 - w.length === 0 || /\s/.test(before.charAt(before.length - 2 - w.length)))) {
        var nv = before.slice(0, before.length - 1 - w.length) + EMO[w] + ' ' + v.slice(s); MX.setText(nv, before.length - w.length + EMO[w].length); return;
      }
    }
    var sn = MX.get('snippets', []), mm = before.match(/(?:^|\s)(\/[\w\u0600-\u06FF]{1,20}) $/);
    if (mm) { var f = sn.filter(function (x) { return '/' + x.k === mm[1]; })[0]; if (f) { var start = before.length - mm[1].length - 1; MX.setText(before.slice(0, start) + MX.vars(f.v) + v.slice(s), start + MX.vars(f.v).length); } }
  }, true);

  MX.feature('emoji.picker', 'لوحة إيموجي كاملة جوه الشات (أكتر من 1300 إيموجي، بحث بالعربي والإنجليزي، الأخيرة)', 'Full emoji picker in the chat (1300+, bilingual search, recents)');
  MX.feature('emoji.tone', 'اختيار لون البشرة للإيموجي', 'Skin tone selector');
  MX.feature('emoji.codes', 'اكتب :fire: أو :heart: وتتحول لإيموجي (أكتر من 100 كود)', 'Shortcodes like :fire: become emoji (100+)');
  MX.feature('emoji.emoticons', 'تحويل الوجوه النصية :) <3 xD لإيموجي تلقائي', 'Auto-convert emoticons :) <3 xD');
  MX.feature('emoji.hotkey', 'اختصار Ctrl+E يفتح الإيموجي', 'Ctrl+E opens the emoji picker');
});
window.__mx && window.__mx.module('stickers', function (MX) {
  var h = MX.h, T = MX.T, S = 512;
  var FONT = '"Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif';
  var cur = null; // current sticker canvas
  function newCv(w, hh) { var c = document.createElement('canvas'); c.width = w || S; c.height = hh || S; return c; }
  function emojiCv(e, size) { var c = newCv(S, S), x = c.getContext('2d'); x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = Math.round(size || 400) + 'px ' + FONT; x.fillText(e, S / 2, S / 2 + (size || 400) * 0.06); return c; }
  function outline(src, w, color) {
    var c = newCv(src.width, src.height), x = c.getContext('2d'), t = newCv(src.width, src.height), tx = t.getContext('2d');
    tx.drawImage(src, 0, 0); tx.globalCompositeOperation = 'source-in'; tx.fillStyle = color || '#fff'; tx.fillRect(0, 0, t.width, t.height);
    for (var a = 0; a < 360; a += 15) x.drawImage(t, Math.cos(a * Math.PI / 180) * w, Math.sin(a * Math.PI / 180) * w);
    x.drawImage(src, 0, 0); return c;
  }
  function setCur(c, prevEl) { cur = c; if (prevEl) { prevEl.replaceChildren(preview(c)); } }
  function preview(c) { var p = newCv(256, 256); p.getContext('2d').drawImage(c, 0, 0, 256, 256); p.className = 'mx-pv'; return p; }
  function lib() { return MX.get('stickers', []); }
  function saveLib(l) { MX.set('stickers', l.slice(0, 80)); }
  function thumb(c, size) { var p = newCv(size, size); p.getContext('2d').drawImage(c, 0, 0, size, size); return p.toDataURL('image/webp', 0.9); }
  function toFile(c, name) { return MX.canvasBlob(c, 'image/webp', 0.95).then(function (b) { if (!b || b.type !== 'image/webp') return MX.canvasBlob(c, 'image/png').then(function (p) { return new File([p], name + '.png', { type: 'image/png' }); }); return new File([b], name + '.webp', { type: 'image/webp' }); }); }

  /* ===== 1. Emoji mixer ===== */
  var MODES = [
    ['half', T('نص ونص (زي الدمج)', 'Half and half')], ['side', T('جنب بعض', 'Side by side')], ['over', T('واحد كبير وواحد صغير', 'Big + small')],
    ['stack', T('فوق بعض', 'Stacked')], ['blend', T('شفاف متداخل', 'Blended')], ['tilt', T('مايلين ومتداخلين', 'Tilted pair')], ['cross', T('عين من كل واحد', 'Face swap crop')]
  ];
  function mixCv(a, b, mode, outl) {
    var c = newCv(), x = c.getContext('2d'), A = emojiCv(a, mode === 'half' || mode === 'blend' || mode === 'cross' ? 430 : 300), B = emojiCv(b, mode === 'half' || mode === 'blend' || mode === 'cross' ? 430 : 300);
    if (mode === 'half') { x.save(); x.beginPath(); x.rect(0, 0, S / 2, S); x.clip(); x.drawImage(A, 0, 0); x.restore(); x.save(); x.beginPath(); x.rect(S / 2, 0, S / 2, S); x.clip(); x.drawImage(B, 0, 0); x.restore(); }
    else if (mode === 'cross') { x.drawImage(A, 0, 0); x.save(); x.beginPath(); x.ellipse(S / 2, S * 0.62, 150, 70, 0, 0, 7); x.clip(); x.drawImage(B, 0, 0); x.restore(); }
    else if (mode === 'side') { x.drawImage(A, -S * 0.22, S * 0.1, S * 0.9, S * 0.9); x.drawImage(B, S * 0.32, S * 0.1, S * 0.9, S * 0.9); }
    else if (mode === 'over') { x.drawImage(emojiCv(a, 440), 0, 0); x.drawImage(emojiCv(b, 210), S * 0.42, S * 0.42); }
    else if (mode === 'stack') { x.drawImage(B, 0, -S * 0.22, S, S); x.drawImage(A, 0, S * 0.2, S, S); }
    else if (mode === 'blend') { x.globalAlpha = 0.9; x.drawImage(A, 0, 0); x.globalAlpha = 0.55; x.drawImage(B, 0, 0); x.globalAlpha = 1; }
    else if (mode === 'tilt') { x.save(); x.translate(S * 0.33, S * 0.55); x.rotate(-0.22); x.drawImage(A, -S / 2, -S / 2, S * 0.85, S * 0.85); x.restore(); x.save(); x.translate(S * 0.68, S * 0.5); x.rotate(0.25); x.drawImage(B, -S / 2, -S / 2, S * 0.85, S * 0.85); x.restore(); }
    return outl ? outline(c, 12, '#fff') : c;
  }
  function tabMix() {
    var a = MX.get('mix.a', '😎'), b = MX.get('mix.b', '🔥'), mode = 'half', outl = true, which = 'a';
    var pv = h('div', { class: 'mx-pvw' }), la = h('button', { type: 'button', class: 'mx-big on' }, a), lb = h('button', { type: 'button', class: 'mx-big' }, b);
    var modeSel = h('select', { class: 'mx-in' }, MODES.map(function (m) { return h('option', { value: m[0] }, m[1]); }));
    var chk = h('input', { type: 'checkbox', checked: true });
    var out = h('div', null);
    function draw() { MX.set('mix.a', a); MX.set('mix.b', b); setCur(mixCv(a, b, mode, outl), pv); var t = a + b; out.textContent = T('كنص: ', 'As text: ') + t; }
    la.onclick = function () { which = 'a'; la.classList.add('on'); lb.classList.remove('on'); };
    lb.onclick = function () { which = 'b'; lb.classList.add('on'); la.classList.remove('on'); };
    modeSel.onchange = function () { mode = modeSel.value; draw(); };
    chk.onchange = function () { outl = chk.checked; draw(); };
    var picker = MX.openPicker(function (e) { if (which === 'a') { a = e; la.textContent = e; } else { b = e; lb.textContent = e; } draw(); }, { embed: true });
    var rnd = MX.btn('🎲 ' + T('عشوائي', 'Random'), function () {
      var all = []; MX.emojiCats.slice(0, 2).concat(MX.emojiCats[3]).forEach(function (c) { all = all.concat(c[2].match(/\p{Extended_Pictographic}(?:\uFE0F)?/gu) || []); });
      a = all[Math.random() * all.length | 0]; b = all[Math.random() * all.length | 0]; la.textContent = a; lb.textContent = b; mode = MODES[Math.random() * MODES.length | 0][0]; modeSel.value = mode; draw();
    });
    var swap = MX.btn('⇄ ' + T('بدّل', 'Swap'), function () { var t = a; a = b; b = t; la.textContent = a; lb.textContent = b; draw(); });
    var wrap = h('div', { class: 'mx-col' },
      h('div', { class: 'mx-row' }, la, h('span', { style: 'font-size:22px' }, '+'), lb, swap, rnd), h('div', { class: 'mx-row' }, modeSel, h('label', { class: 'mx-row' }, chk, T('حد أبيض حوالين الملصق', 'White outline'))),
      pv, out, h('div', { class: 'mx-lbl' }, T('اختار الإيموجي الأول أو التاني من فوق، وبعدين دوس على إيموجي من اللوحة', 'Select slot A or B above, then tap an emoji below')), picker.el);
    setTimeout(draw, 0); return wrap;
  }

  /* ===== 2. Emoji designer (new emoji shapes) ===== */
  var COLS = ['#FFCC4D', '#FF8A5B', '#F5576C', '#B983FF', '#5AB0FF', '#48D6A8', '#A3E635', '#F9A8D4', '#E2E8F0', '#8B5E3C', '#94A3B8', '#FDE68A'];
  var SHAPES = {
    circle: function (f, s) { return '<circle cx="50" cy="52" r="42" fill="' + f + '" stroke="' + s + '" stroke-width="3"/>'; },
    squircle: function (f, s) { return '<rect x="8" y="10" width="84" height="84" rx="28" fill="' + f + '" stroke="' + s + '" stroke-width="3"/>'; },
    heart: function (f, s) { return '<path d="M50 90 C8 60 6 28 28 20 C40 16 48 24 50 30 C52 24 60 16 72 20 C94 28 92 60 50 90Z" fill="' + f + '" stroke="' + s + '" stroke-width="3"/>'; },
    star: function (f, s) { return '<polygon points="50,6 62,36 94,38 69,58 78,90 50,72 22,90 31,58 6,38 38,36" fill="' + f + '" stroke="' + s + '" stroke-width="3" stroke-linejoin="round"/>'; },
    blob: function (f, s) { return '<path d="M50 8C74 6 94 26 92 52C90 78 70 94 46 92C22 90 6 72 8 48C10 26 28 10 50 8Z" fill="' + f + '" stroke="' + s + '" stroke-width="3"/>'; },
    ghost: function (f, s) { return '<path d="M12 90V46C12 22 28 8 50 8S88 22 88 46V90L74 80L62 90L50 80L38 90L26 80Z" fill="' + f + '" stroke="' + s + '" stroke-width="3" stroke-linejoin="round"/>'; },
    cloud: function (f, s) { return '<path d="M26 78C10 78 6 56 22 52C20 34 42 26 52 38C62 24 86 34 82 54C98 56 96 78 78 78Z" fill="' + f + '" stroke="' + s + '" stroke-width="3" stroke-linejoin="round"/>'; },
    drop: function (f, s) { return '<path d="M50 6C50 6 14 44 14 64C14 82 30 94 50 94S86 82 86 64C86 44 50 6 50 6Z" fill="' + f + '" stroke="' + s + '" stroke-width="3"/>'; }
  };
  var EYES = {
    dots: '<circle cx="36" cy="50" r="5"/><circle cx="64" cy="50" r="5"/>',
    big: '<ellipse cx="36" cy="50" rx="9" ry="11" fill="#fff" stroke="#222" stroke-width="2"/><circle cx="38" cy="52" r="5" fill="#222"/><ellipse cx="64" cy="50" rx="9" ry="11" fill="#fff" stroke="#222" stroke-width="2"/><circle cx="62" cy="52" r="5" fill="#222"/>',
    happy: '<path d="M28 54Q36 42 44 54M56 54Q64 42 72 54" fill="none" stroke="#222" stroke-width="4" stroke-linecap="round"/>',
    closed: '<path d="M28 50H44M56 50H72" stroke="#222" stroke-width="4" stroke-linecap="round"/>',
    hearts: '<path id="hh" d="M36 60C26 52 26 44 32 43C34 43 36 45 36 46C36 45 38 43 40 43C46 44 46 52 36 60Z" fill="#e11d48"/><path d="M64 60C54 52 54 44 60 43C62 43 64 45 64 46C64 45 66 43 68 43C74 44 74 52 64 60Z" fill="#e11d48"/>',
    stars: '<polygon points="36,38 39,47 48,47 41,53 44,62 36,56 28,62 31,53 24,47 33,47" fill="#f59e0b"/><polygon points="64,38 67,47 76,47 69,53 72,62 64,56 56,62 59,53 52,47 61,47" fill="#f59e0b"/>',
    x: '<path d="M30 44L42 56M42 44L30 56M58 44L70 56M70 44L58 56" stroke="#222" stroke-width="4" stroke-linecap="round"/>',
    wink: '<circle cx="36" cy="50" r="5"/><path d="M56 52Q64 44 72 52" fill="none" stroke="#222" stroke-width="4" stroke-linecap="round"/>',
    sleepy: '<path d="M28 50Q36 58 44 50M56 50Q64 58 72 50" fill="none" stroke="#222" stroke-width="4" stroke-linecap="round"/>',
    spiral: '<path d="M36 50m-2 0a2 2 0 1 1 4 0a5 5 0 1 1-8 0a8 8 0 1 1 12 0M64 50m-2 0a2 2 0 1 1 4 0a5 5 0 1 1-8 0a8 8 0 1 1 12 0" fill="none" stroke="#222" stroke-width="2.5"/>',
    sparkle: '<circle cx="36" cy="50" r="9" fill="#222"/><circle cx="33" cy="47" r="3.5" fill="#fff"/><circle cx="64" cy="50" r="9" fill="#222"/><circle cx="61" cy="47" r="3.5" fill="#fff"/>'
  };
  var MOUTHS = {
    smile: '<path d="M32 66Q50 82 68 66" fill="none" stroke="#222" stroke-width="4" stroke-linecap="round"/>',
    grin: '<path d="M30 64H70Q66 84 50 84Q34 84 30 64Z" fill="#7f1d1d" stroke="#222" stroke-width="3" stroke-linejoin="round"/><path d="M32 64H68V70H32Z" fill="#fff"/>',
    flat: '<path d="M36 72H64" stroke="#222" stroke-width="4" stroke-linecap="round"/>',
    frown: '<path d="M34 76Q50 62 66 76" fill="none" stroke="#222" stroke-width="4" stroke-linecap="round"/>',
    o: '<ellipse cx="50" cy="72" rx="8" ry="10" fill="#7f1d1d" stroke="#222" stroke-width="3"/>',
    tongue: '<path d="M32 64Q50 80 68 64" fill="none" stroke="#222" stroke-width="4" stroke-linecap="round"/><path d="M42 72Q50 92 58 72Z" fill="#fb7185" stroke="#222" stroke-width="2.5"/>',
    smirk: '<path d="M34 72Q52 78 68 62" fill="none" stroke="#222" stroke-width="4" stroke-linecap="round"/>',
    cat: '<path d="M30 66Q40 76 50 66Q60 76 70 66" fill="none" stroke="#222" stroke-width="4" stroke-linecap="round"/>',
    wavy: '<path d="M30 72Q37 64 44 72T58 72T70 72" fill="none" stroke="#222" stroke-width="4" stroke-linecap="round"/>',
    teeth: '<rect x="32" y="64" width="36" height="16" rx="4" fill="#fff" stroke="#222" stroke-width="3"/><path d="M41 64V80M50 64V80M59 64V80" stroke="#222" stroke-width="2"/>'
  };
  var BROWS = { none: '', up: '<path d="M26 36Q36 28 46 36M54 36Q64 28 74 36" fill="none" stroke="#222" stroke-width="3.5" stroke-linecap="round"/>', angry: '<path d="M26 32L46 40M74 32L54 40" stroke="#222" stroke-width="4" stroke-linecap="round"/>', sad: '<path d="M26 40L46 32M74 40L54 32" stroke="#222" stroke-width="4" stroke-linecap="round"/>', raised: '<path d="M26 38H46M54 30Q64 24 74 30" fill="none" stroke="#222" stroke-width="3.5" stroke-linecap="round"/>' };
  var ACCS = {
    none: '', glasses: '<g fill="none" stroke="#222" stroke-width="3"><circle cx="36" cy="50" r="12"/><circle cx="64" cy="50" r="12"/><path d="M48 50H52"/></g>',
    shades: '<path d="M22 42H78V52Q78 62 66 62Q56 62 54 52H46Q44 62 34 62Q22 62 22 52Z" fill="#111"/>',
    crown: '<path d="M26 22L32 6L42 18L50 4L58 18L68 6L74 22Z" fill="#facc15" stroke="#a16207" stroke-width="2.5" stroke-linejoin="round"/>',
    party: '<path d="M50 -4L34 22H66Z" fill="#a855f7" stroke="#6b21a8" stroke-width="2.5" stroke-linejoin="round"/><circle cx="50" cy="-4" r="4" fill="#facc15"/>',
    bow: '<path d="M50 14L30 4V24ZM50 14L70 4V24Z" fill="#ec4899" stroke="#9d174d" stroke-width="2"/><circle cx="50" cy="14" r="4" fill="#be185d"/>',
    phones: '<path d="M12 56Q12 8 50 8Q88 8 88 56" fill="none" stroke="#222" stroke-width="5"/><rect x="6" y="48" width="12" height="22" rx="5" fill="#222"/><rect x="82" y="48" width="12" height="22" rx="5" fill="#222"/>',
    mustache: '<path d="M30 64Q40 56 50 62Q60 56 70 64Q60 70 50 66Q40 70 30 64Z" fill="#3b2314"/>',
    blush: '<ellipse cx="24" cy="62" rx="7" ry="4" fill="#fb7185" opacity=".6"/><ellipse cx="76" cy="62" rx="7" ry="4" fill="#fb7185" opacity=".6"/>',
    tear: '<path d="M30 58C26 66 26 70 30 72C34 70 34 66 30 58Z" fill="#60a5fa"/>',
    sweat: '<path d="M80 22C74 32 74 38 80 40C86 38 86 32 80 22Z" fill="#60a5fa"/>',
    halo: '<ellipse cx="50" cy="8" rx="20" ry="6" fill="none" stroke="#facc15" stroke-width="4"/>',
    horns: '<path d="M26 22Q16 6 30 4Q30 16 38 20ZM74 22Q84 6 70 4Q70 16 62 20Z" fill="#dc2626"/>',
    mask: '<path d="M18 56H82V74Q50 98 18 74Z" fill="#e0f2fe" stroke="#7dd3fc" stroke-width="3"/>'
  };
  function faceSvg(o) {
    var fill = o.grad ? 'url(#g)' : o.color, stroke = 'rgba(0,0,0,.28)';
    var defs = o.grad ? '<defs><radialGradient id="g" cx="35%" cy="30%" r="80%"><stop offset="0" stop-color="#fff" stop-opacity=".55"/><stop offset=".45" stop-color="' + o.color + '"/><stop offset="1" stop-color="' + o.color + '"/></radialGradient></defs>' : '';
    var base = SHAPES[o.shape](o.color, stroke);
    if (o.grad) base += SHAPES[o.shape]('url(#g)', 'none');
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="-6 -10 112 116" width="512" height="512">' + defs + base + '<g fill="#222">' + (EYES[o.eyes] || '') + '</g>' + (BROWS[o.brows] || '') + (MOUTHS[o.mouth] || '') + (ACCS[o.acc] || '') + '</svg>';
  }
  function svgToCv(svg) {
    return new Promise(function (res) {
      var img = new Image(), url = URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml' }));
      img.onload = function () { var c = newCv(), x = c.getContext('2d'); x.drawImage(img, 0, 0, S, S); URL.revokeObjectURL(url); res(c); };
      img.onerror = function () { res(newCv()); }; img.src = url;
    });
  }
  function tabDesign() {
    var o = MX.get('design', { shape: 'circle', color: COLS[0], grad: true, eyes: 'dots', mouth: 'smile', brows: 'none', acc: 'none' });
    var pv = h('div', { class: 'mx-pvw' });
    function draw() { MX.set('design', o); svgToCv(faceSvg(o)).then(function (c) { setCur(outline(c, 8, '#fff'), pv); }); }
    function sel(key, map, label) { var s = h('select', { class: 'mx-in', onchange: function () { o[key] = s.value; draw(); } }, Object.keys(map).map(function (k) { return h('option', { value: k, selected: o[key] === k }, k); })); s.dataset.k = key; return h('label', { class: 'mx-col' }, h('span', { class: 'mx-lbl' }, label), s); }
    var sw = h('div', { class: 'mx-row' }, COLS.map(function (c) { return h('button', { type: 'button', class: 'mx-sw', style: 'background:' + c, 'aria-label': c, onclick: function () { o.color = c; draw(); } }); }));
    var custom = h('input', { type: 'color', value: o.color.length === 7 ? o.color : '#ffcc4d', oninput: function () { o.color = custom.value; draw(); } });
    var gr = h('input', { type: 'checkbox', checked: o.grad, onchange: function () { o.grad = gr.checked; draw(); } });
    var rnd = MX.btn('🎲 ' + T('تصميم عشوائي', 'Random design'), function () {
      var pk = function (m) { var k = Object.keys(m); return k[Math.random() * k.length | 0]; };
      o = { shape: pk(SHAPES), color: COLS[Math.random() * COLS.length | 0], grad: true, eyes: pk(EYES), mouth: pk(MOUTHS), brows: pk(BROWS), acc: pk(ACCS) };
      wrap.querySelectorAll('select').forEach(function (s) { s.value = o[s.dataset.k]; }); draw();
    });
    var wrap = h('div', { class: 'mx-col' }, pv, h('div', { class: 'mx-row' }, rnd), h('div', { class: 'mx-grid', style: 'grid-template-columns:1fr 1fr' }, sel('shape', SHAPES, T('الشكل', 'Shape')), sel('eyes', EYES, T('العيون', 'Eyes')), sel('mouth', MOUTHS, T('الفم', 'Mouth')), sel('brows', BROWS, T('الحواجب', 'Brows')), sel('acc', ACCS, T('إكسسوار', 'Accessory'))),
      h('div', { class: 'mx-lbl' }, T('اللون', 'Color')), sw, h('div', { class: 'mx-row' }, custom, h('label', { class: 'mx-row' }, gr, T('تدرج لامع', 'Glossy gradient'))));
    setTimeout(draw, 0); return wrap;
  }

  /* ===== 3. Text sticker ===== */
  var FONTS = [['Noto Sans Arabic, Arial Black, sans-serif', T('عريض', 'Bold sans')], ['Impact, Haettenschweiler, sans-serif', 'Impact'], ['Georgia, serif', T('سيريف', 'Serif')], ['"Courier New", monospace', T('آلة كاتبة', 'Mono')], ['"Comic Sans MS", cursive', 'Comic'], ['Tahoma, sans-serif', 'Tahoma']];
  function tabText() {
    var o = MX.get('textsticker', { t: 'تمام يا هندسة', font: 0, fg: '#ffffff', bg: '#e11d48', shape: 'bubble', stroke: '#000000' });
    var pv = h('div', { class: 'mx-pvw' });
    function draw() {
      MX.set('textsticker', o);
      var c = newCv(), x = c.getContext('2d'), lines = (o.t || ' ').split('\n').slice(0, 4);
      var fam = FONTS[o.font][0]; var size = 150;
      x.font = '800 ' + size + 'px ' + fam;
      var mw = Math.max.apply(null, lines.map(function (l) { return x.measureText(l).width; }));
      size = Math.max(36, Math.min(190, size * (410 / Math.max(mw, 1)), 380 / lines.length)); x.font = '800 ' + size + 'px ' + fam;
      var th = size * 1.15 * lines.length;
      if (o.shape !== 'none') {
        x.fillStyle = o.bg; x.beginPath();
        var pw = Math.min(480, Math.max.apply(null, lines.map(function (l) { return x.measureText(l).width; })) + 70), ph = th + 50, px = (S - pw) / 2, py = (S - ph) / 2;
        if (o.shape === 'circle') x.ellipse(S / 2, S / 2, Math.max(pw, ph) / 2 + 10, Math.max(pw, ph) / 2 + 10, 0, 0, 7);
        else if (o.shape === 'rounded') x.roundRect ? x.roundRect(px, py, pw, ph, 60) : x.rect(px, py, pw, ph);
        else { x.roundRect ? x.roundRect(px, py, pw, ph, 50) : x.rect(px, py, pw, ph); x.moveTo(S / 2 - 20, py + ph - 2); x.lineTo(S / 2 - 50, py + ph + 40); x.lineTo(S / 2 + 20, py + ph - 2); }
        x.fill();
      }
      x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineJoin = 'round';
      lines.forEach(function (l, i) { var y = S / 2 - th / 2 + size * 1.15 * (i + 0.5); x.lineWidth = size / 7; x.strokeStyle = o.stroke; if (o.shape === 'none') x.strokeText(l, S / 2, y); x.fillStyle = o.fg; x.fillText(l, S / 2, y); });
      setCur(o.shape === 'none' ? outline(c, 4, '#fff') : c, pv);
    }
    var ta = h('textarea', { class: 'mx-in', rows: 2, maxlength: 80, oninput: function () { o.t = ta.value; draw(); } }); ta.value = o.t;
    var fs = h('select', { class: 'mx-in', onchange: function () { o.font = +fs.value; draw(); } }, FONTS.map(function (f, i) { return h('option', { value: i, selected: o.font === i }, f[1]); }));
    var ss = h('select', { class: 'mx-in', onchange: function () { o.shape = ss.value; draw(); } }, [['bubble', T('فقاعة', 'Bubble')], ['rounded', T('مستطيل', 'Rounded')], ['circle', T('دايرة', 'Circle')], ['none', T('من غير خلفية', 'No background')]].map(function (s) { return h('option', { value: s[0], selected: o.shape === s[0] }, s[1]); }));
    function col(k, l) { var i = h('input', { type: 'color', value: o[k], oninput: function () { o[k] = i.value; draw(); } }); return h('label', { class: 'mx-row' }, i, l); }
    var wrap = h('div', { class: 'mx-col' }, pv, ta, h('div', { class: 'mx-row' }, fs, ss), h('div', { class: 'mx-row' }, col('fg', T('لون الكلام', 'Text')), col('bg', T('الخلفية', 'Bubble')), col('stroke', T('الحد', 'Edge'))));
    setTimeout(draw, 0); return wrap;
  }

  /* ===== 4. Photo sticker ===== */
  function tabImage() {
    var o = { mask: 'circle', outl: true, cap: '', zoom: 1, img: null };
    var pv = h('div', { class: 'mx-pvw' }, h('div', { class: 'mx-lbl' }, T('اختار صورة', 'Choose a photo')));
    var cap = h('input', { class: 'mx-in', placeholder: T('كلام على الملصق (اختياري)', 'Caption (optional)'), oninput: function () { o.cap = cap.value; draw(); } });
    var file = h('input', { type: 'file', accept: 'image/*', onchange: function () { var f = file.files[0]; if (!f) return; var im = new Image(); im.onload = function () { o.img = im; draw(); }; im.src = URL.createObjectURL(f); } });
    var mask = h('select', { class: 'mx-in', onchange: function () { o.mask = mask.value; draw(); } }, [['circle', T('دايرة', 'Circle')], ['rounded', T('مستطيل مدور', 'Rounded')], ['square', T('مربع', 'Square')], ['star', T('نجمة', 'Star')], ['heart', T('قلب', 'Heart')]].map(function (m) { return h('option', { value: m[0] }, m[1]); }));
    var zoom = h('input', { type: 'range', min: 1, max: 3, step: 0.05, value: 1, oninput: function () { o.zoom = +zoom.value; draw(); } });
    var ol = h('input', { type: 'checkbox', checked: true, onchange: function () { o.outl = ol.checked; draw(); } });
    function draw() {
      if (!o.img) return; var c = newCv(), x = c.getContext('2d'), m = 24, sz = S - m * 2;
      x.save(); x.beginPath();
      if (o.mask === 'circle') x.arc(S / 2, S / 2, sz / 2, 0, 7);
      else if (o.mask === 'rounded') { x.roundRect ? x.roundRect(m, m, sz, sz, 90) : x.rect(m, m, sz, sz); }
      else if (o.mask === 'star') { for (var i = 0; i < 10; i++) { var r = i % 2 ? sz * 0.24 : sz * 0.52, a = -Math.PI / 2 + i * Math.PI / 5; x[i ? 'lineTo' : 'moveTo'](S / 2 + Math.cos(a) * r, S / 2 + Math.sin(a) * r); } x.closePath(); }
      else if (o.mask === 'heart') { var t = new Path2D('M256 470C60 330 40 160 150 110C206 86 246 120 256 150C266 120 306 86 362 110C472 160 452 330 256 470Z'); x.clip(t); }
      else x.rect(m, m, sz, sz);
      if (o.mask !== 'heart') x.clip();
      var iw = o.img.width, ih = o.img.height, sc = Math.max(S / iw, S / ih) * o.zoom; x.drawImage(o.img, (S - iw * sc) / 2, (S - ih * sc) / 2, iw * sc, ih * sc); x.restore();
      var res = o.outl ? outline(c, 10, '#fff') : c;
      if (o.cap) { var y = res.getContext('2d'); y.font = '800 56px Noto Sans Arabic, Arial Black, sans-serif'; y.textAlign = 'center'; y.lineJoin = 'round'; y.lineWidth = 10; y.strokeStyle = '#000'; y.strokeText(o.cap, S / 2, S - 36, 460); y.fillStyle = '#fff'; y.fillText(o.cap, S / 2, S - 36, 460); }
      setCur(res, pv);
    }
    return h('div', { class: 'mx-col' }, file, pv, h('div', { class: 'mx-row' }, mask, h('label', { class: 'mx-row' }, ol, T('حد أبيض', 'Outline'))), h('label', { class: 'mx-col' }, h('span', { class: 'mx-lbl' }, T('تكبير', 'Zoom')), zoom), cap);
  }

  /* ===== 5. library ===== */
  function tabLib() {
    var wrap = h('div', { class: 'mx-col' });
    function render() {
      wrap.replaceChildren();
      var l = lib();
      var top = h('div', { class: 'mx-row' },
        MX.btn(T('تصدير المكتبة', 'Export library'), function () { MX.download(new Blob([JSON.stringify(l)], { type: 'application/json' }), 'message-stickers.json'); }, 'sm'),
        h('label', { class: 'mx-b sm' }, T('استيراد', 'Import'), h('input', { type: 'file', accept: '.json', style: 'display:none', onchange: function (e) { var f = e.target.files[0]; if (!f) return; f.text().then(function (t) { try { var j = JSON.parse(t); if (Array.isArray(j)) { var have = {}; lib().forEach(function (x) { have[x.d] = 1; }); var add = j.filter(function (x) { return x && typeof x.d === 'string' && x.d.indexOf('data:image/') === 0 && !have[x.d]; }); saveLib(add.concat(lib())); MX.toast(T('اتضاف ' + add.length + ' ملصق جديد', add.length + ' new stickers added')); render(); } } catch (er) { MX.toast(T('ملف غير صالح', 'Invalid file')); } }); } })));
      wrap.append(top);
      if (!l.length) { wrap.append(h('div', { class: 'mx-lbl', style: 'padding:24px;text-align:center' }, T('مكتبتك فاضية. اعمل ملصق واضغط "حفظ".', 'Your library is empty. Make a sticker and press Save.'))); return; }
      var g = h('div', { class: 'mx-lib' });
      l.forEach(function (s, i) {
        var im = h('img', { src: s.d, alt: 'sticker', class: 'mx-ls', onclick: function () { sendData(s.d); } });
        var del = h('button', { type: 'button', class: 'mx-del', 'aria-label': T('حذف', 'Delete'), onclick: function (e) { e.stopPropagation(); var a = lib(); a.splice(i, 1); saveLib(a); render(); } }, '✕');
        g.append(h('div', { class: 'mx-lw' }, im, del));
      });
      wrap.append(g, h('div', { class: 'mx-lbl' }, T('اضغط على ملصق لإرساله في المحادثة المفتوحة', 'Tap a sticker to send it in the open chat')));
    }
    render(); wrap.refresh = render; return wrap;
  }
  function dataToFile(d) { return fetch(d).then(function (r) { return r.blob(); }).then(function (b) { return new File([b], 'sticker.' + (b.type.split('/')[1] || 'png'), { type: b.type }); }); }
  function sendData(d) { dataToFile(d).then(function (f) { if (MX.sendFile(f, 'sticker')) { MX.toast(T('اتبعت كملصق', 'Sent as sticker')); if (studio) studio.close(); } }); }

  /* ===== 6. animate + sound -> video sticker ===== */
  var SOUNDS = {
    none: [T('من غير صوت', 'Silent'), null],
    pop: [T('بوب', 'Pop'), function (a, t) { var o = a.createOscillator(), g = a.createGain(); o.frequency.setValueAtTime(700, t); o.frequency.exponentialRampToValueAtTime(120, t + 0.12); g.gain.setValueAtTime(0.7, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.15); o.connect(g); return [o, g, t, t + 0.2]; }],
    boing: [T('بوينج', 'Boing'), function (a, t) { var o = a.createOscillator(), g = a.createGain(); o.type = 'sine'; o.frequency.setValueAtTime(180, t); o.frequency.exponentialRampToValueAtTime(700, t + 0.1); o.frequency.exponentialRampToValueAtTime(200, t + 0.5); var l = a.createOscillator(), lg = a.createGain(); l.frequency.value = 22; lg.gain.value = 30; l.connect(lg); lg.connect(o.frequency); l.start(t); l.stop(t + 0.6); g.gain.setValueAtTime(0.6, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.6); o.connect(g); return [o, g, t, t + 0.6]; }],
    ding: [T('دينج', 'Ding'), function (a, t) { var o = a.createOscillator(), g = a.createGain(); o.type = 'triangle'; o.frequency.value = 1320; g.gain.setValueAtTime(0.7, t); g.gain.exponentialRampToValueAtTime(0.001, t + 1.2); o.connect(g); return [o, g, t, t + 1.3]; }],
    coin: [T('عملة', 'Coin'), function (a, t) { var o = a.createOscillator(), g = a.createGain(); o.type = 'square'; o.frequency.setValueAtTime(988, t); o.frequency.setValueAtTime(1319, t + 0.09); g.gain.setValueAtTime(0.25, t); g.gain.setValueAtTime(0.25, t + 0.35); g.gain.exponentialRampToValueAtTime(0.001, t + 0.5); o.connect(g); return [o, g, t, t + 0.5]; }],
    wow: [T('واااو', 'Wow'), function (a, t) { var o = a.createOscillator(), g = a.createGain(); o.type = 'sawtooth'; o.frequency.setValueAtTime(300, t); o.frequency.linearRampToValueAtTime(900, t + 0.35); o.frequency.linearRampToValueAtTime(400, t + 0.9); var f = a.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 1400; g.gain.setValueAtTime(0.35, t); g.gain.linearRampToValueAtTime(0.0001, t + 0.95); o.connect(f); f.connect(g); return [o, g, t, t + 1]; }],
    sad: [T('ترومبون حزين', 'Sad trombone'), function (a, t) { var o = a.createOscillator(), g = a.createGain(); o.type = 'sawtooth'; [[233, 0], [220, 0.4], [208, 0.8]].forEach(function (n) { o.frequency.setValueAtTime(n[0], t + n[1]); }); o.frequency.linearRampToValueAtTime(150, t + 1.8); var f = a.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 900; g.gain.setValueAtTime(0.4, t); g.gain.linearRampToValueAtTime(0.0001, t + 1.8); o.connect(f); f.connect(g); return [o, g, t, t + 1.9]; }],
    laugh: [T('ضحكة', 'Laugh'), function (a, t) { var o = a.createOscillator(), g = a.createGain(); o.type = 'sawtooth'; for (var i = 0; i < 6; i++) { o.frequency.setValueAtTime(420 - i * 18, t + i * 0.16); g.gain.setValueAtTime(0.4, t + i * 0.16); g.gain.exponentialRampToValueAtTime(0.02, t + i * 0.16 + 0.12); } var f = a.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 900; o.connect(f); f.connect(g); return [o, g, t, t + 1.1]; }],
    whoosh: [T('ووش', 'Whoosh'), function (a, t) { var n = a.createBufferSource(), b = a.createBuffer(1, a.sampleRate * 0.8, a.sampleRate), d = b.getChannelData(0); for (var i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; n.buffer = b; var f = a.createBiquadFilter(); f.type = 'bandpass'; f.Q.value = 2; f.frequency.setValueAtTime(300, t); f.frequency.exponentialRampToValueAtTime(3500, t + 0.6); var g = a.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.8, t + 0.3); g.gain.linearRampToValueAtTime(0.0001, t + 0.8); n.connect(f); f.connect(g); return [n, g, t, t + 0.8]; }],
    drum: [T('طبلة', 'Drum'), function (a, t) { var o = a.createOscillator(), g = a.createGain(); o.frequency.setValueAtTime(160, t); o.frequency.exponentialRampToValueAtTime(40, t + 0.25); g.gain.setValueAtTime(1, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.35); o.connect(g); return [o, g, t, t + 0.4]; }],
    magic: [T('سحر', 'Magic'), function (a, t) { var g = a.createGain(); g.gain.value = 0.3; var last; [1046, 1318, 1568, 2093, 2637].forEach(function (fq, i) { var o = a.createOscillator(), e = a.createGain(); o.type = 'sine'; o.frequency.value = fq; e.gain.setValueAtTime(0.0001, t + i * 0.09); e.gain.linearRampToValueAtTime(0.8, t + i * 0.09 + 0.02); e.gain.exponentialRampToValueAtTime(0.0001, t + i * 0.09 + 0.5); o.connect(e); e.connect(g); o.start(t + i * 0.09); o.stop(t + i * 0.09 + 0.6); }); return [null, g, t, t + 1]; }],
    kiss: [T('بوسة', 'Smooch'), function (a, t) { var o = a.createOscillator(), g = a.createGain(); o.frequency.setValueAtTime(1500, t); o.frequency.exponentialRampToValueAtTime(400, t + 0.07); g.gain.setValueAtTime(0.6, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.1); o.connect(g); return [o, g, t, t + 0.12]; }]
  };
  var ANIMS = {
    bounce: [T('نط', 'Bounce'), function (p) { return { y: -Math.abs(Math.sin(p * Math.PI * 3)) * 90, s: 1 + Math.abs(Math.sin(p * Math.PI * 3)) * 0.05 }; }],
    shake: [T('رعشة', 'Shake'), function (p) { return { x: Math.sin(p * 60) * 24 * (1 - p * 0.5), r: Math.sin(p * 40) * 0.08 }; }],
    spin: [T('لف', 'Spin'), function (p) { return { r: p * Math.PI * 4 }; }],
    pulse: [T('نبض', 'Pulse'), function (p) { return { s: 1 + Math.sin(p * Math.PI * 6) * 0.18 }; }],
    wobble: [T('تمايل', 'Wobble'), function (p) { return { r: Math.sin(p * Math.PI * 6) * 0.35 }; }],
    zoom: [T('زووم', 'Zoom in'), function (p) { var e = Math.min(1, p * 2.2); return { s: 0.2 + 0.8 * (1 - Math.pow(1 - e, 3)) + Math.sin(p * 12) * 0.03 * p }; }],
    flip: [T('قلب', 'Flip'), function (p) { return { sx: Math.cos(p * Math.PI * 4) }; }],
    float: [T('طفو', 'Float'), function (p) { return { y: Math.sin(p * Math.PI * 4) * 40, r: Math.sin(p * Math.PI * 2) * 0.1 }; }]
  };
  function renderVideo(src, animKey, soundKey, bg, secs, onProgress, micBlob) {
    return new Promise(function (resolve, reject) {
      var pre = Promise.resolve(null), wantAudio = (SOUNDS[soundKey] && SOUNDS[soundKey][1]) || micBlob;
      if (wantAudio) { var tc = new (window.AudioContext || window.webkitAudioContext)(); pre = Promise.race([tc.resume().then(function () { return tc.state === 'running' ? tc : null; }), new Promise(function (r) { setTimeout(function () { r(null); }, 600); })]).then(function (c) { if (!c) { tc.close(); MX.toast(T('المتصفح منع الصوت، هيطلع من غير صوت. دوس تاني.', 'Browser blocked audio; making it silent. Try again.')); } return c; }); }
      pre.then(function (preCtx) { run(preCtx, !!wantAudio && !!preCtx); });
      function run(preCtx, audioOk) {
      var W = 384, cv = newCv(W, W), x = cv.getContext('2d'), fps = 30, total = secs * 1000;
      var stream = cv.captureStream(fps), actx = null, nodes = [];
      var snd = SOUNDS[soundKey];
      var finishAudio = Promise.resolve();
      if (audioOk) {
        actx = preCtx; var dest = actx.createMediaStreamDestination();
        if (snd && snd[1]) { var n = snd[1](actx, actx.currentTime + 0.05); var gn = n[1]; gn.connect(dest); if (n[0]) n[0].start(n[2]); if (n[0] && n[0].stop) n[0].stop(n[3]); }
        if (micBlob) finishAudio = micBlob.arrayBuffer().then(function (ab) { return actx.decodeAudioData(ab); }).then(function (buf) { var bs = actx.createBufferSource(); bs.buffer = buf; bs.connect(dest); bs.start(actx.currentTime + 0.05); }).catch(function () {});
        dest.stream.getAudioTracks().forEach(function (t) { stream.addTrack(t); });
      }
      var mime = ['video/webm;codecs=vp9,opus', 'video/webm;codecs=vp8,opus', 'video/webm', 'video/mp4'].filter(function (m) { return window.MediaRecorder && MediaRecorder.isTypeSupported(m); })[0];
      if (!mime) return reject(new Error('no recorder'));
      var rec = new MediaRecorder(stream, { mimeType: mime, videoBitsPerSecond: 1800000 }), chunks = [];
      rec.ondataavailable = function (e) { if (e.data.size) chunks.push(e.data); };
      rec.onstop = function () { if (actx) actx.close(); resolve(new Blob(chunks, { type: mime.split(';')[0] })); };
      var fn = ANIMS[animKey][1], t0 = null;
      function frame(ts) {
        if (!t0) t0 = ts; var el = ts - t0, p = Math.min(1, el / total), a = fn(p);
        x.setTransform(1, 0, 0, 1, 0, 0); x.fillStyle = bg; x.fillRect(0, 0, W, W);
        x.translate(W / 2 + (a.x || 0) * W / S, W / 2 + (a.y || 0) * W / S); x.rotate(a.r || 0); x.scale((a.s || 1) * (a.sx == null ? 1 : a.sx), a.s || 1);
        x.drawImage(src, -W * 0.45, -W * 0.45, W * 0.9, W * 0.9);
        if (onProgress) onProgress(p);
        if (p < 1) requestAnimationFrame(frame); else setTimeout(function () { finishAudio.then(function () { rec.stop(); }); }, 120);
      }
      rec.start(); requestAnimationFrame(frame);
      }
    });
  }
  function openAnimator(srcCanvas) {
    var o = { anim: 'bounce', sound: 'pop', bg: '#1c1b19', secs: 3, mic: null };
    var pv = h('div', { class: 'mx-pvw' }, preview(srcCanvas)), prog = h('div', { class: 'mx-lbl' }), vid = null, blob = null;
    var as = h('select', { class: 'mx-in', onchange: function () { o.anim = as.value; } }, Object.keys(ANIMS).map(function (k) { return h('option', { value: k }, ANIMS[k][0]); }));
    var ss = h('select', { class: 'mx-in', onchange: function () { o.sound = ss.value; } }, Object.keys(SOUNDS).map(function (k) { return h('option', { value: k, selected: k === 'pop' }, SOUNDS[k][0]); }));
    ss.append(h('option', { value: 'mic' }, T('صوتي (تسجيل)', 'My voice (record)')), h('option', { value: 'file' }, T('ملف صوت من جهازي', 'Audio file')));
    var bg = h('input', { type: 'color', value: o.bg, oninput: function () { o.bg = bg.value; } });
    var secs = h('select', { class: 'mx-in', onchange: function () { o.secs = +secs.value; } }, [2, 3, 4, 5].map(function (n) { return h('option', { value: n, selected: n === 3 }, n + 's'); }));
    var extra = h('div', null), micInfo = h('span', { class: 'mx-lbl' });
    var filein = h('input', { type: 'file', accept: 'audio/*', style: 'display:none', onchange: function () { if (filein.files[0]) { o.mic = filein.files[0]; micInfo.textContent = '✓ ' + filein.files[0].name; } } });
    ss.addEventListener('change', function () {
      extra.replaceChildren();
      if (ss.value === 'file') { extra.append(MX.btn(T('اختار ملف صوت', 'Choose audio'), function () { filein.click(); }, 'sm'), micInfo, filein); }
      if (ss.value === 'mic') {
        var recBtn = MX.btn('🎙️ ' + T('ابدأ التسجيل', 'Start recording'), null, 'sm'), mr = null, ch = [];
        recBtn.onclick = function () {
          if (mr && mr.state === 'recording') { mr.stop(); return; }
          navigator.mediaDevices.getUserMedia({ audio: true }).then(function (st) { ch = []; mr = new MediaRecorder(st); mr.ondataavailable = function (e) { ch.push(e.data); }; mr.onstop = function () { st.getTracks().forEach(function (t) { t.stop(); }); o.mic = new Blob(ch, { type: mr.mimeType }); micInfo.textContent = '✓ ' + T('تم التسجيل', 'Recorded'); recBtn.textContent = '🎙️ ' + T('سجل تاني', 'Record again'); }; mr.start(); recBtn.textContent = '⏹ ' + T('وقف', 'Stop'); setTimeout(function () { if (mr.state === 'recording') mr.stop(); }, 5000); }).catch(function () { MX.toast(T('مفيش إذن للميكروفون', 'Microphone not allowed')); });
        };
        extra.append(recBtn, micInfo);
      }
    });
    var actions = h('div', { class: 'mx-row' });
    var go = MX.btn('▶ ' + T('اعمل المعاينة', 'Render preview'), function () {
      go.disabled = true; prog.textContent = T('جاري التصوير…', 'Rendering…');
      var sk = o.sound === 'mic' || o.sound === 'file' ? 'none' : o.sound;
      renderVideo(srcCanvas, o.anim, sk, o.bg, o.secs, function (p) { prog.textContent = Math.round(p * 100) + '%'; }, (o.sound === 'mic' || o.sound === 'file') ? o.mic : null).then(function (b) {
        blob = b; go.disabled = false; prog.textContent = T('جاهز ', 'Ready ') + (b.size / 1024 | 0) + 'KB';
        vid = h('video', { src: URL.createObjectURL(b), controls: true, autoplay: true, loop: true, playsinline: true, style: 'width:240px;height:240px;border-radius:16px;background:#000' }); pv.replaceChildren(vid);
        actions.replaceChildren(MX.btn('📤 ' + T('ابعته في الشات', 'Send in chat'), function () { var ext = b.type.indexOf('mp4') > -1 ? 'mp4' : 'webm'; if (MX.sendFile(new File([b], 'sticker.' + ext, { type: b.type }), 'media')) { MX.toast(T('اتبعت', 'Sent')); m.close(); if (studio) studio.close(); } }, 'pri'), MX.btn('⬇ ' + T('تحميل', 'Download'), function () { MX.download(b, 'sticker.' + (b.type.indexOf('mp4') > -1 ? 'mp4' : 'webm')); }));
      }).catch(function () { go.disabled = false; prog.textContent = T('المتصفح مش بيدعم التسجيل', 'Recording not supported in this browser'); });
    }, 'pri');
    var m = MX.modal(T('ملصق متحرك بصوت', 'Animated sticker with sound'), h('div', { class: 'mx-col' }, pv, h('div', { class: 'mx-row' }, h('label', { class: 'mx-col' }, h('span', { class: 'mx-lbl' }, T('الحركة', 'Motion')), as), h('label', { class: 'mx-col' }, h('span', { class: 'mx-lbl' }, T('الصوت', 'Sound')), ss), h('label', { class: 'mx-col' }, h('span', { class: 'mx-lbl' }, T('المدة', 'Length')), secs), h('label', { class: 'mx-col' }, h('span', { class: 'mx-lbl' }, T('الخلفية', 'Background')), bg)), extra, h('div', { class: 'mx-row' }, go, prog), actions, h('div', { class: 'mx-lbl' }, T('بيتبعت كفيديو قصير لأن الملصقات العادية صور بس.', 'Sent as a short video, since normal stickers are images only.'))));
  }

  /* ===== studio shell ===== */
  var studio = null;
  MX.openStudio = function (start) {
    if (studio) studio.close();
    var tabs = [['mix', '🧬 ' + T('دمج إيموجي', 'Emoji mixer'), tabMix], ['design', '🎨 ' + T('صمم إيموجي', 'Design emoji'), tabDesign], ['text', '🔤 ' + T('ملصق كلام', 'Text sticker'), tabText], ['photo', '🖼️ ' + T('من صورة', 'From photo'), tabImage], ['lib', '📚 ' + T('مكتبتي', 'My stickers'), tabLib]];
    var body = h('div', { class: 'mx-col' }), bar = h('div', { class: 'mx-et mx-wrap' }), content = h('div', null), libEl = null;
    var actions = h('div', { class: 'mx-row mx-sticky' });
    function show(id) {
      cur = null; content.replaceChildren(); var t = tabs.filter(function (x) { return x[0] === id; })[0]; var el = t[2](); content.append(el); libEl = id === 'lib' ? el : null;
      bar.querySelectorAll('button').forEach(function (b) { b.classList.toggle('on', b.dataset.t === id); });
      actions.style.display = id === 'lib' ? 'none' : 'flex'; MX.set('studio.tab', id);
    }
    tabs.forEach(function (t) { bar.append(h('button', { type: 'button', class: 'mx-b sm', 'data-t': t[0], onclick: function () { show(t[0]); } }, t[1])); });
    function need() { if (!cur) { MX.toast(T('اعمل ملصق الأول', 'Make a sticker first')); return false; } return true; }
    actions.append(
      MX.btn('📤 ' + T('ابعت كملصق', 'Send as sticker'), function () { if (!need()) return; toFile(cur, 'sticker').then(function (f) { if (MX.sendFile(f, 'sticker')) { MX.toast(T('اتبعت كملصق', 'Sent as sticker')); studio.close(); } }); }, 'pri'),
      MX.btn('💾 ' + T('حفظ في مكتبتي', 'Save'), function () { if (!need()) return; var l = lib(); l.unshift({ d: thumb(cur, 320), t: Date.now() }); saveLib(l); MX.toast(T('اتحفظ في مكتبتك', 'Saved to your library')); }),
      MX.btn('🎬 ' + T('حرّكه وضيف صوت', 'Animate + sound'), function () { if (need()) openAnimator(cur); }),
      MX.btn('⬇ PNG', function () { if (need()) MX.canvasBlob(cur).then(function (b) { MX.download(b, 'sticker.png'); }); }),
      MX.btn('📋 ' + T('نسخ', 'Copy'), function () { if (!need()) return; MX.canvasBlob(cur).then(function (b) { try { navigator.clipboard.write([new ClipboardItem({ 'image/png': b })]).then(function () { MX.toast(T('اتنسخ', 'Copied')); }); } catch (e) { MX.toast(T('النسخ مش مدعوم', 'Copy not supported')); } }); }));
    body.append(bar, content, actions);
    studio = MX.modal(T('استوديو الملصقات والإيموجي', 'Sticker & emoji studio'), body, { wide: true, onclose: function () { studio = null; } });
    show(start || MX.get('studio.tab', 'mix'));
  };

  MX.css([
    '.mx-col{display:flex;flex-direction:column;gap:10px}',
    '.mx-pvw{display:flex;align-items:center;justify-content:center;min-height:256px;background:repeating-conic-gradient(#8883 0 25%,#0000 0 50%) 0 0/20px 20px;border-radius:16px}',
    '.mx-pv{width:256px;height:256px;max-width:100%}',
    '.mx-big{font-size:34px;background:var(--muted,#2a2926);border:2px solid transparent;border-radius:18px;width:68px;height:68px;cursor:pointer;font-family:' + FONT + '}',
    '.mx-big.on,.mx-et .mx-b.on{outline:2px solid var(--primary,#d4a84b)}',
    '.mx-sw{width:28px;height:28px;border-radius:50%;border:2px solid #fff6;cursor:pointer}',
    '.mx-lib{display:grid;grid-template-columns:repeat(auto-fill,minmax(88px,1fr));gap:8px}',
    '.mx-lw{position:relative;background:var(--muted,#2a2926);border-radius:14px;padding:4px}',
    '.mx-ls{width:100%;aspect-ratio:1;object-fit:contain;cursor:pointer;display:block}',
    '.mx-del{position:absolute;top:2px;inset-inline-end:2px;background:#000a;color:#fff;border:0;border-radius:50%;width:20px;height:20px;font-size:10px;cursor:pointer}',
    '.mx-sticky{position:sticky;bottom:-14px;background:var(--popover,#1c1b19);padding:8px 0;border-top:1px solid var(--border,#444)}'
  ].join('\n'));

  MX.feature('sticker.mix', 'دمج إيموجيين في ملصق واحد (7 طرق دمج + عشوائي + حد أبيض)', 'Merge two emojis into one sticker (7 blend styles, random, outline)');
  MX.feature('sticker.design', 'مصمم إيموجي جديد: 8 أشكال × 11 عيون × 10 أفواه × حواجب × 13 إكسسوار + ألوان وتدرج وعشوائي', 'New emoji designer: 8 shapes, 11 eyes, 10 mouths, brows, 13 accessories, colors, random');
  MX.feature('sticker.text', 'ملصق كلام (خطوط وألوان وخلفيات، عربي وإنجليزي)', 'Text stickers (fonts, colors, backgrounds)');
  MX.feature('sticker.photo', 'ملصق من صورة بقناع دايرة/نجمة/قلب وحد وكلام', 'Photo to sticker with circle/star/heart mask, outline, caption');
  MX.feature('sticker.send', 'إرسال الملصق مباشرة في الشات المفتوح (بيستخدم رفع الملصقات بتاع الموقع)', 'Send a sticker straight into the open chat');
  MX.feature('sticker.lib', 'مكتبة ملصقاتي: حفظ، إرسال بضغطة، حذف، تصدير واستيراد', 'My stickers library: save, one-tap send, delete, export/import');
  MX.feature('sticker.anim', 'ملصق متحرك بصوت: 8 حركات و12 صوت جاهز، أو صوتك، أو ملف صوت، أو من غير صوت (يتبعت كفيديو)', 'Animated sticker: 8 motions, 12 built-in sounds, your voice, audio file or silent (sent as video)');
  MX.feature('sticker.copy', 'نسخ الملصق كصورة أو تحميله PNG', 'Copy sticker as image or download PNG');
});
window.__mx && window.__mx.module('hub', function (MX) {
  var h = MX.h, T = MX.T;
  MX.tools = []; MX.cmdHooks = [];
  MX.addTool = function (t) { MX.tools.push(t); };
  var GROUPS = function(){ return { chat: T('المحادثة', 'Chat'), emoji: T('إيموجي وملصقات', 'Emoji & stickers'), tools: T('أدوات', 'Tools'), prod: T('إنتاجية', 'Productivity'), privacy: T('الخصوصية', 'Privacy'), look: T('المظهر', 'Appearance'), more: T('المزيد', 'More') }; };

  /* ---- extras hub ---- */
  MX.openHub = function () {
    var body = h('div', { class: 'mx-col' });
    var q = h('input', { class: 'mx-in', placeholder: T('ابحث في الأدوات…', 'Search tools…') });
    var list = h('div', { class: 'mx-col' });
    function render() {
      list.replaceChildren(); var s = q.value.trim().toLowerCase();
      var favs = MX.get('hub.favs', []);
      function tile(t) {
        var on = favs.indexOf(t.id) > -1;
        return h('div', { class: 'mx-hubw' },
          h('button', { type: 'button', class: 'mx-hubb', onclick: function () { m.close(); setTimeout(t.run, 30); } }, h('span', { class: 'mx-hi' }, t.icon), h('span', null, T(t.ar, t.en))),
          h('button', { type: 'button', class: 'mx-fav' + (on ? ' on' : ''), 'aria-label': on ? T('شيل من المفضلة', 'Remove from favorites') : T('ضيف للمفضلة', 'Add to favorites'), onclick: function () { var f = MX.get('hub.favs', []); var i = f.indexOf(t.id); if (i > -1) f.splice(i, 1); else f.push(t.id); MX.set('hub.favs', f); render(); } }, on ? '★' : '☆'));
      }
      var fl = MX.tools.filter(function (t) { return favs.indexOf(t.id) > -1 && (!s || (t.ar + ' ' + t.en).toLowerCase().indexOf(s) > -1); });
      if (fl.length) list.append(h('div', { class: 'mx-sec' }, '★ ' + T('المفضلة', 'Favorites')), h('div', { class: 'mx-hubg' }, fl.map(tile)));
      var GR = GROUPS(); Object.keys(GR).forEach(function (g) {
        var ts = MX.tools.filter(function (t) { return t.group === g && (!s || (t.ar + ' ' + t.en).toLowerCase().indexOf(s) > -1); });
        if (!ts.length) return;
        list.append(h('div', { class: 'mx-sec' }, GR[g]), h('div', { class: 'mx-hubg' }, ts.map(tile)));
      });
    }
    q.addEventListener('input', render); body.append(q, list, h('div', { class: 'mx-lbl' }, T('كل حاجة هنا بتتفتح بالزرار. الاختصارات (زي Ctrl+K) على الكمبيوتر بس، وليها بديل بالضغط.', 'Everything here opens with a button. Keyboard shortcuts (like Ctrl+K) are for computers only and always optional.')));
    var m = MX.modal(T('أدوات Message الإضافية', 'Message extras'), body, { wide: true }); render(); setTimeout(function () { q.focus(); }, 50);
  };
  var dock = h('button', { type: 'button', class: 'mx-dock', title: T('أدوات إضافية (Ctrl+K)', 'Extras (Ctrl+K)'), 'aria-label': T('أدوات إضافية', 'Extras'), onclick: function () { MX.openHub(); } }, '✦');
  document.body.appendChild(dock);
  MX.dock = dock;

  /* ---- command palette (Ctrl+K) ---- */
  function calc(q) {
    if (!/^[0-9+\-*/().,%^\s]+$/.test(q) || !/[0-9]/.test(q) || !/[+\-*/%^]/.test(q)) return null;
    try { var v = Function('"use strict";return (' + q.replace(/,/g, '.').replace(/\^/g, '**').replace(/(\d+(?:\.\d+)?)%/g, '($1/100)') + ')')(); if (typeof v === 'number' && isFinite(v)) return Math.round(v * 1e10) / 1e10; } catch (e) {}
    return null;
  }
  MX.openPalette = function () {
    var inp = h('input', { class: 'mx-in', style: 'width:100%;font-size:16px', placeholder: T('اكتب أمر أو احسب (مثلاً 12*7) أو note: فكرة', 'Type a command, math (12*7) or note: idea'), 'aria-label': 'command' });
    var list = h('div', { class: 'mx-pl', role: 'listbox' }), sel = 0, items = [];
    var m = MX.modal(T('لوحة الأوامر', 'Command palette'), h('div', { class: 'mx-col' }, inp, list));
    function run(i) { var it = items[i]; if (!it) return; m.close(); setTimeout(it.run, 30); }
    function render() {
      var s = inp.value.trim(), ls = s.toLowerCase(); items = [];
      var c = calc(s); if (c !== null) items.push({ icon: '🧮', label: s + ' = ' + c, run: function () { MX.insert(String(c)) || navigator.clipboard && navigator.clipboard.writeText(String(c)); MX.toast(T('اتحط الناتج', 'Result inserted')); } });
      MX.cmdHooks.forEach(function (fn) { try { (fn(s, ls) || []).forEach(function (x) { items.push(x); }); } catch (e) {} });
      MX.tools.forEach(function (t) { if (!ls || (t.ar + ' ' + t.en).toLowerCase().indexOf(ls) > -1) items.push({ icon: t.icon, label: T(t.ar, t.en), run: t.run }); });
      items = items.slice(0, 40); sel = Math.min(sel, Math.max(0, items.length - 1));
      list.replaceChildren.apply(list, items.map(function (it, i) { return h('button', { type: 'button', class: 'mx-pi' + (i === sel ? ' on' : ''), role: 'option', onclick: function () { run(i); }, onmousemove: function () { sel = i; mark(); } }, h('span', { class: 'mx-hi' }, it.icon), h('span', null, it.label)); }));
      if (!items.length) list.append(h('div', { class: 'mx-lbl', style: 'padding:14px' }, T('مفيش نتايج', 'No results')));
    }
    function mark() { list.querySelectorAll('.mx-pi').forEach(function (b, i) { b.classList.toggle('on', i === sel); }); var on = list.querySelector('.mx-pi.on'); if (on) on.scrollIntoView({ block: 'nearest' }); }
    inp.addEventListener('input', function () { sel = 0; render(); });
    inp.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowDown') { e.preventDefault(); sel = Math.min(items.length - 1, sel + 1); mark(); }
      else if (e.key === 'ArrowUp') { e.preventDefault(); sel = Math.max(0, sel - 1); mark(); }
      else if (e.key === 'Enter') { e.preventDefault(); run(sel); }
    });
    render(); setTimeout(function () { inp.focus(); }, 40);
  };
  document.addEventListener('keydown', function (e) {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); if (!document.querySelector('.mx-ov')) MX.openPalette(); }
  });

  /* ---- shortcuts help ---- */
  MX.openKeys = function () {
    var rows = MX.keys || [];
    MX.modal(T('اختصارات لوحة المفاتيح', 'Keyboard shortcuts'), h('div', { class: 'mx-col' }, h('div', { class: 'mx-lbl' }, T('على الكمبيوتر بس. كل ميزة ليها زرار بديل في قائمة ✦.', 'Computer only. Every feature also has a button in the ✦ menu.')), rows.map(function (r) { return h('div', { class: 'mx-row', style: 'justify-content:space-between;border-bottom:1px solid var(--border,#444);padding:6px 0' }, h('span', null, T(r[1], r[2])), h('kbd', { class: 'mx-kbd' }, r[0])); })));
  };
  MX.keys = [['Ctrl+K', 'لوحة الأوامر', 'Command palette'], ['Ctrl+E', 'إيموجي', 'Emoji picker'], ['Ctrl+F', 'بحث داخل المحادثة', 'Search in chat'], ['Ctrl+/', 'الاختصارات', 'Shortcuts'], ['Alt+S', 'استوديو الملصقات', 'Sticker studio'], ['Alt+L', 'قفل التطبيق', 'Lock app'], ['Alt+H', 'إخفاء فوري', 'Panic hide'], ['Esc', 'إغلاق أي نافذة', 'Close dialog']];
  document.addEventListener('keydown', function (e) {
    var tag = (e.target && e.target.tagName) || '';
    if ((e.ctrlKey || e.metaKey) && e.key === '/') { e.preventDefault(); MX.openKeys(); }
    if (e.altKey && e.key.toLowerCase() === 's' && !document.querySelector('.mx-ov')) { e.preventDefault(); MX.openStudio(); }
  });
  MX.addTool({ id: 'studio', group: 'emoji', icon: '✨', ar: 'استوديو الملصقات والإيموجي', en: 'Sticker & emoji studio', run: function () { MX.openStudio(); } });
  MX.addTool({ id: 'emoji', group: 'emoji', icon: '😊', ar: 'لوحة الإيموجي', en: 'Emoji picker', run: function () { MX.openPicker(function (e) { MX.insert(e); }); } });
  MX.addTool({ id: 'mix', group: 'emoji', icon: '🧬', ar: 'دمج إيموجي', en: 'Emoji mixer', run: function () { MX.openStudio('mix'); } });
  MX.addTool({ id: 'design', group: 'emoji', icon: '🎨', ar: 'صمم إيموجي جديد', en: 'Design a new emoji', run: function () { MX.openStudio('design'); } });
  MX.addTool({ id: 'mylib', group: 'emoji', icon: '📚', ar: 'مكتبة ملصقاتي', en: 'My stickers', run: function () { MX.openStudio('lib'); } });
  MX.addTool({ id: 'keys', group: 'more', icon: '⌨️', ar: 'اختصارات لوحة المفاتيح', en: 'Keyboard shortcuts', run: function () { MX.openKeys(); } });

  MX.css([
    '.mx-dock{position:fixed;left:0;top:46%;z-index:2147483000;width:22px;height:54px;border:1px solid var(--border,#444);border-inline-start:0;border-radius:0 14px 14px 0;background:var(--popover,#222);color:var(--primary,#d4a84b);font-size:13px;cursor:pointer;opacity:.45;transition:.2s;padding:0}',
    '@media (pointer:coarse){.mx-dock{width:20px;height:56px;opacity:.55}}','.mx-dock:hover,.mx-dock:focus-visible{opacity:1;width:30px}',
    '.mx-hubg{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));grid-auto-rows:1fr;gap:8px}@media (min-width:640px){.mx-hubg{grid-template-columns:repeat(3,minmax(0,1fr))}}',
    '.mx-hubb{min-height:54px;line-height:1.3;display:flex;align-items:center;gap:8px;background:var(--muted,#2a2926);color:inherit;border:1px solid var(--border,#444);border-radius:14px;padding:10px 12px;cursor:pointer;font-size:13px;font-family:inherit;text-align:start}',
    '.mx-hubw{position:relative;display:flex}.mx-hubw .mx-hubb{flex:1;min-width:0;padding-inline-end:30px}.mx-fav{position:absolute;top:50%;transform:translateY(-50%);inset-inline-end:6px;background:none;border:0;color:var(--muted-foreground,#999);font-size:16px;cursor:pointer;width:28px;height:28px;padding:0}.mx-fav.on{color:var(--primary,#d4a84b)}.mx-hubb:hover{border-color:var(--primary,#d4a84b)}.mx-hi{font-size:18px;flex:none}',
    '.mx-pl{display:flex;flex-direction:column;gap:2px;max-height:50dvh;overflow:auto}',
    '.mx-pi{display:flex;align-items:center;gap:10px;background:none;border:0;color:inherit;padding:9px 10px;border-radius:12px;cursor:pointer;font-size:14px;font-family:inherit;text-align:start}',
    '.mx-pi.on{background:var(--accent,#333)}',
    '.mx-kbd{background:var(--muted,#2a2926);border:1px solid var(--border,#444);border-radius:6px;padding:2px 8px;font-size:12px;font-family:monospace;direction:ltr}'
  ].join('\n'));

  MX.feature('hub.menu', 'قائمة "أدوات Message" (زرار ✦ على حافة الشاشة) فيها كل الإضافات ببحث', 'Extras hub (✦ edge button) with searchable list of all add-ons');
  MX.feature('hub.palette', 'لوحة أوامر Ctrl+K: تفتح أي أداة، وتحسب (مثلاً 12*7) وتدخل الناتج', 'Command palette (Ctrl+K) with built-in calculator');
  MX.feature('hub.keys', 'نافذة اختصارات لوحة المفاتيح (Ctrl+/) واختصار Alt+S للملصقات', 'Shortcuts help (Ctrl+/) and Alt+S for the sticker studio');
});
window.__mx && window.__mx.module('chat', function (MX) {
  var h = MX.h, T = MX.T;
  var isAr = function (s) { return /[\u0600-\u06FF]/.test(s); };
  function msgs() { return MX.$$('li[id^=message-]'); }
  function info(li) {
    var b = li.querySelector('[data-message-bubble]'), p = li.querySelector('.chat-message-text'), tm = li.querySelector('time');
    var mine = /justify-end/.test(li.className);
    var txt = p ? p.textContent.trim() : '';
    var raw = b ? b.textContent.replace(tm ? tm.textContent : '', '').trim() : '';
    return { id: li.id, li: li, mine: mine, text: txt, attach: !txt && raw ? '[' + raw + ']' : (!txt && b && b.querySelector('img,video,audio') ? '[media]' : ''), time: tm ? tm.getAttribute('datetime') : '', timeTxt: tm ? tm.textContent.trim() : '' };
  }
  MX.msgInfo = info;

  /* ===== in-chat search (CSS highlight API, no DOM changes) ===== */
  var bar = null, ranges = [], cur = 0;
  var hl = window.CSS && CSS.highlights;
  function clearHL() { if (hl) { hl.delete('mx-find'); hl.delete('mx-find-cur'); } ranges = []; }
  function run(q, cnt) {
    clearHL(); cur = 0; if (!q) { cnt.textContent = ''; return; }
    var ql = q.toLowerCase();
    MX.$$('.chat-message-text').forEach(function (p) {
      var w = document.createTreeWalker(p, NodeFilter.SHOW_TEXT), n;
      while ((n = w.nextNode())) {
        var t = n.nodeValue.toLowerCase(), i = 0;
        while ((i = t.indexOf(ql, i)) > -1) { var r = new Range(); r.setStart(n, i); r.setEnd(n, i + ql.length); ranges.push(r); i += ql.length; }
      }
    });
    if (hl && ranges.length) hl.set('mx-find', new Highlight(...ranges));
    ranges.length ? (cur = ranges.length - 1, show(cnt)) : (cnt.textContent = T('مفيش نتايج', 'No results'));
  }
  function show(cnt) {
    if (!ranges.length) return; var r = ranges[cur];
    if (hl) hl.set('mx-find-cur', new Highlight(r));
    var el = r.startContainer.parentElement; if (el) el.scrollIntoView({ block: 'center', behavior: 'smooth' });
    cnt.textContent = (cur + 1) + ' / ' + ranges.length;
  }
  MX.openSearch = function () {
    if (!MX.$('[role=log]')) { MX.toast(T('افتح محادثة الأول', 'Open a chat first')); return; }
    if (bar) { bar.q.focus(); bar.q.select(); return; }
    var q = h('input', { class: 'mx-in', placeholder: T('ابحث في المحادثة…', 'Search this chat…'), style: 'flex:1;min-width:0' }), cnt = h('span', { class: 'mx-lbl', style: 'min-width:56px;text-align:center' });
    var go = function (d) { if (!ranges.length) return; cur = (cur + d + ranges.length) % ranges.length; show(cnt); };
    var el = h('div', { class: 'mx-sbar' }, q, cnt, h('button', { type: 'button', class: 'mx-b sm', 'aria-label': 'prev', onclick: function () { go(-1); } }, '▲'), h('button', { type: 'button', class: 'mx-b sm', 'aria-label': 'next', onclick: function () { go(1); } }, '▼'), h('button', { type: 'button', class: 'mx-b sm', 'aria-label': 'close', onclick: close }));
    el.lastChild.textContent = '✕';
    function close() { clearHL(); el.remove(); bar = null; }
    q.addEventListener('input', function () { run(q.value.trim(), cnt); });
    q.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); go(e.shiftKey ? 1 : -1); } if (e.key === 'Escape') close(); });
    document.body.appendChild(el); bar = { q: q, close: close }; q.focus();
  };
  document.addEventListener('keydown', function (e) {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'f' && MX.$('[role=log]') && MX.get('search.hijack', true)) { e.preventDefault(); MX.openSearch(); }
  });
  MX.addTool({ id: 'search', group: 'chat', icon: '🔎', ar: 'بحث داخل المحادثة', en: 'Search in this chat', run: MX.openSearch });

  /* ===== per-message tools ===== */
  var tb = null, tbFor = null, tbTimer = 0;
  function speak(text) {
    if (!window.speechSynthesis) { MX.toast(T('القراءة الصوتية مش مدعومة', 'Speech not supported')); return; }
    speechSynthesis.cancel(); var u = new SpeechSynthesisUtterance(text); u.lang = isAr(text) ? 'ar-EG' : 'en-US'; u.rate = MX.get('tts.rate', 1);
    var v = speechSynthesis.getVoices().filter(function (x) { return x.lang.toLowerCase().indexOf(u.lang.slice(0, 2)) === 0; })[0]; if (v) u.voice = v;
    speechSynthesis.speak(u);
  }
  MX.speak = speak;
  function bookmark(i) {
    var l = MX.get('bookmarks', []);
    if (l.some(function (b) { return b.key === i.id + '|' + MX.chatName(); })) { MX.toast(T('متحفوظة قبل كده', 'Already saved')); return; }
    l.unshift({ key: i.id + '|' + MX.chatName(), text: i.text || i.attach, chat: MX.chatName(), mine: i.mine, time: i.time, saved: Date.now() }); MX.set('bookmarks', l.slice(0, 300)); MX.toast('⭐ ' + T('اتحفظت في المفضلة', 'Saved to bookmarks'));
  }
  function copyText(t) { try { if (MX.tpl && MX.get('clipOn', true)) MX.tpl.addClip(t); } catch (e) {} try { navigator.clipboard.writeText(t).then(function () { MX.toast(T('اتنسخ', 'Copied')); }); } catch (e) { MX.toast(T('النسخ مش مدعوم', 'Copy not supported')); } }
  function translateUrl(t) { return 'https://translate.google.com/?sl=auto&tl=' + (isAr(t) ? 'en' : 'ar') + '&op=translate&text=' + encodeURIComponent(t.slice(0, 1500)); }
  MX.msgActions = MX.msgActions || [];
  MX.openMsgSheet = function (li) {
    var i = info(li), t = i.text; var words = t ? t.split(/\s+/).filter(Boolean).length : 0;
    var rows = [];
    if (t) {
      rows.push(MX.btn('📋 ' + T('نسخ النص', 'Copy text'), function () { copyText(t); }));
      rows.push(MX.btn('🔊 ' + T('اقرأه بصوت', 'Read aloud'), function () { speak(t); }));
      rows.push(MX.btn('🛑 ' + T('وقف القراءة', 'Stop'), function () { window.speechSynthesis && speechSynthesis.cancel(); }));
      rows.push(MX.btn('🌐 ' + T('ترجمة (جوجل)', 'Translate (Google)'), function () { window.open(translateUrl(t), '_blank', 'noopener'); }));
      rows.push(MX.btn('💬 ' + T('اقتبس في الرد', 'Quote in reply'), function () { m.close(); MX.insert('« ' + t.slice(0, 300) + ' »\n'); }));
      rows.push(MX.btn('🔗 ' + T('استخرج الروابط', 'Extract links'), function () { var u = t.match(/https?:\/\/[^\s]+/g); if (!u) return MX.toast(T('مفيش روابط', 'No links')); copyText(u.join('\n')); }));
      rows.push(MX.btn('🔢 ' + T('استخرج الأرقام', 'Extract numbers'), function () { var u = t.match(/[+]?\d[\d\s\-]{5,}\d/g); if (!u) return MX.toast(T('مفيش أرقام', 'No numbers')); copyText(u.join('\n')); }));
    }
    rows.push(MX.btn('⭐ ' + T('احفظ في المفضلة', 'Bookmark'), function () { bookmark(i); }));
    (MX.msgActions || []).forEach(function (a) { rows.push(MX.btn(a.icon + ' ' + a.label(), function () { a.run(i, function () { m.close(); }); })); });
    var m = MX.modal(T('أدوات الرسالة', 'Message tools'), h('div', { class: 'mx-col' },
      h('div', { class: 'mx-quote', dir: 'auto' }, t || i.attach || T('(رسالة بدون نص)', '(no text)')),
      h('div', { class: 'mx-lbl' }, (i.mine ? T('أنا', 'Me') : MX.chatName()) + ' · ' + i.timeTxt + (t ? ' · ' + t.length + ' ' + T('حرف', 'chars') + ' · ' + words + ' ' + T('كلمة', 'words') : '')),
      h('div', { class: 'mx-row' }, rows)));
  };
  /* hover toolbar (desktop) */
  function hideTb() { if (tb) { tb.remove(); tb = null; tbFor = null; } }
  document.addEventListener('mouseover', function (e) {
    if (!MX.get('msg.hover', true)) return;
    var b = e.target.closest && e.target.closest('[data-message-bubble]');
    if (e.target.closest && e.target.closest('.mx-tb')) { clearTimeout(tbTimer); return; }
    if (!b) { clearTimeout(tbTimer); tbTimer = setTimeout(hideTb, 400); return; }
    clearTimeout(tbTimer); if (tbFor === b) return; hideTb(); tbFor = b;
    var li = b.closest('li'); var r = b.getBoundingClientRect(); if (!li) return;
    tb = h('div', { class: 'mx-tb', style: 'top:' + Math.max(60, r.top - 30) + 'px;' + (/justify-end/.test(li.className) ? 'left:' + Math.max(4, r.left) + 'px' : 'left:' + Math.max(4, r.right - 150) + 'px') },
      h('button', { type: 'button', title: T('أدوات الرسالة', 'Message tools'), onclick: function () { MX.openMsgSheet(li); } }, '⋯'),
      h('button', { type: 'button', title: T('اقرأ', 'Read aloud'), onclick: function () { var t = info(li).text; if (t) speak(t); } }, '🔊'),
      h('button', { type: 'button', title: T('نسخ', 'Copy'), onclick: function () { var t = info(li).text; if (t) copyText(t); } }, '📋'),
      h('button', { type: 'button', title: T('مفضلة', 'Bookmark'), onclick: function () { bookmark(info(li)); } }, '⭐'));
    document.body.appendChild(tb);
  });
  window.addEventListener('scroll', hideTb, true);
  /* pick mode (touch friendly) */
  var pick = false, pickBar = null;
  function endPick() { pick = false; document.documentElement.classList.remove('mx-pick'); if (pickBar) { pickBar.remove(); pickBar = null; } }
  MX.pickMessage = function () {
    if (!MX.$('[role=log]')) return MX.toast(T('افتح محادثة الأول', 'Open a chat first'));
    pick = true; document.documentElement.classList.add('mx-pick');
    pickBar = h('div', { class: 'mx-pickbar' }, T('اضغط على أي رسالة لفتح أدواتها', 'Tap any message to open its tools'), h('button', { type: 'button', class: 'mx-b sm', onclick: endPick }, T('إلغاء', 'Cancel'))); document.body.appendChild(pickBar);
  };
  document.addEventListener('click', function (e) {
    if (!pick) return; var b = e.target.closest && e.target.closest('[data-message-bubble]'); if (!b) return;
    e.preventDefault(); e.stopPropagation(); var li = b.closest('li'); endPick(); MX.openMsgSheet(li);
  }, true);
  MX.addTool({ id: 'pick', group: 'chat', icon: '👆', ar: 'أدوات رسالة (اختار رسالة)', en: 'Message tools (pick a message)', run: MX.pickMessage });
  MX.addTool({ id: 'lastmsg', group: 'chat', icon: '🔊', ar: 'اقرأ آخر رسالة بصوت', en: 'Read the last message aloud', run: function () { var l = msgs().map(info).filter(function (x) { return x.text; }).pop(); if (l) speak(l.text); else MX.toast(T('مفيش رسايل', 'No messages')); } });

  /* ===== bookmarks viewer ===== */
  MX.openBookmarks = function () {
    var body = h('div', { class: 'mx-col' }), q = h('input', { class: 'mx-in', placeholder: T('ابحث في المفضلة…', 'Search bookmarks…') }), list = h('div', { class: 'mx-col' });
    function render() {
      var s = q.value.trim().toLowerCase(), l = MX.get('bookmarks', []).filter(function (b) { return !s || (b.text + b.chat).toLowerCase().indexOf(s) > -1; });
      list.replaceChildren(); if (!l.length) list.append(h('div', { class: 'mx-lbl', style: 'padding:20px;text-align:center' }, T('مفيش رسايل مفضلة. افتح أدوات الرسالة واختار ⭐', 'No bookmarks yet. Use message tools and tap ⭐')));
      l.forEach(function (b) {
        list.append(h('div', { class: 'mx-bm' }, h('div', { dir: 'auto' }, b.text), h('div', { class: 'mx-lbl' }, b.chat + ' · ' + (b.time ? new Date(b.time).toLocaleString() : '')), h('div', { class: 'mx-row' },
          MX.btn(T('نسخ', 'Copy'), function () { copyText(b.text); }, 'sm'), MX.btn(T('حذف', 'Delete'), function () { MX.set('bookmarks', MX.get('bookmarks', []).filter(function (x) { return x !== b && x.key !== b.key; })); render(); }, 'sm'))));
      });
    }
    q.addEventListener('input', render); body.append(q, list, MX.btn(T('تصدير JSON', 'Export JSON'), function () { MX.download(new Blob([JSON.stringify(MX.get('bookmarks', []), null, 2)], { type: 'application/json' }), 'message-bookmarks.json'); }, 'sm'));
    MX.modal(T('الرسايل المفضلة', 'Bookmarked messages'), body); render();
  };
  MX.addTool({ id: 'bookmarks', group: 'chat', icon: '⭐', ar: 'الرسايل المفضلة', en: 'Bookmarked messages', run: MX.openBookmarks });

  /* ===== export chat ===== */
  function collect() {
    var out = [], day = '';
    MX.$$('[role=log] ol > li').forEach(function (li) {
      if (!li.id) { var d = li.textContent.trim(); if (d) day = d; return; }
      var i = info(li); out.push({ day: day, from: i.mine ? T('أنا', 'Me') : MX.chatName(), time: i.time, timeTxt: i.timeTxt, text: i.text || i.attach });
    });
    return out;
  }
  MX.openExport = function () {
    if (!MX.$('[role=log]')) return MX.toast(T('افتح محادثة الأول', 'Open a chat first'));
    var rows = collect(), name = (MX.chatName() || 'chat').replace(/[^\w\u0600-\u06FF]+/g, '_');
    var esc = function (s) { return s.replace(/[&<>]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]; }); };
    var txt = function () { var d = ''; return rows.map(function (r) { var hd = r.day !== d ? '\n== ' + r.day + ' ==\n' : ''; d = r.day; return hd + '[' + r.timeTxt + '] ' + r.from + ': ' + r.text; }).join('\n'); };
    var html = function () { return '<!doctype html><meta charset=utf-8><title>' + esc(MX.chatName()) + '</title><style>body{font-family:system-ui,Tahoma;max-width:640px;margin:20px auto;background:#111;color:#eee}.m{margin:6px 0;padding:8px 12px;border-radius:12px;background:#222;white-space:pre-wrap}.me{background:#3a3220;margin-inline-start:60px}.t{font-size:11px;opacity:.6}</style><h2>' + esc(MX.chatName()) + '</h2>' + rows.map(function (r) { return '<div class="m' + (r.from === T('أنا', 'Me') ? ' me' : '') + '"><div>' + esc(r.text) + '</div><div class="t">' + esc(r.from + ' · ' + r.day + ' ' + r.timeTxt) + '</div></div>'; }).join('') + '</div>'; };
    MX.modal(T('تصدير المحادثة', 'Export chat'), h('div', { class: 'mx-col' },
      h('div', { class: 'mx-lbl' }, T('بيصدّر الرسايل المحمّلة على الشاشة (' + rows.length + ' رسالة). اسحب لفوق عشان تحمّل أقدم لو عايز.', 'Exports the messages loaded on screen (' + rows.length + '). Scroll up first to load older ones.')),
      h('div', { class: 'mx-row' },
        MX.btn('TXT', function () { MX.download(new Blob([txt()], { type: 'text/plain' }), name + '.txt'); }),
        MX.btn('HTML', function () { MX.download(new Blob([html()], { type: 'text/html' }), name + '.html'); }),
        MX.btn('JSON', function () { MX.download(new Blob([JSON.stringify(rows, null, 2)], { type: 'application/json' }), name + '.json'); }),
        MX.btn(T('نسخ كنص', 'Copy as text'), function () { copyText(txt()); }),
        MX.btn(T('طباعة', 'Print'), function () { var w = window.open('', '_blank'); if (w) { w.document.write(html()); w.document.close(); w.focus(); w.print(); } }))));
  };
  MX.addTool({ id: 'export', group: 'chat', icon: '📤', ar: 'تصدير المحادثة', en: 'Export chat', run: MX.openExport });

  /* ===== snippets (quick replies) ===== */
  MX.openSnippets = function () {
    var list = h('div', { class: 'mx-col' }), k = h('input', { class: 'mx-in', placeholder: T('الاسم المختصر (مثلاً: شكرا)', 'Short name (e.g. thanks)'), maxlength: 20 }), v = h('textarea', { class: 'mx-in', rows: 2, placeholder: T('النص الكامل ({date} {time} {chat} متاحة)', 'Full text ({date} {time} {chat} available)') });
    function render() {
      list.replaceChildren(); var l = MX.get('snippets', []);
      if (!l.length) list.append(h('div', { class: 'mx-lbl' }, T('مفيش ردود جاهزة لسه. اكتب اسم ونص واضغط إضافة. بعدها اكتب /الاسم + مسافة في الشات.', 'No snippets yet. Add one, then type /name + space in the chat.')));
      l.forEach(function (s, i) { list.append(h('div', { class: 'mx-bm' }, h('b', null, '/' + s.k), h('div', { dir: 'auto' }, s.v), h('div', { class: 'mx-row' }, MX.btn(T('أدخل', 'Insert'), function () { MX.insert(MX.vars(s.v)); }, 'sm'), MX.btn(T('حذف', 'Delete'), function () { var a = MX.get('snippets', []); a.splice(i, 1); MX.set('snippets', a); render(); }, 'sm')))); });
    }
    var add = MX.btn(T('إضافة', 'Add'), function () { var key = k.value.trim().replace(/^\//, '').replace(/\s+/g, '_'), val = v.value; if (!key || !val.trim()) return MX.toast(T('اكتب الاسم والنص', 'Enter name and text')); var a = MX.get('snippets', []).filter(function (x) { return x.k !== key; }); a.unshift({ k: key, v: val }); MX.set('snippets', a); k.value = v.value = ''; render(); }, 'pri');
    MX.modal(T('ردود جاهزة', 'Quick replies'), h('div', { class: 'mx-col' }, k, v, add, list)); render();
  };
  MX.addTool({ id: 'snippets', group: 'chat', icon: '⚡', ar: 'ردود جاهزة', en: 'Quick replies', run: MX.openSnippets });
  MX.cmdHooks.push(function (s, ls) { return MX.get('snippets', []).filter(function (x) { return ls && (x.k.toLowerCase().indexOf(ls) > -1); }).slice(0, 5).map(function (x) { return { icon: '⚡', label: '/' + x.k + ' · ' + x.v.slice(0, 40), run: function () { MX.insert(MX.vars(x.v)); } }; }); });

  /* ===== text styles ===== */
  function mapChars(s, up, lo, dg) { return Array.from(s).map(function (c) { var n = c.codePointAt(0); if (n >= 65 && n <= 90 && up) return String.fromCodePoint(up + n - 65); if (n >= 97 && n <= 122 && lo) return String.fromCodePoint(lo + n - 97); if (n >= 48 && n <= 57 && dg) return String.fromCodePoint(dg + n - 48); return c; }).join(''); }
  var FLIP = { a: 'ɐ', b: 'q', c: 'ɔ', d: 'p', e: 'ǝ', f: 'ɟ', g: 'ƃ', h: 'ɥ', i: 'ᴉ', j: 'ɾ', k: 'ʞ', l: 'l', m: 'ɯ', n: 'u', o: 'o', p: 'd', q: 'b', r: 'ɹ', s: 's', t: 'ʇ', u: 'n', v: 'ʌ', w: 'ʍ', x: 'x', y: 'ʎ', z: 'z', '?': '¿', '!': '¡', '.': '˙', ',': "'" };
  var SC = { a: 'ᴀ', b: 'ʙ', c: 'ᴄ', d: 'ᴅ', e: 'ᴇ', f: 'ꜰ', g: 'ɢ', h: 'ʜ', i: 'ɪ', j: 'ᴊ', k: 'ᴋ', l: 'ʟ', m: 'ᴍ', n: 'ɴ', o: 'ᴏ', p: 'ᴘ', q: 'ǫ', r: 'ʀ', s: 'ꜱ', t: 'ᴛ', u: 'ᴜ', v: 'ᴠ', w: 'ᴡ', x: 'x', y: 'ʏ', z: 'ᴢ' };
  var STYLES = [
    [T('عريض', 'Bold'), function (s) { return mapChars(s, 0x1D400, 0x1D41A, 0x1D7CE); }],
    [T('مائل', 'Italic'), function (s) { return mapChars(s, 0x1D434, 0x1D44E, 0); }],
    [T('عريض مائل', 'Bold italic'), function (s) { return mapChars(s, 0x1D468, 0x1D482, 0); }],
    [T('خط يد', 'Script'), function (s) { return mapChars(s, 0x1D4D0, 0x1D4EA, 0); }],
    [T('مزدوج', 'Double-struck'), function (s) { return mapChars(s, 0x1D538, 0x1D552, 0x1D7D8); }],
    [T('آلة كاتبة', 'Monospace'), function (s) { return mapChars(s, 0x1D670, 0x1D68A, 0x1D7F6); }],
    [T('دوائر', 'Circled'), function (s) { return mapChars(s, 0x24B6, 0x24D0, 0).replace(/[1-9]/g, function (d) { return String.fromCodePoint(0x2460 + (+d) - 1); }); }],
    [T('كابس صغيرة', 'Small caps'), function (s) { return Array.from(s.toLowerCase()).map(function (c) { return SC[c] || c; }).join(''); }],
    [T('مشطوب', 'Strikethrough'), function (s) { return Array.from(s).map(function (c) { return c === ' ' ? c : c + '\u0336'; }).join(''); }],
    [T('تحته خط', 'Underline'), function (s) { return Array.from(s).map(function (c) { return c === ' ' ? c : c + '\u0332'; }).join(''); }],
    [T('مقلوب', 'Upside down'), function (s) { return Array.from(s.toLowerCase()).reverse().map(function (c) { return FLIP[c] || c; }).join(''); }],
    [T('معكوس', 'Reversed'), function (s) { return Array.from(s).reverse().join(''); }],
    [T('متباعد', 'Spaced'), function (s) { return Array.from(s).join(' '); }],
    [T('تطويل عربي (كشيدة)', 'Arabic kashida'), function (s) { return s.replace(/([\u0628\u062A\u062B\u062C\u062D\u062E\u0633\u0634\u0635\u0636\u0637\u0638\u0639\u063A\u0641\u0642\u0643\u0644\u0645\u0646\u0647\u064A\u0626])(?=[\u0621-\u064A])/g, '$1\u0640\u0640'); }]
  ];
  MX.textStyles = STYLES;
  MX.openStyles = function () {
    var ta = MX.composer(); var inp = h('textarea', { class: 'mx-in', rows: 2, placeholder: T('اكتب النص هنا', 'Type text here') }); inp.value = ta ? ta.value : '';
    var out = h('div', { class: 'mx-col' });
    function render() { out.replaceChildren(); var s = inp.value || T('مرحبا Hello', 'Hello 123'); STYLES.forEach(function (st) { var r = st[1](s); out.append(h('div', { class: 'mx-bm' }, h('div', { class: 'mx-lbl' }, st[0]), h('div', { dir: 'auto', style: 'font-size:16px;word-break:break-word' }, r), h('div', { class: 'mx-row' }, MX.btn(T('أدخل في الشات', 'Insert in chat'), function () { if (ta && ta.value === inp.value) MX.setText(r, r.length); else MX.insert(r); }, 'sm'), MX.btn(T('نسخ', 'Copy'), function () { copyText(r); }, 'sm')))); }); }
    inp.addEventListener('input', render); MX.modal(T('أنماط الكتابة', 'Text styles'), h('div', { class: 'mx-col' }, inp, out)); render();
  };
  MX.addTool({ id: 'styles', group: 'tools', icon: '🔤', ar: 'أنماط الكتابة', en: 'Text styles', run: MX.openStyles });

  MX.css([
    '::highlight(mx-find){background:#ffd54a88;color:inherit}',
    '::highlight(mx-find-cur){background:#ff9800;color:#000}',
    '.mx-sbar{position:fixed;top:8px;left:50%;transform:translateX(-50%);z-index:2147483200;display:flex;align-items:center;gap:6px;background:var(--popover,#222);border:1px solid var(--border,#444);border-radius:999px;padding:6px 10px;box-shadow:0 8px 28px #0008;width:min(440px,94vw)}',
    '.mx-tb{position:fixed;z-index:2147483100;display:flex;gap:2px;background:var(--popover,#222);border:1px solid var(--border,#444);border-radius:999px;padding:2px 4px;box-shadow:0 4px 16px #0007}',
    '.mx-tb button{background:none;border:0;cursor:pointer;font-size:14px;padding:3px 7px;border-radius:999px;color:inherit}.mx-tb button:hover{background:var(--accent,#333)}',
    '.mx-pick [data-message-bubble]{outline:2px dashed var(--primary,#d4a84b);cursor:pointer}',
    '.mx-pickbar{position:fixed;bottom:84px;left:50%;transform:translateX(-50%);z-index:2147483300;background:var(--popover,#222);border:1px solid var(--primary,#d4a84b);border-radius:999px;padding:8px 14px;display:flex;gap:10px;align-items:center;font-size:13px}',
    '.mx-quote{background:var(--muted,#2a2926);border-inline-start:3px solid var(--primary,#d4a84b);padding:10px 12px;border-radius:10px;max-height:30dvh;overflow:auto;white-space:pre-wrap;word-break:break-word}',
    '.mx-bm{background:var(--muted,#2a2926);border-radius:14px;padding:10px 12px;display:flex;flex-direction:column;gap:6px}'
  ].join('\n'));

  MX.feature('chat.search', 'بحث داخل المحادثة (Ctrl+F) بتظليل النتايج والتنقل بينها', 'In-chat search (Ctrl+F) with highlighted matches and next/prev');
  MX.feature('msg.hover', 'شريط أدوات يظهر فوق الرسالة (قراءة صوتية، نسخ، مفضلة، المزيد)', 'Hover toolbar on messages (read aloud, copy, bookmark, more)');
  MX.feature('msg.sheet', 'أدوات الرسالة: نسخ، قراءة صوتية، ترجمة، اقتباس، استخراج الروابط والأرقام، إحصائيات الرسالة', 'Message tools: copy, read aloud, translate, quote, extract links/numbers, stats');
  MX.feature('msg.pick', 'وضع "اختار رسالة" مناسب للموبايل', 'Pick-a-message mode for touch screens');
  MX.feature('msg.tts', 'قراءة الرسايل بصوت (عربي أو إنجليزي تلقائي)', 'Read messages aloud (auto Arabic/English)');
  MX.feature('msg.bookmarks', 'مفضلة الرسايل مع بحث وتصدير', 'Bookmarked messages with search and export');
  MX.feature('chat.export', 'تصدير المحادثة TXT / HTML / JSON / نسخ / طباعة', 'Export chat as TXT / HTML / JSON / copy / print');
  MX.feature('snippets.vars', 'متغيرات في الردود الجاهزة: {date} {time} {day} {hijri} {chat} بتتبدل وقت الكتابة', 'Variables in quick replies: {date} {time} {day} {hijri} {chat} are filled in when used');
  MX.feature('snippets', 'ردود جاهزة: احفظ نص واكتب /اسم + مسافة لتوسيعه', 'Quick replies: save text, type /name + space to expand');
  MX.feature('text.styles', '14 نمط كتابة (عريض، مائل، مشطوب، مقلوب، دوائر، كشيدة عربي…)', '14 text styles (bold, italic, strike, flipped, circled, Arabic kashida…)');
});
window.__mx && window.__mx.module('privacy', function (MX) {
  var h = MX.h, T = MX.T;
  MX.css([
    '.mx-lock{position:fixed;inset:0;z-index:2147483640;background:var(--background,#111);color:var(--foreground,#eee);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px;font-family:inherit;padding:20px;text-align:center}',
    '.mx-lock .pin{display:flex;gap:10px;direction:ltr}.mx-lock .pin i{width:14px;height:14px;border-radius:50%;border:2px solid var(--primary,#d4a84b)}.mx-lock .pin i.f{background:var(--primary,#d4a84b)}',
    '.mx-pad{display:grid;grid-template-columns:repeat(3,64px);gap:10px;direction:ltr}.mx-pad button{height:56px;border-radius:50%;border:1px solid var(--border,#444);background:var(--secondary,#2a2a2a);color:inherit;font-size:20px;cursor:pointer}',
    '.mx-pad button:active{filter:brightness(1.5)}',
    '.mx-shake{animation:mxsh .3s}@keyframes mxsh{25%{transform:translateX(-8px)}75%{transform:translateX(8px)}}',
    'html.mx-blur [data-message-bubble] .chat-message-text,html.mx-blur [data-message-bubble] img,html.mx-blur [data-message-bubble] video{filter:blur(7px);transition:filter .2s}',
    'html.mx-blur [data-message-bubble]:hover .chat-message-text,html.mx-blur [data-message-bubble]:hover img,html.mx-blur [data-message-bubble]:hover video,html.mx-blur [data-message-bubble]:active .chat-message-text{filter:none}',
    'html.mx-blur main header img,html.mx-blur nav img,html.mx-blur aside img{filter:blur(6px)}',
    '.mx-panic{position:fixed;inset:0;z-index:2147483645;background:#fff;color:#999;display:flex;align-items:center;justify-content:center;font:14px sans-serif;cursor:default}'
  ].join('\n'));

  function sha(s) {
    var enc = new TextEncoder().encode('mx-salt:' + s);
    return crypto.subtle.digest('SHA-256', enc).then(function (b) { return Array.prototype.map.call(new Uint8Array(b), function (x) { return ('0' + x.toString(16)).slice(-2); }).join(''); });
  }
  var lockEl = null, last = Date.now();
  function pad(onDigits, len, title, sub, onCancel) {
    var val = '', dots = h('div', { class: 'pin' });
    var msg = h('div', { class: 'mx-lbl' }, sub || '');
    function draw() { dots.innerHTML = ''; for (var i = 0; i < len; i++) dots.appendChild(h('i', { class: i < val.length ? 'f' : '' })); }
    function press(d) {
      if (d === 'x') val = val.slice(0, -1); else if (val.length < len) val += d;
      draw();
      if (val.length === len) { var v = val; val = ''; Promise.resolve(onDigits(v, function (err) { msg.textContent = err || ''; dots.classList.add('mx-shake'); setTimeout(function () { dots.classList.remove('mx-shake'); draw(); }, 320); })); setTimeout(draw, 50); }
    }
    var keys = ['1','2','3','4','5','6','7','8','9', onCancel ? 'c' : '', '0', 'x'];
    var g = h('div', { class: 'mx-pad' }, keys.map(function (k) {
      if (!k) return h('span');
      return h('button', { type: 'button', 'aria-label': k === 'x' ? T('مسح', 'Delete') : k === 'c' ? T('إلغاء', 'Cancel') : k, onclick: function () { if (k === 'c') onCancel(); else press(k); } }, k === 'x' ? '⌫' : k === 'c' ? '✕' : k);
    }));
    draw();
    var box = h('div', { style: 'display:flex;flex-direction:column;align-items:center;gap:14px' }, h('div', { style: 'font-size:34px' }, '🔒'), h('b', null, title), dots, msg, g);
    box._press = press;
    return box;
  }
  function lockNow() {
    var cfg = MX.get('lock', null);
    if (!cfg || !cfg.hash) { MX.toast(T('فعّل قفل التطبيق الأول', 'Set up the app lock first')); return setupLock(); }
    if (lockEl) return;
    lockEl = h('div', { class: 'mx-lock', role: 'dialog', 'aria-label': T('التطبيق مقفول', 'App locked') });
    var box = pad(function (v, bad) {
      return sha(v).then(function (hh) {
        if (hh === cfg.hash) { lockEl.remove(); lockEl = null; last = Date.now(); } else bad(T('الرمز غلط', 'Wrong PIN'));
      });
    }, cfg.len || 4, T('التطبيق مقفول', 'App locked'), T('اكتب الرمز', 'Enter your PIN'));
    lockEl.appendChild(box); lockEl._box = box;
    document.body.appendChild(lockEl);
  }
  MX.lockNow = lockNow;
  function setupLock() {
    var cfg = MX.get('lock', null), body = h('div', { class: 'mx-card-b' });
    var m = MX.modal(T('قفل التطبيق', 'App lock'), body);
    function render() {
      cfg = MX.get('lock', null); body.innerHTML = '';
      body.append(h('div', { class: 'mx-lbl' }, T('قفل بالرمز على الجهاز ده فقط. ده بيحجب الشاشة من اللي حواليك، مش تشفير للبيانات.', 'PIN lock on this device only. It hides the screen from people nearby; it is not data encryption.')));
      if (cfg && cfg.hash) {
        var sel = h('select', { class: 'mx-in' }, [0, 1, 2, 5, 15, 30].map(function (n) { return h('option', { value: n, selected: (cfg.auto || 0) === n }, n ? T('قفل تلقائي بعد ' + n + ' دقيقة', 'Auto-lock after ' + n + ' min') : T('بدون قفل تلقائي', 'No auto-lock')); }));
        sel.onchange = function () { cfg.auto = +sel.value; MX.set('lock', cfg); MX.toast(T('اتحفظ', 'Saved')); };
        var cb = h('input', { type: 'checkbox', checked: !!cfg.hide }); cb.onchange = function () { cfg.hide = cb.checked; MX.set('lock', cfg); };
        body.append(sel, h('label', { class: 'mx-row' }, cb, T('اقفل لما أغيّر التبويب', 'Lock when I switch tabs')),
          h('div', { class: 'mx-row' }, MX.btn(T('اقفل دلوقتي', 'Lock now'), function () { m.close(); setTimeout(lockNow, 50); }, 'pri'), MX.btn(T('غيّر الرمز', 'Change PIN'), function () { ask(); }), MX.btn(T('احذف القفل', 'Remove lock'), function () { MX.set('lock', null); MX.toast(T('اتشال القفل', 'Lock removed')); render(); })));
      } else body.append(MX.btn(T('اعمل رمز', 'Set a PIN'), function () { ask(); }, 'pri'));
    }
    function ask() {
      var first = null; body.innerHTML = '';
      var pb;
      function mk(title, fn) { if (pb) pb.remove(); pb = pad(fn, 4, title, T('4 أرقام', '4 digits'), render); body.appendChild(pb); }
      mk(T('اكتب رمز جديد', 'Enter a new PIN'), function (v) { first = v; mk(T('أعد كتابة الرمز', 'Repeat the PIN'), function (v2, bad) {
        if (v2 !== first) { bad(T('مش متطابق', 'No match')); return; }
        return sha(v2).then(function (hh) { var old = MX.get('lock', {}) || {}; MX.set('lock', { hash: hh, len: 4, auto: old.auto || 0, hide: old.hide || false }); MX.toast(T('القفل اتفعّل', 'Lock enabled')); render(); });
      }); });
    }
    render();
  }
  MX.addTool({ id: 'lock', group: 'privacy', icon: '🔒', ar: 'قفل التطبيق بالرمز', en: 'App lock (PIN)', run: setupLock });
  MX.addTool({ id: 'locknow', group: 'privacy', icon: '🔐', ar: 'اقفل التطبيق دلوقتي', en: 'Lock now', run: lockNow });
  var lk = MX.get('lock', null);
  if (lk && lk.hash) lockNow();
  ['pointerdown', 'keydown', 'touchstart'].forEach(function (ev) { document.addEventListener(ev, function () { last = Date.now(); }, true); });
  setInterval(function () { var c = MX.get('lock', null); if (c && c.hash && c.auto && !lockEl && Date.now() - last > c.auto * 60000) lockNow(); }, 10000);
  document.addEventListener('visibilitychange', function () { var c = MX.get('lock', null); if (document.hidden && c && c.hash && c.hide && !lockEl) lockNow(); });
  MX.feature('lock', 'قفل التطبيق بـ PIN (SHA-256) + قفل تلقائي + قفل عند تغيير التبويب', 'PIN app lock (SHA-256) with auto-lock and lock on tab switch');

  /* blur mode */
  function setBlur(on) { document.documentElement.classList.toggle('mx-blur', on); MX.set('blur', on); }
  if (MX.get('blur', false)) setBlur(true);
  MX.addTool({ id: 'blur', group: 'privacy', icon: '🫥', ar: 'وضع التمويه (يخفي الرسايل لحد ما تلمسها)', en: 'Blur mode (hides messages until you hover/tap)', run: function () { var on = !MX.get('blur', false); setBlur(on); MX.toast(on ? T('التمويه شغال', 'Blur on') : T('التمويه مقفول', 'Blur off')); } });
  MX.feature('blur', 'وضع التمويه للرسايل والصور', 'Blur mode for messages and pictures');

  /* panic hide */
  var oldTitle = null, panicEl = null;
  function panic() {
    if (panicEl) return;
    oldTitle = document.title; document.title = 'New Tab';
    var taps = 0;
    panicEl = h('div', { class: 'mx-panic', onclick: function () { taps++; setTimeout(function () { taps = 0; }, 1200); if (taps >= 3) unpanic(); } }, '');
    document.body.appendChild(panicEl);
    MX.toast(T('اضغط 3 مرات على الشاشة للرجوع', 'Tap the screen 3 times to go back'), 2600);
  }
  function unpanic() { if (panicEl) { panicEl.remove(); panicEl = null; document.title = oldTitle || document.title; } }
  MX.panic = panic;
  MX.addTool({ id: 'panic', group: 'privacy', icon: '🙈', ar: 'إخفاء فوري (شاشة بيضاء)', en: 'Panic hide (blank screen)', run: panic });
  document.addEventListener('keydown', function (e) { if (e.altKey && (e.key === 'h' || e.key === 'H' || e.key === 'ا')) { e.preventDefault(); panicEl ? unpanic() : panic(); } });
  MX.feature('panic', 'إخفاء فوري بشاشة بيضاء (زرار أو Alt+H على الكمبيوتر)', 'Panic hide blank screen (button, or Alt+H on desktop)');
});
window.__mx && window.__mx.module('prod', function (MX) {
  var h = MX.h, T = MX.T;
  function uid() { return Date.now().toString(36) + Math.random().toString(36).slice(2, 6); }
  var beepCtx = null;
  function beep(n) {
    try {
      beepCtx = beepCtx || new (window.AudioContext || window.webkitAudioContext)();
      for (var i = 0; i < (n || 3); i++) {
        var o = beepCtx.createOscillator(), g = beepCtx.createGain(); o.connect(g); g.connect(beepCtx.destination);
        o.frequency.value = 880; g.gain.value = 0.15; o.start(beepCtx.currentTime + i * 0.35); o.stop(beepCtx.currentTime + i * 0.35 + 0.2);
      }
    } catch (e) {}
  }
  function notify(title, body) {
    MX.toast('🔔 ' + title + (body ? ': ' + body : ''), 5000); beep(3);
    try { if ('Notification' in window && Notification.permission === 'granted') new Notification(title, { body: body || '' }); } catch (e) {}
  }
  MX.notify = notify;

  /* ---------- notes ---------- */
  function notes() {
    var body = h('div', { class: 'mx-card-b' }), m = MX.modal(T('ملاحظاتي', 'My notes'), body, { wide: true });
    var q = '';
    function render(editId) {
      var list = MX.get('notes', []); body.innerHTML = '';
      if (editId) {
        var n = list.filter(function (x) { return x.id === editId; })[0] || { id: uid(), t: '', b: '' };
        var ti = h('input', { class: 'mx-in', placeholder: T('العنوان', 'Title'), value: n.t }), bo = h('textarea', { class: 'mx-in', rows: 9, placeholder: T('اكتب ملاحظتك…', 'Write your note…') }); bo.value = n.b;
        body.append(ti, bo, h('div', { class: 'mx-row' },
          MX.btn(T('حفظ', 'Save'), function () {
            if (!ti.value.trim() && !bo.value.trim()) return render();
            n.t = ti.value.trim(); n.b = bo.value; n.at = Date.now();
            var l = MX.get('notes', []).filter(function (x) { return x.id !== n.id; }); l.unshift(n); MX.set('notes', l); MX.toast(T('اتحفظت', 'Saved')); render();
          }, 'pri'),
          MX.btn(T('حطها في الرسالة', 'Put in message'), function () { if (MX.insert(bo.value)) m.close(); }),
          MX.btn(T('رجوع', 'Back'), function () { render(); })));
        return;
      }
      var s = h('input', { class: 'mx-in', placeholder: T('ابحث في الملاحظات', 'Search notes'), value: q, oninput: function (e) { q = e.target.value; drawList(); } });
      var lw = h('div', { class: 'mx-grid' });
      function drawList() {
        lw.innerHTML = ''; var f = list.filter(function (x) { return (x.t + ' ' + x.b).toLowerCase().indexOf(q.toLowerCase()) > -1; });
        if (!f.length) lw.append(h('div', { class: 'mx-lbl' }, T('مفيش ملاحظات', 'No notes')));
        f.forEach(function (x) {
          lw.append(h('div', { class: 'mx-row', style: 'justify-content:space-between;border:1px solid var(--border,#444);border-radius:12px;padding:8px 10px' },
            h('div', { style: 'min-width:0;flex:1;cursor:pointer', onclick: function () { render(x.id); } }, h('b', null, x.t || T('(بدون عنوان)', '(untitled)')), h('div', { class: 'mx-lbl', style: 'white-space:nowrap;overflow:hidden;text-overflow:ellipsis' }, x.b.slice(0, 80))),
            MX.btn('🗑', function () { MX.set('notes', MX.get('notes', []).filter(function (y) { return y.id !== x.id; })); render(); }, 'sm')));
        });
      }
      body.append(h('div', { class: 'mx-row' }, s, MX.btn(T('+ ملاحظة', '+ Note'), function () { render('new'); }, 'pri')), lw); drawList();
    }
    render();
  }
  MX.addTool({ id: 'notes', group: 'prod', icon: '📝', ar: 'ملاحظاتي', en: 'My notes', run: notes });
  MX.feature('notes', 'ملاحظات شخصية مع بحث وإرسال محتواها للرسالة', 'Personal notes with search and insert into message');

  /* ---------- todo ---------- */
  function todo() {
    var body = h('div', { class: 'mx-card-b' }); MX.modal(T('المهام', 'To-do list'), body);
    function render() {
      var list = MX.get('todos', []); body.innerHTML = '';
      var inp = h('input', { class: 'mx-in', style: 'flex:1', placeholder: T('مهمة جديدة…', 'New task…') });
      function add() { var v = inp.value.trim(); if (!v) return; list.push({ id: uid(), t: v, d: false }); MX.set('todos', list); render(); }
      inp.onkeydown = function (e) { if (e.key === 'Enter') add(); };
      body.append(h('div', { class: 'mx-row' }, inp, MX.btn(T('إضافة', 'Add'), add, 'pri')));
      var done = list.filter(function (x) { return x.d; }).length;
      body.append(h('div', { class: 'mx-lbl' }, T('خلصت ' + done + ' من ' + list.length, done + ' of ' + list.length + ' done')));
      list.forEach(function (x) {
        var cb = h('input', { type: 'checkbox', checked: x.d }); cb.onchange = function () { x.d = cb.checked; MX.set('todos', list); render(); };
        body.append(h('div', { class: 'mx-row', style: 'justify-content:space-between' }, h('label', { class: 'mx-row', style: 'flex:1;' + (x.d ? 'text-decoration:line-through;opacity:.55' : '') }, cb, x.t),
          MX.btn('✕', function () { MX.set('todos', list.filter(function (y) { return y.id !== x.id; })); render(); }, 'sm')));
      });
      if (done) body.append(MX.btn(T('امسح اللي خلص', 'Clear completed'), function () { MX.set('todos', list.filter(function (y) { return !y.d; })); render(); }));
    }
    render();
  }
  MX.addTool({ id: 'todo', group: 'prod', icon: '✅', ar: 'قائمة المهام', en: 'To-do list', run: todo });
  MX.feature('todo', 'قائمة مهام بعدّاد الإنجاز', 'To-do list with progress count');

  /* ---------- reminders ---------- */
  function reminders() {
    var body = h('div', { class: 'mx-card-b' }); MX.modal(T('التذكيرات', 'Reminders'), body);
    function render() {
      var list = MX.get('rem', []).sort(function (a, b) { return a.at - b.at; }); body.innerHTML = '';
      var txt = h('input', { class: 'mx-in', placeholder: T('فكّرني بـ…', 'Remind me to…') });
      var mins = h('input', { class: 'mx-in', type: 'number', min: 1, value: 10, style: 'width:80px' });
      var when = h('input', { class: 'mx-in', type: 'datetime-local' });
      body.append(txt,
        h('div', { class: 'mx-row' }, h('span', { class: 'mx-lbl' }, T('بعد', 'In')), mins, h('span', { class: 'mx-lbl' }, T('دقيقة', 'min')), MX.btn(T('أضف', 'Add'), function () {
          if (!txt.value.trim()) return MX.toast(T('اكتب التذكير', 'Write the reminder'));
          var n = Math.max(1, +mins.value || 1); add(txt.value.trim(), Date.now() + n * 60000);
        }, 'pri')),
        h('div', { class: 'mx-row' }, h('span', { class: 'mx-lbl' }, T('أو وقت محدد', 'Or at')), when, MX.btn(T('أضف', 'Add'), function () {
          if (!txt.value.trim() || !when.value) return MX.toast(T('اكتب التذكير والوقت', 'Add text and time'));
          var t = new Date(when.value).getTime(); if (t < Date.now()) return MX.toast(T('الوقت فات', 'That time has passed')); add(txt.value.trim(), t);
        })),
        MX.btn(T('اسمح بإشعارات المتصفح', 'Allow browser notifications'), function () { if ('Notification' in window) Notification.requestPermission().then(function (p) { MX.toast(p === 'granted' ? T('تمام', 'Allowed') : T('مش مسموح', 'Not allowed')); }); else MX.toast(T('المتصفح مش بيدعم', 'Not supported')); }, 'sm'),
        h('div', { class: 'mx-lbl' }, T('التذكير بيشتغل والتطبيق مفتوح.', 'Reminders fire while the app is open.')));
      if (!list.length) body.append(h('div', { class: 'mx-lbl' }, T('مفيش تذكيرات', 'No reminders')));
      list.forEach(function (r) { body.append(h('div', { class: 'mx-row', style: 'justify-content:space-between' }, h('span', null, '⏰ ' + new Date(r.at).toLocaleString() + ' · ' + r.t), MX.btn('✕', function () { MX.set('rem', MX.get('rem', []).filter(function (y) { return y.id !== r.id; })); render(); }, 'sm'))); });
    }
    function add(t, at) { var l = MX.get('rem', []); l.push({ id: uid(), t: t, at: at }); MX.set('rem', l); MX.toast(T('اتضاف التذكير', 'Reminder added')); render(); }
    render();
  }
  function tick() {
    var l = MX.get('rem', []), now = Date.now(), due = l.filter(function (r) { return r.at <= now; });
    if (!due.length) return;
    MX.set('rem', l.filter(function (r) { return r.at > now; }));
    due.forEach(function (r) { notify(T('تذكير', 'Reminder'), r.t); });
  }
  MX._tick = tick; setInterval(tick, 5000); setTimeout(tick, 1500);
  MX.addTool({ id: 'rem', group: 'prod', icon: '⏰', ar: 'تذكيرات', en: 'Reminders', run: reminders });
  MX.feature('reminders', 'تذكيرات بعد مدة أو في وقت محدد (إشعار + صوت)', 'Reminders after a delay or at a set time (notification + sound)');

  /* ---------- timer / stopwatch / pomodoro ---------- */
  var timer = { mode: 'timer', end: 0, left: 0, run: false, sw: 0, swStart: 0, label: '' };
  function fmt(ms) { var s = Math.max(0, Math.round(ms / 1000)), hh = Math.floor(s / 3600), mm = Math.floor(s % 3600 / 60), ss = s % 60; return (hh ? hh + ':' : '') + ('0' + mm).slice(-2) + ':' + ('0' + ss).slice(-2); }
  var chip = null;
  function updChip() {
    var active = timer.run && timer.mode !== 'sw';
    if (!active) { if (chip) { chip.remove(); chip = null; } return; }
    if (!chip) { chip = h('button', { type: 'button', class: 'mx-chip', title: T('المؤقت', 'Timer'), onclick: clocks }); document.body.appendChild(chip); }
    chip.textContent = '⏱ ' + fmt(timer.end - Date.now());
  }
  MX.css('.mx-chip{position:fixed;top:10px;left:50%;transform:translateX(-50%);z-index:2147483000;background:var(--primary,#d4a84b);color:var(--primary-foreground,#111);border:0;border-radius:999px;padding:4px 12px;font-size:12px;font-weight:700;cursor:pointer;box-shadow:0 2px 10px #0006}');
  setInterval(function () {
    if (timer.run && timer.mode !== 'sw' && Date.now() >= timer.end) { timer.run = false; notify(timer.label || T('انتهى الوقت', 'Time is up'), ''); if (timer.mode === 'pomo') { timer.pomoNext = !timer.pomoNext; } }
    updChip();
  }, 500);
  function clocks() {
    var body = h('div', { class: 'mx-card-b' }), disp = h('div', { style: 'font-size:44px;text-align:center;font-variant-numeric:tabular-nums;direction:ltr' }, '00:00'), iv;
    var m = MX.modal(T('مؤقت وساعة إيقاف', 'Timer & stopwatch'), body, { onclose: function () { clearInterval(iv); } });
    function paint() {
      if (timer.mode === 'sw') disp.textContent = fmt(timer.run ? Date.now() - timer.swStart + timer.sw : timer.sw);
      else disp.textContent = fmt(timer.run ? timer.end - Date.now() : timer.left);
    }
    iv = setInterval(paint, 250);
    function render() {
      body.innerHTML = '';
      var tabs = h('div', { class: 'mx-row' }, [['timer', T('مؤقت', 'Timer')], ['sw', T('ساعة إيقاف', 'Stopwatch')], ['pomo', T('بومودورو', 'Pomodoro')]].map(function (x) {
        return MX.btn(x[1], function () { if (timer.run) return MX.toast(T('أوقف الحالي الأول', 'Stop the current one first')); timer.mode = x[0]; if (x[0] === 'pomo') timer.left = (timer.pomoNext ? 5 : 25) * 60000; render(); }, timer.mode === x[0] ? 'on' : '');
      }));
      body.append(tabs, disp);
      if (timer.mode === 'timer') {
        var mn = h('input', { class: 'mx-in', type: 'number', min: 1, value: Math.max(1, Math.round((timer.left || 300000) / 60000)), style: 'width:90px' });
        body.append(h('div', { class: 'mx-row' }, [1, 5, 10, 15, 30].map(function (n) { return MX.btn(n + 'm', function () { if (!timer.run) { timer.left = n * 60000; mn.value = n; paint(); } }, 'sm'); }), mn, h('span', { class: 'mx-lbl' }, T('دقيقة', 'min'))));
        body.append(h('div', { class: 'mx-row' }, MX.btn(timer.run ? T('إيقاف', 'Stop') : T('ابدأ', 'Start'), function () {
          if (timer.run) { timer.left = timer.end - Date.now(); timer.run = false; } else { if (!timer.left || timer.left < 1000) timer.left = Math.max(1, +mn.value || 1) * 60000; timer.end = Date.now() + timer.left; timer.run = true; timer.label = T('انتهى المؤقت', 'Timer finished'); }
          render(); }, 'pri'), MX.btn(T('صفّر', 'Reset'), function () { timer.run = false; timer.left = 0; render(); })));
        if (!timer.run && !timer.left) timer.left = +mn.value * 60000;
      } else if (timer.mode === 'pomo') {
        body.append(h('div', { class: 'mx-lbl' }, timer.pomoNext ? T('وقت الراحة (5 دقايق)', 'Break (5 min)') : T('وقت التركيز (25 دقيقة)', 'Focus (25 min)')));
        body.append(h('div', { class: 'mx-row' }, MX.btn(timer.run ? T('إيقاف', 'Stop') : T('ابدأ', 'Start'), function () {
          if (timer.run) { timer.left = timer.end - Date.now(); timer.run = false; } else { if (!timer.left || timer.left < 1000) timer.left = (timer.pomoNext ? 5 : 25) * 60000; timer.end = Date.now() + timer.left; timer.run = true; timer.label = timer.pomoNext ? T('الراحة خلصت، ارجع اشتغل', 'Break over, back to work') : T('جلسة التركيز خلصت، خد راحة', 'Focus done, take a break'); }
          render(); }, 'pri'), MX.btn(T('صفّر', 'Reset'), function () { timer.run = false; timer.pomoNext = false; timer.left = 25 * 60000; render(); })));
      } else {
        body.append(h('div', { class: 'mx-row' }, MX.btn(timer.run ? T('إيقاف', 'Stop') : T('ابدأ', 'Start'), function () {
          if (timer.run) { timer.sw += Date.now() - timer.swStart; timer.run = false; } else { timer.swStart = Date.now(); timer.run = true; } render(); }, 'pri'),
          MX.btn(T('صفّر', 'Reset'), function () { timer.run = false; timer.sw = 0; render(); })));
      }
      paint();
    }
    render();
  }
  MX.addTool({ id: 'timer', group: 'prod', icon: '⏱', ar: 'مؤقت وساعة إيقاف وبومودورو', en: 'Timer, stopwatch, pomodoro', run: clocks });
  MX.feature('timer', 'مؤقت تنازلي + ساعة إيقاف + بومودورو (مع عدّاد ظاهر وصوت)', 'Countdown timer, stopwatch, pomodoro (visible countdown + sound)');
});
window.__mx && window.__mx.module('look', function (MX) {
  var h = MX.h, T = MX.T;
  var sty = h('style', { 'data-mx': 'look' }); document.head.appendChild(sty);
  var DEF = { fs: 0, rad: 0, gap: 0, font: '', bidi: false, motion: false, accent: '', bg: '', bgimg: '' };
  function cfg() { var c = MX.get('look', {}); var o = {}; for (var k in DEF) o[k] = c[k] === undefined ? DEF[k] : c[k]; return o; }
  function save(c) { MX.set('look', c); apply(); }
  function FONTS() { return { '': T('الافتراضي', 'Default'), 'Georgia,serif': 'Serif', 'ui-monospace,Menlo,Consolas,monospace': 'Mono', 'Tahoma,Arial,sans-serif': 'Tahoma', 'Trebuchet MS,sans-serif': 'Trebuchet', 'Comic Sans MS,cursive': 'Casual' }; }
  function BGS() { return [['', T('الأصلية', 'Original')], ['#0b141a', T('داكن', 'Dark')], ['#101820', T('أزرق ليلي', 'Night blue')], ['#1a1410', T('بني', 'Brown')], ['#0f1a14', T('أخضر غامق', 'Deep green')], ['linear-gradient(160deg,#1a1033,#0b1d3a)', T('بنفسجي/أزرق', 'Violet/blue')], ['linear-gradient(160deg,#2b1200,#3a0b1d)', T('غروب', 'Sunset')], ['#f4efe6', T('فاتح', 'Light')], ['#e7f0ea', T('أخضر فاتح', 'Light green')]]; }
  function apply() {
    var c = cfg(), css = [], root = document.documentElement;
    if (c.fs) css.push('[data-message-bubble] .chat-message-text{font-size:' + c.fs + 'px!important;line-height:1.5!important}');
    if (c.rad) css.push('[data-message-bubble]{border-radius:' + c.rad + 'px!important}');
    if (c.gap) css.push('[role=log] ol>li[id^=message-]{padding-block:' + c.gap + 'px!important}');
    if (c.font) css.push('[data-message-bubble] .chat-message-text,.chat-composer textarea{font-family:' + c.font + '!important}');
    if (c.bidi) css.push('[data-message-bubble] .chat-message-text{unicode-bidi:plaintext;text-align:start}');
    if (c.motion) css.push('*,*::before,*::after{animation-duration:.001ms!important;animation-iteration-count:1!important;transition-duration:.001ms!important;scroll-behavior:auto!important}');
    sty.textContent = css.join('\n');
    if (c.accent) { root.style.setProperty('--primary', c.accent); root.style.setProperty('--ring', c.accent); } else { root.style.removeProperty('--primary'); root.style.removeProperty('--ring'); }
    var bg = c.bgimg ? 'center/cover url(' + c.bgimg + ')' : c.bg;
    if (bg) root.style.setProperty('--chat-bg', bg); else root.style.removeProperty('--chat-bg');
  }
  apply();
  function look() {
    var body = h('div', { class: 'mx-card-b' }), m = MX.modal(T('المظهر', 'Appearance'), body);
    function slider(label, key, min, max, unit, dv) {
      var c = cfg(), val = h('span', { class: 'mx-lbl' }, c[key] ? c[key] + unit : T('الافتراضي', 'Default'));
      var r = h('input', { type: 'range', min: min, max: max, value: c[key] || dv, style: 'flex:1;min-width:0', oninput: function () { var cc = cfg(); cc[key] = +r.value; val.textContent = r.value + unit; save(cc); } });
      return h('div', null, h('div', { class: 'mx-row', style: 'justify-content:space-between' }, h('span', null, label), val), h('div', { class: 'mx-row' }, r, MX.btn('↺', function () { var cc = cfg(); cc[key] = 0; save(cc); r.value = dv; val.textContent = T('الافتراضي', 'Default'); }, 'sm')));
    }
    function toggle(label, key) { var c = cfg(), cb = h('input', { type: 'checkbox', checked: !!c[key] }); cb.onchange = function () { var cc = cfg(); cc[key] = cb.checked; save(cc); }; return h('label', { class: 'mx-row' }, cb, label); }
    var fsel = h('select', { class: 'mx-in', onchange: function (e) { var c = cfg(); c.font = e.target.value; save(c); } }, (function () { var F = FONTS(); return Object.keys(F).map(function (k) { return h('option', { value: k, selected: cfg().font === k }, F[k]); }); })());
    var col = h('input', { type: 'color', value: cfg().accent || '#d4a84b', style: 'width:44px;height:36px;border:0;background:none;padding:0', onchange: function (e) { var c = cfg(); c.accent = e.target.value; save(c); } });
    var bgrow = h('div', { class: 'mx-row' }, BGS().map(function (b) { return h('button', { type: 'button', class: 'mx-b sm', style: 'background:' + (b[0] || 'var(--secondary)') + ';color:' + (/f4efe6|e7f0ea/.test(b[0]) ? '#111' : 'inherit'), onclick: function () { var c = cfg(); c.bg = b[0]; c.bgimg = ''; save(c); } }, b[1]); }));
    var file = h('input', { type: 'file', accept: 'image/*', style: 'display:none', onchange: function () {
      var f = file.files[0]; if (!f) return; var img = new Image(), u = URL.createObjectURL(f);
      img.onload = function () { var s = Math.min(1, 1000 / Math.max(img.width, img.height)), cv = h('canvas'); cv.width = img.width * s; cv.height = img.height * s; cv.getContext('2d').drawImage(img, 0, 0, cv.width, cv.height);
        var c = cfg(); c.bgimg = cv.toDataURL('image/jpeg', 0.7); save(c); MX.toast(T('اتغيرت الخلفية', 'Wallpaper set')); URL.revokeObjectURL(u); };
      img.src = u; } });
    body.append(
      slider(T('حجم خط الرسايل', 'Message font size'), 'fs', 12, 26, 'px', 14),
      slider(T('استدارة الفقاعات', 'Bubble roundness'), 'rad', 2, 32, 'px', 12),
      slider(T('المسافة بين الرسايل', 'Message spacing'), 'gap', 1, 14, 'px', 4),
      h('div', null, h('div', { class: 'mx-lbl' }, T('نوع الخط', 'Font')), fsel),
      h('div', { class: 'mx-row' }, h('span', null, T('لون مميز مخصص', 'Custom accent color')), col, MX.btn(T('إلغاء', 'Reset'), function () { var c = cfg(); c.accent = ''; save(c); col.value = '#d4a84b'; }, 'sm')),
      h('div', null, h('div', { class: 'mx-lbl' }, T('خلفية المحادثة', 'Chat wallpaper')), bgrow),
      h('div', { class: 'mx-row' }, file, MX.btn(T('خلفية من صورة', 'Wallpaper from photo'), function () { file.click(); }), MX.btn(T('إرجاع الأصلية', 'Restore default'), function () { var c = cfg(); c.bg = ''; c.bgimg = ''; save(c); })),
      toggle(T('اتجاه النص تلقائي لكل رسالة (عربي/إنجليزي)', 'Auto text direction per message'), 'bidi'),
      toggle(T('تقليل الحركة', 'Reduce motion'), 'motion'),
      MX.btn(T('رجّع كل إعدادات المظهر', 'Reset all appearance'), function () { MX.set('look', {}); apply(); m.close(); MX.toast(T('اترجعت', 'Reset')); }));
  }
  MX.addTool({ id: 'look', group: 'look', icon: '🎨', ar: 'المظهر: خط، فقاعات، خلفية، لون', en: 'Appearance: font, bubbles, wallpaper, color', run: look });
  MX.feature('look.fs', 'حجم خط الرسايل بشريط تمرير', 'Message font size slider');
  MX.feature('look.rad', 'استدارة الفقاعات', 'Bubble roundness');
  MX.feature('look.gap', 'المسافة بين الرسايل (كثافة)', 'Message spacing (density)');
  MX.feature('look.font', 'اختيار نوع الخط', 'Font family choice');
  MX.feature('look.accent', 'لون مميز مخصص', 'Custom accent color');
  MX.feature('look.bg', 'خلفيات محادثة جاهزة وخلفية من صورتك', 'Chat wallpapers: presets and your own photo');
  MX.feature('look.bidi', 'اتجاه النص تلقائي لكل رسالة', 'Auto text direction per message');
  MX.feature('look.motion', 'وضع تقليل الحركة', 'Reduce-motion mode');
});
window.__mx && window.__mx.module('utils', function (MX) {
  var h = MX.h, T = MX.T;
  MX.css([
    '.mx-off{position:fixed;top:0;left:0;right:0;z-index:2147483100;background:#b3261e;color:#fff;text-align:center;font-size:13px;padding:6px;font-family:inherit}',
    '.mx-down{position:fixed;z-index:2147483000;width:40px;height:40px;border-radius:50%;border:1px solid var(--border,#444);background:var(--popover,#222);color:var(--primary,#d4a84b);font-size:18px;cursor:pointer;box-shadow:0 4px 14px #0006;display:flex;align-items:center;justify-content:center;padding:0}',
    '.mx-cnt{position:fixed;z-index:2147483000;font-size:11px;opacity:.65;background:var(--popover,#222);border:1px solid var(--border,#444);border-radius:999px;padding:1px 8px;pointer-events:none;color:var(--popover-foreground,#eee)}'
  ].join('\n'));
  /* offline banner */
  var off = null;
  function net() {
    if (!navigator.onLine) { if (!off) { off = h('div', { class: 'mx-off', role: 'alert' }, T('مفيش إنترنت. الرسايل هتتبعت لما يرجع.', 'You are offline. Messages will send when you are back.')); document.body.appendChild(off); } }
    else if (off) { off.remove(); off = null; MX.toast(T('الإنترنت رجع', 'Back online')); }
  }
  window.addEventListener('offline', net); window.addEventListener('online', net); net();
  MX.feature('offline', 'شريط تنبيه لما الإنترنت يقطع', 'Offline banner');
  /* scroll to bottom */
  function scroller() { var l = MX.$('[role=log]'); var e = l; while (e && e !== document.body) { var o = getComputedStyle(e).overflowY; if ((o === 'auto' || o === 'scroll') && e.scrollHeight > e.clientHeight + 5) return e; e = e.parentElement; } return null; }
  var down = h('button', { type: 'button', class: 'mx-down', 'aria-label': T('انزل لآخر رسالة', 'Jump to latest'), style: 'display:none', onclick: function () { var s = scroller(); if (s) s.scrollTo({ top: s.scrollHeight, behavior: 'smooth' }); } }, '↓');
  document.body.appendChild(down);
  setInterval(function () {
    var s = scroller(), c = MX.composer();
    if (!s || !c) { down.style.display = 'none'; return; }
    var far = s.scrollHeight - s.scrollTop - s.clientHeight > 400;
    down.style.display = far ? 'flex' : 'none';
    var r = s.getBoundingClientRect(), cr = c.closest('.chat-composer').getBoundingClientRect();
    down.style.left = Math.round(r.left + 16) + 'px'; down.style.top = Math.round(cr.top - 56) + 'px';
  }, 400);
  MX.feature('scrolldown', 'زرار "انزل لآخر رسالة"', 'Jump-to-latest button');
  /* char counter */
  var cnt = h('div', { class: 'mx-cnt', style: 'display:none' });
  document.body.appendChild(cnt);
  setInterval(function () {
    var c = MX.composer(); if (!c || !c.value) { cnt.style.display = 'none'; return; }
    var v = c.value, w = v.trim().split(/\s+/).filter(Boolean).length, r = c.closest('.chat-composer').getBoundingClientRect();
    cnt.textContent = v.length + ' ' + T('حرف', 'chars') + ' · ' + w + ' ' + T('كلمة', 'words');
    cnt.style.display = 'block'; cnt.style.left = Math.round(r.right - cnt.offsetWidth - 10) + 'px'; cnt.style.top = Math.round(r.top - 22) + 'px';
  }, 400);
  MX.feature('counter', 'عدّاد حروف وكلمات أثناء الكتابة', 'Live character and word counter while typing');
  /* chat stats */
  function stats() {
    var lis = MX.$$('[role=log] ol > li[id^=message-]'), mine = 0, theirs = 0, words = 0, chars = 0, links = 0, emo = 0, freq = {};
    lis.forEach(function (li) {
      var t = li.querySelector('.chat-message-text'); if (/justify-end/.test(li.className)) mine++; else theirs++;
      if (!t) return; var s = t.textContent; chars += s.length; var w = s.split(/\s+/).filter(Boolean); words += w.length;
      links += (s.match(/https?:\/\/\S+/g) || []).length; emo += (s.match(/\p{Extended_Pictographic}/gu) || []).length;
      w.forEach(function (x) { x = x.replace(/[^\p{L}\p{N}]/gu, '').toLowerCase(); if (x.length > 2) freq[x] = (freq[x] || 0) + 1; });
    });
    var top = Object.keys(freq).sort(function (a, b) { return freq[b] - freq[a]; }).slice(0, 8).map(function (k) { return k + ' (' + freq[k] + ')'; }).join('، ');
    var rows = [[T('رسايل محمّلة', 'Loaded messages'), lis.length], [T('رسايلك', 'Yours'), mine], [T('رسايل الطرف التاني', 'Theirs'), theirs], [T('كلمات', 'Words'), words], [T('حروف', 'Characters'), chars], [T('روابط', 'Links'), links], [T('إيموجي', 'Emoji'), emo]];
    MX.modal(T('إحصائيات المحادثة', 'Chat statistics') + (MX.chatName() ? ' · ' + MX.chatName() : ''), h('div', { class: 'mx-card-b' },
      h('div', { class: 'mx-lbl' }, T('بتحسب الرسايل المحمّلة على الشاشة (انزل لفوق لتحميل أكتر).', 'Counts loaded messages (scroll up to load more).')),
      rows.map(function (r) { return h('div', { class: 'mx-row', style: 'justify-content:space-between' }, h('span', null, r[0]), h('b', null, String(r[1]))); }),
      h('div', { class: 'mx-lbl' }, T('أكتر كلمات: ', 'Top words: ') + (top || '-'))));
  }
  MX.addTool({ id: 'stats', group: 'chat', icon: '📊', ar: 'إحصائيات المحادثة', en: 'Chat statistics', run: stats });
  MX.feature('chatstats', 'إحصائيات المحادثة: عدد الرسايل والكلمات وأكتر الكلمات', 'Chat statistics: message counts, words, top words');
  /* fullscreen */
  MX.addTool({ id: 'full', group: 'more', icon: '⛶', ar: 'ملء الشاشة', en: 'Fullscreen', run: function () { if (document.fullscreenElement) document.exitFullscreen(); else if (document.documentElement.requestFullscreen) document.documentElement.requestFullscreen().catch(function () { MX.toast(T('المتصفح منع ملء الشاشة', 'Fullscreen blocked')); }); else MX.toast(T('مش مدعوم هنا', 'Not supported here')); } });
  MX.feature('fullscreen', 'زرار ملء الشاشة', 'Fullscreen button');
  /* install */
  var ip = null; window.addEventListener('beforeinstallprompt', function (e) { e.preventDefault(); ip = e; });
  MX.addTool({ id: 'install', group: 'more', icon: '📲', ar: 'ثبّت التطبيق', en: 'Install app', run: function () { if (ip) { ip.prompt(); ip = null; } else MX.toast(T('من قايمة المتصفح اختار "إضافة للشاشة الرئيسية"', 'Use your browser menu: "Add to Home screen"'), 4000); } });
  MX.feature('install', 'زرار تثبيت التطبيق', 'Install-app button');
  /* backup / restore */
  function backup() {
    var file = h('input', { type: 'file', accept: '.json', style: 'display:none', onchange: function () {
      var f = file.files[0]; if (!f) return; f.text().then(function (t) { try { var o = JSON.parse(t); if (!o || o.app !== 'mx') throw 0; localStorage.setItem('mx.v1', JSON.stringify(o.data)); MX.toast(T('اتسترجعت، هعمل ريفرش', 'Restored, reloading…')); setTimeout(function () { location.reload(); }, 900); } catch (e) { MX.toast(T('ملف غير صالح', 'Invalid file')); } }); } });
    MX.modal(T('نسخة احتياطية للإعدادات', 'Settings backup'), h('div', { class: 'mx-card-b' },
      h('div', { class: 'mx-lbl' }, T('بيحفظ كل بيانات الإضافات: ملصقاتك، ملاحظاتك، مهامك، ردودك، المظهر. (الرمز السري بيتحفظ كـ hash).', 'Saves all extras data: stickers, notes, tasks, quick replies, appearance. (The PIN is stored as a hash.)')),
      file, h('div', { class: 'mx-row' }, MX.btn(T('نزّل نسخة', 'Download backup'), function () { MX.download(new Blob([JSON.stringify({ app: 'mx', at: Date.now(), data: MX.all() })], { type: 'application/json' }), 'message-extras-backup.json'); }, 'pri'), MX.btn(T('استرجع من ملف', 'Restore from file'), function () { file.click(); }))));
  }
  MX.addTool({ id: 'backup', group: 'more', icon: '💾', ar: 'نسخة احتياطية واسترجاع الإعدادات', en: 'Backup & restore settings', run: backup });
  MX.feature('backup', 'نسخة احتياطية واسترجاع لكل بيانات الإضافات', 'Backup and restore of all extras data');
  /* what's new */
  function whatsnew() {
    MX.modal(T('اللي اتضاف (' + MX.feats.length + ')', 'What was added (' + MX.feats.length + ')'), h('div', { class: 'mx-card-b' }, MX.feats.map(function (f, i) { return h('div', null, (i + 1) + '. ' + T(f.ar, f.en)); })), { wide: true });
  }
  MX.addTool({ id: 'whatsnew', group: 'more', icon: '🆕', ar: 'قايمة كل الإضافات', en: 'List of all additions', run: whatsnew });
  MX.feature('whatsnew', 'شاشة تعرض قايمة كل الإضافات', 'Screen listing every addition');
});
window.__mx && window.__mx.module('more', function (MX) {
  var h = MX.h, T = MX.T;
  function uid() { return Date.now().toString(36) + Math.random().toString(36).slice(2, 6); }
  function sendBtn() { var c = MX.$('.chat-composer'); if (!c) return null; return MX.$$('button', c).filter(function (b) { return /إرسال|send/i.test(b.getAttribute('aria-label') || '') && !/ملصق|صوت|voice|sticker/i.test(b.getAttribute('aria-label') || ''); })[0] || MX.$('button[type=submit]', c); }

  /* ---------- text tools ---------- */
  var AI = '٠١٢٣٤٥٦٧٨٩';
  var OPS = [
    ['٣', T('أرقام عربية ٠١٢', 'Digits to Arabic ٠١٢'), function (s) { return s.replace(/[0-9]/g, function (d) { return AI[+d]; }); }],
    ['3', T('أرقام إنجليزية 012', 'Digits to Western 012'), function (s) { return s.replace(/[٠-٩]/g, function (d) { return AI.indexOf(d); }); }],
    ['ـ', T('شيل التشكيل والتطويل', 'Remove diacritics'), function (s) { return s.replace(/[\u064B-\u065F\u0670\u0640]/g, ''); }],
    ['␣', T('نضّف المسافات الزايدة', 'Collapse spaces'), function (s) { return s.replace(/[ \t]+/g, ' ').replace(/\n{3,}/g, '\n\n').trim(); }],
    ['AA', T('حروف كبيرة', 'UPPERCASE'), function (s) { return s.toUpperCase(); }],
    ['aa', T('حروف صغيرة', 'lowercase'), function (s) { return s.toLowerCase(); }],
    ['Aa', T('أول حرف كبير', 'Title Case'), function (s) { return s.toLowerCase().replace(/(^|\s)(\S)/g, function (m, a, b) { return a + b.toUpperCase(); }); }],
    ['⇄', T('اعكس النص', 'Reverse text'), function (s) { return Array.from(s).reverse().join(''); }],
    ['A↓', T('رتّب السطور', 'Sort lines'), function (s) { return s.split('\n').sort(function (a, b) { return a.localeCompare(b); }).join('\n'); }],
    ['≠', T('احذف السطور المكررة', 'Remove duplicate lines'), function (s) { var seen = {}; return s.split('\n').filter(function (l) { if (seen[l]) return false; seen[l] = 1; return true; }).join('\n'); }],
    ['1.', T('رقّم السطور', 'Number the lines'), function (s) { return s.split('\n').map(function (l, i) { return (i + 1) + '. ' + l; }).join('\n'); }],
    ['🔗', T('نضّف الروابط من التتبع', 'Strip link tracking'), function (s) { return s.replace(/https?:\/\/[^\s]+/g, function (u) { try { var x = new URL(u); var del = []; x.searchParams.forEach(function (v, k) { if (/^(utm_|fbclid|gclid|igshid|mc_|ref_?src|si$)/i.test(k)) del.push(k); }); del.forEach(function (k) { x.searchParams.delete(k); }); return x.toString(); } catch (e) { return u; } }); }]
  ];
  MX.textOps = OPS;
  function textTools() {
    var ta = h('textarea', { class: 'mx-in', rows: 6, placeholder: T('الصق أو اكتب نص هنا…', 'Paste or type text here…') });
    var c = MX.composer(); if (c) ta.value = c.value;
    var info = h('div', { class: 'mx-lbl' });
    function upd() { var v = ta.value; info.textContent = v.length + ' ' + T('حرف', 'chars') + ' · ' + (v.trim() ? v.trim().split(/\s+/).length : 0) + ' ' + T('كلمة', 'words') + ' · ' + (v ? v.split('\n').length : 0) + ' ' + T('سطر', 'lines'); }
    ta.oninput = upd; upd();
    var undo = [];
    var grid = h('div', { class: 'mx-row' }, OPS.map(function (o) { return h('button', { type: 'button', class: 'mx-b sm', onclick: function () { undo.push(ta.value); ta.value = o[2](ta.value); upd(); } }, o[0] + ' ' + o[1]); }));
    var m = MX.modal(T('أدوات النص', 'Text tools'), h('div', { class: 'mx-card-b' }, ta, info, grid, h('div', { class: 'mx-row' },
      MX.btn(T('تراجع', 'Undo'), function () { if (undo.length) { ta.value = undo.pop(); upd(); } }),
      MX.btn(T('انسخ', 'Copy'), function () { navigator.clipboard.writeText(ta.value).then(function () { MX.toast(T('اتنسخ', 'Copied')); }); }),
      MX.btn(T('حطه في الرسالة', 'Put in message'), function () { if (MX.setText(ta.value)) m.close(); }, 'pri'))), { wide: true });
  }
  MX.addTool({ id: 'texttools', group: 'tools', icon: '🧰', ar: 'أدوات النص (أرقام، تشكيل، ترتيب، روابط)', en: 'Text tools (digits, diacritics, sort, links)', run: textTools });
  MX.feature('texttools', 'أدوات النص: تحويل الأرقام، شيل التشكيل، تنضيف المسافات، حروف كبيرة/صغيرة، عكس، ترتيب، ترقيم، حذف المكرر، تنضيف روابط التتبع (12 عملية)', 'Text tools: digit conversion, diacritics removal, whitespace cleanup, case, reverse, sort, numbering, dedupe, tracking-link cleaner (12 operations)');

  /* ---------- fun / decision tools ---------- */
  function fun() {
    var res = h('div', { style: 'font-size:22px;text-align:center;min-height:34px;word-break:break-word' }, '—'), cur = '';
    function show(t) { cur = t; res.textContent = t; }
    var lo = h('input', { class: 'mx-in', type: 'number', value: 1, style: 'width:80px' }), hi = h('input', { class: 'mx-in', type: 'number', value: 100, style: 'width:80px' });
    var list = h('textarea', { class: 'mx-in', rows: 4, placeholder: T('اكتب اختيارات، كل اختيار في سطر', 'One option per line') });
    function opts() { return list.value.split('\n').map(function (x) { return x.trim(); }).filter(Boolean); }
    function rnd(n) { var a = new Uint32Array(1); crypto.getRandomValues(a); return a[0] % n; }
    var ANS = [T('أيوه', 'Yes'), T('لأ', 'No'), T('غالبا أيوه', 'Probably yes'), T('غالبا لأ', 'Probably no'), T('مش متأكد، اسأل تاني', 'Not sure, ask again'), T('أكيد', 'Definitely'), T('مفيش فرصة', 'No chance')];
    var body = h('div', { class: 'mx-card-b' }, res,
      h('div', { class: 'mx-row' },
        MX.btn(T('🪙 عملة', '🪙 Coin'), function () { show(rnd(2) ? T('صورة', 'Heads') : T('كتابة', 'Tails')); }),
        MX.btn('🎲 d6', function () { show('🎲 ' + (rnd(6) + 1)); }), MX.btn('🎲 d20', function () { show('🎲 ' + (rnd(20) + 1)); }),
        MX.btn(T('🎱 اسأل الكرة', '🎱 Magic 8'), function () { show('🎱 ' + ANS[rnd(ANS.length)]); })),
      h('div', { class: 'mx-row' }, h('span', { class: 'mx-lbl' }, T('رقم من', 'Number from')), lo, h('span', { class: 'mx-lbl' }, T('لـ', 'to')), hi,
        MX.btn(T('اطلع', 'Pick'), function () { var a = Math.floor(+lo.value), b = Math.floor(+hi.value); if (b < a) { var t = a; a = b; b = t; } show('🔢 ' + (a + rnd(b - a + 1))); })),
      list,
      h('div', { class: 'mx-row' },
        MX.btn(T('اختار واحد', 'Pick one'), function () { var o = opts(); if (!o.length) return MX.toast(T('اكتب اختيارات', 'Add options')); show('👉 ' + o[rnd(o.length)]); }),
        MX.btn(T('اعمل فريقين', 'Split in 2 teams'), function () { var o = opts(); if (o.length < 2) return MX.toast(T('محتاج اسمين على الأقل', 'Need at least 2 names')); for (var i = o.length - 1; i > 0; i--) { var j = rnd(i + 1), t = o[i]; o[i] = o[j]; o[j] = t; } var k = Math.ceil(o.length / 2); show(T('الفريق 1: ', 'Team 1: ') + o.slice(0, k).join('، ') + '\n' + T('الفريق 2: ', 'Team 2: ') + o.slice(k).join('، ')); res.style.whiteSpace = 'pre-line'; res.style.fontSize = '16px'; }),
        MX.btn(T('اخلط الترتيب', 'Shuffle order'), function () { var o = opts(); if (o.length < 2) return; for (var i = o.length - 1; i > 0; i--) { var j = rnd(i + 1), t = o[i]; o[i] = o[j]; o[j] = t; } show(o.map(function (x, i) { return (i + 1) + '. ' + x; }).join('\n')); res.style.whiteSpace = 'pre-line'; res.style.fontSize = '16px'; })),
      MX.btn(T('حط النتيجة في الرسالة', 'Put result in message'), function () { if (cur && cur !== '—') MX.insert(cur); else MX.toast(T('مفيش نتيجة', 'No result yet')); }, 'pri'));
    MX.modal(T('قرعة وحظ', 'Dice, coin & picks'), body);
  }
  MX.addTool({ id: 'fun', group: 'tools', icon: '🎲', ar: 'قرعة: عملة، نرد، رقم، اختيار، فرق', en: 'Dice, coin, picker, teams', run: fun });
  MX.feature('fun', 'قرعة وحظ: عملة، نرد 6 و20، رقم عشوائي، كرة 8، اختيار من قايمة، تقسيم فريقين، خلط ترتيب', 'Decision tools: coin, d6/d20, random number, magic 8, list picker, team split, shuffle');

  /* ---------- date tools ---------- */
  function fmtDate(loc, o) { try { return new Intl.DateTimeFormat(loc, o).format(new Date()); } catch (e) { return ''; } }
  function dateTools() {
    var heji = fmtDate('ar-SA-u-ca-islamic-umalqura-nu-latn', { day: 'numeric', month: 'long', year: 'numeric' });
    var greg = fmtDate(MX.T('ar-EG', 'en-GB'), { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
    var time = fmtDate(MX.T('ar-EG', 'en-GB'), { hour: '2-digit', minute: '2-digit' });
    var rows = [[T('التاريخ', 'Date'), greg], [T('الهجري', 'Hijri'), heji], [T('الوقت', 'Time'), time], [T('الكل', 'All'), greg + ' - ' + heji + ' - ' + time]];
    var d = h('input', { class: 'mx-in', type: 'date' }), out = h('div', { class: 'mx-lbl' });
    d.onchange = function () { if (!d.value) return; var a = new Date(d.value + 'T00:00:00'), n = new Date(); n.setHours(0, 0, 0, 0); var diff = Math.round((a - n) / 86400000); out.textContent = diff === 0 ? T('النهاردة', 'Today') : diff > 0 ? T('فاضل ' + diff + ' يوم', diff + ' days left') : T('عدّى ' + (-diff) + ' يوم', (-diff) + ' days ago'); };
    var ins = h('button', { type: 'button', class: 'mx-b sm', onclick: function () { if (out.textContent) MX.insert(d.value + ': ' + out.textContent); } }, T('حطه في الرسالة', 'Put in message'));
    MX.modal(T('التاريخ والوقت', 'Date & time'), h('div', { class: 'mx-card-b' },
      rows.map(function (r) { return h('div', { class: 'mx-row', style: 'justify-content:space-between;gap:8px' }, h('div', { style: 'min-width:0' }, h('div', { class: 'mx-lbl' }, r[0]), h('div', null, r[1])), MX.btn(T('أدخل', 'Insert'), function () { MX.insert(r[1]); }, 'sm')); }),
      h('div', { class: 'mx-sec' }, T('عدّاد أيام لتاريخ', 'Days until a date')), h('div', { class: 'mx-row' }, d, ins), out));
  }
  MX.addTool({ id: 'dates', group: 'tools', icon: '📅', ar: 'التاريخ والوقت والهجري وعدّاد الأيام', en: 'Date, time, Hijri, day counter', run: dateTools });
  MX.feature('dates', 'التاريخ الميلادي والهجري والوقت للإدخال في الرسالة + عدّاد أيام لتاريخ', 'Gregorian and Hijri date and time to insert, plus a day counter');

  /* ---------- prayer times ---------- */
  function prayer() {
    var cfg = MX.get('pray', { city: 'Cairo', country: 'Egypt', method: 5 });
    var city = h('input', { class: 'mx-in', value: cfg.city, style: 'flex:1;min-width:100px' }), country = h('input', { class: 'mx-in', value: cfg.country, style: 'flex:1;min-width:100px' });
    var out = h('div', { class: 'mx-grid' }), nxt = h('div', { style: 'font-size:18px;text-align:center' });
    var NAMES = { Fajr: T('الفجر', 'Fajr'), Sunrise: T('الشروق', 'Sunrise'), Dhuhr: T('الظهر', 'Dhuhr'), Asr: T('العصر', 'Asr'), Maghrib: T('المغرب', 'Maghrib'), Isha: T('العشاء', 'Isha') };
    var last = null;
    function load() {
      out.innerHTML = ''; nxt.textContent = '…';
      cfg = { city: city.value.trim() || 'Cairo', country: country.value.trim() || 'Egypt', method: 5 }; MX.set('pray', cfg);
      fetch('https://api.aladhan.com/v1/timingsByCity?city=' + encodeURIComponent(cfg.city) + '&country=' + encodeURIComponent(cfg.country) + '&method=' + cfg.method).then(function (r) { return r.json(); }).then(function (j) {
        if (!j || !j.data || !j.data.timings) throw 0;
        var t = j.data.timings; last = t; var now = new Date(), best = null;
        Object.keys(NAMES).forEach(function (k) { var hm = t[k].slice(0, 5).split(':'), d = new Date(); d.setHours(+hm[0], +hm[1], 0, 0); var past = d < now;
          if (!past && !best) best = [k, d];
          out.append(h('div', { class: 'mx-row', style: 'justify-content:space-between;padding:6px 10px;border:1px solid var(--border,#444);border-radius:12px' + (best && best[0] === k ? ';border-color:var(--primary,#d4a84b)' : '') }, h('span', null, NAMES[k]), h('b', { style: 'direction:ltr' }, t[k].slice(0, 5)))); });
        if (best) { var mins = Math.round((best[1] - now) / 60000); nxt.textContent = T('الجاي: ' + NAMES[best[0]] + ' بعد ' + Math.floor(mins / 60) + ' ساعة و' + (mins % 60) + ' دقيقة', 'Next: ' + NAMES[best[0]] + ' in ' + Math.floor(mins / 60) + 'h ' + (mins % 60) + 'm'); }
        else nxt.textContent = T('خلصت صلوات النهاردة', 'No more prayers today');
      }).catch(function () { nxt.textContent = T('معرفتش أجيب المواعيد. اتأكد من المدينة والإنترنت.', 'Could not load times. Check the city and connection.'); });
    }
    MX.modal(T('مواعيد الصلاة', 'Prayer times'), h('div', { class: 'mx-card-b' }, h('div', { class: 'mx-row' }, city, country, MX.btn(T('حدّث', 'Load'), load, 'pri')), nxt, out,
      MX.btn(T('حط المواعيد في الرسالة', 'Put times in message'), function () { if (!last) return; MX.insert(Object.keys(NAMES).map(function (k) { return NAMES[k] + ' ' + last[k].slice(0, 5); }).join(' | ')); }),
      h('div', { class: 'mx-lbl' }, T('المواعيد من aladhan.com (الهيئة المصرية العامة للمساحة).', 'Times from aladhan.com (Egyptian General Authority of Survey method).'))));
    load();
  }
  MX.addTool({ id: 'prayer', group: 'more', icon: '🕌', ar: 'مواعيد الصلاة', en: 'Prayer times', run: prayer });
  MX.feature('prayer', 'مواعيد الصلاة لأي مدينة مع الصلاة الجاية والمدة المتبقية', 'Prayer times for any city with next prayer and countdown');

  /* ---------- azkar ---------- */
  var AZK = ['سبحان الله وبحمده، سبحان الله العظيم', 'لا إله إلا الله وحده لا شريك له، له الملك وله الحمد وهو على كل شيء قدير', 'أستغفر الله العظيم وأتوب إليه', 'لا حول ولا قوة إلا بالله', 'اللهم صلّ وسلّم على نبينا محمد', 'حسبنا الله ونعم الوكيل', 'سبحان الله، والحمد لله، ولا إله إلا الله، والله أكبر', 'ربنا آتنا في الدنيا حسنة وفي الآخرة حسنة وقنا عذاب النار', 'رب اشرح لي صدري ويسر لي أمري', 'اللهم إني أسألك العفو والعافية', 'جزاك الله خيرا', 'بارك الله فيك'];
  function azkar() {
    MX.modal(T('أذكار ودعاء', 'Azkar & duas'), h('div', { class: 'mx-card-b' }, AZK.map(function (z) { return h('button', { type: 'button', class: 'mx-hubb', style: 'min-height:0;white-space:normal', onclick: function () { MX.insert(z); MX.toast(T('اتضاف للرسالة', 'Added to message')); } }, z); })));
  }
  MX.addTool({ id: 'azkar', group: 'more', icon: '📿', ar: 'أذكار ودعاء للإدخال', en: 'Azkar & duas to insert', run: azkar });
  MX.feature('azkar', 'أذكار ودعاء قصيرة بضغطة تتضاف للرسالة', 'Short azkar and duas, one tap to insert');

  /* ---------- scheduled messages ---------- */
  function sched() {
    var body = h('div', { class: 'mx-card-b' });
    MX.modal(T('رسايل مجدولة', 'Scheduled messages'), body);
    function render() {
      var list = MX.get('sched', []).sort(function (a, b) { return a.at - b.at; }); body.innerHTML = '';
      var chat = MX.chatName();
      var txt = h('textarea', { class: 'mx-in', rows: 3, placeholder: T('نص الرسالة', 'Message text') });
      var mins = h('input', { class: 'mx-in', type: 'number', min: 1, value: 5, style: 'width:80px' });
      body.append(h('div', { class: 'mx-lbl' }, chat ? T('هتتبعت لمحادثة: ', 'Will send to chat: ') + chat : T('افتح المحادثة الأول عشان تتحدد.', 'Open a chat first to pick it.')), txt,
        h('div', { class: 'mx-row' }, h('span', { class: 'mx-lbl' }, T('بعد', 'In')), mins, h('span', { class: 'mx-lbl' }, T('دقيقة', 'min')), MX.btn(T('جدول', 'Schedule'), function () {
          if (!chat) return MX.toast(T('افتح محادثة الأول', 'Open a chat first')); if (!txt.value.trim()) return MX.toast(T('اكتب الرسالة', 'Write the message'));
          var l = MX.get('sched', []); l.push({ id: uid(), chat: chat, text: txt.value, at: Date.now() + Math.max(1, +mins.value || 1) * 60000 }); MX.set('sched', l); MX.toast(T('اتجدولت', 'Scheduled')); render();
        }, 'pri')),
        h('div', { class: 'mx-lbl' }, T('بتتبعت وانت فاتح التطبيق والمحادثة دي مفتوحة. لو مش مفتوحة هتتأجل لحد ما تفتحها.', 'Sends while the app is open with that chat open. Otherwise it waits until you open it.')));
      if (!list.length) body.append(h('div', { class: 'mx-lbl' }, T('مفيش رسايل مجدولة', 'Nothing scheduled')));
      list.forEach(function (s) { body.append(h('div', { class: 'mx-row', style: 'justify-content:space-between;border:1px solid var(--border,#444);border-radius:12px;padding:8px 10px' }, h('div', { style: 'min-width:0;flex:1' }, h('div', { class: 'mx-lbl' }, new Date(s.at).toLocaleTimeString() + ' · ' + s.chat), h('div', { style: 'overflow:hidden;text-overflow:ellipsis;white-space:nowrap' }, s.text)), MX.btn('✕', function () { MX.set('sched', MX.get('sched', []).filter(function (y) { return y.id !== s.id; })); render(); }, 'sm'))); });
    }
    render();
  }
  var busy = false;
  function schedTick() {
    if (busy) return; var l = MX.get('sched', []), now = Date.now();
    var due = l.filter(function (s) { return s.at <= now && s.chat === MX.chatName() && MX.composer(); })[0];
    if (!due) return;
    var sb, c = MX.composer(), keep = c.value; busy = true;
    MX.set('sched', l.filter(function (s) { return s.id !== due.id; }));
    MX.setText(due.text);
    setTimeout(function () { sb = sendBtn(); if (sb) { sb.click(); MX.toast(T('اتبعتت الرسالة المجدولة', 'Scheduled message sent')); setTimeout(function () { MX.setText(keep); busy = false; }, 600); } else { MX.setText(keep); MX.toast(T('معرفتش ألاقي زرار الإرسال', 'Could not find the send button')); busy = false; } }, 300);
  }
  MX._schedTick = schedTick; setInterval(schedTick, 4000);
  MX.addTool({ id: 'sched', group: 'chat', icon: '🕓', ar: 'جدولة رسالة', en: 'Schedule a message', run: sched });
  MX.feature('sched', 'جدولة رسالة تتبعت بعد دقايق في نفس المحادثة', 'Schedule a message to send after a delay in the same chat');

  /* ---------- ready sticker pack ---------- */
  var PACK = [['تمام يا هندسة', '#e11d48'], ['ولا يهمك', '#0d9488'], ['على راسي', '#7c3aed'], ['حاضر', '#2563eb'], ['ماشي', '#16a34a'], ['استنى شوية', '#ea580c'], ['مبروك 🎉', '#db2777'], ['الله يسلمك', '#0891b2'], ['صباح الفل', '#ca8a04'], ['تصبح على خير 🌙', '#4338ca'], ['شكرا ❤️', '#be123c'], ['آسف 🙏', '#475569']];
  function mkSticker(txt, col) {
    var cv = h('canvas'); cv.width = 512; cv.height = 512; var x = cv.getContext('2d');
    x.font = '700 64px Tahoma, Arial, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.direction = 'rtl';
    var words = txt.split(' '), lines = [], cur = '';
    words.forEach(function (w) { var t = cur ? cur + ' ' + w : w; if (x.measureText(t).width > 400 && cur) { lines.push(cur); cur = w; } else cur = t; }); lines.push(cur);
    var ph = lines.length * 80 + 60, pw = Math.min(480, Math.max.apply(null, lines.map(function (l) { return x.measureText(l).width; })) + 70), y0 = 256 - ph / 2;
    x.fillStyle = col; x.beginPath(); if (x.roundRect) x.roundRect(256 - pw / 2, y0, pw, ph, 40); else x.rect(256 - pw / 2, y0, pw, ph); x.fill();
    x.lineWidth = 8; x.strokeStyle = '#fff'; x.stroke(); x.fillStyle = '#fff';
    lines.forEach(function (l, i) { x.fillText(l, 256, y0 + 30 + 40 + i * 80); });
    return cv;
  }
  MX.mkSticker = mkSticker;
  function pack() {
    var grid = h('div', { class: 'mx-grid', style: 'grid-template-columns:repeat(3,minmax(0,1fr))' }, PACK.map(function (p) {
      var cv = mkSticker(p[0], p[1]); cv.style.cssText = 'width:100%;height:auto;cursor:pointer;border-radius:12px;background:var(--muted,#2a2926)';
      cv.setAttribute('role', 'button'); cv.setAttribute('aria-label', p[0]);
      cv.onclick = function () { MX.canvasBlob(cv, 'image/png').then(function (b) { if (MX.sendFile(new File([b], 'sticker.png', { type: 'image/png' }), 'sticker')) MX.toast(T('اكمل في شاشة الملصق', 'Finish in the sticker dialog')); }); };
      return cv; }));
    MX.modal(T('ملصقات جاهزة', 'Ready-made stickers'), h('div', { class: 'mx-card-b' }, h('div', { class: 'mx-lbl' }, T('اضغط على ملصق عشان تبعته للمحادثة المفتوحة.', 'Tap a sticker to send it to the open chat.')), grid));
  }
  MX.addTool({ id: 'pack', group: 'emoji', icon: '🗂️', ar: 'ملصقات جاهزة بالمصري', en: 'Ready-made sticker pack', run: pack });
  MX.feature('pack', 'حزمة 12 ملصق جاهز بالعامية المصرية بضغطة واحدة', 'Pack of 12 ready-made Egyptian Arabic text stickers, one tap to send');
});
window.__mx && window.__mx.module('actions', function (MX) {
  var h = MX.h, T = MX.T;
  function uid() { return Date.now().toString(36) + Math.random().toString(36).slice(2, 6); }
  var A = MX.msgActions;
  A.push({ icon: '✅', label: function () { return T('أضفها للمهام', 'Add to to-do'); }, run: function (i) { var l = MX.get('todos', []); l.push({ id: uid(), t: (i.text || i.attach || '').slice(0, 160), d: false }); MX.set('todos', l); MX.toast(T('اتضافت للمهام', 'Added to to-do')); } });
  A.push({ icon: '📝', label: function () { return T('احفظها كملاحظة', 'Save as note'); }, run: function (i) { var l = MX.get('notes', []); l.unshift({ id: uid(), t: MX.chatName() || T('رسالة', 'Message'), b: i.text || i.attach || '', at: Date.now() }); MX.set('notes', l); MX.toast(T('اتحفظت في الملاحظات', 'Saved to notes')); } });
  A.push({ icon: '⏰', label: function () { return T('فكّرني بيها', 'Remind me about it'); }, run: function (i, close) {
    function add(mins) { var l = MX.get('rem', []); l.push({ id: uid(), t: (MX.chatName() ? MX.chatName() + ': ' : '') + (i.text || i.attach || '').slice(0, 100), at: Date.now() + mins * 60000 }); MX.set('rem', l); MX.toast(T('اتضاف التذكير', 'Reminder added')); m.close(); close(); }
    var m = MX.modal(T('فكّرني بعد', 'Remind me in'), h('div', { class: 'mx-card-b' }, h('div', { class: 'mx-row' }, [[10, T('10 دقايق', '10 min')], [60, T('ساعة', '1 hour')], [180, T('3 ساعات', '3 hours')], [1440, T('بكرة', 'Tomorrow')]].map(function (x) { return MX.btn(x[1], function () { add(x[0]); }); }))));
  } });
  A.push({ icon: '🖼️', label: function () { return T('كارت اقتباس', 'Quote card'); }, run: function (i, close) { close(); qcard(i.text || ''); } });

  /* ---------- quote card ---------- */
  var STY = [['#1e1b4b', '#7c3aed', '#fff'], ['#0f172a', '#0ea5e9', '#fff'], ['#431407', '#f97316', '#fff'], ['#052e16', '#22c55e', '#fff'], ['#500724', '#ec4899', '#fff'], ['#f5f0e6', '#d6c7a1', '#2b2b2b']];
  function draw(cv, text, who, sty) {
    var W = 1080, x = cv.getContext('2d'); cv.width = W; var pad = 90, fs = 54; x.font = '700 ' + fs + 'px Tahoma, Arial, sans-serif';
    var rtl = /[\u0600-\u06FF]/.test(text); x.direction = rtl ? 'rtl' : 'ltr';
    var lines = []; text.split('\n').forEach(function (para) { var cur = ''; para.split(' ').forEach(function (w) { var t = cur ? cur + ' ' + w : w; if (x.measureText(t).width > W - 2 * pad && cur) { lines.push(cur); cur = w; } else cur = t; }); lines.push(cur); });
    lines = lines.slice(0, 18); var H = Math.max(600, pad * 2 + lines.length * fs * 1.5 + 160); cv.height = H; x = cv.getContext('2d');
    var g = x.createLinearGradient(0, 0, W, H); g.addColorStop(0, sty[0]); g.addColorStop(1, sty[1]); x.fillStyle = g; x.fillRect(0, 0, W, H);
    x.font = '700 ' + fs + 'px Tahoma, Arial, sans-serif'; x.direction = rtl ? 'rtl' : 'ltr'; x.textAlign = rtl ? 'right' : 'left'; x.fillStyle = sty[2]; x.globalAlpha = .35; x.font = '700 200px Georgia, serif'; x.fillText('“', rtl ? W - pad : pad, pad + 150); x.globalAlpha = 1;
    x.font = '700 ' + fs + 'px Tahoma, Arial, sans-serif'; lines.forEach(function (l, k) { x.fillText(l, rtl ? W - pad : pad, pad + 120 + k * fs * 1.5); });
    x.font = '400 36px Tahoma, Arial, sans-serif'; x.globalAlpha = .8; x.fillText('— ' + who, rtl ? W - pad : pad, H - 70); x.globalAlpha = 1;
  }
  function qcard(prefill) {
    var c = MX.composer(); var ta = h('textarea', { class: 'mx-in', rows: 4, placeholder: T('اكتب أو الصق الاقتباس', 'Type or paste the quote') }); ta.value = prefill || (c && c.value) || '';
    var who = h('input', { class: 'mx-in', value: MX.chatName() || '', placeholder: T('الاسم', 'Name') }), si = 0, cv = h('canvas', { style: 'width:100%;height:auto;border-radius:12px' });
    function paint() { draw(cv, ta.value.trim() || '…', who.value, STY[si]); }
    ta.oninput = paint; who.oninput = paint;
    var sw = h('div', { class: 'mx-row' }, STY.map(function (s, k) { return h('button', { type: 'button', 'aria-label': 'style ' + (k + 1), class: 'mx-b sm', style: 'width:36px;height:36px;padding:0;background:linear-gradient(135deg,' + s[0] + ',' + s[1] + ')', onclick: function () { si = k; paint(); } }); }));
    function blob() { return MX.canvasBlob(cv, 'image/png'); }
    MX.modal(T('كارت اقتباس', 'Quote card'), h('div', { class: 'mx-card-b' }, ta, who, sw, cv, h('div', { class: 'mx-row' },
      MX.btn(T('نزّل PNG', 'Download PNG'), function () { blob().then(function (b) { MX.download(b, 'quote.png'); }); }),
      MX.btn(T('انسخ كصورة', 'Copy image'), function () { blob().then(function (b) { try { navigator.clipboard.write([new ClipboardItem({ 'image/png': b })]).then(function () { MX.toast(T('اتنسخت', 'Copied')); }); } catch (e) { MX.toast(T('النسخ مش مدعوم', 'Copy not supported')); } }); }),
      MX.btn(T('ابعتها كصورة', 'Send as photo'), function () { blob().then(function (b) { if (MX.sendFile(new File([b], 'quote.png', { type: 'image/png' }), 'media')) MX.toast(T('كمّل في شاشة الصورة', 'Finish in the photo dialog')); }); }, 'pri'))), { wide: true });
    paint();
  }
  MX.qcard = qcard;
  MX.addTool({ id: 'qcard', group: 'tools', icon: '🖼️', ar: 'كارت اقتباس كصورة', en: 'Quote card image', run: function () { qcard(''); } });
  MX.feature('qcard', 'كارت اقتباس: حوّل أي نص لصورة بـ 6 ألوان (تنزيل، نسخ، أو إرسال كصورة)', 'Quote card: turn any text into an image in 6 styles (download, copy or send as photo)');
  MX.feature('msg.todo', 'من أدوات الرسالة: أضفها للمهام', 'From message tools: add to to-do');
  MX.feature('msg.note', 'من أدوات الرسالة: احفظها كملاحظة', 'From message tools: save as note');
  MX.feature('msg.remind', 'من أدوات الرسالة: فكّرني بيها بعد 10 دقايق / ساعة / 3 ساعات / بكرة', 'From message tools: remind me later (10 min, 1 h, 3 h, tomorrow)');

  /* ---------- emoji suggestions while typing ---------- */
  var idx = null;
  function build() { idx = {}; var KW = MX.emojiKW || {}; Object.keys(KW).forEach(function (e) { KW[e].toLowerCase().split(/\s+/).forEach(function (w) { if (w.length > 1) (idx[w] = idx[w] || []).indexOf(e) < 0 && idx[w].push(e); }); }); }
  var bar = h('div', { class: 'mx-sug', style: 'display:none' }); document.body.appendChild(bar);
  MX.css('.mx-sug{position:fixed;z-index:2147483000;display:flex;gap:4px;background:var(--popover,#222);border:1px solid var(--border,#444);border-radius:999px;padding:3px 6px;box-shadow:0 4px 16px #0006}.mx-sug button{background:none;border:0;font-size:22px;cursor:pointer;border-radius:999px;width:38px;height:36px;padding:0}.mx-sug button:hover{background:var(--accent,#333)}');
  function hideSug() { bar.style.display = 'none'; }
  function suggest() {
    if (!MX.get('sug', true)) return hideSug(); var c = MX.composer(); if (!c) return hideSug(); if (!idx) build();
    var v = c.value, pos = c.selectionStart == null ? v.length : c.selectionStart, m = v.slice(0, pos).match(/([\p{L}\p{N}]{2,})$/u);
    if (!m) return hideSug(); var w = m[1].toLowerCase(), found = idx[w] ? idx[w].slice() : [];
    if (w.length >= 3) Object.keys(idx).forEach(function (k) { if (k !== w && k.indexOf(w) === 0) idx[k].forEach(function (e) { if (found.indexOf(e) < 0) found.push(e); }); });
    found = found.slice(0, 6); if (!found.length) return hideSug();
    bar.innerHTML = ''; found.forEach(function (e) { bar.append(h('button', { type: 'button', onmousedown: function (ev) { ev.preventDefault(); }, onclick: function () { var cc = MX.composer(), p = cc.selectionStart == null ? cc.value.length : cc.selectionStart; MX.setText(cc.value.slice(0, p) + ' ' + e + cc.value.slice(p), p + e.length + 1); hideSug(); cc.focus(); } }, e)); });
    var r = c.closest('.chat-composer').getBoundingClientRect(); bar.style.display = 'flex'; bar.style.top = Math.round(r.top - 48) + 'px'; bar.style.left = Math.round(Math.max(8, r.left + 8)) + 'px';
  }
  document.addEventListener('input', function (e) { if (e.target && e.target.id === 'message') suggest(); }, true);
  document.addEventListener('click', function (e) { if (!e.target.closest || !e.target.closest('.mx-sug')) hideSug(); });
  MX.addTool({ id: 'sug', group: 'emoji', icon: '💡', ar: 'اقتراح إيموجي وانت بتكتب (شغّل/وقّف)', en: 'Emoji suggestions while typing (on/off)', run: function () { var on = !MX.get('sug', true); MX.set('sug', on); if (!on) hideSug(); MX.toast(on ? T('الاقتراحات شغالة', 'Suggestions on') : T('الاقتراحات واقفة', 'Suggestions off')); } });
  MX.feature('sug', 'اقتراح إيموجي وانت بتكتب الكلمة (بالعربي والإنجليزي) وتضغط عشان تضيفه', 'Emoji suggestions while you type a word (Arabic and English), tap to add');
});
window.__mx && window.__mx.module('extra', function (MX) {
  var h = MX.h, T = MX.T;
  function copy(t) { try { navigator.clipboard.writeText(t).then(function () { MX.toast(T('اتنسخ', 'Copied')); }); } catch (e) { MX.toast(T('النسخ مش مدعوم', 'Copy not supported')); } }

  /* ---------- links in this chat ---------- */
  function links() {
    var seen = {}, rows = [];
    MX.$$('[role=log] ol > li[id^=message-]').forEach(function (li) {
      var t = li.querySelector('.chat-message-text'); if (!t) return;
      (t.textContent.match(/https?:\/\/[^\s]+/g) || []).forEach(function (u) { u = u.replace(/[)\].,،؟!]+$/, ''); if (!seen[u]) { seen[u] = 1; rows.push(u); } });
    });
    var body = h('div', { class: 'mx-card-b' }, h('div', { class: 'mx-lbl' }, T('الروابط في الرسايل المحمّلة (انزل لفوق لتحميل أكتر).', 'Links in the loaded messages (scroll up to load more).')));
    if (!rows.length) body.append(h('div', null, T('مفيش روابط', 'No links found')));
    rows.forEach(function (u) { var host = u; try { host = new URL(u).hostname; } catch (e) {} body.append(h('div', { class: 'mx-row', style: 'justify-content:space-between;border:1px solid var(--border,#444);border-radius:12px;padding:8px 10px;gap:8px' }, h('div', { style: 'min-width:0;flex:1;direction:ltr;text-align:start' }, h('b', null, host), h('div', { class: 'mx-lbl', style: 'overflow:hidden;text-overflow:ellipsis;white-space:nowrap' }, u)), h('a', { class: 'mx-b sm', href: u, target: '_blank', rel: 'noopener noreferrer' }, T('افتح', 'Open')), MX.btn(T('انسخ', 'Copy'), function () { copy(u); }, 'sm'))); });
    if (rows.length) body.append(MX.btn(T('انسخ الكل', 'Copy all'), function () { copy(rows.join('\n')); }));
    MX.modal(T('روابط المحادثة', 'Chat links') + ' (' + rows.length + ')', body);
  }
  MX.addTool({ id: 'links', group: 'chat', icon: '🔗', ar: 'كل الروابط في المحادثة', en: 'All links in this chat', run: links });
  MX.feature('links', 'قايمة بكل الروابط اللي في المحادثة (فتح، نسخ، نسخ الكل)', 'List of every link in the chat (open, copy, copy all)');

  /* ---------- private note per chat ---------- */
  function chatNote() {
    var name = MX.chatName(); if (!name) return MX.toast(T('افتح محادثة الأول', 'Open a chat first'));
    var all = MX.get('chatnotes', {}), ta = h('textarea', { class: 'mx-in', rows: 7, placeholder: T('ملاحظة خاصة بيك عن المحادثة دي. محدش تاني بيشوفها.', 'A private note about this chat. Nobody else sees it.') }); ta.value = all[name] || '';
    var m = MX.modal(T('ملاحظة خاصة: ', 'Private note: ') + name, h('div', { class: 'mx-card-b' }, ta, h('div', { class: 'mx-row' }, MX.btn(T('حفظ', 'Save'), function () { var a = MX.get('chatnotes', {}); if (ta.value.trim()) a[name] = ta.value; else delete a[name]; MX.set('chatnotes', a); MX.toast(T('اتحفظت', 'Saved')); m.close(); }, 'pri'), MX.btn(T('امسح', 'Delete'), function () { var a = MX.get('chatnotes', {}); delete a[name]; MX.set('chatnotes', a); m.close(); }))));
  }
  MX.addTool({ id: 'chatnote', group: 'chat', icon: '🗒️', ar: 'ملاحظة خاصة عن المحادثة', en: 'Private note about this chat', run: chatNote });
  MX.feature('chatnote', 'ملاحظة خاصة لكل محادثة بتتحفظ على جهازك', 'A private note for each chat, saved on your device');

  /* ---------- unit converter ---------- */
  var U = {
    len: [T('الطول', 'Length'), { m: 1, km: 1000, cm: .01, mm: .001, mile: 1609.344, yard: .9144, ft: .3048, inch: .0254 }],
    mass: [T('الوزن', 'Weight'), { kg: 1, g: .001, mg: 1e-6, ton: 1000, lb: .45359237, oz: .028349523125 }],
    vol: [T('الحجم', 'Volume'), { L: 1, mL: .001, 'm³': 1000, gal: 3.785411784, cup: .2365882365, 'fl oz': .0295735295625 }],
    area: [T('المساحة', 'Area'), { 'm²': 1, 'km²': 1e6, 'ha': 1e4, 'فدان': 4200.83, 'ft²': .09290304, 'acre': 4046.8564224 }],
    data: [T('البيانات', 'Data'), { B: 1, KB: 1024, MB: 1048576, GB: 1073741824, TB: 1099511627776 }],
    time: [T('الوقت', 'Time'), { s: 1, min: 60, h: 3600, day: 86400, week: 604800 }],
    temp: [T('الحرارة', 'Temperature'), { '°C': 1, '°F': 1, K: 1 }]
  };
  function conv(cat, v, a, b) {
    if (cat === 'temp') { var c = a === '°C' ? v : a === '°F' ? (v - 32) * 5 / 9 : v - 273.15; return b === '°C' ? c : b === '°F' ? c * 9 / 5 + 32 : c + 273.15; }
    var t = U[cat][1]; return v * t[a] / t[b];
  }
  MX.convert = conv;
  function converter() {
    var cat = 'len', sel = h('select', { class: 'mx-in' }, Object.keys(U).map(function (k) { return h('option', { value: k }, U[k][0]); }));
    var val = h('input', { class: 'mx-in', type: 'number', value: 1, style: 'width:110px' }), fa = h('select', { class: 'mx-in' }), fb = h('select', { class: 'mx-in' }), out = h('div', { style: 'font-size:22px;text-align:center;direction:ltr;word-break:break-all' });
    function fill() { cat = sel.value; var k = Object.keys(U[cat][1]); [fa, fb].forEach(function (s, i) { s.replaceChildren.apply(s, k.map(function (x) { return h('option', { value: x }, x); })); s.value = k[i === 0 ? 0 : Math.min(1, k.length - 1)]; }); upd(); }
    function upd() { var r = conv(cat, +val.value, fa.value, fb.value); out.textContent = isFinite(r) ? (+val.value) + ' ' + fa.value + ' = ' + (Math.round(r * 1e6) / 1e6) + ' ' + fb.value : '—'; }
    [sel, fa, fb].forEach(function (e) { e.onchange = e === sel ? fill : upd; }); val.oninput = upd;
    MX.modal(T('محوّل الوحدات', 'Unit converter'), h('div', { class: 'mx-card-b' }, sel, h('div', { class: 'mx-row' }, val, fa, h('span', null, '→'), fb), out, MX.btn(T('حط النتيجة في الرسالة', 'Put result in message'), function () { MX.insert(out.textContent); }, 'pri'))); fill();
  }
  MX.addTool({ id: 'units', group: 'tools', icon: '📐', ar: 'محوّل الوحدات (طول، وزن، حرارة، فدان…)', en: 'Unit converter', run: converter });
  MX.feature('units', 'محوّل وحدات: طول، وزن، حجم، مساحة (بالفدان)، بيانات، وقت، حرارة', 'Unit converter: length, weight, volume, area (incl. feddan), data, time, temperature');

  /* ---------- world clock ---------- */
  var ZONES = [['Africa/Cairo', T('القاهرة', 'Cairo')], ['Asia/Riyadh', T('الرياض', 'Riyadh')], ['Asia/Dubai', T('دبي', 'Dubai')], ['Europe/London', T('لندن', 'London')], ['Europe/Paris', T('باريس', 'Paris')], ['America/New_York', T('نيويورك', 'New York')], ['America/Los_Angeles', T('لوس أنجلوس', 'Los Angeles')], ['Asia/Tokyo', T('طوكيو', 'Tokyo')], ['Australia/Sydney', T('سيدني', 'Sydney')]];
  function zoneTxt(z, d) { return new Intl.DateTimeFormat('en-GB', { timeZone: z, hour: '2-digit', minute: '2-digit', weekday: 'short' }).format(d); }
  function clock() {
    var when = h('input', { class: 'mx-in', type: 'datetime-local' }), box = h('div', { class: 'mx-grid' });
    function paint() { var d = when.value ? new Date(when.value) : new Date(); box.replaceChildren.apply(box, ZONES.map(function (z) { var t = zoneTxt(z[0], d); return h('div', { class: 'mx-row', style: 'justify-content:space-between;padding:6px 10px;border:1px solid var(--border,#444);border-radius:12px' }, h('span', null, z[1]), h('b', { style: 'direction:ltr' }, t), MX.btn(T('أدخل', 'Insert'), function () { MX.insert(z[1] + ' ' + t); }, 'sm')); })); }
    when.onchange = paint; paint();
    MX.modal(T('ساعة العالم', 'World clock'), h('div', { class: 'mx-card-b' }, h('div', { class: 'mx-lbl' }, T('اختار وقت من عندك (بتوقيتك) وشوف بيساوي كام في المدن التانية.', 'Pick a time in your timezone to see it in other cities.')), when, box));
  }
  MX.addTool({ id: 'clock', group: 'tools', icon: '🌍', ar: 'ساعة العالم وتحويل الوقت', en: 'World clock & time converter', run: clock });
  MX.feature('clock', 'ساعة العالم: 9 مدن مع تحويل أي وقت بتوقيتك', 'World clock: 9 cities with time conversion from your timezone');

  /* ---------- password generator ---------- */
  function passgen() {
    var len = h('input', { type: 'range', min: 8, max: 48, value: 16, style: 'flex:1' }), lv = h('b', null, '16'), out = h('div', { class: 'mx-in', style: 'direction:ltr;word-break:break-all;font-family:monospace;font-size:15px;min-height:42px' });
    var opt = { u: true, l: true, n: true, s: true }, ck = {};
    function gen() {
      var sets = { u: 'ABCDEFGHJKLMNPQRSTUVWXYZ', l: 'abcdefghijkmnopqrstuvwxyz', n: '23456789', s: '!@#$%^&*-_+=?' }, pool = '', req = [];
      Object.keys(sets).forEach(function (k) { if (ck[k].checked) { pool += sets[k]; req.push(sets[k]); } }); if (!pool) { out.textContent = '—'; return; }
      var n = +len.value, a = new Uint32Array(n + req.length), r = []; crypto.getRandomValues(a);
      for (var i = 0; i < n; i++) r.push(pool[a[i] % pool.length]);
      req.forEach(function (s, j) { r[a[n + j] % n] = s[a[j] % s.length]; });
      out.textContent = r.join(''); lv.textContent = n;
    }
    var chk = h('div', { class: 'mx-row' }, [['u', 'A-Z'], ['l', 'a-z'], ['n', '0-9'], ['s', '!@#']].map(function (x) { var c = h('input', { type: 'checkbox', checked: true, onchange: gen }); ck[x[0]] = c; return h('label', { class: 'mx-row' }, c, x[1]); }));
    len.oninput = gen;
    MX.modal(T('مولّد كلمات سر', 'Password generator'), h('div', { class: 'mx-card-b' }, h('div', { class: 'mx-row' }, h('span', null, T('الطول', 'Length')), len, lv), chk, out, h('div', { class: 'mx-row' }, MX.btn(T('جدّد', 'Regenerate'), gen), MX.btn(T('انسخ', 'Copy'), function () { copy(out.textContent); }, 'pri')), h('div', { class: 'mx-lbl' }, T('بتتولّد على جهازك ومبتتبعتش لأي مكان. متحطهاش في رسالة.', 'Generated on your device, never sent anywhere. Do not put it in a message.')))); gen();
  }
  MX.addTool({ id: 'passgen', group: 'privacy', icon: '🔑', ar: 'مولّد كلمات سر قوية', en: 'Strong password generator', run: passgen });
  MX.feature('passgen', 'مولّد كلمات سر عشوائية آمنة (8 لـ 48 حرف) على جهازك', 'Secure random password generator (8 to 48 chars), on-device');
});
window.__mx && window.__mx.module('media', function (MX) {
  var h = MX.h, T = MX.T;
  function uid() { return Date.now().toString(36) + Math.random().toString(36).slice(2, 6); }

  /* ---------- photo editor ---------- */
  var FILTERS = [['none', T('بدون', 'None'), 'none'], ['gray', T('أبيض وأسود', 'B&W'), 'grayscale(1)'], ['sepia', T('سيبيا', 'Sepia'), 'sepia(.9)'], ['warm', T('دافئ', 'Warm'), 'saturate(1.4) sepia(.25) hue-rotate(-10deg)'], ['cool', T('بارد', 'Cool'), 'saturate(1.2) hue-rotate(15deg)'], ['bright', T('مضيء', 'Bright'), 'brightness(1.25) contrast(1.05)'], ['contrast', T('تباين', 'Contrast'), 'contrast(1.4)'], ['blur', T('تغبيش', 'Blur'), 'blur(3px)'], ['invert', T('معكوس', 'Invert'), 'invert(1)']];
  function photo(file0) {
    var st = { img: null, filter: 'none', rot: 0, flip: false, max: 1280, top: '', bottom: '' }, cv = h('canvas', { style: 'width:100%;height:auto;border-radius:12px;background:var(--muted,#2a2926);max-height:50dvh;object-fit:contain' });
    var fin = h('input', { type: 'file', accept: 'image/*', style: 'display:none', onchange: function () { load(fin.files[0]); } });
    function load(f) { if (!f) return; var u = URL.createObjectURL(f), im = new Image(); im.onload = function () { st.img = im; paint(); }; im.src = u; }
    function paint() {
      if (!st.img) { cv.width = 600; cv.height = 300; var x0 = cv.getContext('2d'); x0.fillStyle = '#888'; x0.font = '28px sans-serif'; x0.textAlign = 'center'; x0.fillText(T('اختار صورة', 'Choose a photo'), 300, 150); return; }
      var im = st.img, s = Math.min(1, st.max / Math.max(im.width, im.height)), w = Math.round(im.width * s), hh = Math.round(im.height * s), sw = st.rot % 180 ? hh : w, sh = st.rot % 180 ? w : hh;
      cv.width = sw; cv.height = sh; var x = cv.getContext('2d'); x.save(); x.translate(sw / 2, sh / 2); x.rotate(st.rot * Math.PI / 180); if (st.flip) x.scale(-1, 1);
      x.filter = FILTERS.filter(function (f) { return f[0] === st.filter; })[0][2]; x.drawImage(im, -w / 2, -hh / 2, w, hh); x.restore(); x.filter = 'none';
      var fs = Math.round(sw / 10); x.font = '900 ' + fs + 'px Impact, Tahoma, Arial, sans-serif'; x.textAlign = 'center'; x.lineWidth = fs / 7; x.strokeStyle = '#000'; x.fillStyle = '#fff'; x.lineJoin = 'round';
      if (st.top) { x.textBaseline = 'top'; x.strokeText(st.top, sw / 2, fs * .3, sw * .94); x.fillText(st.top, sw / 2, fs * .3, sw * .94); }
      if (st.bottom) { x.textBaseline = 'bottom'; x.strokeText(st.bottom, sw / 2, sh - fs * .3, sw * .94); x.fillText(st.bottom, sw / 2, sh - fs * .3, sw * .94); }
    }
    MX._photoState = st;
    function blob(type) { if (!st.img) { MX.toast(T('اختار صورة الأول', 'Choose a photo first')); return Promise.resolve(null); } return MX.canvasBlob(cv, type || 'image/jpeg', .9); }
    var fr = h('div', { class: 'mx-row' }, FILTERS.map(function (f) { return h('button', { type: 'button', class: 'mx-b sm', onclick: function () { st.filter = f[0]; paint(); } }, f[1]); }));
    var sz = h('select', { class: 'mx-in', onchange: function (e) { st.max = +e.target.value; paint(); } }, [[640, T('صغيرة 640', 'Small 640')], [1280, T('متوسطة 1280', 'Medium 1280')], [1920, T('كبيرة 1920', 'Large 1920')]].map(function (o) { return h('option', { value: o[0], selected: o[0] === 1280 }, o[1]); }));
    var top = h('input', { class: 'mx-in', placeholder: T('كلام فوق', 'Top text'), oninput: function (e) { st.top = e.target.value; paint(); } }), bot = h('input', { class: 'mx-in', placeholder: T('كلام تحت', 'Bottom text'), oninput: function (e) { st.bottom = e.target.value; paint(); } });
    MX.modal(T('محرر الصور', 'Photo editor'), h('div', { class: 'mx-card-b' }, fin, cv,
      h('div', { class: 'mx-row' }, MX.btn(T('اختار صورة', 'Choose photo'), function () { fin.click(); }, 'pri'), MX.btn('⟳ 90°', function () { st.rot = (st.rot + 90) % 360; paint(); }), MX.btn(T('قلب', 'Flip'), function () { st.flip = !st.flip; paint(); }), sz),
      fr, h('div', { class: 'mx-row' }, top, bot),
      h('div', { class: 'mx-row' }, MX.btn(T('نزّل', 'Download'), function () { blob().then(function (b) { if (b) MX.download(b, 'photo.jpg'); }); }), MX.btn(T('ابعتها كصورة', 'Send as photo'), function () { blob().then(function (b) { if (b && MX.sendFile(new File([b], 'photo.jpg', { type: 'image/jpeg' }), 'media')) MX.toast(T('كمّل في شاشة الصورة', 'Finish in the photo dialog')); }); }, 'pri'))), { wide: true });
    paint(); if (file0) load(file0);
  }
  MX.photoEditor = photo;
  MX.addTool({ id: 'photo', group: 'tools', icon: '📷', ar: 'محرر صور: فلاتر، تدوير، تصغير، ميم', en: 'Photo editor: filters, rotate, resize, meme text', run: function () { photo(); } });
  MX.feature('photo', 'محرر صور: 9 فلاتر، تدوير، قلب، تصغير الحجم، كلام فوق وتحت للميمز، تنزيل أو إرسال كصورة', 'Photo editor: 9 filters, rotate, flip, resize, top/bottom meme text, download or send as photo');

  /* ---------- chat snapshot image ---------- */
  function snap() {
    var lis = MX.$$('[role=log] ol > li[id^=message-]'); if (!lis.length) return MX.toast(T('افتح محادثة الأول', 'Open a chat first'));
    var n = h('input', { type: 'range', min: 1, max: Math.min(30, lis.length), value: Math.min(8, lis.length), style: 'flex:1' }), nl = h('b', null, String(Math.min(8, lis.length))), hide = h('input', { type: 'checkbox' });
    var cv = h('canvas', { style: 'width:100%;height:auto;border-radius:12px;max-height:55dvh;object-fit:contain' });
    function rows() { return lis.slice(-n.value).map(function (li) { var t = li.querySelector('.chat-message-text'); return { mine: /justify-end/.test(li.className), text: t ? t.textContent.trim() : T('[وسائط]', '[media]') }; }); }
    function paint() {
      nl.textContent = n.value; var R = rows(), W = 900, pad = 36, maxW = 640, f = '32px Tahoma, Arial, sans-serif', y = pad, boxes = [], c0 = document.createElement('canvas').getContext('2d'); c0.font = f;
      R.forEach(function (r) { var lines = [], cur = ''; r.text.split('\n').forEach(function (p) { cur = ''; p.split(' ').forEach(function (w) { var t = cur ? cur + ' ' + w : w; if (c0.measureText(t).width > maxW - 40 && cur) { lines.push(cur); cur = w; } else cur = t; }); lines.push(cur); }); var bw = Math.min(maxW, Math.max.apply(null, lines.map(function (l) { return c0.measureText(l).width; })) + 40), bh = lines.length * 44 + 28; boxes.push({ r: r, lines: lines, bw: bw, bh: bh, y: y }); y += bh + 18; });
      var title = hide.checked ? '' : MX.chatName(); var top = title ? 70 : 0; cv.width = W; cv.height = y + pad + top; var x = cv.getContext('2d');
      x.fillStyle = '#0f1115'; x.fillRect(0, 0, W, cv.height); x.font = f;
      if (title) { x.fillStyle = '#d4a84b'; x.font = '700 34px Tahoma, Arial, sans-serif'; x.textAlign = 'center'; x.fillText(title, W / 2, 52); x.font = f; }
      boxes.forEach(function (b) { var bx = b.r.mine ? W - pad - b.bw : pad, by = b.y + top; x.fillStyle = b.r.mine ? '#7a5c14' : '#262b33'; x.beginPath(); if (x.roundRect) x.roundRect(bx, by, b.bw, b.bh, 22); else x.rect(bx, by, b.bw, b.bh); x.fill(); x.fillStyle = '#fff'; x.textBaseline = 'alphabetic';
        var rtl = /[\u0600-\u06FF]/.test(b.r.text); x.direction = rtl ? 'rtl' : 'ltr'; x.textAlign = rtl ? 'right' : 'left'; b.lines.forEach(function (l, i) { x.fillText(l, rtl ? bx + b.bw - 20 : bx + 20, by + 44 + i * 44 - 6); }); });
    }
    n.oninput = paint; hide.onchange = paint;
    MX.modal(T('صورة من المحادثة', 'Chat snapshot'), h('div', { class: 'mx-card-b' }, h('div', { class: 'mx-lbl' }, T('بتحوّل آخر رسايل لصورة تتشارك. النص بس، والوسائط بتظهر [وسائط].', 'Turns the latest messages into a shareable image. Text only; media shows as [media].')),
      h('div', { class: 'mx-row' }, h('span', null, T('عدد الرسايل', 'Messages')), n, nl), h('label', { class: 'mx-row' }, hide, T('اخفي اسم المحادثة', 'Hide chat name')), cv,
      h('div', { class: 'mx-row' }, MX.btn(T('نزّل PNG', 'Download PNG'), function () { MX.canvasBlob(cv).then(function (b) { MX.download(b, 'chat.png'); }); }), MX.btn(T('انسخ كصورة', 'Copy image'), function () { MX.canvasBlob(cv).then(function (b) { try { navigator.clipboard.write([new ClipboardItem({ 'image/png': b })]).then(function () { MX.toast(T('اتنسخت', 'Copied')); }); } catch (e) { MX.toast(T('النسخ مش مدعوم', 'Copy not supported')); } }); })))); paint();
  }
  MX.addTool({ id: 'snap', group: 'chat', icon: '📸', ar: 'صورة من المحادثة (لقطة)', en: 'Chat snapshot image', run: snap });
  MX.feature('snap', 'لقطة محادثة كصورة PNG (آخر 1 لـ 30 رسالة) مع إخفاء الاسم', 'Chat snapshot as a PNG image (last 1 to 30 messages) with optional name hiding');

  /* ---------- event countdowns ---------- */
  function events() {
    var body = h('div', { class: 'mx-card-b' }), m = MX.modal(T('عدّاد الأحداث', 'Event countdowns'), body);
    function days(d) { var a = new Date(d + 'T00:00:00'), n = new Date(); n.setHours(0, 0, 0, 0); return Math.round((a - n) / 86400000); }
    function render() {
      var l = MX.get('events', []).sort(function (a, b) { return a.d < b.d ? -1 : 1; }); body.innerHTML = '';
      var nm = h('input', { class: 'mx-in', placeholder: T('اسم الحدث (عيد ميلاد، امتحان…)', 'Event name (birthday, exam…)'), style: 'flex:1;min-width:120px' }), dt = h('input', { class: 'mx-in', type: 'date' });
      body.append(h('div', { class: 'mx-row' }, nm, dt, MX.btn(T('إضافة', 'Add'), function () { if (!nm.value.trim() || !dt.value) return MX.toast(T('اكتب الاسم والتاريخ', 'Add a name and a date')); var a = MX.get('events', []); a.push({ id: uid(), n: nm.value.trim(), d: dt.value }); MX.set('events', a); render(); }, 'pri')));
      if (!l.length) body.append(h('div', { class: 'mx-lbl' }, T('مفيش أحداث', 'No events')));
      l.forEach(function (e) { var n = days(e.d), txt = n === 0 ? T('النهاردة!', 'Today!') : n > 0 ? T('فاضل ' + n + ' يوم', n + ' days left') : T('عدّى ' + (-n) + ' يوم', (-n) + ' days ago');
        body.append(h('div', { class: 'mx-row', style: 'justify-content:space-between;border:1px solid var(--border,#444);border-radius:12px;padding:8px 10px' }, h('div', { style: 'min-width:0;flex:1' }, h('b', null, e.n), h('div', { class: 'mx-lbl' }, e.d + ' · ' + txt)), MX.btn(T('أدخل', 'Insert'), function () { MX.insert(e.n + ': ' + txt); }, 'sm'), MX.btn('✕', function () { MX.set('events', MX.get('events', []).filter(function (y) { return y.id !== e.id; })); render(); }, 'sm'))); });
    }
    render();
  }
  MX.eventDays = function (d) { var a = new Date(d + 'T00:00:00'), n = new Date(); n.setHours(0, 0, 0, 0); return Math.round((a - n) / 86400000); };
  MX.addTool({ id: 'events', group: 'prod', icon: '🎂', ar: 'عدّاد الأحداث (أعياد ميلاد، امتحانات)', en: 'Event countdowns', run: events });
  MX.feature('events', 'عدّاد أيام لأحداثك (عيد ميلاد، امتحان، سفر) وإدخاله في الرسالة', 'Day countdowns for your events (birthday, exam, trip) with insert into message');

  /* ---------- bill split ---------- */
  function bill() {
    var tot = h('input', { class: 'mx-in', type: 'number', min: 0, placeholder: T('إجمالي الحساب', 'Bill total'), style: 'width:140px' }), ppl = h('input', { class: 'mx-in', type: 'number', min: 1, value: 2, style: 'width:80px' }), tip = h('input', { class: 'mx-in', type: 'number', min: 0, value: 0, style: 'width:80px' }), out = h('div', { style: 'font-size:20px;text-align:center' });
    function calc() { var t = +tot.value || 0, n = Math.max(1, Math.floor(+ppl.value || 1)), p = +tip.value || 0, all = t * (1 + p / 100); out.textContent = t ? T('الكل ' + all.toFixed(2) + ' · على الفرد ' + (all / n).toFixed(2), 'Total ' + all.toFixed(2) + ' · each ' + (all / n).toFixed(2)) : '—'; }
    [tot, ppl, tip].forEach(function (e) { e.oninput = calc; }); calc(); MX._billCalc = calc;
    MX.modal(T('قسّم الحساب', 'Split the bill'), h('div', { class: 'mx-card-b' }, h('div', { class: 'mx-row' }, tot), h('div', { class: 'mx-row' }, h('span', null, T('عدد الأفراد', 'People')), ppl, h('span', null, T('بقشيش %', 'Tip %')), tip), out, MX.btn(T('حط النتيجة في الرسالة', 'Put result in message'), function () { if (out.textContent !== '—') MX.insert(out.textContent); }, 'pri')));
  }
  MX.addTool({ id: 'bill', group: 'tools', icon: '🧾', ar: 'قسّم الحساب', en: 'Split the bill', run: bill });
  MX.feature('bill', 'تقسيم الحساب على الأفراد مع بقشيش', 'Bill splitter with tip');

  /* ---------- currency converter (live rates) ---------- */
  var CUR = ['EGP', 'USD', 'EUR', 'SAR', 'AED', 'GBP', 'KWD', 'QAR', 'TRY', 'JPY'];
  function currency() {
    var amt = h('input', { class: 'mx-in', type: 'number', value: 100, style: 'width:110px' }), fa = h('select', { class: 'mx-in' }, CUR.map(function (c) { return h('option', { value: c, selected: c === 'USD' }, c); })), fb = h('select', { class: 'mx-in' }, CUR.map(function (c) { return h('option', { value: c, selected: c === 'EGP' }, c); })), out = h('div', { style: 'font-size:20px;text-align:center;direction:ltr' }, '…'), src = h('div', { class: 'mx-lbl' }), rates = null;
    function calc() { if (!rates) return; var a = +amt.value, r = rates[fb.value] / rates[fa.value]; out.textContent = isFinite(r) ? a + ' ' + fa.value + ' = ' + (Math.round(a * r * 100) / 100) + ' ' + fb.value : '—'; }
    [amt, fa, fb].forEach(function (e) { e.oninput = calc; e.onchange = calc; });
    fetch('https://open.er-api.com/v6/latest/USD').then(function (r) { return r.json(); }).then(function (j) { if (!j.rates) throw 0; rates = j.rates; src.textContent = T('أسعار من open.er-api.com · آخر تحديث: ', 'Rates from open.er-api.com · updated: ') + (j.time_last_update_utc || '').slice(0, 16); calc(); }).catch(function () { out.textContent = T('معرفتش أجيب الأسعار. اتأكد من الإنترنت.', 'Could not load rates. Check your connection.'); });
    MX.modal(T('محوّل العملات', 'Currency converter'), h('div', { class: 'mx-card-b' }, h('div', { class: 'mx-row' }, amt, fa, h('span', null, '→'), fb), out, src, MX.btn(T('حط النتيجة في الرسالة', 'Put result in message'), function () { if (rates) MX.insert(out.textContent); }, 'pri'), h('div', { class: 'mx-lbl' }, T('أسعار تقريبية للمعلومة، مش أسعار بنك.', 'Indicative rates, not bank rates.'))));
  }
  MX.addTool({ id: 'currency', group: 'tools', icon: '💱', ar: 'محوّل العملات (أسعار مباشرة)', en: 'Currency converter (live rates)', run: currency });
  MX.feature('currency', 'محوّل عملات بأسعار مباشرة (جنيه، دولار، يورو، ريال، درهم…)', 'Currency converter with live rates (EGP, USD, EUR, SAR, AED…)');
});
window.__mx && window.__mx.module('calc', function (MX) {
  var h = MX.h, T = MX.T;
  MX._mini = {};
  /* generic mini-tool: fields -> live output, with copy + insert-into-chat */
  function mini(o) {
    MX._mini[o.id] = o;
    function open() {
      var ins = [], out = h('textarea', { class: 'mx-in', readonly: true, rows: o.rows || 4, style: 'width:100%;font-family:inherit' });
      function run() { var v = ins.map(function (i) { return i.value; }), r; try { r = o.fn.apply(null, v); } catch (e) { r = T('خطأ: ', 'Error: ') + e.message; } out.value = r == null ? '' : String(r); }
      var fields = o.fields.map(function (f, i) {
        var el = f.type === 'area' ? h('textarea', { class: 'mx-in', rows: 3, style: 'width:100%' }) : f.type === 'select' ? h('select', { class: 'mx-in' }, f.opts.map(function (p) { return h('option', { value: p[0] }, p[1]); })) : h('input', { class: 'mx-in', type: f.type || 'text', style: 'width:100%' });
        if (f.def !== undefined) el.value = f.def; if (f.ph) el.placeholder = f.ph; el.oninput = run; el.onchange = run; ins.push(el);
        return h('label', { class: 'mx-lbl' }, f.label, el);
      });
      MX.modal(o.title, h('div', { class: 'mx-card-b' }, fields, h('div', { class: 'mx-lbl' }, T('النتيجة', 'Result')), out,
        h('div', { class: 'mx-row' }, MX.btn(T('انسخ', 'Copy'), function () { try { navigator.clipboard.writeText(out.value); MX.toast(T('اتنسخ', 'Copied')); } catch (e) { MX.toast(T('النسخ مش مدعوم', 'Copy not supported')); } }), MX.btn(T('حطها في الرسالة', 'Insert in message'), function () { MX.insert(out.value); MX.toast(T('اتضافت', 'Inserted')); }, 'pri'))));
      run();
    }
    MX.addTool({ id: o.id, group: o.group || 'tools', icon: o.icon, ar: o.ar, en: o.en, run: open });
    MX.feature(o.id, o.ar, o.en);
  }
  MX.mini = mini; MX.rd = null;
  var F = function (ar, en, type, def, extra) { var r = { label: T(ar, en), type: type, def: def }; for (var k in (extra || {})) r[k] = extra[k]; return r; };
  function rd(v) { return Math.round(v * 1e6) / 1e6; }
  MX.rd = rd;
  function n(x) { var v = parseFloat(x); if (isNaN(v)) throw new Error(T('ادخل رقم', 'Enter a number')); return v; }

  MX.F = F; MX.num = n;
  mini({ id: 'b64', icon: '🔐', title: T('Base64 وروابط', 'Base64 and URL encode'), ar: 'تشفير وفك Base64 والروابط', en: 'Base64 and URL encode/decode',
    fields: [F('النص', 'Text', 'area', 'مرحبا'), F('العملية', 'Operation', 'select', 'b64e', { opts: [['b64e', T('Base64 تشفير', 'Base64 encode')], ['b64d', T('Base64 فك', 'Base64 decode')], ['ue', T('رابط تشفير', 'URL encode')], ['ud', T('رابط فك', 'URL decode')]] })],
    fn: function (t, op) { if (op === 'b64e') return btoa(unescape(encodeURIComponent(t))); if (op === 'b64d') return decodeURIComponent(escape(atob(t.trim()))); if (op === 'ue') return encodeURIComponent(t); return decodeURIComponent(t); } });

  mini({ id: 'json', icon: '🧾', title: T('منسّق JSON', 'JSON formatter'), ar: 'تنسيق والتحقق من JSON', en: 'JSON format and validate', rows: 8,
    fields: [F('JSON', 'JSON', 'area', '{"a":1,"b":[1,2]}'), F('الشكل', 'Mode', 'select', 'p', { opts: [['p', T('منسّق', 'Pretty')], ['m', T('مضغوط', 'Minified')]] })],
    fn: function (t, m) { var o = JSON.parse(t); return m === 'p' ? JSON.stringify(o, null, 2) : JSON.stringify(o); } });

  mini({ id: 'color', icon: '🎨', title: T('محوّل الألوان', 'Color converter'), ar: 'محوّل ألوان HEX وRGB وHSL', en: 'Color converter HEX / RGB / HSL',
    fields: [F('اللون', 'Color', 'color', '#d4a84b')],
    fn: function (hex) { var r = parseInt(hex.slice(1, 3), 16), g = parseInt(hex.slice(3, 5), 16), b = parseInt(hex.slice(5, 7), 16), R = r / 255, G = g / 255, B = b / 255, mx = Math.max(R, G, B), mn = Math.min(R, G, B), l = (mx + mn) / 2, s = 0, hh = 0, d = mx - mn;
      if (d) { s = d / (1 - Math.abs(2 * l - 1)); hh = mx === R ? ((G - B) / d) % 6 : mx === G ? (B - R) / d + 2 : (R - G) / d + 4; hh = Math.round(hh * 60); if (hh < 0) hh += 360; }
      return hex.toUpperCase() + '\nrgb(' + r + ', ' + g + ', ' + b + ')\nhsl(' + hh + ', ' + Math.round(s * 100) + '%, ' + Math.round(l * 100) + '%)'; } });

  mini({ id: 'uuid', icon: '🆔', title: T('مولّد معرفات', 'UUID and random ID'), ar: 'مولّد UUID وأرقام عشوائية', en: 'UUID and random number generator',
    fields: [F('عدد', 'Count', 'number', 3), F('نوع', 'Type', 'select', 'u', { opts: [['u', 'UUID'], ['n6', T('رقم 6 خانات', '6-digit code')], ['hex', 'Hex 16']] })],
    fn: function (c, t) { c = Math.min(20, Math.max(1, n(c))); var o = []; for (var i = 0; i < c; i++) { if (t === 'u') o.push(crypto.randomUUID ? crypto.randomUUID() : 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function (k) { var r = Math.random() * 16 | 0; return (k === 'x' ? r : r & 3 | 8).toString(16); })); else if (t === 'n6') o.push(String(100000 + crypto.getRandomValues(new Uint32Array(1))[0] % 900000)); else o.push(Array.from(crypto.getRandomValues(new Uint8Array(8))).map(function (b) { return ('0' + b.toString(16)).slice(-2); }).join('')); } return o.join('\n'); } });

  mini({ id: 'age', icon: '🎂', title: T('حاسبة العمر', 'Age calculator'), ar: 'حاسبة العمر والأيام لعيد الميلاد', en: 'Age calculator and days to birthday',
    fields: [F('تاريخ الميلاد', 'Birth date', 'date', '2000-05-04')],
    fn: function (d) { var b = new Date(d), t = new Date(); if (isNaN(b)) throw new Error(T('تاريخ غلط', 'Bad date')); var y = t.getFullYear() - b.getFullYear(), m = t.getMonth() - b.getMonth(), dd = t.getDate() - b.getDate(); if (dd < 0) { m--; dd += new Date(t.getFullYear(), t.getMonth(), 0).getDate(); } if (m < 0) { y--; m += 12; }
      var nx = new Date(t.getFullYear(), b.getMonth(), b.getDate()); if (nx < new Date(t.getFullYear(), t.getMonth(), t.getDate())) nx.setFullYear(t.getFullYear() + 1); var left = Math.round((nx - new Date(t.getFullYear(), t.getMonth(), t.getDate())) / 864e5), days = Math.floor((t - b) / 864e5);
      return T(y + ' سنة و' + m + ' شهر و' + dd + ' يوم\nعدّى ' + days + ' يوم\nفاضل ' + left + ' يوم على عيد الميلاد', y + ' years, ' + m + ' months, ' + dd + ' days\n' + days + ' days lived\n' + left + ' days to next birthday'); } });

  mini({ id: 'datediff', icon: '📆', title: T('الفرق بين تاريخين', 'Date difference'), ar: 'الفرق بين تاريخين وإضافة أيام', en: 'Date difference and add days',
    fields: [F('من', 'From', 'date', '2026-12-03'), F('إلى', 'To', 'date', '2027-01-01'), F('أضف أيام لتاريخ "من"', 'Add days to "From"', 'number', 30)],
    fn: function (a, b, add) { var A = new Date(a), B = new Date(b); if (isNaN(A) || isNaN(B)) throw new Error(T('تاريخ غلط', 'Bad date')); var d = Math.round((B - A) / 864e5), x = new Date(A); x.setDate(x.getDate() + (parseInt(add) || 0));
      return T('الفرق: ' + d + ' يوم (' + (d / 7).toFixed(1) + ' أسبوع)\nبعد ' + (parseInt(add) || 0) + ' يوم: ' + x.toISOString().slice(0, 10), 'Difference: ' + d + ' days (' + (d / 7).toFixed(1) + ' weeks)\nAfter ' + (parseInt(add) || 0) + ' days: ' + x.toISOString().slice(0, 10)); } });

  mini({ id: 'bmi', icon: '⚖️', title: T('حاسبة BMI', 'BMI calculator'), ar: 'حاسبة كتلة الجسم BMI', en: 'BMI calculator',
    fields: [F('الوزن كجم', 'Weight kg', 'number', 70), F('الطول سم', 'Height cm', 'number', 175)],
    fn: function (w, hh) { w = n(w); hh = n(hh) / 100; var b = w / (hh * hh), c = b < 18.5 ? T('نحافة', 'Underweight') : b < 25 ? T('طبيعي', 'Normal') : b < 30 ? T('وزن زايد', 'Overweight') : T('سمنة', 'Obese'); return b.toFixed(1) + ' : ' + c; } });

  mini({ id: 'percent', icon: '％', title: T('حاسبة النسبة', 'Percentage calculator'), ar: 'حاسبة النسبة المئوية والخصم', en: 'Percentage and discount calculator',
    fields: [F('الرقم', 'Number', 'number', 200), F('النسبة %', 'Percent %', 'number', 15)],
    fn: function (a, p) { a = n(a); p = n(p); return T(p + '% من ' + a + ' = ' + rd(a * p / 100) + '\nبعد خصم ' + p + '%: ' + rd(a * (1 - p / 100)) + '\nبعد زيادة ' + p + '%: ' + rd(a * (1 + p / 100)), p + '% of ' + a + ' = ' + rd(a * p / 100) + '\nAfter ' + p + '% off: ' + rd(a * (1 - p / 100)) + '\nAfter ' + p + '% increase: ' + rd(a * (1 + p / 100))); } });

  var MORSE = { a: '.-', b: '-...', c: '-.-.', d: '-..', e: '.', f: '..-.', g: '--.', h: '....', i: '..', j: '.---', k: '-.-', l: '.-..', m: '--', n: '-.', o: '---', p: '.--.', q: '--.-', r: '.-.', s: '...', t: '-', u: '..-', v: '...-', w: '.--', x: '-..-', y: '-.--', z: '--..', 0: '-----', 1: '.----', 2: '..---', 3: '...--', 4: '....-', 5: '.....', 6: '-....', 7: '--...', 8: '---..', 9: '----.' }, RM = {}; Object.keys(MORSE).forEach(function (k) { RM[MORSE[k]] = k; });
  mini({ id: 'morse', icon: '📡', title: T('كود مورس', 'Morse code'), ar: 'كود مورس: تشفير وفك', en: 'Morse code encode/decode',
    fields: [F('النص (إنجليزي) أو مورس', 'Text (English) or Morse', 'area', 'sos hello')],
    fn: function (t) { t = t.trim(); if (/^[.\-\/\s]+$/.test(t)) return t.split(/\s*\/\s*/).map(function (w) { return w.split(/\s+/).map(function (c) { return RM[c] || '?'; }).join(''); }).join(' '); return t.toLowerCase().split(/\s+/).map(function (w) { return w.split('').map(function (c) { return MORSE[c] || ''; }).filter(Boolean).join(' '); }).join(' / '); } });

  mini({ id: 'caesar', icon: '🗝️', title: T('شفرة قيصر', 'Caesar cipher'), ar: 'شفرة قيصر بإزاحة', en: 'Caesar cipher with shift',
    fields: [F('النص', 'Text', 'area', 'Hello World'), F('الإزاحة', 'Shift', 'number', 3)],
    fn: function (t, s) { s = ((parseInt(s) || 0) % 26 + 26) % 26; return t.replace(/[a-z]/gi, function (c) { var b = c <= 'Z' ? 65 : 97; return String.fromCharCode((c.charCodeAt(0) - b + s) % 26 + b); }); } });

  mini({ id: 'roman', icon: 'Ⅷ', title: T('أرقام رومانية', 'Roman numerals'), ar: 'تحويل أرقام رومانية وعربية', en: 'Roman numeral converter',
    fields: [F('رقم أو روماني', 'Number or Roman', 'text', '2026')],
    fn: function (t) { t = t.trim().toUpperCase(); var M = [[1000, 'M'], [900, 'CM'], [500, 'D'], [400, 'CD'], [100, 'C'], [90, 'XC'], [50, 'L'], [40, 'XL'], [10, 'X'], [9, 'IX'], [5, 'V'], [4, 'IV'], [1, 'I']];
      if (/^\d+$/.test(t)) { var v = +t; if (v < 1 || v > 3999) throw new Error('1-3999'); return M.reduce(function (s, p) { while (v >= p[0]) { s += p[1]; v -= p[0]; } return s; }, ''); }
      if (!/^[MDCLXVI]+$/.test(t)) throw new Error(T('مش صالح', 'Invalid')); var tot = 0; for (var i = 0; i < t.length; i++) { var a = M.filter(function (p) { return p[1] === t[i]; })[0][0], b = t[i + 1] ? M.filter(function (p) { return p[1] === t[i + 1]; })[0][0] : 0; tot += a < b ? -a : a; } return String(tot); } });

  mini({ id: 'digits', icon: '٣', title: T('أرقام عربي وإنجليزي', 'Arabic-Indic digits'), ar: 'تحويل الأرقام بين ١٢٣ و123', en: 'Convert digits between ١٢٣ and 123',
    fields: [F('النص', 'Text', 'area', 'رقمي 0123456789 و ٠١٢٣٤٥٦٧٨٩'), F('إلى', 'To', 'select', 'ar', { opts: [['ar', '١٢٣'], ['en', '123']] })],
    fn: function (t, to) { return to === 'ar' ? t.replace(/\d/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'[d]; }) : t.replace(/[٠-٩]/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'.indexOf(d); }); } });

  mini({ id: 'bin', icon: '💾', title: T('محوّل الأنظمة العددية', 'Number base converter'), ar: 'تحويل بين ثنائي وعشري وست عشري', en: 'Binary / decimal / hex converter',
    fields: [F('الرقم', 'Number', 'text', '255'), F('من نظام', 'From base', 'select', '10', { opts: [['2', 'Binary 2'], ['8', 'Octal 8'], ['10', 'Decimal 10'], ['16', 'Hex 16']] })],
    fn: function (t, b) { var v = parseInt(t.trim(), +b); if (isNaN(v)) throw new Error(T('رقم غلط', 'Invalid number')); return 'BIN ' + v.toString(2) + '\nOCT ' + v.toString(8) + '\nDEC ' + v.toString(10) + '\nHEX ' + v.toString(16).toUpperCase(); } });

  mini({ id: 'ts', icon: '⏱️', title: T('محوّل التوقيت Unix', 'Unix timestamp'), ar: 'محوّل Unix timestamp لتاريخ', en: 'Unix timestamp converter',
    fields: [F('رقم Unix أو تاريخ', 'Unix number or date', 'text', '1764777600')],
    fn: function (t) { t = t.trim(); var d = /^\d{9,13}$/.test(t) ? new Date(t.length > 11 ? +t : t * 1000) : new Date(t); if (isNaN(d)) throw new Error(T('مش مفهوم', 'Not recognized')); return 'UTC ' + d.toISOString() + '\n' + T('محلي ', 'Local ') + d.toLocaleString() + '\nUnix ' + Math.floor(d / 1000); } });

  mini({ id: 'slug', icon: '🔗', title: T('رابط نظيف Slug', 'Slug maker'), ar: 'تحويل النص لرابط نظيف', en: 'Text to URL slug',
    fields: [F('النص', 'Text', 'text', 'My First Post! 2026')],
    fn: function (t) { return t.toLowerCase().trim().replace(/[^\p{L}\p{N}]+/gu, '-').replace(/^-+|-+$/g, ''); } });

  mini({ id: 'lorem', icon: '📄', title: T('نص تجريبي', 'Placeholder text'), ar: 'مولّد نص تجريبي عربي وإنجليزي', en: 'Placeholder text generator',
    fields: [F('عدد الجمل', 'Sentences', 'number', 3), F('اللغة', 'Language', 'select', 'ar', { opts: [['ar', 'العربية'], ['en', 'English']] })],
    fn: function (c, l) { c = Math.min(30, Math.max(1, n(c))); var A = ['هذا نص تجريبي', 'يمكن استبداله بأي كلام', 'لتجربة الشكل والمساحة', 'الخط والتباعد مهمين', 'كل شيء جاهز للاختبار', 'نص طويل شوية للتجربة'], E = ['The quick brown fox jumps over the lazy dog.', 'Lorem ipsum dolor sit amet.', 'Sample text for layout testing.', 'Spacing and fonts matter.', 'Everything is ready to test.', 'A slightly longer line of text.'], s = l === 'ar' ? A : E, o = []; for (var i = 0; i < c; i++) o.push(s[i % s.length] + (l === 'ar' ? '.' : '')); return o.join(' '); } });

  /* SHA hash is async: handle separately */
  var hashTool = { id: 'hash', icon: '#️⃣', title: T('بصمة SHA', 'SHA hash'), ar: 'بصمة SHA-256 للنص', en: 'SHA-256 text hash' };
  function sha(t, algo) { return crypto.subtle.digest(algo || 'SHA-256', new TextEncoder().encode(t)).then(function (b) { return Array.from(new Uint8Array(b)).map(function (x) { return ('0' + x.toString(16)).slice(-2); }).join(''); }); }
  MX.sha = sha;
  MX.addTool({ id: 'hash', group: 'tools', icon: hashTool.icon, ar: hashTool.ar, en: hashTool.en, run: function () {
    var i = h('textarea', { class: 'mx-in', rows: 3, style: 'width:100%' }), a = h('select', { class: 'mx-in' }, ['SHA-256', 'SHA-1', 'SHA-512'].map(function (x) { return h('option', null, x); })), o = h('textarea', { class: 'mx-in', readonly: true, rows: 3, style: 'width:100%' });
    function go() { sha(i.value, a.value).then(function (r) { o.value = r; }); } i.oninput = go; a.onchange = go;
    MX.modal(hashTool.title, h('div', { class: 'mx-card-b' }, i, a, o, h('div', { class: 'mx-row' }, MX.btn(T('انسخ', 'Copy'), function () { navigator.clipboard.writeText(o.value); MX.toast(T('اتنسخ', 'Copied')); })))); go(); } });
  MX.feature('hash', hashTool.ar, hashTool.en);

  /* drawing pad */
  MX.addTool({ id: 'draw', group: 'tools', icon: '✏️', ar: 'لوحة رسم: ارسم ونزّل أو ابعت', en: 'Drawing pad: sketch, download or send', run: function () {
    var cv = h('canvas', { width: 800, height: 520, style: 'width:100%;height:auto;border-radius:12px;background:#fff;touch-action:none;cursor:crosshair' }), x = cv.getContext('2d'), col = h('input', { type: 'color', value: '#111111', class: 'mx-in' }), sz = h('input', { type: 'range', min: 1, max: 40, value: 6 }), er = false, dn = false, lp = null, dots = 0;
    x.fillStyle = '#fff'; x.fillRect(0, 0, 800, 520); x.lineCap = 'round'; x.lineJoin = 'round';
    function pos(e) { var r = cv.getBoundingClientRect(); return [(e.clientX - r.left) * 800 / r.width, (e.clientY - r.top) * 520 / r.height]; }
    cv.onpointerdown = function (e) { dn = true; lp = pos(e); cv.setPointerCapture(e.pointerId); x.fillStyle = er ? '#fff' : col.value; x.beginPath(); x.arc(lp[0], lp[1], sz.value / 2, 0, 7); x.fill(); dots++; };
    cv.onpointermove = function (e) { if (!dn) return; var p = pos(e); x.strokeStyle = er ? '#fff' : col.value; x.lineWidth = sz.value; x.beginPath(); x.moveTo(lp[0], lp[1]); x.lineTo(p[0], p[1]); x.stroke(); lp = p; dots++; };
    cv.onpointerup = cv.onpointercancel = function () { dn = false; };
    MX._draw = { cv: cv, dots: function () { return dots; } };
    var eb = MX.btn(T('ممحاة', 'Eraser'), function () { er = !er; eb.style.opacity = er ? 1 : .6; }); eb.style.opacity = .6;
    MX.modal(T('لوحة الرسم', 'Drawing pad'), h('div', { class: 'mx-card-b' }, cv, h('div', { class: 'mx-row' }, col, sz, eb, MX.btn(T('امسح الكل', 'Clear'), function () { x.fillStyle = '#fff'; x.fillRect(0, 0, 800, 520); })),
      h('div', { class: 'mx-row' }, MX.btn(T('نزّل PNG', 'Download PNG'), function () { MX.canvasBlob(cv).then(function (b) { MX.download(b, 'drawing.png'); }); }), MX.btn(T('ابعتها كصورة', 'Send as photo'), function () { MX.canvasBlob(cv).then(function (b) { if (MX.sendFile(new File([b], 'drawing.png', { type: 'image/png' }), 'media')) MX.toast(T('كمّل في شاشة الصورة', 'Finish in the photo dialog')); }); }, 'pri'))), { wide: true }); } });
  MX.feature('draw', 'لوحة رسم بالإصبع أو الماوس: لون، حجم، ممحاة، تنزيل أو إرسال كصورة', 'Drawing pad with finger or mouse: color, size, eraser, download or send as photo');

  /* regex tester */
  mini({ id: 'regex', icon: '🔍', title: T('اختبار Regex', 'Regex tester'), ar: 'اختبار التعبيرات النمطية Regex', en: 'Regex tester', rows: 6,
    fields: [F('النمط', 'Pattern', 'text', '\\d+'), F('الأعلام', 'Flags', 'text', 'g'), F('النص', 'Text', 'area', 'room 12, floor 3')],
    fn: function (p, f, t) { var r = new RegExp(p, f), m = t.match(r); if (!m) return T('مفيش تطابق', 'No match'); return T(m.length + ' تطابق:\n', m.length + ' match(es):\n') + m.slice(0, 50).join('\n'); } });

  mini({ id: 'wc', icon: '🔢', title: T('عدّاد كلمات ووقت قراءة', 'Word counter and reading time'), ar: 'عدّاد الكلمات والحروف ووقت القراءة', en: 'Word counter and reading time',
    fields: [F('النص', 'Text', 'area', 'اكتب أو الصق نص هنا للعد')],
    fn: function (t) { var w = (t.trim().match(/\S+/g) || []).length, c = t.length, m = Math.max(1, Math.ceil(w / 200)); return T('كلمات: ' + w + '\nحروف: ' + c + '\nبدون مسافات: ' + t.replace(/\s/g, '').length + '\nجمل: ' + (t.match(/[.!?؟]+/g) || []).length + '\nوقت القراءة: ' + (w ? m : 0) + ' دقيقة', 'Words: ' + w + '\nCharacters: ' + c + '\nNo spaces: ' + t.replace(/\s/g, '').length + '\nSentences: ' + (t.match(/[.!?؟]+/g) || []).length + '\nReading time: ' + (w ? m : 0) + ' min'); } });

  mini({ id: 'loan', icon: '🏦', title: T('حاسبة قسط', 'Loan installment calculator'), ar: 'حاسبة القسط الشهري للقرض', en: 'Monthly loan installment calculator',
    fields: [F('المبلغ', 'Amount', 'number', 100000), F('الفايدة السنوية %', 'Yearly rate %', 'number', 15), F('المدة بالشهور', 'Months', 'number', 36)],
    fn: function (a, r, m) { a = n(a); r = n(r) / 1200; m = n(m); var p = r ? a * r / (1 - Math.pow(1 + r, -m)) : a / m; return T('القسط الشهري: ' + p.toFixed(2) + '\nالإجمالي: ' + (p * m).toFixed(2) + '\nالفايدة: ' + (p * m - a).toFixed(2), 'Monthly: ' + p.toFixed(2) + '\nTotal: ' + (p * m).toFixed(2) + '\nInterest: ' + (p * m - a).toFixed(2)); } });

  mini({ id: 'avg', icon: '📊', title: T('إحصاء أرقام', 'Number statistics'), ar: 'مجموع ومتوسط ووسيط لأرقام', en: 'Sum, average and median of numbers',
    fields: [F('الأرقام (مفصولة بمسافة أو فاصلة)', 'Numbers (space or comma separated)', 'area', '5, 8, 12, 3, 9')],
    fn: function (t) { var a = (t.match(/-?\d+(\.\d+)?/g) || []).map(Number); if (!a.length) throw new Error(T('ادخل أرقام', 'Enter numbers')); var s = a.reduce(function (x, y) { return x + y; }, 0), b = a.slice().sort(function (x, y) { return x - y; }), md = b.length % 2 ? b[(b.length - 1) / 2] : (b[b.length / 2 - 1] + b[b.length / 2]) / 2; return T('العدد ' + a.length + '\nالمجموع ' + s + '\nالمتوسط ' + (s / a.length).toFixed(2) + '\nالوسيط ' + md + '\nأصغر ' + b[0] + ' وأكبر ' + b[b.length - 1], 'Count ' + a.length + '\nSum ' + s + '\nAverage ' + (s / a.length).toFixed(2) + '\nMedian ' + md + '\nMin ' + b[0] + ' Max ' + b[b.length - 1]); } });

  function gcd(a, b) { return b ? gcd(b, a % b) : a; }
  mini({ id: 'gcd', icon: '➗', title: T('القاسم والمضاعف المشترك', 'GCD and LCM'), ar: 'القاسم المشترك الأكبر والمضاعف المشترك الأصغر', en: 'GCD and LCM of numbers',
    fields: [F('الأرقام', 'Numbers', 'text', '12, 18, 30')],
    fn: function (t) { var a = (t.match(/\d+/g) || []).map(Number).filter(Boolean); if (a.length < 2) throw new Error(T('ادخل رقمين على الأقل', 'Enter at least two numbers')); var g = a.reduce(gcd), l = a.reduce(function (x, y) { return x / gcd(x, y) * y; }); return 'GCD ' + g + '\nLCM ' + l; } });
  mini({ id: 'prime', icon: '🧮', title: T('الأعداد الأولية', 'Prime check and factors'), ar: 'فحص العدد الأولي وتحليله لعوامل', en: 'Prime check and prime factors',
    fields: [F('العدد', 'Number', 'number', 360)],
    fn: function (v) { var x = Math.floor(n(v)); if (x < 2 || x > 1e12) throw new Error('2 - 1e12'); var f = [], y = x; for (var d = 2; d * d <= y; d++) while (y % d === 0) { f.push(d); y /= d; } if (y > 1) f.push(y); return (f.length === 1 ? T('عدد أولي', 'Prime') : T('مش أولي', 'Not prime')) + '\n' + f.join(' × '); } });
  mini({ id: 'speed', icon: '🚗', title: T('سرعة ومسافة ووقت', 'Speed, distance, time'), ar: 'حاسبة السرعة والمسافة والوقت', en: 'Speed, distance and time calculator',
    fields: [F('المسافة كم', 'Distance km', 'number', 150), F('السرعة كم/س', 'Speed km/h', 'number', 90)],
    fn: function (d, v) { d = n(d); v = n(v); if (!v) throw new Error(T('السرعة صفر', 'Speed is zero')); var m = Math.round(d / v * 60); return T('الوقت: ' + Math.floor(m / 60) + ' ساعة و' + m % 60 + ' دقيقة', 'Time: ' + Math.floor(m / 60) + ' h ' + m % 60 + ' min'); } });
  mini({ id: 'gpa', icon: '🎓', title: T('حاسبة المعدل', 'GPA / average grade'), ar: 'حاسبة المعدل من درجات وساعات', en: 'GPA / weighted grade average',
    fields: [F('الدرجات (درجة:وزن) مثال 90:3, 80:2', 'Grades (grade:weight) e.g. 90:3, 80:2', 'text', '90:3, 80:2, 70:1')],
    fn: function (t) { var p = t.split(/[,،\n]/).map(function (x) { return x.trim().split(':').map(Number); }).filter(function (x) { return x[0] === x[0]; }), w = 0, s = 0; p.forEach(function (x) { var k = x[1] === undefined || isNaN(x[1]) ? 1 : x[1]; s += x[0] * k; w += k; }); if (!w) throw new Error(T('ادخل درجات', 'Enter grades')); return T('المعدل: ', 'Average: ') + (s / w).toFixed(2); } });
  mini({ id: 'fuel', icon: '⛽', title: T('استهلاك البنزين', 'Fuel cost'), ar: 'تكلفة البنزين لرحلة', en: 'Trip fuel cost',
    fields: [F('المسافة كم', 'Distance km', 'number', 200), F('لتر/100كم', 'L/100km', 'number', 8), F('سعر اللتر', 'Price per liter', 'number', 17.5)],
    fn: function (d, c, p) { d = n(d); c = n(c); p = n(p); var l = d * c / 100; return T('اللترات: ' + l.toFixed(1) + '\nالتكلفة: ' + (l * p).toFixed(2), 'Liters: ' + l.toFixed(1) + '\nCost: ' + (l * p).toFixed(2)); } });
  mini({ id: 'dedupe', icon: '🧹', title: T('ترتيب وحذف المكرر', 'Sort and dedupe lines'), ar: 'ترتيب السطور وحذف المكرر', en: 'Sort lines and remove duplicates', rows: 6,
    fields: [F('السطور', 'Lines', 'area', 'b\na\nb\nc'), F('العملية', 'Mode', 'select', 'su', { opts: [['su', T('ترتيب + حذف مكرر', 'Sort + dedupe')], ['d', T('حذف مكرر فقط', 'Dedupe only')], ['s', T('ترتيب فقط', 'Sort only')], ['r', T('عكس الترتيب', 'Reverse')]] })],
    fn: function (t, m) { var l = t.split('\n').filter(function (x) { return x.trim() !== ''; }); if (m === 'su' || m === 'd') l = l.filter(function (x, i) { return l.indexOf(x) === i; }); if (m === 'su' || m === 's') l.sort(function (a, b) { return a.localeCompare(b); }); if (m === 'r') l.reverse(); return l.join('\n'); } });
});
window.__mx && window.__mx.module('calc2', function (MX) {
  var T = MX.T, mini = MX.mini, F = MX.F, n = MX.num, rd = MX.rd;
  var ON = ['', 'واحد', 'اثنان', 'ثلاثة', 'أربعة', 'خمسة', 'ستة', 'سبعة', 'ثمانية', 'تسعة', 'عشرة', 'أحد عشر', 'اثنا عشر', 'ثلاثة عشر', 'أربعة عشر', 'خمسة عشر', 'ستة عشر', 'سبعة عشر', 'ثمانية عشر', 'تسعة عشر'], TN = ['', '', 'عشرون', 'ثلاثون', 'أربعون', 'خمسون', 'ستون', 'سبعون', 'ثمانون', 'تسعون'], HN = ['', 'مائة', 'مئتان', 'ثلاثمائة', 'أربعمائة', 'خمسمائة', 'ستمائة', 'سبعمائة', 'ثمانمائة', 'تسعمائة'];
  function b1000(x) { var h = Math.floor(x / 100), r = x % 100, p = []; if (h) p.push(HN[h]); if (r) { if (r < 20) p.push(ON[r]); else { var u = r % 10, t = Math.floor(r / 10); p.push(u ? ON[u] + ' و' + TN[t] : TN[t]); } } return p.join(' و'); }
  function scale(x, s, d, pl) { return x === 1 ? s : x === 2 ? d : x <= 10 ? b1000(x) + ' ' + pl : b1000(x) + ' ' + s; }
  function arWords(x) { if (x === 0) return 'صفر'; var p = [], m = Math.floor(x / 1e6), k = Math.floor(x % 1e6 / 1000), r = x % 1000; if (m) p.push(scale(m, 'مليون', 'مليونان', 'ملايين')); if (k) p.push(scale(k, 'ألف', 'ألفان', 'آلاف')); if (r) p.push(b1000(r)); return p.join(' و'); }
  var EO = ['', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen'], ET = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety'];
  function e1000(x) { var p = []; if (x >= 100) { p.push(EO[Math.floor(x / 100)] + ' hundred'); x %= 100; } if (x) p.push(x < 20 ? EO[x] : ET[Math.floor(x / 10)] + (x % 10 ? '-' + EO[x % 10] : '')); return p.join(' '); }
  function enWords(x) { if (x === 0) return 'zero'; var p = [], b = Math.floor(x / 1e9), m = Math.floor(x % 1e9 / 1e6), k = Math.floor(x % 1e6 / 1000), r = x % 1000; if (b) p.push(e1000(b) + ' billion'); if (m) p.push(e1000(m) + ' million'); if (k) p.push(e1000(k) + ' thousand'); if (r) p.push(e1000(r)); return p.join(' '); }
  MX.arWords = arWords; MX.enWords = enWords;
  mini({ id: 'num2w', icon: '🔤', title: T('رقم بالحروف', 'Number to words'), ar: 'تحويل الرقم لكلام بالعربي والإنجليزي', en: 'Number to words in Arabic and English',
    fields: [F('الرقم', 'Number', 'number', 12345)], fn: function (v) { var x = Math.floor(n(v)); if (x < 0 || x > 999999999) throw new Error('0 - 999,999,999'); return arWords(x) + '\n' + enWords(x); } });
  mini({ id: 'zakat', icon: '🕌', title: T('حاسبة الزكاة', 'Zakat calculator'), ar: 'حاسبة زكاة المال 2.5%', en: 'Zakat calculator (2.5%)',
    fields: [F('إجمالي المال', 'Total savings', 'number', 100000), F('قيمة النصاب', 'Nisab value', 'number', 300000)],
    fn: function (a, ns) { a = n(a); ns = n(ns); return a >= ns ? T('الزكاة الواجبة: ' + rd(a * 0.025), 'Zakat due: ' + rd(a * 0.025)) : T('المال أقل من النصاب، مفيش زكاة', 'Below nisab, no zakat due'); } });
  mini({ id: 'vat', icon: '🧾', title: T('حاسبة الضريبة', 'VAT calculator'), ar: 'حاسبة ضريبة القيمة المضافة', en: 'VAT calculator',
    fields: [F('المبلغ', 'Amount', 'number', 1000), F('نسبة الضريبة %', 'VAT %', 'number', 14), F('المبلغ', 'Amount is', 'select', 'ex', { opts: [['ex', T('قبل الضريبة', 'Before VAT')], ['in', T('شامل الضريبة', 'Including VAT')]] })],
    fn: function (a, v, m) { a = n(a); v = n(v) / 100; var base = m === 'ex' ? a : a / (1 + v), t = base * v; return T('الأصل: ' + rd(base) + '\nالضريبة: ' + rd(t) + '\nالإجمالي: ' + rd(base + t), 'Base: ' + rd(base) + '\nVAT: ' + rd(t) + '\nTotal: ' + rd(base + t)); } });
  mini({ id: 'compound', icon: '📈', title: T('فايدة مركبة', 'Compound interest'), ar: 'حاسبة الفايدة المركبة والادخار', en: 'Compound interest calculator',
    fields: [F('المبلغ', 'Principal', 'number', 10000), F('الفايدة السنوية %', 'Yearly rate %', 'number', 12), F('السنين', 'Years', 'number', 5)],
    fn: function (p, r, y) { p = n(p); r = n(r) / 100; y = n(y); var t = p * Math.pow(1 + r, y); return T('الإجمالي: ' + t.toFixed(2) + '\nالربح: ' + (t - p).toFixed(2), 'Total: ' + t.toFixed(2) + '\nProfit: ' + (t - p).toFixed(2)); } });
  mini({ id: 'tashkeel', icon: 'ـَ', title: T('حذف التشكيل', 'Remove diacritics'), ar: 'حذف التشكيل والتطويل من النص العربي', en: 'Remove Arabic diacritics and tatweel',
    fields: [F('النص', 'Text', 'area', 'السَّلامُ عَلَيْكُم')], fn: function (t) { return t.replace(/[\u064B-\u065F\u0670\u0640]/g, ''); } });
  var EN = "qwertyuiop[]asdfghjkl;'zxcvbnm,./", AR = 'ضصثقفغعهخحجدشسيبلاتنمكطئءؤرىةوزظ', M1 = {}, M2 = {}; for (var i = 0; i < EN.length; i++) { M1[EN[i]] = AR[i]; M2[AR[i]] = EN[i]; }
  MX.layoutFix = function (t, to) { var m = to === 'ar' ? M1 : M2; return t.split('').map(function (c) { return m[c.toLowerCase()] || c; }).join(''); };
  mini({ id: 'layout', icon: '⌨️', title: T('صلّح لغة الكيبورد', 'Fix keyboard layout'), ar: 'تصليح الكلام المكتوب بلغة كيبورد غلط', en: 'Fix text typed in the wrong keyboard layout',
    fields: [F('النص', 'Text', 'area', 'hguvfd'), F('إلى', 'To', 'select', 'ar', { opts: [['ar', 'العربية'], ['en', 'English']] })], fn: function (t, to) { return MX.layoutFix(t, to); } });
  mini({ id: 'teams', icon: '👥', title: T('قسّم فرق', 'Team maker'), ar: 'تقسيم الأسماء لفرق عشوائي', en: 'Random team splitter',
    fields: [F('الأسماء (سطر لكل اسم)', 'Names (one per line)', 'area', 'Ali\nOmar\nSara\nMona\nKhaled'), F('عدد الفرق', 'Teams', 'number', 2)],
    fn: function (t, k) { var a = t.split('\n').map(function (x) { return x.trim(); }).filter(Boolean); k = Math.max(1, Math.min(a.length, Math.floor(n(k)))); if (!a.length) throw new Error(T('ادخل أسماء', 'Enter names')); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), x = a[i]; a[i] = a[j]; a[j] = x; } var tm = []; for (i = 0; i < k; i++) tm.push([]); a.forEach(function (x, i) { tm[i % k].push(x); }); return tm.map(function (g, i) { return T('فريق ', 'Team ') + (i + 1) + ': ' + g.join('، '); }).join('\n'); } });
  mini({ id: 'hhmm', icon: '🕐', title: T('جمع أوقات', 'Time adder'), ar: 'جمع مدد زمنية ساعات ودقايق', en: 'Add durations (h:mm)', rows: 3,
    fields: [F('المدد (سطر لكل مدة h:mm)', 'Durations (h:mm per line)', 'area', '1:30\n2:45\n0:50')],
    fn: function (t) { var m = 0; t.split('\n').forEach(function (l) { l = l.trim(); if (!l) return; var p = l.split(':'); if (p.length !== 2 || isNaN(p[0]) || isNaN(p[1])) throw new Error(T('صيغة غلط: ', 'Bad format: ') + l); m += (+p[0]) * 60 + (+p[1]); }); return Math.floor(m / 60) + ':' + ('0' + m % 60).slice(-2) + ' (' + m + T(' دقيقة)', ' min)'); } });
  mini({ id: 'datasize', icon: '💽', title: T('محوّل حجم البيانات', 'Data size converter'), ar: 'تحويل MB وGB وKB', en: 'Data size converter (KB, MB, GB)',
    fields: [F('القيمة', 'Value', 'number', 1.5), F('الوحدة', 'Unit', 'select', '3', { opts: [['0', 'B'], ['1', 'KB'], ['2', 'MB'], ['3', 'GB'], ['4', 'TB']] })],
    fn: function (v, u) { var b = n(v) * Math.pow(1024, +u); return ['B', 'KB', 'MB', 'GB', 'TB'].map(function (x, i) { return rd(b / Math.pow(1024, i)) + ' ' + x; }).join('\n'); } });
  mini({ id: 'html', icon: '🏷️', title: T('HTML escape', 'HTML escape'), ar: 'تحويل رموز HTML وفكها', en: 'HTML escape / unescape',
    fields: [F('النص', 'Text', 'area', '<b>"a" & b</b>'), F('العملية', 'Mode', 'select', 'e', { opts: [['e', 'Escape'], ['u', 'Unescape']] })],
    fn: function (t, m) { return m === 'e' ? t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;') : t.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&amp;/g, '&'); } });
  mini({ id: 'txtbin', icon: '🧬', title: T('نص لثنائي وHex', 'Text to binary/hex'), ar: 'تحويل النص لثنائي أو Hex والعكس', en: 'Text to binary / hex and back',
    fields: [F('النص', 'Text', 'area', 'Hi'), F('العملية', 'Mode', 'select', 'tb', { opts: [['tb', T('نص لثنائي', 'Text to binary')], ['bt', T('ثنائي لنص', 'Binary to text')], ['th', T('نص لـ Hex', 'Text to hex')], ['ht', T('Hex لنص', 'Hex to text')]] })],
    fn: function (t, m) { var enc = new TextEncoder(), dec = new TextDecoder(); if (m === 'tb') return Array.from(enc.encode(t)).map(function (b) { return ('0000000' + b.toString(2)).slice(-8); }).join(' '); if (m === 'th') return Array.from(enc.encode(t)).map(function (b) { return ('0' + b.toString(16)).slice(-2); }).join(' '); var base = m === 'bt' ? 2 : 16, a = t.trim().split(/\s+/).map(function (x) { var v = parseInt(x, base); if (isNaN(v)) throw new Error(T('قيمة غلط', 'Bad value')); return v; }); return dec.decode(new Uint8Array(a)); } });
  mini({ id: 'pwstr', icon: '🛡️', title: T('قوة كلمة السر', 'Password strength'), ar: 'فحص قوة كلمة السر', en: 'Password strength checker',
    fields: [F('كلمة السر', 'Password', 'text', 'Abc123!xyz789')],
    fn: function (p) { var s = 0; if (p.length >= 8) s++; if (p.length >= 12) s++; if (/[a-z]/.test(p) && /[A-Z]/.test(p)) s++; if (/\d/.test(p)) s++; if (/[^\w]/.test(p)) s++; if (/^(.)\1+$/.test(p) || /^(123456|12345678|password|qwerty|abc123|111111)$/i.test(p)) s = Math.min(s, 1); var L = [T('ضعيفة جدًا', 'Very weak'), T('ضعيفة', 'Weak'), T('متوسطة', 'Fair'), T('كويسة', 'Good'), T('قوية', 'Strong'), T('قوية جدًا', 'Very strong')]; return L[s] + ' (' + s + '/5)'; } });
  mini({ id: 'shuffle', icon: '🔀', title: T('خلط الحروف والكلمات', 'Shuffle text'), ar: 'خلط ترتيب الكلمات أو الحروف', en: 'Shuffle words or letters',
    fields: [F('النص', 'Text', 'text', 'one two three four'), F('الوضع', 'Mode', 'select', 'w', { opts: [['w', T('كلمات', 'Words')], ['c', T('حروف', 'Letters')]] })],
    fn: function (t, m) { var a = m === 'w' ? t.split(/\s+/) : t.split(''); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), x = a[i]; a[i] = a[j]; a[j] = x; } return a.join(m === 'w' ? ' ' : ''); } });
  mini({ id: 'findrep', icon: '🔁', title: T('بحث واستبدال', 'Find and replace'), ar: 'بحث واستبدال في النص', en: 'Find and replace in text',
    fields: [F('النص', 'Text', 'area', 'cat sat on the cat mat'), F('ابحث عن', 'Find', 'text', 'cat'), F('استبدل بـ', 'Replace with', 'text', 'dog')],
    fn: function (t, a, b) { if (!a) throw new Error(T('اكتب كلمة البحث', 'Enter text to find')); return t.split(a).join(b); } });
  mini({ id: 'listmk', icon: '📝', title: T('صانع القوائم', 'List maker'), ar: 'تحويل السطور لقائمة نقط أو أرقام', en: 'Turn lines into a bullet or numbered list', rows: 5,
    fields: [F('السطور', 'Lines', 'area', 'milk\neggs\nbread'), F('الشكل', 'Style', 'select', 'n', { opts: [['n', '1. 2. 3.'], ['b', '• نقط'], ['d', '- شرطة'], ['c', '☐ checklist']] })],
    fn: function (t, m) { var i = 0; return t.split('\n').filter(function (x) { return x.trim(); }).map(function (x) { i++; return (m === 'n' ? i + '. ' : m === 'b' ? '• ' : m === 'd' ? '- ' : '☐ ') + x.trim(); }).join('\n'); } });
  mini({ id: 'aspect', icon: '🖼️', title: T('نسبة العرض للارتفاع', 'Aspect ratio'), ar: 'حاسبة أبعاد الصورة والنسبة', en: 'Aspect ratio and resize calculator',
    fields: [F('العرض', 'Width', 'number', 1920), F('الارتفاع', 'Height', 'number', 1080), F('عرض جديد', 'New width', 'number', 1280)],
    fn: function (w, h, nw) { w = n(w); h = n(h); nw = n(nw); var g = (function f(a, b) { return b ? f(b, a % b) : a; })(w, h); return w / g + ':' + h / g + '\n' + T('الارتفاع الجديد: ', 'New height: ') + Math.round(nw * h / w); } });
  var CK = { flour: 125, sugar: 200, butter: 227, rice: 185, milk: 240, honey: 340, oats: 90, water: 237 };
  mini({ id: 'cook', icon: '🍳', title: T('محوّل مقادير الطبخ', 'Cooking converter'), ar: 'تحويل كوب وملعقة لجرامات', en: 'Cooking cups/spoons to grams',
    fields: [F('الكمية', 'Amount', 'number', 2), F('الوحدة', 'Unit', 'select', 'cup', { opts: [['cup', T('كوب', 'Cup')], ['tbsp', T('معلقة كبيرة', 'Tablespoon')], ['tsp', T('معلقة صغيرة', 'Teaspoon')]] }), F('المكوّن', 'Ingredient', 'select', 'flour', { opts: [['flour', T('دقيق', 'Flour')], ['sugar', T('سكر', 'Sugar')], ['butter', T('زبدة', 'Butter')], ['rice', T('أرز', 'Rice')], ['milk', T('لبن', 'Milk')], ['honey', T('عسل', 'Honey')], ['oats', T('شوفان', 'Oats')], ['water', T('مياه', 'Water')]] })],
    fn: function (a, u, i) { var c = n(a) * (u === 'cup' ? 1 : u === 'tbsp' ? 1 / 16 : 1 / 48); return Math.round(c * CK[i]) + T(' جرام تقريبًا', ' g approx.'); } });
  var Z0 = '\u200b', Z1 = '\u200c';
  MX.zwEnc = function (cover, secret) { var bits = Array.from(new TextEncoder().encode(secret)).map(function (b) { return ('0000000' + b.toString(2)).slice(-8); }).join(''); return cover + bits.replace(/0/g, Z0).replace(/1/g, Z1); };
  MX.zwDec = function (t) { var b = (t.match(/[\u200b\u200c]/g) || []).join('').replace(/\u200b/g, '0').replace(/\u200c/g, '1'); if (!b) return ''; var a = []; for (var i = 0; i + 8 <= b.length; i += 8) a.push(parseInt(b.slice(i, i + 8), 2)); return new TextDecoder().decode(new Uint8Array(a)); };
  mini({ id: 'secret', icon: '🕵️', title: T('رسالة مخفية', 'Hidden message'), ar: 'إخفاء رسالة سرية داخل نص عادي', en: 'Hide a secret message inside normal text',
    fields: [F('النص الظاهر', 'Cover text', 'text', 'مرحبا'), F('السر', 'Secret', 'text', 'سر 123'), F('فك: الصق النص هنا', 'Decode: paste text', 'area', '')],
    fn: function (c, s, d) { return d && d.trim() ? T('السر: ', 'Secret: ') + (MX.zwDec(d) || T('مفيش سر', 'none found')) : MX.zwEnc(c, s); } });
  mini({ id: 'acro', icon: '🔠', title: T('اختصار الحروف', 'Acronym maker'), ar: 'عمل اختصار من أول حرف في الكلمات', en: 'Make an acronym from words',
    fields: [F('العبارة', 'Phrase', 'text', 'as soon as possible')], fn: function (t) { return t.trim().split(/\s+/).map(function (w) { return w[0] ? w[0].toUpperCase() : ''; }).join(''); } });
  mini({ id: 'palin', icon: '🪞', title: T('فحص المتناظرات', 'Palindrome check'), ar: 'فحص الكلمة المتناظرة وعكس النص', en: 'Palindrome check and reverse',
    fields: [F('النص', 'Text', 'text', 'A man a plan a canal Panama')], fn: function (t) { var c = t.toLowerCase().replace(/[^\p{L}\p{N}]/gu, ''); return (c && c === c.split('').reverse().join('') ? T('متناظر ✓', 'Palindrome ✓') : T('مش متناظر', 'Not a palindrome')) + '\n' + t.split('').reverse().join(''); } });
  mini({ id: 'repeat', icon: '🔂', title: T('تكرار النص', 'Repeat text'), ar: 'تكرار نص عدد مرات', en: 'Repeat text N times',
    fields: [F('النص', 'Text', 'text', 'ha'), F('المرات', 'Times', 'number', 5), F('الفاصل', 'Separator', 'text', ' ')], fn: function (t, k, s) { k = Math.min(500, Math.max(1, Math.floor(n(k)))); return Array(k).fill(t).join(s); } });
  mini({ id: 'ascii', icon: '🔡', title: T('أكواد الحروف', 'Character codes'), ar: 'كود Unicode لكل حرف', en: 'Unicode code point of each character',
    fields: [F('النص', 'Text', 'text', 'Aع😀')], fn: function (t) { return Array.from(t).map(function (c) { return c + '  U+' + c.codePointAt(0).toString(16).toUpperCase() + '  ' + c.codePointAt(0); }).join('\n'); } });
});
window.__mx && window.__mx.module('calc3', function (MX) {
  var T = MX.T, mini = MX.mini, F = MX.F, n = MX.num, rd = MX.rd;
  function pad(x) { return ('0' + x).slice(-2); }
  mini({ id: 'margin', icon: '🏷️', title: T('هامش الربح', 'Profit margin'), ar: 'حاسبة الربح وهامش الربح', en: 'Profit and margin calculator',
    fields: [F('التكلفة', 'Cost', 'number', 80), F('سعر البيع', 'Selling price', 'number', 100)],
    fn: function (c, s) { c = n(c); s = n(s); return T('الربح: ' + rd(s - c) + '\nهامش الربح: ' + rd((s - c) / s * 100) + '%\nنسبة الزيادة على التكلفة: ' + rd((s - c) / c * 100) + '%', 'Profit: ' + rd(s - c) + '\nMargin: ' + rd((s - c) / s * 100) + '%\nMarkup: ' + rd((s - c) / c * 100) + '%'); } });
  mini({ id: 'pchange', icon: '📉', title: T('نسبة التغيير', 'Percentage change'), ar: 'نسبة الزيادة أو النقص بين رقمين', en: 'Percentage change between two numbers',
    fields: [F('من', 'From', 'number', 50), F('إلى', 'To', 'number', 65)],
    fn: function (a, b) { a = n(a); b = n(b); if (!a) throw new Error(T('الرقم الأول صفر', 'First number is zero')); var p = (b - a) / Math.abs(a) * 100; return (p >= 0 ? '+' : '') + rd(p) + '%'; } });
  mini({ id: 'disc2', icon: '🛍️', title: T('خصمين فوق بعض', 'Stacked discounts'), ar: 'حاسبة خصمين متتاليين', en: 'Two stacked discounts',
    fields: [F('السعر', 'Price', 'number', 1000), F('الخصم الأول %', 'First %', 'number', 20), F('الخصم الثاني %', 'Second %', 'number', 10)],
    fn: function (p, a, b) { p = n(p); a = n(a); b = n(b); var f = p * (1 - a / 100) * (1 - b / 100); return T('السعر النهائي: ' + rd(f) + '\nإجمالي الخصم: ' + rd(p - f) + ' (' + rd((1 - f / p) * 100) + '%)', 'Final: ' + rd(f) + '\nTotal off: ' + rd(p - f) + ' (' + rd((1 - f / p) * 100) + '%)'); } });
  mini({ id: 'unitprice', icon: '⚖️', title: T('أيهما أرخص', 'Which is cheaper'), ar: 'مقارنة سعر الوحدة بين منتجين', en: 'Unit price comparison',
    fields: [F('سعر ١', 'Price 1', 'number', 30), F('كمية ١', 'Quantity 1', 'number', 500), F('سعر ٢', 'Price 2', 'number', 50), F('كمية ٢', 'Quantity 2', 'number', 900)],
    fn: function (p1, q1, p2, q2) { var a = n(p1) / n(q1), b = n(p2) / n(q2); return T('وحدة ١: ' + a.toFixed(4) + '\nوحدة ٢: ' + b.toFixed(4) + '\nالأرخص: ' + (a === b ? 'متساويين' : a < b ? 'الأول' : 'الثاني'), 'Unit 1: ' + a.toFixed(4) + '\nUnit 2: ' + b.toFixed(4) + '\nCheaper: ' + (a === b ? 'same' : a < b ? 'first' : 'second')); } });
  mini({ id: 'salary', icon: '💼', title: T('تحويل المرتب', 'Salary converter'), ar: 'تحويل المرتب بين شهري وسنوي وبالساعة', en: 'Salary: monthly, yearly, hourly',
    fields: [F('المرتب الشهري', 'Monthly salary', 'number', 12000), F('ساعات الأسبوع', 'Hours per week', 'number', 40)],
    fn: function (m, h) { m = n(m); h = n(h); return T('سنوي: ' + rd(m * 12) + '\nأسبوعي: ' + rd(m * 12 / 52) + '\nباليوم (٢٢ يوم): ' + rd(m / 22) + '\nبالساعة: ' + rd(m * 12 / 52 / h), 'Yearly: ' + rd(m * 12) + '\nWeekly: ' + rd(m * 12 / 52) + '\nDaily (22d): ' + rd(m / 22) + '\nHourly: ' + rd(m * 12 / 52 / h)); } });
  mini({ id: 'sleep', icon: '😴', title: T('حاسبة النوم', 'Sleep calculator'), ar: 'أوقات النوم والصحيان بدورات 90 دقيقة', en: 'Sleep cycles: best bed or wake times',
    fields: [F('وقت الصحيان', 'Wake time', 'time', '07:00')],
    fn: function (t) { var p = t.split(':').map(Number); if (p.length < 2 || isNaN(p[0])) throw new Error(T('ادخل وقت', 'Enter a time')); var w = p[0] * 60 + p[1], o = []; [6, 5, 4].forEach(function (c) { var b = ((w - c * 90 - 15) % 1440 + 1440) % 1440; o.push(pad(Math.floor(b / 60)) + ':' + pad(b % 60) + ' = ' + c + T(' دورات (' + c * 1.5 + ' ساعة)', ' cycles (' + c * 1.5 + ' h)')); }); return T('نام الساعة (بعد ١٥ دقيقة نوم):\n', 'Go to bed at (15 min to fall asleep):\n') + o.join('\n'); } });
  mini({ id: 'water', icon: '💧', title: T('احتياج المياه', 'Daily water need'), ar: 'حاسبة المياه اللي تشربها يوميًا', en: 'Daily water intake estimate',
    fields: [F('الوزن كجم', 'Weight kg', 'number', 70), F('نشاط رياضي (دقيقة/يوم)', 'Exercise min/day', 'number', 30)],
    fn: function (w, e) { var l = n(w) * 0.033 + n(e) / 30 * 0.35; return T(l.toFixed(1) + ' لتر في اليوم تقريبًا (' + Math.round(l * 1000 / 250) + ' كوب)', l.toFixed(1) + ' L per day approx. (' + Math.round(l * 1000 / 250) + ' cups)'); } });
  mini({ id: 'bmr', icon: '🔥', title: T('حاسبة السعرات', 'Calorie calculator'), ar: 'السعرات اليومية BMR وTDEE', en: 'Daily calories BMR / TDEE',
    fields: [F('الوزن كجم', 'Weight kg', 'number', 70), F('الطول سم', 'Height cm', 'number', 175), F('السن', 'Age', 'number', 20), F('النوع', 'Sex', 'select', 'm', { opts: [['m', T('ذكر', 'Male')], ['f', T('أنثى', 'Female')]] }), F('النشاط', 'Activity', 'select', '1.55', { opts: [['1.2', T('قليل', 'Low')], ['1.375', T('خفيف', 'Light')], ['1.55', T('متوسط', 'Moderate')], ['1.725', T('عالي', 'High')]] })],
    fn: function (w, h, a, s, k) { var b = 10 * n(w) + 6.25 * n(h) - 5 * n(a) + (s === 'm' ? 5 : -161); return 'BMR ' + Math.round(b) + '\nTDEE ' + Math.round(b * k) + '\n' + T('للتنشيف ', 'Cut ') + Math.round(b * k - 500) + T(' / للتضخيم ', ' / Bulk ') + Math.round(b * k + 300); } });
  mini({ id: 'idealw', icon: '🏋️', title: T('الوزن المثالي', 'Ideal weight'), ar: 'الوزن المثالي التقريبي بالطول', en: 'Approximate ideal weight by height',
    fields: [F('الطول سم', 'Height cm', 'number', 175), F('النوع', 'Sex', 'select', 'm', { opts: [['m', T('ذكر', 'Male')], ['f', T('أنثى', 'Female')]] })],
    fn: function (h, s) { var inch = n(h) / 2.54, w = (s === 'm' ? 50 : 45.5) + 2.3 * (inch - 60); return T('الوزن المثالي تقريبًا: ' + rd(w) + ' كجم\nالمدى الصحي (BMI 18.5-24.9): ' + rd(18.5 * Math.pow(n(h) / 100, 2)) + ' - ' + rd(24.9 * Math.pow(n(h) / 100, 2)), 'Ideal approx.: ' + rd(w) + ' kg\nHealthy range (BMI 18.5-24.9): ' + rd(18.5 * Math.pow(n(h) / 100, 2)) + ' - ' + rd(24.9 * Math.pow(n(h) / 100, 2))); } });
  mini({ id: 'tzconv', icon: '🌍', title: T('محوّل التوقيت بين المدن', 'City time converter'), ar: 'تحويل ساعة من مدينة لمدينة', en: 'Convert a time between cities',
    fields: [F('التاريخ', 'Date', 'date', '2026-12-03'), F('الوقت', 'Time', 'time', '18:00'), F('من', 'From', 'select', 'Africa/Cairo', { opts: [['Africa/Cairo', 'Cairo'], ['Asia/Riyadh', 'Riyadh'], ['Asia/Dubai', 'Dubai'], ['Europe/London', 'London'], ['Europe/Paris', 'Paris'], ['America/New_York', 'New York'], ['America/Los_Angeles', 'Los Angeles'], ['Asia/Tokyo', 'Tokyo']] }), F('إلى', 'To', 'select', 'America/New_York', { opts: [['Africa/Cairo', 'Cairo'], ['Asia/Riyadh', 'Riyadh'], ['Asia/Dubai', 'Dubai'], ['Europe/London', 'London'], ['Europe/Paris', 'Paris'], ['America/New_York', 'New York'], ['America/Los_Angeles', 'Los Angeles'], ['Asia/Tokyo', 'Tokyo']] })],
    fn: function (d, t, from, to) { if (!d || !t) throw new Error(T('ادخل تاريخ ووقت', 'Enter date and time')); function off(z, ms) { var f = new Intl.DateTimeFormat('en-US', { timeZone: z, hourCycle: 'h23', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', second: '2-digit' }).formatToParts(new Date(ms)), g = {}; f.forEach(function (p) { g[p.type] = +p.value; }); return Date.UTC(g.year, g.month - 1, g.day, g.hour, g.minute, g.second) - ms; }
      var p = d.split('-').map(Number), q = t.split(':').map(Number), naive = Date.UTC(p[0], p[1] - 1, p[2], q[0], q[1]), utc = naive - off(from, naive); utc = naive - off(from, utc); var out = new Intl.DateTimeFormat('en-GB', { timeZone: to, dateStyle: 'medium', timeStyle: 'short' }).format(new Date(utc)); return out; } });
  mini({ id: 'hijri', icon: '🌙', title: T('تحويل هجري وميلادي', 'Hijri converter'), ar: 'تحويل التاريخ الميلادي لهجري', en: 'Gregorian to Hijri date converter',
    fields: [F('التاريخ الميلادي', 'Gregorian date', 'date', '2026-12-03')],
    fn: function (d) { var x = new Date(d + 'T12:00:00'); if (isNaN(x)) throw new Error(T('تاريخ غلط', 'Bad date')); return new Intl.DateTimeFormat(MX.T('ar-EG', 'en-US') + '-u-ca-islamic-umalqura', { dateStyle: 'full' }).format(x); } });
  mini({ id: 'dow', icon: '📅', title: T('يوم الأسبوع لتاريخ', 'Day of week'), ar: 'اليوم ورقم الأسبوع وسنة كبيسة', en: 'Day of week, week number, leap year',
    fields: [F('التاريخ', 'Date', 'date', '2026-12-03')],
    fn: function (d) { var x = new Date(d + 'T00:00:00'); if (isNaN(x)) throw new Error(T('تاريخ غلط', 'Bad date')); var y = x.getFullYear(), st = new Date(y, 0, 1), doy = Math.floor((x - st) / 864e5) + 1, wk = Math.ceil((doy + st.getDay()) / 7), leap = new Date(y, 1, 29).getMonth() === 1; return new Intl.DateTimeFormat(T('ar-EG', 'en-US'), { weekday: 'long' }).format(x) + '\n' + T('اليوم رقم ', 'Day ') + doy + T(' في السنة\nالأسبوع ', ' of the year\nWeek ') + wk + '\n' + (leap ? T('سنة كبيسة', 'Leap year') : T('مش كبيسة', 'Not a leap year')); } });
  mini({ id: 'bizdays', icon: '🏢', title: T('أيام العمل', 'Business days'), ar: 'إضافة أيام عمل (بدون الجمعة والسبت)', en: 'Add business days (skip Fri and Sat)',
    fields: [F('من تاريخ', 'From date', 'date', '2026-12-03'), F('أيام عمل', 'Business days', 'number', 10)],
    fn: function (d, k) { var x = new Date(d + 'T12:00:00'), c = Math.floor(n(k)); if (isNaN(x)) throw new Error(T('تاريخ غلط', 'Bad date')); while (c > 0) { x.setDate(x.getDate() + 1); if (x.getDay() !== 5 && x.getDay() !== 6) c--; } return x.toISOString().slice(0, 10); } });
  mini({ id: 'thousands', icon: '💲', title: T('تنسيق الأرقام', 'Number formatter'), ar: 'فواصل الآلاف وصيغة علمية وتقريب', en: 'Number format: thousands, scientific, rounding',
    fields: [F('الرقم', 'Number', 'number', 1234567.891), F('الخانات العشرية', 'Decimals', 'number', 2)],
    fn: function (v, d) { v = n(v); d = Math.max(0, Math.min(10, Math.floor(n(d)))); return v.toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d }) + '\n' + v.toLocaleString('ar-EG', { minimumFractionDigits: d, maximumFractionDigits: d }) + '\n' + v.toExponential(d); } });
  mini({ id: 'fraction', icon: '½', title: T('كسر وعشري', 'Fraction converter'), ar: 'تحويل العشري لكسر مبسّط', en: 'Decimal to simplified fraction',
    fields: [F('الرقم العشري', 'Decimal', 'number', 0.375)],
    fn: function (v) { v = n(v); var s = 1e6, num = Math.round(v * s), g = (function f(a, b) { return b ? f(b, a % b) : a; })(Math.abs(num), s); return (num / g) + '/' + (s / g); } });
  mini({ id: 'quad', icon: '📐', title: T('معادلة الدرجة الثانية', 'Quadratic solver'), ar: 'حل معادلة من الدرجة الثانية', en: 'Quadratic equation solver',
    fields: [F('a', 'a', 'number', 1), F('b', 'b', 'number', -3), F('c', 'c', 'number', 2)],
    fn: function (a, b, c) { a = n(a); b = n(b); c = n(c); if (!a) throw new Error(T('a لازم مش صفر', 'a must not be zero')); var d = b * b - 4 * a * c; if (d < 0) return T('مفيش جذور حقيقية (Δ = ' + d + ')', 'No real roots (Δ = ' + d + ')'); var s = Math.sqrt(d); return 'x₁ = ' + rd((-b + s) / (2 * a)) + '\nx₂ = ' + rd((-b - s) / (2 * a)) + '\nΔ = ' + d; } });
  mini({ id: 'pyth', icon: '📏', title: T('فيثاغورث', 'Pythagorean theorem'), ar: 'حساب الوتر أو ضلع من فيثاغورث', en: 'Pythagorean theorem',
    fields: [F('ضلع a', 'Side a', 'number', 3), F('ضلع b', 'Side b', 'number', 4)], fn: function (a, b) { return T('الوتر = ', 'Hypotenuse = ') + rd(Math.sqrt(n(a) * n(a) + n(b) * n(b))); } });
  mini({ id: 'shapes', icon: '⭕', title: T('مساحات ومحيطات', 'Area and perimeter'), ar: 'مساحة ومحيط دائرة ومستطيل ومثلث', en: 'Area and perimeter of circle, rectangle, triangle',
    fields: [F('الشكل', 'Shape', 'select', 'c', { opts: [['c', T('دائرة (نق)', 'Circle (radius)')], ['r', T('مستطيل (طول وعرض)', 'Rectangle (w, h)')], ['t', T('مثلث (قاعدة وارتفاع)', 'Triangle (base, h)')]] }), F('القيمة الأولى', 'First value', 'number', 5), F('القيمة الثانية', 'Second value', 'number', 3)],
    fn: function (s, a, b) { a = n(a); b = n(b); if (s === 'c') return T('المساحة ', 'Area ') + rd(Math.PI * a * a) + T('\nالمحيط ', '\nPerimeter ') + rd(2 * Math.PI * a); if (s === 'r') return T('المساحة ', 'Area ') + rd(a * b) + T('\nالمحيط ', '\nPerimeter ') + rd(2 * (a + b)); return T('المساحة ', 'Area ') + rd(a * b / 2); } });
  mini({ id: 'ratio', icon: '🔗', title: T('التناسب', 'Proportion solver'), ar: 'حل التناسب أ:ب = ج:؟', en: 'Proportion solver a:b = c:?',
    fields: [F('أ', 'a', 'number', 2), F('ب', 'b', 'number', 5), F('ج', 'c', 'number', 8)], fn: function (a, b, c) { a = n(a); if (!a) throw new Error(T('أ صفر', 'a is zero')); return T('؟ = ', '? = ') + rd(n(b) * n(c) / a); } });
  mini({ id: 'rand', icon: '🎰', title: T('أرقام عشوائية', 'Random numbers'), ar: 'أرقام عشوائية في مدى بدون تكرار', en: 'Random numbers in a range (unique)',
    fields: [F('من', 'Min', 'number', 1), F('إلى', 'Max', 'number', 50), F('كام رقم', 'How many', 'number', 6)],
    fn: function (a, b, k) { a = Math.floor(n(a)); b = Math.floor(n(b)); k = Math.floor(n(k)); if (b < a || k < 1 || k > b - a + 1) throw new Error(T('المدى لا يكفي', 'Range too small')); var s = {}, o = []; while (o.length < k) { var x = a + Math.floor(Math.random() * (b - a + 1)); if (!s[x]) { s[x] = 1; o.push(x); } } return o.sort(function (x, y) { return x - y; }).join(', '); } });
  mini({ id: 'clean', icon: '🧽', title: T('تنظيف النص', 'Text cleaner'), ar: 'حذف المسافات والأسطر الزايدة', en: 'Remove extra spaces and blank lines',
    fields: [F('النص', 'Text', 'area', 'a   b\n\n\n  c  d  ')], fn: function (t) { return t.split('\n').map(function (l) { return l.replace(/\s+/g, ' ').trim(); }).filter(Boolean).join('\n'); } });
  mini({ id: 'extract', icon: '🧲', title: T('استخراج من النص', 'Extract from text'), ar: 'استخراج الروابط والإيميلات والأرقام', en: 'Extract links, emails, numbers',
    fields: [F('النص', 'Text', 'area', 'mail a@b.com and https://x.org/p 0100 555'), F('النوع', 'Type', 'select', 'u', { opts: [['u', T('روابط', 'Links')], ['e', T('إيميلات', 'Emails')], ['n', T('أرقام', 'Numbers')], ['h', '#hashtags']] })],
    fn: function (t, k) { var r = { u: /https?:\/\/[^\s]+/g, e: /[\w.+-]+@[\w-]+\.[\w.]+/g, n: /\d+(?:\.\d+)?/g, h: /#[\p{L}\p{N}_]+/gu }[k]; var m = t.match(r); return m ? m.join('\n') : T('مفيش نتائج', 'Nothing found'); } });
  mini({ id: 'occur', icon: '🔎', title: T('عدّاد تكرار كلمة', 'Word frequency'), ar: 'أكتر الكلمات تكرارًا في نص', en: 'Most frequent words in text',
    fields: [F('النص', 'Text', 'area', 'a b a c b a')], fn: function (t) { var c = {}; (t.toLowerCase().match(/[\p{L}\p{N}]+/gu) || []).forEach(function (w) { c[w] = (c[w] || 0) + 1; }); var a = Object.keys(c).sort(function (x, y) { return c[y] - c[x]; }).slice(0, 10); return a.length ? a.map(function (w) { return w + ' : ' + c[w]; }).join('\n') : T('مفيش كلمات', 'No words'); } });
  mini({ id: 'prefix', icon: '➕', title: T('إضافة بداية ونهاية للسطور', 'Prefix/suffix lines'), ar: 'إضافة كلام قبل وبعد كل سطر', en: 'Add a prefix and suffix to every line',
    fields: [F('السطور', 'Lines', 'area', 'a\nb'), F('قبل', 'Prefix', 'text', '- '), F('بعد', 'Suffix', 'text', ';')], fn: function (t, p, s) { return t.split('\n').map(function (l) { return p + l + s; }).join('\n'); } });
  mini({ id: 'csvmd', icon: '📋', title: T('CSV لجدول', 'CSV to table'), ar: 'تحويل CSV لجدول Markdown', en: 'CSV to Markdown table', rows: 6,
    fields: [F('CSV', 'CSV', 'area', 'name,age\nAli,20\nSara,22')], fn: function (t) { var r = t.trim().split('\n').map(function (l) { return l.split(',').map(function (c) { return c.trim(); }); }); if (!r.length || !r[0].length) throw new Error('CSV'); var h = r[0], o = ['| ' + h.join(' | ') + ' |', '|' + h.map(function () { return ' --- '; }).join('|') + '|']; r.slice(1).forEach(function (x) { o.push('| ' + x.join(' | ') + ' |'); }); return o.join('\n'); } });
  mini({ id: 'urlp', icon: '🌐', title: T('تحليل الرابط', 'URL parser'), ar: 'تفكيك الرابط ومعاملاته', en: 'Parse a URL and its parameters',
    fields: [F('الرابط', 'URL', 'text', 'https://example.com/a/b?x=1&y=two#top')], fn: function (t) { var u = new URL(t.trim()), o = ['host: ' + u.host, 'path: ' + u.pathname, 'hash: ' + u.hash]; u.searchParams.forEach(function (v, k) { o.push(k + ' = ' + v); }); return o.join('\n'); } });
  function lum(hex) { var c = [1, 3, 5].map(function (i) { var v = parseInt(hex.slice(i, i + 2), 16) / 255; return v <= .03928 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4); }); return .2126 * c[0] + .7152 * c[1] + .0722 * c[2]; }
  mini({ id: 'contrast', icon: '◐', title: T('تباين الألوان', 'Contrast checker'), ar: 'فحص تباين لونين WCAG', en: 'Color contrast checker (WCAG)',
    fields: [F('لون النص', 'Text color', 'color', '#ffffff'), F('لون الخلفية', 'Background', 'color', '#d4a84b')],
    fn: function (a, b) { var x = lum(a), y = lum(b), r = (Math.max(x, y) + .05) / (Math.min(x, y) + .05); return r.toFixed(2) + ':1\nAA ' + (r >= 4.5 ? '✓' : '✗') + '   AAA ' + (r >= 7 ? '✓' : '✗'); } });
  mini({ id: 'shades', icon: '🌈', title: T('درجات اللون', 'Color shades'), ar: 'توليد درجات فاتحة وغامقة من لون', en: 'Generate light and dark shades of a color',
    fields: [F('اللون', 'Color', 'color', '#d4a84b')], fn: function (hex) { return [-60, -40, -20, 0, 20, 40, 60].map(function (k) { var c = [1, 3, 5].map(function (i) { var v = parseInt(hex.slice(i, i + 2), 16); v = k < 0 ? v * (1 + k / 100) : v + (255 - v) * k / 100; return pad(Math.round(v).toString(16)); }); return '#' + c.join('').toUpperCase(); }).join('\n'); } });
  mini({ id: 'gradient', icon: '🎞️', title: T('مولّد تدرج CSS', 'CSS gradient'), ar: 'كود تدرج لوني CSS', en: 'CSS gradient code',
    fields: [F('لون ١', 'Color 1', 'color', '#d4a84b'), F('لون ٢', 'Color 2', 'color', '#1a1a2e'), F('الزاوية', 'Angle', 'number', 135)], fn: function (a, b, d) { return 'background: linear-gradient(' + Math.round(n(d)) + 'deg, ' + a + ', ' + b + ');'; } });
  mini({ id: 'pace', icon: '🏃', title: T('حاسبة الجري', 'Running pace'), ar: 'سرعة الجري والوقت للمسافة', en: 'Running pace calculator',
    fields: [F('المسافة كم', 'Distance km', 'number', 5), F('الوقت بالدقايق', 'Time (min)', 'number', 30)], fn: function (d, t) { d = n(d); t = n(t); if (!d) throw new Error(T('المسافة صفر', 'Distance is zero')); var p = t / d, s = Math.round(p * 60); return T('الوتيرة: ', 'Pace: ') + Math.floor(s / 60) + ':' + pad(s % 60) + T(' دقيقة/كم\nالسرعة: ', ' min/km\nSpeed: ') + rd(d / t * 60) + ' km/h'; } });
  mini({ id: 'untilclock', icon: '⏳', title: T('كام ساعة لحد وقت', 'Time until'), ar: 'الوقت المتبقي لحد ساعة معينة', en: 'Time left until a clock time',
    fields: [F('الساعة', 'Clock time', 'time', '18:00')], fn: function (t) { var p = t.split(':').map(Number); if (p.length < 2 || isNaN(p[0])) throw new Error(T('ادخل وقت', 'Enter a time')); var now = new Date(), x = new Date(now); x.setHours(p[0], p[1], 0, 0); if (x < now) x.setDate(x.getDate() + 1); var m = Math.round((x - now) / 60000); return Math.floor(m / 60) + T(' ساعة و', ' h ') + m % 60 + T(' دقيقة', ' min'); } });
});
window.__mx && window.__mx.module('msgx', function (MX) {
  var h = MX.h, T = MX.T, A = MX.msgActions, X = (MX.msgx = {});
  function copy(s, ok) { try { if (MX.tpl && MX.get('clipOn', true)) MX.tpl.addClip(s); } catch (e) {} try { navigator.clipboard.writeText(s).then(function () { MX.toast(ok || T('اتنسخ', 'Copied')); }, function () { fallback(s, ok); }); } catch (e) { fallback(s, ok); } }
  function fallback(s, ok) { var t = h('textarea', { style: 'position:fixed;opacity:0' }); t.value = s; document.body.appendChild(t); t.select(); try { document.execCommand('copy'); MX.toast(ok || T('اتنسخ', 'Copied')); } catch (e) { MX.toast(T('النسخ مش مدعوم', 'Copy not supported')); } t.remove(); }
  X.codes = function (t) { return (t.replace(/(\d)[\s-](?=\d)/g, '$1').match(/\b\d{4,8}\b/g) || []); };
  X.wa = function (t) { return 'https://wa.me/?text=' + encodeURIComponent(t.slice(0, 1500)); };
  X.search = function (t) { return 'https://duckduckgo.com/?q=' + encodeURIComponent(t.slice(0, 200)); };
  X.digits = function (t) { var a = /[٠-٩]/.test(t); return a ? t.replace(/[٠-٩]/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'.indexOf(d); }) : t.replace(/\d/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'[d]; }); };
  X.ics = function (title, start, mins) {
    function f(d) { return d.getUTCFullYear() + ('0' + (d.getUTCMonth() + 1)).slice(-2) + ('0' + d.getUTCDate()).slice(-2) + 'T' + ('0' + d.getUTCHours()).slice(-2) + ('0' + d.getUTCMinutes()).slice(-2) + '00Z'; }
    var e = new Date(start.getTime() + mins * 60000), clean = title.replace(/[\r\n]+/g, ' ').replace(/([,;\\])/g, '\\$1').slice(0, 200);
    return ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Message//EN', 'BEGIN:VEVENT', 'UID:' + start.getTime() + '@message', 'DTSTAMP:' + f(new Date()), 'DTSTART:' + f(start), 'DTEND:' + f(e), 'SUMMARY:' + clean, 'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
  };
  X.translate = function (t, to) { return fetch('https://api.mymemory.translated.net/get?q=' + encodeURIComponent(t.slice(0, 450)) + '&langpair=' + (to === 'ar' ? 'en|ar-EG' : 'ar-EG|en')).then(function (r) { return r.json(); }).then(function (j) { if (!j.responseData || !j.responseData.translatedText) throw new Error('no result'); return j.responseData.translatedText; }); };
  function txt(i) { return i.text || ''; }
  function need(i) { if (!txt(i)) { MX.toast(T('الرسالة مفيهاش نص', 'This message has no text')); return false; } return true; }
  A.push({ icon: '🔐', label: function () { return T('انسخ الكود (OTP)', 'Copy code (OTP)'); }, run: function (i, close) { if (!need(i)) return; var c = X.codes(txt(i)); if (!c.length) return MX.toast(T('مفيش كود في الرسالة', 'No code in this message')); copy(c[0], T('اتنسخ الكود ', 'Copied code ') + c[0]); close(); } });
  A.push({ icon: '🔤', label: function () { return T('ترجمة هنا (عربي/إنجليزي)', 'Translate here (AR/EN)'); }, run: function (i) { if (!need(i)) return; var t = txt(i), to = /[\u0600-\u06FF]/.test(t) ? 'en' : 'ar', out = h('div', { class: 'mx-quote', dir: 'auto' }, T('بترجم...', 'Translating...'));
    MX.modal(T('الترجمة', 'Translation'), h('div', { class: 'mx-card-b' }, h('div', { class: 'mx-quote', dir: 'auto' }, t), out, h('div', { class: 'mx-row' }, MX.btn(T('انسخ الترجمة', 'Copy translation'), function () { copy(out.textContent); }), MX.btn(T('حطها في الرسالة', 'Insert in message'), function () { MX.insert(out.textContent); MX.toast(T('اتضافت', 'Inserted')); }, 'pri'))));
    X.translate(t, to).then(function (r) { out.textContent = r; }, function () { out.textContent = T('الترجمة فشلت، جرب تاني', 'Translation failed, try again'); }); } });
  A.push({ icon: '🟢', label: function () { return T('شاركها على واتساب', 'Share on WhatsApp'); }, run: function (i) { if (need(i)) window.open(X.wa(txt(i)), '_blank', 'noopener'); } });
  A.push({ icon: '🔎', label: function () { return T('ابحث عنها في الويب', 'Search the web'); }, run: function (i) { if (need(i)) window.open(X.search(txt(i)), '_blank', 'noopener'); } });
  A.push({ icon: '📄', label: function () { return T('احفظها ملف نصي', 'Save as .txt file'); }, run: function (i) { if (!need(i)) return; MX.download(new Blob([txt(i)], { type: 'text/plain;charset=utf-8' }), 'message.txt'); } });
  A.push({ icon: '🔢', label: function () { return T('بدّل الأرقام ١٢٣ ⇄ 123 وانسخ', 'Swap digits ١٢٣ ⇄ 123 and copy'); }, run: function (i) { if (need(i)) copy(X.digits(txt(i))); } });
  A.push({ icon: '⌨️', label: function () { return T('صلّح لغة الكيبورد وانسخ', 'Fix keyboard layout and copy'); }, run: function (i) { if (!need(i)) return; var t = txt(i), to = /[\u0600-\u06FF]/.test(t) ? 'en' : 'ar'; copy(MX.layoutFix(t, to)); } });
  A.push({ icon: '📆', label: function () { return T('ضيفها كحدث في التقويم (ICS)', 'Add to calendar (ICS)'); }, run: function (i) { var t = txt(i) || MX.chatName(); var d = new Date(Date.now() + 3600e3); d.setMinutes(0, 0, 0); var iso = new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
    var ti = h('input', { class: 'mx-in', value: t.slice(0, 80), style: 'width:100%' }), dt = h('input', { class: 'mx-in', type: 'datetime-local', value: iso, style: 'width:100%' }), du = h('input', { class: 'mx-in', type: 'number', value: 60, style: 'width:100%' });
    MX.modal(T('حدث تقويم', 'Calendar event'), h('div', { class: 'mx-card-b' }, h('label', { class: 'mx-lbl' }, T('العنوان', 'Title'), ti), h('label', { class: 'mx-lbl' }, T('الوقت', 'When'), dt), h('label', { class: 'mx-lbl' }, T('المدة بالدقايق', 'Minutes'), du),
      h('div', { class: 'mx-row' }, MX.btn(T('نزّل ملف ICS', 'Download ICS'), function () { var s = new Date(dt.value); if (isNaN(s)) return MX.toast(T('اختار وقت', 'Pick a time')); MX.download(new Blob([X.ics(ti.value || 'Event', s, Math.max(1, +du.value || 60))], { type: 'text/calendar' }), 'event.ics'); }, 'pri')))); } });
  ['codes', 'wa', 'search', 'digits', 'ics', 'translate'].forEach(function () {});
  MX.feature('msg-otp', 'نسخ كود التحقق (OTP) من الرسالة بضغطة', 'Copy a verification code (OTP) from a message in one tap');
  MX.feature('msg-translate', 'ترجمة الرسالة جوا التطبيق عربي/إنجليزي مع إدراج الترجمة في الرد', 'In-app message translation AR/EN with insert-into-reply');
  MX.feature('msg-wa', 'مشاركة الرسالة على واتساب', 'Share a message to WhatsApp');
  MX.feature('msg-search', 'البحث عن نص الرسالة في الويب', 'Search the web for a message text');
  MX.feature('msg-txt', 'حفظ الرسالة كملف نصي', 'Save a message as a .txt file');
  MX.feature('msg-digits', 'تبديل الأرقام العربي والإنجليزي في الرسالة ونسخها', 'Swap Arabic/English digits in a message and copy');
  MX.feature('msg-layout', 'تصليح لغة الكيبورد لرسالة واتكتبت غلط ونسخها', 'Fix a wrongly typed keyboard layout and copy');
  MX.feature('msg-ics', 'تحويل الرسالة لحدث تقويم (ملف ICS) بوقت ومدة', 'Turn a message into a calendar event (ICS file) with time and duration');
});
window.__mx && window.__mx.module('compose', function (MX) {
  var h = MX.h, T = MX.T, C = (MX.compose = {});
  function val() { var c = MX.composer(); return c ? c.value : ''; }
  function need() { if (!MX.composer()) { MX.toast(T('افتح محادثة الأول', 'Open a chat first')); return false; } return true; }
  function tool(id, icon, ar, en, run, group) { MX.addTool({ id: id, group: group || 'chat', icon: icon, ar: ar, en: en, run: run }); MX.feature(id, ar, en); }
  var EMO = { love: '❤️', happy: '😊', sad: '😢', fire: '🔥', cool: '😎', lol: '😂', thanks: '🙏', thank: '🙏', ok: '👌', yes: '✅', no: '❌', party: '🎉', sleep: '😴', food: '🍕', money: '💰', sun: '☀️', moon: '🌙', star: '⭐', heart: '❤️', hello: '👋', hi: '👋', bye: '👋', gift: '🎁', phone: '📱', car: '🚗', home: '🏠', book: '📚', music: '🎵', time: '⏰', coffee: '☕', cake: '🎂',
    'حب': '❤️', 'قلب': '❤️', 'سعيد': '😊', 'حزين': '😢', 'نار': '🔥', 'شكرا': '🙏', 'شكراً': '🙏', 'تمام': '👌', 'اه': '✅', 'لا': '❌', 'مبروك': '🎉', 'نوم': '😴', 'اكل': '🍕', 'فلوس': '💰', 'شمس': '☀️', 'قمر': '🌙', 'نجمة': '⭐', 'مرحبا': '👋', 'اهلا': '👋', 'هدية': '🎁', 'موبايل': '📱', 'عربية': '🚗', 'بيت': '🏠', 'كتاب': '📚', 'موسيقى': '🎵', 'قهوة': '☕', 'تورتة': '🎂', 'ضحك': '😂' };
  C.emojify = function (t) { return t.replace(/[\p{L}\p{N}']+/gu, function (w) { var e = EMO[w.toLowerCase()]; return e ? w + ' ' + e : w; }); };
  C.clean = function (t) { return t.replace(/[ \t]+/g, ' ').replace(/ *\n */g, '\n').replace(/\n{3,}/g, '\n\n').trim(); };
  C.wrap = function (t, a, b) { return a + t + b; };
  function replaceWith(fn, okMsg) { if (!need()) return; var t = val(); if (!t.trim()) return MX.toast(T('اكتب حاجة في الرسالة الأول', 'Type something in the message first')); var r = fn(t); MX.setText(r); MX.toast(okMsg); }
  tool('fixcomp', '⌨️', 'صلّح لغة الكيبورد لنص الرسالة', 'Fix keyboard layout of the message text', function () { replaceWith(function (t) { return MX.layoutFix(t, /[\u0600-\u06FF]/.test(t) ? 'en' : 'ar'); }, T('اتصلّح', 'Fixed')); });
  tool('cleancomp', '🧽', 'نضّف مسافات نص الرسالة', 'Clean extra spaces in the message text', function () { replaceWith(C.clean, T('اتنضّف', 'Cleaned')); });
  tool('digcomp', '🔢', 'بدّل أرقام نص الرسالة ١٢٣ ⇄ 123', 'Swap digits in the message text', function () { replaceWith(MX.msgx.digits, T('اتبدّلت', 'Swapped')); });
  tool('emojify', '😀', 'حط إيموجي جنب الكلمات', 'Add emoji next to known words', function () { replaceWith(C.emojify, T('اتضافت الإيموجي', 'Emoji added')); });
  tool('transcomp', '🔤', 'ترجمة نص الرسالة (عربي/إنجليزي)', 'Translate the message text (AR/EN)', function () { if (!need()) return; var t = val(); if (!t.trim()) return MX.toast(T('اكتب حاجة الأول', 'Type something first')); MX.toast(T('بترجم...', 'Translating...')); MX.msgx.translate(t, /[\u0600-\u06FF]/.test(t) ? 'en' : 'ar').then(function (r) { MX.setText(r); MX.toast(T('اتترجمت', 'Translated')); }, function () { MX.toast(T('الترجمة فشلت', 'Translation failed')); }); });
  tool('wraptool', '❝', 'حط نص الرسالة بين علامات', 'Wrap the message text in marks', function () { if (!need()) return; var t = val(); if (!t.trim()) return MX.toast(T('اكتب حاجة الأول', 'Type something first'));
    var m = MX.modal(T('لف النص', 'Wrap text'), h('div', { class: 'mx-card-b' }, h('div', { class: 'mx-row' }, [['« ', ' »'], ['"', '"'], ['( ', ' )'], ['[ ', ' ]'], ['*', '*'], ['~', '~'], ['✨ ', ' ✨'], ['🔥 ', ' 🔥']].map(function (p) { return MX.btn(p[0] + '…' + p[1], function () { MX.setText(C.wrap(val(), p[0], p[1])); m.close(); }); })))); });
  var KAO = ['¯\\_(ツ)_/¯', '(╯°□°)╯︵ ┻━┻', '┬─┬ ノ( ゜-゜ノ)', '(ᵔᴥᵔ)', '(ㆆ _ ㆆ)', '(づ｡◕‿‿◕｡)づ', 'ʕ•ᴥ•ʔ', '(•_•) ( •_•)>⌐■-■ (⌐■_■)', '٩(◕‿◕)۶', '(｡♥‿♥｡)', '(ノಠ益ಠ)ノ', '( ͡° ͜ʖ ͡°)', '(T_T)', '^_^', '(¬‿¬)', '\\(^o^)/', '(⊙_⊙)', '(눈_눈)', '(☞ﾟヮﾟ)☞', '(´･_･`)'];
  tool('kaomoji', '(ᵔᴥᵔ)', 'وجوه كاموجي جاهزة', 'Kaomoji faces', function () { var m = MX.modal(T('كاموجي', 'Kaomoji'), h('div', { class: 'mx-card-b' }, h('div', { class: 'mx-row' }, KAO.map(function (k) { return MX.btn(k, function () { MX.insert(k); m.close(); }); })))); }, 'emoji');
  C.stamp = function (kind, d) { d = d || new Date(); var dt = d.toLocaleDateString(T('ar-EG', 'en-GB'), { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' }), tm = d.toLocaleTimeString(T('ar-EG', 'en-GB'), { hour: '2-digit', minute: '2-digit' }), hj = new Intl.DateTimeFormat(T('ar-EG', 'en-US') + '-u-ca-islamic-umalqura', { dateStyle: 'long' }).format(d); return kind === 'd' ? dt : kind === 't' ? tm : kind === 'h' ? hj : dt + ' - ' + tm; };
  tool('stamp', '🕒', 'حط التاريخ أو الوقت في الرسالة', 'Insert date or time into the message', function () { var m = MX.modal(T('تاريخ ووقت', 'Date and time'), h('div', { class: 'mx-card-b' }, h('div', { class: 'mx-col' }, [['d', T('التاريخ', 'Date')], ['t', T('الوقت', 'Time')], ['dt', T('التاريخ والوقت', 'Date and time')], ['h', T('التاريخ الهجري', 'Hijri date')]].map(function (k) { return MX.btn(k[1] + ': ' + C.stamp(k[0]), function () { MX.insert(C.stamp(k[0])); m.close(); }); })))); });
  var DIV = ['━━━━━━━━━━━━', '✦ ✦ ✦ ✦ ✦', '• • • • • •', '▬▬▬▬▬▬▬▬', '──── ⋆ ────', '〰️〰️〰️〰️', '⋯⋯⋯⋯⋯⋯', '❖ ❖ ❖ ❖'];
  tool('dividers', '➖', 'فواصل زخرفية للرسالة', 'Decorative dividers', function () { var m = MX.modal(T('فواصل', 'Dividers'), h('div', { class: 'mx-card-b' }, h('div', { class: 'mx-col' }, DIV.map(function (d) { return MX.btn(d, function () { MX.insert('\n' + d + '\n'); m.close(); }); })))); });
  var QR0 = ['تمام', 'شكرا', 'ثواني وأرد عليك', 'أنا في الطريق', 'مش فاضي دلوقتي', 'ممكن بعدين؟', 'تحت أمرك', 'أكيد'];
  tool('quickrep', '⚡', 'ردود سريعة قابلة للتعديل', 'Editable quick replies', function () {
    var body = h('div', { class: 'mx-card-b' }), m = MX.modal(T('ردود سريعة', 'Quick replies'), body);
    function draw() { var l = MX.get('qr', QR0); body.innerHTML = '';
      body.appendChild(h('div', { class: 'mx-row' }, l.map(function (s, i) { return h('span', { class: 'mx-row', style: 'gap:4px' }, MX.btn(s, function () { MX.insert(s); m.close(); }), h('button', { type: 'button', class: 'mx-b sm', 'aria-label': 'delete', onclick: function () { var a = MX.get('qr', QR0).slice(); a.splice(i, 1); MX.set('qr', a); draw(); } }, '✕')); })));
      var inp = h('input', { class: 'mx-in', placeholder: T('رد جديد', 'New reply'), style: 'flex:1' }); body.appendChild(h('div', { class: 'mx-row' }, inp, MX.btn(T('أضف', 'Add'), function () { if (!inp.value.trim()) return; var a = MX.get('qr', QR0).slice(); a.push(inp.value.trim()); MX.set('qr', a); draw(); }, 'pri'), MX.btn(T('رجّع الأصلي', 'Reset'), function () { MX.set('qr', QR0); draw(); }))); }
    draw(); });
});
window.__mx && window.__mx.module('auto', function (MX) {
  var h = MX.h, T = MX.T, AC = (MX.auto = {});
  var DEF = { teh: 'the', dont: "don't", im: "I'm", cant: "can't", wont: "won't", thx: 'thanks', pls: 'please', omw: 'on my way', brb: 'be right back', 'انشاءالله': 'إن شاء الله', 'مشاءالله': 'ما شاء الله', 'اللة': 'الله', 'انا': 'أنا', 'اذا': 'إذا', 'الى': 'إلى' };
  AC.dict = function () { return Object.assign({}, DEF, MX.get('acd', {})); };
  AC.apply = function (text, caret) {
    var before = text.slice(0, caret), m = before.match(/([^\s]+)\s$/); if (!m) return null; var w = m[1], d = AC.dict(), rep = d[w] || d[w.toLowerCase()];
    if (MX.get('ac', false) && rep && rep !== w) { var start = before.length - m[0].length, out = text.slice(0, start) + rep + ' ' + text.slice(caret); return { text: out, caret: start + rep.length + 1 }; }
    return null;
  };
  AC.cap = function (text, caret) {
    var before = text.slice(0, caret), m = before.match(/(^|[.!?]\s+|\n)([a-z])([a-z']*)\s$/); if (!m || !MX.get('acap', false)) return null; if (!/^[a-z']*$/.test(m[3])) return null;
    var start = before.length - (m[2] + m[3]).length - 1, out = text.slice(0, start) + m[2].toUpperCase() + m[3] + ' ' + text.slice(caret); return { text: out, caret: caret };
  };
  document.addEventListener('input', function (e) {
    if (MX._guard || !e.target || e.target.id !== 'message') return; if (e.data !== ' ' && e.inputType !== 'insertText') return;
    var ta = e.target, c = ta.selectionStart; if (c == null) return; var r = AC.apply(ta.value, c) || AC.cap(ta.value, c); if (r) MX.setText(r.text, r.caret);
  }, true);
  function sw(key, ar, en) { var cb = h('input', { type: 'checkbox', checked: !!MX.get(key, false), onchange: function () { MX.set(key, cb.checked); MX.toast(cb.checked ? T('اتفعّل', 'Enabled') : T('اتقفل', 'Disabled')); } }); return h('label', { class: 'mx-row' }, cb, T(ar, en)); }
  MX.addTool({ id: 'autocorrect', group: 'chat', icon: '✍️', ar: 'تصحيح وتوسيع تلقائي وانت بتكتب', en: 'Auto-correct and expand while typing', run: function () {
    var body = h('div', { class: 'mx-card-b' }); MX.modal(T('تصحيح تلقائي', 'Auto-correct'), body);
    function draw() { body.innerHTML = ''; var cu = MX.get('acd', {}), all = AC.dict();
      body.appendChild(sw('ac', 'فعّل التصحيح التلقائي (بيشتغل لما تكتب مسافة بعد الكلمة)', 'Enable auto-correct (runs when you type a space after the word)'));
      body.appendChild(sw('acap', 'حرف كبير أول الجملة (إنجليزي)', 'Capitalize sentence start (English)'));
      body.appendChild(h('div', { class: 'mx-lbl' }, T('الكلمات (اضغط ✕ لمسح كلماتك المضافة)', 'Words (tap ✕ to remove your own entries)')));
      body.appendChild(h('div', { class: 'mx-row' }, Object.keys(all).map(function (k) { return h('span', { class: 'mx-b sm', dir: 'auto' }, k + ' → ' + all[k], cu[k] !== undefined ? h('button', { type: 'button', class: 'mx-b sm', 'aria-label': 'remove', onclick: function () { var o = MX.get('acd', {}); delete o[k]; MX.set('acd', o); draw(); } }, '✕') : null); })));
      var a = h('input', { class: 'mx-in', placeholder: T('الكلمة', 'Word'), style: 'flex:1' }), b = h('input', { class: 'mx-in', placeholder: T('تتحول لـ', 'Becomes'), style: 'flex:1' });
      body.appendChild(h('div', { class: 'mx-row' }, a, b, MX.btn(T('أضف', 'Add'), function () { var k = a.value.trim(), v = b.value.trim(); if (!k || !v || /\s/.test(k)) return MX.toast(T('الكلمة لازم تكون من غير مسافات', 'The word must have no spaces')); var o = MX.get('acd', {}); o[k] = v; MX.set('acd', o); draw(); }, 'pri'))); }
    draw(); } });
  MX.feature('autocorrect', 'تصحيح وتوسيع تلقائي: كلماتك المختصرة بتتحول وانت بتكتب، وحرف كبير أول الجملة، وقاموسك الخاص', 'Auto-correct and expand while typing: your shortcuts turn into full words, sentence capitalization, your own dictionary (off by default)');
});
window.__mx && window.__mx.module('templates', function (MX) {
  var h = MX.h, T = MX.T, TP = (MX.tpl = {});
  var CATS = {
    'صباح ومساء': ['صباح الخير ☀️ يومك جميل ومليان نجاح', 'صباح الورد 🌹 ربنا يجعل يومك أحلى من اللي فات', 'مساء الخير 🌙 تمسي على خير ومرتاح', 'مساء النور ✨ يارب ليلتك تكون هادية وجميلة', 'تصبح على خير 😴 أحلام سعيدة'],
    'تهنئة': ['مبروك 🎉 من قلبي ألف مبروك وربنا يتمم لك على خير', 'ألف مبروك النجاح 🎓 كنت متأكد إنك هتعملها', 'كل سنة وانت طيب 🎂 وعقبال مية سنة', 'عيد سعيد 🌙 كل سنة وانت وأهلك بخير', 'رمضان كريم 🌙 تقبل الله منا ومنكم الصيام والقيام', 'جمعة مباركة 🤲 اللهم اغفر لنا وارحمنا'],
    'شكر': ['شكرًا جدًا 🙏 مش هنسى وقفتك معايا', 'تسلم ايدك 🌹 ربنا يخليك', 'جزاك الله خير 🤲 فعلا ساعدتني كتير', 'ميرسي ليك 💛 ده من ذوقك'],
    'اعتذار': ['آسف جدًا 🙏 مكنش قصدي خالص', 'معلش اتأخرت عليك، الدنيا زحمة 🙏', 'حقك عليا، وهحاول ما أكررهاش', 'آسف على التأخير في الرد، كنت مشغول'],
    'ردود يومية': ['ثواني وأرد عليك 🙂', 'أنا في الطريق 🚗', 'مش فاضي دلوقتي، هكلمك بعدين', 'تمام، اتفقنا 👍', 'ممكن نأجلها شوية؟', 'ابعتلي التفاصيل لو سمحت', 'هراجع وأرجعلك', 'وصلت بالسلامة ✅'],
    'عزاء ومواساة': ['البقاء لله، وإنا لله وإنا إليه راجعون 🤍 ربنا يرحمه ويصبركم', 'ربنا يشفيه ويقومه بالسلامة 🤲', 'ألف سلامة عليك 🌿 ربنا يعافيك']
  };
  TP.cats = CATS;
  TP.count = function () { return Object.keys(CATS).reduce(function (s, k) { return s + CATS[k].length; }, 0); };
  MX.addTool({ id: 'templates', group: 'chat', icon: '💌', ar: 'رسايل جاهزة للمناسبات (تهنئة، شكر، اعتذار...)', en: 'Ready messages for occasions (greetings, thanks, apology...)', run: function () {
    var keys = Object.keys(CATS), cur = keys[0], body = h('div', { class: 'mx-card-b' }), m = MX.modal(T('رسايل جاهزة', 'Ready messages'), body);
    function draw() { body.innerHTML = ''; body.appendChild(h('div', { class: 'mx-row' }, keys.map(function (k) { return MX.btn(k, function () { cur = k; draw(); }, k === cur ? 'pri' : ''); })));
      body.appendChild(h('div', { class: 'mx-col' }, CATS[cur].map(function (t) { return h('button', { type: 'button', class: 'mx-b', dir: 'auto', style: 'text-align:start;white-space:normal;height:auto;padding:10px 14px', onclick: function () { MX.insert(t); m.close(); } }, t); }))); }
    draw(); } });
  MX.feature('templates', 'رسايل جاهزة للمناسبات: صباح ومساء، تهنئة، شكر، اعتذار، ردود يومية، مواساة (' + TP.count() + ' رسالة) بضغطة تتضاف', 'Ready messages for occasions: greetings, thanks, apology, daily replies, condolences (' + TP.count() + ' messages) insert in one tap');

  var WIS = ['اللي ملوش كبير يشتري له كبير.', 'العلم في الصغر كالنقش على الحجر.', 'الصبر مفتاح الفرج.', 'من جدّ وجد ومن زرع حصد.', 'اطلبوا العلم من المهد إلى اللحد.', 'الوقت كالسيف، إن لم تقطعه قطعك.', 'جبر الخواطر عبادة.', 'القناعة كنز لا يفنى.', 'خير الكلام ما قل ودل.', 'ما ضاع حق وراءه مطالب.', 'الابتسامة صدقة.', 'اتأنّى تسلم.', 'رب أخ لك لم تلده أمك.', 'الصديق وقت الضيق.', 'اللي يخاف من العفريت يطلع له.', 'يوم لك ويوم عليك.', 'كل تأخيرة فيها خيرة.', 'الصحة تاج على رؤوس الأصحاء.', 'Be the change you wish to see.', 'Small steps every day.', 'Do it now, not later.', 'Stay curious.'];
  TP.wis = WIS;
  MX.addTool({ id: 'wisdom', group: 'chat', icon: '📜', ar: 'حكمة أو مثل عشوائي للرسالة', en: 'Random proverb or quote for a message', run: function () {
    var cur = WIS[Math.floor(Math.random() * WIS.length)], out = h('div', { class: 'mx-quote', dir: 'auto' }, cur);
    MX.modal(T('حكمة', 'Proverb'), h('div', { class: 'mx-card-b' }, out, h('div', { class: 'mx-row' }, MX.btn(T('غيّر', 'Another'), function () { var n; do { n = WIS[Math.floor(Math.random() * WIS.length)]; } while (n === cur && WIS.length > 1); cur = n; out.textContent = n; }), MX.btn(T('حطها في الرسالة', 'Insert in message'), function () { MX.insert(cur); MX.toast(T('اتضافت', 'Inserted')); }, 'pri')))); } });
  MX.feature('wisdom', 'حكمة أو مثل عشوائي (' + WIS.length + ') تضيفه لرسالتك', 'Random proverb or quote (' + WIS.length + ') to add to your message');

  /* clipboard history: remembers text copied on this page */
  TP.clip = function () { return MX.get('clip', []); };
  TP.addClip = function (t) { t = (t || '').trim(); if (!t) return; var l = TP.clip().filter(function (x) { return x !== t; }); l.unshift(t.slice(0, 500)); MX.set('clip', l.slice(0, 20)); };
  document.addEventListener('copy', function () { if (!MX.get('clipOn', true)) return; try { var s = window.getSelection().toString(); if (!s) { var a = document.activeElement; if (a && a.value != null && a.selectionStart != null) s = a.value.slice(a.selectionStart, a.selectionEnd); } TP.addClip(s); } catch (e) {} }, true);
  MX.addTool({ id: 'clip', group: 'tools', icon: '📋', ar: 'سجل النسخ: آخر 20 نص نسختهم', en: 'Copy history: your last 20 copied texts', run: function () {
    var body = h('div', { class: 'mx-card-b' }), m = MX.modal(T('سجل النسخ', 'Copy history'), body);
    function draw() { body.innerHTML = ''; var l = TP.clip(), cb = h('input', { type: 'checkbox', checked: MX.get('clipOn', true), onchange: function () { MX.set('clipOn', cb.checked); } });
      body.appendChild(h('label', { class: 'mx-row' }, cb, T('سجّل اللي بنسخه (على جهازي بس)', 'Record what I copy (on this device only)')));
      if (!l.length) body.appendChild(h('div', { class: 'mx-lbl' }, T('مفيش حاجة منسوخة لسه', 'Nothing copied yet')));
      body.appendChild(h('div', { class: 'mx-col' }, l.map(function (t) { return h('button', { type: 'button', class: 'mx-b', dir: 'auto', style: 'text-align:start;white-space:normal;height:auto;padding:10px 14px', onclick: function () { MX.insert(t); m.close(); } }, t.slice(0, 160)); })));
      body.appendChild(MX.btn(T('امسح السجل', 'Clear history'), function () { MX.set('clip', []); draw(); })); }
    draw(); } });
  MX.feature('clip', 'سجل النسخ: آخر 20 نص نسخته وإدراج أي واحد في الرسالة', 'Copy history: last 20 texts you copied, insert any into the message');

  /* typing speed test */
  TP.wpm = function (text, target, ms) { var words = text.trim().split(/\s+/).filter(Boolean).length, mins = ms / 60000, ok = 0, a = text.split(''), b = target.split(''); for (var i = 0; i < a.length; i++) if (a[i] === b[i]) ok++; return { wpm: mins ? Math.round(words / mins) : 0, acc: a.length ? Math.round(ok / a.length * 100) : 0 }; };
  var SENT = ['سرعة الكتابة تتحسن بالتدريب كل يوم شوية', 'the quick brown fox jumps over the lazy dog', 'الصبر مفتاح الفرج والعلم نور', 'practice makes perfect so keep typing'];
  MX.addTool({ id: 'typetest', group: 'more', icon: '⌨️', ar: 'اختبار سرعة الكتابة', en: 'Typing speed test', run: function () {
    var tgt = SENT[Math.floor(Math.random() * SENT.length)], t0 = 0, box = h('div', { class: 'mx-quote', dir: 'auto' }, tgt), inp = h('input', { class: 'mx-in', dir: 'auto', style: 'width:100%', placeholder: T('اكتب الجملة هنا', 'Type the sentence here') }), res = h('div', { class: 'mx-lbl' });
    inp.oninput = function () { if (!t0) t0 = Date.now(); if (inp.value.length >= tgt.length) { var r = TP.wpm(inp.value, tgt, Date.now() - t0); res.textContent = T('السرعة: ' + r.wpm + ' كلمة/دقيقة، الدقة: ' + r.acc + '%', 'Speed: ' + r.wpm + ' WPM, accuracy: ' + r.acc + '%'); } };
    MX.modal(T('سرعة الكتابة', 'Typing test'), h('div', { class: 'mx-card-b' }, box, inp, res)); } });
  MX.feature('typetest', 'اختبار سرعة الكتابة بكلمات في الدقيقة والدقة', 'Typing speed test with words per minute and accuracy');
});
window.__mx && window.__mx.module('life', function (MX) {
  var h = MX.h, T = MX.T, LF = (MX.life = {});
  function uid() { return Date.now().toString(36) + Math.random().toString(36).slice(2, 6); }
  function day(d) { d = d || new Date(); return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
  function tool(id, icon, ar, en, run, group) { MX.addTool({ id: id, group: group || 'prod', icon: icon, ar: ar, en: en, run: run }); }
  function ins(t) { return h('div', { class: 'mx-row' }, MX.btn(T('حطها في الرسالة', 'Insert in message'), function () { MX.insert(t()); MX.toast(T('اتضافت', 'Inserted')); }, 'pri')); }

  /* ---- expenses ---- */
  var CAT = [['food', T('أكل', 'Food')], ['transport', T('مواصلات', 'Transport')], ['bills', T('فواتير', 'Bills')], ['fun', T('ترفيه', 'Fun')], ['shop', T('تسوق', 'Shopping')], ['health', T('صحة', 'Health')], ['other', T('أخرى', 'Other')]];
  LF.exp = function () { return MX.get('exp', []); };
  LF.addExp = function (amt, cat, note) { amt = parseFloat(amt); if (!(amt > 0)) throw new Error('amount'); var l = LF.exp(); l.unshift({ id: uid(), amt: amt, cat: cat, note: (note || '').slice(0, 80), ts: Date.now() }); MX.set('exp', l.slice(0, 500)); };
  LF.expTotals = function (list, monthKey) { var t = { all: 0, by: {} }; list.forEach(function (e) { if (monthKey && day(new Date(e.ts)).slice(0, 7) !== monthKey) return; t.all += e.amt; t.by[e.cat] = (t.by[e.cat] || 0) + e.amt; }); t.all = Math.round(t.all * 100) / 100; return t; };
  LF.expCsv = function (list) { return 'date,category,amount,note\n' + list.map(function (e) { return [day(new Date(e.ts)), e.cat, e.amt, '"' + (e.note || '').replace(/"/g, '""') + '"'].join(','); }).join('\n'); };
  tool('expenses', '💸', 'مصاريفي: سجّل وشوف الإجمالي بالفئات', 'Expense tracker with category totals', function () {
    var body = h('div', { class: 'mx-card-b' }); MX.modal(T('مصاريفي', 'Expenses'), body, { wide: true });
    function draw() { body.innerHTML = ''; var l = LF.exp(), mk = day().slice(0, 7), tot = LF.expTotals(l, mk);
      var a = h('input', { class: 'mx-in', type: 'number', placeholder: T('المبلغ', 'Amount'), style: 'width:110px' }), c = h('select', { class: 'mx-in' }, CAT.map(function (x) { return h('option', { value: x[0] }, x[1]); })), n = h('input', { class: 'mx-in', placeholder: T('ملاحظة', 'Note'), style: 'flex:1;min-width:100px' });
      body.appendChild(h('div', { class: 'mx-row' }, a, c, n, MX.btn(T('أضف', 'Add'), function () { try { LF.addExp(a.value, c.value, n.value); draw(); } catch (e) { MX.toast(T('اكتب مبلغ صحيح', 'Enter a valid amount')); } }, 'pri')));
      body.appendChild(h('div', { class: 'mx-quote' }, T('إجمالي الشهر: ', 'This month: ') + tot.all + '  |  ' + CAT.filter(function (x) { return tot.by[x[0]]; }).map(function (x) { return x[1] + ' ' + Math.round(tot.by[x[0]] * 100) / 100; }).join('، ')));
      body.appendChild(h('div', { class: 'mx-col' }, l.slice(0, 15).map(function (e) { return h('div', { class: 'mx-row' }, h('span', { style: 'flex:1' }, day(new Date(e.ts)) + '  ' + e.amt + '  ' + (CAT.filter(function (x) { return x[0] === e.cat; })[0] || [0, e.cat])[1] + (e.note ? '  ' + e.note : '')), h('button', { type: 'button', class: 'mx-b sm', 'aria-label': 'delete', onclick: function () { MX.set('exp', LF.exp().filter(function (x) { return x.id !== e.id; })); draw(); } }, '✕')); })));
      body.appendChild(h('div', { class: 'mx-row' }, MX.btn(T('تنزيل CSV', 'Download CSV'), function () { MX.download(new Blob([LF.expCsv(LF.exp())], { type: 'text/csv;charset=utf-8' }), 'expenses.csv'); }), MX.btn(T('ملخص للرسالة', 'Summary to message'), function () { MX.insert(T('مصاريف الشهر: ', 'This month: ') + tot.all); })));
    }
    draw(); });
  MX.feature('expenses', 'مصاريفي: تسجيل بالفئات وإجمالي الشهر وتنزيل CSV', 'Expense tracker: categories, monthly total, CSV download');

  /* ---- habits ---- */
  LF.habits = function () { return MX.get('hab', []); };
  LF.streak = function (days, today) { var d = new Date(today || new Date()), n = 0; if (!days[day(d)]) d.setDate(d.getDate() - 1); while (days[day(d)]) { n++; d.setDate(d.getDate() - 1); } return n; };
  tool('habits', '🔥', 'متابعة العادات اليومية والسلسلة', 'Daily habit tracker with streaks', function () {
    var body = h('div', { class: 'mx-card-b' }); MX.modal(T('عاداتي', 'Habits'), body);
    function draw() { body.innerHTML = ''; var l = LF.habits(), td = day();
      body.appendChild(h('div', { class: 'mx-col' }, l.map(function (x) { var done = !!x.days[td]; return h('div', { class: 'mx-row' }, MX.btn((done ? '✅ ' : '⬜ ') + x.name, function () { var a = LF.habits(); a.forEach(function (y) { if (y.id === x.id) { if (y.days[td]) delete y.days[td]; else y.days[td] = 1; } }); MX.set('hab', a); draw(); }, done ? 'pri' : ''), h('span', null, '🔥 ' + LF.streak(x.days)), h('button', { type: 'button', class: 'mx-b sm', 'aria-label': 'delete', onclick: function () { MX.set('hab', LF.habits().filter(function (y) { return y.id !== x.id; })); draw(); } }, '✕')); })));
      if (!l.length) body.appendChild(h('div', { class: 'mx-lbl' }, T('مفيش عادات. أضف أول عادة', 'No habits yet. Add one')));
      var i = h('input', { class: 'mx-in', placeholder: T('عادة جديدة (مثلا: مياه)', 'New habit'), style: 'flex:1' }); body.appendChild(h('div', { class: 'mx-row' }, i, MX.btn(T('أضف', 'Add'), function () { if (!i.value.trim()) return; var a = LF.habits(); a.push({ id: uid(), name: i.value.trim().slice(0, 40), days: {} }); MX.set('hab', a); draw(); }, 'pri'))); }
    draw(); });
  MX.feature('habits', 'متابعة العادات اليومية مع سلسلة الأيام المتتالية', 'Daily habit tracker with consecutive-day streaks');

  /* ---- multiple lists ---- */
  LF.lists = function () { return MX.get('lists', { [T('مشتريات', 'Shopping')]: [] }); };
  LF.listText = function (name, items) { return name + '\n' + items.map(function (x) { return (x.d ? '✅ ' : '☐ ') + x.t; }).join('\n'); };
  tool('lists', '🛒', 'قوايم متعددة (مشتريات، سفر...) وإرسالها كنص', 'Multiple lists (shopping, travel...) shareable as text', function () {
    var cur = null, body = h('div', { class: 'mx-card-b' }); MX.modal(T('قوايمي', 'My lists'), body);
    function draw() { body.innerHTML = ''; var L = LF.lists(), names = Object.keys(L); if (!cur || !L[cur]) cur = names[0]; if (!cur) { cur = T('قايمة', 'List'); L[cur] = []; MX.set('lists', L); }
      body.appendChild(h('div', { class: 'mx-row' }, Object.keys(L).map(function (k) { return MX.btn(k, function () { cur = k; draw(); }, k === cur ? 'pri' : ''); })));
      body.appendChild(h('div', { class: 'mx-col' }, L[cur].map(function (x, i) { return h('div', { class: 'mx-row' }, MX.btn((x.d ? '✅ ' : '☐ ') + x.t, function () { var M2 = LF.lists(); M2[cur][i].d = !M2[cur][i].d; MX.set('lists', M2); draw(); }), h('button', { type: 'button', class: 'mx-b sm', 'aria-label': 'delete', onclick: function () { var M2 = LF.lists(); M2[cur].splice(i, 1); MX.set('lists', M2); draw(); } }, '✕')); })));
      var it = h('input', { class: 'mx-in', placeholder: T('عنصر جديد', 'New item'), style: 'flex:1' }); body.appendChild(h('div', { class: 'mx-row' }, it, MX.btn(T('أضف', 'Add'), function () { if (!it.value.trim()) return; var M2 = LF.lists(); M2[cur].push({ t: it.value.trim().slice(0, 80), d: false }); MX.set('lists', M2); draw(); }, 'pri')));
      var nl = h('input', { class: 'mx-in', placeholder: T('اسم قايمة جديدة', 'New list name'), style: 'flex:1' }); body.appendChild(h('div', { class: 'mx-row' }, nl, MX.btn(T('قايمة جديدة', 'New list'), function () { var k = nl.value.trim(); if (!k) return; var M2 = LF.lists(); if (!M2[k]) M2[k] = []; MX.set('lists', M2); cur = k; draw(); }), MX.btn(T('امسح القايمة', 'Delete list'), function () { var M2 = LF.lists(); delete M2[cur]; MX.set('lists', M2); cur = null; draw(); })));
      body.appendChild(ins(function () { return LF.listText(cur, LF.lists()[cur]); })); }
    draw(); });
  MX.feature('lists', 'قوايم متعددة (مشتريات، سفر...) بتعليم المنجز وإرسالها كنص للرسالة', 'Multiple lists (shopping, travel...) with checkmarks, insert as text into a message');

  /* ---- counters ---- */
  tool('counters', '🔢', 'عدّادات: اضغط + و- لأي حاجة', 'Tally counters: tap + and - for anything', function () {
    var body = h('div', { class: 'mx-card-b' }); MX.modal(T('العدّادات', 'Counters'), body);
    function draw() { body.innerHTML = ''; var l = MX.get('ctr', []);
      body.appendChild(h('div', { class: 'mx-col' }, l.map(function (c) { function bump(d) { var a = MX.get('ctr', []); a.forEach(function (x) { if (x.id === c.id) x.n = Math.max(0, x.n + d); }); MX.set('ctr', a); draw(); } return h('div', { class: 'mx-row' }, h('b', { style: 'flex:1' }, c.name + ': ' + c.n), MX.btn('−', function () { bump(-1); }), MX.btn('+', function () { bump(1); }, 'pri'), MX.btn('0', function () { var a = MX.get('ctr', []); a.forEach(function (x) { if (x.id === c.id) x.n = 0; }); MX.set('ctr', a); draw(); }), h('button', { type: 'button', class: 'mx-b sm', 'aria-label': 'delete', onclick: function () { MX.set('ctr', MX.get('ctr', []).filter(function (x) { return x.id !== c.id; })); draw(); } }, '✕')); })));
      var i = h('input', { class: 'mx-in', placeholder: T('اسم العدّاد', 'Counter name'), style: 'flex:1' }); body.appendChild(h('div', { class: 'mx-row' }, i, MX.btn(T('أضف', 'Add'), function () { if (!i.value.trim()) return; var a = MX.get('ctr', []); a.push({ id: uid(), name: i.value.trim().slice(0, 30), n: 0 }); MX.set('ctr', a); draw(); }, 'pri'))); }
    draw(); });
  MX.feature('counters', 'عدّادات متعددة بأزرار + و − وتصفير', 'Multiple tally counters with + / − and reset');

  /* ---- text poll ---- */
  var NUMS = ['1️⃣', '2️⃣', '3️⃣', '4️⃣', '5️⃣', '6️⃣'];
  LF.pollText = function (q, opts) { opts = opts.map(function (s) { return s.trim(); }).filter(Boolean).slice(0, 6); if (!q.trim() || opts.length < 2) throw new Error('need 2'); return '📊 ' + q.trim() + '\n' + opts.map(function (o, i) { return NUMS[i] + ' ' + o; }).join('\n') + '\n' + T('رد برقم اختيارك 👆', 'Reply with your choice number 👆'); };
  tool('textpoll', '📊', 'استطلاع نصي بإيموجي لأي محادثة', 'Text poll with emoji numbers for any chat', function () {
    var q = h('input', { class: 'mx-in', placeholder: T('السؤال', 'Question'), style: 'width:100%' }), o = h('textarea', { class: 'mx-in', rows: 4, placeholder: T('الاختيارات، سطر لكل اختيار (2 لـ 6)', 'Options, one per line (2 to 6)'), style: 'width:100%' });
    MX.modal(T('استطلاع نصي', 'Text poll'), h('div', { class: 'mx-card-b' }, q, o, h('div', { class: 'mx-row' }, MX.btn(T('حطه في الرسالة', 'Insert in message'), function () { try { MX.insert(LF.pollText(q.value, o.value.split('\n'))); } catch (e) { MX.toast(T('اكتب سؤال واختيارين على الأقل', 'Enter a question and at least 2 options')); } }, 'pri')))); }, 'chat');
  MX.feature('textpoll', 'استطلاع نصي بإيموجي أرقام يشتغل في أي محادثة', 'Text poll with emoji numbers that works in any chat');
});
/* games: xo, rps, memory, guess, reaction, quiz */
window.__mx && window.__mx.module('games', function (MX) {
  var h = MX.h, T = MX.T;
  var G = MX.games = {};

  /* ---------- XO vs computer ---------- */
  function xoWinner(b) {
    var L = [[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]];
    for (var i = 0; i < L.length; i++) { var a = L[i]; if (b[a[0]] && b[a[0]] === b[a[1]] && b[a[1]] === b[a[2]]) return b[a[0]]; }
    for (var j = 0; j < 9; j++) if (!b[j]) return null;
    return 'D';
  }
  function xoAi(b, me, you) {
    function win(p) { for (var i = 0; i < 9; i++) if (!b[i]) { b[i] = p; var w = xoWinner(b); b[i] = null; if (w === p) return i; } return -1; }
    var i = win(me); if (i < 0) i = win(you);
    if (i < 0 && !b[4]) i = 4;
    if (i < 0) { var c = [0, 2, 6, 8].filter(function (x) { return !b[x]; }); if (c.length) i = c[Math.floor(Math.random() * c.length)]; }
    if (i < 0) { var e = []; for (var j = 0; j < 9; j++) if (!b[j]) e.push(j); i = e[Math.floor(Math.random() * e.length)]; }
    return i;
  }
  G.xoWinner = xoWinner; G.xoAi = xoAi;
  function xo() {
    var sc = MX.get('games.xo', { w: 0, l: 0, d: 0 });
    var b = [], over = false;
    var st = h('div', { class: 'mx-lbl', style: 'text-align:center;font-weight:700' });
    var scl = h('div', { class: 'mx-lbl', style: 'text-align:center' });
    function score() { MX.set('games.xo', sc); scl.textContent = '🏆 ' + sc.w + ' · ❌ ' + sc.l + ' · 🤝 ' + sc.d; }
    var cells = [];
    function draw() { cells.forEach(function (c, i) { c.textContent = b[i] || ''; }); }
    function fin(w) {
      over = true;
      if (w === 'X') { sc.w++; st.textContent = T('كسبت! 🎉', 'You win! 🎉'); }
      else if (w === 'O') { sc.l++; st.textContent = T('الكمبيوتر كسب 🤖', 'Computer wins 🤖'); }
      else { sc.d++; st.textContent = T('تعادل 🤝', 'Draw 🤝'); }
      score();
    }
    function play(i) {
      if (over || b[i]) return;
      b[i] = 'X'; draw();
      var w = xoWinner(b); if (w) return fin(w);
      var j = xoAi(b, 'O', 'X'); b[j] = 'O'; draw();
      w = xoWinner(b); if (w) fin(w); else st.textContent = T('دورك (X)', 'Your turn (X)');
    }
    function again() { b = []; over = false; draw(); st.textContent = T('دورك (X)', 'Your turn (X)'); }
    var grid = h('div', { style: 'display:grid;grid-template-columns:repeat(3,64px);gap:6px;justify-content:center;margin:8px 0' });
    for (var i = 0; i < 9; i++) (function (i) {
      var c = h('button', { type: 'button', class: 'mx-b', style: 'height:64px;font-size:26px;padding:0', onclick: function () { play(i); } });
      cells.push(c); grid.appendChild(c);
    })(i);
    st.textContent = T('دورك (X)', 'Your turn (X)'); score();
    MX.modal('XO ✕⭕', h('div', { class: 'mx-col' }, grid, st, scl, h('button', { type: 'button', class: 'mx-b', onclick: again }, T('جولة جديدة', 'New round'))));
  }
  MX.addTool({ id: 'xo', group: 'tools', icon: '✕', ar: 'لعبة XO ضد الكمبيوتر', en: 'Tic-tac-toe vs computer', run: xo });
  MX.feature('xo', 'لعبة XO ضد كمبيوتر بيعيد وبيصد، مع عدّاد فوز وتعادل وخسارة محفوظ', 'Tic-tac-toe against a blocking computer, with a saved win/draw/loss tally');

  /* ---------- rock paper scissors ---------- */
  function rps() {
    var sc = MX.get('games.rps', { w: 0, l: 0, d: 0 });
    var opts = [[T('حجرة', 'Rock'), '🪨'], [T('ورقة', 'Paper'), '📄'], [T('مقص', 'Scissors'), '✂️']];
    var st = h('div', { class: 'mx-lbl', style: 'text-align:center;font-size:18px;min-height:26px' });
    var scl = h('div', { class: 'mx-lbl', style: 'text-align:center' });
    function score() { MX.set('games.rps', sc); scl.textContent = '🏆 ' + sc.w + ' · ❌ ' + sc.l + ' · 🤝 ' + sc.d; }
    function pick(i) {
      var j = Math.floor(Math.random() * 3), r;
      if (i === j) { sc.d++; r = T('تعادل!', 'Draw!'); }
      else if ((i + 1) % 3 === j) { sc.l++; r = T('خسرت!', 'You lose!'); }
      else { sc.w++; r = T('كسبت!', 'You win!'); }
      st.textContent = opts[i][1] + ' × ' + opts[j][1] + ' → ' + r; score();
    }
    score();
    MX.modal(T('حجرة ورقة مقص', 'Rock paper scissors'), h('div', { class: 'mx-col' },
      h('div', { class: 'mx-row', style: 'justify-content:center;gap:8px' }, opts.map(function (o, i) {
        return h('button', { type: 'button', class: 'mx-b', style: 'font-size:24px;height:52px;flex:1', onclick: function () { pick(i); } }, o[1] + ' ' + o[0]);
      })), st, scl));
  }
  MX.addTool({ id: 'rps', group: 'tools', icon: '✂️', ar: 'حجرة ورقة مقص', en: 'Rock paper scissors', run: rps });
  MX.feature('rps', 'حجرة ورقة مقص ضد الكمبيوتر مع نتيجة محفوظة', 'Rock-paper-scissors against the computer with a saved score');

  /* ---------- memory match ---------- */
  var memEmo = ['🍉', '⚽', '🚗', '🐱', '🌙', '🎈', '🍕', '🎧'];
  var mem = G.mem = {
    state: null,
    newGame: function () {
      var d = memEmo.concat(memEmo);
      for (var i = d.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = d[i]; d[i] = d[j]; d[j] = t; }
      mem.state = { deck: d, open: [], got: [], moves: 0, lock: false };
      return mem.state;
    },
    flip: function (i) {
      var s = mem.state; if (!s || s.lock || s.got.indexOf(i) > -1 || s.open.indexOf(i) > -1) return null;
      s.open.push(i);
      if (s.open.length === 2) {
        s.moves++;
        if (s.deck[s.open[0]] === s.deck[s.open[1]]) { s.got.push(s.open[0], s.open[1]); s.open = []; if (s.got.length === 16) return 'win'; return 'match'; }
        s.lock = true; return 'miss';
      }
      return 'open';
    },
    close: function () { if (mem.state) { mem.state.open = []; mem.state.lock = false; } }
  };
  function memUi() {
    mem.newGame();
    var best = MX.get('games.mem.best', 0);
    var st = h('div', { class: 'mx-lbl', style: 'text-align:center' });
    var cells = [];
    function lbl() { var s = mem.state; st.textContent = T('محاولات: ', 'Moves: ') + s.moves + (best ? ' · ' + T('أحسن: ', 'Best: ') + best : ''); }
    function draw() {
      var s = mem.state;
      cells.forEach(function (c, i) {
        var shown = s.open.indexOf(i) > -1 || s.got.indexOf(i) > -1;
        c.textContent = shown ? s.deck[i] : '❓';
        c.disabled = s.got.indexOf(i) > -1;
      });
      lbl();
    }
    function click(i) {
      var r = mem.flip(i); draw();
      if (r === 'miss') setTimeout(function () { mem.close(); draw(); }, 700);
      if (r === 'win') {
        var s = mem.state;
        if (!best || s.moves < best) { best = s.moves; MX.set('games.mem.best', best); }
        st.textContent = T('خلصت في ', 'Done in ') + s.moves + T(' محاولة! 🎉', ' moves! 🎉');
      }
    }
    var grid = h('div', { style: 'display:grid;grid-template-columns:repeat(4,56px);gap:6px;justify-content:center;margin:8px 0' });
    for (var i = 0; i < 16; i++) (function (i) {
      var c = h('button', { type: 'button', class: 'mx-b', style: 'height:56px;font-size:22px;padding:0', onclick: function () { click(i); } });
      cells.push(c); grid.appendChild(c);
    })(i);
    draw();
    MX.modal(T('لعبة الذاكرة', 'Memory match'), h('div', { class: 'mx-col' }, grid, st,
      h('button', { type: 'button', class: 'mx-b', onclick: function () { mem.newGame(); draw(); } }, T('لعبة جديدة', 'New game'))));
  }
  MX.addTool({ id: 'memgame', group: 'tools', icon: '🃏', ar: 'لعبة الذاكرة (كروت إيموجي)', en: 'Memory match (emoji cards)', run: memUi });
  MX.feature('memgame', 'لعبة ذاكرة ١٦ كارت إيموجي مع عدّاد محاولات وأحسن نتيجة', '16-card emoji memory game with a move counter and best score');

  /* ---------- guess the number ---------- */
  var gs = G.guess = {
    s: null,
    start: function () { gs.s = { n: 1 + Math.floor(Math.random() * 100), tries: 0, done: false }; return gs.s; },
    try: function (x) {
      var s = gs.s; if (!s || s.done) return null;
      s.tries++;
      if (x === s.n) { s.done = true; return { r: 'win', tries: s.tries }; }
      return { r: x < s.n ? 'up' : 'down', tries: s.tries };
    }
  };
  function guessUi() {
    gs.start();
    var best = MX.get('games.guess.best', 0);
    var st = h('div', { class: 'mx-lbl', style: 'text-align:center' }, T('خمّن رقم من 1 لـ 100', 'Guess a number from 1 to 100'));
    var inp = h('input', { class: 'mx-in', type: 'number', min: '1', max: '100', placeholder: '1-100' });
    function go() {
      var x = parseInt(inp.value, 10); if (!x) return;
      var r = gs.try(x); if (!r) return;
      if (r.r === 'win') {
        if (!best || r.tries < best) { best = r.tries; MX.set('games.guess.best', best); }
        st.textContent = T('صح! في ', 'Correct! In ') + r.tries + T(' محاولة 🎉', ' tries 🎉');
      } else st.textContent = (r.r === 'up' ? T('أعلى ⬆️', 'Higher ⬆️') : T('أقل ⬇️', 'Lower ⬇️')) + ' · ' + r.tries;
      inp.value = ''; inp.focus();
    }
    inp.addEventListener('keydown', function (e) { if (e.key === 'Enter') go(); });
    MX.modal(T('خمّن الرقم', 'Guess the number'), h('div', { class: 'mx-col' }, st,
      h('div', { class: 'mx-row' }, inp, h('button', { type: 'button', class: 'mx-b', onclick: go }, T('جرّب', 'Try'))),
      h('button', { type: 'button', class: 'mx-b sm', onclick: function () { gs.start(); st.textContent = T('رقم جديد، خمّن', 'New number, guess'); } }, T('رقم جديد', 'New number'))));
  }
  MX.addTool({ id: 'guess', group: 'tools', icon: '🔢', ar: 'خمّن الرقم من 1 لـ 100', en: 'Guess the number 1-100', run: guessUi });
  MX.feature('guess', 'لعبة تخمين الرقم مع تلميح أعلى/أقل وأحسن نتيجة', 'Number guessing game with higher/lower hints and best score');

  /* ---------- reaction test ---------- */
  var react = G.react = {
    st: 'idle', t0: 0, timer: 0,
    start: function () {
      react.st = 'wait';
      clearTimeout(react.timer);
      react.timer = setTimeout(function () { react.st = 'go'; react.t0 = Date.now(); if (react.onchange) react.onchange(); }, 800 + Math.random() * 1800);
      if (react.onchange) react.onchange();
    },
    hit: function () {
      if (react.st === 'wait') { clearTimeout(react.timer); react.st = 'early'; if (react.onchange) react.onchange(); return -1; }
      if (react.st === 'go') { var ms = Date.now() - react.t0; react.st = 'done'; react.last = ms; if (react.onchange) react.onchange(); return ms; }
      return null;
    }
  };
  function reactUi() {
    var best = MX.get('games.react.best', 0);
    var box = h('button', { type: 'button', class: 'mx-b', style: 'height:120px;font-size:18px;background:#c0392b;color:#fff' }, T('اضغط واستنى الأخضر…', 'Tap and wait for green…'));
    var st = h('div', { class: 'mx-lbl', style: 'text-align:center' }, best ? T('أحسن وقت: ', 'Best: ') + best + 'ms' : '');
    function paint() {
      if (react.st === 'wait') { box.style.background = '#c0392b'; box.textContent = T('استنى…', 'Wait…'); }
      else if (react.st === 'go') { box.style.background = '#27ae60'; box.textContent = T('دوس دلوقتي!', 'Tap NOW!'); }
      else if (react.st === 'early') { box.style.background = '#c0392b'; box.textContent = T('بدري! اضغط تاني', 'Too early! Tap again'); }
      else if (react.st === 'done') {
        box.style.background = '#2980b9'; box.textContent = react.last + 'ms · ' + T('اضغط للإعادة', 'Tap to retry');
        if (!best || react.last < best) { best = react.last; MX.set('games.react.best', best); }
        st.textContent = T('أحسن وقت: ', 'Best: ') + best + 'ms';
      }
    }
    react.onchange = paint;
    box.addEventListener('click', function () {
      if (react.st === 'idle' || react.st === 'done' || react.st === 'early') react.start();
      else react.hit();
      paint();
    });
    MX.modal(T('اختبار سرعة رد الفعل', 'Reaction time test'), h('div', { class: 'mx-col' }, box, st));
  }
  MX.addTool({ id: 'reaction', group: 'tools', icon: '⚡', ar: 'اختبار سرعة رد الفعل', en: 'Reaction time test', run: reactUi });
  MX.feature('reaction', 'اختبار رد فعل: دوس لما يخضر ويقيس وقتك بالمللي ثانية مع أحسن نتيجة', 'Reaction test: tap on green, measures your ms and keeps your best');

  /* ---------- math quiz ---------- */
  var quiz = G.quiz = {
    s: null,
    start: function (n) {
      var qs = [];
      for (var i = 0; i < (n || 5); i++) {
        var a = 2 + Math.floor(Math.random() * 12), b = 2 + Math.floor(Math.random() * 12), op = ['+', '-', '×'][Math.floor(Math.random() * 3)];
        if (op === '-' && b > a) { var t = a; a = b; b = t; }
        qs.push({ q: a + ' ' + op + ' ' + b, a: op === '+' ? a + b : op === '-' ? a - b : a * b });
      }
      quiz.s = { qs: qs, i: 0, ok: 0, done: false };
      return quiz.s;
    },
    answer: function (x) {
      var s = quiz.s; if (!s || s.done) return null;
      var right = x === s.qs[s.i].a;
      if (right) s.ok++;
      s.i++;
      if (s.i >= s.qs.length) s.done = true;
      return { right: right, left: s.qs.length - s.i, done: s.done, score: s.ok };
    }
  };
  function quizUi() {
    quiz.start(5);
    var st = h('div', { class: 'mx-lbl', style: 'text-align:center;font-size:20px;font-weight:700' });
    var pr = h('div', { class: 'mx-lbl', style: 'text-align:center' });
    var inp = h('input', { class: 'mx-in', type: 'number', placeholder: '؟' });
    function show() {
      var s = quiz.s;
      if (s.done) { st.textContent = T('خلصت! نتيجتك ', 'Done! Score ') + s.ok + '/' + s.qs.length; inp.disabled = true; return; }
      st.textContent = s.qs[s.i].q + ' = ؟';
      pr.textContent = T('سؤال ', 'Q ') + (s.i + 1) + '/' + s.qs.length + ' · ' + T('صح: ', 'Right: ') + s.ok;
      inp.value = ''; inp.focus();
    }
    function go() { var x = parseInt(inp.value, 10); if (inp.value === '' || isNaN(x)) return; quiz.answer(x); show(); }
    inp.addEventListener('keydown', function (e) { if (e.key === 'Enter') go(); });
    show();
    MX.modal(T('كويز حساب سريع', 'Quick math quiz'), h('div', { class: 'mx-col' }, st, pr,
      h('div', { class: 'mx-row' }, inp, h('button', { type: 'button', class: 'mx-b', onclick: go }, T('جاوب', 'Answer'))),
      h('button', { type: 'button', class: 'mx-b sm', onclick: function () { quiz.start(5); inp.disabled = false; show(); } }, T('كويز جديد', 'New quiz'))));
  }
  MX.addTool({ id: 'quiz', group: 'tools', icon: '🧮', ar: 'كويز حساب سريع', en: 'Quick math quiz', run: quizUi });
  MX.feature('quiz', 'كويز حساب 5 أسئلة (جمع وطرح وضرب) مع نتيجة', 'Five-question math quiz (add, subtract, multiply) with a score');
});
/* guard: archive seen messages, flag deleted ones */
window.__mx && window.__mx.module('guard', function (MX) {
  var h = MX.h, T = MX.T;
  var store = MX.get('guard', {});
  var logObs = null, bodyObs = null, curLog = null;
  function save() {
    var keys = Object.keys(store);
    if (keys.length > 20) { keys.sort(function (a, b) { return (store[a][0] && store[a][0].ts || 0) - (store[b][0] && store[b][0].ts || 0); }); while (keys.length > 20) { delete store[keys.shift()]; } }
    MX.set('guard', store);
  }
  function chatKey() { return (MX.chatName && MX.chatName()) || null; }
  function rec(li) {
    if (!MX.msgInfo || !li || !li.id) return;
    var x = MX.msgInfo(li); if (!x) return;
    var txt = x.text || x.attach; if (!txt) return;
    var c = chatKey(); if (!c) return;
    var a = store[c] || (store[c] = []);
    var old = null;
    for (var i = 0; i < a.length; i++) if (a[i].id === x.id) { old = a[i]; break; }
    if (old) { old.del = 0; old.t = txt; return; }
    a.push({ id: x.id, t: txt, me: x.mine ? 1 : 0, ts: Date.now(), del: 0 });
    if (a.length > 300) a.splice(0, a.length - 300);
    save();
  }
  function scanAll() { MX.$$('li[id^=message-]').forEach(rec); }
  function flagRemoved(li) {
    if (!li || !li.id || li.id.indexOf('message-') !== 0) return;
    var c = chatKey(); if (!c) return;
    var a = store[c]; if (!a) return;
    for (var i = 0; i < a.length; i++) if (a[i].id === li.id && !a[i].del) { a[i].del = 1; save(); MX.toast(T('اتمسحت رسالة — محفوظة في الحارس 🛡', 'A message was deleted — kept in Guard 🛡')); return; }
  }
  function attach(log) {
    if (log === curLog) return;
    if (logObs) logObs.disconnect();
    curLog = log;
    scanAll();
    logObs = new MutationObserver(function (ms) {
      ms.forEach(function (m) {
        Array.prototype.forEach.call(m.addedNodes, function (n) { if (n.nodeType === 1) { if (n.id && n.id.indexOf('message-') === 0) rec(n); n.querySelectorAll && n.querySelectorAll('li[id^=message-]').forEach(rec); } });
        Array.prototype.forEach.call(m.removedNodes, function (n) { if (n.nodeType === 1) flagRemoved(n); });
      });
    });
    logObs.observe(log, { childList: true, subtree: true });
  }
  function boot() {
    var log = MX.$('[role=log]');
    if (log) attach(log);
    if (!bodyObs) bodyObs = new MutationObserver(function () { var l = MX.$('[role=log]'); if (l && l !== curLog) attach(l); if (!l) curLog = null; });
    bodyObs.observe(document.body, { childList: true, subtree: true });
  }
  boot();

  MX.guard = {
    get: function (c) { return store[c] || []; },
    chats: function () { return Object.keys(store); },
    clear: function (c) { if (c) delete store[c]; else MX.set('guard', {}), store = {}; save(); },
    scan: scanAll
  };

  function viewer() {
    var chats = MX.guard.chats();
    if (!chats.length) return MX.toast(T('لسه مفيش رسايل متسجلة. افتح محادثة الأول.', 'Nothing archived yet. Open a chat first.'));
    var list = h('div', { class: 'mx-col' });
    var body = h('div', { class: 'mx-col', style: 'max-height:46vh;overflow:auto' });
    function show(c) {
      body.innerHTML = '';
      var a = MX.guard.get(c);
      body.appendChild(h('div', { class: 'mx-lbl' }, c + ' · ' + a.length + T(' رسالة مسجلة · ', ' archived · ') + a.filter(function (m) { return m.del; }).length + T(' محذوفة', ' deleted')));
      a.slice(-120).reverse().forEach(function (m) {
        var row = h('div', { class: 'mx-row', style: 'border-bottom:1px solid var(--border,#444);padding:5px 2px;gap:6px' },
          h('span', { style: 'opacity:.6;font-size:11px;min-width:14px' }, m.me ? '📤' : '📥'),
          h('span', { style: 'flex:1;word-break:break-word;' + (m.del ? 'text-decoration:line-through;opacity:.75' : '') }, m.t),
          m.del ? h('span', { style: 'color:#e74c3c;font-size:11px;white-space:nowrap' }, T('اتمسحت', 'deleted')) : null);
        body.appendChild(row);
      });
    }
    chats.forEach(function (c) {
      list.appendChild(h('button', { type: 'button', class: 'mx-b sm', onclick: function () { show(c); } }, c + ' (' + MX.guard.get(c).length + ')'));
    });
    MX.modal(T('الحارس: أرشيف الرسايل', 'Guard: message archive'), h('div', { class: 'mx-col' },
      h('div', { class: 'mx-lbl' }, T('بيسجل الرسايل اللي بتشوفها على جهازك بس، وبيحتفظ بأي رسالة اتمسحت.', 'Archives messages you see, on this device only, and keeps any deleted one.')),
      h('div', { class: 'mx-row', style: 'flex-wrap:wrap;gap:6px' }, list.children ? Array.prototype.slice.call(list.children) : []),
      body,
      h('button', { type: 'button', class: 'mx-b sm', onclick: function () { MX.guard.clear(); MX.toast(T('اتمسح الأرشيف', 'Archive cleared')); } }, T('مسح الأرشيف كله', 'Clear whole archive'))));
    show(chats[chats.length - 1]);
  }
  MX.addTool({ id: 'guard', group: 'privacy', icon: '🛡', ar: 'الحارس: أرشيف ورسايل محذوفة', en: 'Guard: archive & deleted messages', run: viewer });
  MX.feature('guard', 'الحارس: أرشيف تلقائي للرسايل اللي تشوفها، وبيحتفظ بالرسايل المحذوفة ويبلغك لما رسالة تتمسح', 'Guard: auto-archive of messages you see; keeps deleted ones and alerts you when a message is deleted');
});
/* study & life pack: flashcards, mood, goals, reading log, homework */
window.__mx && window.__mx.module('study', function (MX) {
  var h = MX.h, T = MX.T;
  function today() { return new Date().toISOString().slice(0, 10); }
  function esc(s) { return String(s == null ? '' : s); }
  var S = MX.study = {};

  /* ---------- flashcards ---------- */
  var fc = S.fc = {
    decks: function () { return MX.get('fc.decks', {}); },
    save: function (d) { MX.set('fc.decks', d); },
    add: function (deck, front, back) {
      var d = fc.decks(); (d[deck] = d[deck] || []).push({ f: esc(front), b: esc(back) }); fc.save(d);
      return d[deck].length;
    },
    del: function (deck, i) { var d = fc.decks(); if (d[deck]) { d[deck].splice(i, 1); if (!d[deck].length) delete d[deck]; fc.save(d); } },
    review: function (deck) {
      var d = fc.decks(); var cards = (d[deck] || []).slice();
      for (var i = cards.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = cards[i]; cards[i] = cards[j]; cards[j] = t; }
      return cards;
    }
  };
  function fcUi() {
    var d = fc.decks(), names = Object.keys(d);
    var body = h('div', { class: 'mx-col' });
    function home() {
      body.innerHTML = ''; d = fc.decks(); names = Object.keys(d);
      var nameIn = h('input', { class: 'mx-in', placeholder: T('اسم مجموعة جديدة (مثال: كلمات إنجليزي)', 'New deck name (e.g. English words)') });
      body.appendChild(h('div', { class: 'mx-row' }, nameIn, h('button', { type: 'button', class: 'mx-b', onclick: function () { if (nameIn.value.trim()) { fc.add(nameIn.value.trim(), T('كارت أول: عدّله', 'First card: edit me'), '—'); home(); } } }, T('أنشئ', 'Create'))));
      if (!names.length) body.appendChild(h('div', { class: 'mx-lbl' }, T('مفيش مجموعات لسه', 'No decks yet')));
      names.forEach(function (n) {
        body.appendChild(h('div', { class: 'mx-row', style: 'justify-content:space-between' },
          h('span', null, n + ' (' + d[n].length + ')'),
          h('span', { style: 'display:flex;gap:6px' },
            h('button', { type: 'button', class: 'mx-b sm', onclick: function () { manage(n); } }, T('الكروت', 'Cards')),
            h('button', { type: 'button', class: 'mx-b sm', onclick: function () { review(n); } }, T('راجع ▶', 'Review ▶')))));
      });
    }
    function manage(n) {
      body.innerHTML = ''; d = fc.decks();
      body.appendChild(h('div', { class: 'mx-lbl' }, n));
      var f = h('input', { class: 'mx-in', placeholder: T('السؤال / الكلمة', 'Front / word') }), b = h('input', { class: 'mx-in', placeholder: T('الإجابة / المعنى', 'Back / meaning') });
      body.appendChild(h('div', { class: 'mx-col', style: 'gap:6px' }, f, b, h('button', { type: 'button', class: 'mx-b', onclick: function () { if (f.value.trim()) { fc.add(n, f.value.trim(), b.value.trim() || '—'); manage(n); } } }, T('ضيف كارت', 'Add card'))));
      (d[n] || []).forEach(function (c, i) {
        body.appendChild(h('div', { class: 'mx-row', style: 'justify-content:space-between' },
          h('span', { style: 'flex:1' }, c.f + ' → ' + c.b),
          h('button', { type: 'button', class: 'mx-b sm', onclick: function () { fc.del(n, i); manage(n); } }, '🗑')));
      });
      body.appendChild(h('button', { type: 'button', class: 'mx-b sm', onclick: home }, T('رجوع', 'Back')));
    }
    function review(n) {
      var cards = fc.review(n), i = 0, flip = false, ok = 0;
      var card = h('button', { type: 'button', class: 'mx-b', style: 'min-height:110px;font-size:19px;white-space:pre-wrap' });
      var st = h('div', { class: 'mx-lbl', style: 'text-align:center' });
      function show() {
        if (i >= cards.length) { card.textContent = T('خلصت المراجعة! عرفت ', 'Review done! Knew ') + ok + '/' + cards.length + ' 🎉'; st.textContent = ''; return; }
        card.textContent = flip ? cards[i].b : cards[i].f;
        st.textContent = (i + 1) + '/' + cards.length + (flip ? '' : ' · ' + T('اضغط الكارت للإجابة', 'Tap card for answer'));
      }
      card.addEventListener('click', function () { if (i < cards.length) { if (!flip) flip = true; else { flip = false; i++; } show(); } });
      var knew = h('button', { type: 'button', class: 'mx-b sm', onclick: function () { ok++; flip = false; i++; show(); } }, T('✓ عرفتها', '✓ Knew it'));
      body.innerHTML = '';
      body.append(h('div', { class: 'mx-lbl' }, n), card, h('div', { class: 'mx-row', style: 'justify-content:center' }, knew), st,
        h('button', { type: 'button', class: 'mx-b sm', onclick: home }, T('رجوع', 'Back')));
      show();
    }
    home();
    MX.modal(T('فلاش كاردز للمذاكرة', 'Study flashcards'), body);
  }
  MX.addTool({ id: 'flashcards', group: 'prod', icon: '🎴', ar: 'فلاش كاردز للمذاكرة', en: 'Study flashcards', run: fcUi });
  MX.feature('flashcards', 'فلاش كاردز: مجموعات كروت سؤال وجواب بمراجعة عشوائية وعدّاد عرفتها', 'Flashcards: question/answer decks with shuffled review and a knew-it counter');

  /* ---------- mood tracker ---------- */
  var mood = S.mood = {
    log: function () { return MX.get('mood.log', {}); },
    set: function (m) { var l = mood.log(); l[today()] = m; MX.set('mood.log', l); return Object.keys(l).length; },
    week: function () {
      var l = mood.log(), out = [];
      for (var i = 6; i >= 0; i--) { var d = new Date(Date.now() - i * 864e5).toISOString().slice(0, 10); out.push([d, l[d] || null]); }
      return out;
    }
  };
  var moods = [['😄', T('مبسوط', 'Happy')], ['🙂', T('كويس', 'Good')], ['😐', T('عادي', 'Meh')], ['😔', T('زعلان', 'Sad')], ['😤', T('متوتر', 'Stressed')]];
  function moodUi() {
    var body = h('div', { class: 'mx-col' });
    var todayM = mood.log()[today()];
    body.appendChild(h('div', { class: 'mx-lbl', style: 'text-align:center' }, T('حاسس بإيه النهارده؟', 'How do you feel today?') + (todayM ? ' · ' + todayM : '')));
    body.appendChild(h('div', { class: 'mx-row', style: 'justify-content:center;gap:6px' }, moods.map(function (m) {
      return h('button', { type: 'button', class: 'mx-b', style: 'font-size:24px;height:52px;flex:1;padding:0', onclick: function () { mood.set(m[0]); MX.toast(m[0] + ' ' + m[1]); moodUi_rerender(); } }, m[0]);
    })));
    var wk = h('div', { class: 'mx-row', style: 'justify-content:center;gap:8px;font-size:20px' });
    body.appendChild(wk);
    var names = [T('ح', 'Su'), T('ن', 'Mo'), T('ث', 'Tu'), T('ر', 'We'), T('خ', 'Th'), T('ج', 'Fr'), T('س', 'Sa')];
    function moodUi_rerender() {
      wk.innerHTML = '';
      mood.week().forEach(function (x) {
        var dt = new Date(x[0] + 'T00:00:00');
        wk.appendChild(h('div', { class: 'mx-col', style: 'align-items:center;gap:2px' },
          h('span', { style: 'font-size:11px;opacity:.6' }, names[dt.getDay()]),
          h('span', null, x[1] || '·')));
      });
    }
    moodUi_rerender();
    MX.modal(T('مزاجي اليومي', 'Daily mood'), body);
  }
  MX.addTool({ id: 'mood', group: 'prod', icon: '😊', ar: 'مزاجي اليومي', en: 'Daily mood tracker', run: moodUi });
  MX.feature('mood', 'سجل مزاجك اليومي بإيموجي وشوف أسبوعك في سطر واحد', 'Log your daily mood with an emoji and see your week at a glance');

  /* ---------- goals ---------- */
  var goals = S.goals = {
    list: function () { return MX.get('goals.list', []); },
    save: function (l) { MX.set('goals.list', l); },
    add: function (title, target) { var l = goals.list(); l.push({ t: esc(title), target: target || 1, done: 0 }); goals.save(l); return l.length; },
    step: function (i) { var l = goals.list(); if (l[i] && l[i].done < l[i].target) l[i].done++; goals.save(l); return l[i] && l[i].done; },
    del: function (i) { var l = goals.list(); l.splice(i, 1); goals.save(l); }
  };
  function goalsUi() {
    var body = h('div', { class: 'mx-col' });
    function render() {
      body.innerHTML = '';
      var t = h('input', { class: 'mx-in', placeholder: T('هدف جديد (مثال: أذاكر رياضة)', 'New goal (e.g. study math)'), style: 'flex:2' });
      var tg = h('input', { class: 'mx-in', type: 'number', min: '1', value: '7', style: 'flex:1', title: T('الهدف كام مرة', 'How many times') });
      body.appendChild(h('div', { class: 'mx-row' }, t, tg, h('button', { type: 'button', class: 'mx-b', onclick: function () { if (t.value.trim()) { goals.add(t.value.trim(), parseInt(tg.value, 10) || 1); render(); } } }, T('ضيف', 'Add'))));
      var l = goals.list();
      if (!l.length) body.appendChild(h('div', { class: 'mx-lbl' }, T('مفيش أهداف لسه', 'No goals yet')));
      l.forEach(function (g, i) {
        var pct = Math.round(100 * g.done / g.target);
        body.appendChild(h('div', { class: 'mx-col', style: 'gap:3px' },
          h('div', { class: 'mx-row', style: 'justify-content:space-between' },
            h('span', null, (g.done >= g.target ? '✅ ' : '') + g.t),
            h('span', { style: 'display:flex;gap:6px;align-items:center' },
              h('span', { class: 'mx-lbl' }, g.done + '/' + g.target),
              h('button', { type: 'button', class: 'mx-b sm', onclick: function () { goals.step(i); render(); } }, '+1'),
              h('button', { type: 'button', class: 'mx-b sm', onclick: function () { goals.del(i); render(); } }, '🗑'))),
          h('div', { style: 'height:6px;background:var(--border,#444);border-radius:3px;overflow:hidden' },
            h('div', { style: 'height:100%;width:' + pct + '%;background:#27ae60;transition:width .3s' }))));
      });
    }
    render();
    MX.modal(T('أهدافي', 'My goals'), body);
  }
  MX.addTool({ id: 'goals', group: 'prod', icon: '🎯', ar: 'أهدافي بشرائط تقدم', en: 'Goals with progress bars', run: goalsUi });
  MX.feature('goals', 'أهداف شخصية بعدّاد مرات وشريط تقدم أخضر', 'Personal goals with a tally and green progress bar');

  /* ---------- reading log ---------- */
  var reads = S.reads = {
    list: function () { return MX.get('reads.list', []); },
    save: function (l) { MX.set('reads.list', l); },
    add: function (title, pages) { var l = reads.list(); l.push({ t: esc(title), pages: pages || 0, read: 0 }); reads.save(l); return l.length; },
    addPages: function (i, n) { var l = reads.list(); if (l[i]) { l[i].read = Math.min(l[i].pages || 1e9, (l[i].read || 0) + n); } reads.save(l); return l[i] && l[i].read; },
    del: function (i) { var l = reads.list(); l.splice(i, 1); reads.save(l); }
  };
  function readsUi() {
    var body = h('div', { class: 'mx-col' });
    function render() {
      body.innerHTML = '';
      var t = h('input', { class: 'mx-in', placeholder: T('اسم الكتاب', 'Book title'), style: 'flex:2' });
      var p = h('input', { class: 'mx-in', type: 'number', min: '1', placeholder: T('الصفحات', 'Pages'), style: 'flex:1' });
      body.appendChild(h('div', { class: 'mx-row' }, t, p, h('button', { type: 'button', class: 'mx-b', onclick: function () { if (t.value.trim()) { reads.add(t.value.trim(), parseInt(p.value, 10) || 0); render(); } } }, T('ضيف', 'Add'))));
      var l = reads.list();
      if (!l.length) body.appendChild(h('div', { class: 'mx-lbl' }, T('مفيش كتب لسه', 'No books yet')));
      l.forEach(function (b, i) {
        var pct = b.pages ? Math.round(100 * (b.read || 0) / b.pages) : 0;
        body.appendChild(h('div', { class: 'mx-row', style: 'justify-content:space-between' },
          h('span', { style: 'flex:1' }, (pct >= 100 && b.pages ? '🏅 ' : '📖 ') + b.t + (b.pages ? ' · ' + (b.read || 0) + '/' + b.pages + ' (' + pct + '%)' : '')),
          h('span', { style: 'display:flex;gap:6px' },
            h('button', { type: 'button', class: 'mx-b sm', onclick: function () { reads.addPages(i, 10); render(); } }, '+10'),
            h('button', { type: 'button', class: 'mx-b sm', onclick: function () { reads.del(i); render(); } }, '🗑'))));
      });
    }
    render();
    MX.modal(T('سجل قراءتي', 'My reading log'), body);
  }
  MX.addTool({ id: 'reading', group: 'prod', icon: '📚', ar: 'سجل قراءتي (كتب وصفحات)', en: 'Reading log (books & pages)', run: readsUi });
  MX.feature('reading', 'سجل الكتب اللي بتقراها مع نسبة الإنجاز وميدالية عند الانتهاء', 'Reading log with completion percentage and a medal when finished');

  /* ---------- homework ---------- */
  var hw = S.hw = {
    list: function () { return MX.get('hw.list', []); },
    save: function (l) { MX.set('hw.list', l); },
    add: function (subj, task, due) { var l = hw.list(); l.push({ s: esc(subj), t: esc(task), due: due || '', done: 0 }); hw.save(l); return l.length; },
    toggle: function (i) { var l = hw.list(); if (l[i]) l[i].done = l[i].done ? 0 : 1; hw.save(l); },
    del: function (i) { var l = hw.list(); l.splice(i, 1); hw.save(l); },
    left: function (due) { if (!due) return null; return Math.ceil((new Date(due + 'T00:00:00') - new Date(today() + 'T00:00:00')) / 864e5); }
  };
  function hwUi() {
    var body = h('div', { class: 'mx-col' });
    function render() {
      body.innerHTML = '';
      var s = h('input', { class: 'mx-in', placeholder: T('المادة', 'Subject'), style: 'flex:1' });
      var t = h('input', { class: 'mx-in', placeholder: T('الواجب', 'Task'), style: 'flex:2' });
      var d = h('input', { class: 'mx-in', type: 'date', style: 'flex:1' });
      body.appendChild(h('div', { class: 'mx-row', style: 'flex-wrap:wrap' }, s, t, d, h('button', { type: 'button', class: 'mx-b', onclick: function () { if (t.value.trim()) { hw.add(s.value.trim() || '-', t.value.trim(), d.value); render(); } } }, T('ضيف', 'Add'))));
      var l = hw.list().slice().sort(function (a, b) { return (a.done - b.done) || ((a.due || '9999') < (b.due || '9999') ? -1 : 1); });
      if (!l.length) body.appendChild(h('div', { class: 'mx-lbl' }, T('مفيش واجبات 🎉', 'No homework 🎉')));
      var orig = hw.list();
      l.forEach(function (w) {
        var i = orig.indexOf(w);
        var left = hw.left(w.due);
        var tag = w.done ? '✅' : left === null ? '⬜' : left < 0 ? '🔴 ' + T('فات', 'late') : left === 0 ? '🟠 ' + T('النهارده', 'today') : left === 1 ? '🟡 ' + T('بكرة', 'tmrw') : '🟢 ' + left + 'd';
        body.appendChild(h('div', { class: 'mx-row', style: 'justify-content:space-between' },
          h('span', { style: 'flex:1;' + (w.done ? 'text-decoration:line-through;opacity:.6' : '') }, tag + ' ' + w.s + ': ' + w.t),
          h('span', { style: 'display:flex;gap:6px' },
            h('button', { type: 'button', class: 'mx-b sm', onclick: function () { hw.toggle(i); render(); } }, w.done ? '↩' : '✓'),
            h('button', { type: 'button', class: 'mx-b sm', onclick: function () { hw.del(i); render(); } }, '🗑'))));
      });
    }
    render();
    MX.modal(T('واجباتي', 'My homework'), body);
  }
  MX.addTool({ id: 'homework', group: 'prod', icon: '📓', ar: 'واجباتي بمواعيد التسليم', en: 'Homework with due dates', run: hwUi });
  MX.feature('homework', 'واجبات المدرسة مرتبة بموعد التسليم مع إشارات (فات/النهارده/بكرة)', 'School homework sorted by due date with late/today/tomorrow flags');
});
/* 2048, snake, workout log, calories */
window.__mx && window.__mx.module('more2', function (MX) {
  var h = MX.h, T = MX.T;
  var G = MX.games = MX.games || {};

  /* ---------- 2048 ---------- */
  function slide(row) {
    var a = row.filter(function (x) { return x; }), score = 0;
    for (var i = 0; i < a.length - 1; i++) if (a[i] === a[i + 1]) { a[i] *= 2; score += a[i]; a.splice(i + 1, 1); }
    while (a.length < 4) a.push(0);
    return { row: a, score: score };
  }
  var g48 = G.g2048 = {
    s: null,
    newGame: function () {
      g48.s = { b: [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0], score: 0, over: false, won: false };
      g48.spawn(); g48.spawn();
      return g48.s;
    },
    spawn: function () {
      var s = g48.s, empty = [];
      s.b.forEach(function (v, i) { if (!v) empty.push(i); });
      if (!empty.length) return false;
      s.b[empty[Math.floor(Math.random() * empty.length)]] = Math.random() < 0.9 ? 2 : 4;
      return true;
    },
    move: function (dir) { // 0 left 1 right 2 up 3 down
      var s = g48.s; if (!s || s.over) return false;
      var old = s.b.join(','), gained = 0;
      function get(r, c) { return s.b[r * 4 + c]; }
      function set(r, c, v) { s.b[r * 4 + c] = v; }
      for (var line = 0; line < 4; line++) {
        var cells = [];
        for (var k = 0; k < 4; k++) cells.push(dir === 0 ? get(line, k) : dir === 1 ? get(line, 3 - k) : dir === 2 ? get(k, line) : get(3 - k, line));
        var res = slide(cells); gained += res.score;
        for (var m = 0; m < 4; m++) { if (dir === 0) set(line, m, res.row[m]); else if (dir === 1) set(line, 3 - m, res.row[m]); else if (dir === 2) set(m, line, res.row[m]); else set(3 - m, line, res.row[m]); }
      }
      if (s.b.join(',') === old) return false;
      s.score += gained; g48.spawn();
      if (s.b.indexOf(2048) > -1) s.won = true;
      var moves = false;
      s.b.forEach(function (v, i) { if (!v) moves = true; var r = Math.floor(i / 4), c = i % 4; if (c < 3 && s.b[i + 1] === v) moves = true; if (r < 3 && s.b[i + 4] === v) moves = true; });
      if (!moves) s.over = true;
      return true;
    },
    slide: slide
  };
  function g48Ui() {
    g48.newGame();
    var best = MX.get('games.2048.best', 0);
    var st = h('div', { class: 'mx-lbl', style: 'text-align:center' });
    var cells = [];
    function draw() {
      var s = g48.s;
      cells.forEach(function (c, i) {
        var v = s.b[i];
        c.textContent = v || '';
        var shade = v ? Math.min(9, Math.log2(v)) : 0;
        c.style.background = v ? 'hsl(' + (28 + shade * 9) + ',70%,' + (62 - shade * 3) + '%)' : 'var(--border,#444)';
        c.style.color = shade > 2 ? '#fff' : 'inherit';
      });
      if (s.score > best) { best = s.score; MX.set('games.2048.best', best); }
      st.textContent = T('النقاط: ', 'Score: ') + s.score + ' · ' + T('أحسن: ', 'Best: ') + best + (s.won ? ' · 🏆' : '') + (s.over ? ' · ' + T('خلصت اللعبة', 'Game over') : '');
    }
    function mv(d) { if (g48.move(d)) draw(); }
    var grid = h('div', { style: 'display:grid;grid-template-columns:repeat(4,60px);gap:6px;justify-content:center;margin:6px 0' });
    for (var i = 0; i < 16; i++) { var c = h('div', { style: 'height:60px;display:flex;align-items:center;justify-content:center;font-weight:800;font-size:20px;border-radius:8px;background:var(--border,#444)' }); cells.push(c); grid.appendChild(c); }
    var pad = h('div', { class: 'mx-col', style: 'align-items:center;gap:4px' },
      h('button', { type: 'button', class: 'mx-b', style: 'width:64px', onclick: function () { mv(2); } }, '⬆'),
      h('div', { class: 'mx-row', style: 'gap:4px' },
        h('button', { type: 'button', class: 'mx-b', style: 'width:64px', onclick: function () { mv(0); } }, '➡'),
        h('button', { type: 'button', class: 'mx-b', style: 'width:64px', onclick: function () { mv(3); } }, '⬇'),
        h('button', { type: 'button', class: 'mx-b', style: 'width:64px', onclick: function () { mv(1); } }, '⬅')));
    MX.modal('2048', h('div', { class: 'mx-col' }, grid, st, pad,
      h('button', { type: 'button', class: 'mx-b sm', onclick: function () { g48.newGame(); draw(); } }, T('لعبة جديدة', 'New game'))));
    draw();
  }
  MX.addTool({ id: 'g2048', group: 'tools', icon: '🔢', ar: 'لعبة 2048', en: '2048 game', run: g48Ui });
  MX.feature('g2048', 'لعبة 2048 بأسهم على الشاشة للموبايل، مع أحسن نتيجة', '2048 with on-screen arrows for mobile, plus a best score');

  /* ---------- snake ---------- */
  var snk = G.snake = {
    s: null,
    newGame: function (n) {
      n = n || 12;
      snk.s = { n: n, body: [[5, 5], [5, 4], [5, 3]], d: [0, 1], food: null, dead: false, eaten: 0 };
      snk.spawn();
      return snk.s;
    },
    spawn: function () {
      var s = snk.s, free = [];
      for (var r = 0; r < s.n; r++) for (var c = 0; c < s.n; c++) if (!s.body.some(function (p) { return p[0] === r && p[1] === c; })) free.push([r, c]);
      if (!free.length) { s.food = null; return; }
      s.food = free[Math.floor(Math.random() * free.length)];
    },
    dir: function (d) {
      var s = snk.s; if (!s) return;
      if (s.d[0] === -d[0] && s.d[1] === -d[1]) return; // no reverse
      s.next = d;
    },
    step: function () {
      var s = snk.s; if (!s || s.dead) return false;
      if (s.next) { s.d = s.next; s.next = null; }
      var head = [s.body[0][0] + s.d[0], s.body[0][1] + s.d[1]];
      if (head[0] < 0 || head[1] < 0 || head[0] >= s.n || head[1] >= s.n || s.body.some(function (p) { return p[0] === head[0] && p[1] === head[1]; })) { s.dead = true; return false; }
      s.body.unshift(head);
      if (s.food && head[0] === s.food[0] && head[1] === s.food[1]) { s.eaten++; snk.spawn(); }
      else s.body.pop();
      return true;
    }
  };
  function snakeUi() {
    snk.newGame(12);
    var best = MX.get('games.snake.best', 0);
    var st = h('div', { class: 'mx-lbl', style: 'text-align:center' });
    var board = h('div', { style: 'display:grid;grid-template-columns:repeat(12,20px);gap:1px;justify-content:center;margin:6px 0' });
    var px = [];
    for (var i = 0; i < 144; i++) { var d = h('div', { style: 'width:20px;height:20px;border-radius:3px;background:var(--border,#3a3a3a)' }); px.push(d); board.appendChild(d); }
    var alive = true;
    function draw() {
      var s = snk.s;
      px.forEach(function (p) { p.style.background = 'var(--border,#3a3a3a)'; });
      if (s.food) px[s.food[0] * 12 + s.food[1]].style.background = '#e74c3c';
      s.body.forEach(function (p, i) { px[p[0] * 12 + p[1]].style.background = i ? '#27ae60' : '#2ecc71'; });
      if (s.eaten > best) { best = s.eaten; MX.set('games.snake.best', best); }
      st.textContent = '🍎 ' + s.eaten + ' · ' + T('أحسن: ', 'Best: ') + best + (s.dead ? ' · ' + T('خسرت! اضغط جديد', 'Dead! Tap new') : '');
    }
    var iv = setInterval(function () { if (!document.body.contains(board)) { clearInterval(iv); return; } if (snk.step()) draw(); else draw(); }, 220);
    function key(e) { var k = e.key; if (k === 'ArrowUp') snk.dir([-1, 0]); else if (k === 'ArrowDown') snk.dir([1, 0]); else if (k === 'ArrowLeft') snk.dir([0, -1]); else if (k === 'ArrowRight') snk.dir([0, 1]); }
    document.addEventListener('keydown', key);
    var pad = h('div', { class: 'mx-col', style: 'align-items:center;gap:4px' },
      h('button', { type: 'button', class: 'mx-b', style: 'width:56px', onclick: function () { snk.dir([-1, 0]); } }, '⬆'),
      h('div', { class: 'mx-row', style: 'gap:4px' },
        h('button', { type: 'button', class: 'mx-b', style: 'width:56px', onclick: function () { snk.dir([0, 1]); } }, '➡'),
        h('button', { type: 'button', class: 'mx-b', style: 'width:56px', onclick: function () { snk.dir([1, 0]); } }, '⬇'),
        h('button', { type: 'button', class: 'mx-b', style: 'width:56px', onclick: function () { snk.dir([0, -1]); } }, '⬅')));
    MX.modal(T('لعبة الثعبان', 'Snake'), h('div', { class: 'mx-col' }, board, st, pad,
      h('button', { type: 'button', class: 'mx-b sm', onclick: function () { snk.newGame(12); draw(); } }, T('جديد', 'New'))));
    draw();
  }
  MX.addTool({ id: 'snakeg', group: 'tools', icon: '🐍', ar: 'لعبة الثعبان', en: 'Snake game', run: snakeUi });
  MX.feature('snakeg', 'لعبة الثعبان بأزرار على الشاشة وأسهم الكيبورد، مع أحسن نتيجة', 'Snake with on-screen buttons and arrow keys, plus a best score');

  /* ---------- workout log ---------- */
  var gym = MX.gym = {
    list: function () { return MX.get('gym.log', []); },
    save: function (l) { MX.set('gym.log', l); },
    add: function (name, sets, reps, kg) { var l = gym.list(); l.push({ d: new Date().toISOString().slice(0, 10), n: String(name || ''), s: sets || 0, r: reps || 0, k: kg || 0 }); gym.save(l); return l.length; },
    del: function (i) { var l = gym.list(); l.splice(i, 1); gym.save(l); },
    pr: function (name) {
      var best = 0;
      gym.list().forEach(function (e) { if (e.n === name && e.k > best) best = e.k; });
      return best;
    }
  };
  function gymUi() {
    var body = h('div', { class: 'mx-col' });
    function render() {
      body.innerHTML = '';
      var n = h('input', { class: 'mx-in', placeholder: T('التمرين (مثال: عقلة)', 'Exercise (e.g. pull-ups)'), style: 'flex:2' });
      var s = h('input', { class: 'mx-in', type: 'number', min: '0', placeholder: T('مجموعات', 'Sets'), style: 'flex:1' });
      var r = h('input', { class: 'mx-in', type: 'number', min: '0', placeholder: T('عدات', 'Reps'), style: 'flex:1' });
      var k = h('input', { class: 'mx-in', type: 'number', min: '0', placeholder: 'kg', style: 'flex:1' });
      body.appendChild(h('div', { class: 'mx-row', style: 'flex-wrap:wrap' }, n, s, r, k,
        h('button', { type: 'button', class: 'mx-b', onclick: function () { if (n.value.trim()) { gym.add(n.value.trim(), +s.value || 0, +r.value || 0, +k.value || 0); render(); } } }, T('سجّل', 'Log'))));
      var l = gym.list();
      if (!l.length) body.appendChild(h('div', { class: 'mx-lbl' }, T('مفيش تمارين مسجلة', 'No workouts logged')));
      l.slice().reverse().slice(0, 30).forEach(function (e) {
        var i = l.indexOf(e);
        var pr = e.k && e.k >= gym.pr(e.n) && e.k > 0 ? ' 🏆' : '';
        body.appendChild(h('div', { class: 'mx-row', style: 'justify-content:space-between' },
          h('span', { style: 'flex:1' }, e.d + ' · ' + e.n + ': ' + e.s + '×' + e.r + (e.k ? ' ×' + e.k + 'kg' : '') + pr),
          h('button', { type: 'button', class: 'mx-b sm', onclick: function () { gym.del(i); render(); } }, '🗑')));
      });
    }
    render();
    MX.modal(T('سجل الجيم', 'Workout log'), body);
  }
  MX.addTool({ id: 'gym', group: 'prod', icon: '🏋', ar: 'سجل الجيم (تمارين وأوزان)', en: 'Workout log (exercises & weights)', run: gymUi });
  MX.feature('gym', 'سجل تمارينك (مجموعات وعدات وأوزان) مع 🏆 على أعلى وزن لكل تمرين', 'Log workouts (sets, reps, weight) with a trophy on each exercise PR');

  /* ---------- calories ---------- */
  var cal = MX.cal = {
    log: function () { return MX.get('cal.log', {}); },
    save: function (l) { MX.set('cal.log', l); },
    add: function (item, kcal) {
      var d = new Date().toISOString().slice(0, 10);
      var l = cal.log(); (l[d] = l[d] || []).push({ n: String(item || ''), k: kcal || 0 }); cal.save(l);
      return l[d].reduce(function (a, x) { return a + x.k; }, 0);
    },
    today: function () { var l = cal.log()[new Date().toISOString().slice(0, 10)] || []; return { items: l, total: l.reduce(function (a, x) { return a + x.k; }, 0) }; },
    del: function (i) { var d = new Date().toISOString().slice(0, 10); var l = cal.log(); if (l[d]) l[d].splice(i, 1); cal.save(l); }
  };
  function calUi() {
    var body = h('div', { class: 'mx-col' });
    var goal = MX.get('cal.goal', 2000);
    function render() {
      body.innerHTML = '';
      var t = cal.today();
      var goalIn = h('input', { class: 'mx-in', type: 'number', value: String(goal), style: 'width:90px' });
      goalIn.addEventListener('change', function () { goal = +goalIn.value || 2000; MX.set('cal.goal', goal); render(); });
      body.appendChild(h('div', { class: 'mx-row', style: 'justify-content:center;align-items:center;gap:6px' },
        h('b', { style: 'font-size:20px' }, String(t.total)), h('span', { class: 'mx-lbl' }, '/'), goalIn, h('span', { class: 'mx-lbl' }, 'kcal')));
      var pct = Math.min(100, Math.round(100 * t.total / goal));
      body.appendChild(h('div', { style: 'height:8px;background:var(--border,#444);border-radius:4px;overflow:hidden' },
        h('div', { style: 'height:100%;width:' + pct + '%;background:' + (t.total > goal ? '#e74c3c' : '#27ae60') })));
      var n = h('input', { class: 'mx-in', placeholder: T('الأكلة', 'Food'), style: 'flex:2' });
      var k = h('input', { class: 'mx-in', type: 'number', min: '0', placeholder: 'kcal', style: 'flex:1' });
      body.appendChild(h('div', { class: 'mx-row' }, n, k,
        h('button', { type: 'button', class: 'mx-b', onclick: function () { if (n.value.trim() && +k.value > 0) { cal.add(n.value.trim(), +k.value); render(); } } }, T('ضيف', 'Add'))));
      t.items.forEach(function (x, i) {
        body.appendChild(h('div', { class: 'mx-row', style: 'justify-content:space-between' },
          h('span', { style: 'flex:1' }, x.n + ' · ' + x.k),
          h('button', { type: 'button', class: 'mx-b sm', onclick: function () { cal.del(i); render(); } }, '🗑')));
      });
    }
    render();
    MX.modal(T('سعرات النهارده', "Today's calories"), body);
  }
  MX.addTool({ id: 'calories', group: 'prod', icon: '🍎', ar: 'عدّاد سعرات اليوم', en: 'Daily calorie counter', run: calUi });
  MX.feature('calories', 'عدّاد سعرات يومي بهدف قابل للتعديل وشريط يحمر لو عديته', 'Daily calorie counter with an adjustable goal and a bar that turns red past it');
});
/* savings, wishlist, debts, grades, weekly timetable */
window.__mx && window.__mx.module('life2', function (MX) {
  var h = MX.h, T = MX.T;
  var L = MX.life2 = {};

  /* ---------- savings jar ---------- */
  var sav = L.sav = {
    get: function () { return MX.get('sav.jar', { goal: 1000, name: '', ops: [] }); },
    save: function (j) { MX.set('sav.jar', j); },
    add: function (amount, note) { var j = sav.get(); j.ops.push({ a: amount, n: String(note || ''), d: new Date().toISOString().slice(0, 10) }); sav.save(j); return sav.total(); },
    total: function () { return sav.get().ops.reduce(function (a, x) { return a + x.a; }, 0); },
    setGoal: function (g, name) { var j = sav.get(); j.goal = g; if (name != null) j.name = name; sav.save(j); }
  };
  function savUi() {
    var body = h('div', { class: 'mx-col' });
    function render() {
      body.innerHTML = '';
      var j = sav.get(), tot = sav.total(), pct = Math.min(100, Math.round(100 * tot / (j.goal || 1)));
      var gIn = h('input', { class: 'mx-in', type: 'number', value: String(j.goal), style: 'width:100px' });
      var nIn = h('input', { class: 'mx-in', value: j.name || '', placeholder: T('بتوفر لإيه؟', 'Saving for?'), style: 'flex:1' });
      function gl() { sav.setGoal(+gIn.value || 1000, nIn.value.trim()); render(); }
      gIn.addEventListener('change', gl); nIn.addEventListener('change', gl);
      body.appendChild(h('div', { class: 'mx-row' }, nIn, gIn));
      body.appendChild(h('div', { class: 'mx-lbl', style: 'text-align:center;font-size:22px;font-weight:800' }, tot + ' / ' + j.goal + (tot >= j.goal ? ' 🎉' : '')));
      body.appendChild(h('div', { style: 'height:10px;background:var(--border,#444);border-radius:5px;overflow:hidden' },
        h('div', { style: 'height:100%;width:' + pct + '%;background:#f1c40f' })));
      var a = h('input', { class: 'mx-in', type: 'number', placeholder: T('المبلغ', 'Amount'), style: 'flex:1' });
      var nt = h('input', { class: 'mx-in', placeholder: T('ملاحظة', 'Note'), style: 'flex:2' });
      body.appendChild(h('div', { class: 'mx-row' }, a, nt,
        h('button', { type: 'button', class: 'mx-b', onclick: function () { if (+a.value) { sav.add(+a.value, nt.value.trim()); render(); } } }, '➕'),
        h('button', { type: 'button', class: 'mx-b', onclick: function () { if (+a.value) { sav.add(-Math.abs(+a.value), nt.value.trim() || T('سحب', 'withdraw')); render(); } } }, '➖')));
      j.ops.slice().reverse().slice(0, 20).forEach(function (o) {
        body.appendChild(h('div', { class: 'mx-row', style: 'justify-content:space-between' },
          h('span', { style: 'flex:1' }, o.d + ' ' + o.n),
          h('b', { style: 'color:' + (o.a < 0 ? '#e74c3c' : '#27ae60') }, (o.a > 0 ? '+' : '') + o.a)));
      });
    }
    render();
    MX.modal(T('حصالتي 🐷', 'My savings jar 🐷'), body);
  }
  MX.addTool({ id: 'savings', group: 'prod', icon: '🐷', ar: 'حصالتي: ادخار بهدف', en: 'Savings jar with a goal', run: savUi });
  MX.feature('savings', 'حصالة بإيداع وسحب وهدف وشريط تقدم أصفر', 'Savings jar with deposits, withdrawals, a goal and a yellow progress bar');

  /* ---------- wishlist ---------- */
  var wish = L.wish = {
    list: function () { return MX.get('wish.list', []); },
    save: function (l) { MX.set('wish.list', l); },
    add: function (name, price, url) { var l = wish.list(); l.push({ n: String(name || ''), p: price || 0, u: String(url || ''), got: 0 }); wish.save(l); return l.length; },
    toggle: function (i) { var l = wish.list(); if (l[i]) l[i].got = l[i].got ? 0 : 1; wish.save(l); },
    del: function (i) { var l = wish.list(); l.splice(i, 1); wish.save(l); },
    total: function () { return wish.list().filter(function (w) { return !w.got; }).reduce(function (a, x) { return a + x.p; }, 0); }
  };
  function wishUi() {
    var body = h('div', { class: 'mx-col' });
    function render() {
      body.innerHTML = '';
      body.appendChild(h('div', { class: 'mx-lbl', style: 'text-align:center' }, T('إجمالي اللي ناقص: ', 'Remaining total: ') + wish.total()));
      var n = h('input', { class: 'mx-in', placeholder: T('الحاجة اللي عايزها', 'What you want'), style: 'flex:2' });
      var p = h('input', { class: 'mx-in', type: 'number', min: '0', placeholder: T('السعر', 'Price'), style: 'flex:1' });
      var u = h('input', { class: 'mx-in', placeholder: T('لينك (اختياري)', 'Link (optional)'), style: 'flex:2' });
      body.appendChild(h('div', { class: 'mx-row', style: 'flex-wrap:wrap' }, n, p, u,
        h('button', { type: 'button', class: 'mx-b', onclick: function () { if (n.value.trim()) { wish.add(n.value.trim(), +p.value || 0, u.value.trim()); render(); } } }, T('ضيف', 'Add'))));
      wish.list().forEach(function (w, i) {
        body.appendChild(h('div', { class: 'mx-row', style: 'justify-content:space-between' },
          h('span', { style: 'flex:1;' + (w.got ? 'text-decoration:line-through;opacity:.6' : '') }, (w.got ? '✅ ' : '🎁 ') + w.n + (w.p ? ' · ' + w.p : '')),
          h('span', { style: 'display:flex;gap:6px' },
            h('button', { type: 'button', class: 'mx-b sm', onclick: function () { wish.toggle(i); render(); } }, w.got ? '↩' : '✓'),
            h('button', { type: 'button', class: 'mx-b sm', onclick: function () { wish.del(i); render(); } }, '🗑'))));
      });
    }
    render();
    MX.modal(T('قايمة أمنياتي', 'My wishlist'), body);
  }
  MX.addTool({ id: 'wishlist', group: 'prod', icon: '🎁', ar: 'قايمة أمنياتي بالأسعار', en: 'Wishlist with prices', run: wishUi });
  MX.feature('wishlist', 'قايمة أمنيات بأسعار وإجمالي الباقي وتعليم اللي اتجاب', 'Wishlist with prices, a remaining total, and bought checkmarks');

  /* ---------- debts ---------- */
  var debt = L.debt = {
    list: function () { return MX.get('debt.list', []); },
    save: function (l) { MX.set('debt.list', l); },
    add: function (person, amount, mine) { var l = debt.list(); l.push({ p: String(person || ''), a: amount || 0, mine: mine ? 1 : 0, done: 0, d: new Date().toISOString().slice(0, 10) }); debt.save(l); return l.length; },
    settle: function (i) { var l = debt.list(); if (l[i]) l[i].done = 1; debt.save(l); },
    del: function (i) { var l = debt.list(); l.splice(i, 1); debt.save(l); },
    sums: function () {
      var owed = 0, owe = 0;
      debt.list().forEach(function (d) { if (d.done) return; if (d.mine) owe += d.a; else owed += d.a; });
      return { owed: owed, owe: owe };
    }
  };
  function debtUi() {
    var body = h('div', { class: 'mx-col' });
    function render() {
      body.innerHTML = '';
      var s = debt.sums();
      body.appendChild(h('div', { class: 'mx-row', style: 'justify-content:space-around' },
        h('span', null, T('لي: ', 'Owed to me: '), h('b', { style: 'color:#27ae60' }, String(s.owed))),
        h('span', null, T('عليّ: ', 'I owe: '), h('b', { style: 'color:#e74c3c' }, String(s.owe)))));
      var p = h('input', { class: 'mx-in', placeholder: T('مين', 'Who'), style: 'flex:2' });
      var a = h('input', { class: 'mx-in', type: 'number', min: '0', placeholder: T('المبلغ', 'Amount'), style: 'flex:1' });
      body.appendChild(h('div', { class: 'mx-row' }, p, a,
        h('button', { type: 'button', class: 'mx-b sm', onclick: function () { if (p.value.trim() && +a.value > 0) { debt.add(p.value.trim(), +a.value, false); render(); } } }, T('لي', 'To me')),
        h('button', { type: 'button', class: 'mx-b sm', onclick: function () { if (p.value.trim() && +a.value > 0) { debt.add(p.value.trim(), +a.value, true); render(); } } }, T('عليّ', 'I owe'))));
      debt.list().forEach(function (d, i) {
        body.appendChild(h('div', { class: 'mx-row', style: 'justify-content:space-between;' + (d.done ? 'opacity:.5' : '') },
          h('span', { style: 'flex:1' }, (d.done ? '✅ ' : d.mine ? '🔴 ' : '🟢 ') + d.p + ' · ' + d.a + ' · ' + d.d),
          h('span', { style: 'display:flex;gap:6px' },
            !d.done ? h('button', { type: 'button', class: 'mx-b sm', onclick: function () { debt.settle(i); render(); } }, T('اتسدد', 'Settle')) : null,
            h('button', { type: 'button', class: 'mx-b sm', onclick: function () { debt.del(i); render(); } }, '🗑'))));
      });
    }
    render();
    MX.modal(T('فلوس عند الناس', 'Money with people'), body);
  }
  MX.addTool({ id: 'debts', group: 'prod', icon: '🤝', ar: 'فلوس ليا وعليّا', en: 'Money owed to me / by me', run: debtUi });
  MX.feature('debts', 'سجل الفلوس اللي ليك وعليك عند الناس مع إجمالي كل جهة', 'Track money people owe you and you owe them, with totals');

  /* ---------- grades ---------- */
  var grd = L.grd = {
    list: function () { return MX.get('grd.list', []); },
    save: function (l) { MX.set('grd.list', l); },
    add: function (subj, score, max) { var l = grd.list(); l.push({ s: String(subj || ''), v: score || 0, m: max || 100, d: new Date().toISOString().slice(0, 10) }); grd.save(l); return l.length; },
    del: function (i) { var l = grd.list(); l.splice(i, 1); grd.save(l); },
    avg: function () {
      var l = grd.list(); if (!l.length) return 0;
      var v = 0, m = 0;
      l.forEach(function (g) { v += g.v; m += g.m; });
      return m ? Math.round(1000 * v / m) / 10 : 0;
    }
  };
  function grdUi() {
    var body = h('div', { class: 'mx-col' });
    function render() {
      body.innerHTML = '';
      var avg = grd.avg();
      body.appendChild(h('div', { class: 'mx-lbl', style: 'text-align:center;font-size:20px;font-weight:800' },
        T('المتوسط: ', 'Average: ') + avg + '% ' + (avg >= 85 ? '🌟' : avg >= 60 ? '👍' : avg ? '💪' : '')));
      var s = h('input', { class: 'mx-in', placeholder: T('المادة', 'Subject'), style: 'flex:2' });
      var v = h('input', { class: 'mx-in', type: 'number', min: '0', placeholder: T('الدرجة', 'Score'), style: 'flex:1' });
      var m = h('input', { class: 'mx-in', type: 'number', min: '1', value: '100', style: 'flex:1' });
      body.appendChild(h('div', { class: 'mx-row' }, s, v, m,
        h('button', { type: 'button', class: 'mx-b', onclick: function () { if (s.value.trim()) { grd.add(s.value.trim(), +v.value || 0, +m.value || 100); render(); } } }, T('ضيف', 'Add'))));
      grd.list().slice().reverse().forEach(function (g) {
        var i = grd.list().indexOf(g), pct = g.m ? Math.round(100 * g.v / g.m) : 0;
        body.appendChild(h('div', { class: 'mx-row', style: 'justify-content:space-between' },
          h('span', { style: 'flex:1' }, g.s + ' · ' + g.v + '/' + g.m + ' (' + pct + '%)'),
          h('button', { type: 'button', class: 'mx-b sm', onclick: function () { grd.del(i); render(); } }, '🗑')));
      });
    }
    render();
    MX.modal(T('درجاتي', 'My grades'), body);
  }
  MX.addTool({ id: 'grades', group: 'prod', icon: '📊', ar: 'سجل الدرجات والمتوسط', en: 'Grades log & average', run: grdUi });
  MX.feature('grades', 'سجل درجات المواد مع النسبة لكل مادة والمتوسط العام', 'Grades log with per-subject percentage and an overall average');

  /* ---------- weekly timetable ---------- */
  var tt = L.tt = {
    get: function () { return MX.get('tt.grid', {}); },
    set: function (day, slot, txt) { var g = tt.get(); (g[day] = g[day] || {})[slot] = txt; MX.set('tt.grid', g); }
  };
  var days = [T('السبت', 'Sat'), T('الأحد', 'Sun'), T('الاتنين', 'Mon'), T('التلات', 'Tue'), T('الأربع', 'Wed'), T('الخميس', 'Thu'), T('الجمعة', 'Fri')];
  function ttUi() {
    var body = h('div', { class: 'mx-col' });
    var g = tt.get();
    var tbl = h('div', { style: 'overflow-x:auto' });
    var table = h('table', { style: 'border-collapse:collapse;width:100%;font-size:12px;table-layout:fixed' });
    var head = h('tr', null, h('th', { style: 'padding:4px' }, '#'));
    days.forEach(function (d) { head.appendChild(h('th', { style: 'padding:4px;border-bottom:1px solid var(--border,#444)' }, d)); });
    table.appendChild(head);
    for (var slot = 1; slot <= 6; slot++) (function (slot) {
      var tr = h('tr', null, h('td', { style: 'padding:2px;opacity:.6' }, String(slot)));
      days.forEach(function (d) {
        var inp = h('input', { class: 'mx-in', style: 'width:100%;min-width:0;padding:4px;font-size:12px;box-sizing:border-box', value: (g[d] && g[d][slot]) || '' });
        inp.addEventListener('change', function () { tt.set(d, slot, inp.value); });
        tr.appendChild(h('td', { style: 'padding:2px' }, inp));
      });
      table.appendChild(tr);
    })(slot);
    tbl.appendChild(table);
    body.appendChild(tbl);
    body.appendChild(h('div', { class: 'mx-lbl' }, T('اكتب في أي خانة، بتحفظ لوحدها.', 'Type in any cell, it saves automatically.')));
    MX.modal(T('جدول أسبوعي', 'Weekly timetable'), body);
  }
  MX.addTool({ id: 'timetable', group: 'prod', icon: '🗓', ar: 'جدول أسبوعي (حصص/مذاكرة)', en: 'Weekly timetable', run: ttUi });
  MX.feature('timetable', 'جدول أسبوعي ٧ أيام × ٦ خانات بيتحفظ تلقائي، مناسب للحصص والمذاكرة', 'Weekly 7-day × 6-slot timetable that saves automatically');
});
/* party games: chess clock, score keeper, truth or dare, would you rather, trivia, hangman */
window.__mx && window.__mx.module('party', function (MX) {
  var h = MX.h, T = MX.T;
  var P = MX.party = {};

  /* ---------- chess clock ---------- */
  var cc = P.cc = {
    s: null,
    start: function (mins) {
      cc.stop();
      cc.s = { t: [mins * 60, mins * 60], turn: -1, last: 0, iv: 0 };
      return cc.s;
    },
    tap: function (side) {
      var s = cc.s; if (!s) return null;
      if (s.turn === -1) { s.turn = 1 - side; s.last = Date.now(); }
      else if (s.turn === side) { s.turn = 1 - side; s.last = Date.now(); }
      if (!s.iv) s.iv = setInterval(cc.tick, 250);
      return s.turn;
    },
    tick: function () {
      var s = cc.s; if (!s || s.turn === -1) return;
      var now = Date.now(), dt = (now - s.last) / 1000; s.last = now;
      s.t[s.turn] = Math.max(0, s.t[s.turn] - dt);
      if (s.t[s.turn] === 0) { cc.stop(); s.dead = s.turn; }
      if (cc.ontick) cc.ontick();
    },
    stop: function () { if (cc.s && cc.s.iv) clearInterval(cc.s.iv); if (cc.s) cc.s.iv = 0; },
    fmt: function (sec) { var m = Math.floor(sec / 60), x = Math.floor(sec % 60); return m + ':' + (x < 10 ? '0' : '') + x; }
  };
  function ccUi() {
    cc.start(5);
    var btns = [0, 1].map(function (side) {
      return h('button', { type: 'button', class: 'mx-b', style: 'height:90px;font-size:30px;font-weight:800;flex:1', onclick: function () { cc.tap(side); paint(); } });
    });
    var st = h('div', { class: 'mx-lbl', style: 'text-align:center' }, T('اضغط ساعتك بعد نقلتك (٥ دقايق لكل واحد)', 'Tap your clock after your move (5 min each)'));
    function paint() {
      var s = cc.s;
      btns.forEach(function (b, i) {
        b.textContent = cc.fmt(s.t[i]);
        b.style.background = s.dead === i ? '#c0392b' : s.turn === i ? '#27ae60' : 'var(--border,#444)';
        b.style.color = s.turn === i || s.dead === i ? '#fff' : 'inherit';
      });
      if (s.dead != null) st.textContent = T('انتهى الوقت! ⏰', 'Time out! ⏰');
    }
    cc.ontick = paint;
    var mins = h('input', { class: 'mx-in', type: 'number', value: '5', style: 'width:70px' });
    MX.modal(T('ساعة الشطرنج', 'Chess clock'), h('div', { class: 'mx-col' },
      h('div', { class: 'mx-row', style: 'gap:8px' }, btns), st,
      h('div', { class: 'mx-row', style: 'justify-content:center;gap:6px' }, mins,
        h('button', { type: 'button', class: 'mx-b sm', onclick: function () { cc.start(+mins.value || 5); paint(); } }, T('إعادة', 'Reset')))));
    paint();
  }
  MX.addTool({ id: 'chessclock', group: 'tools', icon: '⏲', ar: 'ساعة شطرنج للعب الوش لوش', en: 'Chess clock for face-to-face games', run: ccUi });
  MX.feature('chessclock', 'ساعة شطرنج بلمسة واحدة للعب الوش لوش، بدقايق قابلة للتعديل', 'One-tap chess clock for face-to-face play with adjustable minutes');

  /* ---------- score keeper ---------- */
  var sk = P.sk = {
    s: null,
    start: function (a, b) { sk.s = { names: [a || T('إحنا', 'Us'), b || T('هما', 'Them')], pts: [0, 0] }; return sk.s; },
    add: function (side, n) { if (!sk.s) sk.start(); sk.s.pts[side] = Math.max(0, sk.s.pts[side] + n); return sk.s.pts[side]; }
  };
  function skUi() {
    if (!sk.s) sk.start();
    var st = h('div', { class: 'mx-lbl', style: 'text-align:center;font-size:15px' });
    function render() {
      body.innerHTML = '';
      var s = sk.s;
      s.names.forEach(function (nm, i) {
        body.appendChild(h('div', { class: 'mx-row', style: 'justify-content:space-between;align-items:center' },
          h('b', { style: 'font-size:17px;flex:1' }, nm),
          h('span', { style: 'display:flex;gap:6px;align-items:center' },
            h('button', { type: 'button', class: 'mx-b', style: 'width:44px', onclick: function () { sk.add(i, -1); render(); } }, '−'),
            h('b', { style: 'font-size:26px;min-width:44px;text-align:center' }, String(s.pts[i])),
            h('button', { type: 'button', class: 'mx-b', style: 'width:44px', onclick: function () { sk.add(i, 1); render(); } }, '+'))));
      });
      var na = h('input', { class: 'mx-in', value: s.names[0], style: 'flex:1' });
      var nb = h('input', { class: 'mx-in', value: s.names[1], style: 'flex:1' });
      body.appendChild(h('div', { class: 'mx-row', style: 'justify-content:center;gap:6px' }, na, nb,
        h('button', { type: 'button', class: 'mx-b sm', onclick: function () { sk.start(na.value.trim() || s.names[0], nb.value.trim() || s.names[1]); render(); } }, T('ماتش جديد', 'New match')),
        h('button', { type: 'button', class: 'mx-b sm', onclick: function () { MX.insert('🏁 ' + s.names[0] + ' ' + s.pts[0] + ' - ' + s.pts[1] + ' ' + s.names[1]); MX.toast(T('اتنسخت للرسالة', 'Copied to message')); } }, T('ابعت النتيجة', 'Send score'))));
    }
    var body = h('div', { class: 'mx-col' });
    render();
    MX.modal(T('عدّاد النقاط', 'Score keeper'), body);
  }
  MX.addTool({ id: 'score', group: 'tools', icon: '🏆', ar: 'عدّاد نقاط للماتشات', en: 'Score keeper for matches', run: skUi });
  MX.feature('score', 'عدّاد نقاط لفريقين بأسماء قابلة للتعديل وزرار يبعت النتيجة في الرسالة', 'Two-team score keeper with editable names and a send-the-score button');

  /* ---------- truth or dare (clean) ---------- */
  var truths = ['إيه أكتر حاجة محرجة حصلتلك في المدرسة؟', 'مين آخر شخص بعتلهم رسالة وإيه كانت؟', 'إيه أكلة بتكرهها وبتضطر تاكلها؟', 'إيه أكتر كذبة بريئة قلتها؟', 'لو تقدر تبدل حياتك بحد ليوم واحد، مين؟', 'إيه أغرب عادة عندك؟', 'إيه آخر حاجة دوّرت عليها في موبايلك؟', 'إيه أكتر فيلم عيّطت فيه؟', 'إيه الحاجة اللي بتخاف منها لحد دلوقتي؟', 'لو كسبت مليون جنيه، أول حاجة هتشتريها إيه؟'];
  var dares = ['قلد صوت حيوان لحد ما حد يخمنه', 'اتكلم بلهجة مختلفة لمدة دقيقتين', 'اعمل ١٠ عدة ضغط دلوقتي', 'غنّي أغنية بصوت عالي', 'امشي بطريقة مضحكة لآخر الأوضة ورجع', 'احكي نكتة، لو محدش ضحك اعملها تاني', 'اتصور بفلتر مضحك وابعته في الجروب', 'اقلب صورتك الشخصية لصورة كرتون لمدة ساعة', 'اتكلم من غير حرف السين لمدة ٥ دقايق', 'ارقص ٣٠ ثانية من غير مزيكا'];
  P.tod = { pick: function (kind) { var a = kind === 'd' ? dares : truths; return a[Math.floor(Math.random() * a.length)]; }, counts: function () { return [truths.length, dares.length]; } };
  function todUi() {
    var card = h('div', { class: 'mx-b', style: 'min-height:100px;display:flex;align-items:center;justify-content:center;text-align:center;font-size:18px;padding:16px;white-space:pre-wrap' }, T('اختار: حقيقة ولا تحدي؟', 'Pick: truth or dare?'));
    MX.modal(T('حقيقة ولا تحدي', 'Truth or dare'), h('div', { class: 'mx-col' }, card,
      h('div', { class: 'mx-row', style: 'gap:8px' },
        h('button', { type: 'button', class: 'mx-b', style: 'flex:1', onclick: function () { card.textContent = '💬 ' + P.tod.pick('t'); } }, T('حقيقة 💬', 'Truth 💬')),
        h('button', { type: 'button', class: 'mx-b', style: 'flex:1', onclick: function () { card.textContent = '🔥 ' + P.tod.pick('d'); } }, T('تحدي 🔥', 'Dare 🔥'))),
      h('button', { type: 'button', class: 'mx-b sm', onclick: function () { if (card.textContent.length > 4) { MX.insert(card.textContent); MX.toast(T('اتنسخت للرسالة', 'Copied to message')); } } }, T('ابعتها في الشات', 'Send to chat'))));
  }
  MX.addTool({ id: 'truthdare', group: 'tools', icon: '🎭', ar: 'حقيقة ولا تحدي (نضيف)', en: 'Truth or dare (clean)', run: todUi });
  MX.feature('truthdare', 'لعبة حقيقة ولا تحدي بأسئلة وتحديات نضيفة ومناسبة، وزرار يبعتها في الشات', 'Truth or dare with clean questions and dares, plus a send-to-chat button');

  /* ---------- would you rather ---------- */
  var wyr = ['تقدر تطير 🕊 ولا تبقى غير مرئي 👻؟', 'تعيش من غير نت سنة 📵 ولا من غير موسيقى للأبد 🎵؟', 'تكون أشطر واحد في الفصل 🤓 ولا أشهر واحد 😎؟', 'تاكل بيتزا كل يوم 🍕 ولا برجر كل يوم 🍔؟', 'تسافر للماضي ⏪ ولا للمستقبل ⏩؟', 'تكون غني ومشهور 💰 ولا سعيد ومحدش يعرفك 😊؟', 'تلعب كورة مع منتخب بلدك ⚽ ولا تغني في حفلة كبيرة 🎤؟', 'تعيش جنب البحر 🌊 ولا في الجبل ⛰؟', 'تقرا الأفكار 🧠 ولا تختفي وقت ما تحب 🫥؟', 'تفضل صغير للأبد 🧒 ولا تكبر دلوقتي حالا 🧔؟', 'موبايلك يفضل ١٪ شحن للأبد 🔋 ولا يشتغل بس وانت واقف 🧍؟', 'تاكل أحلى أكلة كل يوم بس نفس الأكلة 😋 ولا أكل عادي بس متنوع 🍱؟'];
  P.wyr = { pick: function () { return wyr[Math.floor(Math.random() * wyr.length)]; }, count: wyr.length };
  function wyrUi() {
    var card = h('div', { class: 'mx-b', style: 'min-height:100px;display:flex;align-items:center;justify-content:center;text-align:center;font-size:18px;padding:16px' }, T('اضغط سؤال جديد', 'Tap new question'));
    MX.modal(T('تفضّل إيه؟', 'Would you rather'), h('div', { class: 'mx-col' }, card,
      h('div', { class: 'mx-row', style: 'gap:8px' },
        h('button', { type: 'button', class: 'mx-b', style: 'flex:1', onclick: function () { card.textContent = '🤔 ' + P.wyr.pick(); } }, T('سؤال جديد 🎲', 'New question 🎲')),
        h('button', { type: 'button', class: 'mx-b', style: 'flex:1', onclick: function () { if (card.textContent.length > 4) { MX.insert(card.textContent + '\n1️⃣ ولا 2️⃣؟'); MX.toast(T('اتنسخ للرسالة', 'Copied to message')); } } }, T('ابعتها في الشات', 'Send to chat')))));
  }
  MX.addTool({ id: 'wyr', group: 'tools', icon: '🤔', ar: 'تفضل إيه؟ أسئلة للجروبات', en: 'Would you rather questions', run: wyrUi });
  MX.feature('wyr', 'أسئلة "تفضل إيه؟" للجروبات مع زرار إرسال بصيغة تصويت ١ ولا ٢', 'Would-you-rather questions with a send-as-poll button (1 or 2)');

  /* ---------- trivia ---------- */
  var triv = [
    { q: 'إيه أكبر كوكب في المجموعة الشمسية؟', a: ['المشتري', 'زحل', 'المريخ'], c: 0 },
    { q: 'كام لاعب في فريق كرة القدم جوه الملعب؟', a: ['11', '10', '12'], c: 0 },
    { q: 'عاصمة اليابان إيه؟', a: ['طوكيو', 'بكين', 'سول'], c: 0 },
    { q: 'إيه أسرع حيوان بري؟', a: ['الفهد', 'الأسد', 'الحصان'], c: 0 },
    { q: 'الحديد بيصدي لما يتعرض لإيه؟', a: ['الهوا والمية', 'الشمس بس', 'التلج بس'], c: 0 },
    { q: 'كام قارة في العالم؟', a: ['7', '5', '6'], c: 0 },
    { q: 'إيه اللغة الأكثر تحدثًا في العالم بعدد المتحدثين الأصليين؟', a: ['الصينية', 'الإنجليزية', 'الإسبانية'], c: 0 },
    { q: 'مين رسم الموناليزا؟', a: ['دافينشي', 'بيكاسو', 'فان جوخ'], c: 0 },
    { q: 'الضوء بياخد قد إيه من الشمس للأرض؟', a: ['حوالي 8 دقايق', 'ثانية واحدة', 'يوم كامل'], c: 0 },
    { q: 'أكبر محيط في العالم؟', a: ['الهادي', 'الأطلسي', 'الهندي'], c: 0 },
    { q: 'رمز الأكسجين الكيميائي؟', a: ['O', 'Ox', 'OG'], c: 0 },
    { q: 'كام دقيقة في ماتش كورة قدم (الوقت الأصلي)؟', a: ['90', '80', '100'], c: 0 }
  ];
  var tv = P.trivia = {
    s: null,
    start: function (n) {
      var qs = triv.slice();
      for (var i = qs.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = qs[i]; qs[i] = qs[j]; qs[j] = t; }
      tv.s = { qs: qs.slice(0, n || 5), i: 0, ok: 0, done: false };
      return tv.s;
    },
    answer: function (pick) {
      var s = tv.s; if (!s || s.done) return null;
      var right = pick === s.qs[s.i].c;
      if (right) s.ok++;
      s.i++;
      if (s.i >= s.qs.length) s.done = true;
      return { right: right, done: s.done, score: s.ok };
    }
  };
  function triviaUi() {
    tv.start(5);
    var st = h('div', { class: 'mx-lbl', style: 'text-align:center' });
    var qEl = h('div', { style: 'font-size:17px;font-weight:700;text-align:center;min-height:44px' });
    var opts = h('div', { class: 'mx-col', style: 'gap:6px' });
    function show() {
      var s = tv.s;
      if (s.done) { qEl.textContent = T('خلصت! نتيجتك ', 'Done! Score ') + s.ok + '/' + s.qs.length + (s.ok === s.qs.length ? ' 🏆' : ''); opts.innerHTML = ''; st.textContent = ''; return; }
      qEl.textContent = s.qs[s.i].q;
      st.textContent = T('سؤال ', 'Q ') + (s.i + 1) + '/' + s.qs.length + ' · ' + T('صح: ', 'Right: ') + s.ok;
      opts.innerHTML = '';
      s.qs[s.i].a.forEach(function (a, i) {
        opts.appendChild(h('button', { type: 'button', class: 'mx-b', onclick: function () { tv.answer(i); show(); } }, a));
      });
    }
    show();
    MX.modal(T('أسئلة عامة', 'Trivia'), h('div', { class: 'mx-col' }, qEl, st, opts,
      h('button', { type: 'button', class: 'mx-b sm', onclick: function () { tv.start(5); show(); } }, T('أسئلة جديدة', 'New questions'))));
  }
  MX.addTool({ id: 'trivia', group: 'tools', icon: '❓', ar: 'أسئلة معلومات عامة', en: 'General knowledge trivia', run: triviaUi });
  MX.feature('trivia', 'كويز معلومات عامة بالعربي، ٥ أسئلة عشوائية بثلاث اختيارات', 'Arabic general-knowledge trivia, five random questions with three choices');

  /* ---------- hangman ---------- */
  var hmWords = ['برمجة', 'موبايل', 'مدرسة', 'كورة', 'بيتزا', 'صاحب', 'مذاكرة', 'لعبة', 'فيلم', 'سفر', 'قطار', 'بحر', 'جبل', 'قهوة', 'كتاب'];
  var hm = P.hm = {
    s: null,
    start: function () {
      var w = hmWords[Math.floor(Math.random() * hmWords.length)];
      hm.s = { w: w, got: {}, wrong: 0, max: 6, done: false, won: false };
      return hm.s;
    },
    guess: function (ch) {
      var s = hm.s; if (!s || s.done || s.got[ch]) return null;
      s.got[ch] = 1;
      if (s.w.indexOf(ch) === -1) s.wrong++;
      var won = s.w.split('').every(function (c) { return c === ' ' || s.got[c]; });
      if (won) { s.done = true; s.won = true; }
      if (s.wrong >= s.max) s.done = true;
      return { won: s.won, done: s.done, wrong: s.wrong };
    },
    shown: function () {
      var s = hm.s; if (!s) return '';
      return s.w.split('').map(function (c) { return c === ' ' ? ' ' : s.got[c] ? c : 'ـ'; }).join(' ');
    }
  };
  var arLetters = 'ابتثجحخدذرزسشصضطظعغفقكلمنهوي'.split('');
  function hmUi() {
    hm.start();
    var word = h('div', { style: 'font-size:26px;font-weight:800;text-align:center;letter-spacing:2px;min-height:36px' });
    var st = h('div', { class: 'mx-lbl', style: 'text-align:center' });
    var kb = h('div', { style: 'display:flex;flex-wrap:wrap;gap:4px;justify-content:center' });
    var btns = {};
    function paint() {
      var s = hm.s;
      word.textContent = hm.shown();
      st.textContent = T('غلطات: ', 'Wrong: ') + s.wrong + '/' + s.max + (s.done ? (s.won ? ' · ' + T('كسبت! 🎉', 'You win! 🎉') : ' · ' + T('خسرت! الكلمة كانت: ', 'Lost! Word was: ') + s.w) : '');
      arLetters.forEach(function (c) { if (btns[c]) btns[c].disabled = !!s.got[c] || s.done; });
    }
    arLetters.forEach(function (c) {
      btns[c] = h('button', { type: 'button', class: 'mx-b sm', style: 'width:36px;height:36px;padding:0', onclick: function () { hm.guess(c); paint(); } }, c);
      kb.appendChild(btns[c]);
    });
    paint();
    MX.modal(T('لعبة الجلاد', 'Hangman'), h('div', { class: 'mx-col' }, word, st, kb,
      h('button', { type: 'button', class: 'mx-b sm', onclick: function () { hm.start(); paint(); } }, T('كلمة جديدة', 'New word'))));
  }
  MX.addTool({ id: 'hangman', group: 'tools', icon: '🔤', ar: 'لعبة الجلاد (كلمات عربي)', en: 'Hangman (Arabic words)', run: hmUi });
  MX.feature('hangman', 'لعبة الجلاد بكلمات عربية وكيبورد حروف على الشاشة، ٦ غلطات', 'Hangman with Arabic words and an on-screen letter keyboard, six misses');
});
/* piano, focus noise, screen time, read-later, dictation */
window.__mx && window.__mx.module('audio', function (MX) {
  var h = MX.h, T = MX.T;

  /* ---------- shared audio ctx ---------- */
  var AC = window.AudioContext || window.webkitAudioContext;
  var actx = null;
  function ctx() { if (!AC) return null; if (!actx) actx = new AC(); return actx; }
  MX.audio = {
    ok: !!AC,
    play: function (freq, dur, type) {
      var c = ctx(); if (!c) return false;
      try {
        var o = c.createOscillator(), g = c.createGain();
        o.type = type || 'sine'; o.frequency.value = freq;
        g.gain.setValueAtTime(0.25, c.currentTime);
        g.gain.exponentialRampToValueAtTime(0.001, c.currentTime + (dur || 0.5));
        o.connect(g); g.connect(c.destination);
        o.start(); o.stop(c.currentTime + (dur || 0.5));
        return true;
      } catch (e) { return false; }
    }
  };

  /* ---------- mini piano ---------- */
  var notes = [['دو', 261.6], ['ري', 293.7], ['مي', 329.6], ['فا', 349.2], ['صول', 392.0], ['لا', 440.0], ['سي', 493.9], ['دو+', 523.3]];
  function pianoUi() {
    if (!MX.audio.ok) return MX.toast(T('الصوت مش مدعوم في المتصفح ده', 'Audio not supported in this browser'));
    var st = h('div', { class: 'mx-lbl', style: 'text-align:center' }, ' ');
    MX.modal(T('بيانو صغير 🎹', 'Mini piano 🎹'), h('div', { class: 'mx-col' },
      h('div', { class: 'mx-row', style: 'gap:4px;justify-content:center;flex-wrap:wrap' }, notes.map(function (n) {
        return h('button', {
          type: 'button', class: 'mx-b', style: 'height:90px;width:40px;padding:0;font-size:12px', onclick: function () {
            MX.audio.play(n[1], 0.7); st.textContent = n[0] + ' · ' + n[1] + 'Hz';
          }
        }, n[0]);
      })), st));
  }
  MX.addTool({ id: 'piano', group: 'tools', icon: '🎹', ar: 'بيانو صغير (٨ نغمات)', en: 'Mini piano (8 notes)', run: pianoUi });
  MX.feature('piano', 'بيانو ٨ نغمات بالأسماء العربية (دو ري مي...) يشتغل باللمس', 'Eight-note piano with Arabic note names, touch friendly');

  /* ---------- focus noise ---------- */
  var noise = { src: null, on: false, kind: '' };
  MX.noise = noise;
  noise.start = function (kind) {
    var c = ctx(); if (!c) return false;
    noise.stop();
    try {
      var len = c.sampleRate * 2, buf = c.createBuffer(1, len, c.sampleRate), d = buf.getChannelData(0);
      var last = 0;
      for (var i = 0; i < len; i++) {
        var w = Math.random() * 2 - 1;
        if (kind === 'pink') { last = 0.98 * last + 0.02 * w; d[i] = last * 3; }
        else if (kind === 'brown') { last = (last + 0.02 * w) / 1.02; d[i] = last * 3.5; }
        else d[i] = w * 0.5;
      }
      var src = c.createBufferSource(); src.buffer = buf; src.loop = true;
      var g = c.createGain(); g.gain.value = 0.15;
      src.connect(g); g.connect(c.destination);
      src.start();
      noise.src = src; noise.on = true; noise.kind = kind;
      return true;
    } catch (e) { return false; }
  };
  noise.stop = function () { if (noise.src) { try { noise.src.stop(); } catch (e) {} noise.src = null; } noise.on = false; };
  function noiseUi() {
    if (!MX.audio.ok) return MX.toast(T('الصوت مش مدعوم في المتصفح ده', 'Audio not supported in this browser'));
    var st = h('div', { class: 'mx-lbl', style: 'text-align:center' }, T('اختار نوع الضوضاء للتركيز', 'Pick a noise type to focus'));
    function mk(kind, label) {
      return h('button', { type: 'button', class: 'mx-b', style: 'flex:1', onclick: function () { if (noise.start(kind)) st.textContent = label + ' ▶'; else st.textContent = T('تعذر التشغيل', 'Could not play'); } }, label);
    }
    MX.modal(T('صوت تركيز 🌧', 'Focus noise 🌧'), h('div', { class: 'mx-col' }, st,
      h('div', { class: 'mx-row', style: 'gap:6px' }, mk('white', T('أبيض 📻', 'White 📻')), mk('pink', T('وردي 🌧', 'Pink 🌧')), mk('brown', T('بني 🌊', 'Brown 🌊'))),
      h('button', { type: 'button', class: 'mx-b', onclick: function () { noise.stop(); st.textContent = T('اتوقف', 'Stopped'); } }, T('إيقاف ⏹', 'Stop ⏹'))));
  }
  MX.addTool({ id: 'noise', group: 'tools', icon: '🌧', ar: 'صوت تركيز (ضوضاء بيضا/وردية/بنية)', en: 'Focus noise (white/pink/brown)', run: noiseUi });
  MX.feature('noise', 'ضوضاء تركيز متولدة في المتصفح (بيضا وردية بنية) من غير نت ولا ملفات', 'Browser-generated focus noise (white, pink, brown), no network or files');

  /* ---------- screen time ---------- */
  var sc = MX.screentime = {
    add: function (ms) {
      var d = new Date().toISOString().slice(0, 10);
      var l = MX.get('screen.log', {});
      l[d] = (l[d] || 0) + ms;
      MX.set('screen.log', l);
      return l[d];
    },
    today: function () { return (MX.get('screen.log', {})[new Date().toISOString().slice(0, 10)]) || 0; },
    log: function () { return MX.get('screen.log', {}); },
    fmt: function (ms) { var m = Math.round(ms / 60000); if (m < 60) return m + T(' دقيقة', ' min'); return Math.floor(m / 60) + T(' ساعة و', 'h ') + (m % 60) + T(' دقيقة', 'm'); }
  };
  var lastBeat = Date.now();
  setInterval(function () {
    var now = Date.now();
    if (!document.hidden && now - lastBeat < 65000) sc.add(now - lastBeat);
    lastBeat = now;
  }, 30000);
  document.addEventListener('visibilitychange', function () { lastBeat = Date.now(); });
  function scUi() {
    var l = sc.log(), days = Object.keys(l).sort().slice(-7);
    MX.modal(T('وقت الشاشة في التطبيق', 'App screen time'), h('div', { class: 'mx-col' },
      h('div', { class: 'mx-lbl', style: 'text-align:center;font-size:18px' }, T('النهارده: ', 'Today: ') + sc.fmt(sc.today())),
      h('div', { class: 'mx-lbl' }, T('بيتسجل محليًا على جهازك كل ٣٠ ثانية والصفحة مفتوحة.', 'Recorded locally every 30s while the page is open.')),
      days.map(function (d) {
        return h('div', { class: 'mx-row', style: 'justify-content:space-between' }, h('span', null, d), h('b', null, sc.fmt(l[d])));
      })));
  }
  MX.addTool({ id: 'screentime', group: 'privacy', icon: '📱', ar: 'وقت الشاشة في التطبيق', en: 'App screen time', run: scUi });
  MX.feature('screentime', 'عدّاد وقت الشاشة داخل التطبيق، بيسجل كل يوم محليًا', 'In-app screen-time counter, logged locally per day');

  /* ---------- read later ---------- */
  var rl = MX.readlater = {
    list: function () { return MX.get('rl.list', []); },
    save: function (l) { MX.set('rl.list', l); },
    add: function (url, title) { var l = rl.list(); l.push({ u: String(url || ''), t: String(title || url || ''), done: 0 }); rl.save(l); return l.length; },
    toggle: function (i) { var l = rl.list(); if (l[i]) l[i].done = l[i].done ? 0 : 1; rl.save(l); },
    del: function (i) { var l = rl.list(); l.splice(i, 1); rl.save(l); }
  };
  function rlUi() {
    var body = h('div', { class: 'mx-col' });
    function render() {
      body.innerHTML = '';
      var u = h('input', { class: 'mx-in', placeholder: 'https://…', style: 'flex:2' });
      var t = h('input', { class: 'mx-in', placeholder: T('العنوان', 'Title'), style: 'flex:2' });
      body.appendChild(h('div', { class: 'mx-row' }, u, t,
        h('button', { type: 'button', class: 'mx-b', onclick: function () { if (u.value.trim()) { rl.add(u.value.trim(), t.value.trim()); render(); } } }, T('احفظ', 'Save'))));
      var l = rl.list();
      if (!l.length) body.appendChild(h('div', { class: 'mx-lbl' }, T('مفيش لينكات محفوظة', 'No saved links')));
      l.forEach(function (x, i) {
        body.appendChild(h('div', { class: 'mx-row', style: 'justify-content:space-between' },
          h('a', { href: x.u, target: '_blank', rel: 'noopener', style: 'flex:1;word-break:break-all;' + (x.done ? 'opacity:.5;text-decoration:line-through' : '') }, (x.done ? '✅ ' : '🔖 ') + x.t),
          h('span', { style: 'display:flex;gap:6px' },
            h('button', { type: 'button', class: 'mx-b sm', onclick: function () { rl.toggle(i); render(); } }, x.done ? '↩' : '✓'),
            h('button', { type: 'button', class: 'mx-b sm', onclick: function () { MX.insert(x.u); MX.toast(T('اتنسخ للرسالة', 'Copied to message')); } }, '📤'),
            h('button', { type: 'button', class: 'mx-b sm', onclick: function () { rl.del(i); render(); } }, '🗑'))));
      });
    }
    render();
    MX.modal(T('اقرأ بعدين 🔖', 'Read later 🔖'), body);
  }
  MX.addTool({ id: 'readlater', group: 'prod', icon: '🔖', ar: 'اقرأ بعدين (حفظ لينكات)', en: 'Read later (link inbox)', run: rlUi });
  MX.feature('readlater', 'صندوق لينكات "اقرأ بعدين" مع تعليم المقروء وزرار إرسال للرسالة', 'Read-later link inbox with read checkmarks and a send button');

  /* ---------- dictation ---------- */
  var SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  function dictUi() {
    if (!SR) return MX.toast(T('الإملاء الصوتي مش مدعوم في المتصفح ده (جرّب كروم على الموبايل)', 'Voice dictation is not supported in this browser (try Chrome)'));
    var rec = new SR();
    rec.lang = MX.T('a', 'b') === 'a' ? 'ar-EG' : 'en-US';
    rec.interimResults = false;
    var st = h('div', { class: 'mx-lbl', style: 'text-align:center' }, T('اضغط المايك واتكلم', 'Tap the mic and speak'));
    var mic = h('button', { type: 'button', class: 'mx-b', style: 'height:70px;font-size:30px' }, '🎙');
    var listening = false;
    mic.addEventListener('click', function () {
      if (listening) { rec.stop(); return; }
      try { rec.start(); listening = true; mic.style.background = '#c0392b'; mic.style.color = '#fff'; st.textContent = T('بسمعك… اتكلم', 'Listening… speak'); }
      catch (e) { st.textContent = T('تعذر تشغيل المايك', 'Mic could not start'); }
    });
    rec.onresult = function (e) {
      var txt = e.results[0][0].transcript;
      MX.insert(txt);
      st.textContent = T('اتكتب في الرسالة ✓', 'Inserted into the message ✓');
    };
    rec.onend = function () { listening = false; mic.style.background = ''; mic.style.color = ''; };
    rec.onerror = function (e) { st.textContent = T('مشكلة: ', 'Error: ') + e.error; };
    MX.modal(T('إملاء صوتي 🎙', 'Voice dictation 🎙'), h('div', { class: 'mx-col' }, mic, st));
  }
  MX.addTool({ id: 'dictate', group: 'chat', icon: '🎙', ar: 'إملاء صوتي للرسالة', en: 'Voice dictation for the message', run: dictUi });
  MX.feature('dictate', 'إملاء صوتي بالعربي يكتب كلامك في الرسالة (على المتصفحات الداعمة زي كروم)', 'Arabic voice dictation that types into your message (on supporting browsers like Chrome)');
});
/* daily challenge, app streak, two truths one lie, nickname styler, friendship %, horoscope */
window.__mx && window.__mx.module('fun2', function (MX) {
  var h = MX.h, T = MX.T;
  var F = MX.fun2 = {};
  function daySeed() { var d = new Date(); return d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate(); }
  function hashStr(s) { var x = 0; for (var i = 0; i < s.length; i++) x = (x * 31 + s.charCodeAt(i)) >>> 0; return x; }

  /* ---------- daily challenge ---------- */
  var challenges = [
    'ابعت رسالة حلوة لصاحبك من غير مناسبة 💌', 'متستخدمش إيموجي لمدة ساعة 😶', 'اشرب ٣ كوباية مية قبل العصر 💧',
    'ذاكر ٢٥ دقيقة من غير موبايل 📚', 'قول لحد في البيت "بحبك" ❤️', 'مترسلش رسالة صوتية النهارده، اكتب بس ⌨️',
    'نضف ٥ صور من معرض موبايلك 🖼', 'اعمل ٢٠ عدة ضغط على دفعات 💪', 'اقرا ٥ صفحات من كتاب 📖',
    'رد على كل الرسايل اللي مردتش عليها ✅', 'جرّب ميزة جديدة في التطبيق ده ✨', 'نام بدري ٣٠ دقيقة عن العادة 😴',
    'اكتب ٣ حاجات ممتن ليهم النهارده 🙏', 'ساعد حد في حاجة صغيرة 🤝', 'متتفتحش السوشيال لمدة ساعتين 📵',
    'اتعلم كلمة إنجليزي جديدة واستخدمها 🇬🇧', 'اعمل سريرك أول ما تصحى 🛏', 'امشي ١٠ دقايق بره 🚶',
    'كلم صاحب قديم مطولتش معاه 👋', 'كل فاكهة النهارده 🍎', 'وفّر أي مبلغ ولو صغير 🐷',
    'اسمع أغنية قديمة كنت بتحبها 🎵', 'اكتب هدفك للأسبوع ده 🎯', 'ضحك نفسك: شوف حاجة مضحكة ٥ دقايق 😂',
    'رتب مكتبك أو أوضتك ١٠ دقايق 🧹', 'جرب أكل جديد النهارده 🍽', 'صلي كل الفروض في وقتها 🕌',
    'اعتذر لحد زعلته من فترة 🕊', 'اقفل الموبايل ساعة قبل النوم 🌙', 'قول "شكرا" ل٣ ناس النهارده 🌟'
  ];
  F.challenge = function (seed) { return challenges[(seed || daySeed()) % challenges.length]; };
  function chUi() {
    var c = F.challenge();
    MX.modal(T('تحدي النهارده ⚡', "Today's challenge ⚡"), h('div', { class: 'mx-col' },
      h('div', { class: 'mx-b', style: 'padding:18px;font-size:18px;text-align:center;white-space:pre-wrap' }, c),
      h('div', { class: 'mx-lbl', style: 'text-align:center' }, T('بيترجع يتجدد كل يوم', 'A new one every day')),
      h('button', { type: 'button', class: 'mx-b', onclick: function () { MX.insert('⚡ تحدي النهارده: ' + c + '\nمين معايا؟ 💪'); MX.toast(T('اتنسخ للرسالة', 'Copied to message')); } }, T('ابعته في الشات', 'Send it to chat'))));
  }
  MX.addTool({ id: 'challenge', group: 'tools', icon: '⚡', ar: 'تحدي النهارده', en: 'Daily challenge', run: chUi });
  MX.feature('challenge', 'تحدي يومي صغير بيتجدد كل يوم، تقدر تبعته في الشات وتتحدى صحابك', 'A small daily challenge that renews every day, sendable to chat');

  /* ---------- app streak ---------- */
  var streak = F.streak = {
    bump: function () {
      var s = MX.get('streak', { last: '', n: 0 });
      var today = new Date().toISOString().slice(0, 10);
      var yest = new Date(Date.now() - 864e5).toISOString().slice(0, 10);
      if (s.last === today) return s.n;
      s.n = (s.last === yest) ? s.n + 1 : 1;
      s.last = today;
      MX.set('streak', s);
      return s.n;
    },
    get: function () { return MX.get('streak', { last: '', n: 0 }); }
  };
  streak.bump();
  function streakUi() {
    var s = streak.get();
    MX.modal(T('سلسلة استخدامك 🔥', 'Your usage streak 🔥'), h('div', { class: 'mx-col' },
      h('div', { style: 'text-align:center;font-size:42px' }, '🔥'),
      h('div', { class: 'mx-lbl', style: 'text-align:center;font-size:22px;font-weight:800' }, s.n + (s.n === 1 ? T(' يوم', ' day') : T(' أيام متتالية', ' days in a row'))),
      h('div', { class: 'mx-lbl', style: 'text-align:center' }, T('افتح التطبيق كل يوم عشان السلسلة تكمل', 'Open the app daily to keep it going'))));
  }
  MX.addTool({ id: 'streak', group: 'more', icon: '🔥', ar: 'سلسلة أيام استخدامك', en: 'Daily usage streak', run: streakUi });
  MX.feature('streak', 'سلسلة أيام متتالية فتحت فيها التطبيق 🔥', 'Counts consecutive days you opened the app');

  /* ---------- two truths one lie ---------- */
  function ttlUi() {
    var ins = [0, 1, 2].map(function (i) { return h('input', { class: 'mx-in', placeholder: T('جملة ', 'Statement ') + (i + 1) }); });
    var lieIdx = h('input', { class: 'mx-in', type: 'number', min: '1', max: '3', placeholder: T('رقم الكدبة (سر)', 'Lie number (secret)'), style: 'width:130px' });
    var st = h('div', { class: 'mx-lbl', style: 'text-align:center' });
    MX.modal(T('حقتين وكدبة 🤥', 'Two truths and a lie 🤥'), h('div', { class: 'mx-col' },
      h('div', { class: 'mx-lbl' }, T('اكتب ٣ جمل عنك، حدد أنهي الكدبة، والترتيب هيخلط عشان محدش يعرف', 'Write 3 statements, mark the lie secretly, the order gets shuffled')),
      ins[0], ins[1], ins[2],
      h('div', { class: 'mx-row' }, lieIdx,
        h('button', { type: 'button', class: 'mx-b', style: 'flex:1', onclick: function () {
          var vals = ins.map(function (x) { return x.value.trim(); });
          if (vals.some(function (v) { return !v; })) return st.textContent = T('اكتب ال٣ جمل الأول', 'Fill all 3 first');
          var li = parseInt(lieIdx.value, 10);
          if (!(li >= 1 && li <= 3)) return st.textContent = T('حدد رقم الكدبة من 1 لـ 3', 'Pick the lie number 1-3');
          var order = [0, 1, 2];
          for (var i = order.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = order[i]; order[i] = order[j]; order[j] = t; }
          var txt = '🤥 حقتين وكدبة: خمّنوا أنهي كدبة!\n' + order.map(function (o, i2) { return (i2 + 1) + '⃣ ' + vals[o]; }).join('\n');
          MX.insert(txt);
          st.textContent = T('اتنسخت للرسالة (الكدبة كانت رقم ', 'Copied to message (lie was #') + li + ')';
        } }, T('اخلط وابعت', 'Shuffle & send'))),
      st));
  }
  MX.addTool({ id: 'ttlie', group: 'tools', icon: '🤥', ar: 'حقتين وكدبة', en: 'Two truths and a lie', run: ttlUi });
  MX.feature('ttlie', 'لعبة حقتين وكدبة: تكتب ٣ جمل، يتخلط ترتيبها، وتتبعت للجروب يخمنوا', 'Two truths and a lie: shuffle 3 statements and send for friends to guess');

  /* ---------- nickname styler ---------- */
  var decos = [['☬', '☬'], ['★', '★'], ['✧', '✧'], ['♛', '♛'], ['【', '】'], ['꧁', '꧂'], ['•', '•'], ['×', '×'], ['✿', '✿'], ['⚡', '⚡']];
  F.nick = function (name, i) { var d = decos[i % decos.length]; return d[0] + ' ' + name + ' ' + d[1]; };
  function nickUi() {
    var inp = h('input', { class: 'mx-in', placeholder: T('اكتب اسمك', 'Type your name') });
    var out = h('div', { class: 'mx-col', style: 'gap:4px' });
    function go() {
      out.innerHTML = '';
      var n = inp.value.trim(); if (!n) return;
      decos.forEach(function (d, i) {
        out.appendChild(h('button', { type: 'button', class: 'mx-b sm', style: 'text-align:center', onclick: function () { MX.insert(F.nick(n, i)); MX.toast(T('اتنسخ للرسالة', 'Copied to message')); } }, F.nick(n, i)));
      });
    }
    inp.addEventListener('input', go);
    MX.modal(T('زخرفة الأسماء ✨', 'Nickname styler ✨'), h('div', { class: 'mx-col' }, inp, out));
  }
  MX.addTool({ id: 'nickname', group: 'tools', icon: '✨', ar: 'زخرفة اسمك بالرموز', en: 'Nickname decorator', run: nickUi });
  MX.feature('nickname', 'زخرف اسمك بـ ١٠ ستايلات بالرموز وابعته في الشات', 'Decorate your name with 10 symbol styles and send it');

  /* ---------- friendship % ---------- */
  F.ship = function (a, b) {
    var key = [a.trim().toLowerCase(), b.trim().toLowerCase()].sort().join('❤');
    return 20 + hashStr(key) % 81; // 20..100 deterministic
  };
  function shipUi() {
    var a = h('input', { class: 'mx-in', placeholder: T('اسمك', 'Your name') });
    var b = h('input', { class: 'mx-in', placeholder: T('اسم صاحبك', "Friend's name") });
    var st = h('div', { class: 'mx-lbl', style: 'text-align:center;font-size:24px;font-weight:800;min-height:32px' });
    MX.modal(T('نسبة الصداقة 💞', 'Friendship % 💞'), h('div', { class: 'mx-col' },
      h('div', { class: 'mx-lbl', style: 'text-align:center' }, T('للضحك بس، مش حسابات حقيقية 😄', 'Just for laughs, not real math 😄')),
      h('div', { class: 'mx-row' }, a, b), st,
      h('button', { type: 'button', class: 'mx-b', onclick: function () {
        if (!a.value.trim() || !b.value.trim()) return st.textContent = T('اكتب الاسمين', 'Type both names');
        var p = F.ship(a.value, b.value);
        st.textContent = '💞 ' + p + '% ' + (p > 80 ? T('أصدقاء العمر!', 'Besties!') : p > 50 ? T('صحاب كويسين', 'Good friends') : T('لسه قدامكم', 'Room to grow'));
      } }, T('احسب', 'Go'))));
  }
  MX.addTool({ id: 'ship', group: 'tools', icon: '💞', ar: 'نسبة الصداقة (للضحك)', en: 'Friendship % (for fun)', run: shipUi });
  MX.feature('ship', 'نسبة صداقة للضحك بين أي اسمين، ثابتة لنفس الاسمين', 'A for-fun friendship percentage between two names, stable per pair');

  /* ---------- daily horoscope ---------- */
  var signs = [T('الحمل', 'Aries'), T('الثور', 'Taurus'), T('الجوزاء', 'Gemini'), T('السرطان', 'Cancer'), T('الأسد', 'Leo'), T('العذراء', 'Virgo'), T('الميزان', 'Libra'), T('العقرب', 'Scorpio'), T('القوس', 'Sagittarius'), T('الجدي', 'Capricorn'), T('الدلو', 'Aquarius'), T('الحوت', 'Pisces')];
  var lucks = ['يومك حلو في المذاكرة، ركز وهتنجز 📚', 'خبر كويس جايلك من صاحب قريب 💌', 'يوم مناسب تبدأ حاجة جديدة 🌱', 'خد بالك من فلوسك النهارده 🐷', 'طاقتك عالية، استغلها في رياضة 💪', 'حاجة هتضحكك قوي النهارده 😂', 'يوم هادئ، مرتاح للمذاكرة الخفيفة ☕', 'حد هيطلب مساعدتك، متتأخرش 🤝', 'يومك مع العيلة حلو ❤️', 'فرصة تتعلم حاجة جديدة، متفوتهاش ✨', 'نام بدري، بكرة يوم مهم 😴', 'كلمة حلوة منك هتفرح حد النهارده 🌟'];
  F.horo = function (signIdx, seed) { return lucks[(hashStr(signs[signIdx]) + (seed || daySeed())) % lucks.length]; };
  function horoUi() {
    var st = h('div', { style: 'text-align:center;font-size:16px;min-height:60px;padding:10px' });
    MX.modal(T('حظك النهارده 🔮', 'Your day today 🔮'), h('div', { class: 'mx-col' },
      h('div', { class: 'mx-lbl', style: 'text-align:center' }, T('للتسلية بس 😄', 'For fun only 😄')),
      h('div', { style: 'display:flex;flex-wrap:wrap;gap:4px;justify-content:center' }, signs.map(function (s, i) {
        return h('button', { type: 'button', class: 'mx-b sm', onclick: function () { st.textContent = s + ': ' + F.horo(i); } }, s);
      })), st));
  }
  MX.addTool({ id: 'horoscope', group: 'tools', icon: '🔮', ar: 'حظك النهارده (للتسلية)', en: 'Daily horoscope (for fun)', run: horoUi });
  MX.feature('horoscope', 'حظك النهارده بالأبراج، بيتجدد كل يوم، للتسلية بس', 'Daily horoscope by sign, renews daily, for fun only');
});
/* riddles, speed reading, number memory, simon, personality quiz, device panel */
window.__mx && window.__mx.module('brain', function (MX) {
  var h = MX.h, T = MX.T;
  var B = MX.brain = {};

  /* ---------- riddles ---------- */
  var riddles = [
    ['حاجة ليها سنان ومش بتعرف تاكل، إيه هي؟', 'المشط'],
    ['إيه الحاجة اللي كل ما تاخد منها تكبر؟', 'الحفرة'],
    ['ليها رقبة ومش ليها راس، إيه هي؟', 'الزجاجة'],
    ['إيه الحاجة اللي بتركض من غير رجلين؟', 'المية'],
    ['بيت من غير أبواب ولا شبابيك، إيه هو؟', 'بيت العنكبوت (الخيوط)'],
    ['إيه الشهر اللي فيه ٢٨ يوم؟', 'كل الشهور'],
    ['حاجة بتكسر من غير ما تتحرك، إيه هي؟', 'الوعد'],
    ['إيه الحاجة اللي ليها مدينة ومش ليها بيوت؟', 'الخريطة'],
    ['بتطلع وبتنزل ومكانها ثابت، إيه هي؟', 'السلم'],
    ['إيه الحاجة اللي كل ما زادت نقصت؟', 'العمر'],
    ['ليها عين ومش بتشوف، إيه هي؟', 'الإبرة'],
    ['إيه الحاجة اللي بتسمعك من غير ودن وبترد عليك من غير بق؟', 'الصدى']
  ];
  B.riddle = function (i) { return riddles[i % riddles.length]; };
  function ridUi() {
    var i = 0, show = false;
    var q = h('div', { style: 'font-size:18px;text-align:center;min-height:50px;font-weight:700' });
    var a = h('div', { style: 'text-align:center;font-size:17px;color:#27ae60;min-height:26px;font-weight:700' });
    var cnt = h('div', { class: 'mx-lbl', style: 'text-align:center' });
    function paint() { q.textContent = riddles[i][0]; a.textContent = show ? riddles[i][1] : ''; cnt.textContent = (i + 1) + '/' + riddles.length; }
    paint();
    MX.modal(T('لغز وجاوب 🧩', 'Riddles 🧩'), h('div', { class: 'mx-col' }, q, a, cnt,
      h('div', { class: 'mx-row', style: 'gap:6px' },
        h('button', { type: 'button', class: 'mx-b sm', style: 'flex:1', onclick: function () { show = !show; paint(); } }, T('الإجابة 👀', 'Answer 👀')),
        h('button', { type: 'button', class: 'mx-b sm', style: 'flex:1', onclick: function () { i = (i + 1) % riddles.length; show = false; paint(); } }, T('لغز تاني ⏭', 'Next ⏭')),
        h('button', { type: 'button', class: 'mx-b sm', style: 'flex:1', onclick: function () { MX.insert('🧩 ' + riddles[i][0] + '\nاللي يعرف يجاوب!'); MX.toast(T('اتنسخ للرسالة', 'Copied to message')); } }, T('ابعته', 'Send')))));
  }
  MX.addTool({ id: 'riddles', group: 'tools', icon: '🧩', ar: 'ألغاز وجاوب', en: 'Riddles with answers', run: ridUi });
  MX.feature('riddles', '١٢ لغز عربي بإجابات مخفية وزرار يبعت اللغز في الشات', '12 Arabic riddles with hidden answers and a send button');

  /* ---------- speed reading ---------- */
  var spr = B.spr = {
    s: null,
    start: function (text, wpm) {
      var words = String(text || '').split(/\s+/).filter(Boolean);
      spr.s = { words: words, i: 0, ms: Math.max(60, Math.round(60000 / (wpm || 250))), on: false };
      return spr.s.words.length;
    },
    step: function () { var s = spr.s; if (!s || s.i >= s.words.length) return null; return s.words[s.i++]; }
  };
  function sprUi() {
    var ta = h('textarea', { class: 'mx-in', rows: '4', placeholder: T('الصق النص اللي عايز تقراه هنا…', 'Paste the text to read here…'), style: 'width:100%' });
    var wpm = h('input', { class: 'mx-in', type: 'number', value: '250', style: 'width:80px' });
    var word = h('div', { style: 'font-size:30px;font-weight:800;text-align:center;min-height:44px' }, '👀');
    var st = h('div', { class: 'mx-lbl', style: 'text-align:center' });
    var iv = 0;
    function stop() { if (iv) clearInterval(iv); iv = 0; }
    function play() {
      var n = spr.start(ta.value, +wpm.value || 250);
      if (!n) return st.textContent = T('الصق نص الأول', 'Paste text first');
      stop();
      st.textContent = n + T(' كلمة · ', ' words · ') + wpm.value + ' wpm';
      iv = setInterval(function () {
        var w = spr.step();
        if (w == null) { stop(); word.textContent = '✅'; return; }
        word.textContent = w;
      }, spr.s.ms);
    }
    MX.modal(T('قارئ سريع ⚡', 'Speed reader ⚡'), h('div', { class: 'mx-col' }, word, st, ta,
      h('div', { class: 'mx-row', style: 'justify-content:center;gap:6px' }, wpm,
        h('button', { type: 'button', class: 'mx-b', onclick: play }, T('ابدأ ▶', 'Start ▶')),
        h('button', { type: 'button', class: 'mx-b', onclick: function () { stop(); word.textContent = '⏸'; } }, T('قف ⏸', 'Stop ⏸')))));
  }
  MX.addTool({ id: 'speedread', group: 'prod', icon: '⚡', ar: 'قارئ سريع كلمة كلمة', en: 'Word-by-word speed reader', run: sprUi });
  MX.feature('speedread', 'قارئ سرعة بيعرض كلمة واحدة في الثانية بسرعة تتحكم فيها (WPM)', 'Speed reader showing one word at a time at your WPM');

  /* ---------- number memory ---------- */
  var nm = B.nummem = {
    s: null,
    start: function (len) {
      var n = '';
      for (var i = 0; i < len; i++) n += Math.floor(Math.random() * 10);
      nm.s = { n: n, len: len };
      return n;
    },
    check: function (guess) {
      var s = nm.s; if (!s) return null;
      var ok = String(guess) === s.n;
      var next = ok ? s.len + 1 : 1;
      return { ok: ok, next: next, was: s.n };
    }
  };
  function nmUi() {
    var len = 3, best = MX.get('games.nummem.best', 0), playing = false;
    var num = h('div', { style: 'font-size:34px;font-weight:800;text-align:center;letter-spacing:4px;min-height:44px' }, '🧠');
    var st = h('div', { class: 'mx-lbl', style: 'text-align:center' }, best ? T('أطول رقم: ', 'Longest: ') + best : '');
    var inp = h('input', { class: 'mx-in', inputmode: 'numeric', placeholder: T('اكتب الرقم', 'Type the number'), style: 'text-align:center' });
    var go = h('button', { type: 'button', class: 'mx-b' }, T('ابدأ', 'Start'));
    go.addEventListener('click', function () {
      if (!playing) {
        var n = nm.start(len);
        num.textContent = n; inp.value = ''; inp.disabled = true;
        playing = true; go.textContent = T('تأكيد', 'Check');
        setTimeout(function () { num.textContent = '؟؟؟'; inp.disabled = false; inp.focus(); }, 1200 + len * 250);
      } else {
        var r = nm.check(inp.value.trim());
        playing = false; go.textContent = T('ابدأ', 'Start');
        if (r.ok) {
          len = r.next;
          if (len - 1 > best) { best = len - 1; MX.set('games.nummem.best', best); }
          num.textContent = '✅';
          st.textContent = T('صح! الطول الجاي: ', 'Right! Next length: ') + len + ' · ' + T('أحسن: ', 'Best: ') + best;
        } else {
          num.textContent = '❌';
          st.textContent = T('الرقم كان ', 'It was ') + r.was + T(' · ارجع لأول مستوى', ' · back to level 1');
          len = 1;
        }
      }
    });
    inp.addEventListener('keydown', function (e) { if (e.key === 'Enter' && playing) go.click(); });
    MX.modal(T('ذاكرة الأرقام 🔢', 'Number memory 🔢'), h('div', { class: 'mx-col' }, num, st,
      h('div', { class: 'mx-row' }, inp, go)));
  }
  MX.addTool({ id: 'nummem', group: 'tools', icon: '🧠', ar: 'ذاكرة الأرقام', en: 'Number memory', run: nmUi });
  MX.feature('nummem', 'لعبة ذاكرة الأرقام: الرقم يبان ثواني وتكتبه، وكل مرة يطوّل', 'Number memory: the number shows briefly, retype it, it grows each round');

  /* ---------- simon says ---------- */
  var sim = B.simon = {
    s: null,
    start: function () { sim.s = { seq: [Math.floor(Math.random() * 4)], i: 0 }; return sim.s; },
    add: function () { sim.s.seq.push(Math.floor(Math.random() * 4)); sim.s.i = 0; },
    press: function (c) {
      var s = sim.s; if (!s) return null;
      if (c !== s.seq[s.i]) return { ok: false, done: true };
      s.i++;
      if (s.i === s.seq.length) return { ok: true, round: true };
      return { ok: true, round: false };
    }
  };
  var simCols = ['#e74c3c', '#27ae60', '#f1c40f', '#3498db'];
  function simUi() {
    sim.start();
    var best = MX.get('games.simon.best', 0);
    var st = h('div', { class: 'mx-lbl', style: 'text-align:center' }, T('اتفرج على التسلسل وكرره', 'Watch the sequence and repeat it'));
    var accepting = false;
    var pads = simCols.map(function (c, i) {
      return h('button', { type: 'button', class: 'mx-b', style: 'height:70px;flex:1;background:' + c + ';opacity:.55;padding:0', onclick: function () {
        if (!accepting) return;
        flash(i, 120);
        var r = sim.press(i);
        if (!r) return;
        if (!r.ok) { accepting = false; st.textContent = T('غلط! وصلت لـ ', 'Wrong! Reached ') + (sim.s.seq.length - 1) + T(' · اضغط إعادة', ' · tap restart'); }
        else if (r.round) { sim.add(); var lvl = sim.s.seq.length; if (lvl - 1 > best) { best = lvl - 1; MX.set('games.simon.best', best); } st.textContent = T('مستوى ', 'Level ') + lvl + ' · ' + T('أحسن: ', 'Best: ') + best; accepting = false; setTimeout(showSeq, 700); }
      } });
    });
    function flash(i, ms) {
      pads[i].style.opacity = '1';
      MX.audio && MX.audio.play(300 + i * 120, 0.15);
      setTimeout(function () { pads[i].style.opacity = '.55'; }, ms || 350);
    }
    function showSeq() {
      var seq = sim.s.seq, k = 0;
      st.textContent = T('اتفرج…', 'Watch…');
      var iv = setInterval(function () {
        if (k >= seq.length) { clearInterval(iv); st.textContent = T('دورك!', 'Your turn!'); accepting = true; return; }
        flash(seq[k++]); 
      }, 550);
    }
    MX.modal(T('سايمون (كرر التسلسل)', 'Simon says'), h('div', { class: 'mx-col' },
      h('div', { class: 'mx-row', style: 'gap:6px' }, pads.slice(0, 2)),
      h('div', { class: 'mx-row', style: 'gap:6px' }, pads.slice(2)),
      st,
      h('button', { type: 'button', class: 'mx-b sm', onclick: function () { sim.start(); accepting = false; setTimeout(showSeq, 500); } }, T('ابدأ / إعادة', 'Start / restart'))));
    setTimeout(showSeq, 600);
  }
  MX.addTool({ id: 'simon', group: 'tools', icon: '🟥', ar: 'سايمون: كرر تسلسل الألوان', en: 'Simon: repeat the colors', run: simUi });
  MX.feature('simon', 'لعبة سايمون: كرر تسلسل الألوان والأصوات، وكل جولة أطول', 'Simon: repeat the color and tone sequence, one longer each round');

  /* ---------- personality quiz ---------- */
  var pqQ = [
    { q: 'في الجروب إنت غالبًا…', a: [['اللي بيهزر وبيضحك الكل 😂', 0], ['اللي بينظم ويقترح خطط 📋', 1], ['اللي بيسمع أكتر ما بيتكلم 🎧', 2]] },
    { q: 'وقت فراغك بتحب…', a: [['تلعب مع صحابك 🎮', 0], ['تعمل حاجة مفيدة أو تتعلم 📚', 1], ['تقعد لوحدك بهدوء 🌙', 2]] },
    { q: 'لو في مشكلة بين صحابك…', a: [['تهزر لحد ما تعدي 😅', 0], ['تتدخل وتحلها 🧩', 1], ['تسيبهم يحلوها 🚶', 2]] },
    { q: 'يومك المثالي فيه…', a: [['خروجة كبيرة 🎢', 0], ['إنجاز مهمة كنت مأجلها ✅', 1], ['نوم وأكل وفيلم 🍕', 2]] },
    { q: 'صحابك بيوصفوك إنك…', a: [['مضحك 🤪', 0], ['جدع ومعتمد عليه 🛡', 1], ['هادي وغامض 🕶', 2]] }
  ];
  var pqTypes = [
    [T('روح الجروب 🎉', 'The life of the group 🎉'), T('إنت اللي بتحيي أي تجمع، وضحكتك بتعدي.', 'You light up every gathering; your laugh is contagious.')],
    [T('القائد 🧭', 'The leader 🧭'), T('إنت اللي الكل بيسند عليه، بتنظم وبتنجز.', 'Everyone relies on you; you organize and deliver.')],
    [T('الحكيم الهادي 🌙', 'The calm wise one 🌙'), T('بتفكر كويس قبل ما تتكلم، وكلامك له وزن.', 'You think before you speak, and your words carry weight.')]
  ];
  var pq = B.pq = {
    s: null,
    start: function () { pq.s = { i: 0, score: [0, 0, 0], done: false }; return pq.s; },
    answer: function (type) {
      var s = pq.s; if (!s || s.done) return null;
      s.score[type]++;
      s.i++;
      if (s.i >= pqQ.length) s.done = true;
      return { done: s.done };
    },
    result: function () {
      var s = pq.s, best = 0;
      s.score.forEach(function (v, i) { if (v > s.score[best]) best = i; });
      return best;
    },
    count: pqQ.length
  };
  function pqUi() {
    pq.start();
    var qEl = h('div', { style: 'font-size:17px;font-weight:700;text-align:center;min-height:44px' });
    var opts = h('div', { class: 'mx-col', style: 'gap:6px' });
    var st = h('div', { class: 'mx-lbl', style: 'text-align:center' });
    function show() {
      var s = pq.s;
      if (s.done) {
        var r = pq.result();
        qEl.textContent = pqTypes[r][0];
        st.textContent = pqTypes[r][1];
        opts.innerHTML = '';
        opts.appendChild(h('button', { type: 'button', class: 'mx-b', onclick: function () { MX.insert('🧬 اختبار الشخصية طلعني: ' + pqTypes[r][0]); MX.toast(T('اتنسخ للرسالة', 'Copied to message')); } }, T('ابعت نتيجتك', 'Send your result')));
        return;
      }
      qEl.textContent = pqQ[s.i].q;
      st.textContent = (s.i + 1) + '/' + pqQ.length;
      opts.innerHTML = '';
      pqQ[s.i].a.forEach(function (a) {
        opts.appendChild(h('button', { type: 'button', class: 'mx-b', onclick: function () { pq.answer(a[1]); show(); } }, a[0]));
      });
    }
    show();
    MX.modal(T('اختبار الشخصية السريع', 'Quick personality quiz'), h('div', { class: 'mx-col' }, qEl, st, opts));
  }
  MX.addTool({ id: 'personality', group: 'tools', icon: '🧬', ar: 'اختبار شخصية سريع (للضحك)', en: 'Quick personality quiz (fun)', run: pqUi });
  MX.feature('personality', 'اختبار شخصية ٥ أسئلة يطلعك روح الجروب أو القائد أو الحكيم، مع زرار يبعت النتيجة', 'Five-question personality quiz with a shareable result');

  /* ---------- device & battery panel ---------- */
  function devUi() {
    var rows = [
      [T('الشاشة', 'Screen'), screen.width + '×' + screen.height],
      [T('النافذة', 'Window'), innerWidth + '×' + innerHeight],
      [T('اللغة', 'Language'), navigator.language],
      [T('النوى', 'CPU cores'), String(navigator.hardwareConcurrency || '؟')],
      [T('الذاكرة التقريبية', 'Memory (approx)'), navigator.deviceMemory ? navigator.deviceMemory + ' GB' : '؟'],
      [T('الاتصال', 'Connection'), (navigator.onLine ? T('متصل', 'Online') : T('غير متصل', 'Offline')) + (navigator.connection && navigator.connection.effectiveType ? ' · ' + navigator.connection.effectiveType : '')],
      [T('المتصفح', 'Browser'), navigator.userAgent.slice(0, 60) + '…']
    ];
    var body = h('div', { class: 'mx-col' });
    var bat = h('div', { class: 'mx-row', style: 'justify-content:space-between' }, h('span', null, T('البطارية', 'Battery')), h('b', null, '…'));
    rows.forEach(function (r) { body.appendChild(h('div', { class: 'mx-row', style: 'justify-content:space-between' }, h('span', null, r[0]), h('b', null, r[1]))); });
    body.appendChild(bat);
    if (navigator.getBattery) navigator.getBattery().then(function (b) { bat.querySelector('b').textContent = Math.round(b.level * 100) + '% ' + (b.charging ? '⚡' : ''); }).catch(function () { bat.querySelector('b').textContent = '؟'; });
    else bat.querySelector('b').textContent = T('مش متاحة', 'N/A');
    MX.modal(T('معلومات الجهاز', 'Device info'), body);
  }
  MX.addTool({ id: 'device', group: 'more', icon: '📲', ar: 'معلومات الجهاز والبطارية', en: 'Device & battery info', run: devUi });
  MX.feature('device', 'لوحة معلومات الجهاز: الشاشة والنوى والذاكرة والشبكة والبطارية', 'Device panel: screen, cores, memory, network and battery');
});
/* subscriptions, english vocab trainer, study planner */
window.__mx && window.__mx.module('edu', function (MX) {
  var h = MX.h, T = MX.T;
  var E = MX.edu = {};

  /* ---------- subscriptions ---------- */
  var subs = E.subs = {
    list: function () { return MX.get('subs.list', []); },
    save: function (l) { MX.set('subs.list', l); },
    add: function (name, price, day) { var l = subs.list(); l.push({ n: String(name || ''), p: price || 0, d: day || 1 }); subs.save(l); return l.length; },
    del: function (i) { var l = subs.list(); l.splice(i, 1); subs.save(l); },
    monthly: function () { return subs.list().reduce(function (a, x) { return a + x.p; }, 0); },
    left: function (day) {
      var now = new Date(), y = now.getFullYear(), m = now.getMonth();
      var next = new Date(y, m, day);
      if (next <= now) next = new Date(y, m + 1, day);
      return Math.ceil((next - now) / 864e5);
    }
  };
  function subsUi() {
    var body = h('div', { class: 'mx-col' });
    function render() {
      body.innerHTML = '';
      body.appendChild(h('div', { class: 'mx-lbl', style: 'text-align:center;font-size:19px;font-weight:800' },
        T('إجمالي الشهر: ', 'Monthly total: ') + subs.monthly()));
      var n = h('input', { class: 'mx-in', placeholder: T('الاشتراك (نتفليكس…)', 'Subscription (Netflix…)'), style: 'flex:2' });
      var p = h('input', { class: 'mx-in', type: 'number', min: '0', placeholder: T('السعر', 'Price'), style: 'flex:1' });
      var d = h('input', { class: 'mx-in', type: 'number', min: '1', max: '31', placeholder: T('يوم التجديد', 'Renewal day'), style: 'flex:1' });
      body.appendChild(h('div', { class: 'mx-row', style: 'flex-wrap:wrap' }, n, p, d,
        h('button', { type: 'button', class: 'mx-b', onclick: function () { if (n.value.trim()) { subs.add(n.value.trim(), +p.value || 0, +d.value || 1); render(); } } }, T('ضيف', 'Add'))));
      subs.list().forEach(function (s, i) {
        var left = subs.left(s.d);
        body.appendChild(h('div', { class: 'mx-row', style: 'justify-content:space-between' },
          h('span', { style: 'flex:1' }, '📺 ' + s.n + ' · ' + s.p + ' · ' + T('يتجدد بعد ', 'renews in ') + left + T(' يوم', 'd')),
          h('button', { type: 'button', class: 'mx-b sm', onclick: function () { subs.del(i); render(); } }, '🗑')));
      });
    }
    render();
    MX.modal(T('اشتراكاتي 📺', 'My subscriptions 📺'), body);
  }
  MX.addTool({ id: 'subs', group: 'prod', icon: '📺', ar: 'تتبع الاشتراكات والتجديدات', en: 'Subscription tracker', run: subsUi });
  MX.feature('subs', 'سجل اشتراكاتك الشهرية بأسعارها وأيام تجديدها والإجمالي', 'Track monthly subscriptions with prices, renewal countdowns, and a total');

  /* ---------- english vocab ---------- */
  var vocab = [
    ['achieve', 'يحقق / ينجز'], ['journey', 'رحلة'], ['habit', 'عادة'], ['brave', 'شجاع'],
    ['honest', 'صادق / أمين'], ['improve', 'يتحسن / يطور'], ['knowledge', 'معرفة'], ['laugh', 'يضحك'],
    ['measure', 'يقيس'], ['neighbor', 'جار'], ['opinion', 'رأي'], ['patient', 'صبور'],
    ['quiet', 'هادئ'], ['remember', 'يتذكر'], ['success', 'نجاح'], ['travel', 'يسافر'],
    ['useful', 'مفيد'], ['village', 'قرية'], ['weather', 'طقس'], ['wonder', 'يتساءل / عجب'],
    ['clever', 'ذكي'], ['decide', 'يقرر'], ['enough', 'كفاية'], ['friendly', 'ودود'],
    ['grateful', 'ممتن'], ['healthy', 'صحي'], ['important', 'مهم'], ['jealous', 'غيور'],
    ['kind', 'لطيف'], ['lazy', 'كسلان'], ['modern', 'حديث / عصري'], ['nervous', 'متوتر'],
    ['ordinary', 'عادي'], ['polite', 'مؤدب'], ['quick', 'سريع'], ['rich', 'غني'],
    ['strange', 'غريب'], ['tiny', 'صغير جدا'], ['unique', 'فريد'], ['winner', 'فائز']
  ];
  var vc = E.vocab = {
    word: function (seed) { return vocab[(seed == null ? (new Date().getFullYear() * 10000 + (new Date().getMonth() + 1) * 100 + new Date().getDate()) : seed) % vocab.length]; },
    quiz: function () {
      var w = vocab[Math.floor(Math.random() * vocab.length)];
      var opts = [w[1]];
      while (opts.length < 3) { var m = vocab[Math.floor(Math.random() * vocab.length)][1]; if (opts.indexOf(m) === -1) opts.push(m); }
      for (var i = opts.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = opts[i]; opts[i] = opts[j]; opts[j] = t; }
      return { w: w[0], opts: opts, c: opts.indexOf(w[1]) };
    },
    spell: function () { var w = vocab[Math.floor(Math.random() * vocab.length)]; return { ar: w[1], en: w[0] }; },
    count: vocab.length
  };
  function vocabUi() {
    var today = vc.word();
    var card = h('div', { class: 'mx-b', style: 'padding:14px;text-align:center;font-size:18px' },
      h('b', { style: 'font-size:22px' }, today[0]), h('div', { class: 'mx-lbl' }, today[1]));
    var body = h('div', { class: 'mx-col' },
      h('div', { class: 'mx-lbl', style: 'text-align:center' }, T('كلمة النهارده من بنك ', "Today's word from a bank of ") + vocab.length + T(' كلمة', ' words')),
      card);
    var qEl = h('div', { style: 'text-align:center;font-size:17px;font-weight:700' });
    var opts = h('div', { class: 'mx-col', style: 'gap:6px' });
    var mode = 'quiz';
    function newQ() {
      opts.innerHTML = '';
      if (mode === 'quiz') {
        var q = vc.quiz();
        qEl.textContent = T('يعني إيه "', 'What does "') + q.w + '"؟';
        q.opts.forEach(function (o, i) {
          opts.appendChild(h('button', { type: 'button', class: 'mx-b', onclick: function () { qEl.textContent = i === q.c ? '✅ ' + T('صح!', 'Right!') : '❌ ' + T('الصح: ', 'Correct: ') + q.opts[q.c]; if (i === q.c) setTimeout(newQ, 900); } }, o));
        });
      } else {
        var s = vc.spell();
        qEl.textContent = T('اكتبها بالإنجليزي: ', 'Write it in English: ') + s.ar;
        var inp = h('input', { class: 'mx-in', style: 'text-align:center' });
        inp.addEventListener('keydown', function (e) {
          if (e.key !== 'Enter') return;
          var ok = inp.value.trim().toLowerCase() === s.en;
          qEl.textContent = ok ? '✅ ' + s.en : '❌ ' + T('الصح: ', 'Correct: ') + s.en;
          if (ok) setTimeout(newQ, 900);
        });
        opts.appendChild(inp);
        inp.focus();
      }
    }
    body.appendChild(h('div', { class: 'mx-row', style: 'justify-content:center;gap:6px' },
      h('button', { type: 'button', class: 'mx-b sm', onclick: function () { mode = 'quiz'; newQ(); } }, T('اختبار اختيارات', 'Multiple choice')),
      h('button', { type: 'button', class: 'mx-b sm', onclick: function () { mode = 'spell'; newQ(); } }, T('تدريب كتابة', 'Spelling'))));
    body.append(qEl, opts);
    newQ();
    MX.modal(T('كلمات إنجليزي 🇬🇧', 'English vocab 🇬🇧'), body);
  }
  MX.addTool({ id: 'vocab', group: 'prod', icon: '🇬🇧', ar: 'تدريب كلمات إنجليزي', en: 'English vocab trainer', run: vocabUi });
  MX.feature('vocab', 'بنك ٤٠ كلمة إنجليزي شائعة: كلمة اليوم + اختبار اختيارات + تدريب كتابة', 'Bank of 40 common English words: word of the day, multiple-choice quiz, spelling drill');

  /* ---------- study planner ---------- */
  var sp = E.sp = {
    plan: function () { return MX.get('sp.plan', null); },
    make: function (subject, examDate, sessions) {
      var days = Math.max(1, Math.ceil((new Date(examDate + 'T00:00:00') - Date.now()) / 864e5));
      var per = Math.max(1, Math.ceil(sessions / days));
      var tasks = [];
      for (var i = 0; i < sessions; i++) {
        var d = new Date(Date.now() + Math.floor(i / per) * 864e5).toISOString().slice(0, 10);
        tasks.push({ d: d, t: T('جلسة ', 'Session ') + (i + 1), done: 0 });
      }
      var p = { subject: String(subject || ''), exam: examDate, tasks: tasks };
      MX.set('sp.plan', p);
      return p;
    },
    toggle: function (i) { var p = sp.plan(); if (p && p.tasks[i]) p.tasks[i].done = p.tasks[i].done ? 0 : 1; MX.set('sp.plan', p); },
    left: function () {
      var p = sp.plan(); if (!p) return null;
      var total = p.tasks.length, done = p.tasks.filter(function (t) { return t.done; }).length;
      return { total: total, done: done, examIn: Math.ceil((new Date(p.exam + 'T00:00:00') - Date.now()) / 864e5) };
    },
    clear: function () { MX.set('sp.plan', null); }
  };
  function spUi() {
    var body = h('div', { class: 'mx-col' });
    function render() {
      body.innerHTML = '';
      var p = sp.plan();
      if (!p) {
        var s = h('input', { class: 'mx-in', placeholder: T('المادة', 'Subject') });
        var d = h('input', { class: 'mx-in', type: 'date' });
        var n = h('input', { class: 'mx-in', type: 'number', min: '1', max: '60', value: '10', style: 'width:90px', title: T('عدد الجلسات', 'Sessions') });
        body.append(h('div', { class: 'mx-lbl' }, T('حدد المادة وتاريخ الامتحان وعدد جلسات المذاكرة، والخطة هتتوزع على الأيام الباقية', 'Pick subject, exam date, session count; the plan spreads over the days left')),
          s, d, h('div', { class: 'mx-row' }, n,
            h('button', { type: 'button', class: 'mx-b', onclick: function () { if (s.value.trim() && d.value) { sp.make(s.value.trim(), d.value, +n.value || 10); render(); } } }, T('اعمل الخطة', 'Make plan'))));
        return;
      }
      var info = sp.left();
      body.appendChild(h('div', { class: 'mx-lbl', style: 'text-align:center;font-weight:700' },
        '📚 ' + p.subject + ' · ' + T('الامتحان بعد ', 'Exam in ') + info.examIn + T(' يوم · ', 'd · ') + info.done + '/' + info.total + T(' جلسة', ' sessions')));
      p.tasks.forEach(function (t, i) {
        body.appendChild(h('button', { type: 'button', class: 'mx-b sm', style: 'justify-content:flex-start;text-align:start' + (t.done ? ';opacity:.55;text-decoration:line-through' : ''), onclick: function () { sp.toggle(i); render(); } },
          (t.done ? '✅ ' : '⬜ ') + t.d + ' · ' + t.t));
      });
      body.appendChild(h('button', { type: 'button', class: 'mx-b sm', onclick: function () { sp.clear(); render(); } }, T('خطة جديدة', 'New plan')));
    }
    render();
    MX.modal(T('خطة المذاكرة 📚', 'Study plan 📚'), body);
  }
  MX.addTool({ id: 'studyplan', group: 'prod', icon: '📚', ar: 'خطة مذاكرة حتى الامتحان', en: 'Study plan until exam', run: spUi });
  MX.feature('studyplan', 'خطة مذاكرة بتوزع الجلسات على الأيام الباقية للامتحان مع تعليم المنجز', 'Study plan that spreads sessions over the days until the exam with checkmarks');
});
/* link cleaner, message splitter, phone tools, text diff */
window.__mx && window.__mx.module('utils2', function (MX) {
  var h = MX.h, T = MX.T;
  var U = MX.utils2 = {};

  /* ---------- link cleaner ---------- */
  var junk = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_term', 'utm_content', 'fbclid', 'gclid', 'igshid', 'mc_cid', 'mc_eid', 'ref', 'si', 'spm', 'sc_src', 'feature'];
  U.cleanLink = function (url) {
    try {
      var u = new URL(url.trim());
      junk.forEach(function (k) { u.searchParams.delete(k); });
      var s = u.toString();
      if (s.endsWith('?')) s = s.slice(0, -1);
      return s;
    } catch (e) { return null; }
  };
  function cleanUi() {
    var inp = h('input', { class: 'mx-in', placeholder: 'https://…?utm_source=…' });
    var out = h('div', { class: 'mx-lbl', style: 'word-break:break-all;text-align:center;min-height:24px' });
    MX.modal(T('منظف اللينكات 🧼', 'Link cleaner 🧼'), h('div', { class: 'mx-col' },
      h('div', { class: 'mx-lbl' }, T('بيشيل روابط التتبع (utm وfbclid وغيرهم) من أي لينك', 'Strips trackers (utm, fbclid, etc.) from any link')),
      inp, out,
      h('div', { class: 'mx-row', style: 'gap:6px' },
        h('button', { type: 'button', class: 'mx-b', style: 'flex:1', onclick: function () {
          var c = U.cleanLink(inp.value);
          out.textContent = c == null ? T('لينك مش صالح', 'Invalid link') : c;
        } }, T('نظف', 'Clean')),
        h('button', { type: 'button', class: 'mx-b', style: 'flex:1', onclick: function () {
          var c = U.cleanLink(inp.value);
          if (c) { MX.insert(c); MX.toast(T('اتنسخ للرسالة', 'Copied to message')); }
        } }, T('نظف وابعت', 'Clean & send')))));
  }
  MX.addTool({ id: 'linkclean', group: 'tools', icon: '🧼', ar: 'منظف اللينكات من التتبع', en: 'Link tracker cleaner', run: cleanUi });
  MX.feature('linkclean', 'بيشيل روابط التتبع من اللينكات قبل ما تبعتها', 'Strips tracking parameters from links before you share them');

  /* ---------- message splitter ---------- */
  U.splitMsg = function (text, max) {
    max = max || 1000;
    var words = String(text).split(/\s+/), parts = [], cur = '';
    words.forEach(function (w) {
      if ((cur + ' ' + w).trim().length > max && cur) { parts.push(cur); cur = w; }
      else cur = (cur ? cur + ' ' : '') + w;
      while (cur.length > max) { parts.push(cur.slice(0, max)); cur = cur.slice(max); }
    });
    if (cur) parts.push(cur);
    return parts.map(function (p, i) { return '(' + (i + 1) + '/' + parts.length + ')\n' + p; });
  };
  function splitUi() {
    var ta = h('textarea', { class: 'mx-in', rows: '5', style: 'width:100%', placeholder: T('الصق الرسالة الطويلة…', 'Paste the long message…') });
    var max = h('input', { class: 'mx-in', type: 'number', value: '1000', style: 'width:90px' });
    var out = h('div', { class: 'mx-col', style: 'gap:6px;max-height:34vh;overflow:auto' });
    MX.modal(T('قسم الرسالة الطويلة ✂️', 'Split long message ✂️'), h('div', { class: 'mx-col' },
      ta,
      h('div', { class: 'mx-row', style: 'justify-content:center;gap:6px' }, max,
        h('button', { type: 'button', class: 'mx-b', onclick: function () {
          out.innerHTML = '';
          if (!ta.value.trim()) return;
          U.splitMsg(ta.value, +max.value || 1000).forEach(function (p) {
            out.appendChild(h('button', { type: 'button', class: 'mx-b sm', style: 'text-align:start;white-space:pre-wrap', onclick: function () { MX.insert(p); MX.toast(T('الجزء اتنسخ للرسالة', 'Part copied to message')); } }, p));
          });
        } }, T('قسّم', 'Split'))),
      h('div', { class: 'mx-lbl', style: 'text-align:center' }, T('اضغط أي جزء يتنسخ للرسالة', 'Tap a part to copy it to the message')), out));
  }
  MX.addTool({ id: 'splitmsg', group: 'chat', icon: '✂️', ar: 'قسم الرسالة الطويلة لأجزاء', en: 'Split long message into parts', run: splitUi });
  MX.feature('splitmsg', 'بتقسم الرسالة الطويلة أجزاء مرقمة (1/3) جاهزة تتبعت جزء جزء', 'Splits long messages into numbered parts (1/3) ready to send');

  /* ---------- phone tools ---------- */
  U.fmtPhone = function (raw) {
    var d = String(raw).replace(/\D/g, '');
    if (d.indexOf('0020') === 0) d = d.slice(4);
    else if (d.indexOf('20') === 0 && d.length > 10) d = d.slice(2);
    if (d.length === 10 && d[0] === '1') d = '0' + d;
    if (!/^01[0-9]{9}$/.test(d)) return null;
    return { local: d, intl: '+20' + d.slice(1), wa: 'https://wa.me/20' + d.slice(1) };
  };
  function phoneUi() {
    var inp = h('input', { class: 'mx-in', inputmode: 'tel', placeholder: '01xxxxxxxxx' });
    var out = h('div', { class: 'mx-col', style: 'gap:6px' });
    MX.modal(T('أدوات رقم الموبايل 📞', 'Phone tools 📞'), h('div', { class: 'mx-col' },
      inp, out,
      h('button', { type: 'button', class: 'mx-b', onclick: function () {
        out.innerHTML = '';
        var f = U.fmtPhone(inp.value);
        if (!f) { out.appendChild(h('div', { class: 'mx-lbl', style: 'text-align:center' }, T('رقم مصري مش صحيح (لازم 01 و11 رقم)', 'Invalid Egyptian number (01 + 11 digits)'))); return; }
        [[T('بالكود الدولي: ', 'International: ') + f.intl, f.intl], [T('لينك محادثة مباشر: ', 'Direct chat link: '), f.wa]].forEach(function (x) {
          out.appendChild(h('button', { type: 'button', class: 'mx-b sm', style: 'text-align:start;word-break:break-all', onclick: function () { MX.insert(x[1]); MX.toast(T('اتنسخ للرسالة', 'Copied to message')); } }, x[0]));
        });
      } }, T('حوّل', 'Convert'))));
  }
  MX.addTool({ id: 'phonetools', group: 'tools', icon: '📞', ar: 'تحويل أرقام ولينك محادثة', en: 'Phone formatter & chat link', run: phoneUi });
  MX.feature('phonetools', 'بيحول الرقم المصري للصيغة الدولية وبيعمل لينك محادثة مباشر', 'Formats Egyptian numbers internationally and makes a direct chat link');

  /* ---------- text diff ---------- */
  U.diff = function (a, b) {
    var al = String(a).split('\n'), bl = String(b).split('\n');
    var removed = al.filter(function (l) { return bl.indexOf(l) === -1; });
    var added = bl.filter(function (l) { return al.indexOf(l) === -1; });
    return { removed: removed, added: added, same: al.length - removed.length === bl.length - added.length && !removed.length && !added.length };
  };
  function diffUi() {
    var a = h('textarea', { class: 'mx-in', rows: '4', placeholder: T('النص الأول', 'First text'), style: 'width:100%' });
    var b = h('textarea', { class: 'mx-in', rows: '4', placeholder: T('النص التاني', 'Second text'), style: 'width:100%' });
    var out = h('div', { class: 'mx-col', style: 'gap:3px;max-height:30vh;overflow:auto' });
    MX.modal(T('قارن نصين 🔍', 'Compare two texts 🔍'), h('div', { class: 'mx-col' }, a, b,
      h('button', { type: 'button', class: 'mx-b', onclick: function () {
        out.innerHTML = '';
        var d = U.diff(a.value, b.value);
        if (d.same) { out.appendChild(h('div', { class: 'mx-lbl', style: 'text-align:center' }, T('النصين متماثلين ✅', 'Identical ✅'))); return; }
        d.removed.forEach(function (l) { out.appendChild(h('div', { style: 'color:#e74c3c;word-break:break-word' }, '− ' + l)); });
        d.added.forEach(function (l) { out.appendChild(h('div', { style: 'color:#27ae60;word-break:break-word' }, '+ ' + l)); });
      } }, T('قارن', 'Compare')), out));
  }
  MX.addTool({ id: 'diff', group: 'tools', icon: '🔍', ar: 'قارن نصين وشوف الفرق', en: 'Compare two texts', run: diffUi });
  MX.feature('diff', 'مقارنة نصين سطر بسطر: اللي اتمسح أحمر واللي اتضاف أخضر', 'Line-by-line text compare: removed in red, added in green');
});
/* emoji cipher, arabic wordle, anagram, flag quiz */
window.__mx && window.__mx.module('games3', function (MX) {
  var h = MX.h, T = MX.T;
  var G = MX.games = MX.games || {};

  /* ---------- emoji cipher ---------- */
  var emap = { a: '🍎', b: '🍌', c: '🐱', d: '🐶', e: '🥚', f: '🐸', g: '🍇', h: '🏠', i: '🍦', j: '🧃', k: '🔑', l: '🦁', m: '🌙', n: '🎵', o: '🍊', p: '🍕', q: '👑', r: '🌈', s: '⭐', t: '🌴', u: '☂', v: '🌋', w: '🌊', x: '❌', y: '🪀', z: '⚡', ' ': '➖' };
  var rmap = {};
  Object.keys(emap).forEach(function (k) { rmap[emap[k]] = k; });
  G.cipher = {
    enc: function (s) { return s.toLowerCase().split('').map(function (c) { return emap[c] || c; }).join(''); },
    dec: function (s) { var out = '', emos = s.match(/\p{Extended_Pictographic}|➖|./gsu) || []; emos.forEach(function (e) { out += rmap[e] != null ? rmap[e] : e; }); return out; }
  };
  function cipherUi() {
    var ta = h('textarea', { class: 'mx-in', rows: '3', style: 'width:100%', placeholder: 'write in english letters…' });
    var out = h('div', { style: 'font-size:20px;text-align:center;word-break:break-all;min-height:30px' });
    MX.modal(T('شفرة الإيموجي 🔐', 'Emoji cipher 🔐'), h('div', { class: 'mx-col' },
      h('div', { class: 'mx-lbl' }, T('بيحول الكلام الإنجليزي لشفرة إيموجي سرية، وصحابك يفكوها بنفس الأداة', 'Turns English text into a secret emoji code; friends decode with the same tool')),
      ta, out,
      h('div', { class: 'mx-row', style: 'gap:6px' },
        h('button', { type: 'button', class: 'mx-b', style: 'flex:1', onclick: function () { out.textContent = G.cipher.enc(ta.value); } }, T('شفّر 🔒', 'Encode 🔒')),
        h('button', { type: 'button', class: 'mx-b', style: 'flex:1', onclick: function () { out.textContent = G.cipher.dec(ta.value); } }, T('فك 🔓', 'Decode 🔓')),
        h('button', { type: 'button', class: 'mx-b', style: 'flex:1', onclick: function () { if (out.textContent) { MX.insert(out.textContent); MX.toast(T('اتنسخ للرسالة', 'Copied to message')); } } }, T('ابعت', 'Send')))));
  }
  MX.addTool({ id: 'cipher', group: 'chat', icon: '🔐', ar: 'شفرة الإيموجي السرية', en: 'Secret emoji cipher', run: cipherUi });
  MX.feature('cipher', 'شفرة سرية بتحول الكلام لإيموجيات وترجعها تاني، للعب مع صحابك', 'Secret cipher turning text into emoji and back, to play with friends');

  /* ---------- arabic wordle ---------- */
  var wWords = ['قلم', 'كتاب', 'باب', 'قمر', 'شمس', 'بحر', 'جبل', 'ورد', 'لعب', 'فول', 'خبز', 'لبن', 'عسل', 'نمر', 'أسد', 'فيل', 'حوت', 'دب', 'فرح', 'حلم', 'نجم', 'سيف', 'عقل', 'قلب', 'روح', 'نور', 'طير', 'عنب', 'تمر', 'زيت'];
  var wl = G.wordle = {
    s: null,
    start: function () {
      var w = wWords[Math.floor(Math.random() * wWords.length)];
      wl.s = { w: w, tries: [], max: 6, done: false, won: false };
      return wl.s;
    },
    mark: function (guess, word) {
      var g = guess.split(''), w = word.split(''), res = g.map(function () { return 0; }), used = w.map(function () { return false; });
      g.forEach(function (c, i) { if (w[i] === c) { res[i] = 2; used[i] = true; } });
      g.forEach(function (c, i) {
        if (res[i] === 2) return;
        for (var j = 0; j < w.length; j++) if (!used[j] && w[j] === c) { res[i] = 1; used[j] = true; break; }
      });
      return res;
    },
    guess: function (word) {
      var s = wl.s; if (!s || s.done) return null;
      word = word.trim();
      if (word.length !== s.w.length) return { err: 'len' };
      var marks = wl.mark(word, s.w);
      s.tries.push({ w: word, m: marks });
      if (word === s.w) { s.done = true; s.won = true; }
      else if (s.tries.length >= s.max) s.done = true;
      return { marks: marks, done: s.done, won: s.won, left: s.max - s.tries.length, answer: s.done ? s.w : null };
    }
  };
  function wordleUi() {
    wl.start();
    var board = h('div', { class: 'mx-col', style: 'gap:4px;align-items:center' });
    var st = h('div', { class: 'mx-lbl', style: 'text-align:center' }, T('خمّن الكلمة (من ٢ لـ ٣ حروف) في ٦ محاولات', 'Guess the word in 6 tries'));
    var inp = h('input', { class: 'mx-in', style: 'text-align:center;font-size:20px', maxlength: '4' });
    function row(t) {
      var r = h('div', { class: 'mx-row', style: 'gap:4px;justify-content:center' });
      t.w.split('').forEach(function (c, i) {
        r.appendChild(h('div', { style: 'width:44px;height:44px;display:flex;align-items:center;justify-content:center;font-size:20px;font-weight:800;border-radius:6px;color:#fff;background:' + (t.m[i] === 2 ? '#27ae60' : t.m[i] === 1 ? '#d4a017' : '#555') }, c));
      });
      return r;
    }
    function go() {
      var r = wl.guess(inp.value);
      if (!r) return;
      if (r.err) { st.textContent = T('عدد الحروف غلط', 'Wrong length'); return; }
      board.appendChild(row({ w: inp.value.trim(), m: r.marks }));
      inp.value = '';
      if (r.done) st.textContent = r.won ? T('كسبت! 🎉', 'You win! 🎉') : T('خسرت! الكلمة: ', 'Lost! Word: ') + r.answer;
      else st.textContent = T('باقي ', 'Left: ') + r.left + T(' محاولات', ' tries');
    }
    inp.addEventListener('keydown', function (e) { if (e.key === 'Enter') go(); });
    MX.modal(T('ووردل عربي 🟩', 'Arabic Wordle 🟩'), h('div', { class: 'mx-col' }, board, st,
      h('div', { class: 'mx-row' }, inp, h('button', { type: 'button', class: 'mx-b', onclick: go }, T('خمّن', 'Guess'))),
      h('button', { type: 'button', class: 'mx-b sm', onclick: function () { wl.start(); board.innerHTML = ''; st.textContent = T('كلمة جديدة', 'New word'); } }, T('كلمة جديدة', 'New word'))));
  }
  MX.addTool({ id: 'wordle', group: 'tools', icon: '🟩', ar: 'ووردل عربي (خمّن الكلمة)', en: 'Arabic wordle', run: wordleUi });
  MX.feature('wordle', 'ووردل عربي: خمّن الكلمة في ٦ محاولات بألوان خضرا وصفرا ورمادي', 'Arabic wordle: guess the word in 6 tries with green/yellow/grey hints');

  /* ---------- anagram ---------- */
  var anWords = ['مدرسة', 'كرة', 'مكتبة', 'حديقة', 'قطار', 'طائرة', 'مستشفى', 'مكتب', 'شارع', 'جامعة', 'سينما', 'ملعب'];
  var an = G.anagram = {
    s: null,
    start: function () {
      var w = anWords[Math.floor(Math.random() * anWords.length)];
      var sc = w.split('');
      do {
        for (var i = sc.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = sc[i]; sc[i] = sc[j]; sc[j] = t; }
      } while (sc.join('') === w);
      an.s = { w: w, sc: sc.join(''), tries: 0, done: false };
      return an.s;
    },
    guess: function (g) {
      var s = an.s; if (!s || s.done) return null;
      s.tries++;
      if (g.trim() === s.w) { s.done = true; return { ok: true, tries: s.tries }; }
      return { ok: false, tries: s.tries };
    }
  };
  function anUi() {
    an.start();
    var st = h('div', { class: 'mx-lbl', style: 'text-align:center' });
    var scr = h('div', { style: 'font-size:32px;font-weight:800;text-align:center;letter-spacing:3px' });
    var inp = h('input', { class: 'mx-in', style: 'text-align:center;font-size:20px' });
    function paint() { scr.textContent = an.s.sc.split('').join(' '); st.textContent = T('رتب الحروف وطلّع الكلمة · محاولات: ', 'Unscramble the letters · tries: ') + an.s.tries; }
    function go() {
      var r = an.guess(inp.value);
      if (!r) return;
      if (r.ok) { st.textContent = T('صح! في ', 'Right! In ') + r.tries + T(' محاولة 🎉', ' tries 🎉'); scr.textContent = an.s.w; }
      else st.textContent = T('لأ، جرب تاني · محاولات: ', 'No, try again · tries: ') + r.tries;
      inp.value = ''; inp.focus();
    }
    inp.addEventListener('keydown', function (e) { if (e.key === 'Enter') go(); });
    paint();
    MX.modal(T('رتب الحروف 🔀', 'Unscramble 🔀'), h('div', { class: 'mx-col' }, scr, st,
      h('div', { class: 'mx-row' }, inp, h('button', { type: 'button', class: 'mx-b', onclick: go }, T('جرّب', 'Try'))),
      h('button', { type: 'button', class: 'mx-b sm', onclick: function () { an.start(); paint(); } }, T('كلمة جديدة', 'New word'))));
  }
  MX.addTool({ id: 'anagram', group: 'tools', icon: '🔀', ar: 'رتب الحروف المخلوطة', en: 'Unscramble the letters', run: anUi });
  MX.feature('anagram', 'كلمة عربية بحروف مخلوطة، رتبها في أقل محاولات', 'Scrambled Arabic word to unscramble in the fewest tries');

  /* ---------- flag quiz ---------- */
  var flags = [
    ['🇪🇬', 'مصر'], ['🇸🇦', 'السعودية'], ['🇦🇪', 'الإمارات'], ['🇲🇦', 'المغرب'], ['🇩🇿', 'الجزائر'],
    ['🇹🇷', 'تركيا'], ['🇫🇷', 'فرنسا'], ['🇩🇪', 'ألمانيا'], ['🇮🇹', 'إيطاليا'], ['🇪🇸', 'إسبانيا'],
    ['🇬🇧', 'بريطانيا'], ['🇺🇸', 'أمريكا'], ['🇯🇵', 'اليابان'], ['🇧🇷', 'البرازيل'], ['🇮🇳', 'الهند'],
    ['🇶🇦', 'قطر'], ['🇰🇼', 'الكويت'], ['🇴🇲', 'عمان'], ['🇯🇴', 'الأردن'], ['🇵🇸', 'فلسطين']
  ];
  var fq = G.flags = {
    s: null,
    start: function (n) {
      var qs = flags.slice();
      for (var i = qs.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = qs[i]; qs[i] = qs[j]; qs[j] = t; }
      fq.s = { qs: qs.slice(0, n || 8), i: 0, ok: 0, done: false };
      return fq.s;
    },
    options: function () {
      var s = fq.s, cur = s.qs[s.i];
      var opts = [cur[1]];
      while (opts.length < 3) { var c = flags[Math.floor(Math.random() * flags.length)][1]; if (opts.indexOf(c) === -1) opts.push(c); }
      for (var i = opts.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = opts[i]; opts[i] = opts[j]; opts[j] = t; }
      return { flag: cur[0], opts: opts, c: opts.indexOf(cur[1]) };
    },
    answer: function (pick, correct) {
      var s = fq.s; if (!s || s.done) return null;
      var right = pick === correct;
      if (right) s.ok++;
      s.i++;
      if (s.i >= s.qs.length) s.done = true;
      return { right: right, done: s.done, score: s.ok };
    }
  };
  function flagsUi() {
    fq.start(8);
    var flagEl = h('div', { style: 'font-size:64px;text-align:center' });
    var st = h('div', { class: 'mx-lbl', style: 'text-align:center' });
    var opts = h('div', { class: 'mx-col', style: 'gap:6px' });
    function show() {
      var s = fq.s;
      if (s.done) { flagEl.textContent = '🏁'; st.textContent = T('خلصت! ', 'Done! ') + s.ok + '/' + s.qs.length; opts.innerHTML = ''; return; }
      var q = fq.options();
      flagEl.textContent = q.flag;
      st.textContent = T('علم إيه ده؟ · ', 'Which flag? · ') + (s.i + 1) + '/' + s.qs.length;
      opts.innerHTML = '';
      q.opts.forEach(function (o, i) {
        opts.appendChild(h('button', { type: 'button', class: 'mx-b', onclick: function () { fq.answer(i, q.c); show(); } }, o));
      });
    }
    show();
    MX.modal(T('خمّن الأعلام 🏳', 'Flag quiz 🏳'), h('div', { class: 'mx-col' }, flagEl, st, opts,
      h('button', { type: 'button', class: 'mx-b sm', onclick: function () { fq.start(8); show(); } }, T('أسئلة جديدة', 'New round'))));
  }
  MX.addTool({ id: 'flags', group: 'tools', icon: '🏳', ar: 'خمّن علم الدولة', en: 'Guess the flag', run: flagsUi });
  MX.feature('flags', 'كويز أعلام ٢٠ دولة (٨ في الجولة) بثلاث اختيارات', 'Flag quiz covering 20 countries, 8 per round, three choices');
});
/* password generator, stopwatch, encoders, hash, uuid, text effects, unit converter, morse, dice, date tools, tip calc, color lab */
window.__mx && window.__mx.module('utils3', function (MX) {
  var h = MX.h, T = MX.T;
  var U = MX.utils3 = {};

  /* ---------- password generator ---------- */
  var SETS = { lower: 'abcdefghjkmnpqrstuvwxyz', upper: 'ABCDEFGHJKMNPQRSTUVWXYZ', digit: '23456789', sym: '!@#$%&*?+-=' };
  U.pass = {};
  U.pass.gen = function (len, opts) {
    len = Math.max(4, Math.min(64, len | 0 || 16));
    opts = opts || {};
    var pool = '', need = [];
    ['lower', 'upper', 'digit', 'sym'].forEach(function (k) {
      if (opts[k] !== false) { pool += SETS[k]; need.push(SETS[k]); }
    });
    if (!pool) pool = SETS.lower, need = [SETS.lower];
    var rnd = new Uint32Array(len), out = [];
    (crypto.getRandomValues ? crypto.getRandomValues(rnd) : rnd.map(function () { return Math.random() * 4e9; }));
    for (var i = 0; i < len; i++) out.push(pool[rnd[i] % pool.length]);
    need.forEach(function (s, i) { if (i < len) out[i] = s[rnd[(i * 7 + 3) % len] % s.length]; });
    for (var j = out.length - 1; j > 0; j--) { var k2 = rnd[j] % (j + 1), t2 = out[j]; out[j] = out[k2]; out[k2] = t2; }
    return out.join('');
  };
  U.pass.strength = function (p) {
    var s = 0;
    if (p.length >= 12) s += 2; else if (p.length >= 8) s++;
    if (/[a-z]/.test(p) && /[A-Z]/.test(p)) s++;
    if (/\d/.test(p)) s++;
    if (/[^a-zA-Z0-9]/.test(p)) s++;
    return Math.min(4, s);
  };
  function passUi() {
    var len = h('input', { class: 'mx-in', type: 'number', value: '16', min: '4', max: '64', style: 'width:80px' });
    var out = h('div', { class: 'mx-lbl', style: 'font-family:monospace;font-size:18px;text-align:center;word-break:break-all;min-height:26px;user-select:all' });
    var bar = h('div', { style: 'height:6px;border-radius:3px;background:#333;transition:background .3s' });
    function go() {
      var p = U.pass.gen(+len.value || 16, {});
      out.textContent = p;
      var st = U.pass.strength(p);
      bar.style.background = ['#e5484d', '#e5484d', '#e5a50a', '#8bc34a', '#30a46c'][st];
      bar.style.width = ((st + 1) * 20) + '%';
      return p;
    }
    MX.modal(T('مولد باسورد 🔐', 'Password generator 🔐'), h('div', { class: 'mx-col' },
      out, h('div', { style: 'background:#222;border-radius:4px;overflow:hidden' }, bar),
      h('div', { class: 'mx-row', style: 'justify-content:center;gap:6px' }, len,
        h('button', { type: 'button', class: 'mx-b', onclick: go }, T('ولد 🎲', 'Generate 🎲')),
        h('button', { type: 'button', class: 'mx-b sm', onclick: function () { var p = go(); MX.insert(p); } }, T('للرسالة', 'To message')))));
    go();
  }

  /* ---------- stopwatch ---------- */
  U.sw = { t0: 0, acc: 0, laps: [], running: false };
  U.sw.start = function (now) { if (!U.sw.running) { U.sw.running = true; U.sw.t0 = now == null ? Date.now() : now; } };
  U.sw.stop = function (now) { if (U.sw.running) { U.sw.acc += (now == null ? Date.now() : now) - U.sw.t0; U.sw.running = false; } return U.sw.acc; };
  U.sw.elapsed = function (now) { return U.sw.acc + (U.sw.running ? (now == null ? Date.now() : now) - U.sw.t0 : 0); };
  U.sw.lap = function (now) { var e = U.sw.elapsed(now); U.sw.laps.push(e); return e; };
  U.sw.reset = function () { U.sw.t0 = 0; U.sw.acc = 0; U.sw.laps = []; U.sw.running = false; };
  U.sw.fmt = function (ms) {
    ms = Math.max(0, ms | 0);
    var m = Math.floor(ms / 60000), s = Math.floor(ms / 1000) % 60, c = Math.floor(ms / 10) % 100;
    return (m < 10 ? '0' : '') + m + ':' + (s < 10 ? '0' : '') + s + '.' + (c < 10 ? '0' : '') + c;
  };
  function swUi() {
    var disp = h('div', { class: 'mx-lbl', style: 'font-size:34px;font-family:monospace;text-align:center' }, '00:00.00');
    var laps = h('div', { class: 'mx-col', style: 'gap:4px;max-height:24vh;overflow:auto' });
    var iv = null;
    var b1 = h('button', { type: 'button', class: 'mx-b', style: 'flex:1', onclick: function () {
      if (U.sw.running) { U.sw.stop(); clearInterval(iv); iv = null; b1.textContent = T('كمل ▶', 'Resume ▶'); }
      else { U.sw.start(); b1.textContent = T('وقف ⏸', 'Pause ⏸'); iv = setInterval(tick, 33); }
    } }, T('ابدأ ▶', 'Start ▶'));
    function tick() { disp.textContent = U.sw.fmt(U.sw.elapsed()); }
    MX.modal(T('ساعة إيقاف ⏱', 'Stopwatch ⏱'), h('div', { class: 'mx-col' },
      disp,
      h('div', { class: 'mx-row', style: 'gap:6px' },
        b1,
        h('button', { type: 'button', class: 'mx-b sm', onclick: function () {
          var e = U.sw.lap(); var n = U.sw.laps.length;
          laps.insertBefore(h('div', { class: 'mx-lbl', style: 'text-align:center' }, '#' + n + ' · ' + U.sw.fmt(e)), laps.firstChild);
        } }, T('لفة', 'Lap')),
        h('button', { type: 'button', class: 'mx-b sm', onclick: function () { U.sw.reset(); clearInterval(iv); iv = null; disp.textContent = '00:00.00'; laps.innerHTML = ''; b1.textContent = T('ابدأ ▶', 'Start ▶'); } }, T('صفر', 'Reset'))),
      laps));
  }
  MX.addTool({ id: 'swatch', group: 'tools', icon: '⏱', ar: 'ساعة إيقاف مع لفات', en: 'Stopwatch with laps', run: swUi });
  MX.feature('swatch', 'ساعة إيقاف بدقة عشر الثانية مع تسجيل اللفات', 'Stopwatch with centisecond precision and lap recording');

  /* ---------- encoders ---------- */
  U.enc = {};
  U.enc.b64e = function (s) { return btoa(unescape(encodeURIComponent(s))); };
  U.enc.b64d = function (s) { try { return decodeURIComponent(escape(atob(String(s).trim()))); } catch (e) { return null; } };
  U.enc.urle = function (s) { return encodeURIComponent(s); };
  U.enc.urld = function (s) { try { return decodeURIComponent(s); } catch (e) { return null; } };
  U.enc.sha256 = function (s) {
    if (!crypto.subtle) return Promise.resolve(null);
    return crypto.subtle.digest('SHA-256', new TextEncoder().encode(s)).then(function (b) {
      return Array.from(new Uint8Array(b)).map(function (x) { return ('0' + x.toString(16)).slice(-2); }).join('');
    });
  };
  function encUi() {
    var inp = h('textarea', { class: 'mx-in', rows: '3', style: 'width:100%', placeholder: T('اكتب النص…', 'Type text…') });
    var out = h('div', { class: 'mx-lbl', style: 'word-break:break-all;min-height:24px;text-align:center;user-select:all' });
    function btn(label, fn) { return h('button', { type: 'button', class: 'mx-b sm', style: 'flex:1', onclick: function () { var r = fn(inp.value); out.textContent = r == null ? T('مش ممكن فك التشفير ده', 'Cannot decode that') : r; } }, label); }
    MX.modal(T('تشفير وفك 🔄', 'Encode & decode 🔄'), h('div', { class: 'mx-col' },
      inp, out,
      h('div', { class: 'mx-row', style: 'gap:6px' }, btn('Base64 ⬇', U.enc.b64e), btn('Base64 ⬆', U.enc.b64d)),
      h('div', { class: 'mx-row', style: 'gap:6px' }, btn('URL ⬇', U.enc.urle), btn('URL ⬆', U.enc.urld)),
      h('button', { type: 'button', class: 'mx-b sm', onclick: function () { MX.insert(out.textContent); MX.toast(T('اتنسخ للرسالة', 'Copied to message')); } }, T('انسخ الناتج للرسالة', 'Copy result to message'))));
  }
  MX.addTool({ id: 'encdec', group: 'tools', icon: '🔄', ar: 'تشفير وفك Base64 وURL', en: 'Base64 & URL encode/decode', run: encUi });
  MX.feature('encdec', 'بيحول النصوص من ولـ Base64 وURL encoding', 'Converts text to and from Base64 and URL encoding');

  /* ---------- hash ---------- */
  function hashUi() {
    var inp = h('textarea', { class: 'mx-in', rows: '3', style: 'width:100%', placeholder: T('اكتب النص…', 'Type text…') });
    var out = h('div', { class: 'mx-lbl', style: 'word-break:break-all;font-family:monospace;font-size:11px;text-align:center;user-select:all' });
    MX.modal(T('بصمة SHA-256 #️⃣', 'SHA-256 fingerprint #️⃣'), h('div', { class: 'mx-col' },
      h('div', { class: 'mx-lbl' }, T('بتحسب البصمة الرقمية للنص (مفيدة للمقارنة والتحقق)', 'Computes the text fingerprint (useful for comparison and verification)')),
      inp, out,
      h('button', { type: 'button', class: 'mx-b', onclick: function () {
        out.textContent = '…';
        U.enc.sha256(inp.value).then(function (r) { out.textContent = r || T('غير مدعوم في المتصفح ده', 'Not supported in this browser'); });
      } }, T('احسب', 'Compute'))));
  }

  /* ---------- uuid ---------- */
  U.uuid = function () {
    if (crypto.randomUUID) return crypto.randomUUID();
    var b = new Uint8Array(16); crypto.getRandomValues(b);
    b[6] = (b[6] & 15) | 64; b[8] = (b[8] & 63) | 128;
    var hx = Array.from(b).map(function (x) { return ('0' + x.toString(16)).slice(-2); }).join('');
    return hx.slice(0, 8) + '-' + hx.slice(8, 12) + '-' + hx.slice(12, 16) + '-' + hx.slice(16, 20) + '-' + hx.slice(20);
  };
  function uuidUi() {
    var out = h('div', { class: 'mx-lbl', style: 'font-family:monospace;font-size:15px;text-align:center;word-break:break-all;user-select:all' });
    function go() { out.textContent = U.uuid(); }
    MX.modal(T('مولد UUID 🆔', 'UUID generator 🆔'), h('div', { class: 'mx-col' },
      h('div', { class: 'mx-lbl' }, T('معرف عشوائي فريد عالميا، بيتعمل على جهازك', 'A globally unique random ID, made on your device')),
      out,
      h('div', { class: 'mx-row', style: 'justify-content:center;gap:6px' },
        h('button', { type: 'button', class: 'mx-b', onclick: go }, T('واحد تاني 🎲', 'Another 🎲')),
        h('button', { type: 'button', class: 'mx-b sm', onclick: function () { MX.insert(out.textContent); } }, T('للرسالة', 'To message')))));
    go();
  }

  /* ---------- text effects ---------- */
  U.textfx = {
    upper: function (s) { return s.toUpperCase(); },
    lower: function (s) { return s.toLowerCase(); },
    title: function (s) { return s.replace(/[a-zA-ZÀ-ɏ]+/g, function (w) { return w[0].toUpperCase() + w.slice(1).toLowerCase(); }); },
    reverse: function (s) { return Array.from(s).reverse().join(''); },
    words: function (s) { var m = s.trim().match(/\S+/g); return m ? m.length : 0; },
    chars: function (s) { return Array.from(s).length; }
  };
  function fxUi() {
    var inp = h('textarea', { class: 'mx-in', rows: '3', style: 'width:100%', placeholder: T('اكتب النص…', 'Type text…') });
    var out = h('div', { class: 'mx-lbl', style: 'word-break:break-all;min-height:24px;text-align:center;user-select:all' });
    var cnt = h('div', { class: 'mx-lbl', style: 'opacity:.7;text-align:center' });
    function upd() { cnt.textContent = U.textfx.words(inp.value) + ' ' + T('كلمة', 'words') + ' · ' + U.textfx.chars(inp.value) + ' ' + T('حرف', 'chars'); }
    inp.addEventListener('input', upd); upd();
    function btn(label, fn) { return h('button', { type: 'button', class: 'mx-b sm', style: 'flex:1', onclick: function () { out.textContent = fn(inp.value); } }, label); }
    MX.modal(T('تأثيرات النص ✨', 'Text effects ✨'), h('div', { class: 'mx-col' },
      inp, cnt, out,
      h('div', { class: 'mx-row', style: 'gap:6px' }, btn('ABC', U.textfx.upper), btn('abc', U.textfx.lower), btn('Abc', U.textfx.title), btn(T('عكس', 'Flip'), U.textfx.reverse)),
      h('button', { type: 'button', class: 'mx-b sm', onclick: function () { if (out.textContent) { MX.insert(out.textContent); MX.toast(T('اتنسخ للرسالة', 'Copied to message')); } } }, T('انسخ الناتج للرسالة', 'Copy result to message'))));
  }
  MX.addTool({ id: 'textfx', group: 'tools', icon: '✨', ar: 'تأثيرات وعدّ النصوص', en: 'Text effects & counter', run: fxUi });
  MX.feature('textfx', 'كابيتال وسمول وعكس النص مع عداد كلمات وحروف', 'Upper/lower/title case and reverse text with word & character counters');

  /* ---------- unit converter ---------- */
  U.conv = {
    km_mi: function (v) { return v * 0.621371; }, mi_km: function (v) { return v * 1.60934; },
    kg_lb: function (v) { return v * 2.20462; }, lb_kg: function (v) { return v * 0.453592; },
    c_f: function (v) { return v * 9 / 5 + 32; }, f_c: function (v) { return (v - 32) * 5 / 9; },
    cm_in: function (v) { return v / 2.54; }, in_cm: function (v) { return v * 2.54; },
    l_gal: function (v) { return v * 0.264172; }, gal_l: function (v) { return v * 3.78541; }
  };
  var UNITS = [
    ['km_mi', T('كم ← ميل', 'km to mi')], ['mi_km', T('ميل ← كم', 'mi to km')],
    ['kg_lb', T('كجم ← رطل', 'kg to lb')], ['lb_kg', T('رطل ← كجم', 'lb to kg')],
    ['c_f', T('مئوية ← فهرنهايت', '°C to °F')], ['f_c', T('فهرنهايت ← مئوية', '°F to °C')],
    ['cm_in', T('سم ← بوصة', 'cm to in')], ['in_cm', T('بوصة ← سم', 'in to cm')],
    ['l_gal', T('لتر ← جالون', 'L to gal')], ['gal_l', T('جالون ← لتر', 'gal to L')]
  ];
  function convUi() {
    var sel = h('select', { class: 'mx-in' });
    UNITS.forEach(function (u) { sel.appendChild(h('option', { value: u[0] }, u[1])); });
    var inp = h('input', { class: 'mx-in', type: 'number', value: '1', style: 'width:110px' });
    var out = h('div', { class: 'mx-lbl', style: 'font-size:20px;text-align:center;min-height:26px' });
    function go() { var v = parseFloat(inp.value); out.textContent = isNaN(v) ? '—' : (+U.conv[sel.value](v).toFixed(4)).toLocaleString('en'); }
    sel.addEventListener('change', go); inp.addEventListener('input', go);
    MX.modal(T('محول الوحدات 📐', 'Unit converter 📐'), h('div', { class: 'mx-col' },
      h('div', { class: 'mx-row', style: 'justify-content:center;gap:6px' }, sel, inp), out));
    go();
  }
  MX.addTool({ id: 'convert', group: 'tools', icon: '📐', ar: 'محول الوحدات', en: 'Unit converter', run: convUi });
  MX.feature('convert', 'بيحول بين الوحدات الشائعة: مسافات وأوزان وحرارة وأحجام', 'Converts common units: distances, weights, temperature, volumes');

  /* ---------- morse ---------- */
  var MORSE = { a: '.-', b: '-...', c: '-.-.', d: '-..', e: '.', f: '..-.', g: '--.', h: '....', i: '..', j: '.---', k: '-.-', l: '.-..', m: '--', n: '-.', o: '---', p: '.--.', q: '--.-', r: '.-.', s: '...', t: '-', u: '..-', v: '...-', w: '.--', x: '-..-', y: '-.--', z: '--..', '0': '-----', '1': '.----', '2': '..---', '3': '...--', '4': '....-', '5': '.....', '6': '-....', '7': '--...', '8': '---..', '9': '----.', '.': '.-.-.-', ',': '--..--', '?': '..--..', '!': '-.-.--' };
  var RMORSE = {}; Object.keys(MORSE).forEach(function (k) { RMORSE[MORSE[k]] = k; });
  U.morse = {
    enc: function (s) { return Array.from(s.toLowerCase()).map(function (c) { return c === ' ' ? '/' : (MORSE[c] || ''); }).filter(function (x) { return x !== ''; }).join(' '); },
    dec: function (s) {
      return s.trim().split(/\s+/).map(function (w) { return w === '/' ? ' ' : (RMORSE[w] || null); }).join('');
    }
  };
  function morseUi() {
    var inp = h('textarea', { class: 'mx-in', rows: '3', style: 'width:100%', placeholder: 'sos hello 123' });
    var out = h('div', { class: 'mx-lbl', style: 'word-break:break-all;font-size:17px;text-align:center;min-height:26px;user-select:all' });
    MX.modal(T('شفرة مورس 📡', 'Morse code 📡'), h('div', { class: 'mx-col' },
      h('div', { class: 'mx-lbl' }, T('حروف إنجليزي وأرقام بس', 'English letters and digits only')),
      inp, out,
      h('div', { class: 'mx-row', style: 'gap:6px;justify-content:center' },
        h('button', { type: 'button', class: 'mx-b sm', onclick: function () { out.textContent = U.morse.enc(inp.value); } }, T('شفر ⬇', 'Encode ⬇')),
        h('button', { type: 'button', class: 'mx-b sm', onclick: function () { var r = U.morse.dec(inp.value); out.textContent = r.indexOf('null') > -1 ? T('شفرة غير صالحة', 'Invalid code') : r; } }, T('فك ⬆', 'Decode ⬆')),
        h('button', { type: 'button', class: 'mx-b sm', onclick: function () {
          var code = U.morse.enc(inp.value); if (!code || !MX.audio || !MX.audio.ok) return;
          var t = 0;
          code.split('').forEach(function (c) {
            if (c === '.') { setTimeout(function () { MX.audio.play(700, 0.07); }, t); t += 120; }
            else if (c === '-') { setTimeout(function () { MX.audio.play(700, 0.2); }, t); t += 280; }
            else t += 200;
          });
        } }, T('اسمع 🔊', 'Play 🔊')),
        h('button', { type: 'button', class: 'mx-b sm', onclick: function () { if (out.textContent) MX.insert(out.textContent); } }, T('للرسالة', 'To message')))));
  }

  /* ---------- dice & random ---------- */
  U.rng = {
    int: function (min, max) { var b = new Uint32Array(1); crypto.getRandomValues(b); return min + b[0] % (max - min + 1); },
    dice: function (n, sides) { var r = []; for (var i = 0; i < Math.max(1, Math.min(20, n | 0 || 1)); i++) r.push(U.rng.int(1, Math.max(2, sides | 0 || 6))); return r; },
    coin: function () { return U.rng.int(0, 1) === 1; },
    pick: function (arr) { return arr.length ? arr[U.rng.int(0, arr.length - 1)] : null; }
  };
  function diceUi() {
    var n = h('input', { class: 'mx-in', type: 'number', value: '1', min: '1', max: '20', style: 'width:70px' });
    var sides = h('input', { class: 'mx-in', type: 'number', value: '6', min: '2', max: '100', style: 'width:70px' });
    var out = h('div', { class: 'mx-lbl', style: 'font-size:26px;text-align:center;min-height:34px' });
    MX.modal(T('نرد وعشوائي 🎲', 'Dice & random 🎲'), h('div', { class: 'mx-col' },
      out,
      h('div', { class: 'mx-row', style: 'justify-content:center;gap:6px;align-items:center' },
        n, h('span', { class: 'mx-lbl' }, '🎲'), sides,
        h('button', { type: 'button', class: 'mx-b', onclick: function () {
          var r = U.rng.dice(+n.value, +sides.value);
          out.textContent = r.join('  ') + (r.length > 1 ? '  =  ' + r.reduce(function (a, b) { return a + b; }, 0) : '');
        } }, T('ارم', 'Roll'))),
      h('div', { class: 'mx-row', style: 'justify-content:center;gap:6px' },
        h('button', { type: 'button', class: 'mx-b sm', onclick: function () { out.textContent = U.rng.coin() ? T('صورة 🪙', 'Heads 🪙') : T('كتابة 🪙', 'Tails 🪙'); } }, T('عملة', 'Flip coin')),
        h('button', { type: 'button', class: 'mx-b sm', onclick: function () { out.textContent = U.rng.int(1, 100); } }, T('رقم 1-100', 'Number 1-100')))));
  }
  MX.addTool({ id: 'dice', group: 'fun', icon: '🎲', ar: 'نرد وعملة وأرقام عشوائية', en: 'Dice, coin & random numbers', run: diceUi });
  MX.feature('dice', 'بيرمي نرد بأي عدد أوجه ويقلب عملة ويطلع أرقام عشوائية', 'Rolls dice with any sides, flips coins, picks random numbers');

  /* ---------- date tools ---------- */
  U.dates = {
    age: function (birth, now) {
      var b = new Date(birth), n = now ? new Date(now) : new Date();
      if (isNaN(b)) return null;
      var y = n.getFullYear() - b.getFullYear();
      if (n.getMonth() < b.getMonth() || (n.getMonth() === b.getMonth() && n.getDate() < b.getDate())) y--;
      return y;
    },
    diffDays: function (a, b) {
      var d1 = new Date(a), d2 = new Date(b);
      if (isNaN(d1) || isNaN(d2)) return null;
      return Math.round((d2 - d1) / 86400000);
    },
    countdown: function (target, now) {
      var t = new Date(target) - (now ? new Date(now) : new Date());
      if (isNaN(t)) return null;
      var past = t < 0; t = Math.abs(t);
      return { days: Math.floor(t / 86400000), hours: Math.floor(t / 3600000) % 24, mins: Math.floor(t / 60000) % 60, past: past };
    }
  };
  function datesUi() {
    var d1 = h('input', { class: 'mx-in', type: 'date' });
    var d2 = h('input', { class: 'mx-in', type: 'date' });
    var out = h('div', { class: 'mx-lbl', style: 'text-align:center;min-height:24px' });
    d2.value = new Date().toISOString().slice(0, 10);
    MX.modal(T('حاسبة التواريخ 📅', 'Date calculator 📅'), h('div', { class: 'mx-col' },
      h('div', { class: 'mx-row', style: 'justify-content:center;gap:6px' }, d1, d2),
      out,
      h('div', { class: 'mx-row', style: 'justify-content:center;gap:6px' },
        h('button', { type: 'button', class: 'mx-b sm', onclick: function () {
          var a = U.dates.age(d1.value, d2.value);
          out.textContent = a == null ? T('اختار تاريخ', 'Pick a date') : T('العمر: ', 'Age: ') + a + ' ' + T('سنة', 'years');
        } }, T('العمر', 'Age')),
        h('button', { type: 'button', class: 'mx-b sm', onclick: function () {
          var d = U.dates.diffDays(d1.value, d2.value);
          out.textContent = d == null ? T('اختار تاريخين', 'Pick two dates') : Math.abs(d) + ' ' + T('يوم فرق', 'days apart');
        } }, T('الفرق', 'Difference')),
        h('button', { type: 'button', class: 'mx-b sm', onclick: function () {
          var c = U.dates.countdown(d1.value);
          out.textContent = !c ? T('اختار تاريخ', 'Pick a date') : (c.past ? T('فات من ', 'Passed ') : T('فاضل ', 'Left ')) + c.days + T(' يوم ', 'd ') + c.hours + T(' ساعة ', 'h ') + c.mins + T(' دقيقة', 'm');
        } }, T('عد تنازلي', 'Countdown')))));
  }
  MX.addTool({ id: 'agecalc', group: 'tools', icon: '📅', ar: 'حاسبة العمر والتواريخ', en: 'Age & date calculator', run: datesUi });
  MX.feature('agecalc', 'بيحسب عمرك والفرق بين تاريخين وعد تنازلي لأي مناسبة', 'Calculates your age, days between dates, and countdowns to events');

  /* ---------- tip & split ---------- */
  U.tip = function (bill, pct, people) {
    bill = +bill || 0; pct = +pct || 0; people = Math.max(1, people | 0 || 1);
    var t = bill * pct / 100, tot = bill + t;
    return { tip: +t.toFixed(2), total: +tot.toFixed(2), each: +(tot / people).toFixed(2) };
  };
  function tipUi() {
    var bill = h('input', { class: 'mx-in', type: 'number', placeholder: T('الحساب', 'Bill'), style: 'width:100px' });
    var pct = h('input', { class: 'mx-in', type: 'number', value: '10', style: 'width:70px' });
    var ppl = h('input', { class: 'mx-in', type: 'number', value: '1', min: '1', style: 'width:60px' });
    var out = h('div', { class: 'mx-lbl', style: 'text-align:center;min-height:24px' });
    function go() {
      var r = U.tip(bill.value, pct.value, ppl.value);
      out.textContent = bill.value ? (T('إكرامية ', 'Tip ') + r.tip + ' · ' + T('الإجمالي ', 'Total ') + r.total + ' · ' + T('للشخص ', 'Each ') + r.each) : '—';
    }
    [bill, pct, ppl].forEach(function (i) { i.addEventListener('input', go); });
    MX.modal(T('حاسبة الإكرامية 💵', 'Tip calculator 💵'), h('div', { class: 'mx-col' },
      h('div', { class: 'mx-row', style: 'justify-content:center;gap:6px;align-items:center' },
        bill, pct, h('span', { class: 'mx-lbl' }, '%'), ppl, h('span', { class: 'mx-lbl' }, '👥')),
      out));
    go();
  }
  MX.addTool({ id: 'tipcalc', group: 'tools', icon: '💵', ar: 'حاسبة الإكرامية وتقسيم الحساب', en: 'Tip & bill split calculator', run: tipUi });
  MX.feature('tipcalc', 'بيحسب الإكرامية ويقسم الحساب على الأصحاب', 'Calculates tips and splits the bill between friends');

  /* ---------- color lab ---------- */
  U.color = {
    hex2rgb: function (hex) {
      var m = /^#?([0-9a-f]{6})$/i.exec(String(hex).trim());
      if (!m) return null;
      var v = parseInt(m[1], 16);
      return { r: v >> 16 & 255, g: v >> 8 & 255, b: v & 255 };
    },
    rgb2hex: function (r, g, b) {
      return '#' + [r, g, b].map(function (v) { v = Math.max(0, Math.min(255, v | 0)); return ('0' + v.toString(16)).slice(-2); }).join('');
    },
    lum: function (c) {
      var f = function (v) { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); };
      return 0.2126 * f(c.r) + 0.7152 * f(c.g) + 0.0722 * f(c.b);
    },
    contrast: function (h1, h2) {
      var c1 = U.color.hex2rgb(h1), c2 = U.color.hex2rgb(h2);
      if (!c1 || !c2) return null;
      var l1 = U.color.lum(c1), l2 = U.color.lum(c2);
      return +((Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05)).toFixed(2);
    },
    rand: function () { return U.color.rgb2hex(U.rng.int(0, 255), U.rng.int(0, 255), U.rng.int(0, 255)); }
  };
  function colorUi() {
    var inp = h('input', { class: 'mx-in', value: '#7c5cff', style: 'width:100px;font-family:monospace' });
    var prev = h('div', { style: 'width:100%;height:60px;border-radius:10px;background:#7c5cff' });
    var out = h('div', { class: 'mx-lbl', style: 'text-align:center;font-family:monospace;font-size:12px' });
    var pal = h('div', { class: 'mx-row', style: 'gap:4px;justify-content:center' });
    function go() {
      var c = U.color.hex2rgb(inp.value);
      if (!c) { out.textContent = T('لون غير صالح', 'Invalid color'); return; }
      var hx = inp.value[0] === '#' ? inp.value : '#' + inp.value;
      prev.style.background = hx;
      out.textContent = 'rgb(' + c.r + ', ' + c.g + ', ' + c.b + ') · ' + T('تباين مع الأبيض ', 'contrast on white ') + U.color.contrast(hx, '#ffffff');
    }
    inp.addEventListener('input', go);
    MX.modal(T('معمل الألوان 🎨', 'Color lab 🎨'), h('div', { class: 'mx-col' },
      prev,
      h('div', { class: 'mx-row', style: 'justify-content:center;gap:6px' }, inp,
        h('button', { type: 'button', class: 'mx-b sm', onclick: go }, T('حول', 'Convert'))),
      out, pal,
      h('button', { type: 'button', class: 'mx-b sm', onclick: function () {
        pal.innerHTML = '';
        for (var i = 0; i < 5; i++) (function (hx) {
          pal.appendChild(h('button', { type: 'button', title: hx, style: 'width:36px;height:36px;border-radius:8px;border:none;background:' + hx, onclick: function () { inp.value = hx; go(); } }));
        })(U.color.rand());
      } }, T('لوحة عشوائية 🎲', 'Random palette 🎲'))));
    go();
  }
  MX.addTool({ id: 'colorlab', group: 'tools', icon: '🎨', ar: 'معمل الألوان والتباين', en: 'Color converter & palettes', run: colorUi });
  MX.feature('colorlab', 'بيحول الألوان hex وrgb ويقيس التباين ويعمل لوحات عشوائية', 'Converts hex/rgb colors, measures contrast, makes random palettes');
  MX.addTool({ id: 'uuidx', group: 'tools', icon: '🆔', ar: 'مولد معرفات UUID', en: 'UUID generator', run: uuidUi });
MX.feature('uuidx', 'بيعمل معرفات UUID عشوائية للكود والملفات', 'Generates random UUIDs for code and files');
  MX.addTool({ id: 'morsex', group: 'tools', icon: '📡', ar: 'شفرة مورس نص وصوت', en: 'Morse code text & sound', run: morseUi });
MX.feature('morsex', 'بيحول النص لمورس والعكس مع تشغيله صوتيا', 'Converts text to Morse and back, with audio playback');
  MX.addTool({ id: 'passgenx', group: 'tools', icon: '🔐', ar: 'مولد كلمات سر قوية', en: 'Strong password generator', run: passUi });
  MX.feature('passgenx', 'بيعمل باسوردات عشوائية قوية مع مؤشر للقوة', 'Generates strong random passwords with a strength meter');
  MX.addTool({ id: 'hashx', group: 'tools', icon: '#️⃣', ar: 'بصمة SHA-256 للنصوص', en: 'SHA-256 text fingerprint', run: hashUi });
  MX.feature('hashx', 'بيحسب بصمة SHA-256 لأي نص محليا على جهازك', 'Computes the SHA-256 fingerprint of any text locally on your device');
});/* minesweeper, connect four, sliding puzzle, math sprint */
window.__mx && window.__mx.module('games4', function (MX) {
  var h = MX.h, T = MX.T;
  var G = MX.games;

  /* ---------- minesweeper ---------- */
  G.mines = {
    s: null,
    start: function (n, m) {
      n = n || 9; m = m || 10;
      var cells = [], i;
      for (i = 0; i < n * n; i++) cells.push({ mine: false, open: false, flag: false, adj: 0 });
      var placed = 0;
      while (placed < m) { var k = Math.floor(Math.random() * n * n); if (!cells[k].mine) { cells[k].mine = true; placed++; } }
      for (i = 0; i < n * n; i++) {
        var x = i % n, y = Math.floor(i / n), c = 0;
        for (var dy = -1; dy <= 1; dy++) for (var dx = -1; dx <= 1; dx++) {
          var nx = x + dx, ny = y + dy;
          if (nx >= 0 && nx < n && ny >= 0 && ny < n && cells[ny * n + nx].mine) c++;
        }
        cells[i].adj = c;
      }
      G.mines.s = { n: n, mines: m, cells: cells, dead: false, won: false };
      return G.mines.s;
    },
    open: function (i) {
      var s = G.mines.s; if (!s || s.dead || s.won) return null;
      var c = s.cells[i]; if (!c || c.open || c.flag) return null;
      if (c.mine) { c.open = true; s.dead = true; return { dead: true }; }
      var stack = [i];
      while (stack.length) {
        var j = stack.pop(), cc = s.cells[j];
        if (cc.open || cc.flag || cc.mine) continue;
        cc.open = true;
        if (cc.adj === 0) {
          var x = j % s.n, y = Math.floor(j / s.n);
          for (var dy = -1; dy <= 1; dy++) for (var dx = -1; dx <= 1; dx++) {
            var nx = x + dx, ny = y + dy;
            if (nx >= 0 && nx < s.n && ny >= 0 && ny < s.n) stack.push(ny * s.n + nx);
          }
        }
      }
      var closed = s.cells.filter(function (z) { return !z.open; }).length;
      if (closed === s.mines) s.won = true;
      return { won: s.won, dead: false };
    },
    toggleFlag: function (i) {
      var s = G.mines.s; if (!s || s.dead || s.won) return null;
      var c = s.cells[i]; if (!c || c.open) return null;
      c.flag = !c.flag; return c.flag;
    }
  };
  function minesUi() {
    var grid = h('div', { style: 'display:grid;gap:3px;justify-content:center' });
    var st = h('div', { class: 'mx-lbl', style: 'text-align:center' });
    function render() {
      var s = G.mines.s;
      grid.style.gridTemplateColumns = 'repeat(' + s.n + ',30px)';
      grid.innerHTML = '';
      s.cells.forEach(function (c, i) {
        var b = h('button', {
          type: 'button', class: 'mx-b sm', style: 'width:30px;height:30px;padding:0;font-size:13px' + (c.open ? ';opacity:.55' : ''),
          onclick: function () {
            var r = G.mines.open(i);
            if (r && r.dead) st.textContent = T('خسرت! 💥', 'Boom! 💥');
            if (G.mines.s.won) st.textContent = T('كسبت! 🎉', 'You win! 🎉');
            render();
          },
          oncontextmenu: function (e) { e.preventDefault(); G.mines.toggleFlag(i); render(); }
        }, c.open ? (c.mine ? '💥' : (c.adj || '')) : (c.flag ? '🚩' : ''));
        grid.appendChild(b);
      });
      var flags = s.cells.filter(function (z) { return z.flag; }).length;
      if (!s.dead && !s.won) st.textContent = '💣 ' + s.mines + ' · 🚩 ' + flags + T(' (كليك يمين = علم)', ' (right-click = flag)');
    }
    G.mines.start();
    render();
    MX.modal(T('كانسة الألغام 💣', 'Minesweeper 💣'), h('div', { class: 'mx-col' }, st, grid,
      h('button', { type: 'button', class: 'mx-b sm', onclick: function () { G.mines.start(); render(); } }, T('جديدة 🔄', 'New 🔄'))));
  }
  MX.addTool({ id: 'mines', group: 'games', icon: '💣', ar: 'كانسة الألغام', en: 'Minesweeper', run: minesUi });
  MX.feature('mines', 'لعبة كانسة الألغام الكلاسيكية بالأعلام والفتح المتسلسل', 'Classic minesweeper with flags and flood-fill opening');

  /* ---------- connect four ---------- */
  G.c4 = {
    s: null,
    start: function () { G.c4.s = { b: Array(42).fill(0), turn: 1, over: false, winner: 0 }; return G.c4.s; },
    drop: function (col) {
      var s = G.c4.s; if (!s || s.over || col < 0 || col > 6) return null;
      for (var r = 5; r >= 0; r--) {
        if (!s.b[r * 7 + col]) {
          s.b[r * 7 + col] = s.turn;
          var w = G.c4.checkWin(r, col);
          if (w) { s.over = true; s.winner = s.turn; }
          else if (s.b.indexOf(0) === -1) { s.over = true; s.winner = 0; }
          else s.turn = 3 - s.turn;
          return { row: r, winner: s.winner, over: s.over };
        }
      }
      return null;
    },
    checkWin: function (r, c) {
      var s = G.c4.s, p = s.b[r * 7 + c];
      var dirs = [[1, 0], [0, 1], [1, 1], [1, -1]];
      for (var d = 0; d < 4; d++) {
        var n = 1;
        for (var sgn = -1; sgn <= 1; sgn += 2) {
          var x = c + dirs[d][0] * sgn, y = r + dirs[d][1] * sgn;
          while (x >= 0 && x < 7 && y >= 0 && y < 6 && s.b[y * 7 + x] === p) { n++; x += dirs[d][0] * sgn; y += dirs[d][1] * sgn; }
        }
        if (n >= 4) return true;
      }
      return false;
    }
  };
  function c4Ui() {
    var st = h('div', { class: 'mx-lbl', style: 'text-align:center' });
    var grid = h('div', { style: 'display:grid;grid-template-columns:repeat(7,38px);gap:4px;justify-content:center' });
    function render() {
      var s = G.c4.s;
      grid.innerHTML = '';
      st.textContent = s.over ? (s.winner ? (s.winner === 1 ? T('الأحمر كسب! 🔴', 'Red wins! 🔴') : T('الأصفر كسب! 🟡', 'Yellow wins! 🟡')) : T('تعادل!', 'Draw!')) : (s.turn === 1 ? T('دور الأحمر 🔴', 'Red to play 🔴') : T('دور الأصفر 🟡', 'Yellow to play 🟡'));
      for (var i = 0; i < 42; i++) (function (i) {
        var v = s.b[i];
        grid.appendChild(h('button', {
          type: 'button', style: 'width:38px;height:38px;border-radius:50%;border:none;font-size:16px;background:' + (v === 1 ? '#e5484d' : v === 2 ? '#e5a50a' : '#2a2a35'),
          onclick: function () { G.c4.drop(i % 7); render(); }
        }, v ? '' : ''));
      })(i);
    }
    G.c4.start(); render();
    MX.modal(T('أربعة تكسب 🔴', 'Connect Four 🔴'), h('div', { class: 'mx-col' }, st, grid,
      h('button', { type: 'button', class: 'mx-b sm', onclick: function () { G.c4.start(); render(); } }, T('جديدة 🔄', 'New 🔄'))));
  }
  MX.addTool({ id: 'c4', group: 'games', icon: '🔴', ar: 'أربعة تكسب للاعبين', en: 'Connect Four (2 players)', run: c4Ui });
  MX.feature('c4', 'لعبة أربعة تكسب للاعبين على نفس الجهاز', 'Two-player Connect Four on the same device');

  /* ---------- sliding puzzle ---------- */
  G.slide = {
    s: null,
    start: function () {
      var a = [1, 2, 3, 4, 5, 6, 7, 8, 0], i;
      do {
        for (i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; }
      } while (!G.slide.solvable(a) || G.slide.solved(a));
      G.slide.s = { b: a, moves: 0 };
      return G.slide.s;
    },
    solvable: function (a) {
      var inv = 0;
      for (var i = 0; i < 9; i++) for (var j = i + 1; j < 9; j++) if (a[i] && a[j] && a[i] > a[j]) inv++;
      return inv % 2 === 0;
    },
    solved: function (a) { for (var i = 0; i < 8; i++) if (a[i] !== i + 1) return false; return true; },
    move: function (i) {
      var s = G.slide.s; if (!s) return false;
      var z = s.b.indexOf(0), zx = z % 3, zy = Math.floor(z / 3), ix = i % 3, iy = Math.floor(i / 3);
      if (Math.abs(zx - ix) + Math.abs(zy - iy) !== 1) return false;
      s.b[z] = s.b[i]; s.b[i] = 0; s.moves++;
      return true;
    },
    won: function () { return G.slide.s && G.slide.solved(G.slide.s.b); }
  };
  function slideUi() {
    var st = h('div', { class: 'mx-lbl', style: 'text-align:center' });
    var grid = h('div', { style: 'display:grid;grid-template-columns:repeat(3,64px);gap:5px;justify-content:center' });
    function render() {
      var s = G.slide.s;
      grid.innerHTML = '';
      st.textContent = G.slide.won() ? T('حليتها في ', 'Solved in ') + s.moves + T(' حركة! 🎉', ' moves! 🎉') : T('الحركات: ', 'Moves: ') + s.moves;
      s.b.forEach(function (v, i) {
        grid.appendChild(h('button', {
          type: 'button', class: 'mx-b', style: 'width:64px;height:64px;font-size:22px' + (v ? '' : ';visibility:hidden'),
          onclick: function () { G.slide.move(i); render(); }
        }, v ? String(v) : ''));
      });
    }
    G.slide.start(); render();
    MX.modal(T('الأحجية المنزلقة 🧩', 'Sliding puzzle 🧩'), h('div', { class: 'mx-col' }, st, grid,
      h('button', { type: 'button', class: 'mx-b sm', onclick: function () { G.slide.start(); render(); } }, T('جديدة 🔄', 'New 🔄'))));
  }
  MX.addTool({ id: 'slide', group: 'games', icon: '🧩', ar: 'الأحجية المنزلقة 8 أرقام', en: '8-puzzle sliding game', run: slideUi });
  MX.feature('slide', 'أحجية الأرقام المنزلقة مع عداد حركات وتوليد قابل للحل دايما', 'Sliding 8-puzzle with move counter and always-solvable shuffles');

  /* ---------- math sprint ---------- */
  G.math = {
    s: null,
    start: function (secs) { G.math.s = { ok: 0, n: 0, end: Date.now() + (secs || 60) * 1000, q: null }; G.math.next(); return G.math.s; },
    next: function () {
      var s = G.math.s, a = 2 + Math.floor(Math.random() * (8 + s.ok)), b = 2 + Math.floor(Math.random() * (8 + s.ok));
      var ops = ['+', '-', '×'], op = ops[Math.floor(Math.random() * 3)];
      if (op === '-' && b > a) { var t = a; a = b; b = t; }
      var ans = op === '+' ? a + b : op === '-' ? a - b : a * b;
      s.q = { txt: a + ' ' + op + ' ' + b, ans: ans };
      return s.q;
    },
    answer: function (v) {
      var s = G.math.s; if (!s || !s.q) return null;
      var ok = +v === s.q.ans;
      s.n++; if (ok) s.ok++;
      G.math.next();
      return ok;
    },
    timeLeft: function () { return Math.max(0, G.math.s.end - Date.now()); },
    over: function () { return G.math.timeLeft() <= 0; }
  };
  function mathUi() {
    var q = h('div', { class: 'mx-lbl', style: 'font-size:30px;text-align:center;font-family:monospace' });
    var st = h('div', { class: 'mx-lbl', style: 'text-align:center' });
    var inp = h('input', { class: 'mx-in', type: 'number', style: 'width:110px;text-align:center' });
    var iv = null;
    function tick() {
      var t = Math.ceil(G.math.timeLeft() / 1000);
      if (G.math.over()) {
        clearInterval(iv);
        st.textContent = T('خلص الوقت! صح ', 'Time up! Correct ') + G.math.s.ok + T(' من ', ' of ') + G.math.s.n;
        q.textContent = '🏁';
      } else st.textContent = '⏱ ' + t + T(' ث · صح: ', 's · ok: ') + G.math.s.ok;
    }
    function ask() { q.textContent = G.math.s.q.txt + ' = ?'; inp.value = ''; inp.focus(); }
    inp.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' && !G.math.over()) { G.math.answer(inp.value); ask(); }
    });
    MX.modal(T('سباق الحساب 🧮', 'Math sprint 🧮'), h('div', { class: 'mx-col' },
      h('div', { class: 'mx-lbl', style: 'text-align:center' }, T('٦٠ ثانية، أكبر عدد إجابات صح', '60 seconds, as many correct as you can')),
      st, q,
      h('div', { class: 'mx-row', style: 'justify-content:center;gap:6px' }, inp,
        h('button', { type: 'button', class: 'mx-b', onclick: function () { if (!G.math.over()) { G.math.answer(inp.value); ask(); } } }, T('✓', '✓')))));
    G.math.start(); ask(); tick(); iv = setInterval(tick, 250);
  }
  MX.addTool({ id: 'mathsprint', group: 'games', icon: '🧮', ar: 'سباق الحساب ٦٠ ثانية', en: '60-second math sprint', run: mathUi });
  MX.feature('mathsprint', 'سباق حساب ضد الساعة بأسئلة بتصعب كل ما تتقدم', 'Timed math sprint with questions that get harder as you score');
});
/* typing speed test, stroop test, team generator, pomodoro, decision picker */
window.__mx && window.__mx.module('fun3', function (MX) {
  var h = MX.h, T = MX.T;
  var F = MX.fun3 = {};

  /* ---------- typing speed ---------- */
  var SAMPLES = {
    ar: ['السرعة في الكتابة مهارة بتتعلمها بالتدريب كل يوم', 'الشمس بتشرق من الشرق وبتغرب في الغرب كل يوم', 'القراءة غذاء العقل والكتاب صديق لا يخون'],
    en: ['the quick brown fox jumps over the lazy dog', 'practice makes perfect so keep typing every day', 'a journey of a thousand miles begins with one step']
  };
  F.type = {
    s: null,
    start: function (lang) {
      var arr = SAMPLES[lang === 'en' ? 'en' : 'ar'];
      F.type.s = { target: arr[Math.floor(Math.random() * arr.length)], t0: 0 };
      return F.type.s.target;
    },
    begin: function () { if (F.type.s && !F.type.s.t0) F.type.s.t0 = Date.now(); },
    score: function (typed, target, ms) {
      var words = target.trim().split(/\s+/).length;
      var mins = Math.max(ms / 60000, 1 / 600);
      var wpm = Math.round(words * (typed.trim() === target.trim() ? 1 : typed.trim().length / Math.max(target.trim().length, 1)) / mins);
      var acc = 0, len = Math.max(typed.length, target.length, 1);
      for (var i = 0; i < len; i++) if (typed[i] === target[i]) acc++;
      return { wpm: wpm, acc: Math.round(acc / len * 100) };
    },
    finish: function (typed) {
      var s = F.type.s; if (!s) return null;
      var ms = Date.now() - (s.t0 || Date.now());
      return F.type.score(typed, s.target, ms);
    }
  };
  function typeUi() {
    var lang = 'ar';
    var target = h('div', { class: 'mx-lbl', style: 'text-align:center;font-size:17px;padding:8px;background:#222;border-radius:8px' });
    var inp = h('textarea', { class: 'mx-in', rows: '3', style: 'width:100%' });
    var out = h('div', { class: 'mx-lbl', style: 'text-align:center;min-height:24px' });
    function fresh() { target.textContent = F.type.start(lang); inp.value = ''; out.textContent = ''; }
    inp.addEventListener('input', function () { F.type.begin(); });
    MX.modal(T('اختبار سرعة الكتابة ⌨', 'Typing speed test ⌨'), h('div', { class: 'mx-col' },
      h('div', { class: 'mx-row', style: 'justify-content:center;gap:6px' },
        h('button', { type: 'button', class: 'mx-b sm', onclick: function () { lang = 'ar'; fresh(); } }, 'عربي'),
        h('button', { type: 'button', class: 'mx-b sm', onclick: function () { lang = 'en'; fresh(); } }, 'English')),
      target, inp, out,
      h('button', { type: 'button', class: 'mx-b', onclick: function () {
        var r = F.type.finish(inp.value);
        if (r) out.textContent = '⚡ ' + r.wpm + ' WPM · ' + T('دقة ', 'accuracy ') + r.acc + '%';
      } }, T('خلصت ✓', 'Done ✓'))));
    fresh();
  }

  /* ---------- stroop ---------- */
  var COLORS = [['أحمر', 'red', '#e5484d'], ['أزرق', 'blue', '#3b82f6'], ['أخضر', 'green', '#30a46c'], ['أصفر', 'yellow', '#e5a50a']];
  F.stroop = {
    s: null,
    start: function () { F.stroop.s = { ok: 0, n: 0, cur: null }; return F.stroop.next(); },
    next: function () {
      var wi = Math.floor(Math.random() * 4), ii = Math.floor(Math.random() * 4);
      var cur = { word: COLORS[wi][0], ink: COLORS[ii][2], inkName: COLORS[ii][0] };
      F.stroop.s.cur = cur;
      return cur;
    },
    answer: function (colorIdx) {
      var s = F.stroop.s; if (!s || !s.cur) return null;
      var ok = COLORS[colorIdx][2] === s.cur.ink;
      s.n++; if (ok) s.ok++;
      F.stroop.next();
      return ok;
    }
  };
  function stroopUi() {
    var word = h('div', { style: 'font-size:44px;font-weight:bold;text-align:center;min-height:60px' });
    var st = h('div', { class: 'mx-lbl', style: 'text-align:center' });
    function render() {
      var c = F.stroop.s.cur;
      word.textContent = c.word;
      word.style.color = c.ink;
      st.textContent = T('صح: ', 'Correct: ') + F.stroop.s.ok + ' / ' + F.stroop.s.n;
    }
    var row = h('div', { class: 'mx-row', style: 'justify-content:center;gap:6px;flex-wrap:wrap' });
    COLORS.forEach(function (c, i) {
      row.appendChild(h('button', { type: 'button', class: 'mx-b sm', style: 'border-bottom:3px solid ' + c[2], onclick: function () { F.stroop.answer(i); render(); } }, c[0]));
    });
    MX.modal(T('اختبار ستروب 🎨', 'Stroop test 🎨'), h('div', { class: 'mx-col' },
      h('div', { class: 'mx-lbl', style: 'text-align:center' }, T('اختار لون الحبر مش معنى الكلمة!', 'Pick the ink color, not the word meaning!')),
      word, st, row));
    F.stroop.start(); render();
  }
  MX.addTool({ id: 'stroop', group: 'games', icon: '🎨', ar: 'اختبار ستروب للتركيز', en: 'Stroop focus test', run: stroopUi });
  MX.feature('stroop', 'اختبار ستروب الشهير لقياس سرعة التركيز والانتباه', 'The famous Stroop test for focus and reaction speed');

  /* ---------- team generator ---------- */
  F.teams = {
    split: function (names, k) {
      names = names.filter(function (n) { return n && n.trim(); });
      k = Math.max(2, Math.min(names.length, k | 0 || 2));
      var pool = names.slice(), teams = [];
      for (var i = 0; i < k; i++) teams.push([]);
      for (i = pool.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = pool[i]; pool[i] = pool[j]; pool[j] = t; }
      pool.forEach(function (n, i) { teams[i % k].push(n); });
      return teams;
    }
  };
  function teamsUi() {
    var ta = h('textarea', { class: 'mx-in', rows: '5', style: 'width:100%', placeholder: T('اسم في كل سطر…', 'One name per line…') });
    var k = h('input', { class: 'mx-in', type: 'number', value: '2', min: '2', max: '10', style: 'width:60px' });
    var out = h('div', { class: 'mx-col', style: 'gap:6px' });
    MX.modal(T('مولد الفرق ⚽', 'Team generator ⚽'), h('div', { class: 'mx-col' },
      ta,
      h('div', { class: 'mx-row', style: 'justify-content:center;gap:6px;align-items:center' },
        h('span', { class: 'mx-lbl' }, T('عدد الفرق:', 'Teams:')), k,
        h('button', { type: 'button', class: 'mx-b', onclick: function () {
          out.innerHTML = '';
          var names = ta.value.split('\n');
          if (names.filter(function (n) { return n.trim(); }).length < 2) { MX.toast(T('اكتب اسمين على الأقل', 'Add at least two names')); return; }
          F.teams.split(names, +k.value).forEach(function (tm, i) {
            out.appendChild(h('div', { class: 'mx-lbl', style: 'background:#222;border-radius:8px;padding:6px;text-align:center' },
              T('فريق ', 'Team ') + (i + 1) + ': ' + tm.join('، ')));
          });
        } }, T('قسم 🎲', 'Split 🎲'))),
      out));
  }

  /* ---------- pomodoro ---------- */
  F.pomo = {
    s: null,
    start: function (workMin, breakMin) {
      F.pomo.s = { phase: 'work', end: Date.now() + (workMin || 25) * 60000, work: workMin || 25, brk: breakMin || 5, rounds: 1 };
      return F.pomo.s;
    },
    left: function (now) { return Math.max(0, F.pomo.s.end - (now || Date.now())); },
    tick: function (now) {
      var s = F.pomo.s; if (!s) return null;
      if (F.pomo.left(now) > 0) return null;
      if (s.phase === 'work') { s.phase = 'break'; s.end = (now || Date.now()) + s.brk * 60000; }
      else { s.phase = 'work'; s.end = (now || Date.now()) + s.work * 60000; s.rounds++; }
      return s.phase;
    },
    stop: function () { F.pomo.s = null; }
  };
  function pomoUi() {
    var disp = h('div', { class: 'mx-lbl', style: 'font-size:38px;font-family:monospace;text-align:center' }, '25:00');
    var st = h('div', { class: 'mx-lbl', style: 'text-align:center' });
    var iv = null;
    function fmt(ms) { var m = Math.floor(ms / 60000), s = Math.floor(ms / 1000) % 60; return (m < 10 ? '0' : '') + m + ':' + (s < 10 ? '0' : '') + s; }
    function tick() {
      if (!F.pomo.s) { clearInterval(iv); return; }
      disp.textContent = fmt(F.pomo.left());
      var sw = F.pomo.tick();
      if (sw === 'break') { st.textContent = T('وقت الراحة ☕ جولة ', 'Break time ☕ round ') + F.pomo.s.rounds; MX.toast(T('خلصت الجلسة! خد راحة ☕', 'Session done! Take a break ☕')); }
      else if (sw === 'work') { st.textContent = T('جولة ', 'Round ') + F.pomo.s.rounds + T(' · ركز! 🍅', ' · focus! 🍅'); MX.toast(T('الراحة خلصت، ارجع للشغل 🍅', 'Break over, back to focus 🍅')); }
    }
    MX.modal(T('بومودورو 🍅', 'Pomodoro 🍅'), h('div', { class: 'mx-col' },
      st, disp,
      h('div', { class: 'mx-row', style: 'justify-content:center;gap:6px' },
        h('button', { type: 'button', class: 'mx-b', onclick: function () {
          F.pomo.start(25, 5);
          st.textContent = T('جولة 1 · ركز! 🍅', 'Round 1 · focus! 🍅');
          clearInterval(iv); iv = setInterval(tick, 500); tick();
        } }, T('ابدأ ٢٥/٥', 'Start 25/5')),
        h('button', { type: 'button', class: 'mx-b sm', onclick: function () {
          F.pomo.start(50, 10);
          st.textContent = T('جولة 1 · ركز! 🍅', 'Round 1 · focus! 🍅');
          clearInterval(iv); iv = setInterval(tick, 500); tick();
        } }, T('٥٠/١٠', '50/10')),
        h('button', { type: 'button', class: 'mx-b sm', onclick: function () { F.pomo.stop(); clearInterval(iv); disp.textContent = '25:00'; st.textContent = ''; } }, T('إيقاف', 'Stop')))));
  }
  MX.addTool({ id: 'pomo', group: 'tools', icon: '🍅', ar: 'مؤقت بومودورو للمذاكرة', en: 'Pomodoro focus timer', run: pomoUi });
  MX.feature('pomo', 'مؤقت بومودورو بجلسات تركيز وراحات متتالية مع تنبيهات', 'Pomodoro timer with alternating focus sessions and breaks');

  /* ---------- decision picker ---------- */
  F.decide = {
    pick: function (opts) {
      opts = opts.filter(function (o) { return o && o.trim(); });
      if (!opts.length) return null;
      var b = new Uint32Array(1); crypto.getRandomValues(b);
      return opts[b[0] % opts.length];
    },
    shuffle: function (arr) {
      var a = arr.slice();
      for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; }
      return a;
    }
  };
  function decideUi() {
    var ta = h('textarea', { class: 'mx-in', rows: '4', style: 'width:100%', placeholder: T('اختيار في كل سطر…\nبيتزا\nكشري\nسوشي', 'One option per line…') });
    var out = h('div', { class: 'mx-lbl', style: 'font-size:24px;text-align:center;min-height:32px' });
    MX.modal(T('عجلة القرار 🎡', 'Decision wheel 🎡'), h('div', { class: 'mx-col' },
      h('div', { class: 'mx-lbl', style: 'text-align:center' }, T('محتار؟ اكتب الاختيارات وسيبها علينا', 'Torn? List the options and leave it to us')),
      ta, out,
      h('div', { class: 'mx-row', style: 'justify-content:center;gap:6px' },
        h('button', { type: 'button', class: 'mx-b', onclick: function () {
          var p = F.decide.pick(ta.value.split('\n'));
          out.textContent = p == null ? T('اكتب اختيارات الأول', 'Add options first') : '🎯 ' + p;
        } }, T('اختار 🎲', 'Pick 🎲')),
        h('button', { type: 'button', class: 'mx-b sm', onclick: function () {
          var opts = ta.value.split('\n').filter(function (o) { return o.trim(); });
          out.textContent = opts.length ? F.decide.shuffle(opts).join(' ← ') : T('اكتب اختيارات الأول', 'Add options first');
        } }, T('رتب عشوائي', 'Shuffle order')))));
  }
  MX.addTool({ id: 'decide', group: 'fun', icon: '🎡', ar: 'عجلة القرار للحيرانين', en: 'Decision wheel picker', run: decideUi });
  MX.feature('decide', 'بيختار عشوائيا بين اختياراتك لما تكون محتار', 'Picks randomly between your options when you cannot decide');
  MX.addTool({ id: 'teamrnd', group: 'fun', icon: '⚽', ar: 'تقسيم الأصحاب لفرق عشوائية', en: 'Random team generator', run: teamsUi });
MX.feature('teamrnd', 'بيقسم قائمة أسماء لفرق متوازنة عشوائيا', 'Splits a list of names into balanced random teams');
  MX.addTool({ id: 'typetestx', group: 'games', icon: '⌨', ar: 'اختبار سرعة الكتابة', en: 'Typing speed test', run: typeUi });
  MX.feature('typetestx', 'بيقيس سرعة كتابتك بالكلمات في الدقيقة والدقة بالعربي والإنجليزي', 'Measures your typing speed (WPM) and accuracy in Arabic and English');
});/* zakat calculator, loan calculator, fuel calculator, percentage calculator, reading time, random quote */
window.__mx && window.__mx.module('tools4', function (MX) {
  var h = MX.h, T = MX.T;
  var U = MX.tools4 = {};

  /* ---------- zakat ---------- */
  U.zakat = function (cash, goldG, silverG, debts) {
    cash = +cash || 0; goldG = +goldG || 0; silverG = +silverG || 0; debts = +debts || 0;
    var goldVal = goldG * 0, silverVal = silverG * 0; // values need live prices; weight tracked separately
    var total = cash + goldVal + silverVal - debts;
    var nisabG = 85; // grams of gold nisab
    return { total: +total.toFixed(2), due: +(Math.max(0, total) * 0.025).toFixed(2), nisabG: nisabG, note: true };
  };
  function zakatUi() {
    var cash = h('input', { class: 'mx-in', type: 'number', placeholder: T('كاش ومدخرات', 'Cash & savings') });
    var gold = h('input', { class: 'mx-in', type: 'number', placeholder: T('قيمة الذهب', 'Gold value') });
    var silver = h('input', { class: 'mx-in', type: 'number', placeholder: T('قيمة الفضة', 'Silver value') });
    var debts = h('input', { class: 'mx-in', type: 'number', placeholder: T('ديون عليك', 'Debts you owe') });
    var out = h('div', { class: 'mx-lbl', style: 'text-align:center;min-height:24px' });
    function go() {
      var total = (+cash.value || 0) + (+gold.value || 0) + (+silver.value || 0) - (+debts.value || 0);
      var due = Math.max(0, total) * 0.025;
      out.textContent = T('الوعاء: ', 'Base: ') + (+total.toFixed(2)).toLocaleString('en') + T(' · الزكاة (٢.٥٪): ', ' · Zakat (2.5%): ') + (+due.toFixed(2)).toLocaleString('en');
    }
    [cash, gold, silver, debts].forEach(function (i) { i.addEventListener('input', go); });
    MX.modal(T('حاسبة الزكاة 🕌', 'Zakat calculator 🕌'), h('div', { class: 'mx-col' },
      h('div', { class: 'mx-lbl' }, T('الزكاة ٢.٥٪ من الوعاء بعد خصم الديون. النصاب = قيمة ٨٥ جرام ذهب، تأكد من بلوغه.', 'Zakat is 2.5% of the base after debts. Nisab = value of 85g of gold; make sure you reach it.')),
      cash, gold, silver, debts, out));
  }

  /* ---------- loan ---------- */
  U.loan = function (principal, annualPct, months) {
    principal = +principal || 0; annualPct = +annualPct || 0; months = Math.max(1, months | 0 || 1);
    var r = annualPct / 1200;
    var pay = r === 0 ? principal / months : principal * r / (1 - Math.pow(1 + r, -months));
    var total = pay * months;
    return { monthly: +pay.toFixed(2), total: +total.toFixed(2), interest: +(total - principal).toFixed(2) };
  };
  function loanUi() {
    var p = h('input', { class: 'mx-in', type: 'number', placeholder: T('المبلغ', 'Amount') });
    var pct = h('input', { class: 'mx-in', type: 'number', placeholder: T('الفايدة السنوية ٪', 'Annual rate %') });
    var m = h('input', { class: 'mx-in', type: 'number', placeholder: T('عدد الشهور', 'Months') });
    var out = h('div', { class: 'mx-lbl', style: 'text-align:center;min-height:24px' });
    function go() {
      if (!p.value || !m.value) { out.textContent = ''; return; }
      var r = U.loan(p.value, pct.value, m.value);
      out.textContent = T('القسط: ', 'Monthly: ') + r.monthly.toLocaleString('en') + T(' · الإجمالي: ', ' · Total: ') + r.total.toLocaleString('en') + T(' · الفايدة: ', ' · Interest: ') + r.interest.toLocaleString('en');
    }
    [p, pct, m].forEach(function (i) { i.addEventListener('input', go); });
    MX.modal(T('حاسبة القروض 🏦', 'Loan calculator 🏦'), h('div', { class: 'mx-col' }, p, pct, m, out));
  }
  MX.addTool({ id: 'loancalc', group: 'tools', icon: '🏦', ar: 'حاسبة أقساط القروض', en: 'Loan installment calculator', run: loanUi });
  MX.feature('loancalc', 'بيحسب القسط الشهري وإجمالي الفايدة لأي قرض', 'Calculates monthly installments and total interest for any loan');

  /* ---------- fuel ---------- */
  U.fuel = function (km, liters, price) {
    km = +km || 0; liters = +liters || 0; price = +price || 0;
    return {
      per100: liters > 0 && km > 0 ? +(liters / km * 100).toFixed(2) : null,
      cost: +(liters * price).toFixed(2),
      perKm: km > 0 ? +(liters * price / km).toFixed(3) : null
    };
  };
  function fuelUi() {
    var km = h('input', { class: 'mx-in', type: 'number', placeholder: T('كيلومترات', 'Kilometers') });
    var l = h('input', { class: 'mx-in', type: 'number', placeholder: T('لترات', 'Liters') });
    var pr = h('input', { class: 'mx-in', type: 'number', placeholder: T('سعر اللتر', 'Price per liter') });
    var out = h('div', { class: 'mx-lbl', style: 'text-align:center;min-height:24px' });
    function go() {
      if (!km.value || !l.value) { out.textContent = ''; return; }
      var r = U.fuel(km.value, l.value, pr.value);
      out.textContent = T('الاستهلاك: ', 'Consumption: ') + r.per100 + T(' لتر/١٠٠كم', ' L/100km') + (pr.value ? T(' · التكلفة: ', ' · Cost: ') + r.cost + T(' · للكم: ', ' · per km: ') + r.perKm : '');
    }
    [km, l, pr].forEach(function (i) { i.addEventListener('input', go); });
    MX.modal(T('حاسبة البنزين ⛽', 'Fuel calculator ⛽'), h('div', { class: 'mx-col' }, km, l, pr, out));
  }

  /* ---------- percentage ---------- */
  U.pct = {
    of: function (p, v) { return +((+p || 0) * (+v || 0) / 100).toFixed(4); },
    what: function (part, whole) { return whole ? +((+part) / (+whole) * 100).toFixed(2) : null; },
    change: function (from, to) { return from ? +(((+to) - (+from)) / (+from) * 100).toFixed(2) : null; }
  };
  function pctUi() {
    var a = h('input', { class: 'mx-in', type: 'number', placeholder: '٪' });
    var b = h('input', { class: 'mx-in', type: 'number', placeholder: T('من', 'of') });
    var c = h('input', { class: 'mx-in', type: 'number', placeholder: T('الجزء', 'part') });
    var d = h('input', { class: 'mx-in', type: 'number', placeholder: T('الكل', 'whole') });
    var e = h('input', { class: 'mx-in', type: 'number', placeholder: T('من قيمة', 'from') });
    var f = h('input', { class: 'mx-in', type: 'number', placeholder: T('إلى قيمة', 'to') });
    var o1 = h('div', { class: 'mx-lbl', style: 'text-align:center' });
    var o2 = h('div', { class: 'mx-lbl', style: 'text-align:center' });
    var o3 = h('div', { class: 'mx-lbl', style: 'text-align:center' });
    function go() {
      o1.textContent = a.value && b.value ? a.value + '% ' + T('من', 'of') + ' ' + b.value + ' = ' + U.pct.of(a.value, b.value) : '';
      o2.textContent = c.value && d.value ? c.value + ' ' + T('هي', 'is') + ' ' + U.pct.what(c.value, d.value) + '% ' + T('من', 'of') + ' ' + d.value : '';
      o3.textContent = e.value && f.value ? T('التغير: ', 'Change: ') + U.pct.change(e.value, f.value) + '%' : '';
    }
    [a, b, c, d, e, f].forEach(function (i) { i.addEventListener('input', go); });
    MX.modal(T('حاسبة النسب ％', 'Percentage calculator ％'), h('div', { class: 'mx-col' },
      h('div', { class: 'mx-row', style: 'gap:6px;justify-content:center' }, a, b), o1,
      h('div', { class: 'mx-row', style: 'gap:6px;justify-content:center' }, c, d), o2,
      h('div', { class: 'mx-row', style: 'gap:6px;justify-content:center' }, e, f), o3));
  }
  MX.addTool({ id: 'pct', group: 'tools', icon: '％', ar: 'حاسبة النسب المئوية', en: 'Percentage calculator', run: pctUi });
  MX.feature('pct', 'بيحسب النسب المئوية بثلاث طرق: نسبة من رقم ونسبة جزء من كل ونسبة التغير', 'Three-way percentage calculator: percent of, part of whole, percent change');

  /* ---------- reading time ---------- */
  U.readTime = function (text, wpm) {
    var words = (String(text).trim().match(/\S+/g) || []).length;
    var mins = words / (wpm || 200);
    return { words: words, mins: mins < 1 ? Math.ceil(mins * 60) + 's' : Math.ceil(mins) + 'm', raw: mins };
  };
  function readUi() {
    var ta = h('textarea', { class: 'mx-in', rows: '6', style: 'width:100%', placeholder: T('الصق النص…', 'Paste the text…') });
    var out = h('div', { class: 'mx-lbl', style: 'text-align:center;min-height:24px' });
    ta.addEventListener('input', function () {
      var r = U.readTime(ta.value);
      out.textContent = r.words ? r.words + ' ' + T('كلمة · وقت القراءة ≈ ', 'words · read time ≈ ') + r.mins.replace('s', T(' ثانية', 's')).replace('m', T(' دقيقة', ' min')) : '';
    });
    MX.modal(T('وقت القراءة 📖', 'Reading time 📖'), h('div', { class: 'mx-col' },
      h('div', { class: 'mx-lbl' }, T('بيقدر وقت قراءة أي نص (٢٠٠ كلمة في الدقيقة)', 'Estimates reading time for any text (200 wpm)')),
      ta, out));
  }
  MX.addTool({ id: 'readtime', group: 'tools', icon: '📖', ar: 'حاسبة وقت القراءة', en: 'Reading time estimator', run: readUi });
  MX.feature('readtime', 'بيقدر وقت قراءة أي نص قبل ما تبعته أو تقراه', 'Estimates how long any text takes to read');

  /* ---------- daily quote ---------- */
  var QUOTES = [
    ['من جد وجد ومن زرع حصد', 'Who strives shall find, who sows shall reap'],
    ['العلم نور والجهل ظلام', 'Knowledge is light, ignorance is darkness'],
    ['الصبر مفتاح الفرج', 'Patience is the key to relief'],
    ['خير الكلام ما قل ودل', 'The best speech is brief and meaningful'],
    ['الوقت كالسيف إن لم تقطعه قطعك', 'Time is a sword: cut it or it cuts you'],
    ['الصديق وقت الضيق', 'A friend in need is a friend indeed'],
    ['العصفور في اليد خير من عشرة على الشجرة', 'A bird in hand is worth ten on the tree'],
    ['الجار قبل الدار', 'Choose the neighbor before the house'],
    ['درهم وقاية خير من قنطار علاج', 'An ounce of prevention beats a pound of cure'],
    ['الطيور على أشكالها تقع', 'Birds of a feather flock together'],
    ['إذا كان الكلام من فضة فالسكوت من ذهب', 'If speech is silver, silence is gold'],
    ['القناعة كنز لا يفنى', 'Contentment is an endless treasure']
  ];
  U.quote = function (dayIndex) {
    var d = dayIndex != null ? dayIndex : Math.floor(Date.now() / 86400000);
    return QUOTES[d % QUOTES.length];
  };
  function quoteUi() {
    var q = U.quote();
    var out = h('div', { class: 'mx-lbl', style: 'text-align:center;font-size:19px;padding:12px;background:#222;border-radius:10px' }, '“' + q[0] + '”');
    MX.modal(T('حكمة اليوم 🌅', 'Quote of the day 🌅'), h('div', { class: 'mx-col' },
      out,
      h('div', { class: 'mx-row', style: 'justify-content:center;gap:6px' },
        h('button', { type: 'button', class: 'mx-b sm', onclick: function () {
          var r = QUOTES[Math.floor(Math.random() * QUOTES.length)];
          out.textContent = '“' + r[0] + '”';
        } }, T('واحدة تانية 🎲', 'Another 🎲')),
        h('button', { type: 'button', class: 'mx-b sm', onclick: function () { MX.insert(out.textContent.replace(/[“”]/g, '')); MX.toast(T('اتنسخ للرسالة', 'Copied to message')); } }, T('ابعتها', 'Send it')))));
  }
  MX.addTool({ id: 'quote', group: 'fun', icon: '🌅', ar: 'حكمة اليوم', en: 'Quote of the day', run: quoteUi });
  MX.feature('quote', 'حكمة جديدة كل يوم من الأمثلة الشعبية مع إمكانية إرسالها', 'A daily folk wisdom quote you can send to friends');
  MX.addTool({ id: 'zakatc', group: 'tools', icon: '🕌', ar: 'حاسبة الزكاة', en: 'Zakat calculator', run: zakatUi });
MX.feature('zakatc', 'بيحسب زكاة المال ٢.٥٪ بعد جمع الأصول وخصم الديون', 'Calculates 2.5% zakat on assets after deducting debts');
  MX.addTool({ id: 'fuelc', group: 'tools', icon: '⛽', ar: 'حاسبة استهلاك البنزين', en: 'Fuel consumption calculator', run: fuelUi });
MX.feature('fuelc', 'بيحسب استهلاك عربيتك للبنزين وتكلفة الكيلومتر', 'Calculates your car fuel consumption and cost per kilometer');
});/* BMI, ideal weight, water intake, pace calculator, sleep calculator */
window.__mx && window.__mx.module('health', function (MX) {
  var h = MX.h, T = MX.T;
  var U = MX.health = {};

  /* ---------- BMI ---------- */
  U.bmi = function (kg, cm) {
    kg = +kg || 0; cm = +cm || 0;
    if (!kg || !cm) return null;
    var m = cm / 100, v = +(kg / (m * m)).toFixed(1);
    var cat = v < 18.5 ? 0 : v < 25 ? 1 : v < 30 ? 2 : 3;
    return { bmi: v, cat: cat };
  };
  U.bmiLabel = function (cat) {
    return [T('نحافة', 'Underweight'), T('طبيعي ✅', 'Normal ✅'), T('وزن زايد', 'Overweight'), T('سمنة', 'Obese')][cat];
  };
  function bmiUi() {
    var kg = h('input', { class: 'mx-in', type: 'number', placeholder: T('الوزن كجم', 'Weight kg') });
    var cm = h('input', { class: 'mx-in', type: 'number', placeholder: T('الطول سم', 'Height cm') });
    var out = h('div', { class: 'mx-lbl', style: 'text-align:center;font-size:19px;min-height:26px' });
    function go() {
      var r = U.bmi(kg.value, cm.value);
      out.textContent = r ? 'BMI = ' + r.bmi + ' · ' + U.bmiLabel(r.cat) : '';
    }
    [kg, cm].forEach(function (i) { i.addEventListener('input', go); });
    MX.modal(T('حاسبة BMI ⚖️', 'BMI calculator ⚖️'), h('div', { class: 'mx-col' }, kg, cm, out));
  }

  /* ---------- ideal weight ---------- */
  U.idealW = function (cm, male) {
    cm = +cm || 0;
    if (cm < 100) return null;
    var inch = cm / 2.54;
    var base = male === false ? 45.5 : 50;
    return +(base + 2.3 * (inch - 60)).toFixed(1);
  };
  function idealUi() {
    var cm = h('input', { class: 'mx-in', type: 'number', placeholder: T('الطول سم', 'Height cm') });
    var male = h('select', { class: 'mx-in', style: 'width:110px' },
      h('option', { value: 'm' }, T('ولد', 'Male')), h('option', { value: 'f' }, T('بنت', 'Female')));
    var out = h('div', { class: 'mx-lbl', style: 'text-align:center;min-height:24px' });
    function go() {
      var w = U.idealW(cm.value, male.value === 'm');
      out.textContent = w ? T('الوزن المثالي ≈ ', 'Ideal weight ≈ ') + w + T(' كجم', ' kg') : '';
    }
    cm.addEventListener('input', go); male.addEventListener('change', go);
    MX.modal(T('الوزن المثالي 🎯', 'Ideal weight 🎯'), h('div', { class: 'mx-col' },
      h('div', { class: 'mx-lbl' }, T('معادلة Devine التقريبية', 'The Devine formula estimate')),
      cm, male, out));
  }

  /* ---------- water ---------- */
  U.water = function (kg, activeMin) {
    kg = +kg || 0; activeMin = +activeMin || 0;
    if (!kg) return null;
    var ml = kg * 33 + activeMin * 12;
    return { ml: ml, liters: +(ml / 1000).toFixed(1), cups: Math.round(ml / 250) };
  };
  function waterUi() {
    var kg = h('input', { class: 'mx-in', type: 'number', placeholder: T('الوزن كجم', 'Weight kg') });
    var act = h('input', { class: 'mx-in', type: 'number', placeholder: T('دقائق رياضة يوميا', 'Daily exercise min') });
    var out = h('div', { class: 'mx-lbl', style: 'text-align:center;font-size:19px;min-height:26px' });
    function go() {
      var r = U.water(kg.value, act.value);
      out.textContent = r ? '💧 ' + r.liters + T(' لتر يوميا ≈ ', ' L daily ≈ ') + r.cups + T(' كوباية', ' cups') : '';
    }
    [kg, act].forEach(function (i) { i.addEventListener('input', go); });
    MX.modal(T('احتياجك من المية 💧', 'Water intake 💧'), h('div', { class: 'mx-col' }, kg, act, out));
  }

  /* ---------- pace ---------- */
  U.pace = function (km, mins) {
    km = +km || 0; mins = +mins || 0;
    if (!km || !mins) return null;
    var p = mins / km;
    var pm = Math.floor(p), ps = Math.round((p - pm) * 60);
    return { perKm: pm + ':' + (ps < 10 ? '0' : '') + ps, speed: +(km / (mins / 60)).toFixed(1) };
  };
  U.paceTime = function (km, perKmMin) {
    return +(km * perKmMin).toFixed(1);
  };
  function paceUi() {
    var km = h('input', { class: 'mx-in', type: 'number', placeholder: T('مسافة كم', 'Distance km') });
    var mins = h('input', { class: 'mx-in', type: 'number', placeholder: T('الوقت بالدقائق', 'Time in minutes') });
    var out = h('div', { class: 'mx-lbl', style: 'text-align:center;min-height:24px' });
    function go() {
      var r = U.pace(km.value, mins.value);
      out.textContent = r ? '🏃 ' + r.perKm + T(' دقيقة/كم · سرعتك ', ' min/km · speed ') + r.speed + T(' كم/س', ' km/h') : '';
    }
    [km, mins].forEach(function (i) { i.addEventListener('input', go); });
    MX.modal(T('حاسبة الجري 🏃', 'Running pace 🏃'), h('div', { class: 'mx-col' }, km, mins, out));
  }

  /* ---------- sleep ---------- */
  U.sleep = function (wakeHour, wakeMin) {
    wakeHour = +wakeHour || 0; wakeMin = +wakeMin || 0;
    var wake = wakeHour * 60 + wakeMin, times = [];
    for (var c = 6; c >= 4; c--) {
      var bed = (wake - c * 90 - 15 + 1440) % 1440;
      var hh = Math.floor(bed / 60), mm = bed % 60;
      times.push((hh < 10 ? '0' : '') + hh + ':' + (mm < 10 ? '0' : '') + mm);
    }
    return times;
  };
  function sleepUi() {
    var hh = h('input', { class: 'mx-in', type: 'number', value: '7', min: '0', max: '23', style: 'width:70px' });
    var mm = h('input', { class: 'mx-in', type: 'number', value: '0', min: '0', max: '59', style: 'width:70px' });
    var out = h('div', { class: 'mx-col', style: 'gap:4px' });
    function go() {
      out.innerHTML = '';
      U.sleep(hh.value, mm.value).forEach(function (t, i) {
        out.appendChild(h('div', { class: 'mx-lbl', style: 'text-align:center;background:#222;border-radius:8px;padding:5px' },
          t + '  (' + (6 - i) + T(' دورات نوم', ' sleep cycles') + ')'));
      });
    }
    [hh, mm].forEach(function (i) { i.addEventListener('input', go); });
    MX.modal(T('حاسبة النوم 😴', 'Sleep calculator 😴'), h('div', { class: 'mx-col' },
      h('div', { class: 'mx-lbl', style: 'text-align:center' }, T('هتصحى الساعة كام؟ النوم بيتقسم لدورات ٩٠ دقيقة، الصحيان بين دورتين بيخلك أريح', 'When do you wake up? Sleep runs in 90-minute cycles; waking between cycles feels better')),
      h('div', { class: 'mx-row', style: 'justify-content:center;gap:6px' }, hh, mm), out));
    go();
  }
  MX.addTool({ id: 'sleepcalc', group: 'tools', icon: '😴', ar: 'حاسبة مواعيد النوم', en: 'Sleep cycle calculator', run: sleepUi });
  MX.feature('sleepcalc', 'بيقولك تنام الساعة كام عشان تصحى نشيط حسب دورات النوم', 'Tells you when to sleep to wake up refreshed based on sleep cycles');
  MX.addTool({ id: 'bmic', group: 'tools', icon: '⚖️', ar: 'حاسبة كتلة الجسم BMI', en: 'BMI calculator', run: bmiUi });
MX.feature('bmic', 'بيحسب مؤشر كتلة الجسم ويقولك فئتك', 'Calculates body mass index and tells your category');
  MX.addTool({ id: 'idealwc', group: 'tools', icon: '🎯', ar: 'حاسبة الوزن المثالي', en: 'Ideal weight calculator', run: idealUi });
MX.feature('idealwc', 'بيقدر وزنك المثالي حسب طولك', 'Estimates your ideal weight from your height');
  MX.addTool({ id: 'waterc', group: 'tools', icon: '💧', ar: 'حاسبة شرب المية اليومية', en: 'Daily water calculator', run: waterUi });
MX.feature('waterc', 'بيحسب احتياجك اليومي من المية حسب وزنك ونشاطك', 'Calculates your daily water needs from weight and activity');
  MX.addTool({ id: 'pacec', group: 'tools', icon: '🏃', ar: 'حاسبة سرعة الجري', en: 'Running pace calculator', run: paceUi });
MX.feature('pacec', 'بيحسب سرعتك في الجري بالدقيقة لكل كيلومتر', 'Calculates your running pace per kilometer and speed');
});/* fancy unicode text, kaomoji picker, text repeater, numeral converter, emoji stats */
window.__mx && window.__mx.module('text2', function (MX) {
  var h = MX.h, T = MX.T;
  var U = MX.text2 = {};

  /* ---------- fancy text ---------- */
  function mapRange(lower, upper, targetLower, targetUpper) {
    var m = {};
    for (var c = lower; c <= upper; c++) m[String.fromCharCode(c)] = String.fromCodePoint(targetLower + (c - lower));
    for (c = 65; c <= 90; c++) m[String.fromCharCode(c)] = String.fromCodePoint(targetUpper + (c - 65));
    return m;
  }
  var STYLES = {
    bold: mapRange(97, 122, 0x1D41E, 0x1D41E - 97 + 65),
    italic: mapRange(97, 122, 0x1D452, 0x1D452 - 97 + 65),
    mono: mapRange(97, 122, 0x1D68A, 0x1D68A - 97 + 65),
    double: mapRange(97, 122, 0x1D556, 0x1D556 - 97 + 65),
    script: mapRange(97, 122, 0x1D4EA, 0x1D4EA - 97 + 65)
  };
  U.fancy = function (text, style) {
    var m = STYLES[style];
    if (!m) return null;
    return Array.from(text).map(function (c) { return m[c] || c; }).join('');
  };
  U.fancyStyles = Object.keys(STYLES);
  function fancyUi() {
    var inp = h('input', { class: 'mx-in', placeholder: 'hello world' });
    var out = h('div', { class: 'mx-col', style: 'gap:6px;max-height:34vh;overflow:auto' });
    function go() {
      out.innerHTML = '';
      if (!inp.value.trim()) return;
      U.fancyStyles.forEach(function (s) {
        out.appendChild(h('button', { type: 'button', class: 'mx-b sm', style: 'text-align:start', onclick: function () { MX.insert(U.fancy(inp.value, s)); MX.toast(T('اتنسخ للرسالة', 'Copied to message')); } }, U.fancy(inp.value, s)));
      });
    }
    inp.addEventListener('input', go);
    MX.modal(T('زخرفة إنجليزي 🅱', 'Fancy text 🅱'), h('div', { class: 'mx-col' },
      h('div', { class: 'mx-lbl' }, T('للحروف الإنجليزية بس', 'English letters only')),
      inp, out));
  }
  MX.addTool({ id: 'fancy', group: 'fun', icon: '🅱', ar: 'زخرفة النص الإنجليزي', en: 'Fancy unicode text', run: fancyUi });
  MX.feature('fancy', 'بيحول الإنجليزي لأشكال مزخرفة: عريض ومائل ومونو ومزدوج', 'Transforms English text into bold, italic, mono and double-struck styles');

  /* ---------- kaomoji ---------- */
  var KAO = {
    happy: ['(◕‿◕)', '(^_^)', '(≧◡≦)', '(ﾉ◕ヮ◕)ﾉ*:・ﾟ✧', '＼(＾▽＾)／', '(¬‿¬)'],
    sad: ['(T_T)', '(;_;)', '(︶︹︺)', '(╥﹏╥)', '(-_-)', '(._.)'],
    love: ['(♥‿♥)', '(◍•ᴗ•◍)❤', '(っ◕‿◕)っ♡', '(˘︶˘).｡.:*♡'],
    cool: ['(⌐■_■)', '(•_•)>⌐■-■', '(¬‿¬)っ', '(☞ﾟヮﾟ)☞'],
    shrug: ['¯\\_(ツ)_/¯', '┐(´ー`)┌', '╮(︶▽︶)╭'],
    angry: ['(╬◣д◢)', '(ノಠ益益ಠ)ノ彡┻━┻', '(ง\'̀-\'́)ง']
  };
  U.kaomoji = function (cat) { return KAO[cat] || []; };
  U.kaoCats = Object.keys(KAO);
  function kaoUi() {
    var out = h('div', { class: 'mx-col', style: 'gap:6px;max-height:34vh;overflow:auto' });
    var tabs = h('div', { class: 'mx-row', style: 'gap:4px;flex-wrap:wrap;justify-content:center' });
    var names = { happy: ['سعيد 😄', 'Happy 😄'], sad: ['زعل 😢', 'Sad 😢'], love: ['حب ❤', 'Love ❤'], cool: ['كول 😎', 'Cool 😎'], shrug: ['مش عارف 🤷', 'Shrug 🤷'], angry: ['غضبان 😠', 'Angry 😠'] };
    function show(cat) {
      out.innerHTML = '';
      U.kaomoji(cat).forEach(function (k) {
        out.appendChild(h('button', { type: 'button', class: 'mx-b sm', style: 'text-align:center;font-size:15px', onclick: function () { MX.insert(k); MX.toast(T('اتنسخ للرسالة', 'Copied to message')); } }, k));
      });
    }
    U.kaoCats.forEach(function (c) {
      tabs.appendChild(h('button', { type: 'button', class: 'mx-b sm', onclick: function () { show(c); } }, T(names[c][0], names[c][1])));
    });
    MX.modal(T('كاوموجي (◕‿◕)', 'Kaomoji (◕‿◕)'), h('div', { class: 'mx-col' }, tabs, out));
    show('happy');
  }
  MX.addTool({ id: 'kaolib', group: 'fun', icon: '(◕‿◕)', ar: 'كاوموجي ياباني للرسائل', en: 'Japanese kaomoji picker', run: kaoUi });
  MX.feature('kaolib', 'مكتبة كاوموجي يابانية مرتبة بالمود للرسائل', 'A mood-sorted Japanese kaomoji library for your messages');

  /* ---------- text repeater ---------- */
  U.repeat = function (text, n, sep) {
    n = Math.max(1, Math.min(50, n | 0 || 1));
    var parts = [];
    for (var i = 0; i < n; i++) parts.push(text);
    var out = parts.join(sep == null ? ' ' : sep);
    return out.length > 5000 ? out.slice(0, 5000) : out;
  };
  function repeatUi() {
    var inp = h('input', { class: 'mx-in', placeholder: T('النص…', 'Text…') });
    var n = h('input', { class: 'mx-in', type: 'number', value: '5', min: '1', max: '50', style: 'width:70px' });
    var out = h('div', { class: 'mx-lbl', style: 'word-break:break-all;max-height:20vh;overflow:auto;text-align:center' });
    MX.modal(T('مكرر النصوص 🔁', 'Text repeater 🔁'), h('div', { class: 'mx-col' },
      inp,
      h('div', { class: 'mx-row', style: 'justify-content:center;gap:6px' }, n,
        h('button', { type: 'button', class: 'mx-b', onclick: function () { out.textContent = U.repeat(inp.value, +n.value, ' '); } }, T('كرر', 'Repeat')),
        h('button', { type: 'button', class: 'mx-b sm', onclick: function () {
          var r = U.repeat(inp.value, +n.value, ' ');
          if (r.trim()) { MX.insert(r); MX.toast(T('اتنسخ للرسالة', 'Copied to message')); }
        } }, T('للرسالة', 'To message'))),
      out));
  }

  /* ---------- numeral converter ---------- */
  var AR_DIGITS = '٠١٢٣٤٥٦٧٨٩';
  U.toArabicDigits = function (s) { return String(s).replace(/[0-9]/g, function (d) { return AR_DIGITS[+d]; }); };
  U.toWesternDigits = function (s) { return String(s).replace(/[٠-٩]/g, function (d) { return String(AR_DIGITS.indexOf(d)); }); };
  var ROMAN = [[1000, 'M'], [900, 'CM'], [500, 'D'], [400, 'CD'], [100, 'C'], [90, 'XC'], [50, 'L'], [40, 'XL'], [10, 'X'], [9, 'IX'], [5, 'V'], [4, 'IV'], [1, 'I']];
  U.toRoman = function (n) {
    n = n | 0;
    if (n < 1 || n > 3999) return null;
    var out = '';
    ROMAN.forEach(function (r) { while (n >= r[0]) { out += r[1]; n -= r[0]; } });
    return out;
  };
  U.fromRoman = function (s) {
    var vals = { I: 1, V: 5, X: 10, L: 50, C: 100, D: 500, M: 1000 };
    var n = 0, prev = 0;
    s = String(s).toUpperCase().trim();
    if (!/^[IVXLCDM]+$/.test(s)) return null;
    for (var i = s.length - 1; i >= 0; i--) {
      var v = vals[s[i]];
      if (v < prev) n -= v; else { n += v; prev = v; }
    }
    return n;
  };
  function numUi() {
    var inp = h('input', { class: 'mx-in', placeholder: '123 أو XIV' });
    var out = h('div', { class: 'mx-lbl', style: 'text-align:center;min-height:24px;font-size:18px;user-select:all' });
    MX.modal(T('محول الأرقام ١٢٣', 'Number converter 123'), h('div', { class: 'mx-col' },
      inp, out,
      h('div', { class: 'mx-row', style: 'justify-content:center;gap:6px;flex-wrap:wrap' },
        h('button', { type: 'button', class: 'mx-b sm', onclick: function () { out.textContent = U.toArabicDigits(inp.value); } }, T('لأرقام عربية ١٢٣', 'To Arabic digits ١٢٣')),
        h('button', { type: 'button', class: 'mx-b sm', onclick: function () { out.textContent = U.toWesternDigits(inp.value); } }, T('لأرقام إنجليزية 123', 'To Western digits 123')),
        h('button', { type: 'button', class: 'mx-b sm', onclick: function () { var r = U.toRoman(+inp.value); out.textContent = r || T('رقم من ١ لـ ٣٩٩٩', 'Number 1-3999'); } }, T('لروماني IV', 'To Roman IV')),
        h('button', { type: 'button', class: 'mx-b sm', onclick: function () { var r = U.fromRoman(inp.value); out.textContent = r == null ? T('روماني غير صالح', 'Invalid Roman') : String(r); } }, T('من روماني', 'From Roman')))));
  }
  MX.addTool({ id: 'numconv', group: 'tools', icon: '١٢٣', ar: 'محول الأرقام عربي وإنجليزي وروماني', en: 'Arabic/Western/Roman numeral converter', run: numUi });
  MX.feature('numconv', 'بيحول الأرقام بين العربية ١٢٣ والإنجليزية 123 والرومانية IV', 'Converts numbers between Arabic-Indic, Western and Roman numerals');

  /* ---------- emoji stats ---------- */
  U.emojiStats = function (text) {
    var re = /\p{Extended_Pictographic}/gu;
    var found = String(text).match(re) || [];
    var counts = {};
    found.forEach(function (e) { counts[e] = (counts[e] || 0) + 1; });
    var top = Object.keys(counts).sort(function (a, b) { return counts[b] - counts[a]; }).slice(0, 5);
    return { total: found.length, unique: Object.keys(counts).length, top: top.map(function (e) { return { e: e, n: counts[e] }; }) };
  };
  function emoUi() {
    var ta = h('textarea', { class: 'mx-in', rows: '4', style: 'width:100%', placeholder: T('الصق رسالة مليانة إيموجي… 😂🔥❤', 'Paste a message full of emoji… 😂🔥❤') });
    var out = h('div', { class: 'mx-col', style: 'gap:4px' });
    ta.addEventListener('input', function () {
      var r = U.emojiStats(ta.value);
      out.innerHTML = '';
      if (!r.total) return;
      out.appendChild(h('div', { class: 'mx-lbl', style: 'text-align:center' }, r.total + T(' إيموجي · ', ' emoji · ') + r.unique + T(' مختلف', ' unique')));
      r.top.forEach(function (t) {
        out.appendChild(h('div', { class: 'mx-lbl', style: 'text-align:center;font-size:17px' }, t.e + ' × ' + t.n));
      });
    });
    MX.modal(T('إحصائيات الإيموجي 📊', 'Emoji stats 📊'), h('div', { class: 'mx-col' }, ta, out));
  }
  MX.addTool({ id: 'emojistats', group: 'fun', icon: '📊', ar: 'إحصائيات الإيموجي في النص', en: 'Emoji statistics for text', run: emoUi });
  MX.feature('emojistats', 'بيعد الإيموجي في أي نص ويطلع الأكثر استخداما', 'Counts emoji in any text and ranks the most used');
  MX.addTool({ id: 'repeatx', group: 'fun', icon: '🔁', ar: 'مكرر النصوص', en: 'Text repeater', run: repeatUi });
MX.feature('repeatx', 'بيكرر أي نص لحد ٥٠ مرة بأمان', 'Repeats any text up to 50 times safely');
});/* batch 30: password meter, case converter, url codec, base64, html entities, json formatter, text diff, lorem generator, random picker, stopwatch, countdown, data-unit converter */
window.__mx && window.__mx.module('batch30', function (MX) {
  var h = MX.h, T = MX.T;

  /* ---------- password strength meter ---------- */
  function pwScore(p) {
    var s = 0;
    if (p.length >= 8) s++; if (p.length >= 12) s++; if (p.length >= 16) s++;
    if (/[a-z]/.test(p) && /[A-Z]/.test(p)) s++;
    if (/\d/.test(p)) s++;
    if (/[^a-zA-Z0-9]/.test(p)) s++;
    if (/(.)\1{2,}/.test(p)) s--;
    if (/^(password|123456|qwerty)/i.test(p)) s = 0;
    return Math.max(0, Math.min(6, s));
  }
  function pwUi() {
    var inp = h('input', { class: 'mx-in', type: 'text', placeholder: '••••••••', dir: 'ltr' });
    var bar = h('div', { style: 'height:10px;border-radius:6px;background:#444;transition:all .2s;width:0%' });
    var lbl = h('div', { class: 'mx-lbl' }, '—');
    function go() {
      var s = pwScore(inp.value);
      var names = [['ضعيفة جدا', 'Very weak'], ['ضعيفة', 'Weak'], ['ضعيفة', 'Weak'], ['وسط', 'Fair'], ['كويسة', 'Good'], ['قوية', 'Strong'], ['قوية جدا', 'Very strong']];
      var cols = ['#e74c3c', '#e74c3c', '#e67e22', '#f1c40f', '#2ecc71', '#2ecc71', '#27ae60'];
      bar.style.width = (inp.value ? (s + 1) / 7 * 100 : 0) + '%';
      bar.style.background = cols[s];
      lbl.textContent = inp.value ? T(names[s][0], names[s][1]) + ' · ' + inp.value.length : '—';
    }
    inp.addEventListener('input', go);
    MX.modal(T('قوة الباسورد 🔐', 'Password strength 🔐'), h('div', { class: 'mx-col' }, inp, bar, lbl));
  }
  MX.addTool({ id: 'passmeter', group: 'tools', icon: '🔐', ar: 'مقياس قوة الباسورد', en: 'Password strength meter', run: pwUi });
  MX.feature('passmeter', 'بيقيس قوة أي باسورد: الطول والتنويع والتكرار', 'Measures password strength: length, variety and repetition');

  /* ---------- case converter ---------- */
  function caseUi() {
    var inp = h('textarea', { class: 'mx-in', rows: '3', dir: 'auto' });
    var out = h('div', { class: 'mx-col', style: 'gap:6px' });
    var modes = [
      ['UPPER', function (s) { return s.toUpperCase(); }],
      ['lower', function (s) { return s.toLowerCase(); }],
      ['Title', function (s) { return s.replace(/\w\S*/g, function (w) { return w[0].toUpperCase() + w.slice(1).toLowerCase(); }); }],
      ['camelCase', function (s) { return s.toLowerCase().replace(/[^a-zA-Z0-9]+(.)/g, function (m, c) { return c.toUpperCase(); }); }],
      ['snake_case', function (s) { return s.trim().toLowerCase().replace(/[^a-zA-Z0-9]+/g, '_'); }],
      ['kebab-case', function (s) { return s.trim().toLowerCase().replace(/[^a-zA-Z0-9]+/g, '-'); }],
      ['aLtErNaTe', function (s) { var r = '', u = false; for (var i = 0; i < s.length; i++) { var c = s[i]; if (/[a-zA-Z]/.test(c)) { r += u ? c.toUpperCase() : c.toLowerCase(); u = !u; } else r += c; } return r; }]
    ];
    function go() {
      out.innerHTML = '';
      var v = inp.value;
      if (!v.trim()) return;
      modes.forEach(function (m) {
        out.appendChild(h('button', { type: 'button', class: 'mx-b sm', style: 'text-align:start;direction:ltr', onclick: function () { MX.insert(m[1](v)); MX.toast(T('اتنسخ للرسالة', 'Copied to message')); } }, m[0] + ': ' + m[1](v)));
      });
    }
    inp.addEventListener('input', go);
    MX.modal(T('تحويل حالة الحروف 🔠', 'Case converter 🔠'), h('div', { class: 'mx-col' }, inp, out));
  }
  MX.addTool({ id: 'textcase', group: 'text', icon: '🔠', ar: 'محول حالة الحروف', en: 'Case converter', run: caseUi });
  MX.feature('textcase', 'بيحول النص: كبير وصغير وعنوان وcamelCase وsnake_case', 'Converts text: UPPER, lower, Title, camelCase, snake_case and more');

  /* ---------- url encode/decode ---------- */
  function urlUi() {
    var inp = h('textarea', { class: 'mx-in', rows: '3', dir: 'ltr', placeholder: 'https://example.com/?q=مرحبا' });
    var out = h('div', { class: 'mx-out', style: 'direction:ltr;word-break:break-all' });
    function mk(label, fn) {
      return h('button', { type: 'button', class: 'mx-b sm', onclick: function () {
        try { out.textContent = fn(inp.value); } catch (e) { out.textContent = T('مش صالح', 'Invalid input'); }
      } }, label);
    }
    var copy = h('button', { type: 'button', class: 'mx-b sm', onclick: function () { MX.insert(out.textContent); MX.toast(T('اتنسخ للرسالة', 'Copied to message')); } }, T('نسخ للرسالة 📋', 'Copy to message 📋'));
    MX.modal(T('ترميز الروابط 🔗', 'URL codec 🔗'), h('div', { class: 'mx-col' }, inp,
      h('div', { class: 'mx-row', style: 'gap:6px;justify-content:center' }, mk(T('رمّز', 'Encode'), encodeURIComponent), mk(T('فك الترميز', 'Decode'), decodeURIComponent)),
      out, copy));
  }
  MX.addTool({ id: 'urlenc', group: 'tools', icon: '🔗', ar: 'ترميز وفك ترميز الروابط', en: 'URL encode / decode', run: urlUi });
  MX.feature('urlenc', 'بيشفر ويفك تشفير الروابط بنسبة المية URL encoding', 'Encodes and decodes URLs (percent-encoding)');

  /* ---------- base64 ---------- */
  function b64Ui() {
    var inp = h('textarea', { class: 'mx-in', rows: '3', dir: 'ltr' });
    var out = h('div', { class: 'mx-out', style: 'direction:ltr;word-break:break-all' });
    function enc(s) { return btoa(unescape(encodeURIComponent(s))); }
    function dec(s) { return decodeURIComponent(escape(atob(s.trim()))); }
    function mk(label, fn) {
      return h('button', { type: 'button', class: 'mx-b sm', onclick: function () {
        try { out.textContent = fn(inp.value); } catch (e) { out.textContent = T('مش Base64 صالح', 'Not valid Base64'); }
      } }, label);
    }
    var copy = h('button', { type: 'button', class: 'mx-b sm', onclick: function () { MX.insert(out.textContent); MX.toast(T('اتنسخ للرسالة', 'Copied to message')); } }, T('نسخ للرسالة 📋', 'Copy to message 📋'));
    MX.modal(T('Base64 🧬', 'Base64 🧬'), h('div', { class: 'mx-col' }, inp,
      h('div', { class: 'mx-row', style: 'gap:6px;justify-content:center' }, mk(T('رمّز', 'Encode'), enc), mk(T('فك الترميز', 'Decode'), dec)),
      out, copy));
  }
  MX.addTool({ id: 'base64x', group: 'tools', icon: '🧬', ar: 'تشفير وفك Base64', en: 'Base64 encode / decode', run: b64Ui });
  MX.feature('base64x', 'بيحول أي نص لـ Base64 ويرجعه تاني، عربي كمان', 'Encodes any text to Base64 and back, Arabic included');

  /* ---------- html entities ---------- */
  function htmlUi() {
    var inp = h('textarea', { class: 'mx-in', rows: '3', dir: 'ltr' });
    var out = h('div', { class: 'mx-out', style: 'direction:ltr;word-break:break-all' });
    function esc(s) { return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;'); }
    function un(s) { var d = document.createElement('textarea'); d.innerHTML = s; return d.value; }
    function mk(label, fn) {
      return h('button', { type: 'button', class: 'mx-b sm', onclick: function () { out.textContent = fn(inp.value); } }, label);
    }
    var copy = h('button', { type: 'button', class: 'mx-b sm', onclick: function () { MX.insert(out.textContent); MX.toast(T('اتنسخ للرسالة', 'Copied to message')); } }, T('نسخ للرسالة 📋', 'Copy to message 📋'));
    MX.modal(T('رموز HTML 🏷', 'HTML entities 🏷'), h('div', { class: 'mx-col' }, inp,
      h('div', { class: 'mx-row', style: 'gap:6px;justify-content:center' }, mk(T('هرّب <>', 'Escape <>'), esc), mk(T('ارجاع', 'Unescape'), un)),
      out, copy));
  }
  MX.addTool({ id: 'htmlenc', group: 'tools', icon: '🏷', ar: 'ترميز رموز HTML', en: 'HTML entity escape', run: htmlUi });
  MX.feature('htmlenc', 'بيحول < و > و & لرموز HTML آمنة ويرجعها', 'Escapes <, >, & into safe HTML entities and back');

  /* ---------- json formatter ---------- */
  function jsonUi() {
    var inp = h('textarea', { class: 'mx-in', rows: '5', dir: 'ltr', placeholder: '{"a":1}' });
    var out = h('pre', { class: 'mx-out', style: 'direction:ltr;max-height:30vh;overflow:auto' });
    var stat = h('div', { class: 'mx-lbl' }, '—');
    function fmt() {
      try {
        var o = JSON.parse(inp.value);
        out.textContent = JSON.stringify(o, null, 2);
        var k = 0; JSON.stringify(o, function (key, v) { k++; return v; });
        stat.textContent = T('صالح ✅ عناصر: ', 'Valid ✅ keys: ') + k;
      } catch (e) { out.textContent = ''; stat.textContent = T('غلط ❌ ', 'Invalid ❌ ') + e.message.slice(0, 80); }
    }
    var mini = h('button', { type: 'button', class: 'mx-b sm', onclick: function () { try { out.textContent = JSON.stringify(JSON.parse(inp.value)); } catch (e) {} } }, T('اضغطه', 'Minify'));
    inp.addEventListener('input', fmt);
    MX.modal(T('منسق JSON 🧾', 'JSON formatter 🧾'), h('div', { class: 'mx-col' }, inp, stat, out, mini));
  }
  MX.addTool({ id: 'jsonfmt', group: 'tools', icon: '🧾', ar: 'منسق ومدقق JSON', en: 'JSON formatter & validator', run: jsonUi });
  MX.feature('jsonfmt', 'بينسق JSON ويقولك لو فيه غلط وفين', 'Formats JSON and tells you if and where it breaks');

  /* ---------- line diff ---------- */
  function diffUi() {
    var a = h('textarea', { class: 'mx-in', rows: '4', dir: 'auto', placeholder: T('النص الأول', 'First text') });
    var b = h('textarea', { class: 'mx-in', rows: '4', dir: 'auto', placeholder: T('النص التاني', 'Second text') });
    var out = h('div', { class: 'mx-col', style: 'gap:2px;max-height:30vh;overflow:auto;direction:ltr' });
    function go() {
      out.innerHTML = '';
      var la = a.value.split('\n'), lb = b.value.split('\n');
      var n = Math.max(la.length, lb.length), same = 0, diffn = 0;
      for (var i = 0; i < n; i++) {
        var x = la[i], y = lb[i];
        if (x === y) { same++; if (x !== undefined && x !== '') out.appendChild(h('div', { style: 'opacity:.6' }, '  ' + x)); }
        else {
          diffn++;
          if (x !== undefined) out.appendChild(h('div', { style: 'background:rgba(231,76,60,.25)' }, '- ' + x));
          if (y !== undefined) out.appendChild(h('div', { style: 'background:rgba(46,204,113,.25)' }, '+ ' + y));
        }
      }
      out.appendChild(h('div', { class: 'mx-lbl' }, T('متطابق: ', 'Same: ') + same + T(' · مختلف: ', ' · changed: ') + diffn));
    }
    var btn = h('button', { type: 'button', class: 'mx-b', onclick: go }, T('قارن 🔍', 'Compare 🔍'));
    MX.modal(T('مقارنة نصين 🔍', 'Compare two texts 🔍'), h('div', { class: 'mx-col' }, a, b, btn, out));
  }
  MX.addTool({ id: 'diffx', group: 'text', icon: '🔍', ar: 'مقارنة نصين سطر بسطر', en: 'Line-by-line text diff', run: diffUi });
  MX.feature('diffx', 'بيقارن نصين سطر بسطر ويلون اللي اتشال واللي اتضاف', 'Compares two texts line by line, coloring removed and added lines');

  /* ---------- lorem generator ---------- */
  function loremUi() {
    var AR = 'في عالم التقنية تتسارع الخطى وتحمل كل لحظة جديدا مدهشا يفتح آفاقا لم تكن في الحسبان ويمضي الناس نحو غد أجمل بأدوات أذكى وأحلام أكبر تلامس عنان السماء'.split(' ');
    var EN = 'lorem ipsum dolor sit amet consectetur adipiscing elit sed do eiusmod tempor incididunt ut labore et dolore magna aliqua enim ad minim veniam quis nostrud'.split(' ');
    var n = h('input', { class: 'mx-in', type: 'number', value: '30', min: '5', max: '300', dir: 'ltr' });
    var out = h('div', { class: 'mx-out', style: 'max-height:30vh;overflow:auto' });
    function gen(words) {
      var k = parseInt(n.value, 10) || 30, r = [];
      for (var i = 0; i < k; i++) r.push(words[Math.floor(Math.random() * words.length)]);
      var s = r.join(' ');
      out.textContent = s[0].toUpperCase() + s.slice(1) + '.';
    }
    var b1 = h('button', { type: 'button', class: 'mx-b sm', onclick: function () { gen(AR); } }, T('عربي 🇪🇬', 'Arabic 🇪🇬'));
    var b2 = h('button', { type: 'button', class: 'mx-b sm', onclick: function () { gen(EN); } }, 'English 🇬🇧');
    var copy = h('button', { type: 'button', class: 'mx-b sm', onclick: function () { MX.insert(out.textContent); MX.toast(T('اتنسخ للرسالة', 'Copied to message')); } }, T('نسخ للرسالة 📋', 'Copy to message 📋'));
    MX.modal(T('نص عشوائي 📄', 'Lorem generator 📄'), h('div', { class: 'mx-col' }, n,
      h('div', { class: 'mx-row', style: 'gap:6px;justify-content:center' }, b1, b2), out, copy));
  }
  MX.addTool({ id: 'loremx', group: 'text', icon: '📄', ar: 'مولد نص عشوائي', en: 'Random text generator', run: loremUi });
  MX.feature('loremx', 'بيولد نص حشو عربي أو إنجليزي بعدد كلمات تختاره', 'Generates Arabic or English filler text with your word count');

  /* ---------- random picker ---------- */
  function pickUi() {
    var inp = h('textarea', { class: 'mx-in', rows: '5', dir: 'auto', placeholder: T('كل اختيار في سطر', 'One choice per line') });
    var out = h('div', { style: 'font-size:22px;text-align:center;padding:8px' }, '🎲');
    function go() {
      var lines = inp.value.split('\n').map(function (s) { return s.trim(); }).filter(Boolean);
      if (!lines.length) { out.textContent = T('اكتب اختيارات الأول', 'Add choices first'); return; }
      var i = 0, spins = 14;
      var iv = setInterval(function () {
        out.textContent = lines[Math.floor(Math.random() * lines.length)];
        if (++i >= spins) clearInterval(iv);
      }, 80);
    }
    var btn = h('button', { type: 'button', class: 'mx-b', onclick: go }, T('اختار عشوائي 🎲', 'Pick randomly 🎲'));
    MX.modal(T('الاختيار العشوائي 🎲', 'Random picker 🎲'), h('div', { class: 'mx-col' }, inp, btn, out));
  }
  MX.addTool({ id: 'randpick', group: 'fun', icon: '🎲', ar: 'اختيار عشوائي من قائمة', en: 'Random picker from a list', run: pickUi });
  MX.feature('randpick', 'بيختار عشوائي من قائمة تكتبها، بأنيميشن سريع', 'Picks randomly from your list with a quick spin animation');

  /* ---------- stopwatch ---------- */
  function swUi() {
    var disp = h('div', { style: 'font-size:34px;text-align:center;direction:ltr;font-variant-numeric:tabular-nums' }, '00:00.0');
    var t0 = 0, acc = 0, iv = null;
    function fmt(ms) {
      var m = Math.floor(ms / 60000), s = Math.floor(ms / 1000) % 60, d = Math.floor(ms / 100) % 10;
      return String(m).padStart(2, '0') + ':' + String(s).padStart(2, '0') + '.' + d;
    }
    function tick() { disp.textContent = fmt(acc + (iv ? Date.now() - t0 : 0)); }
    var bStart = h('button', { type: 'button', class: 'mx-b sm', onclick: function () {
      if (iv) { clearInterval(iv); iv = null; acc += Date.now() - t0; bStart.textContent = T('كمل ▶', 'Resume ▶'); }
      else { t0 = Date.now(); iv = setInterval(tick, 100); bStart.textContent = T('وقف ⏸', 'Pause ⏸'); }
    } }, T('ابدأ ▶', 'Start ▶'));
    var bReset = h('button', { type: 'button', class: 'mx-b sm', onclick: function () { clearInterval(iv); iv = null; acc = 0; disp.textContent = '00:00.0'; bStart.textContent = T('ابدأ ▶', 'Start ▶'); } }, T('صفر 🔄', 'Reset 🔄'));
    MX.modal(T('ساعة إيقاف ⏱', 'Stopwatch ⏱'), h('div', { class: 'mx-col' }, disp,
      h('div', { class: 'mx-row', style: 'gap:6px;justify-content:center' }, bStart, bReset)));
  }
  MX.addTool({ id: 'stopwatch', group: 'tools', icon: '⏱', ar: 'ساعة إيقاف', en: 'Stopwatch', run: swUi });
  MX.feature('stopwatch', 'ساعة إيقاف بدقة عشر الثانية مع وقف واستكمال', 'Stopwatch with tenth-of-a-second precision, pause and resume');

  /* ---------- countdown ---------- */
  function cdUi() {
    var n = h('input', { class: 'mx-in', type: 'number', value: '5', min: '1', max: '180', dir: 'ltr' });
    var disp = h('div', { style: 'font-size:34px;text-align:center;direction:ltr;font-variant-numeric:tabular-nums' }, '--:--');
    var iv = null, left = 0;
    function fmt(s) { return String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0'); }
    var bStart = h('button', { type: 'button', class: 'mx-b', onclick: function () {
      clearInterval(iv);
      left = Math.max(1, parseInt(n.value, 10) || 5) * 60;
      disp.textContent = fmt(left);
      iv = setInterval(function () {
        left--;
        disp.textContent = fmt(Math.max(0, left));
        if (left <= 0) { clearInterval(iv); disp.textContent = '🔔'; MX.toast(T('الوقت خلص! ⏰', 'Time is up! ⏰')); }
      }, 1000);
    } }, T('ابدأ العد ▶', 'Start ▶'));
    var bStop = h('button', { type: 'button', class: 'mx-b sm', onclick: function () { clearInterval(iv); disp.textContent = '--:--'; } }, T('إلغاء ✖', 'Cancel ✖'));
    MX.modal(T('عد تنازلي ⏳', 'Countdown ⏳'), h('div', { class: 'mx-col' },
      h('div', { class: 'mx-lbl' }, T('بالدقايق', 'In minutes')), n, disp,
      h('div', { class: 'mx-row', style: 'gap:6px;justify-content:center' }, bStart, bStop)));
  }
  MX.addTool({ id: 'countdown', group: 'tools', icon: '⏳', ar: 'مؤقت عد تنازلي', en: 'Countdown timer', run: cdUi });
  MX.feature('countdown', 'عد تنازلي بالدقايق بيرن لما يخلص', 'Countdown in minutes that rings when done');

  /* ---------- data unit converter ---------- */
  function dataUi() {
    var UNITS = [['B', 1], ['KB', 1024], ['MB', 1048576], ['GB', 1073741824], ['TB', 1099511627776]];
    var val = h('input', { class: 'mx-in', type: 'number', value: '1', dir: 'ltr' });
    var from = h('select', { class: 'mx-in' }), to = h('select', { class: 'mx-in' });
    UNITS.forEach(function (u, i) {
      from.appendChild(h('option', { value: String(i) }, u[0]));
      to.appendChild(h('option', { value: String(i), selected: i === 2 ? 'selected' : null }, u[0]));
    });
    var out = h('div', { style: 'font-size:22px;text-align:center;direction:ltr' }, '—');
    function go() {
      var v = parseFloat(val.value) || 0;
      var bytes = v * UNITS[+from.value][1];
      var r = bytes / UNITS[+to.value][1];
      out.textContent = v + ' ' + UNITS[+from.value][0] + ' = ' + (Math.round(r * 10000) / 10000) + ' ' + UNITS[+to.value][0];
    }
    [val, from, to].forEach(function (e) { e.addEventListener('input', go); });
    MX.modal(T('تحويل وحدات البيانات 💾', 'Data units 💾'), h('div', { class: 'mx-col' }, val,
      h('div', { class: 'mx-row', style: 'gap:6px' }, from, h('span', null, '→'), to), out));
    go();
  }
  MX.addTool({ id: 'dataconv', group: 'calc', icon: '💾', ar: 'تحويل وحدات البيانات', en: 'Data unit converter', run: dataUi });
  MX.feature('dataconv', 'بيحول بين بايت وكيلو وميجا وجيجا وتيرا', 'Converts between B, KB, MB, GB and TB');
});
/* batch 31: slugify, number bases, color converter, epoch converter, aspect ratio, loan calc, gcd/lcm, prime checker, roman numerals, letter frequency, reverse text, palindrome, vowel counter, list shuffle, list sort */
window.__mx && window.__mx.module('batch31', function (MX) {
  var h = MX.h, T = MX.T;
  function field(ph, rows) { return h('textarea', { class: 'mx-in', rows: String(rows || 3), dir: 'auto', placeholder: ph || '' }); }
  function outDiv() { return h('div', { class: 'mx-out', style: 'direction:ltr;word-break:break-all;white-space:pre-wrap' }); }
  function copyBtn(get) { return h('button', { type: 'button', class: 'mx-b sm', onclick: function () { var v = get(); if (v) { MX.insert(v); MX.toast(T('اتنسخ للرسالة', 'Copied to message')); } } }, T('نسخ للرسالة 📋', 'Copy to message 📋')); }

  /* ---------- slugify ---------- */
  function slugUi() {
    var inp = field('Hello World! 2026');
    var out = outDiv();
    function go() {
      out.textContent = inp.value.toLowerCase().trim()
        .replace(/[\u064B-\u0652]/g, '')
        .replace(/[^a-z0-9\u0600-\u06FF]+/g, '-')
        .replace(/^-+|-+$/g, '');
    }
    inp.addEventListener('input', go);
    MX.modal(T('تحويل لـ slug 🔗', 'Slugify 🔗'), h('div', { class: 'mx-col' }, inp, out, copyBtn(function () { return out.textContent; })));
  }
  MX.addTool({ id: 'slugify', group: 'text', icon: '🔗', ar: 'تحويل النص لرابط slug', en: 'Text to URL slug', run: slugUi });
  MX.feature('slugify', 'بيحول أي عنوان لصيغة رابط نضيفة slug', 'Turns any title into a clean URL slug');

  /* ---------- number bases ---------- */
  function baseUi() {
    var inp = h('input', { class: 'mx-in', dir: 'ltr', placeholder: '255' });
    var from = h('select', { class: 'mx-in' },
      h('option', { value: '10' }, T('عشري', 'Decimal')),
      h('option', { value: '2' }, T('ثنائي', 'Binary')),
      h('option', { value: '16' }, T('هكس', 'Hex')),
      h('option', { value: '8' }, T('ثماني', 'Octal')));
    var out = outDiv();
    function go() {
      var n = parseInt(inp.value.trim(), +from.value);
      if (isNaN(n) || n < 0) { out.textContent = T('رقم مش صالح', 'Invalid number'); return; }
      out.textContent = T('عشري: ', 'DEC: ') + n.toString(10) + '\n' +
        T('ثنائي: ', 'BIN: ') + n.toString(2) + '\n' +
        T('هكس: ', 'HEX: ') + n.toString(16).toUpperCase() + '\n' +
        T('ثماني: ', 'OCT: ') + n.toString(8);
    }
    inp.addEventListener('input', go); from.addEventListener('input', go);
    MX.modal(T('تحويل أنظمة الأرقام 🔢', 'Number bases 🔢'), h('div', { class: 'mx-col' }, inp, from, out, copyBtn(function () { return out.textContent; })));
  }
  MX.addTool({ id: 'numbase', group: 'calc', icon: '🔢', ar: 'تحويل عشري وثنائي وهكس', en: 'Decimal / binary / hex converter', run: baseUi });
  MX.feature('numbase', 'بيحول الأرقام بين العشري والثنائي والهكس والثماني', 'Converts numbers between decimal, binary, hex and octal');

  /* ---------- color converter ---------- */
  function colUi() {
    var inp = h('input', { class: 'mx-in', dir: 'ltr', placeholder: '#7C4DFF أو 124,77,255' });
    var sw = h('div', { style: 'height:44px;border-radius:10px;background:#000' });
    var out = outDiv();
    function go() {
      var v = inp.value.trim(), r, g, b;
      var m = v.match(/^#?([0-9a-f]{6})$/i);
      if (m) { r = parseInt(m[1].slice(0, 2), 16); g = parseInt(m[1].slice(2, 4), 16); b = parseInt(m[1].slice(4, 6), 16); }
      else {
        var p = v.split(/[,\s]+/).map(Number);
        if (p.length === 3 && p.every(function (x) { return x >= 0 && x <= 255; })) { r = p[0]; g = p[1]; b = p[2]; }
        else { out.textContent = T('صيغة مش مفهومة', 'Unrecognized format'); return; }
      }
      var hx = '#' + [r, g, b].map(function (x) { return x.toString(16).padStart(2, '0'); }).join('').toUpperCase();
      sw.style.background = hx;
      out.textContent = hx + '\nrgb(' + r + ', ' + g + ', ' + b + ')';
    }
    inp.addEventListener('input', go);
    MX.modal(T('محول الألوان 🎨', 'Color converter 🎨'), h('div', { class: 'mx-col' }, inp, sw, out, copyBtn(function () { return out.textContent; })));
  }
  MX.addTool({ id: 'rgbhex', group: 'tools', icon: '🎨', ar: 'محول ألوان HEX و RGB', en: 'HEX / RGB color converter', run: colUi });
  MX.feature('rgbhex', 'بيحول اللون بين HEX و RGB وبيعرضه', 'Converts colors between HEX and RGB with a live swatch');

  /* ---------- epoch converter ---------- */
  function epochUi() {
    var inp = h('input', { class: 'mx-in', dir: 'ltr', placeholder: '1733300000 أو 2026-12-03 18:00' });
    var out = outDiv();
    function go() {
      var v = inp.value.trim();
      if (!v) { out.textContent = ''; return; }
      var d;
      if (/^\d{9,13}$/.test(v)) { var n = +v; d = new Date(v.length === 10 ? n * 1000 : n); }
      else { d = new Date(v.replace(' ', 'T')); }
      if (isNaN(d.getTime())) { out.textContent = T('تاريخ مش مفهوم', 'Unrecognized date'); return; }
      out.textContent = T('تايم ستامب: ', 'Epoch: ') + Math.floor(d.getTime() / 1000) + '\n' +
        T('التاريخ: ', 'Date: ') + d.toLocaleString(T('ar-EG', 'en-GB')) + '\n' +
        T('UTC: ', 'UTC: ') + d.toUTCString();
    }
    inp.addEventListener('input', go);
    var now = h('button', { type: 'button', class: 'mx-b sm', onclick: function () { inp.value = String(Math.floor(Date.now() / 1000)); go(); } }, T('دلوقتي ⏰', 'Now ⏰'));
    MX.modal(T('محول التايم ستامب ⏱', 'Epoch converter ⏱'), h('div', { class: 'mx-col' }, inp, now, out, copyBtn(function () { return out.textContent; })));
  }
  MX.addTool({ id: 'epochx', group: 'tools', icon: '⏱', ar: 'محول التايم ستامب', en: 'Unix timestamp converter', run: epochUi });
  MX.feature('epochx', 'بيحول التايم ستامب لتاريخ وبالعكس', 'Converts Unix timestamps to dates and back');

  /* ---------- aspect ratio ---------- */
  function aspectUi() {
    var w = h('input', { class: 'mx-in', type: 'number', placeholder: '1920', dir: 'ltr' });
    var hgt = h('input', { class: 'mx-in', type: 'number', placeholder: '1080', dir: 'ltr' });
    var out = outDiv();
    function go() {
      var a = +w.value, b = +hgt.value;
      if (!a || !b) { out.textContent = ''; return; }
      var g = (function gcd(x, y) { return y ? gcd(y, x % y) : x; })(a, b);
      var rw = a / g, rh = b / g;
      out.textContent = rw + ':' + rh + (rw / rh === 16 / 9 ? '' : '') + '\n' + T('النسبة: ', 'Ratio: ') + (a / b).toFixed(3) +
        (Math.abs(a / b - 16 / 9) < 0.01 ? '\n16:9 ✅' : Math.abs(a / b - 4 / 3) < 0.01 ? '\n4:3 ✅' : Math.abs(a / b - 1) < 0.01 ? '\n1:1 ✅' : '');
    }
    w.addEventListener('input', go); hgt.addEventListener('input', go);
    MX.modal(T('حاسبة أبعاد الصورة 📐', 'Aspect ratio 📐'), h('div', { class: 'mx-col' },
      h('div', { class: 'mx-row', style: 'gap:6px' }, w, h('span', null, '×'), hgt), out));
  }
  MX.addTool({ id: 'aspectcalc', group: 'calc', icon: '📐', ar: 'حاسبة نسبة أبعاد الصورة', en: 'Aspect ratio calculator', run: aspectUi });
  MX.feature('aspectcalc', 'بيحسب أبسط نسبة أبعاد لأي مقاس صورة أو شاشة', 'Reduces any image or screen size to its simplest aspect ratio');

  /* ---------- loan calculator ---------- */
  function loanUi() {
    var amt = h('input', { class: 'mx-in', type: 'number', placeholder: T('المبلغ', 'Amount'), dir: 'ltr' });
    var rate = h('input', { class: 'mx-in', type: 'number', placeholder: T('الفايدة % سنويا', 'Interest % / year'), dir: 'ltr' });
    var yrs = h('input', { class: 'mx-in', type: 'number', placeholder: T('السنين', 'Years'), dir: 'ltr' });
    var out = outDiv();
    function go() {
      var P = +amt.value, r = (+rate.value) / 1200, n = (+yrs.value) * 12;
      if (!P || !n) { out.textContent = ''; return; }
      var m = r ? P * r / (1 - Math.pow(1 + r, -n)) : P / n;
      out.textContent = T('القسط الشهري: ', 'Monthly: ') + m.toFixed(2) + '\n' +
        T('إجمالي السداد: ', 'Total paid: ') + (m * n).toFixed(2) + '\n' +
        T('إجمالي الفوايد: ', 'Total interest: ') + (m * n - P).toFixed(2);
    }
    [amt, rate, yrs].forEach(function (e) { e.addEventListener('input', go); });
    MX.modal(T('حاسبة القروض 💰', 'Loan calculator 💰'), h('div', { class: 'mx-col' }, amt, rate, yrs, out));
  }
  MX.addTool({ id: 'loansim', group: 'calc', icon: '💰', ar: 'حاسبة القسط الشهري', en: 'Loan payment calculator', run: loanUi });
  MX.feature('loansim', 'بيحسب القسط الشهري وإجمالي الفوايد لأي قرض', 'Computes monthly payment and total interest for any loan');

  /* ---------- gcd / lcm ---------- */
  function gcdUi() {
    var inp = h('input', { class: 'mx-in', dir: 'ltr', placeholder: '12, 18, 24' });
    var out = outDiv();
    function go() {
      var ns = inp.value.split(/[,\s]+/).map(Number).filter(function (x) { return x > 0 && Number.isInteger(x); });
      if (ns.length < 2) { out.textContent = ''; return; }
      var g = function (a, b) { return b ? g(b, a % b) : a; };
      var G = ns.reduce(g), L = ns.reduce(function (a, b) { return a * b / g(a, b); });
      out.textContent = T('القاسم المشترك: ', 'GCD: ') + G + '\n' + T('المضاعف المشترك: ', 'LCM: ') + L;
    }
    inp.addEventListener('input', go);
    MX.modal(T('قاسم ومضاعف مشترك ➗', 'GCD & LCM ➗'), h('div', { class: 'mx-col' }, inp, out));
  }
  MX.addTool({ id: 'gcdlcm', group: 'calc', icon: '➗', ar: 'القاسم والمضاعف المشترك', en: 'GCD and LCM', run: gcdUi });
  MX.feature('gcdlcm', 'بيحسب القاسم المشترك الأكبر والمضاعف المشترك الأصغر لمجموعة أرقام', 'Finds the GCD and LCM of a set of numbers');

  /* ---------- prime checker ---------- */
  function primeUi() {
    var inp = h('input', { class: 'mx-in', type: 'number', placeholder: '97', dir: 'ltr' });
    var out = outDiv();
    function go() {
      var n = +inp.value;
      if (!Number.isInteger(n) || n < 1) { out.textContent = ''; return; }
      if (n === 1) { out.textContent = T('١ مش أولي ولا مركب', '1 is neither prime nor composite'); return; }
      var f = [];
      for (var i = 2; i * i <= n && f.length < 200; i++) { while (n % i === 0) { f.push(i); n /= i; } }
      var orig = +inp.value;
      if (n > 1) f.push(n);
      out.textContent = f.length === 1 ? T('أولي ✅', 'Prime ✅') : T('مركب: ', 'Composite: ') + orig + ' = ' + f.join(' × ');
    }
    inp.addEventListener('input', go);
    MX.modal(T('فاحص الأرقام الأولية 🔍', 'Prime checker 🔍'), h('div', { class: 'mx-col' }, inp, out));
  }
  MX.addTool({ id: 'primechk', group: 'calc', icon: '🔍', ar: 'فاحص الأرقام الأولية', en: 'Prime checker & factors', run: primeUi });
  MX.feature('primechk', 'بيقولك الرقم أولي ولا لأ، ولو مركب بيطلع عوامله', 'Tells if a number is prime, or shows its factors');

  /* ---------- roman numerals ---------- */
  function romanUi() {
    var inp = h('input', { class: 'mx-in', dir: 'ltr', placeholder: '2026 أو MMXXVI' });
    var out = outDiv();
    function toR(n) {
      var T2 = [[1000, 'M'], [900, 'CM'], [500, 'D'], [400, 'CD'], [100, 'C'], [90, 'XC'], [50, 'L'], [40, 'XL'], [10, 'X'], [9, 'IX'], [5, 'V'], [4, 'IV'], [1, 'I']];
      var r = '';
      T2.forEach(function (p) { while (n >= p[0]) { r += p[1]; n -= p[0]; } });
      return r;
    }
    function fromR(s) {
      var V = { I: 1, V: 5, X: 10, L: 50, C: 100, D: 500, M: 1000 };
      var n = 0;
      for (var i = 0; i < s.length; i++) { var c = V[s[i]]; if (!c) return null; n += (c < (V[s[i + 1]] || 0)) ? -c : c; }
      return n;
    }
    function go() {
      var v = inp.value.trim();
      if (!v) { out.textContent = ''; return; }
      if (/^\d+$/.test(v)) {
        var n = +v;
        out.textContent = (n < 1 || n > 3999) ? T('من ١ لـ ٣٩٩٩ بس', 'Only 1 to 3999') : toR(n);
      } else {
        var r = fromR(v.toUpperCase());
        out.textContent = r === null ? T('روماني مش صالح', 'Invalid roman numeral') : String(r);
      }
    }
    inp.addEventListener('input', go);
    MX.modal(T('الأرقام الرومانية 🏛', 'Roman numerals 🏛'), h('div', { class: 'mx-col' }, inp, out, copyBtn(function () { return out.textContent; })));
  }
  MX.addTool({ id: 'romannum', group: 'calc', icon: '🏛', ar: 'محول الأرقام الرومانية', en: 'Roman numeral converter', run: romanUi });
  MX.feature('romannum', 'بيحول بين الأرقام العادية والرومانية في الاتجاهين', 'Converts between ordinary and roman numerals both ways');

  /* ---------- letter frequency ---------- */
  function freqUi() {
    var inp = field(T('اكتب نص هنا', 'Type text here'), 4);
    var out = outDiv();
    function go() {
      var s = inp.value;
      if (!s.trim()) { out.textContent = ''; return; }
      var m = {};
      Array.from(s.toLowerCase()).forEach(function (c) { if (/\S/.test(c)) m[c] = (m[c] || 0) + 1; });
      var arr = Object.keys(m).map(function (k) { return [k, m[k]]; }).sort(function (a, b) { return b[1] - a[1]; }).slice(0, 12);
      var max = arr.length ? arr[0][1] : 1;
      out.textContent = arr.map(function (p) { return p[0] + '  ' + '█'.repeat(Math.ceil(p[1] / max * 12)) + ' ' + p[1]; }).join('\n');
    }
    inp.addEventListener('input', go);
    MX.modal(T('تكرار الحروف 📊', 'Letter frequency 📊'), h('div', { class: 'mx-col' }, inp, out));
  }
  MX.addTool({ id: 'lettercount', group: 'text', icon: '📊', ar: 'إحصائيات تكرار الحروف', en: 'Letter frequency stats', run: freqUi });
  MX.feature('lettercount', 'بيرسم أكتر الحروف تكرارا في أي نص برسم بياني', 'Charts the most frequent letters of any text');

  /* ---------- reverse text ---------- */
  function revUi() {
    var inp = field(T('اكتب نص', 'Type text'), 3);
    var out = outDiv();
    function mk(label, fn) { return h('button', { type: 'button', class: 'mx-b sm', onclick: function () { out.textContent = fn(inp.value); } }, label); }
    MX.modal(T('عكس النص 🔄', 'Reverse text 🔄'), h('div', { class: 'mx-col' }, inp,
      h('div', { class: 'mx-row', style: 'gap:6px;justify-content:center' },
        mk(T('عكس حروف', 'Reverse letters'), function (s) { return Array.from(s).reverse().join(''); }),
        mk(T('عكس كلمات', 'Reverse words'), function (s) { return s.split(/\s+/).reverse().join(' '); }),
        mk(T('عكس سطور', 'Reverse lines'), function (s) { return s.split('\n').reverse().join('\n'); })),
      out, copyBtn(function () { return out.textContent; })));
  }
  MX.addTool({ id: 'textrev', group: 'text', icon: '🔄', ar: 'عكس النص', en: 'Reverse text', run: revUi });
  MX.feature('textrev', 'بيعكس النص حروف أو كلمات أو سطور', 'Reverses text by letters, words or lines');

  /* ---------- palindrome ---------- */
  function palUi() {
    var inp = field(T('اكتب كلمة أو جملة', 'Type a word or sentence'), 2);
    var out = outDiv();
    function go() {
      var s = Array.from(inp.value.toLowerCase()).filter(function (c) { return /[\p{L}\p{N}]/u.test(c); });
      if (!s.length) { out.textContent = ''; return; }
      var ok = s.join('') === s.slice().reverse().join('');
      out.textContent = ok ? T('باليندروم ✅ بيتقال من الاتجاهين!', 'Palindrome ✅ reads the same both ways!') : T('مش باليندروم ❌', 'Not a palindrome ❌');
    }
    inp.addEventListener('input', go);
    MX.modal(T('فاحص الباليندروم 🔁', 'Palindrome check 🔁'), h('div', { class: 'mx-col' }, inp, out));
  }
  MX.addTool({ id: 'palinchk', group: 'text', icon: '🔁', ar: 'فاحص الباليندروم', en: 'Palindrome checker', run: palUi });
  MX.feature('palinchk', 'بيقولك لو الكلمة أو الجملة بتتقرا من الاتجاهين', 'Checks if a word or sentence reads the same backwards');

  /* ---------- vowel counter ---------- */
  function vowelUi() {
    var inp = field(T('اكتب نص', 'Type text'), 3);
    var out = outDiv();
    function go() {
      var s = inp.value;
      if (!s.trim()) { out.textContent = ''; return; }
      var v = (s.match(/[aeiouAEIOU]/g) || []).length;
      var ar = (s.match(/[اأإآوىي]/g) || []).length;
      var letters = (s.match(/[\p{L}]/gu) || []).length;
      var words = s.trim().split(/\s+/).length;
      out.textContent = T('كلمات: ', 'Words: ') + words + '\n' +
        T('حروف: ', 'Letters: ') + letters + '\n' +
        T('حروف علة إنجليزية: ', 'English vowels: ') + v + '\n' +
        T('حروف مد عربية: ', 'Arabic long vowels: ') + ar;
    }
    inp.addEventListener('input', go);
    MX.modal(T('عداد الحروف والكلمات 🧮', 'Letter & vowel counter 🧮'), h('div', { class: 'mx-col' }, inp, out));
  }
  MX.addTool({ id: 'vowelcnt', group: 'text', icon: '🧮', ar: 'عداد حروف العلة والكلمات', en: 'Vowel & word counter', run: vowelUi });
  MX.feature('vowelcnt', 'بيعد الكلمات والحروف وحروف العلة عربي وإنجليزي', 'Counts words, letters and vowels in Arabic and English');

  /* ---------- list shuffle ---------- */
  function shuffleUi() {
    var inp = field(T('كل عنصر في سطر', 'One item per line'), 5);
    var out = outDiv();
    var btn = h('button', { type: 'button', class: 'mx-b', onclick: function () {
      var lines = inp.value.split('\n').filter(function (s) { return s.trim(); });
      for (var i = lines.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = lines[i]; lines[i] = lines[j]; lines[j] = t; }
      out.textContent = lines.join('\n');
    } }, T('خلط 🎲', 'Shuffle 🎲'));
    MX.modal(T('خلط قائمة 🎲', 'Shuffle a list 🎲'), h('div', { class: 'mx-col' }, inp, btn, out, copyBtn(function () { return out.textContent; })));
  }
  MX.addTool({ id: 'listshuffle', group: 'text', icon: '🎲', ar: 'خلط عناصر قائمة', en: 'Shuffle list items', run: shuffleUi });
  MX.feature('listshuffle', 'بيخلط سطور أي قائمة عشوائيا', 'Shuffles the lines of any list randomly');

  /* ---------- list sort ---------- */
  function sortUi() {
    var inp = field(T('كل عنصر في سطر', 'One item per line'), 5);
    var out = outDiv();
    function mk(label, fn) { return h('button', { type: 'button', class: 'mx-b sm', onclick: function () { var lines = inp.value.split('\n').filter(function (s) { return s.trim(); }); out.textContent = fn(lines).join('\n'); } }, label); }
    MX.modal(T('ترتيب قائمة 🔃', 'Sort a list 🔃'), h('div', { class: 'mx-col' }, inp,
      h('div', { class: 'mx-row', style: 'gap:6px;justify-content:center;flex-wrap:wrap' },
        mk(T('أ-ي', 'A-Z'), function (l) { return l.sort(function (a, b) { return a.localeCompare(b, T('ar', 'en')); }); }),
        mk(T('ي-أ', 'Z-A'), function (l) { return l.sort(function (a, b) { return b.localeCompare(a, T('ar', 'en')); }); }),
        mk(T('الأقصر', 'Shortest'), function (l) { return l.sort(function (a, b) { return a.length - b.length; }); }),
        mk(T('الأطول', 'Longest'), function (l) { return l.sort(function (a, b) { return b.length - a.length; }); }),
        mk(T('شيل المكرر', 'Dedupe'), function (l) { return l.filter(function (x, i) { return l.indexOf(x) === i; }); })),
      out, copyBtn(function () { return out.textContent; })));
  }
  MX.addTool({ id: 'listsort', group: 'text', icon: '🔃', ar: 'ترتيب وتنضيف القوائم', en: 'Sort & dedupe lists', run: sortUi });
  MX.feature('listsort', 'بيرتب القوائم أبجدي أو بالطول وبيشيل المكرر', 'Sorts lists alphabetically or by length and removes duplicates');
});
