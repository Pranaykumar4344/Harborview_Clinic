/* Login page: patients go back to where they were, admins go to the dashboard. */

const doctorId = new URLSearchParams(location.search).get('doctor');

const homeFor = user =>
  user.role === 'admin' ? 'admin.html'
  : doctorId ? 'book.html?doctor=' + encodeURIComponent(doctorId)
  : 'index.html';

async function init() {
  const user = await getUser();
  if (user) return location.href = homeFor(user);
  renderNav(null);
  if (doctorId) $('signupLink').href = 'signup.html?doctor=' + encodeURIComponent(doctorId);
}

async function submitLogin(e) {
  e.preventDefault();
  try {
    const user = await api('/auth/login', 'POST', { email: $('email').value, password: $('password').value });
    location.href = homeFor(user);
  } catch (err) {
    showMsg('msg', err.message);
  }
}

init();
