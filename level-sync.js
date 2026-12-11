/* GitHub publishing is an editor-only capability. The game downloads public JSON. */
window.createLevelSync = function ({ getPack, loadPack, validationErrors, status }) {
  const api = 'https://api.github.com/repos/MerdanOnki/nuts-away-editor/contents/NutsAwayLevels.json';
  const raw = 'https://raw.githubusercontent.com/MerdanOnki/nuts-away-editor/main/NutsAwayLevels.json';
  let token = '', sha = null, busy = false, auto = false, timer;
  const encode = text => {
    const bytes = new TextEncoder().encode(text);
    let binary = '';
    for (const byte of bytes) binary += String.fromCharCode(byte);
    return btoa(binary);
  };
  const decode = text => new TextDecoder().decode(Uint8Array.from(atob(text.replace(/\s/g, '')), c => c.charCodeAt(0)));
  async function request(method = 'GET', body) {
    const response = await fetch(api + (method === 'GET' ? '?ref=main&_=' + Date.now() : ''), {
      method, cache: 'no-store',
      headers: { Accept: 'application/vnd.github+json', ...(token ? { Authorization: 'Bearer ' + token } : {}), ...(body ? { 'Content-Type': 'application/json' } : {}) },
      ...(body ? { body: JSON.stringify(body) } : {})
    });
    if (response.status === 404 && method === 'GET') return null;
    if (!response.ok) {
      if (response.status === 409 || response.status === 422) throw Error('Published levels changed. Load published levels or reopen Sync before publishing again.');
      if (response.status === 401 || response.status === 403) throw Error('GitHub access denied. Use a token for this repository with Contents: Read and write.');
      throw Error('GitHub request failed (' + response.status + '). Your browser edits are safe.');
    }
    return response.json();
  }
  async function publish() {
    if (busy) return;
    if (!token) throw Error('Enter your GitHub token in Online Sync first.');
    const errors = validationErrors();
    if (errors.length) throw Error('Fix validation errors in levels: ' + errors.join(', '));
    busy = true;
    try {
      status('Publishing…');
      const body = { message: 'Publish game levels from editor', branch: 'main', content: encode(JSON.stringify(getPack(), null, 2)), ...(sha ? { sha } : {}) };
      const result = await request('PUT', body);
      sha = result.content.sha;
      status('Published #' + sha.slice(0, 7) + ' ✓ — use Sync in the game');
      return sha;
    } finally { busy = false; }
  }
  function changed() {
    if (!auto || !token) return;
    clearTimeout(timer);
    timer = setTimeout(() => {
      if (busy) { changed(); return; }
      publish().catch(error => { auto = false; status('Auto publish paused: ' + error.message); });
    }, 2500);
  }
  async function open() {
    clearTimeout(timer);
    if (busy) { status('Publishing is still in progress'); return; }
    const dialog = document.getElementById('dlg');
    dialog.innerHTML = `<h2>Online Sync</h2><p>Publish all levels to the game, or load the last published version.</p>
      <p class="hint">Repository: MerdanOnki/nuts-away-editor · main<br>Use a fine-grained GitHub token limited to this repository with <b>Contents: Read and write</b>. The token stays in memory until this page closes; it is never saved in browser storage or sent to the game.</p>
      <input id="syncToken" type="password" autocomplete="off" placeholder="GitHub token" style="width:100%">
      <p><label><input id="syncAuto" type="checkbox"> Auto publish valid edits after 2.5 seconds</label></p>
      <div class="row"><button id="syncPublish" class="primary" disabled>Publish to Game</button><button id="syncLoad" disabled>Load Published</button><button id="syncClose">Close</button></div>
      <p id="syncMessage" class="hint">Checking published version…</p><p class="hint">Game URL: <code>${raw}</code></p>`;
    document.getElementById('modal').classList.add('show');
    const input = document.getElementById('syncToken'); input.value = token;
    const checkbox = document.getElementById('syncAuto'); checkbox.checked = auto;
    const message = document.getElementById('syncMessage');
    const publishButton = document.getElementById('syncPublish');
    const loadButton = document.getElementById('syncLoad');
    document.getElementById('syncClose').onclick = () => document.getElementById('modal').classList.remove('show');
    input.oninput = () => { token = input.value.trim(); };
    checkbox.onchange = () => { auto = checkbox.checked && !!token; checkbox.checked = auto; if (!auto) clearTimeout(timer); else changed(); };
    let published;
    try {
      published = await request(); sha = published ? published.sha : null;
      message.textContent = published ? 'Published version found. Ready to sync.' : 'No published file yet. Publish to create it.';
      publishButton.disabled = false; loadButton.disabled = !published;
    } catch (error) { message.textContent = error.message; return; }
    publishButton.onclick = async () => {
      publishButton.disabled = true;
      try { const revision = await publish(); message.textContent = 'Published #' + revision.slice(0, 7) + '. The game Sync must show this same revision.'; }
      catch (error) { message.textContent = error.message; }
      finally { publishButton.disabled = false; }
    };
    loadButton.onclick = async () => {
      if (!confirm('Replace browser levels with the published version? You can undo this.')) return;
      try {
        const latest = await request();
        if (!latest) throw Error('No published levels found.');
        const data = JSON.parse(decode(latest.content));
        if (!Array.isArray(data.levels) || !data.levels.length || data.levels.some(l => !Array.isArray(l.pipes) || !Array.isArray(l.queue))) throw Error('Invalid published level pack.');
        auto = false; checkbox.checked = false; clearTimeout(timer);
        loadPack(data); sha = latest.sha;
        message.textContent = 'Published levels loaded. Auto publish is paused.';
      } catch (error) { message.textContent = error.message; }
    };
  }
  return { open, changed };
};
