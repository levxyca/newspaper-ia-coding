import './styles/newspaper.css';
import { fetchTopStoryIds, fetchStories } from './api/hn.js';
import {
  renderHeadline,
  renderSections,
  renderListing,
} from './render/newspaper.js';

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

document.addEventListener('DOMContentLoaded', async () => {
  setEditionDate();

  try {
    const ids = await fetchTopStoryIds(10);
    const stories = await fetchStories(ids);

    if (stories.length < 10) {
      console.warn(
        `Expected 10 HN stories, received ${stories.length}; skipping render`,
      );
      return;
    }

    renderHeadline(stories[0]);
    renderSections(stories.slice(1, 4));
    renderListing(stories.slice(4, 10));

    if (import.meta.env.DEV) {
      console.log(
        'HN top stories:',
        stories.map((s) => ({ title: s.title, score: s.score, by: s.by })),
      );
    }
  } catch (err) {
    console.error('Failed to load HN stories:', err);
  }
});
