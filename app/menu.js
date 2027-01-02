/* Shared avatar menu for /app pages. Injects a top-right avatar button with a dropdown
   (name/email, Settings, Sign out). Requires localStorage e11y_session. */
(function () {
  var API = 'https://platform-production-ace5.up.railway.app';
  var session = null;
  try { session = localStorage.getItem('e11y_session'); } catch (e) {}
  if (!session) return;

  var css = '\
.user-menu{position:fixed;top:14px;right:20px;z-index:50}\
.avatar-btn{width:34px;height:34px;border-radius:50%;border:1px solid var(--line-strong,rgba(255,255,255,.16));background:var(--accent,#00d4a0);color:var(--on-accent,#0a0f2e);font:600 13px var(--font-display,Inter Tight,sans-serif);cursor:pointer;padding:0;display:flex;align-items:center;justify-content:center}\
.avatar-btn{overflow:hidden}\
.avatar-btn img{width:100%;height:100%;object-fit:cover;display:block}\
.avatar-btn:hover{box-shadow:0 0 0 3px rgba(0,212,160,.25)}\
.avatar-btn:focus-visible,.menu-item:focus-visible{outline:2px solid var(--accent,#00d4a0);outline-offset:2px}\
.menu-panel{position:absolute;right:0;top:42px;min-width:230px;background:var(--surface,#141b3d);border:1px solid var(--line-strong,rgba(255,255,255,.16));border-radius:10px;box-shadow:0 12px 32px rgba(0,0,0,.45);padding:6px;display:none}\
.menu-panel.open{display:block}\
.menu-head{padding:10px 12px;border-bottom:1px solid var(--line,rgba(255,255,255,.08));margin-bottom:6px}\
.menu-head strong{display:block;font-size:13px;color:var(--ink,#e8e9f0);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}\
.menu-head span{display:block;font-size:12px;color:var(--ink-3,#8b8fa8);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}\
.menu-item{display:flex;align-items:center;gap:10px;width:100%;padding:8px 12px;border:0;border-radius:6px;background:none;color:var(--ink-2,#c9cce0);font:inherit;font-size:13px;text-align:left;text-decoration:none;cursor:pointer}\
.menu-item:hover{background:var(--surface-2,#1b2350);color:var(--ink,#e8e9f0)}\
.menu-sep{height:1px;background:var(--line,rgba(255,255,255,.08));margin:6px 0}\
.menu-item svg{flex:none}\
/* keep header controls clear of the avatar */\
.page-header-right{margin-top:36px}\
@media(max-width:700px){.user-menu{top:10px;right:12px}}';
  var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

  function initials(u) {
    var src = (u && (u.name || u.email)) || '?';
    var parts = src.replace(/@.*/, '').trim().split(/[\s._-]+/).filter(Boolean);
    var s = (parts[0] ? parts[0][0] : '?') + (parts.length > 1 ? parts[parts.length - 1][0] : '');
    return s.toUpperCase();
  }
  function cached() { try { return JSON.parse(localStorage.getItem('e11y_user')) || null; } catch (e) { return null; } }

  var wrap = document.createElement('div'); wrap.className = 'user-menu';
  var btn = document.createElement('button'); btn.type = 'button'; btn.className = 'avatar-btn';
  btn.setAttribute('aria-haspopup', 'menu'); btn.setAttribute('aria-expanded', 'false'); btn.setAttribute('aria-label', 'Account menu');
  var panel = document.createElement('div'); panel.className = 'menu-panel'; panel.setAttribute('role', 'menu'); panel.setAttribute('aria-label', 'Account');

  var head = document.createElement('div'); head.className = 'menu-head';
  var hName = document.createElement('strong'), hEmail = document.createElement('span');
  head.appendChild(hName); head.appendChild(hEmail); panel.appendChild(head);

  function icon(d) { return '<svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">' + d + '</svg>'; }
  function item(label, href, svg, onclick) {
    var el = document.createElement(href ? 'a' : 'button');
    el.className = 'menu-item'; el.setAttribute('role', 'menuitem'); el.tabIndex = -1;
    if (href) el.href = href; else el.type = 'button';
    el.innerHTML = icon(svg); el.appendChild(document.createTextNode(label));
    if (onclick) el.addEventListener('click', onclick);
    panel.appendChild(el); return el;
  }
  item('Settings', '/app/settings', '<circle cx="8" cy="8" r="2.5" stroke="currentColor" stroke-width="1.5"/><path d="M8 1.5v2M8 12.5v2M1.5 8h2M12.5 8h2M3.4 3.4l1.4 1.4M11.2 11.2l1.4 1.4M3.4 12.6l1.4-1.4M11.2 4.8l1.4-1.4" stroke="currentColor" stroke-width="1.3" stroke-linecap="round"/>');
  var sep = document.createElement('div'); sep.className = 'menu-sep'; sep.setAttribute('role', 'separator'); panel.appendChild(sep);
  item('Sign out', null, '<path d="M10 8H3M6 5l-3 3 3 3" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/><path d="M8 3h4a1 1 0 0 1 1 1v8a1 1 0 0 1-1 1H8" stroke="currentColor" stroke-width="1.25" stroke-linecap="round"/>', function () {
    try { localStorage.removeItem('e11y_session'); localStorage.removeItem('e11y_user'); } catch (e) {}
    window.location.replace('/app/login');
  });

  function render(u) {
    btn.textContent = '';
    if (u && u.avatar && /^data:image\/(png|jpeg|webp);base64,/.test(u.avatar)) {
      var img = document.createElement('img'); img.src = u.avatar; img.alt = ''; btn.appendChild(img);
    } else { btn.textContent = initials(u); }
    hName.textContent = (u && u.name) || 'Your account';
    hEmail.textContent = (u && u.email) || '';
  }
  render(cached());

  function items() { return Array.prototype.slice.call(panel.querySelectorAll('[role=menuitem]')); }
  function open(focusFirst) {
    panel.classList.add('open'); btn.setAttribute('aria-expanded', 'true');
    if (focusFirst) items()[0].focus();
  }
  function close(returnFocus) {
    panel.classList.remove('open'); btn.setAttribute('aria-expanded', 'false');
    if (returnFocus) btn.focus();
  }
  btn.addEventListener('click', function () { panel.classList.contains('open') ? close() : open(); });
  btn.addEventListener('keydown', function (e) { if (e.key === 'ArrowDown') { e.preventDefault(); open(true); } });
  panel.addEventListener('keydown', function (e) {
    var list = items(), i = list.indexOf(document.activeElement);
    if (e.key === 'ArrowDown') { e.preventDefault(); list[(i + 1) % list.length].focus(); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); list[(i - 1 + list.length) % list.length].focus(); }
    else if (e.key === 'Home') { e.preventDefault(); list[0].focus(); }
    else if (e.key === 'End') { e.preventDefault(); list[list.length - 1].focus(); }
    else if (e.key === 'Escape') { e.preventDefault(); close(true); }
    else if (e.key === 'Tab') close();
  });
  document.addEventListener('click', function (e) { if (!wrap.contains(e.target)) close(); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && panel.classList.contains('open')) close(true); });

  wrap.appendChild(btn); wrap.appendChild(panel);
  document.body.appendChild(wrap);

  // Refresh profile in the background; other pages (Settings) can dispatch 'e11y:user' after saving.
  window.addEventListener('e11y:user', function (e) { render(e.detail); });
  fetch(API + '/v1/auth/me', { headers: { Authorization: 'Bearer ' + session } })
    .then(function (r) { return r.ok ? r.json() : null; })
    .then(function (u) { if (u) { try { localStorage.setItem('e11y_user', JSON.stringify(u)); } catch (e) {} render(u); } })
    .catch(function () {});
})();
