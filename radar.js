/* D.P. Accounting Solutions — Φορολογικό Ραντάρ
   Διαβάζει το data/deadlines.json (ανανεώνεται καθημερινά από GitHub Action)
   και δείχνει τις επόμενες προθεσμίες με αντίστροφη μέτρηση.
   Χωρίς εξαρτήσεις· χωρίς cookies· σέβεται το prefers-reduced-motion. */
(() => {
  'use strict';
  const list = document.getElementById('radarList');
  if (!list) return;

  const DAY = 86400000;
  const MAX_ITEMS = 6;
  const MONTHS = ['Ιαν', 'Φεβ', 'Μαρ', 'Απρ', 'Μαΐ', 'Ιουν', 'Ιουλ', 'Αυγ', 'Σεπ', 'Οκτ', 'Νοε', 'Δεκ'];
  const DOW = ['Κυρ', 'Δευ', 'Τρί', 'Τετ', 'Πέμ', 'Παρ', 'Σάβ'];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = id => document.getElementById(id);

  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const fmt = d => `${DOW[d.getDay()]} ${d.getDate()} ${MONTHS[d.getMonth()]} ${d.getFullYear()}`;
  const urgency = days => (days <= 7 ? 'urgent' : days <= 14 ? 'soon' : 'calm');
  // Ημερολογιακές ημέρες από σήμερα (ανεξάρτητα από την ώρα) — ίδια λογική με την αντίστροφη μέτρηση.
  const calDays = due => {
    const t = new Date(); t.setHours(0, 0, 0, 0);
    const d = new Date(due); d.setHours(0, 0, 0, 0);
    return Math.round((d - t) / DAY);
  };
  const whenText = days => (days <= 0 ? 'σήμερα' : days === 1 ? 'αύριο' : `σε ${days} ημ.`);

  // Λήξη στο τέλος της ημέρας (τοπική ώρα).
  const parse = it => {
    const [y, m, d] = String(it.date || '').split('-').map(Number);
    const due = new Date(y, (m || 1) - 1, d || 1, 23, 59, 59);
    return { name: it.name, meta: it.meta || '', due };
  };

  const fail = () => {
    $('radarName').textContent = 'Οι προθεσμίες δεν είναι διαθέσιμες αυτή τη στιγμή';
    $('radarMeta').textContent = 'Επικοινωνήστε μαζί μας για την τρέχουσα εικόνα των υποχρεώσεών σας.';
    $('radarCount').hidden = true;
  };

  const render = items => {
    const now = Date.now();
    list.innerHTML = items.map(it => {
      const days = calDays(it.due);
      const u = urgency(days);
      return `<li class="${u}"><span class="rl-dot" aria-hidden="true"></span>` +
        `<span class="rl-body"><strong>${esc(it.name)}</strong><small>${esc(it.meta)} · ${fmt(it.due)}</small></span>` +
        `<span class="rl-when">${whenText(days)}</span></li>`;
    }).join('');

    const next = items[0];
    $('radarName').textContent = next.name;
    $('radarMeta').textContent = `${next.meta} · ${fmt(next.due)}`;
    const box = $('radarCount');
    const units = { d: box.querySelector('[data-u="d"]'), h: box.querySelector('[data-u="h"]'), m: box.querySelector('[data-u="m"]') };
    const pad = n => String(n).padStart(2, '0');

    const tick = () => {
      const diff = Math.max(0, next.due - Date.now());
      units.d.textContent = Math.floor(diff / DAY);
      units.h.textContent = pad(Math.floor((diff % DAY) / 3600000));
      units.m.textContent = pad(Math.floor((diff % 3600000) / 60000));
      const u = urgency(calDays(next.due));
      $('radarBadge').textContent = u === 'urgent' ? 'ΑΜΕΣΗ ΠΡΟΘΕΣΜΙΑ' : 'ΕΠΟΜΕΝΗ ΠΡΟΘΕΣΜΙΑ';
      $('radarBadge').dataset.u = u;
    };
    tick();
    if (!reduce) setInterval(tick, 30000);
  };

  fetch(new URL('data/deadlines.json', document.baseURI), { cache: 'no-cache' })
    .then(r => { if (!r.ok) throw new Error(r.status); return r.json(); })
    .then(data => {
      const floor = Date.now();
      const items = (data.items || []).map(parse)
        .filter(it => !Number.isNaN(it.due.getTime()) && it.due.getTime() >= floor)
        .sort((a, b) => a.due - b.due)
        .slice(0, MAX_ITEMS);
      items.length ? render(items) : fail();
    })
    .catch(fail);
})();
