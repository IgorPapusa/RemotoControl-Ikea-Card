// ikea-remote-control-card v1.0.0: scegli cosa fa ogni tasto del telecomando IKEA (1/2/3 tocchi + tenuto premuto)
// Ogni slot \u00E8 un input_text (input_text.tlc_<tasto>_<1|2|3|hold>) con formato "azione|entit\u00E0,entit\u00E0" (azione: toggle, on, off)
// Config: title, layout ('tabs' per mobile, 'grid' per desktop), prefix, script
(() => {
  const BTN_IKEA = [
    { id: 'centrale', name: '', icon: '\u23FB' },
    { id: 'su', name: 'Su (+)', icon: '\uD83D\uDD06' },
    { id: 'giu', name: 'Gi\u00F9 (\u2212)', icon: '\uD83D\uDD05' },
    { id: 'sinistra', name: 'Sinistra', icon: '\u25C0' },
    { id: 'destra', name: 'Destra', icon: '\u25B6' },
  ];
  const PRS_IKEA = [
    { k: '1', l: '1 tocco' },
    { k: '2', l: '2 tocchi' },
    { k: '3', l: '3 tocchi' },
    { k: 'hold', l: 'Tenuto premuto' },
  ];
  const ACTS = [
    { k: 'toggle', l: 'Inverti' },
    { k: 'on', l: 'Accendi' },
    { k: 'off', l: 'Spegni' },
    { k: 'cycle', l: 'Ciclo' },
    { k: 'ifoff', l: 'Se spento' },
  ];
  const DOMS = ['light', 'switch'];
  const REMOTES = [
    { id: 'ikea', name: 'Telecomando IKEA 1', short: 'IKEA 1', prefix: 'input_text.tlc_', image: 'https://www.zigbee2mqtt.io/images/devices/E1524-E1810.png', buttons: BTN_IKEA, presses: PRS_IKEA, box: [130, 130], hs: { centrale: [44, 50], su: [43, 11], giu: [43, 89], sinistra: [10, 50], destra: [75, 50] }, note: 'Il singolo tocco parte dopo circa mezzo secondo se esistono anche 2 o 3 tocchi.' },
    { id: 'ikea2', name: 'Telecomando IKEA 2', short: 'IKEA 2', prefix: 'input_text.tlc2_', image: 'https://www.zigbee2mqtt.io/images/devices/E1524-E1810.png', buttons: BTN_IKEA, presses: PRS_IKEA, box: [130, 130], hs: { centrale: [44, 50], su: [43, 11], giu: [43, 89], sinistra: [10, 50], destra: [75, 50] }, note: 'Il singolo tocco parte dopo circa mezzo secondo se esistono anche 2 o 3 tocchi.' },
    { id: 'tuya4', name: 'Telecomando 4 tasti', short: '4 tasti', prefix: 'input_text.tlc4_', image: 'https://www.zigbee2mqtt.io/images/devices/_TZ3000_mh9px7cq.png', buttons: [{ id: '1', name: '', icon: '1' }, { id: '2', name: '', icon: '2' }, { id: '3', name: '', icon: '3' }, { id: '4', name: '', icon: '4' }], presses: [{ k: 'single', l: '1 tocco' }, { k: 'double', l: '2 tocchi' }, { k: 'hold', l: 'Tenuto premuto' }], box: [64, 130], zoom: 1.7, note: 'Tocco singolo, doppio e tenuto sono riconosciuti direttamente dal telecomando.' },
  ];
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  const CSS = `
    :host { display:block; }
    * { box-sizing:border-box; }
    .card { background:#17181c; color:#e8eaed; border-radius:18px; padding:16px; font-family:var(--paper-font-body1_-_font-family, system-ui, sans-serif); border:1px solid #2b2e36; }
    .head { display:flex; align-items:center; justify-content:space-between; gap:8px; margin-bottom:4px; }
    .title { font-size:18px; font-weight:600; letter-spacing:.2px; }
    .sub { color:#9aa0aa; font-size:12px; margin-top:2px; line-height:1.4; }
    .top { display:flex; gap:12px; align-items:flex-start; margin-bottom:10px; }
    .tl { flex:1; min-width:0; }
    .rem { width:96px; height:96px; flex:none; }
    .rem svg, .rem img { width:100%; height:100%; display:block; }
    .rem .b { cursor:pointer; }
    .rem .b circle { fill:#d9d5cc; stroke:#b9b4a8; stroke-width:1.5; }
    .rem .b:hover circle { fill:#ffe0a3; }
    .rem .b.on circle { fill:#ffb300; stroke:#c78800; }
    .rem text { pointer-events:none; fill:#4a463d; font-size:13px; font-weight:700; text-anchor:middle; dominant-baseline:central; }
    .rems { display:flex; gap:6px; flex-wrap:wrap; margin-bottom:10px; }
    .rp { background:#1f2127; color:#c5c9d1; border:1px solid #2b2e36; border-radius:999px; padding:6px 14px; font-size:12px; cursor:pointer; }
    .rp.on { background:#ffb300; color:#1a1300; border-color:#ffb300; font-weight:600; }
    .rp.inf { margin-left:auto; width:30px; height:30px; padding:0; border-radius:50%; font-weight:700; font-style:italic; font-family:Georgia, serif; }
    .infb { padding:0 16px 16px; overflow-y:auto; font-size:13px; line-height:1.5; color:#c5c9d1; }
    .infb p { margin:0 0 10px; }
    .infb b { color:#ffb300; }
    .strip { display:flex; align-items:center; gap:6px; flex:none; height:130px; touch-action:pan-y; }
    .remo { opacity:.45; overflow:hidden; cursor:pointer; flex:none; transition:opacity .2s; }
    .remo:hover { opacity:.75; }
    .remo img { display:block; }
    .rem { position:relative; overflow:hidden; perspective:420px; touch-action:pan-y; }
    .rt { animation:none; }
    @keyframes tlcsway { 0%,100% { transform:rotateY(-14deg) rotateX(3deg); } 50% { transform:rotateY(14deg) rotateX(-3deg); } }
    .rem:hover .rt { animation-play-state:paused; }
    @media (prefers-reduced-motion:reduce) { .rt { animation:none; } }
    .hs { position:absolute; width:28px; height:28px; border-radius:50%; transform:translate(-50%,-50%); cursor:pointer; border:2px solid transparent; transition:border-color .5s, box-shadow .5s, background .5s; }
    .hs:hover { background:rgba(255,179,0,.25); }
    .hs.on { border-color:#ffb300; box-shadow:0 0 8px #ffb300aa; background:rgba(255,179,0,.18); }
    .hb { display:flex; gap:6px; }
    .seg.lkd { opacity:.5; pointer-events:none; }
    .err { background:#3a1f22; color:#ff8a80; border:1px solid #5c2b30; border-radius:10px; padding:8px 10px; font-size:12px; margin-bottom:10px; }
    .tabs { display:flex; gap:4px; padding-bottom:8px; margin-bottom:6px; }
    .tab { flex:1 1 0; min-width:0; background:#1f2127; color:#c5c9d1; border:1px solid #2b2e36; border-radius:10px; padding:8px 2px; font-size:11px; text-align:center; cursor:pointer; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
    .tab.on { background:#2d3139; color:#fff; border-color:#ffb300; box-shadow:0 0 0 1px #ffb300 inset; font-weight:600; }
    .col { display:flex; flex-direction:column; gap:10px; }
    .grid { display:grid; grid-template-columns:repeat(auto-fit, minmax(210px, 1fr)); gap:12px; align-items:start; }
    .colw { display:flex; flex-direction:column; gap:10px; background:#1b1d22; border:1px solid #262930; border-radius:14px; padding:10px; }
    .ch { font-size:14px; font-weight:600; color:#ffb300; padding:2px 4px 4px; }
    .slot { background:#1f2127; border:1px solid #2b2e36; border-radius:14px; padding:10px; }
    .sh { display:flex; align-items:center; justify-content:space-between; margin-bottom:8px; }
    .sl { font-size:13px; font-weight:600; }
    .mini { background:transparent; color:#9aa0aa; border:1px solid #343843; border-radius:8px; font-size:11px; padding:3px 8px; cursor:pointer; }
    .mini:hover { color:#ffb300; border-color:#ffb300; }
    .seg { display:flex; background:#15161a; border-radius:10px; padding:3px; gap:3px; margin-bottom:8px; }
    .seg button { flex:1; border:0; background:transparent; color:#9aa0aa; border-radius:8px; padding:6px 4px; font-size:12px; cursor:pointer; }
    .seg button.on { background:#2d3139; color:#fff; font-weight:600; box-shadow:0 0 0 1px #ffb30088 inset; }
    .chips { display:flex; flex-wrap:wrap; gap:6px; }
    .chip { display:inline-flex; align-items:center; gap:6px; background:#2a2d35; border-radius:999px; padding:5px 6px 5px 10px; font-size:12px; }
    .chip b { cursor:pointer; color:#9aa0aa; width:18px; height:18px; line-height:17px; text-align:center; border-radius:50%; background:#1b1d22; font-weight:400; }
    .chip b:hover { color:#ff8a80; }
    .dot { width:8px; height:8px; border-radius:50%; background:#555a66; display:inline-block; }
    .dot.on { background:#ffd54f; box-shadow:0 0 6px #ffd54f; }
    .add { background:transparent; color:#ffb300; border:1px dashed #ffb30088; border-radius:999px; padding:5px 12px; font-size:12px; cursor:pointer; }
    .empty { color:#6f7581; font-size:12px; align-self:center; }
    .ov { position:fixed; inset:0; background:rgba(0,0,0,.6); z-index:9999; display:flex; align-items:center; justify-content:center; padding:16px; }
    .dlg { background:#1b1d22; color:#e8eaed; border:1px solid #2b2e36; border-radius:16px; width:min(420px,100%); max-height:80vh; display:flex; flex-direction:column; overflow:hidden; }
    .dh { display:flex; align-items:center; justify-content:space-between; padding:12px 14px; font-weight:600; font-size:14px; }
    .dh button { background:transparent; border:0; color:#9aa0aa; font-size:20px; cursor:pointer; }
    .q { margin:0 14px 8px; background:#15161a; color:#e8eaed; border:1px solid #343843; border-radius:10px; padding:9px 10px; font-size:14px; outline:none; }
    .q:focus { border-color:#ffb300; }
    .lst { overflow-y:auto; padding:0 6px 10px; }
    .it { display:flex; align-items:center; gap:10px; padding:9px 10px; border-radius:10px; cursor:pointer; }
    .it:hover { background:#2a2d35; }
    .it .n { font-size:14px; }
    .it .e { font-size:11px; color:#7b818d; }
    .none { color:#7b818d; font-size:13px; padding:14px; text-align:center; }
    .card { background:#f3f4f7; color:#1f2430; border-color:#d5d8e0; }
    .sub { color:#5f6673; }
    .err { background:#fde8e8; color:#b3261e; border-color:#f3b9b5; }
    .tab, .rp { background:#fff; color:#3b4250; border-color:#d5d8e0; }
    .tab.on { background:#fff3d0; color:#1f2430; border-color:#ffb300; box-shadow:0 0 0 1px #ffb300 inset; }
    .rp.on { background:#ffb300; color:#1a1300; border-color:#ffb300; }
    .colw { background:#eceef3; border-color:#d5d8e0; }
    .ch { color:#b87800; }
    .slot { background:#fff; border-color:#d5d8e0; }
    .mini { color:#5f6673; border-color:#c7cbd4; }
    .mini:hover { color:#b87800; border-color:#b87800; }
    .seg { background:#e9ebf0; }
    .seg button { color:#5f6673; }
    .seg button.on { background:#fff; color:#1f2430; box-shadow:0 0 0 1px #ffb300 inset; }
    .chip { background:#e9ebf0; }
    .chip b { color:#5f6673; background:#fff; }
    .chip b:hover { color:#d32f2f; }
    .dot { background:#b0b5bf; }
    .add { color:#b87800; border-color:#d9a63a; }
    .empty { color:#8a909c; }
    .dlg { background:#fff; color:#1f2430; border-color:#d5d8e0; }
    .dh button { color:#5f6673; }
    .q { background:#f3f4f7; color:#1f2430; border-color:#c7cbd4; }
    .it:hover { background:#eceef3; }
    .infb { color:#3b4250; }
    .infb b { color:#b87800; }
    .card { background:#14253f; color:#e6edf7; border-color:#2a4366; }
    .sub { color:#9db2cf; }
    .err { background:#3a1f22; color:#ff8a80; border-color:#5c2b30; }
    .tab, .rp { background:#1c3355; color:#cfe0f5; border-color:#2f4a73; }
    .tab.on { background:#2b4b7a; color:#fff; border-color:#ffb300; box-shadow:0 0 0 1px #ffb300 inset; }
    .rp.on { background:#ffb300; color:#1a1300; border-color:#ffb300; }
    .colw { background:#182d4b; border-color:#2a4366; }
    .ch { color:#ffb300; }
    .slot { background:#1c3355; border-color:#2f4a73; }
    .mini { color:#9db2cf; border-color:#38557f; }
    .mini:hover { color:#ffb300; border-color:#ffb300; }
    .seg { background:#102039; }
    .seg button { color:#9db2cf; }
    .seg button.on { background:#2b4b7a; color:#fff; box-shadow:0 0 0 1px #ffb30088 inset; }
    .chip { background:#2b4b7a; }
    .chip b { color:#cfe0f5; background:#14253f; }
    .chip b:hover { color:#ff8a80; }
    .dot { background:#5b7396; }
    .add { color:#ffb300; border-color:#ffb30088; }
    .empty { color:#7f95b5; }
    .dlg { background:#182d4b; color:#e6edf7; border-color:#2f4a73; }
    .dh button { color:#9db2cf; }
    .q { background:#102039; color:#e6edf7; border-color:#38557f; }
    .it:hover { background:#25426b; }
    .infb { color:#cfe0f5; }
    .infb b { color:#ffb300; }
  `;

  class IkeaRemoteControlCard extends HTMLElement {
    setConfig(c) {
      this._c = Object.assign({ title: 'Telecomandi', layout: 'tabs', prefix: 'input_text.tlc_', script: 'script.telecomando_esegui_slot', remote: 'Telecomando IKEA 1', image: '' }, c || {});
      let sv = ''; try { sv = localStorage.getItem('ikea-remote-rem') || ''; } catch (e) {}
      this._rid = this._rid || (REMOTES.some((r) => r.id === sv) ? sv : 'ikea');
      this._tab = this._tab || this._rm().buttons[0].id;
      this._pa = this._pa || {};
      this._unl = this._unl || {};
      this._err = '';
      if (!this.shadowRoot) {
        this.attachShadow({ mode: 'open' });
        this.shadowRoot.addEventListener('click', (e) => this._onClick(e));
        this.shadowRoot.addEventListener('input', (e) => this._onInput(e));
        this.shadowRoot.addEventListener('touchstart', (e) => { const t = e.changedTouches[0]; this._ts = e.target.closest && e.target.closest('.strip') ? { x: t.clientX, y: t.clientY } : null; }, { passive: true });
        this.shadowRoot.addEventListener('touchend', (e) => {
          if (!this._ts || this._picker) return;
          const t = e.changedTouches[0], dx = t.clientX - this._ts.x, dy = t.clientY - this._ts.y;
          this._ts = null;
          if (Math.abs(dx) < 60 || Math.abs(dx) < Math.abs(dy) * 1.5) return;
          const i = REMOTES.findIndex((r) => r.id === this._rid);
          const n = (i + (dx < 0 ? 1 : -1) + REMOTES.length) % REMOTES.length;
          this._rid = REMOTES[n].id; this._tab = REMOTES[n].buttons[0].id;
          try { localStorage.setItem('ikea-remote-rem', this._rid); } catch (err) {}
          this._render();
        }, { passive: true });
      }
      this._render();
    }

    set hass(h) {
      const first = !this._hass;
      this._hass = h;
      const sig = this._sig();
      if (first || sig !== this._lastSig) {
        this._lastSig = sig;
        if (!this._picker) this._render();
      }
    }

    getCardSize() { return this._c && this._c.layout === 'grid' ? 10 : 8; }

    _rm() { return REMOTES.find((r) => r.id === this._rid) || REMOTES[0]; }

    _slotEnt(b, p, rm) { return (rm || this._rm()).prefix + b + '_' + p; }

    _parse(eid) {
      const st = this._hass && this._hass.states[eid] ? this._hass.states[eid].state : '';
      const i = typeof st === 'string' ? st.indexOf('|') : -1;
      if (i < 0) return { act: this._pa[eid] || 'toggle', ents: [] };
      const act = st.slice(0, i);
      const ents = st.slice(i + 1).split(',').map((s) => s.trim()).filter(Boolean);
      return { act: ACTS.some((a) => a.k === act) ? act : 'toggle', ents };
    }

    _sig() {
      if (!this._hass || !this._c) return '';
      const parts = [];
      REMOTES.forEach((rm) => rm.buttons.forEach((b) => rm.presses.forEach((p) => {
        const eid = this._slotEnt(b.id, p.k, rm);
        const s = this._hass.states[eid];
        parts.push(s ? s.state : 'x');
        this._parse(eid).ents.forEach((e) => { const t = this._hass.states[e]; parts.push(t ? t.state : '?'); });
      })));
      return parts.join('~');
    }

    _name(eid) {
      const s = this._hass.states[eid];
      return s && s.attributes && s.attributes.friendly_name ? s.attributes.friendly_name : eid;
    }

    _slotHtml(b, p) {
      const eid = this._slotEnt(typeof b === 'string' ? b : b.id, p.k);
      if (!this._hass.states[eid]) return `<div class="slot"><div class="sl">${esc(p.l)}</div><div class="err" style="margin:8px 0 0">Slot mancante: ${esc(eid)}</div></div>`;
      const { act, ents } = this._parse(eid);
      const lk = !this._unl[eid];
      const chips = ents.map((e) => {
        const on = this._hass.states[e] && this._hass.states[e].state === 'on';
        return `<span class="chip"><i class="dot ${on ? 'on' : ''}"></i>${esc(this._name(e))}${lk ? '' : `<b data-a="rm" data-slot="${esc(eid)}" data-ent="${esc(e)}" title="Rimuovi">\u00D7</b>`}</span>`;
      }).join('');
      return `<div class="slot">
        <div class="sh"><span class="sl">${esc(p.l)}</span><span class="hb"><button class="mini" data-a="lock" data-slot="${esc(eid)}" title="${lk ? 'Sblocca la modifica' : 'Blocca'}">${lk ? '\uD83D\uDD12' : '\uD83D\uDD13'}</button><button class="mini" data-a="test" data-slot="${esc(eid)}" title="Esegui ora">\u25B6 Prova</button></span></div>
        <div class="seg ${lk ? 'lkd' : ''}">${ACTS.map((a) => `<button class="${a.k === act ? 'on' : ''}" data-a="act" data-slot="${esc(eid)}" data-v="${a.k}">${a.l}</button>`).join('')}</div>
        <div class="chips">${chips}${ents.length ? '' : '<span class="empty">Nessuna azione</span>'}${lk ? '' : `<button class="add" data-a="add" data-slot="${esc(eid)}">+ Dispositivo</button>`}</div>
      </div>`;
    }

    _remoteSvg() {
      const rmi = this._rm();
      const img = (rmi.id === 'ikea' && this._c.image) || rmi.image;
      if (img) return `<div class="${rmi.buttons.length === 5 ? 'rt' : ''}" style="width:100%;height:100%;position:relative;animation-delay:-${((Date.now() / 1000) % 8).toFixed(2)}s"><img src="${esc(img)}" alt="" style="object-fit:contain;transform:scale(${rmi.zoom || 1})">${Object.keys(rmi.hs || {}).map((id) => `<div class="hs ${id === this._tab && this._ring ? 'on' : ''}" data-a="tab" data-v="${id}" style="left:${rmi.hs[id][0]}%;top:${rmi.hs[id][1]}%"></div>`).join('')}</div>`;
      const grid = this._c.layout === 'grid';
      const btn = (id, x, y, r, t) => `<g class="b ${!grid && id === this._tab ? 'on' : ''}" data-a="tab" data-v="${id}"><circle cx="${x}" cy="${y}" r="${r}"/><text x="${x}" y="${y}">${t}</text></g>`;
      return `<svg viewBox="0 0 140 140"><circle cx="70" cy="70" r="66" fill="#efece6" stroke="#cfcabd" stroke-width="2"/>${btn('su', 70, 26, 13, '+')}${btn('giu', 70, 114, 13, '\u2212')}${btn('sinistra', 26, 70, 13, '\u25C0')}${btn('destra', 114, 70, 13, '\u25B6')}${btn('centrale', 70, 70, 17, '\u25CF')}</svg>`;
    }

    _render() {
      if (!this.shadowRoot || !this._c) return;
      if (!this._hass) { this.shadowRoot.innerHTML = `<style>${CSS}</style><div class="card">Caricamento\u2026</div>`; return; }
      const rm = this._rm();
      const ri = REMOTES.findIndex((r) => r.id === rm.id);
      const mini = (r) => r && r.image ? `<div class="remo" data-a="rem" data-v="${r.id}" title="${esc(r.name)}" style="width:${Math.round(r.box[0] * 0.72)}px;height:${Math.round(r.box[1] * 0.72)}px"><img src="${esc(r.image)}" alt="" style="width:100%;height:100%;object-fit:contain;transform:scale(${r.zoom || 1})"></div>` : '';
      const prevR = REMOTES.length > 1 ? REMOTES[(ri - 1 + REMOTES.length) % REMOTES.length] : null;
      const nextR = REMOTES.length > 2 ? REMOTES[(ri + 1) % REMOTES.length] : null;
      if (!rm.buttons.some((x) => x.id === this._tab)) this._tab = rm.buttons[0].id;
      const slots = (b) => rm.presses.map((p) => this._slotHtml(b, p)).join('');
      let body;
      if (this._c.layout === 'grid') {
        body = `<div class="grid">${rm.buttons.map((b) => `<div class="colw"><div class="ch">${b.icon} ${esc(b.name)}</div>${slots(b.id)}</div>`).join('')}</div>`;
      } else {
        body = `<div class="tabs">${rm.buttons.map((b) => `<button class="tab ${b.id === this._tab ? 'on' : ''}" data-a="tab" data-v="${b.id}">${b.icon} ${esc(b.name.replace(/ \(.*\)/, ''))}</button>`).join('')}</div><div class="col">${slots(this._tab)}</div>`;
      }
      this.shadowRoot.innerHTML = `<style>${CSS}</style><div class="card">
        <div class="top"><div class="tl"><div class="title">${esc(this._c.title)}</div></div><div class="strip">${mini(prevR)}<div class="rem" style="width:${rm.box[0]}px;height:${rm.box[1]}px">${this._remoteSvg()}</div>${mini(nextR)}</div></div><div class="rems">${REMOTES.map((r) => `<button class="rp ${r.id === rm.id ? 'on' : ''}" data-a="rem" data-v="${r.id}">${esc(r.short)}</button>`).join('')}<button class="rp inf" data-a="info" title="Come funziona">i</button></div>
        
        ${this._err ? `<div class="err">${esc(this._err)}</div>` : ''}
        ${body}
      </div>`;
    }

    _write(eid, act, ents) {
      const value = ents.length ? act + '|' + ents.join(',') : '';
      if (value.length > 255) { this._err = 'Troppi dispositivi per questo slot (massimo 255 caratteri).'; this._render(); return; }
      this._err = '';
      this._pa[eid] = act;
      this._hass.callService('input_text', 'set_value', { entity_id: eid, value });
    }

    _onClick(e) {
      const t = e.target.closest('[data-a]');
      if (!t) return;
      const a = t.dataset.a;
      const slot = t.dataset.slot;
      if (['act', 'add', 'rm'].includes(a) && !this._unl[slot]) return;
      if (a === 'lock') { this._unl[slot] = !this._unl[slot]; this._render(); return; }
      if (a === 'tab') {
        this._tab = t.dataset.v; this._ring = true;
        clearTimeout(this._rt);
        this._rt = setTimeout(() => { this._ring = false; if (this.shadowRoot) this.shadowRoot.querySelectorAll('.hs.on').forEach((x) => x.classList.remove('on')); }, 3000);
        this._render(); return;
      }
      if (a === 'rem') { this._rid = t.dataset.v; this._tab = this._rm().buttons[0].id; try { localStorage.setItem('ikea-remote-rem', this._rid); } catch (err) {} this._render(); return; }
      if (a === 'test') { this._hass.callService('script', this._c.script.split('.')[1], { slot }); return; }
      if (a === 'act') { const { ents } = this._parse(slot); if (ents.length) this._write(slot, t.dataset.v, ents); else { this._pa[slot] = t.dataset.v; this._render(); } return; }
      if (a === 'rm') { const { act, ents } = this._parse(slot); this._write(slot, act, ents.filter((x) => x !== t.dataset.ent)); return; }
      if (a === 'add') { this._openPicker(slot); return; }
      if (a === 'info') { this._openInfo(); return; }
      if (a === 'pick') { const { act, ents } = this._parse(this._picker.slot); const slotId = this._picker.slot; this._closePicker(); if (!ents.includes(t.dataset.ent)) this._write(slotId, act, ents.concat([t.dataset.ent])); return; }
      if (a === 'close') { this._closePicker(); return; }
    }

    _onInput(e) {
      if (e.target.classList && e.target.classList.contains('q')) this._fillList(e.target.value);
    }

    _openPicker(slot) {
      this._picker = { slot };
      const ov = document.createElement('div');
      ov.className = 'ov';
      ov.innerHTML = `<div class="dlg"><div class="dh"><span>Aggiungi dispositivo</span><button data-a="close">\u00D7</button></div><input class="q" placeholder="Cerca per nome\u2026" autocomplete="off"><div class="lst"></div></div>`;
      ov.addEventListener('click', (ev) => { if (ev.target === ov) this._closePicker(); });
      this.shadowRoot.appendChild(ov);
      this._ov = ov;
      this._fillList('');
      const q = ov.querySelector('.q');
      if (q) q.focus();
    }

    _openInfo() {
      this._picker = { info: true };
      const ov = document.createElement('div');
      ov.className = 'ov';
      ov.innerHTML = `<div class="dlg"><div class="dh"><span>Come funziona</span><button data-a="close">\u00D7</button></div><div class="infb">
        <p>Qui scegli <b>cosa fa ogni tasto</b> dei tuoi telecomandi. Ogni modifica si salva da sola e vale subito.</p>
        <p><b>1. Telecomando.</b> I pulsanti in alto (IKEA 1, IKEA 2, 4 tasti) cambiano telecomando.</p>
        <p><b>2. Tasto.</b> Scegli il tasto dalle schede (o dalle colonne su desktop).</p>
        <p><b>3. Tipo di pressione.</b> Ogni tasto ha pi\u00F9 riquadri: 1 tocco, 2 tocchi, (3 tocchi sull'IKEA) e tenuto premuto. Ognuno fa una cosa diversa.</p>
        <p><b>4. Dispositivi.</b> Con "+ Dispositivo" aggiungi le luci da comandare (anche pi\u00F9 di una, vanno insieme). Con la \u00D7 le togli. Se un riquadro \u00E8 vuoto, quella pressione non fa niente.</p>
        <p><b>5. Azione.</b> <b>Inverti</b>: se \u00E8 accesa la spegne, se \u00E8 spenta l'accende. <b>Accendi</b> e <b>Spegni</b>: fanno sempre quello. <b>Ciclo</b>: con pi\u00F9 luci le accende una alla volta, poi le spegne una alla volta. <b>Se spento</b>: se il primo dispositivo \u00E8 spento lo accende, altrimenti inverte gli altri.</p>
        <p><b>\uD83D\uDD12 Lucchetto.</b> Ogni riquadro \u00E8 bloccato, cos\u00EC non cambi nulla per sbaglio. Tocca il lucchetto per sbloccarlo e modificare; quando ricarichi la pagina torna bloccato.</p>
        <p><b>\u25B6 Prova</b> esegue subito il riquadro, senza usare il telecomando.</p>
        <p><b>Da sapere.</b> Sull'IKEA il singolo tocco parte dopo circa mezzo secondo, perch\u00E9 aspetta se premi di nuovo. Sul 4 tasti il tenuto premuto va tenuto circa 2 secondi.</p>
      </div></div>`;
      ov.addEventListener('click', (ev) => { if (ev.target === ov) this._closePicker(); });
      this.shadowRoot.appendChild(ov);
      this._ov = ov;
    }

    _closePicker() {
      this._picker = null;
      if (this._ov) { this._ov.remove(); this._ov = null; }
      this._render();
    }

    _fillList(q) {
      if (!this._ov) return;
      const needle = String(q || '').toLowerCase().trim();
      const cur = this._parse(this._picker.slot).ents;
      const items = Object.keys(this._hass.states)
        .filter((id) => DOMS.includes(id.split('.')[0]) && !cur.includes(id) && !/browser_mod|_screen$|tapo/i.test(id) && !/tapo/i.test(this._name(id)))
        .map((id) => ({ id, n: this._name(id) }))
        .filter((x) => !needle || x.n.toLowerCase().includes(needle) || x.id.toLowerCase().includes(needle))
        .sort((a, b) => a.n.localeCompare(b.n))
        .slice(0, 80);
      const lst = this._ov.querySelector('.lst');
      lst.innerHTML = items.length
        ? items.map((x) => `<div class="it" data-a="pick" data-ent="${esc(x.id)}"><i class="dot ${this._hass.states[x.id].state === 'on' ? 'on' : ''}"></i><div><div class="n">${esc(x.n)}</div><div class="e">${esc(x.id)}</div></div></div>`).join('')
        : '<div class="none">Nessun dispositivo trovato</div>';
    }
  }

  if (!customElements.get('ikea-remote-control-card')) customElements.define('ikea-remote-control-card', IkeaRemoteControlCard);
  window.customCards = window.customCards || [];
  window.customCards.push({ type: 'ikea-remote-control-card', name: 'IKEA Remote Control', description: 'Configura le azioni dei tasti del telecomando IKEA' });
})();
