(() => {
  const API_BASE =
    window.location.port === '5000' ? '/api' : 'http://localhost:5000/api';

  // Footer year
  const yearSpan = document.getElementById('year-span');
  if (yearSpan) yearSpan.textContent = String(new Date().getFullYear());

  // Mobile Hamburger Menu Toggle
  const mobileMenuBtn = document.getElementById('mobile-menu-btn');
  const mobileMenu = document.getElementById('mobile-menu');
  const iconOpen = document.getElementById('menu-icon-open');
  const iconClose = document.getElementById('menu-icon-close');

  if (mobileMenuBtn && mobileMenu) {
    const toggleMenu = (forceClose = false) => {
      const currentlyOpen = mobileMenuBtn.getAttribute('aria-expanded') === 'true';
      const nextOpen = forceClose ? false : !currentlyOpen;
      mobileMenuBtn.setAttribute('aria-expanded', String(nextOpen));
      mobileMenu.classList.toggle('hidden', !nextOpen);
      iconOpen.classList.toggle('hidden', nextOpen);
      iconClose.classList.toggle('hidden', !nextOpen);
    };

    mobileMenuBtn.addEventListener('click', () => toggleMenu());
    document.querySelectorAll('.mobile-nav-link').forEach((link) => {
      link.addEventListener('click', () => toggleMenu(true));
    });
  }

  // Quick Mood Picker Elements
  const moodButtonsEl = document.getElementById('mood-buttons');
  const moodLoadingEl = document.getElementById('mood-loading');
  const moodErrorEl = document.getElementById('mood-error');
  const moodErrorTextEl = document.getElementById('mood-error-text');
  const moodRetryBtn = document.getElementById('mood-retry-btn');
  const moodHeaderEl = document.getElementById('selected-mood-header');
  const moodTitleEl = document.getElementById('selected-mood-title');
  const moodDescEl = document.getElementById('selected-mood-desc');
  const moodCountEl = document.getElementById('selected-mood-count');
  const moodSongsGridEl = document.getElementById('mood-songs-grid');
  const openMoodAppLink = document.getElementById('open-mood-in-app');
  const audioPreviewEl = document.getElementById('landing-audio-preview');

  let activeMoodName = null;
  let activeAudioSongId = null;
  let lastFailedAction = null;

  function formatDuration(seconds) {
    const mins = Math.floor((seconds || 0) / 60);
    const secs = Math.floor((seconds || 0) % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  }

  function setLoading(isLoading) {
    moodLoadingEl.classList.toggle('hidden', !isLoading);
    moodLoadingEl.classList.toggle('flex', isLoading);
  }

  function setError(message, retryCallback) {
    if (!message) {
      moodErrorEl.classList.add('hidden');
      moodErrorEl.classList.remove('flex');
      lastFailedAction = null;
      return;
    }
    moodErrorTextEl.textContent = message;
    moodErrorEl.classList.remove('hidden');
    moodErrorEl.classList.add('flex');
    lastFailedAction = retryCallback || null;
  }

  if (moodRetryBtn) {
    moodRetryBtn.addEventListener('click', () => {
      if (typeof lastFailedAction === 'function') {
        lastFailedAction();
      }
    });
  }

  function stopPreviewAudio() {
    if (!audioPreviewEl) return;
    audioPreviewEl.pause();
    audioPreviewEl.currentTime = 0;
    activeAudioSongId = null;
    document.querySelectorAll('[data-preview-btn]').forEach((btn) => {
      btn.textContent = '▶ Preview';
      btn.setAttribute('aria-pressed', 'false');
    });
  }

  if (audioPreviewEl) {
    audioPreviewEl.addEventListener('ended', stopPreviewAudio);
    audioPreviewEl.addEventListener('error', () => {
      stopPreviewAudio();
      setError('Unable to stream preview track right now. Try opening the main MoodTunes app.', null);
    });
  }

  function getMoodSvg(name) {
    const key = String(name || '').toLowerCase();
    const icons = {
      happy: '<svg class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="4"/><path stroke-linecap="round" d="M12 2v2m0 16v2M4.93 4.93l1.41 1.41m11.32 11.32l1.41 1.41M2 12h2m16 0h2M4.93 19.07l1.41-1.41m11.32-11.32l1.41-1.41"/></svg>',
      sad: '<svg class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M16 13a4 4 0 00-1-7.87A5.5 5.5 0 004.5 7.5a3.5 3.5 0 00.5 6.96"/><path stroke-linecap="round" d="M8 17l-1 3m5-3l-1 3m5-3l-1 3"/></svg>',
      workout: '<svg class="h-4 w-4" fill="currentColor" viewBox="0 0 24 24"><path d="M13 2L4 14h6l-1 8 9-12h-6l1-8z"/></svg>',
      study: '<svg class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M2 5.5A2.5 2.5 0 014.5 3H11v17H4.5A2.5 2.5 0 012 17.5v-12zM22 5.5A2.5 2.5 0 0019.5 3H13v17h6.5a2.5 2.5 0 002.5-2.5v-12z"/></svg>',
      relax: '<svg class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M5 19c8 0 14-6 14-14-8 0-14 6-14 14z"/><path stroke-linecap="round" d="M5 19l6-6"/></svg>',
      party: '<svg class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M12 2l2.2 6.2L20 10l-5.8 2.2L12 19l-2.2-6.8L4 10l5.8-1.8L12 2z"/></svg>',
    };
    return icons[key] || '';
  }

  function renderMoodButtons(moods) {
    moodButtonsEl.innerHTML = '';
    moods.forEach((mood) => {
      const isSelected = activeMoodName && activeMoodName.toLowerCase() === mood.name.toLowerCase();
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.dataset.mood = mood.name;
      btn.setAttribute('aria-pressed', String(isSelected));
      btn.className = isSelected
        ? 'inline-flex items-center gap-2 rounded-full bg-[#1DB954] px-5 py-2.5 text-sm font-bold text-black shadow-md transition focus:outline-none focus:ring-2 focus:ring-white'
        : 'inline-flex items-center gap-2 rounded-full border border-white/15 bg-[#181818] px-5 py-2.5 text-sm font-semibold text-neutral-200 hover:bg-[#282828] hover:text-white transition focus:outline-none focus:ring-2 focus:ring-[#1DB954]';
      btn.innerHTML = `<span aria-hidden="true">${getMoodSvg(mood.name)}</span><span>${mood.name}</span>`;
      btn.addEventListener('click', () => selectMood(mood.name, moods));
      moodButtonsEl.appendChild(btn);
    });
  }

  function renderSongs(mood, songs) {
    moodHeaderEl.classList.remove('hidden');
    moodHeaderEl.classList.add('flex');
    moodTitleEl.textContent = `${mood.name} Smart Mix`;
    moodDescEl.textContent = mood.description;
    moodCountEl.textContent = `${songs.length} tracks`;

    if (openMoodAppLink) {
      openMoodAppLink.href = `http://localhost:5173/mood/${encodeURIComponent(mood.name)}`;
    }

    moodSongsGridEl.innerHTML = '';
    if (!songs.length) {
      moodSongsGridEl.innerHTML =
        '<p class="col-span-full rounded-xl border border-white/10 bg-[#181818] p-6 text-center text-neutral-400">No tracks found for this mood yet.</p>';
      return;
    }

    songs.forEach((song) => {
      const card = document.createElement('article');
      card.className =
        'group flex flex-col justify-between rounded-2xl border border-white/10 bg-[#181818] p-4 hover:bg-[#242424] transition';

      const topRow = document.createElement('div');
      topRow.className = 'flex items-center gap-4';

      const cover = document.createElement('div');
      cover.className =
        'relative flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-xl text-2xl font-bold text-white/90 shadow-lg';
      cover.style.background = song.color || 'linear-gradient(135deg, #1DB954, #191414)';
      if (song.imageUrl) {
        const img = document.createElement('img');
        img.src = song.imageUrl;
        img.alt = song.artist || song.title;
        img.className = 'h-full w-full object-cover object-top';
        img.onerror = () => {
          img.remove();
          cover.textContent = '♫';
        };
        cover.appendChild(img);
      } else {
        cover.setAttribute('aria-hidden', 'true');
        cover.textContent = '♫';
      }

      const meta = document.createElement('div');
      meta.className = 'min-w-0 flex-1';

      const title = document.createElement('h4');
      title.className = 'truncate text-base font-bold text-white';
      title.textContent = song.title;

      const artist = document.createElement('p');
      artist.className = 'truncate text-sm text-neutral-400';
      artist.textContent = `${song.artist} • ${song.album}`;

      const tags = document.createElement('div');
      tags.className = 'mt-1.5 flex flex-wrap items-center gap-1.5';

      const genreBadge = document.createElement('span');
      genreBadge.className = 'rounded bg-[#2A2A2A] px-2 py-0.5 text-[11px] font-medium text-neutral-300';
      genreBadge.textContent = song.genre;
      tags.appendChild(genreBadge);

      (song.moodTags || []).forEach((tag) => {
        const t = document.createElement('span');
        t.className = 'rounded bg-[#1DB954]/15 px-2 py-0.5 text-[11px] font-semibold text-[#1DB954]';
        t.textContent = tag;
        tags.appendChild(t);
      });

      meta.appendChild(title);
      meta.appendChild(artist);
      meta.appendChild(tags);
      topRow.appendChild(cover);
      topRow.appendChild(meta);

      const bottomRow = document.createElement('div');
      bottomRow.className = 'mt-4 flex items-center justify-between border-t border-white/10 pt-3 text-xs text-neutral-400';

      const stats = document.createElement('span');
      stats.textContent = `${formatDuration(song.duration)} • ${(song.plays || 0).toLocaleString()} plays`;

      const previewBtn = document.createElement('button');
      previewBtn.type = 'button';
      previewBtn.dataset.previewBtn = song._id;
      previewBtn.setAttribute('aria-label', `Preview ${song.title} by ${song.artist}`);
      previewBtn.setAttribute('aria-pressed', 'false');
      previewBtn.className =
        'rounded-full bg-[#1DB954] px-3.5 py-1.5 text-xs font-bold text-black hover:bg-[#1ED760] transition focus:outline-none focus:ring-2 focus:ring-white';
      previewBtn.textContent = '▶ Preview';

      previewBtn.addEventListener('click', async () => {
        if (!audioPreviewEl) return;
        if (activeAudioSongId === song._id && !audioPreviewEl.paused) {
          stopPreviewAudio();
          return;
        }
        stopPreviewAudio();
        try {
          audioPreviewEl.src = song.audioUrl;
          await audioPreviewEl.play();
          activeAudioSongId = song._id;
          previewBtn.textContent = '⏸ Pause';
          previewBtn.setAttribute('aria-pressed', 'true');
        } catch {
          stopPreviewAudio();
          setError('Audio playback was blocked or unavailable in this browser.', null);
        }
      });

      bottomRow.appendChild(stats);
      bottomRow.appendChild(previewBtn);

      card.appendChild(topRow);
      card.appendChild(bottomRow);
      moodSongsGridEl.appendChild(card);
    });
  }

  async function selectMood(moodName, cachedMoods) {
    activeMoodName = moodName;
    if (Array.isArray(cachedMoods)) {
      renderMoodButtons(cachedMoods);
    }
    stopPreviewAudio();
    setError(null);
    setLoading(true);

    try {
      const response = await fetch(`${API_BASE}/moods/${encodeURIComponent(moodName)}/songs?limit=6`);
      const payload = await response.json();

      if (!response.ok || !payload.success) {
        throw new Error(payload.message || 'Failed to load mood songs');
      }

      renderSongs(payload.data.mood, payload.data.songs || []);
    } catch (err) {
      setError(err.message || 'Could not reach MoodTunes API', () => selectMood(moodName, cachedMoods));
    } finally {
      setLoading(false);
    }
  }

  async function loadMoods() {
    setError(null);
    setLoading(true);
    try {
      const response = await fetch(`${API_BASE}/moods`);
      const payload = await response.json();
      if (!response.ok || !payload.success) {
        throw new Error(payload.message || 'Failed to fetch moods');
      }
      const moods = payload.data || [];
      if (moods.length > 0) {
        activeMoodName = moods[0].name;
        renderMoodButtons(moods);
        await selectMood(moods[0].name, moods);
      } else {
        setLoading(false);
      }
    } catch (err) {
      setLoading(false);
      setError(err.message || 'Could not connect to MoodTunes API', loadMoods);
    }
  }

  if (moodButtonsEl) {
    loadMoods();
  }

  // Contact / Feedback Form Validation & Submission
  const feedbackForm = document.getElementById('feedback-form');
  const nameInput = document.getElementById('feedback-name');
  const emailInput = document.getElementById('feedback-email');
  const messageInput = document.getElementById('feedback-message');
  const nameError = document.getElementById('error-name');
  const emailError = document.getElementById('error-email');
  const messageError = document.getElementById('error-message');
  const feedbackStatus = document.getElementById('feedback-status');

  const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  function showFieldError(el, msg) {
    if (!el) return;
    if (msg) {
      el.textContent = msg;
      el.classList.remove('hidden');
    } else {
      el.textContent = '';
      el.classList.add('hidden');
    }
  }

  if (feedbackForm) {
    feedbackForm.addEventListener('submit', (e) => {
      e.preventDefault();
      feedbackStatus.classList.add('hidden');

      const nameVal = (nameInput.value || '').trim();
      const emailVal = (emailInput.value || '').trim();
      const messageVal = (messageInput.value || '').trim();

      let isValid = true;

      if (nameVal.length < 2) {
        showFieldError(nameError, 'Please enter your name (at least 2 characters).');
        isValid = false;
      } else {
        showFieldError(nameError, '');
      }

      if (!EMAIL_REGEX.test(emailVal)) {
        showFieldError(emailError, 'Please enter a valid email address.');
        isValid = false;
      } else {
        showFieldError(emailError, '');
      }

      if (messageVal.length < 10) {
        showFieldError(messageError, 'Feedback message must be at least 10 characters long.');
        isValid = false;
      } else {
        showFieldError(messageError, '');
      }

      if (!isValid) {
        feedbackStatus.textContent = 'Please fix the highlighted errors above before submitting.';
        feedbackStatus.className =
          'rounded-lg border border-red-500/40 bg-red-950/40 p-3.5 text-sm font-medium text-red-200';
        return;
      }

      feedbackStatus.textContent = `Thanks, ${nameVal}! Your feedback has been received by the MoodTunes team.`;
      feedbackStatus.className =
        'rounded-lg border border-[#1DB954]/40 bg-[#1DB954]/15 p-3.5 text-sm font-medium text-[#1ED760]';
      feedbackForm.reset();
    });
  }
})();
