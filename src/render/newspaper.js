export function getStoryUrl(story) {
  return story.url || `https://news.ycombinator.com/item?id=${story.id}`;
}

export function formatCommentCount(descendants) {
  return descendants ?? 0;
}

export function formatRelativeTime(unixSeconds) {
  const now = Date.now();
  const then = unixSeconds * 1000;
  const diffSec = Math.round((then - now) / 1000);
  const absSec = Math.abs(diffSec);

  const rtf = new Intl.RelativeTimeFormat('en-US', { numeric: 'auto' });

  if (absSec < 60) {
    return rtf.format(diffSec, 'second');
  }
  if (absSec < 3600) {
    return rtf.format(Math.round(diffSec / 60), 'minute');
  }
  if (absSec < 86400) {
    return rtf.format(Math.round(diffSec / 3600), 'hour');
  }
  return rtf.format(Math.round(diffSec / 86400), 'day');
}

const REGION_IDS = ['headline', 'sections', 'listing'];

function setRegionLoading(container) {
  const p = document.createElement('p');
  p.className = 'region-loading';
  p.textContent = 'Loading…';
  container.replaceChildren(p);
}

export function showLoading() {
  for (const id of REGION_IDS) {
    const el = document.getElementById(id);
    if (el) setRegionLoading(el);
  }
}

export function clearRegions() {
  for (const id of REGION_IDS) {
    document.getElementById(id)?.replaceChildren();
  }
}

export function hideError() {
  const el = document.getElementById('error');
  if (!el) return;
  el.hidden = true;
  el.textContent = '';
}

export function showError(message) {
  const el = document.getElementById('error');
  if (!el) return;
  el.textContent = message;
  el.hidden = false;
}

export function setNewspaperBusy(busy) {
  const newspaper = document.querySelector('.newspaper');
  if (!newspaper) return;
  if (busy) {
    newspaper.setAttribute('aria-busy', 'true');
  } else {
    newspaper.removeAttribute('aria-busy');
  }
}

function createStoryLink(story) {
  const a = document.createElement('a');
  a.href = getStoryUrl(story);
  a.target = '_blank';
  a.rel = 'noopener noreferrer';
  a.textContent = story.title;
  return a;
}

function createMetaLine(story, { includeTime = false } = {}) {
  const meta = document.createElement('p');
  meta.className = 'story-meta';

  const comments = formatCommentCount(story.descendants);
  const commentLabel = comments === 1 ? 'comment' : 'comments';
  const parts = [
    `${story.score} points`,
    `by ${story.by}`,
    `${comments} ${commentLabel}`,
  ];

  if (includeTime) {
    parts.push(formatRelativeTime(story.time));
  }

  meta.textContent = parts.join(' · ');
  return meta;
}

export function renderHeadline(story) {
  const container = document.getElementById('headline');
  if (!container) return;

  const article = document.createElement('article');
  article.className = 'story-headline';

  const title = document.createElement('h2');
  title.className = 'story-headline__title';
  title.appendChild(createStoryLink(story));

  article.appendChild(title);
  article.appendChild(createMetaLine(story, { includeTime: true }));

  container.replaceChildren(article);
}

export function renderSections(stories) {
  const container = document.getElementById('sections');
  if (!container) return;

  const label = document.createElement('p');
  label.className = 'region__label';
  label.textContent = 'Sections';

  const grid = document.createElement('div');
  grid.className = 'story-sections';

  for (const story of stories) {
    const card = document.createElement('article');
    card.className = 'story-card';

    const title = document.createElement('h3');
    title.className = 'story-card__title';
    title.appendChild(createStoryLink(story));

    card.appendChild(title);
    card.appendChild(createMetaLine(story));
    grid.appendChild(card);
  }

  container.replaceChildren(label, grid);
}

export function renderListing(stories) {
  const container = document.getElementById('listing');
  if (!container) return;

  const label = document.createElement('p');
  label.className = 'region__label';
  label.textContent = 'More stories';

  const list = document.createElement('ol');
  list.className = 'story-listing';

  stories.forEach((story, index) => {
    const rank = index + 5;
    const li = document.createElement('li');
    li.className = 'story-listing__row';

    const rankEl = document.createElement('span');
    rankEl.className = 'story-listing__rank';
    rankEl.textContent = String(rank);

    const body = document.createElement('div');
    body.className = 'story-listing__body';

    const title = document.createElement('h3');
    title.className = 'story-listing__title';
    title.appendChild(createStoryLink(story));

    body.appendChild(title);
    body.appendChild(createMetaLine(story));

    li.appendChild(rankEl);
    li.appendChild(body);
    list.appendChild(li);
  });

  container.replaceChildren(label, list);
}
