(() => {
  const MODES = ['auto', 'dark', 'grey', 'light'];
  const SYNTAX = ['ide', 'neon', 'solar'];
  const FONTS = ['mono', 'sans'];
  const CONTRAST = ['normal', 'high'];
  const ZOOM = ['1', '2', '3'];
  const ZOOM_LABELS = { '1': '100%', '2': '115%', '3': '125%' };
  const STORAGE_KEYS = ['nemsto_m', 'nemsto_s', 'nemsto_f', 'nemsto_c', 'nemsto_z'];
  const COMMIT_CACHE_KEY = 'nemsto_commit_cache';

  const DEFAULTS = {
    modePref: 'auto',
    syntax: 'ide',
    font: 'mono',
    contrast: 'normal',
    size: '1',
  };

  const root = document.documentElement;
  const media = window.matchMedia('(prefers-color-scheme: light)');

  const readStorage = (store, key) => {
    try {
      return store.getItem(key);
    } catch {
      return null;
    }
  };

  const writeStorage = (store, key, value) => {
    try {
      store.setItem(key, value);
    } catch {}
  };

  const removeStorage = (store, key) => {
    try {
      store.removeItem(key);
    } catch {}
  };

  const resolveMode = (pref) =>
    pref === 'auto' ? (media.matches ? 'light' : 'dark') : pref;

  const state = {
    modePref: MODES.includes(readStorage(localStorage, 'nemsto_m'))
      ? readStorage(localStorage, 'nemsto_m')
      : DEFAULTS.modePref,
    syntax: SYNTAX.includes(readStorage(localStorage, 'nemsto_s'))
      ? readStorage(localStorage, 'nemsto_s')
      : DEFAULTS.syntax,
    font: FONTS.includes(readStorage(localStorage, 'nemsto_f'))
      ? readStorage(localStorage, 'nemsto_f')
      : DEFAULTS.font,
    contrast: CONTRAST.includes(readStorage(localStorage, 'nemsto_c'))
      ? readStorage(localStorage, 'nemsto_c')
      : DEFAULTS.contrast,
    size: ZOOM.includes(readStorage(localStorage, 'nemsto_z'))
      ? readStorage(localStorage, 'nemsto_z')
      : DEFAULTS.size,
  };

  const refs = {
    mb: document.getElementById('mb'),
    sb: document.getElementById('sb'),
    fb: document.getElementById('fb'),
    cb: document.getElementById('cb'),
    zb: document.getElementById('zb'),
    rb: document.getElementById('rb'),
    hb: document.getElementById('hb'),
    mv: document.getElementById('mv'),
    sv: document.getElementById('sv'),
    fv: document.getElementById('fv'),
    cv: document.getElementById('cv'),
    zv: document.getElementById('zv'),
    helpBar: document.getElementById('help-bar'),
    secDetails: document.querySelector('.sec-details'),
    filterBtn: document.getElementById('filter-btn'),
    filterWrap: document.getElementById('filter-wrap'),
    filterInput: document.getElementById('filter-input'),
    filterCount: document.getElementById('filter-count'),
    all: document.getElementById('all'),
    entries: [...document.querySelectorAll('.cv-entry')],
    copyButtons: [...document.querySelectorAll('.copy-btn')],
    lastCommit: document.getElementById('last-commit'),
    copyrightYear: document.getElementById('copyright-year'),
    statusLive: document.getElementById('status-live'),
  };

  const announce = (msg) => {
    if (!refs.statusLive) return;
    refs.statusLive.textContent = '';
    requestAnimationFrame(() => {
      refs.statusLive.textContent = msg;
    });
  };

  const applyAndSync = () => {
    root.dataset.modePref = state.modePref;
    root.dataset.mode = resolveMode(state.modePref);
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
    const visible = refs.entries.filter((d) => !d.hidden);
    const allOpen = visible.length > 0 && visible.every((d) => d.open);
    refs.all.setAttribute('aria-expanded', String(allOpen));
    refs.all.innerHTML = allOpen
      ? '<kbd>a</kbd> collapse --all'
      : '<kbd>a</kbd> expand --all';
  };

  const cycle = (prop, list, storageKey) => {
    const next = list[(list.indexOf(state[prop]) + 1) % list.length];
    state[prop] = next;
    writeStorage(localStorage, storageKey, next);
    applyAndSync();
  };

  const resetAll = () => {
    STORAGE_KEYS.forEach((k) => removeStorage(localStorage, k));
    Object.assign(state, DEFAULTS);
    applyAndSync();
    announce('Display settings reset to defaults.');
  };

  const setHelpOpen = (open) => {
    if (!refs.helpBar || !refs.hb) return;
    refs.helpBar.hidden = !open;
    refs.hb.setAttribute('aria-expanded', String(open));
  };

  const setFilterOpen = (open) => {
    if (!refs.filterWrap || !refs.filterBtn || !refs.filterInput) return;
    if (open && refs.secDetails) refs.secDetails.open = true;
    refs.filterWrap.hidden = !open;
    refs.filterBtn.setAttribute('aria-expanded', String(open));
    if (open) {
      refs.filterInput.focus();
    } else if (refs.filterInput.value) {
      refs.filterInput.value = '';
      applyFilter();
    }
  };

  const applyFilter = () => {
    if (!refs.filterInput) return;
    const q = refs.filterInput.value.trim().toLowerCase();
    let shown = 0;

    refs.entries.forEach((entry) => {
      const match = !q || entry.textContent.toLowerCase().includes(q);
      entry.hidden = !match;
      if (match) {
        shown++;
        if (q) entry.open = true;
      }
    });

    if (refs.filterCount) {
      refs.filterCount.textContent = q ? `${shown}/${refs.entries.length}` : '';
    }
    syncToggleAll();
  };

  refs.mb?.addEventListener('click', () => cycle('modePref', MODES, 'nemsto_m'));
  refs.sb?.addEventListener('click', () => cycle('syntax', SYNTAX, 'nemsto_s'));
  refs.fb?.addEventListener('click', () => cycle('font', FONTS, 'nemsto_f'));
  refs.cb?.addEventListener('click', () => cycle('contrast', CONTRAST, 'nemsto_c'));
  refs.zb?.addEventListener('click', () => cycle('size', ZOOM, 'nemsto_z'));
  refs.rb?.addEventListener('click', resetAll);

  refs.hb?.addEventListener('click', () => setHelpOpen(refs.helpBar.hidden));
  refs.filterBtn?.addEventListener('click', (e) => {
    e.preventDefault();
    e.stopPropagation();
    setFilterOpen(refs.filterWrap.hidden);
  });
  refs.filterInput?.addEventListener('input', applyFilter);

  refs.all?.addEventListener('click', (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (refs.secDetails) refs.secDetails.open = true;
    const visible = refs.entries.filter((d) => !d.hidden);
    const openAll = !visible.every((d) => d.open);
    visible.forEach((d) => {
      d.open = openAll;
    });
    syncToggleAll();
  });
  refs.entries.forEach((d) => d.addEventListener('toggle', syncToggleAll));

  refs.copyButtons.forEach((btn) => {
    btn.addEventListener('click', async () => {
      const text = btn.dataset.copy;
      if (!text) return;
      try {
        await navigator.clipboard.writeText(text);
        const orig = btn.textContent;
        btn.textContent = 'copied';
        announce('Copied to clipboard.');
        setTimeout(() => {
          btn.textContent = orig;
        }, 1400);
      } catch {}
    });
  });

  media.addEventListener('change', () => {
    if (state.modePref === 'auto') applyAndSync();
  });

  let prePrintState = null;
  let prePrintSecOpen = null;
  window.addEventListener('beforeprint', () => {
    prePrintSecOpen = refs.secDetails ? refs.secDetails.open : null;
    if (refs.secDetails) refs.secDetails.open = true;
    prePrintState = refs.entries.map((d) => d.open);
    refs.entries.forEach((d) => {
      d.open = true;
    });
  });
  window.addEventListener('afterprint', () => {
    if (refs.secDetails && prePrintSecOpen !== null) {
      refs.secDetails.open = prePrintSecOpen;
    }
    prePrintSecOpen = null;
    if (!prePrintState) return;
    refs.entries.forEach((d, i) => {
      d.open = Boolean(prePrintState[i]);
    });
    prePrintState = null;
    syncToggleAll();
  });

  const openHashTarget = () => {
    const id = location.hash.slice(1);
    if (!id) return;
    const target = document.getElementById(id);
    if (target?.classList.contains('cv-entry')) {
      if (refs.secDetails) refs.secDetails.open = true;
      target.open = true;
      syncToggleAll();
    }
  };
  window.addEventListener('hashchange', openHashTarget);

  document.addEventListener('keydown', (e) => {
    if (e.metaKey || e.ctrlKey || e.altKey) return;

    if (e.key === 'Escape') {
      if (refs.helpBar && !refs.helpBar.hidden) setHelpOpen(false);
      if (refs.filterWrap && !refs.filterWrap.hidden) {
        setFilterOpen(false);
        refs.filterBtn?.focus();
      }
      return;
    }

    if (/INPUT|TEXTAREA|SELECT/.test(e.target?.tagName || '')) return;

    if (e.key === '?') {
      e.preventDefault();
      setHelpOpen(refs.helpBar?.hidden);
      return;
    }
    if (e.key === '/') {
      e.preventDefault();
      setFilterOpen(true);
      return;
    }

    const shortcuts = {
      m: refs.mb,
      s: refs.sb,
      f: refs.fb,
      c: refs.cb,
      z: refs.zb,
      r: refs.rb,
      a: refs.all,
    };
    shortcuts[e.key]?.click();
  });

  const applyYearFromIso = (iso) => {
    if (!refs.copyrightYear) return;
    const match = String(iso || '').match(/\b(20\d{2})\b/);
    const year = match ? match[1] : String(new Date().getFullYear());
    refs.copyrightYear.textContent = year;
    refs.copyrightYear.setAttribute('datetime', year);
  };

  if (refs.lastCommit) {
    const applyCommitDate = (iso) => {
      const date = iso.slice(0, 10);
      refs.lastCommit.textContent = date;
      refs.lastCommit.setAttribute('datetime', date);
      refs.lastCommit.setAttribute('title', iso);
      applyYearFromIso(iso);
    };

    const cached = readStorage(sessionStorage, COMMIT_CACHE_KEY);
    if (cached) {
      applyCommitDate(cached);
    } else {
      applyYearFromIso('');
      fetch('https://api.github.com/repos/nemsto/nemsto.github.io/commits?per_page=1')
        .then((res) => (res.ok ? res.json() : null))
        .then((data) => {
          const iso = data?.[0]?.commit?.committer?.date;
          if (!iso) return;
          writeStorage(sessionStorage, COMMIT_CACHE_KEY, iso);
          applyCommitDate(iso);
        })
        .catch(() => {});
    }
  } else {
    applyYearFromIso('');
  }

  applyAndSync();
  openHashTarget();
  syncToggleAll();
})();