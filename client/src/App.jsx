import { useState } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { ToastProvider } from './context/ToastContext';
import { AuthProvider } from './context/AuthContext';
import { PlayerProvider } from './context/PlayerContext';
import Sidebar from './components/Sidebar';
import Navbar from './components/Navbar';
import RightPanel from './components/RightPanel';
import Footer from './components/Footer';
import PlayerBar from './components/PlayerBar';
import VideoPlayerModal from './components/VideoPlayerModal';
import Toast from './components/Toast';
import ProtectedRoute from './components/ProtectedRoute';

import HomePage from './pages/HomePage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import MoodDiscoveryPage from './pages/MoodDiscoveryPage';
import MoodResultPage from './pages/MoodResultPage';
import LikedSongsPage from './pages/LikedSongsPage';
import LibraryPage from './pages/LibraryPage';
import PlaylistEditorPage from './pages/PlaylistEditorPage';
import DashboardPage from './pages/DashboardPage';
import NotFoundPage from './pages/NotFoundPage';

function AppLayout() {
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);

  return (
    <div className="flex h-screen overflow-hidden bg-black text-white">
      <Sidebar
        isMobileOpen={mobileSidebarOpen}
        onCloseMobile={() => setMobileSidebarOpen(false)}
      />

      {/* Center Scrollable Spotify Panel */}
      <div className="flex min-w-0 flex-1 flex-col p-2 pb-32 lg:pl-0 lg:pb-24">
        <div className="flex min-h-0 flex-1 flex-col overflow-hidden rounded-xl bg-[#121212]">
          <Navbar
            isMobileSidebarOpen={mobileSidebarOpen}
            onToggleMobileSidebar={() => setMobileSidebarOpen((v) => !v)}
          />

          <main className="mx-auto w-full max-w-screen-2xl flex-1 overflow-y-auto px-4 py-6 pb-20 sm:px-6 lg:pb-12">
            <Routes>
              <Route path="/" element={<HomePage />} />
              <Route path="/login" element={<LoginPage />} />
              <Route path="/register" element={<RegisterPage />} />
              <Route path="/mood" element={<MoodDiscoveryPage />} />
              <Route path="/mood/:moodName" element={<MoodResultPage />} />
              <Route
                path="/liked"
                element={
                  <ProtectedRoute>
                    <LikedSongsPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/library"
                element={
                  <ProtectedRoute>
                    <LibraryPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/playlist/:id"
                element={
                  <ProtectedRoute>
                    <PlaylistEditorPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/dashboard"
                element={
                  <ProtectedRoute>
                    <DashboardPage />
                  </ProtectedRoute>
                }
              />
              <Route path="*" element={<NotFoundPage />} />
            </Routes>

            <Footer />
          </main>
        </div>
      </div>

      {/* Right Spotify Now Playing / Queue Panel */}
      <RightPanel />

      <PlayerBar />
      <VideoPlayerModal />
      <Toast />
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <ToastProvider>
        <AuthProvider>
          <PlayerProvider>
            <AppLayout />
          </PlayerProvider>
        </AuthProvider>
      </ToastProvider>
    </BrowserRouter>
  );
}
