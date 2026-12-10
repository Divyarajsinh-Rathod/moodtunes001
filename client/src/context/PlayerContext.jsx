import { createContext, useContext, useState, useRef, useCallback, useEffect } from 'react';
import api from '../api/axios';
import { useAuth } from './AuthContext';
import { useToast } from './ToastContext';

const PlayerContext = createContext(null);

export function PlayerProvider({ children }) {
  const audioRef = useRef(null);
  const { isAuthenticated } = useAuth();
  const { showToast } = useToast();

  const [queue, setQueue] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(-1);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(0.8);
  const [isMuted, setIsMuted] = useState(false);
  const [isShuffle, setIsShuffle] = useState(false);
  const [repeatMode, setRepeatMode] = useState('all'); // 'off' | 'all' | 'one'
  const [activeSidePanel, setActiveSidePanel] = useState('nowPlaying'); // null | 'nowPlaying' | 'queue'
  const [videoModalOpen, setVideoModalOpen] = useState(false);
  const [videoTab, setVideoTab] = useState('official'); // 'official' | 'canvas'
  const [playVersion, setPlayVersion] = useState(0);

  const currentSong = currentIndex >= 0 && currentIndex < queue.length ? queue[currentIndex] : null;

  const logSongPlay = useCallback(
    async (song) => {
      if (!isAuthenticated || !song?._id) return;
      try {
        await api.post('/history', { songId: song._id }, { _skipToast: true });
        setPlayVersion((v) => v + 1);
      } catch {
        // Non-blocking
      }
    },
    [isAuthenticated]
  );

  const startPlayback = useCallback(
    async (song) => {
      const audio = audioRef.current;
      if (!audio || !song?.audioUrl) {
        showToast('Audio source unavailable for this track', 'error');
        setIsPlaying(false);
        return;
      }

      try {
        if (audio.src !== song.audioUrl) {
          audio.src = song.audioUrl;
        }
        audio.volume = isMuted ? 0 : volume;
        setCurrentTime(0);
        setDuration(song.duration || 0);
        await audio.play();
        setIsPlaying(true);
        logSongPlay(song);
      } catch (err) {
        if (err?.name === 'AbortError') return;
        setIsPlaying(false);
        showToast(`Could not play "${song.title}". Audio failed to load.`, 'error');
      }
    },
    [isMuted, volume, logSongPlay, showToast]
  );

  const playSong = useCallback(
    (song, list = null) => {
      if (!song) return;

      if (currentSong && currentSong._id === song._id && !list) {
        const audio = audioRef.current;
        if (audio) {
          if (audio.paused) {
            audio
              .play()
              .then(() => setIsPlaying(true))
              .catch((err) => {
                if (err?.name !== 'AbortError') {
                  showToast('Audio playback failed', 'error');
                  setIsPlaying(false);
                }
              });
          } else {
            audio.pause();
            setIsPlaying(false);
          }
          return;
        }
      }

      let nextQueue = Array.isArray(list) && list.length > 0 ? list : queue;
      let nextIdx = nextQueue.findIndex((item) => item._id === song._id);

      if (nextIdx === -1) {
        nextQueue = [song, ...nextQueue];
        nextIdx = 0;
      }

      setQueue(nextQueue);
      setCurrentIndex(nextIdx);
      startPlayback(song);
    },
    [currentSong, queue, startPlayback, showToast]
  );

  const playQueue = useCallback(
    (songsList = [], startIndex = 0, shuffleStart = false) => {
      if (!Array.isArray(songsList) || songsList.length === 0) {
        showToast('No tracks available to play', 'info');
        return;
      }
      let nextList = [...songsList];
      if (shuffleStart && nextList.length > 1) {
        for (let i = nextList.length - 1; i > 0; i -= 1) {
          const j = Math.floor(Math.random() * (i + 1));
          [nextList[i], nextList[j]] = [nextList[j], nextList[i]];
        }
        setIsShuffle(true);
      }
      const safeIndex = Math.max(0, Math.min(startIndex, nextList.length - 1));
      setQueue(nextList);
      setCurrentIndex(safeIndex);
      startPlayback(nextList[safeIndex]);
    },
    [startPlayback, showToast]
  );

  const addToQueue = useCallback(
    (song) => {
      if (!song) return;
      if (!currentSong) {
        playSong(song, [song]);
        return;
      }
      setQueue((prev) => [...prev, song]);
      showToast(`Added "${song.title}" to queue`, 'success', 2200);
    },
    [currentSong, playSong, showToast]
  );

  const removeFromQueue = useCallback(
    (index) => {
      if (index === currentIndex) return;
      setQueue((prev) => prev.filter((_, idx) => idx !== index));
      if (index < currentIndex) {
        setCurrentIndex((c) => Math.max(0, c - 1));
      }
    },
    [currentIndex]
  );

  const jumpToQueueIndex = useCallback(
    (index) => {
      if (index < 0 || index >= queue.length) return;
      setCurrentIndex(index);
      startPlayback(queue[index]);
    },
    [queue, startPlayback]
  );

  const clearUpcomingQueue = useCallback(() => {
    if (!currentSong) {
      setQueue([]);
      setCurrentIndex(-1);
      return;
    }
    setQueue([currentSong]);
    setCurrentIndex(0);
    showToast('Cleared upcoming queue', 'info', 2000);
  }, [currentSong, showToast]);

  const togglePlay = useCallback(async () => {
    const audio = audioRef.current;
    if (!audio || !currentSong) return;

    if (audio.paused) {
      try {
        if (!audio.src) audio.src = currentSong.audioUrl;
        await audio.play();
        setIsPlaying(true);
      } catch (err) {
        if (err?.name !== 'AbortError') {
          setIsPlaying(false);
          showToast('Unable to resume audio playback', 'error');
        }
      }
    } else {
      audio.pause();
      setIsPlaying(false);
    }
  }, [currentSong, showToast]);

  const playNext = useCallback(() => {
    if (queue.length === 0) return;
    if (isShuffle && queue.length > 1) {
      let randIdx = currentIndex;
      while (randIdx === currentIndex) {
        randIdx = Math.floor(Math.random() * queue.length);
      }
      setCurrentIndex(randIdx);
      startPlayback(queue[randIdx]);
      return;
    }
    const nextIdx = (currentIndex + 1) % queue.length;
    setCurrentIndex(nextIdx);
    startPlayback(queue[nextIdx]);
  }, [queue, currentIndex, isShuffle, startPlayback]);

  const playPrev = useCallback(() => {
    if (queue.length === 0) return;
    const audio = audioRef.current;
    if (audio && audio.currentTime > 3) {
      audio.currentTime = 0;
      setCurrentTime(0);
      return;
    }
    const prevIdx = (currentIndex - 1 + queue.length) % queue.length;
    setCurrentIndex(prevIdx);
    startPlayback(queue[prevIdx]);
  }, [queue, currentIndex, startPlayback]);

  const seekTo = useCallback((seconds) => {
    const audio = audioRef.current;
    if (!audio || !Number.isFinite(seconds)) return;
    audio.currentTime = seconds;
    setCurrentTime(seconds);
  }, []);

  const changeVolume = useCallback((val) => {
    const clamped = Math.max(0, Math.min(1, Number(val)));
    setVolume(clamped);
    setIsMuted(clamped === 0);
    if (audioRef.current) {
      audioRef.current.volume = clamped;
    }
  }, []);

  const toggleMute = useCallback(() => {
    const nextMuted = !isMuted;
    setIsMuted(nextMuted);
    if (audioRef.current) {
      audioRef.current.volume = nextMuted ? 0 : volume;
    }
  }, [isMuted, volume]);

  const toggleShuffle = useCallback(() => {
    setIsShuffle((prev) => !prev);
  }, []);

  const cycleRepeatMode = useCallback(() => {
    setRepeatMode((prev) => (prev === 'off' ? 'all' : prev === 'all' ? 'one' : 'off'));
  }, []);

  const toggleSidePanel = useCallback((panel) => {
    setActiveSidePanel((prev) => (prev === panel ? null : panel));
  }, []);

  const pauseAudio = useCallback(() => {
    const audio = audioRef.current;
    if (audio && !audio.paused) {
      audio.pause();
      setIsPlaying(false);
    }
  }, []);

  const openVideoPlayer = useCallback(
    (song = null, list = null, preferredMode = null) => {
      const target = song || currentSong;
      const mode = preferredMode || (target?.youtubeId ? 'official' : 'canvas');
      setVideoTab(mode);

      if (song) {
        if (!currentSong || currentSong._id !== song._id) {
          let nextQueue = Array.isArray(list) && list.length > 0 ? list : queue;
          let nextIdx = nextQueue.findIndex((item) => item._id === song._id);
          if (nextIdx === -1) {
            nextQueue = [song, ...nextQueue];
            nextIdx = 0;
          }
          setQueue(nextQueue);
          setCurrentIndex(nextIdx);
          if (mode === 'canvas') {
            startPlayback(song);
          } else {
            pauseAudio();
            logSongPlay(song);
          }
        } else if (mode === 'official') {
          pauseAudio();
        } else if (!isPlaying) {
          togglePlay();
        }
      } else if (mode === 'official') {
        pauseAudio();
      }
      setVideoModalOpen(true);
    },
    [currentSong, queue, isPlaying, startPlayback, pauseAudio, logSongPlay, togglePlay]
  );

  const closeVideoPlayer = useCallback(() => {
    setVideoModalOpen(false);
  }, []);

  const handleTimeUpdate = useCallback(() => {
    if (audioRef.current) {
      setCurrentTime(audioRef.current.currentTime || 0);
    }
  }, []);

  const handleLoadedMetadata = useCallback(() => {
    if (audioRef.current && Number.isFinite(audioRef.current.duration)) {
      setDuration(audioRef.current.duration);
    }
  }, []);

  const handleEnded = useCallback(() => {
    if (repeatMode === 'one' && currentSong) {
      startPlayback(currentSong);
      return;
    }
    if (queue.length > 1) {
      if (repeatMode === 'off' && !isShuffle && currentIndex === queue.length - 1) {
        setIsPlaying(false);
        setCurrentTime(0);
        return;
      }
      playNext();
    } else if (repeatMode === 'all' && currentSong) {
      startPlayback(currentSong);
    } else {
      setIsPlaying(false);
      setCurrentTime(0);
    }
  }, [repeatMode, currentSong, queue.length, isShuffle, currentIndex, startPlayback, playNext]);

  const handleAudioError = useCallback(() => {
    if (!currentSong) return;
    setIsPlaying(false);
    showToast(`Failed to load audio for "${currentSong.title}"`, 'error');
  }, [currentSong, showToast]);

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = isMuted ? 0 : volume;
    }
  }, [volume, isMuted]);

  // Global keyboard shortcut: Spacebar to Play/Pause when not typing
  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.code !== 'Space') return;
      const tag = e.target?.tagName?.toLowerCase();
      if (['input', 'textarea', 'select', 'button', 'a'].includes(tag) || e.target?.isContentEditable) {
        return;
      }
      if (currentSong) {
        e.preventDefault();
        togglePlay();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [currentSong, togglePlay]);

  return (
    <PlayerContext.Provider
      value={{
        audioRef,
        queue,
        currentSong,
        currentIndex,
        isPlaying,
        currentTime,
        duration,
        volume,
        isMuted,
        isShuffle,
        repeatMode,
        activeSidePanel,
        videoModalOpen,
        videoTab,
        playVersion,
        playSong,
        playQueue,
        addToQueue,
        removeFromQueue,
        jumpToQueueIndex,
        clearUpcomingQueue,
        togglePlay,
        pauseAudio,
        playNext,
        playPrev,
        seekTo,
        changeVolume,
        toggleMute,
        toggleShuffle,
        cycleRepeatMode,
        toggleSidePanel,
        setActiveSidePanel,
        openVideoPlayer,
        closeVideoPlayer,
        setVideoTab,
        handleTimeUpdate,
        handleLoadedMetadata,
        handleEnded,
        handleAudioError,
      }}
    >
      {children}
    </PlayerContext.Provider>
  );
}

export function usePlayer() {
  const ctx = useContext(PlayerContext);
  if (!ctx) {
    throw new Error('usePlayer must be used within a PlayerProvider');
  }
  return ctx;
}
