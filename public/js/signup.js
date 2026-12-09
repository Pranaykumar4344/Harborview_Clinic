/* Signup page: creates the account, logs the patient in, then continues. */

const doctorId = new URLSearchParams(location.search).get('doctor');
const nextPage = doctorId ? 'book.html?doctor=' + encodeURIComponent(doctorId) : 'index.html';

async function init() {
  const user = await getUser();
  if (user) return location.href = user.role === 'admin' ? 'admin.html' : nextPage;
  renderNav(null);
  if (doctorId) $('loginLink').href = 'login.html?doctor=' + encodeURIComponent(doctorId);
}

async function submitSignup(e) {
  e.preventDefault();
  try {
    await api('/auth/signup', 'POST', { name: $('name').value, email: $('email').value, password: $('password').value });
    location.href = nextPage;
  } catch (err) {
    showMsg('msg', err.message);
  }
}

init();
