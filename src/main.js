import './styles/newspaper.css';
import { fetchTopStoryIds, fetchStories } from './api/hn.js';
import {
  renderHeadline,
  renderSections,
  renderListing,
  showLoading,
  clearRegions,
  hideError,
  showError,
  setNewspaperBusy,
} from './render/newspaper.js';

const ERROR_MSG =
  "Could not load today's stories. Check your connection and reload.";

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

async function loadEdition() {
  hideError();
  showLoading();
  setNewspaperBusy(true);

  try {
    const ids = await fetchTopStoryIds(10);
    const stories = await fetchStories(ids);

    if (stories.length !== 10) {
      throw new Error(`Expected 10 stories, received ${stories.length}`);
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
    clearRegions();
    showError(ERROR_MSG);
  } finally {
    setNewspaperBusy(false);
  }
}

document.addEventListener('DOMContentLoaded', () => {
  setEditionDate();
  loadEdition();
});
