(() => {
  const MODES = ['auto', 'dark', 'grey', 'light'];
  const SYNTAX = ['ide', 'neon', 'solar'];
  const FONTS = ['mono', 'sans'];
  const CONTRAST = ['normal', 'high'];
  const ZOOM = ['1', '2', '3'];
  const ZOOM_LABELS = { '1': '100%', '2': '115%', '3': '125%' };

  const root = document.documentElement;
  const media = window.matchMedia('(prefers-color-scheme: light)');

  const readStorage = (key) => {
    try {
      return window.localStorage.getItem(key);
    } catch {
      return null;
    }
  };

  const writeStorage = (key, value) => {
    try {
      window.localStorage.setItem(key, value);
    } catch {}
  };

  const resolveMode = (pref) =>
    pref === 'auto' ? (media.matches ? 'light' : 'dark') : pref;

  const state = {
    modePref: MODES.includes(readStorage('nemsto_m')) ? readStorage('nemsto_m') : 'auto',
    syntax: SYNTAX.includes(readStorage('nemsto_s')) ? readStorage('nemsto_s') : 'ide',
    font: FONTS.includes(readStorage('nemsto_f')) ? readStorage('nemsto_f') : 'mono',
    contrast: CONTRAST.includes(readStorage('nemsto_c')) ? readStorage('nemsto_c') : 'normal',
    size: ZOOM.includes(readStorage('nemsto_z')) ? readStorage('nemsto_z') : '1',
  };

  const refs = {
    mb: document.getElementById('mb'),
    sb: document.getElementById('sb'),
    fb: document.getElementById('fb'),
    cb: document.getElementById('cb'),
    zb: document.getElementById('zb'),
    mv: document.getElementById('mv'),
    sv: document.getElementById('sv'),
    fv: document.getElementById('fv'),
    cv: document.getElementById('cv'),
    zv: document.getElementById('zv'),
    all: document.getElementById('all'),
    entries: [...document.querySelectorAll('.cv-entry')],
    lastCommit: document.getElementById('last-commit'),
  };

  const applyAndSync = () => {
    const effectiveMode = resolveMode(state.modePref);

    root.dataset.modePref = state.modePref;
    root.dataset.mode = effectiveMode;
    root.dataset.syntax = state.syntax;
    root.dataset.font = state.font;
    root.dataset.contrast = state.contrast;
    root.dataset.size = state.size;

    if (refs.mv) refs.mv.textContent = state.modePref;
    if (refs.sv) refs.sv.textContent = state.syntax;
    if (refs.fv) refs.fv.textContent = state.font;
    if (refs.cv) refs.cv.textContent = state.contrast;
    if (refs.zv) refs.zv.textContent = ZOOM_LABELS[state.size] || '100%';
    if (refs.cb) refs.cb.setAttribute('aria-pressed', String(state.contrast === 'high'));
  };

  const syncToggleAll = () => {
    if (!refs.all || !refs.entries.length) return;
    const allOpen = refs.entries.every((d) => d.open);
    refs.all.setAttribute('aria-expanded', String(allOpen));
    refs.all.textContent = allOpen ? 'collapse all' : 'toggle all';
  };

  const cycle = (prop, list, storageKey) => {
    const next = list[(list.indexOf(state[prop]) + 1) % list.length];
    state[prop] = next;
    writeStorage(storageKey, next);
    applyAndSync();
  };

  refs.mb?.addEventListener('click', () => cycle('modePref', MODES, 'nemsto_m'));
  refs.sb?.addEventListener('click', () => cycle('syntax', SYNTAX, 'nemsto_s'));
  refs.fb?.addEventListener('click', () => cycle('font', FONTS, 'nemsto_f'));
  refs.cb?.addEventListener('click', () => cycle('contrast', CONTRAST, 'nemsto_c'));
  refs.zb?.addEventListener('click', () => cycle('size', ZOOM, 'nemsto_z'));

  refs.all?.addEventListener('click', () => {
    const openAll = !refs.entries.every((d) => d.open);
    refs.entries.forEach((d) => {
      d.open = openAll;
    });
    syncToggleAll();
  });

  refs.entries.forEach((d) => d.addEventListener('toggle', syncToggleAll));

  media.addEventListener('change', () => {
    if (state.modePref === 'auto') applyAndSync();
  });

  document.addEventListener('keydown', (e) => {
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    if (/INPUT|TEXTAREA|SELECT/.test(e.target?.tagName || '')) return;

    const shortcuts = {
      m: refs.mb,
      s: refs.sb,
      f: refs.fb,
      c: refs.cb,
      z: refs.zb,
    };
    shortcuts[e.key]?.click();
  });

  if (refs.lastCommit) {
    fetch('https://api.github.com/repos/nemsto/nemsto.github.io/commits?per_page=1')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        const date = data?.[0]?.commit?.committer?.date?.slice(0, 10);
        if (!date) return;
        refs.lastCommit.textContent = date;
        refs.lastCommit.setAttribute('datetime', date);
      })
      .catch(() => {});
  }

  applyAndSync();
  syncToggleAll();
})();