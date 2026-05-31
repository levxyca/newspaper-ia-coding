import './styles/newspaper.css';

function setEditionDate() {
  const el = document.getElementById('edition-date');
  if (!el) return;

  const now = new Date();
  const formatted = new Intl.DateTimeFormat('en-US', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  }).format(now);

  const isoDate = now.toISOString().slice(0, 10);

  el.textContent = formatted;
  el.setAttribute('datetime', isoDate);
}

document.addEventListener('DOMContentLoaded', setEditionDate);
