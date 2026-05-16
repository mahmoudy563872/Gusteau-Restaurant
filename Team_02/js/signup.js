'use strict';

// Outline 5: Functions - Responsibility: Validating and submitting signup data
async function validateSignup() {
  const name = getEl('#signupName')?.value.trim();
  const email = getEl('#signupEmail')?.value.trim().toLowerCase();
  const phone = getEl('#signupPhone')?.value.trim();
  const address = getEl('#signupAddress')?.value.trim();
  const password = getEl('#signupPassword')?.value.trim();

  // Outline 8: Conditional Logic & Validation - Validate user input before processing
  // Outline 10: User Feedback - Show error messages in the UI
  if (!name || !email || !password) return notify('Error: All fields are required.');
  if (!email.includes('@')) return notify('Error: Invalid email format.');
  if (password.length < 6) return notify('Error: Password too short.');

  try {
    const result = await api.signup({ name, email, phone, address, password });
    // Outline 1: Objects & Classes - Handling response objects
    const token = result?.token || result?.accessToken;
    const user = result?.user || result?.data || result;

    if (token) saveToken(token);
    if (user) saveSession(user);

    // Outline 10: Dynamic UI & Feedback - Show confirmation message
    notify('Account created! You are logged in.');
    setTimeout(() => window.location.href = 'index.html', 900);
  } catch (err) {
    // Outline 9: Error Handling - User-friendly error message
    notify(`Error: ${err.message}`);
  }
}


// Outline 4: Event Listeners - Signup form submission
document.addEventListener('DOMContentLoaded', () => {
  setupGlobal();
  getEl('#signupBtn')?.addEventListener('click', (e) => {
    e.preventDefault();
    validateSignup();
  });
});
