/* Booking page: pick a day and slot. Also used to reschedule (?edit=appointmentId). */

const params = new URLSearchParams(location.search);
const doctorId = params.get('doctor'), editId = params.get('edit');
const days = next7Days();
let doctor = null, activeDay = 0, selectedSlot = null, taken = [];

async function init() {
  const user = await requireRole('user', '?doctor=' + encodeURIComponent(doctorId || ''));
  if (!user) return;

  const doctors = await api('/doctors');
  doctor = doctors.find(d => d._id === doctorId);
  if (!doctor) return location.href = 'index.html#doctors';

  $('title').textContent = (editId ? 'Reschedule with ' : 'Book with ') + doctor.name;
  $('specialty').textContent = doctor.specialty;
  $('pName').value = user.name;
  $('pEmail').value = user.email;

  $('dayTabs').innerHTML = days.map((d, i) => `<button class="daytab ${i === 0 ? 'active' : ''}" data-i="${i}">${fmtDate(d)}</button>`).join('');
  document.querySelectorAll('.daytab').forEach(t => t.onclick = () => {
    document.querySelectorAll('.daytab').forEach(x => x.classList.remove('active'));
    t.classList.add('active');
    activeDay = +t.dataset.i;
    loadDay();
  });
  loadDay();
}

/* Fetch the booked times for the chosen day, then draw the slots. */
async function loadDay() {
  selectedSlot = null;
  const url = `/appointments/taken?doctor=${doctor._id}&date=${dayKey(days[activeDay])}` + (editId ? '&exclude=' + editId : '');
  taken = await api(url);
  renderSlots();
}

function renderSlots() {
  const day = days[activeDay], now = new Date();
  let html = '';
  for (let h = doctor.hours[0]; h < doctor.hours[1]; h++) for (const m of ['00', '30']) {
    const slot = h + ':' + m;
    const past = new Date(day.getFullYear(), day.getMonth(), day.getDate(), h, +m) <= now;
    html += `<button class="slot ${taken.includes(slot) || past ? 'taken' : ''} ${selectedSlot === slot ? 'selected' : ''}" data-slot="${slot}">${slot}</button>`;
  }
  const grid = $('slotGrid');
  grid.innerHTML = html;
  grid.querySelectorAll('.slot:not(.taken)').forEach(b => b.onclick = () => { selectedSlot = b.dataset.slot; renderSlots(); });
}

async function confirmBooking() {
  if (!selectedSlot) return showMsg('msg', 'Pick an open time slot.');
  const date = dayKey(days[activeDay]);
  try {
    if (editId) await api('/appointments/' + editId, 'PUT', { date, time: selectedSlot });
    else await api('/appointments', 'POST', { doctorId: doctor._id, date, time: selectedSlot, phone: $('pPhone').value.trim() });

    $('confirmBtn').disabled = true;
    showMsg('msg', (editId ? 'Appointment rescheduled to ' : 'Appointment confirmed for ') + date + ' at ' + selectedSlot + '.', true);
    setTimeout(() => location.href = 'appointments.html', 1200);
  } catch (err) {
    showMsg('msg', err.message);
    loadDay();
  }
}

init();
