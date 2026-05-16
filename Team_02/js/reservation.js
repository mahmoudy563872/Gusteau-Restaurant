'use strict';

function getReservationResultBox() {
  let box = getEl('#reservationResultBox');
  const formPanel = getEl('.form-panel');

  if (!box && formPanel) {
    box = document.createElement('section');
    box.id = 'reservationResultBox';
    box.className = 'form-panel reservation-result-box hidden';
    formPanel.insertAdjacentElement('afterend', box);
  }
  return box;
}

function showReservationResult(reservation) {
  const box = getReservationResultBox();
  if (!box) return;

  box.innerHTML = `
    <h2>Reservation saved</h2>
    <p><b>Reservation ID:</b> ${reservation._id || reservation.id || 'Saved'}</p>
    <p><b>Name:</b> ${reservation.name}</p>
    <p><b>Phone:</b> ${reservation.phone}</p>
    ${reservation.email ? `<p><b>Email:</b> ${reservation.email}</p>` : ''}
    <p><b>Date:</b> ${reservation.date}</p>
    <p><b>Time:</b> ${reservation.time}</p>
    <p><b>Guests:</b> ${reservation.guests}</p>
    <p><b>Status:</b> ${reservation.status || 'pending'}</p>
  `;
  box.classList.remove('hidden');
}

async function validateAndSave() {
  if (!requireLogin()) return;

  const name = getEl('#resName')?.value.trim();
  const phone = getEl('#resPhone')?.value.trim();
  const email = getEl('#resEmail')?.value.trim() || '';
  const date = getEl('#resDate')?.value;
  const time = getEl('#resTime')?.value;
  const guests = Number(getEl('#resGuests')?.value);
  const message = getEl('#resMessage')?.value.trim() || '';

  // Outline 8: Logic & Validation - Form validation with error messages
  // Outline 10: User Feedback - Error messaging for empty or invalid input
  if (!name || name.length < 3) return notify('Error: Name too short.');
  if (!phone || phone.length < 8) return notify('Error: Invalid phone.');
  if (!date || !time) return notify('Error: Missing date/time.');
  if (!guests || guests < 1) return notify('Error: Please enter number of guests.');

  try {
    const result = await api.createReservation({ name, phone, email, date, time, guests, message });
    const reservation = result?.reservation || result?.data || result;
    showReservationResult(reservation);
    notify('Success! Table booked.');

    ['#resName', '#resPhone', '#resEmail', '#resDate', '#resTime', '#resGuests', '#resMessage'].forEach(id => {
      const el = getEl(id);
      if (el) el.value = '';
    });
  } catch (err) {

    // Outline 9: Error Handling - try...catch for robust logic
    notify(`Error: ${err.message}`);
  }
}

document.addEventListener('DOMContentLoaded', () => {
  setupGlobal();
  getEl('#reservationBtn')?.addEventListener('click', (e) => {
    e.preventDefault();
    validateAndSave();
  });
});
