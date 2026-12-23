let appState = null;
let selectedId = null;
let currentFilter = 'all';

let currentTag = 'horror';

function showToast(msg) {
  const existing = document.querySelector('.vc-toast');
  if (existing) existing.remove();
  const div = document.createElement('div');
  div.className = 'vc-toast';
  div.textContent = msg;
  document.body.appendChild(div);
  setTimeout(function() { div.remove(); }, 3500);
}

function getRankTitle(xp) {
  if (xp >= 1000) return 'STUDIO LEGEND';
  if (xp >= 500) return 'LEAD ARCHITECT';
  if (xp >= 250) return 'SYSTEMS CODER';
  return 'INDIE OPERATIVE';
}


async function init() {
  appState = await window.vickyAPI.getState();
  if (!selectedId && appState.games.length > 0) {
    selectedId = appState.games[0].id;
  }
  renderProfile();
  renderSidebar();
  renderStage();
}

function getSelectedGame() {
  return appState.games.find(g => g.id === selectedId);
}

function renderProfile() {
  const { username, xp, avatar, siteUrl, minimizeOnLaunch, autoBackupSaves } = appState.profile;
  document.getElementById('rank-badge').textContent = 'RANK: ' + getRankTitle(xp || 0);
  document.getElementById('header-username').textContent = username;
  document.getElementById('xp-display').textContent = String(xp || 0).padStart(4, '0') + ' XP';
  document.getElementById('set-username').value = username;
  document.getElementById('set-siteurl').value = siteUrl || '';
  document.getElementById('set-minimize').checked = minimizeOnLaunch;
  document.getElementById('set-autobackup').checked = autoBackupSaves;

  const img = document.getElementById('header-avatar-img');
  const fallback = document.getElementById('header-avatar-fallback');
  if (avatar) {
    img.src = avatar;
    img.classList.remove('hidden');
    fallback.classList.add('hidden');
  } else {
    img.classList.add('hidden');
    fallback.classList.remove('hidden');
  }
}

function renderSidebar() {
  const list = document.getElementById('game-list');
  list.innerHTML = '';

  let filtered = appState.games;
  if (currentFilter === 'favorites') filtered = filtered.filter(g => g.favorite);
  if (currentFilter === 'installed') filtered = filtered.filter(g => g.exePath && g.exePath.trim() !== '');

  filtered.forEach(game => {
    const li = document.createElement('li');
    li.className = 'game-row' + (game.id === selectedId ? ' active' : '');

    const iconHTML = game.sidebarIcon
      ? '<img src="' + game.sidebarIcon + '" alt="icon">'
      : '<span>' + (game.badgeText || 'VC') + '</span>';

    const statusLabel = game.exePath
      ? '<span class="ready-dot">● Ready</span>'
      : '<span>Not Installed</span>';

    li.innerHTML =
      '<div class="rail-icon">' + iconHTML + '</div>' +
      '<div class="rail-info">' +
        '<div class="rail-title">' + game.title + '</div>' +
        '<div class="rail-sub">' + statusLabel + '</div>' +
      '</div>' +
      (game.favorite ? '<span style="color:#fcaf17; font-size:13px;">★</span>' : '');

    li.onclick = () => {
      selectedId = game.id;
      document.getElementById('verify-output').classList.add('hidden');
      renderSidebar();
      renderStage();
    };
    list.appendChild(li);
  });
}

function renderStage() {
  const game = getSelectedGame();
  if (!game) return;

const accent = game.accentColor || '#fcaf17';
document.documentElement.style.setProperty('--accent', accent);
document.documentElement.style.setProperty('--accent-bright', accent);

const vBadge = document.getElementById('verified-badge');
if (vBadge) vBadge.classList.toggle('hidden', !game.verifiedBuild);

const shaInput = document.getElementById('cfg-sha256');
if (shaInput) shaInput.value = game.expectedHash || '';


  const playBtn = document.getElementById('play-btn');
const remoteMatch = (appState.cachedCatalog || []).find(function(c) {
  return c.title.toLowerCase() === game.title.toLowerCase() && c.version && game.version && c.version !== game.version;
});

if (remoteMatch && remoteMatch.downloadUrl) {
  playBtn.textContent = '↻ UPDATE (' + remoteMatch.version + ')';
  playBtn.classList.add('update-ready');
} else {
  playBtn.textContent = '▶ PLAY';
  playBtn.classList.remove('update-ready');
}

  const hero = document.getElementById('hero-stage');
  const heroVideo = document.getElementById('hero-video');
  const mediaUrl = game.heroBanner || '';

  if (mediaUrl.toLowerCase().endsWith('.mp4') || mediaUrl.toLowerCase().endsWith('.webm')) {
  hero.style.backgroundImage = 'none';
  heroVideo.src = mediaUrl;
  heroVideo.classList.remove('hidden');
  heroVideo.play().catch(function() {});
} else {
  heroVideo.pause();
  heroVideo.classList.add('hidden');
  hero.style.backgroundImage = mediaUrl ? "url('" + mediaUrl + "')" : 'none';
}

  document.getElementById('game-dev').textContent = (game.developer || 'VICKY_CODES').toUpperCase();
  document.getElementById('game-year').textContent = game.releaseYear || '';

  const logoImg = document.getElementById('hero-logo-img');
  const textTitle = document.getElementById('game-title');
  if (game.logoImage) {
    logoImg.src = game.logoImage;
    logoImg.classList.remove('hidden');
    textTitle.classList.add('hidden');
  } else {
    logoImg.classList.add('hidden');
    textTitle.classList.remove('hidden');
    textTitle.textContent = game.title;
  }

  const favBtn = document.getElementById('fav-btn');
  favBtn.textContent = game.favorite ? '★' : '☆';
  favBtn.classList.toggle('fav-on', game.favorite);

  document.getElementById('tele-status').textContent = game.exePath ? 'READY TO LAUNCH' : 'EXE NOT LINKED';
  document.getElementById('tele-playtime').textContent = (game.playtimeMinutes / 60).toFixed(1) + ' HRS';
  document.getElementById('tele-lastplayed').textContent = game.lastPlayed.toUpperCase();
  document.getElementById('tele-window').textContent = game.borderless ? 'BORDERLESS' : 'DEFAULT';

  const boxImg = document.getElementById('boxart-img');
  const boxPlaceholder = document.getElementById('boxart-placeholder');
  if (game.boxArt) {
    boxImg.src = game.boxArt;
    boxImg.classList.remove('hidden');
    boxPlaceholder.classList.add('hidden');
  } else {
    boxImg.classList.add('hidden');
    boxPlaceholder.classList.remove('hidden');
  }

  document.getElementById('game-writeup').textContent = game.writeup;
  document.getElementById('cfg-exe').value = game.exePath || '';
  document.getElementById('cfg-borderless').checked = game.borderless;
  document.getElementById('cfg-verbose').checked = game.godotVerbose;
  document.getElementById('cfg-args').value = game.customArgs || '';
  document.getElementById('cfg-savepath').value = game.savePath || '';
}

document.getElementById('play-btn').onclick = async () => {
  const res = await window.vickyAPI.launchGame(selectedId);
  if (!res.success) {
    alert(res.message);
    switchSubTab('launch');
  }
};

window.vickyAPI.onGameStatus(({ id, status }) => {
  const runningGame = appState.games.find(g => g.id === id);
  if (status === 'RUNNING' && runningGame) {
    currentActivityStatus = 'Playing ' + runningGame.title;
    broadcastPresence(currentActivityStatus);
  } else {
    currentActivityStatus = 'Online';
    broadcastPresence('Online');
  }

  if (id !== selectedId) return;
  const playBtn = document.getElementById('play-btn');
  const teleStatus = document.getElementById('tele-status');
  if (status === 'RUNNING') {
    playBtn.textContent = '● RUNNING';
    playBtn.classList.add('running');
    teleStatus.textContent = 'IN-GAME';
  } else {
    playBtn.textContent = '▶ PLAY';
    playBtn.classList.remove('running');
    init();
  }
});


document.querySelectorAll('[data-artslot]').forEach(btn => {
  btn.onclick = async () => {
    const slot = btn.dataset.artslot;
    const localUrl = await window.vickyAPI.selectArtwork({ gameId: selectedId, slot });
    if (!localUrl) return;
    getSelectedGame()[slot] = localUrl;
    await window.vickyAPI.saveState(appState);
    renderSidebar();
    renderStage();
  };
});

document.querySelectorAll('[data-clearart]').forEach(btn => {
  btn.onclick = async () => {
    getSelectedGame()[btn.dataset.clearart] = '';
    await window.vickyAPI.saveState(appState);
    renderSidebar();
    renderStage();
  };
});

document.getElementById('upload-boxart-shortcut').onclick = async () => {
  const localUrl = await window.vickyAPI.selectArtwork({ gameId: selectedId, slot: 'boxArt' });
  if (!localUrl) return;
  getSelectedGame().boxArt = localUrl;
  await window.vickyAPI.saveState(appState);
  renderStage();
};

document.getElementById('fav-btn').onclick = async () => {
  const game = getSelectedGame();
  game.favorite = !game.favorite;
  await window.vickyAPI.saveState(appState);
  renderSidebar();
  renderStage();
};

document.getElementById('edit-writeup-btn').onclick = () => {
  document.getElementById('writeup-input').value = getSelectedGame().writeup;
  document.getElementById('writeup-editor').classList.remove('hidden');
};
document.getElementById('cancel-writeup-btn').onclick = () => {
  document.getElementById('writeup-editor').classList.add('hidden');
};
document.getElementById('save-writeup-btn').onclick = async () => {
  getSelectedGame().writeup = document.getElementById('writeup-input').value;
  await window.vickyAPI.saveState(appState);
  document.getElementById('writeup-editor').classList.add('hidden');
  renderStage();
};
document.getElementById('cfg-browse-exe').onclick = async () => {
  const p = await window.vickyAPI.selectExe();
  if (p) document.getElementById('cfg-exe').value = p;
};

document.getElementById('save-launch-cfg').onclick = async () => {
  const game = getSelectedGame();
  game.exePath = document.getElementById('cfg-exe').value;
  game.borderless = document.getElementById('cfg-borderless').checked;
  game.godotVerbose = document.getElementById('cfg-verbose').checked;
  game.customArgs = document.getElementById('cfg-args').value;
  await window.vickyAPI.saveState(appState);
  renderSidebar();
  renderStage();
  alert('Engine & launch options saved.');
};

document.getElementById('verify-files-btn').onclick = async () => {
  const game = getSelectedGame();
  const out = document.getElementById('verify-output');
  const expectedInput = document.getElementById('cfg-sha256').value.trim();

  out.classList.remove('hidden');
  out.textContent = 'Computing SHA-256 cryptographic signature & scanning files...';

  const res = await window.vickyAPI.verifyGame({
    exePath: game.exePath,
    expectedHash: expectedInput
  });

  if (!res.valid) {
    out.textContent = '❌ ' + res.message;
    return;
  }

  // If no expected hash was entered yet, save this scan as the official baseline
  if (!expectedInput) {
    game.expectedHash = res.sha256;
    game.verifiedBuild = true;
    document.getElementById('cfg-sha256').value = res.sha256;
  } else {
    game.expectedHash = expectedInput;
    game.verifiedBuild = res.isOfficialMatch;
  }

  await window.vickyAPI.saveState(appState);
  renderStage();

  const statusLine = game.verifiedBuild
    ? '<span style="color:#40c057;">🛡 OFFICIAL BUILD SIGNATURE VERIFIED</span>'
    : '<span style="color:#ff8787;">⚠ HASH MISMATCH — FILE DIFFERS FROM EXPECTED SIGNATURE</span>';

  out.innerHTML =
    statusLine + '<br>' +
    '• Directory: <code>' + res.gameDir + '</code><br>' +
    '• Files: <strong>' + res.fileCount + '</strong> (' + res.sizeMB + ' MB)<br>' +
    '• SHA-256: <code style="font-size:11px; user-select:all;">' + res.sha256 + '</code>';
};


document.getElementById('cfg-browse-save').onclick = async () => {
  const folder = await window.vickyAPI.selectFolder();
  if (folder) {
    getSelectedGame().savePath = folder;
    document.getElementById('cfg-savepath').value = folder;
    await window.vickyAPI.saveState(appState);
  }
};

document.getElementById('backup-now-btn').onclick = async () => {
  const game = getSelectedGame();
  const res = await window.vickyAPI.backupSaves({ gameId: game.id, savePath: game.savePath });
  alert(res.success ? 'Save backup created at:\n' + res.backupPath : res.message);
};

document.getElementById('open-install-dir').onclick = () => {
  window.vickyAPI.openFolder(getSelectedGame().exePath);
};

document.getElementById('remove-from-list').onclick = async () => {
  appState = await window.vickyAPI.uninstallGame({ gameId: selectedId, deleteFiles: false });
  selectedId = appState.games[0] ? appState.games[0].id : null;
  renderSidebar();
  renderStage();
};

document.getElementById('uninstall-game-btn').onclick = async () => {
  const game = getSelectedGame();
  if (confirm('Move "' + game.title + '" folder to Recycle Bin and remove from library?')) {
    appState = await window.vickyAPI.uninstallGame({ gameId: selectedId, deleteFiles: true });
    selectedId = appState.games[0] ? appState.games[0].id : null;
    renderSidebar();
    renderStage();
  }
};

async function handleZipInstall(meta) {
  const res = await window.vickyAPI.installFromZip(meta || null);
  if (res.canceled) return;
  if (!res.success) return alert('ZIP Extraction Error: ' + res.message);
  appState = res.state;
  selectedId = res.game.id;
  renderProfile();
  renderSidebar();
  renderStage();
  document.querySelector('[data-page="games"]').click();
  alert('Installed "' + res.game.title + '" (+25 XP)!' + (res.exeFound ? '' : '\nNote: Link the .exe manually in Launch Options.'));
}

document.getElementById('install-zip-btn').onclick = () => handleZipInstall(null);
document.getElementById('discover-zip-btn').onclick = () => handleZipInstall(null);

async function loadDiscoverFeed() {
  const statusEl = document.getElementById('discover-status');
  const grid = document.getElementById('discover-grid');
  statusEl.textContent = 'Connecting to Vicky_Codes catalog & itch.io free horror feed...';

  const res = await window.vickyAPI.fetchDiscoverFeed(currentTag);
  const netBadge = document.getElementById('net-badge');
const tickerText = document.getElementById('ticker-text');

if (res.online) {
  netBadge.textContent = '● LIVE ONLINE';
  netBadge.classList.remove('offline');
  tickerText.textContent = 'LIVE FEED CONNECTED // ' + res.items.length + ' ' + currentTag.toUpperCase() + ' TITLES AVAILABLE // VICKY_CODES STUDIO HUB';
} else {
  netBadge.textContent = '○ OFFLINE VAULT';
  netBadge.classList.add('offline');
  tickerText.textContent = 'OFFLINE MODE ACTIVE // ALL LOCAL GODOT & PC BUILDS READY TO LAUNCH';
}
  setLauncherVisualMode(res.online);
  statusEl.textContent = res.online
    ? '● Online — Showing live Vicky_Codes releases & free Windows horror games from itch.io.'
    : '○ Offline — Showing cached catalog items.';

  grid.innerHTML = '';
  if (!res.items || res.items.length === 0) {
    grid.innerHTML = '<p class="helper-note">No catalog items cached yet. Connect to the internet and click Refresh Feed.</p>';
    return;
  }

  res.items.forEach(item => {
    const card = document.createElement('div');
    card.className = 'discover-card';
    const bgStyle = item.cover ? "background-image: url('" + item.cover + "')" : '';
    const actionLabel = item.downloadUrl ? '⬇ DIRECT INSTALL' : '🌐 GET ON SITE / .ZIP';

    card.innerHTML =
      '<div class="discover-thumb" style="' + bgStyle + '">' +
        '<span class="discover-tag">' + item.category + '</span>' +
      '</div>' +
      '<div class="discover-body">' +
        '<div>' +
          '<h4>' + item.title + '</h4>' +
          '<div class="discover-dev">' + item.developer + '</div>' +
          '<p class="discover-desc">' + item.writeup + '</p>' +
        '</div>' +
        '<div class="input-row">' +
          '<button class="btn-play small action-main">' + actionLabel + '</button>' +
          '<button class="btn-secondary small action-zip" title="Already downloaded the .zip? Unpack it now">📦 .ZIP</button>' +
        '</div>' +
      '</div>';

    card.querySelector('.action-main').onclick = async () => {
      if (item.downloadUrl) {
        const btn = card.querySelector('.action-main');
        btn.textContent = 'DOWNLOADING...';
        const dl = await window.vickyAPI.installFromUrl(item);
        if (dl.success) {
          appState = dl.state;
          selectedId = dl.game.id;
          renderProfile();
          renderSidebar();
          renderStage();
          document.querySelector('[data-page="games"]').click();
        } else {
          btn.textContent = actionLabel;
          alert(dl.message);
        }
      } else {
        window.vickyAPI.openExternalUrl(item.storeUrl);
      }
    };

    card.querySelector('.action-zip').onclick = () => handleZipInstall(item);
    grid.appendChild(card);
  });
}

document.getElementById('refresh-discover-btn').onclick = loadDiscoverFeed;
document.querySelectorAll('.genre-btn').forEach(function(btn) {
  btn.onclick = function() {
    document.querySelectorAll('.genre-btn').forEach(function(b) { b.classList.remove('active'); });
    btn.classList.add('active');
    currentTag = btn.dataset.tag;
    loadDiscoverFeed();
  };
});

document.getElementById('scan-pc-btn').onclick = async () => {
  const res = await window.vickyAPI.scanPC();
  appState = res.state;
  renderSidebar();
  renderStage();
  alert('PC Scan complete: Added ' + res.foundCount + ' executable(s).');
};

document.getElementById('add-game-btn').onclick = () => document.getElementById('add-modal').classList.remove('hidden');
document.getElementById('close-add-modal').onclick = () => document.getElementById('add-modal').classList.add('hidden');
document.getElementById('new-browse-exe').onclick = async () => {
  const p = await window.vickyAPI.selectExe();
  if (p) document.getElementById('new-exe').value = p;
};

document.getElementById('confirm-add-game').onclick = async () => {
  const title = document.getElementById('new-title').value.trim();
  if (!title) return alert('Enter a game title.');

  const newGame = {
    id: 'custom_' + Date.now(),
    title,
    developer: document.getElementById('new-dev').value.trim() || 'Vicky_Codes',
    releaseYear: document.getElementById('new-year').value.trim() || '2026',
    engine: 'Godot / PC',
    exePath: document.getElementById('new-exe').value,
    savePath: '',
    heroBanner: '',
    logoImage: '',
    boxArt: '',
    sidebarIcon: '',
    badgeText: title.slice(0, 3).toUpperCase(),
    favorite: false,
    borderless: true,
    godotVerbose: false,
    customArgs: '',
    playtimeMinutes: 0,
    lastPlayed: 'Never',
    writeup: document.getElementById('new-writeup').value || 'No description provided.'
  };

  appState.games.push(newGame);
  await window.vickyAPI.saveState(appState);
  selectedId = newGame.id;
  document.getElementById('add-modal').classList.add('hidden');
  renderSidebar();
  renderStage();
};

async function renderBackupsPage() {
  const items = await window.vickyAPI.listBackups();
  const container = document.getElementById('backups-table');
  if (items.length === 0) {
    container.innerHTML = '<p class="helper-note">No save backups yet.</p>';
    return;
  }
  container.innerHTML = '';
  items.reverse().forEach(b => {
    const div = document.createElement('div');
    div.className = 'backup-item';
    div.innerHTML = '<div><strong>' + b.name + '</strong><div class="rail-sub">' + b.date + '</div></div><button class="btn-secondary small">OPEN</button>';
    div.querySelector('button').onclick = () => window.vickyAPI.openFolder(b.path);
    container.appendChild(div);
  });
}

document.getElementById('open-backups-folder').onclick = () => window.vickyAPI.openBackupsRoot();

document.getElementById('set-avatar-btn').onclick = async () => {
  const url = await window.vickyAPI.selectArtwork({ gameId: 'profile', slot: 'avatar' });
  if (url) {
    appState.profile.avatar = url;
    await window.vickyAPI.saveState(appState);
    renderProfile();
  }
};

document.getElementById('save-global-settings').onclick = async () => {
  appState.profile.username = document.getElementById('set-username').value.trim() || 'Vicky_Codes';
  appState.profile.siteUrl = document.getElementById('set-siteurl').value.trim();
  appState.profile.minimizeOnLaunch = document.getElementById('set-minimize').checked;
  appState.profile.autoBackupSaves = document.getElementById('set-autobackup').checked;
  await window.vickyAPI.saveState(appState);
  renderProfile();
  alert('Settings saved.');
};

document.querySelectorAll('.top-nav-btn').forEach(btn => {
  btn.onclick = () => {
    document.querySelectorAll('.top-nav-btn').forEach(b => b.classList.remove('active'));
    document.querySelectorAll('.page-view').forEach(p => p.classList.remove('active'));
    btn.classList.add('active');
    document.getElementById('page-' + btn.dataset.page).classList.add('active');
    if (btn.dataset.page === 'backups') renderBackupsPage();
    if (btn.dataset.page === 'discover') loadDiscoverFeed();
    if (btn.dataset.page === 'devlogs') loadDevlogs();
  };
});

document.getElementById('profile-btn').onclick = () => document.querySelector('[data-page="settings"]').click();

function switchSubTab(name) {
  document.querySelectorAll('.sub-tab').forEach(b => b.classList.toggle('active', b.dataset.subtab === name));
document.querySelectorAll('.subtab-panel').forEach(p => p.classList.toggle('active', p.id === 'subtab-' + name));
}
document.querySelectorAll('.sub-tab').forEach(b => b.onclick = () => switchSubTab(b.dataset.subtab));
document.getElementById('quick-art-btn').onclick = () => switchSubTab('artwork');
document.getElementById('quick-settings-btn').onclick = () => switchSubTab('launch');
document.querySelectorAll('.filter-chip').forEach(chip => {
chip.onclick = () => {
document.querySelectorAll('.filter-chip').forEach(c => c.classList.remove('active'));
chip.classList.add('active');
currentFilter = chip.dataset.filter;
renderSidebar();
};
});
document.getElementById('min-btn').onclick = () => window.vickyAPI.minimize();
document.getElementById('max-btn').onclick = () => window.vickyAPI.maximize();
document.getElementById('close-btn').onclick = () => window.vickyAPI.close();
let animFrameId = null;

function setLauncherVisualMode(isOnline) {
  const vid = document.getElementById('ambient-bg-video');
  const canvas = document.getElementById('ambient-bg-canvas');

  if (isOnline) {
    document.body.classList.add('online-mode');
    const customVid = appState.profile.ambientVideo || '';

    if (customVid) {
      stopAmbientCanvas();
      canvas.classList.add('hidden');
      vid.src = customVid;
      vid.classList.remove('hidden');
      vid.play().catch(function() {});
    } else {
      vid.pause();
      vid.classList.add('hidden');
      canvas.classList.remove('hidden');
      startAmbientCanvas(canvas);
    }
  } else {
    document.body.classList.remove('online-mode');
    vid.pause();
    vid.classList.add('hidden');
    canvas.classList.add('hidden');
    stopAmbientCanvas();
  }
}

function startAmbientCanvas(canvas) {
  if (animFrameId) return;
  const ctx = canvas.getContext('2d');
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;

  const nodes = [];
  for (let i = 0; i < 28; i++) {
    nodes.push({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      vx: (Math.random() - 0.5) * 0.6,
      vy: (Math.random() - 0.5) * 0.6
    });
  }

  function draw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = '#00d2ff';
    ctx.strokeStyle = 'rgba(0, 210, 255, 0.15)';

    for (let i = 0; i < nodes.length; i++) {
      const a = nodes[i];
      a.x += a.vx;
      a.y += a.vy;
      if (a.x < 0 || a.x > canvas.width) a.vx *= -1;
      if (a.y < 0 || a.y > canvas.height) a.vy *= -1;

      ctx.beginPath();
      ctx.arc(a.x, a.y, 2, 0, Math.PI * 2);
      ctx.fill();

      for (let j = i + 1; j < nodes.length; j++) {
        const b = nodes[j];
        const dist = Math.hypot(a.x - b.x, a.y - b.y);
        if (dist < 160) {
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
          ctx.stroke();
        }
      }
    }
    animFrameId = requestAnimationFrame(draw);
  }
  draw();
}

function stopAmbientCanvas() {
  if (animFrameId) {
    cancelAnimationFrame(animFrameId);
    animFrameId = null;
  }
}
document.getElementById('set-ambient-video-btn').onclick = async function() {
  const url = await window.vickyAPI.selectArtwork({ gameId: 'launcher', slot: 'ambient' });
  if (url) {
    appState.profile.ambientVideo = url;
    await window.vickyAPI.saveState(appState);
    setLauncherVisualMode(true);
    showToast('Online ambient background video updated!');
  }
};

document.getElementById('clear-ambient-video-btn').onclick = async function() {
  appState.profile.ambientVideo = '';
  await window.vickyAPI.saveState(appState);
  setLauncherVisualMode(document.body.classList.contains('online-mode'));
  showToast('Switched to built-in live node network background.');
};

async function loadDevlogs() {
  const feed = document.getElementById('devlog-feed');
  const status = document.getElementById('devlog-status');
  const res = await window.vickyAPI.fetchDevlogs();

  status.textContent = res.online
    ? '● Connected to Vicky_Codes.github.io/news.json'
    : '○ Showing local cached studio broadcasts (Add news.json to your GitHub repo to push live updates)';

  feed.innerHTML = '';
  res.logs.forEach(function(item) {
    const card = document.createElement('div');
    card.className = 'devlog-card';
    card.innerHTML =
      '<div class="devlog-meta"><span>' + (item.tag || 'STUDIO UPDATE') + '</span><span>' + (item.date || '') + '</span></div>' +
      '<h3>' + item.title + '</h3>' +
      '<p>' + item.body + '</p>';
    feed.appendChild(card);
  });
}

document.getElementById('refresh-devlogs-btn').onclick = loadDevlogs;

document.getElementById('copy-sync-btn').onclick = function() {
  const payload = {
    handle: appState.profile.username,
    xp: appState.profile.xp || 0,
    rank: getRankTitle(appState.profile.xp || 0),
    gamesCount: appState.games.length
  };
  const token = 'VC-SYNC-' + btoa(JSON.stringify(payload));
  navigator.clipboard.writeText(token);
  showToast('Operative Sync Token copied to clipboard!');
};

document.getElementById('export-card-btn').onclick = async function() {
  const canvas = document.getElementById('id-card-canvas');
  const ctx = canvas.getContext('2d');

  // Background gradient
  const grad = ctx.createLinearGradient(0, 0, 720, 320);
  grad.addColorStop(0, '#07090e');
  grad.addColorStop(1, '#141c2b');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 720, 320);

  // Border & Cyber Accents
  ctx.strokeStyle = '#00d2ff';
  ctx.lineWidth = 3;
  ctx.strokeRect(12, 12, 696, 296);

  ctx.fillStyle = '#fcaf17';
  ctx.fillRect(12, 12, 14, 296);

  // Studio Header
  ctx.fillStyle = '#00d2ff';
  ctx.font = 'bold 14px Segoe UI';
  ctx.fillText('VICKY_CODES INTERACTIVE // OFFICIAL OPERATIVE ID', 46, 52);

  // Handle & Rank
  ctx.fillStyle = '#ffffff';
  ctx.font = '900 36px Segoe UI';
  ctx.fillText(appState.profile.username.toUpperCase(), 46, 108);

  const xp = appState.profile.xp || 0;
  ctx.fillStyle = '#fcaf17';
  ctx.font = 'bold 18px Segoe UI';
  ctx.fillText('RANK: ' + getRankTitle(xp) + '  |  ' + xp + ' XP', 46, 142);

  // Calculate total playtime across all games
  let totalMins = 0;
  appState.games.forEach(function(g) { totalMins += (g.playtimeMinutes || 0); });
  const totalHrs = (totalMins / 60).toFixed(1);

  // Telemetry Stats Boxes
  ctx.fillStyle = 'rgba(255,255,255,0.06)';
  ctx.fillRect(46, 175, 195, 95);
  ctx.fillRect(260, 175, 195, 95);
  ctx.fillRect(474, 175, 195, 95);

  ctx.fillStyle = '#8e98ad';
  ctx.font = 'bold 11px Segoe UI';
  ctx.fillText('LIBRARY TITLES', 62, 202);
  ctx.fillText('TOTAL PLAYTIME', 276, 202);
  ctx.fillText('SYSTEM STATUS', 490, 202);

  ctx.fillStyle = '#ffffff';
  ctx.font = '900 26px Segoe UI';
  ctx.fillText(String(appState.games.length), 62, 242);
  ctx.fillText(totalHrs + ' HRS', 276, 242);
  ctx.fillStyle = '#40c057';
  ctx.fillText('VERIFIED', 490, 242);

  const dataUrl = canvas.toDataURL('image/png');
  await window.vickyAPI.saveOperativeCard(dataUrl);
  showToast('Operative ID Card saved to your Desktop!');
};

// --- VICKY_CODES SOCIAL CLUB (BUILT-IN RELAY, AUTH GATE, FRIENDS & LIVE CHAT) ---
let sessionHandle = null;
let onlineUsers = {};
let activeChatTarget = 'GLOBAL';
let chatHistory = { GLOBAL: [] };

function getDisplayName(handle) {
  const friends = appState.profile.friends || {};
  if (friends[handle] && friends[handle].nickname) {
    return friends[handle].nickname + ' (' + handle + ')';
  }
  return handle;
}

function openAuthGate() {
  document.getElementById('quick-local-handle').value = appState.profile.username || '';
  document.getElementById('auth-gate-modal').classList.remove('hidden');
}

document.getElementById('switch-account-btn').onclick = openAuthGate;

document.getElementById('gate-quick-login-btn').onclick = async function() {
  const typed = document.getElementById('quick-local-handle').value.trim();
  const handle = typed || ('Operative_' + Math.floor(100 + Math.random() * 900));
  sessionHandle = handle;
  appState.profile.username = handle;
  appState.profile.loggedIn = true;
  await window.vickyAPI.saveState(appState);
  document.getElementById('auth-gate-modal').classList.add('hidden');
  renderProfile();
  connectSocialRelay();
  showToast('Signed in as ' + handle);
};

document.getElementById('gate-web-login-btn').onclick = function() {
  window.vickyAPI.openWebLogin();
};

document.getElementById('gate-offline-btn').onclick = function() {
  document.getElementById('auth-gate-modal').classList.add('hidden');
  showToast('Running in Offline Mode');
};

window.vickyAPI.onAuthSuccess(async function(updatedProfile) {
  appState = await window.vickyAPI.getState();
  sessionHandle = updatedProfile.username;
  document.getElementById('auth-gate-modal').classList.add('hidden');
  renderProfile();
  connectSocialRelay();
  showToast('Website Profile Linked: ' + sessionHandle);
});

function connectSocialRelay() {
  const subEl = document.getElementById('chat-target-sub');
  const me = sessionHandle || appState.profile.username || 'Vicky_Codes';
  if (subEl) subEl.textContent = '● Social Relay Active (' + me + ')';
  broadcastPresence('Online');
}

function broadcastPresence(statusText) {
  const me = sessionHandle || appState.profile.username;
  if (!me) return;
  window.vickyAPI.socialAnnounce({ handle: me, status: statusText || 'Online' });
}

window.vickyAPI.onSocialEvent(function(packet) {
  const me = sessionHandle || appState.profile.username;
  if (packet.type === 'presence') {
    if (packet.handle && packet.handle !== me) {
      const isNew = !onlineUsers[packet.handle];
      onlineUsers[packet.handle] = { status: packet.status || 'Online', seen: Date.now() };
      renderSocialLists();
      if (isNew) broadcastPresence('Online');
    }
  } else if (packet.type === 'chat' && packet.data) {
    const data = packet.data;
    const room = data.room === 'GLOBAL' ? 'GLOBAL' : (data.from === me ? data.to : data.from);
    if (!chatHistory[room]) chatHistory[room] = [];
    if (data.msgId && chatHistory[room].some(function(m) { return m.msgId === data.msgId; })) return;
    chatHistory[room].push(data);
    if (activeChatTarget === room) renderChatMessages();
    if (data.from !== me) showToast('Message from ' + getDisplayName(data.from));
    if (data.from !== me) playStudioPingBeep();
  }
});

setInterval(function() {
  broadcastPresence('Online');
  const now = Date.now();
  Object.keys(onlineUsers).forEach(function(h) {
    if (now - onlineUsers[h].seen > 25000) delete onlineUsers[h];
  });
  renderSocialLists();
}, 5000);

function renderSocialLists() {
  const me = sessionHandle || appState.profile.username;
  const friends = appState.profile.friends || {};
  const friendsUl = document.getElementById('friends-list');
  const onlineUl = document.getElementById('online-users-list');
  if (!friendsUl || !onlineUl) return;

  const onlineHandles = Object.keys(onlineUsers);
  document.getElementById('online-count-badge').textContent = String(onlineHandles.length);

  friendsUl.innerHTML = '';
  Object.keys(friends).forEach(function(handle) {
    const isOnline = Boolean(onlineUsers[handle]);
    const li = document.createElement('li');
    li.className = 'game-row' + (activeChatTarget === handle ? ' active' : '');
    li.innerHTML =
      '<div class="rail-icon">' + handle.slice(0, 2).toUpperCase() + '</div>' +
      '<div class="rail-info">' +
        '<div class="rail-title">' + getDisplayName(handle) + '</div>' +
        '<div class="rail-sub">' + (isOnline ? '<span class="ready-dot">● Online</span>' : '○ Offline') + '</div>' +
      '</div>';
    li.onclick = function() { switchChatTarget(handle); };
    friendsUl.appendChild(li);
  });

  onlineUl.innerHTML = '';
  onlineHandles.forEach(function(handle) {
    if (handle === me) return;
    const isFriend = Boolean(friends[handle]);
    const li = document.createElement('li');
    li.className = 'game-row' + (activeChatTarget === handle ? ' active' : '');
    li.innerHTML =
      '<div class="rail-icon">' + handle.slice(0, 2).toUpperCase() + '</div>' +
      '<div class="rail-info">' +
        '<div class="rail-title">' + getDisplayName(handle) + '</div>' +
        '<div class="rail-sub"><span class="ready-dot">● ' + onlineUsers[handle].status + '</span></div>' +
      '</div>' +
      (!isFriend ? '<button class="mini-btn gold quick-add-btn" title="Add Friend">+</button>' : '');

    li.onclick = function(e) {
      if (e.target.classList.contains('quick-add-btn')) return;
      switchChatTarget(handle);
    };

    const quickAdd = li.querySelector('.quick-add-btn');
    if (quickAdd) {
      quickAdd.onclick = async function() {
        if (!appState.profile.friends) appState.profile.friends = {};
        appState.profile.friends[handle] = { nickname: '' };
        await window.vickyAPI.saveState(appState);
        renderSocialLists();
        switchChatTarget(handle);
        showToast('Added ' + handle + ' to Friends!');
      };
    }

    onlineUl.appendChild(li);
  });

}

function switchChatTarget(target) {
  activeChatTarget = target;
  const titleEl = document.getElementById('chat-target-name');
  const subEl = document.getElementById('chat-target-sub');
  const renameBtn = document.getElementById('rename-friend-btn');
 const pingBtn = document.getElementById('ping-invite-btn');
if (pingBtn) {
  pingBtn.classList.toggle('hidden', target === 'GLOBAL');
  pingBtn.style.display = target === 'GLOBAL' ? 'none' : 'inline-block';
}

  const removeBtn = document.getElementById('remove-friend-btn');

  if (target === 'GLOBAL') {
    titleEl.textContent = 'GLOBAL OPERATIVE CHANNEL';
    subEl.textContent = 'Public Vicky_Codes Social Club Lobby';
    if (renameBtn) {
      renameBtn.classList.add('hidden');
      renameBtn.style.display = 'none';
    }
    if (removeBtn) {
      removeBtn.classList.add('hidden');
      removeBtn.style.display = 'none';
    }
  } else {
    const isFriend = Boolean(appState.profile.friends && appState.profile.friends[target]);
    titleEl.textContent = 'DIRECT CHAT // ' + getDisplayName(target).toUpperCase();
    subEl.textContent = 'Private message channel with ' + target;
    if (renameBtn) {
      renameBtn.classList.toggle('hidden', !isFriend);
      renameBtn.style.display = isFriend ? 'inline-block' : 'none';
    }
    if (removeBtn) {
      removeBtn.classList.toggle('hidden', !isFriend);
      removeBtn.style.display = isFriend ? 'inline-block' : 'none';
    }
  }
  renderSocialLists();
  renderChatMessages();
}

document.getElementById('global-chat-btn').onclick = function() {
  switchChatTarget('GLOBAL');
};

document.getElementById('add-friend-btn').onclick = async function() {
  const input = document.getElementById('add-friend-input');
  const handle = input.value.trim();
  if (!handle) return;
  if (!appState.profile.friends) appState.profile.friends = {};
  if (!appState.profile.friends[handle]) {
    appState.profile.friends[handle] = { nickname: '' };
    await window.vickyAPI.saveState(appState);
  }
  input.value = '';
  renderSocialLists();
  switchChatTarget(handle);
  showToast('Added ' + handle + ' to Friends List!');
};

document.getElementById('rename-friend-btn').onclick = function() {
  if (activeChatTarget === 'GLOBAL') return;
  const currentNick = (appState.profile.friends && appState.profile.friends[activeChatTarget])
    ? appState.profile.friends[activeChatTarget].nickname
    : '';
  document.getElementById('nickname-target-label').textContent = 'Custom alias for ' + activeChatTarget + ':';
  document.getElementById('nickname-input').value = currentNick;
  document.getElementById('nickname-modal').classList.remove('hidden');
  document.getElementById('nickname-input').focus();
};

document.getElementById('cancel-nickname-btn').onclick = function() {
  document.getElementById('nickname-modal').classList.add('hidden');
};

document.getElementById('save-nickname-btn').onclick = async function() {
  if (activeChatTarget === 'GLOBAL') return;
  const newNick = document.getElementById('nickname-input').value.trim();
  if (!appState.profile.friends) appState.profile.friends = {};
  appState.profile.friends[activeChatTarget] = { nickname: newNick };
  await window.vickyAPI.saveState(appState);
  document.getElementById('nickname-modal').classList.add('hidden');
  switchChatTarget(activeChatTarget);
  showToast('Updated friend nickname!');
};

document.getElementById('remove-friend-btn').onclick = async function() {
  if (activeChatTarget === 'GLOBAL') return;
  const removedHandle = activeChatTarget;
  if (appState.profile.friends && appState.profile.friends[removedHandle]) {
    delete appState.profile.friends[removedHandle];
    await window.vickyAPI.saveState(appState);
  }
  switchChatTarget('GLOBAL');
  showToast('Removed ' + removedHandle + ' from Friends List.');
};

function renderChatMessages() {
  const box = document.getElementById('chat-messages');
  const me = sessionHandle || appState.profile.username;
  const msgs = chatHistory[activeChatTarget] || [];
  box.innerHTML = '';

  msgs.forEach(function(m) {
    const isMine = m.from === me;
    const div = document.createElement('div');
    div.className = 'chat-bubble' + (isMine ? ' mine' : '');
    div.innerHTML =
      '<div class="chat-sender">' + (isMine ? 'YOU (' + me + ')' : getDisplayName(m.from)) + ' • ' + (m.time || '') + '</div>' +
      '<div>' + m.text + '</div>';
    box.appendChild(div);
  });
  box.scrollTop = box.scrollHeight;
}

function sendChatMessage() {
  const input = document.getElementById('chat-input');
  const text = input.value.trim();
  if (!text) return;

  const me = sessionHandle || appState.profile.username;
  const msgObj = {
    msgId: me + '_' + Date.now() + '_' + Math.random().toString(36).slice(2, 5),
    room: activeChatTarget === 'GLOBAL' ? 'GLOBAL' : 'DM',
    from: me,
    to: activeChatTarget,
    text: text,
    time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
  };

  if (!chatHistory[activeChatTarget]) chatHistory[activeChatTarget] = [];
  chatHistory[activeChatTarget].push(msgObj);
  renderChatMessages();
  input.value = '';

  window.vickyAPI.socialSendChat(msgObj);
}

document.getElementById('send-chat-btn').onclick = sendChatMessage;
document.getElementById('chat-input').onkeydown = function(e) {
  if (e.key === 'Enter') sendChatMessage();
};

// --- 1. LIVE "NOW PLAYING" PRESENCE ---
let currentActivityStatus = 'Online';

// Update the existing 5-second presence interval to use currentActivityStatus
setInterval(function() {
  broadcastPresence(currentActivityStatus);
}, 5000);

// --- 2. SYNTHETIC STUDIO BEEP + GAME INVITE PING ---
function playStudioPingBeep() {
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(660, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(990, ctx.currentTime + 0.12);
    gain.gain.setValueAtTime(0.08, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.25);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.25);
  } catch (_) {}
}

document.getElementById('ping-invite-btn').onclick = function() {
  if (activeChatTarget === 'GLOBAL') return;
  const game = getSelectedGame();
  const gameName = game ? game.title : 'a Vicky_Codes build';
  const me = sessionHandle || appState.profile.username;

  const msgObj = {
    msgId: me + '_inv_' + Date.now(),
    room: 'DM',
    isInvite: true,
    from: me,
    to: activeChatTarget,
    text: '⚡ GAME INVITE: ' + me + ' invited you to play ' + gameName + '!',
    time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
  };

  if (!chatHistory[activeChatTarget]) chatHistory[activeChatTarget] = [];
  chatHistory[activeChatTarget].push(msgObj);
  renderChatMessages();
  window.vickyAPI.socialSendChat(msgObj);
  playStudioPingBeep();
  showToast('Sent Game Invite to ' + activeChatTarget + '!');
};

// --- 3. GAME SCREENSHOT GALLERY ---
function renderScreenshots() {
  const grid = document.getElementById('screenshots-grid');
  const game = getSelectedGame();
  if (!grid || !game) return;

  const shots = game.screenshots || [];
  if (shots.length === 0) {
    grid.innerHTML = '<p class="helper-note">No screenshots added for ' + game.title + ' yet.</p>';
    return;
  }

  grid.innerHTML = '';
  shots.forEach(function(src, idx) {
    const card = document.createElement('div');
    card.className = 'shot-card';
    card.innerHTML = '<img src="' + src + '" alt="Capture"><button class="shot-del" title="Remove">✕</button>';
    card.querySelector('.shot-del').onclick = async function() {
      game.screenshots.splice(idx, 1);
      await window.vickyAPI.saveState(appState);
      renderScreenshots();
    };
    grid.appendChild(card);
  });
}

document.getElementById('add-screenshot-btn').onclick = async function() {
  const game = getSelectedGame();
  if (!game) return;
  const localUrl = await window.vickyAPI.selectArtwork({ gameId: game.id, slot: 'shot_' + Date.now() });
  if (!localUrl) return;
  if (!game.screenshots) game.screenshots = [];
  game.screenshots.push(localUrl);
  await window.vickyAPI.saveState(appState);
  renderScreenshots();
  showToast('Screenshot added to ' + game.title + '!');
};

// --- 4. LIGHTWEIGHT USB GAMEPAD / CONTROLLER NAVIGATION ---
let lastPadInput = 0;

function pollGamepad() {
  const pads = navigator.getGamepads ? navigator.getGamepads() : [];
  const pad = pads[0];
  const now = Date.now();

  if (pad && now - lastPadInput > 220) {
    const up = pad.buttons[12]?.pressed || pad.axes[1] < -0.6;
    const down = pad.buttons[13]?.pressed || pad.axes[1] > 0.6;
    const confirmBtn = pad.buttons[0]?.pressed; // A / Cross

    if (up || down) {
      lastPadInput = now;
      const idx = appState.games.findIndex(g => g.id === selectedId);
      if (idx !== -1 && appState.games.length > 0) {
        const nextIdx = down
          ? (idx + 1) % appState.games.length
          : (idx - 1 + appState.games.length) % appState.games.length;
        selectedId = appState.games[nextIdx].id;
        renderSidebar();
        renderStage();
      }
    } else if (confirmBtn) {
      lastPadInput = now + 500;
      document.getElementById('play-btn').click();
    }
  }
  requestAnimationFrame(pollGamepad);
}

window.addEventListener('gamepadconnected', function(e) {
  showToast('🎮 Controller Connected: ' + e.gamepad.id.slice(0, 28));
});
requestAnimationFrame(pollGamepad);

document.querySelectorAll('.theme-opt').forEach(function(btn) {
  btn.onclick = async function() {
    const game = getSelectedGame();
    if (!game) return;
    game.accentColor = btn.dataset.color;
    await window.vickyAPI.saveState(appState);
    renderStage();
    showToast('Updated UI accent theme for ' + game.title);
  };
});

document.getElementById('pin-desktop-btn').onclick = async function() {
  const game = getSelectedGame();
  if (!game) return;
  const res = await window.vickyAPI.createGameShortcut(game);
  if (res.success) {
    showToast('📌 Pinned ' + game.title + ' shortcut to Desktop!');
  } else {
    alert(res.message);
  }
};

// --- VICKY_CODES WINTER WONDERLAND 2026 PATCH ---
(function initWinterWonderland() {
  const ticker = document.getElementById('ticker-text');
  if (ticker) {
    ticker.innerHTML = '🎄 <strong style="color:#fcaf17;">MERRY CHRISTMAS 2026 FROM VICKY_CODES!</strong> // WINTER WONDERLAND EDITION // HAPPY HOLIDAYS!';
  }

  // 1. Twinkling Fairy Lights along Header Edge
  if (!document.getElementById('xmas-lights-bar')) {
    const lights = document.createElement('div');
    lights.id = 'xmas-lights-bar';
    lights.className = 'xmas-lights-bar';
    let bulbsHTML = '';
    for (let i = 0; i < 28; i++) {
      bulbsHTML += '<span class="xmas-bulb"></span>';
    }
    lights.innerHTML = bulbsHTML;
    document.body.appendChild(lights);
  }

  // 2. Swaying Stockings, Bells & Gifts
  if (!document.getElementById('xmas-garland-bar')) {
    const garland = document.createElement('div');
    garland.id = 'xmas-garland-bar';
    garland.className = 'xmas-garland';
    const items = ['🧦', '🔔', '🎁', '🎄', '🧦', '🔔', '🎁', '🧦'];
    garland.innerHTML = items.map(function(icon) {
      return '<span class="xmas-sock">' + icon + '</span>';
    }).join('');
    document.body.appendChild(garland);
  }

  // 3. Peaceful Snowfall (Auto-fades cleanly at 96vh so window never scrolls)
  setInterval(function() {
    if (document.hidden) return;
    const flake = document.createElement('div');
    flake.className = 'xmas-snowflake';
    flake.textContent = Math.random() > 0.4 ? '❄' : '•';
    flake.style.left = (Math.random() * 98) + 'vw';
    flake.style.fontSize = (11 + Math.random() * 9) + 'px';
    const duration = 6 + Math.random() * 4;
    flake.style.animationDuration = duration + 's';
    document.body.appendChild(flake);
    setTimeout(function() { flake.remove(); }, duration * 1000);
  }, 420);

  // 4. Slow, Graceful Santa Sleigh Glide (24s flight every 32 seconds)
  function launchSantaSleigh() {
    if (document.hidden) return;
    const sleigh = document.createElement('div');
    sleigh.className = 'xmas-sleigh';
    sleigh.textContent = '✨ 🛷🎅🦌🦌🦌  Merry Christmas!';
    document.body.appendChild(sleigh);
    setTimeout(function() { sleigh.remove(); }, 24500);
  }

  setTimeout(launchSantaSleigh, 3000);
  setInterval(launchSantaSleigh, 32000);

  // --- 5. SOFT ELECTRIC PIANO "JINGLE BELLS" MELODY (WEB AUDIO API) ---
let xmasMuted = false;

function playJingleBellsPiano() {
  if (xmasMuted) return;
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    const ctx = new AudioCtx();

    // Note frequencies (Hz) for warm music-box / Rhodes piano tone
    const E5 = 659.25, G5 = 783.99, C5 = 523.25, D5 = 587.33, F5 = 698.46;

    // [Frequency, StartTime (sec), Duration (sec)]
    const melody = [
      [E5, 0.00, 0.22], [E5, 0.26, 0.22], [E5, 0.52, 0.45],
      [E5, 1.04, 0.22], [E5, 1.30, 0.22], [E5, 1.56, 0.45],
      [E5, 2.08, 0.22], [G5, 2.34, 0.22], [C5, 2.60, 0.30], [D5, 2.94, 0.16], [E5, 3.14, 0.75],
      [F5, 4.00, 0.22], [F5, 4.26, 0.22], [F5, 4.52, 0.32], [F5, 4.86, 0.16],
      [F5, 5.06, 0.22], [E5, 5.32, 0.22], [E5, 5.58, 0.22], [E5, 5.82, 0.14], [E5, 5.98, 0.14],
      [E5, 6.16, 0.22], [D5, 6.42, 0.22], [D5, 6.68, 0.22], [E5, 6.94, 0.22], [D5, 7.20, 0.42], [G5, 7.68, 0.55]
    ];

    melody.forEach(function(note) {
      const freq = note[0];
      const start = ctx.currentTime + note[1];
      const dur = note[2];

      // Main warm piano tone + soft octave shimmer
      const osc1 = ctx.createOscillator();
      const osc2 = ctx.createOscillator();
      const gain = ctx.createGain();

      osc1.type = 'triangle';
      osc2.type = 'sine';
      osc1.frequency.setValueAtTime(freq, start);
      osc2.frequency.setValueAtTime(freq * 2, start); // Soft music-box overtone

      // Gentle piano key attack and smooth decay
      gain.gain.setValueAtTime(0.001, start);
      gain.gain.linearRampToValueAtTime(0.065, start + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0008, start + dur + 0.35);

      osc1.connect(gain);
      osc2.connect(gain);
      gain.connect(ctx.destination);

      osc1.start(start);
      osc2.start(start);
      osc1.stop(start + dur + 0.4);
      osc2.stop(start + dur + 0.4);
    });
  } catch (_) {}
}

// Add a compact "🔔 JINGLE" replay/mute toggle button in the top ticker
const tickerBar = document.getElementById('studio-ticker');
if (tickerBar && !document.getElementById('xmas-music-btn')) {
  const musicBtn = document.createElement('button');
  musicBtn.id = 'xmas-music-btn';
  musicBtn.className = 'mini-btn gold';
  musicBtn.style.cssText = 'padding: 2px 8px; font-size: 9px; margin-left: 8px;';
  musicBtn.textContent = '🔔 PLAY JINGLE';
  musicBtn.onclick = function() {
    playJingleBellsPiano();
    showToast('🎹 Playing Jingle Bells (Holiday Chime)');
  };
  tickerBar.appendChild(musicBtn);
}

// Play once automatically on launch (or on first click if Chromium autoplay policy waits for interaction)
setTimeout(playJingleBellsPiano, 1200);
document.addEventListener('click', function firstClickChime() {
  playJingleBellsPiano();
  document.removeEventListener('click', firstClickChime);
}, { once: true });

})();




init().then(function() {
  loadDiscoverFeed();
  connectSocialRelay();
});
