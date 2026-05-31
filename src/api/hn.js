export const HN_API_BASE = 'https://hacker-news.firebaseio.com/v0';

async function fetchJson(url) {
  let res;
  try {
    res = await fetch(url);
  } catch (err) {
    throw new Error(`HN API network error: ${url} (${err.message})`);
  }

  if (!res.ok) {
    throw new Error(`HN API ${res.status}: ${url}`);
  }

  return res.json();
}

function normalizeStory(item, id) {
  if (item == null) {
    throw new Error(`HN API invalid item: id ${id} returned null`);
  }

  if (item.id == null || !item.title || !item.by) {
    throw new Error(
      `HN API invalid item: id ${id} missing required fields (id, title, by)`,
    );
  }

  if (item.time == null) {
    throw new Error(`HN API invalid item: id ${id} missing time`);
  }

  return {
    id: item.id,
    title: item.title,
    url: item.url,
    score: item.score ?? 0,
    by: item.by,
    time: item.time,
    descendants: item.descendants,
  };
}

export async function fetchTopStoryIds(limit = 10) {
  const data = await fetchJson(`${HN_API_BASE}/topstories.json`);

  if (!Array.isArray(data)) {
    throw new Error('HN API topstories.json did not return an array');
  }

  if (data.length === 0) {
    throw new Error('HN API topstories.json returned an empty array');
  }

  return data.slice(0, limit);
}

export async function fetchStory(id) {
  const item = await fetchJson(`${HN_API_BASE}/item/${id}.json`);
  return normalizeStory(item, id);
}

export async function fetchStories(ids) {
  return Promise.all(ids.map((id) => fetchStory(id)));
}
