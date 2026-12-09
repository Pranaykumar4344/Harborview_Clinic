/* Shared helpers loaded by every page: API calls, navbar, page guard, small utilities. */

const $ = id => document.getElementById(id);
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const dayKey = d => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
const next7Days = () => Array.from({ length: 7 }, (_, i) => { const d = new Date(); d.setDate(d.getDate() + i); return d; });
const fmtDate = d => d.toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' });

/* Talks to the backend. Login is a server session (httpOnly cookie), so nothing is stored in the browser by us. */
async function api(path, method = 'GET', body) {
  const res = await fetch('/api' + path, {
    method,
    headers: { 'Content-Type': 'application/json' },
    body: body ? JSON.stringify(body) : undefined
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || 'Something went wrong');
  return data;
}

function showMsg(id, text, ok) {
  const m = $(id);
  m.textContent = text;
  m.className = 'msg ' + (ok ? 'ok' : 'err') + ' show';
}

async function getUser() {
  try { return await api('/auth/me'); } catch (e) { return null; }
}

async function logout() {
  await api('/auth/logout', 'POST');
  location.href = 'index.html';
}

function renderNav(user) {
  const admin = user && user.role === 'admin';
  $('nav').innerHTML = `
    <a class="brand" href="index.html"><span class="mark"></span>Harborview Clinic</a>
    <div class="navlinks">
      ${admin ? '<a href="admin.html">Dashboard</a>' : '<a href="index.html#doctors">Doctors</a>'}
      ${user && !admin ? '<a href="appointments.html">My appointments</a>' : ''}
      ${user
        ? `<span class="userchip">${admin ? 'Admin · ' : ''}${esc(user.name)}</span>
           <button class="btn btn-solid-dark" onclick="logout()">Log out</button>`
        : `<a href="signup.html">Sign up</a>
           <button class="btn btn-solid-dark" onclick="location.href='login.html'">Log in</button>`}
    </div>`;
}

/* Page guard: returns the user when the role matches, otherwise sends them to the login page. */
async function requireRole(role, loginQuery = '') {
  const user = await getUser();
  if (!user || user.role !== role) { location.href = 'login.html' + loginQuery; return null; }
  renderNav(user);
  return user;
}
