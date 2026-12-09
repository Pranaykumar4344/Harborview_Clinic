/* Patient page: list my appointments, reschedule or cancel. */

async function init() {
  const user = await requireRole('user');
  if (user) load();
}

async function load() {
  const rows = await api('/appointments/mine');
  $('appList').innerHTML = rows.length ? rows.map(a => `
    <div class="approw"><div class="info"><b>${esc(a.doctorName)}</b><span>${a.date} · ${a.time}</span></div>
      <div class="acts"><span class="status ${a.status}">${a.status}</span>
      ${a.status === 'confirmed' ? `<button class="linkbtn" style="color:var(--teal)" onclick="location.href='book.html?doctor=${a.doctor}&edit=${a._id}'">Reschedule</button><button class="linkbtn" onclick="cancelAppt('${a._id}')">Cancel</button>` : ''}</div></div>`).join('')
    : '<div class="empty">No appointments yet. <a href="index.html#doctors"><b>Choose a doctor</b></a> to book one.</div>';
}

async function cancelAppt(id) {
  await api(`/appointments/${id}/status`, 'PUT', { status: 'cancelled' });
  load();
}

init();
