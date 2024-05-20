document.addEventListener('DOMContentLoaded', () => {
  document.querySelectorAll('.accordion').forEach(btn => {
    btn.addEventListener('click', () => {
      const isActive = btn.classList.toggle('active');
      btn.setAttribute('aria-expanded', String(isActive));
      const panel = btn.nextElementSibling;
      panel.style.maxHeight = isActive ? `${panel.scrollHeight}px` : null;
    });
  });

  const form = document.getElementById('support-form');
  const feedback = document.getElementById('support-feedback');

  function showFeedback(message, type) {
    feedback.textContent = message;
    feedback.className = `support-feedback ${type}`;
    feedback.hidden = false;
  }

  form?.addEventListener('submit', (e) => {
    e.preventDefault();
    const name = document.getElementById('support-name').value.trim();
    const email = document.getElementById('support-email').value.trim();
    const message = document.getElementById('support-message').value.trim();

    if (!name || !email || !message) {
      showFeedback('Please fill in your name, email, and message.', 'error');
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      showFeedback('Please enter a valid email address.', 'error');
      return;
    }

    showFeedback(`Thank you, ${name}! Your support request has been received. We'll reply to ${email} shortly.`, 'success');
    form.reset();
  });
});
