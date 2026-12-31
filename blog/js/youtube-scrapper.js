(() => {
  const channels = ['UCDBAVzfX3yZ1hah0FHnOoaA', 'UC4q2QOe3Ht73lVO-31JnkQQ', 'UCS3_H_feQRm4QbXipKTvSrw', 'UCZW0yRW2HK7_fzgL9HQu9ZA', 'UCRpdlPk671uOMiBtf5HtB3Q', 'UCugNO83_V7xZLzCsjpABGeg'];
  const apiKey = 'AIzaSyC9gghahjuzwathjU4GGIwlKE3_H2a57HE';
  const button = document.querySelector('#load-videos');
  const response = document.querySelector('#response');
  if (!button || !response) return;

  async function fetchChannel(channelId) {
    const url = new URL('https://www.googleapis.com/youtube/v3/search');
    url.search = new URLSearchParams({
      key: apiKey, channelId, part: 'snippet', order: 'date',
      type: 'video', maxResults: '2',
    });
    const result = await fetch(url);
    const data = await result.json();
    if (!result.ok || data.error) throw new Error('YouTube request failed');
    return Array.isArray(data.items) ? data.items : [];
  }

  function makeVideoLink(item) {
    const id = item?.id?.videoId;
    const title = item?.snippet?.title;
    if (typeof id !== 'string' || !/^[A-Za-z0-9_-]{11}$/.test(id) || typeof title !== 'string') return null;
    const row = document.createElement('li');
    const link = document.createElement('a');
    link.href = `https://www.youtube.com/watch?v=${encodeURIComponent(id)}`;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    link.textContent = title;
    const details = document.createElement('span');
    details.className = 'video-details';
    const channel = item.snippet.channelTitle || 'YouTube';
    const date = new Date(item.snippet.publishedAt);
    details.textContent = Number.isNaN(date.getTime())
      ? channel
      : `${channel} · ${new Intl.DateTimeFormat('en', { year: 'numeric', month: 'short', day: 'numeric', timeZone: 'UTC' }).format(date)}`;
    row.append(link, details);
    return row;
  }

  button.addEventListener('click', async () => {
    button.disabled = true;
    button.textContent = 'Loading…';
    response.textContent = 'Loading recent videos…';
    try {
      const results = await Promise.allSettled(channels.map(fetchChannel));
      const items = results.flatMap(result => result.status === 'fulfilled' ? result.value : []);
      items.sort((a, b) => Date.parse(b.snippet?.publishedAt || '') - Date.parse(a.snippet?.publishedAt || ''));
      const list = document.createElement('ul');
      list.className = 'video-list';
      items.forEach(item => {
        const row = makeVideoLink(item);
        if (row) list.append(row);
      });
      response.replaceChildren();
      if (list.children.length) {
        response.append(list);
        if (results.some(result => result.status === 'rejected')) {
          const note = document.createElement('p');
          note.textContent = 'Some channels could not be loaded. Please try again later.';
          response.append(note);
        }
      } else {
        response.textContent = results.some(result => result.status === 'rejected')
          ? 'Recent videos could not be loaded. The YouTube API may be unavailable or its quota reached.'
          : 'No recent videos were found.';
      }
    } catch (_) {
      response.textContent = 'Recent videos could not be loaded. Please try again later.';
    } finally {
      button.disabled = false;
      button.textContent = 'Load recent videos';
    }
  });
})();
