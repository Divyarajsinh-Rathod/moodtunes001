import { createContext, useContext, useState, useEffect, useCallback, useMemo } from 'react';
import api, { TOKEN_STORAGE_KEY, registerAxiosHandlers } from '../api/axios';
import { useToast } from './ToastContext';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(() => {
    try {
      return localStorage.getItem(TOKEN_STORAGE_KEY);
    } catch {
      return null;
    }
  });
  const [loading, setLoading] = useState(true);
  const { showToast } = useToast();

  const logout = useCallback(
    (silent = false) => {
      try {
        localStorage.removeItem(TOKEN_STORAGE_KEY);
      } catch {
        // ignore
      }
      setToken(null);
      setUser(null);
      if (!silent) {
        showToast('Logged out successfully', 'info');
      }
    },
    [showToast]
  );

  useEffect(() => {
    registerAxiosHandlers({
      onUnauthorized: () => {
        setToken(null);
        setUser(null);
      },
    });
  }, []);

  useEffect(() => {
    let active = true;

    async function loadCurrentUser() {
      if (!token) {
        setLoading(false);
        return;
      }
      setLoading(true);
      try {
        const res = await api.get('/auth/me', { _skipToast: true });
        if (active && res.data?.success) {
          setUser(res.data.data.user);
        }
      } catch {
        if (active) {
          try {
            localStorage.removeItem(TOKEN_STORAGE_KEY);
          } catch {
            // ignore
          }
          setToken(null);
          setUser(null);
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    loadCurrentUser();
    return () => {
      active = false;
    };
  }, [token]);

  const login = useCallback(
    async (email, password) => {
      const res = await api.post('/auth/login', { email, password });
      const { token: newToken, user: loggedUser } = res.data.data;
      try {
        localStorage.setItem(TOKEN_STORAGE_KEY, newToken);
      } catch {
        // ignore
      }
      setToken(newToken);
      setUser(loggedUser);
      showToast(`Welcome back, ${loggedUser.name}!`, 'success');
      return loggedUser;
    },
    [showToast]
  );

  const register = useCallback(
    async (name, email, password) => {
      const res = await api.post('/auth/register', { name, email, password });
      const { token: newToken, user: createdUser } = res.data.data;
      try {
        localStorage.setItem(TOKEN_STORAGE_KEY, newToken);
      } catch {
        // ignore
      }
      setToken(newToken);
      setUser(createdUser);
      showToast(`Account created! Welcome, ${createdUser.name}`, 'success');
      return createdUser;
    },
    [showToast]
  );

  const likedSongSet = useMemo(
    () => new Set((user?.likedSongs || []).map((id) => String(id))),
    [user?.likedSongs]
  );

  const followedArtistSet = useMemo(
    () => new Set((user?.followedArtists || []).map((a) => a.toLowerCase())),
    [user?.followedArtists]
  );

  const isSongLiked = useCallback(
    (songId) => Boolean(songId && likedSongSet.has(String(songId))),
    [likedSongSet]
  );

  const isArtistFollowed = useCallback(
    (artistName) => Boolean(artistName && followedArtistSet.has(artistName.toLowerCase())),
    [followedArtistSet]
  );

  const toggleLikeSong = useCallback(
    async (songId) => {
      if (!user || !token) {
        showToast('Log in to save songs to Liked Songs', 'info');
        return false;
      }
      try {
        const res = await api.post(`/songs/${songId}/like`);
        const { liked, likedSongs } = res.data.data;
        setUser((prev) => (prev ? { ...prev, likedSongs } : prev));
        showToast(res.data.message, liked ? 'success' : 'info', 2500);
        return liked;
      } catch {
        return false;
      }
    },
    [user, token, showToast]
  );

  const toggleFollowArtist = useCallback(
    async (artistName) => {
      if (!user || !token) {
        showToast('Log in to follow your favorite artists', 'info');
        return false;
      }
      try {
        const res = await api.post('/auth/follow-artist', { artist: artistName });
        const { following, followedArtists } = res.data.data;
        setUser((prev) => (prev ? { ...prev, followedArtists } : prev));
        showToast(res.data.message, following ? 'success' : 'info', 2500);
        return following;
      } catch {
        return false;
      }
    },
    [user, token, showToast]
  );

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        loading,
        isAuthenticated: Boolean(user && token),
        likedSongs: user?.likedSongs || [],
        followedArtists: user?.followedArtists || [],
        isSongLiked,
        isArtistFollowed,
        toggleLikeSong,
        toggleFollowArtist,
        login,
        register,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return ctx;
}
