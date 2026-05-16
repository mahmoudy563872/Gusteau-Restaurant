'use strict';

// Outline 5: Functions - Responsibility: Validating and submitting login
async function validateLogin() {
  const userVal = getEl('#loginName')?.value.trim();
  const passVal = getEl('#loginPassword')?.value.trim();

  // Outline 8: Conditional Logic & Validation - Login input validation
  // Outline 10: User Feedback - Immediate error message
  if (!userVal || !passVal) return notify('Error: Please fill in all fields.');

  try {
    const credentials = {
      email: userVal.toLowerCase(),
      username: userVal,
      password: passVal
    };
    const result = userVal === 'Mahmoud'
      ? await api.adminLogin(credentials)
      : await api.login(credentials);

    const token = result?.token || result?.accessToken;
    const user = result?.user || result?.data || result;

    if (!token || !user) throw new Error('Invalid login response from server.');

    saveToken(token);
    saveSession(user);

    // Outline 10: Dynamic UI & Feedback - Show login result
    notify(user.role === 'admin' ? 'Welcome Admin!' : 'Login Success!');
    setTimeout(() => {
      window.location.href = user.role === 'admin' ? 'admin-dashboard.html' : 'index.html';
    }, 800);
  } catch (err) {
    // Outline 9: Error Handling - Catch invalid credentials
    notify(`Error: ${err.message}`);
  }
}

document.addEventListener('DOMContentLoaded', () => {
  setupGlobal();
  getEl('#loginBtn')?.addEventListener('click', (e) => {
    e.preventDefault();
    validateLogin();
  });
});
