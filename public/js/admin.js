/* Admin page: dashboard numbers, manage doctors, set appointment statuses. */

async function init() {
  const user = await requireRole('admin');
  if (user) loadAll();
}

async function loadAll() {
  const [stats, doctors, appts] = await Promise.all([api('/admin/stats'), api('/doctors'), api('/appointments')]);

  $('aStats').innerHTML = [
    [stats.doctors, 'Doctors'], [stats.patients, 'Registered patients'], [stats.confirmed, 'Upcoming'],
    [stats.completed, 'Completed'], [stats.expired, 'Expired'], [stats.cancelled, 'Cancelled']
  ].map(x => `<div class="astat"><b>${x[0]}</b><span>${x[1]}</span></div>`).join('');

  $('adminDocs').innerHTML = doctors.length ? doctors.map(d => `
    <div class="approw"><div class="info"><b>${esc(d.name)}</b><span>${esc(d.specialty)} · ${d.years} yrs · ${d.hours[0]}:00–${d.hours[1]}:00</span></div>
      <button class="linkbtn" onclick="removeDoctor('${d._id}')">Remove</button></div>`).join('')
    : '<div class="empty">No doctors yet. Add one above.</div>';

  $('adminAppts').innerHTML = appts.length ? appts.map(a => `
    <div class="approw"><div class="info"><b>${esc(a.patientName)}</b> with ${esc(a.doctorName)}<span>${a.date} · ${a.time} · ${esc(a.patientEmail)}</span></div>
      <div class="acts"><span class="status ${a.status}">${a.status}</span>
      ${a.status === 'confirmed' ? `<button class="btn btn-solid-dark sm" onclick="setStatus('${a._id}','completed')">Mark completed</button><button class="btn btn-sand sm" onclick="setStatus('${a._id}','expired')">Mark expired</button><button class="linkbtn" onclick="setStatus('${a._id}','cancelled')">Cancel</button>` : ''}
      ${a.status === 'expired' ? `<button class="btn btn-solid-dark sm" onclick="setStatus('${a._id}','completed')">Mark completed</button>` : ''}
      ${a.status === 'cancelled' || a.status === 'expired' ? `<button class="btn btn-sand sm" onclick="setStatus('${a._id}','confirmed')">Reopen</button>` : ''}</div></div>`).join('')
    : '<div class="empty">No appointments booked yet.</div>';
}

async function addDoctor() {
  try {
    await api('/doctors', 'POST', {
      name: $('dName').value.trim(), specialty: $('dSpec').value.trim(),
      years: $('dYears').value, from: $('dFrom').value, to: $('dTo').value
    });
    $('dName').value = '';
    $('dSpec').value = '';
    loadAll();
  } catch (err) {
    alert(err.message);
  }
}

async function removeDoctor(id) {
  if (!confirm('Remove this doctor? Existing appointments stay on record.')) return;
  await api('/doctors/' + id, 'DELETE');
  loadAll();
}

async function setStatus(id, status) {
  await api(`/appointments/${id}/status`, 'PUT', { status });
  loadAll();
}

init();
