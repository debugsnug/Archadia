document.addEventListener('DOMContentLoaded', () => {
  const form = document.getElementById('reset-form');
  const emailInput = document.getElementById('reset-email');
  const messageEl = document.getElementById('reset-message');

  function showMessage(text, type) {
    messageEl.textContent = text;
    messageEl.className = `auth-message ${type}`;
    messageEl.hidden = false;
  }

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const email = emailInput.value.trim();

    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      showMessage('Please enter a valid email address.', 'error');
      return;
    }

    showMessage(`If an account exists for ${email}, a password reset link has been sent.`, 'success');
    form.reset();
  });
});
