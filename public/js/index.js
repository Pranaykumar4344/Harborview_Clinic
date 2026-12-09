/* Home page: hero + list of doctors with a specialty filter. */

let user = null, doctors = [], filter = 'All';

async function init() {
  user = await getUser();
  if (user && user.role === 'admin') return location.href = 'admin.html';
  renderNav(user);
  $('heroSecond').textContent = user ? 'View my appointments' : 'Create patient account';

  try { doctors = await api('/doctors'); } catch (e) { doctors = []; }
  renderFilters();
  renderDoctors();
}

function heroAction() {
  location.href = user ? 'appointments.html' : 'signup.html';
}

function bookDoctor(id) {
  location.href = (user ? 'book.html?doctor=' : 'login.html?doctor=') + id;
}

function renderFilters() {
  const specs = ['All', ...new Set(doctors.map(d => d.specialty))];
  const el = $('filters');
  el.innerHTML = specs.map(sp => `<button class="chip ${sp === filter ? 'active' : ''}" data-spec="${esc(sp)}">${esc(sp)}</button>`).join('');
  el.querySelectorAll('.chip').forEach(b => b.onclick = () => { filter = b.dataset.spec; renderFilters(); renderDoctors(); });
}

function renderDoctors() {
  const list = doctors.filter(d => filter === 'All' || d.specialty === filter);
  $('doctorGrid').innerHTML = list.length ? list.map(d => `
    <div class="dcard"><h3>${esc(d.name)}</h3><div class="spec">${esc(d.specialty)}</div>
      <div class="meta">${d.years} yrs experience · ${d.hours[0]}:00–${d.hours[1]}:00 daily</div>
      <button onclick="bookDoctor('${d._id}')">Book appointment</button></div>`).join('')
    : '<div class="empty">No doctors available.</div>';
}

init();
