const fs = require('fs');
const http = require('http');
const path = require('path');
const express = require('express');
const cors = require('cors');
require('dotenv').config({ path: path.join(__dirname, '.env') });

const { connectDB, closeDB } = require('./config/db');
const { seedIfEmpty } = require('./seed/seed');
const { notFound, errorHandler } = require('./middleware/errorHandler');

const authRoutes = require('./routes/authRoutes');
const moodRoutes = require('./routes/moodRoutes');
const songRoutes = require('./routes/songRoutes');
const playlistRoutes = require('./routes/playlistRoutes');
const historyRoutes = require('./routes/historyRoutes');
const dashboardRoutes = require('./routes/dashboardRoutes');

const app = express();

app.use(
  cors({
    origin: true,
    credentials: true,
  })
);
app.use(express.json({ limit: '1mb' }));

// Serve the standalone HTML5/Tailwind/Vanilla JS landing page at /landing
const landingDir = path.join(__dirname, '..', 'landing');
app.use('/landing', express.static(landingDir));

// Serve artist photos, album covers, audio & music videos directly from /assets
const clientPublicDir = path.join(__dirname, '..', 'client', 'public');
app.use('/assets', express.static(path.join(clientPublicDir, 'assets')));
app.get('/favicon.svg', (req, res) => res.sendFile(path.join(clientPublicDir, 'favicon.svg')));
app.get('/logo.svg', (req, res) => res.sendFile(path.join(clientPublicDir, 'logo.svg')));

// Health check
app.get('/api/health', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'MoodTunes API is healthy',
    data: { status: 'ok', timestamp: new Date().toISOString() },
  });
});

// REST API routes
app.use('/api/auth', authRoutes);
app.use('/api/moods', moodRoutes);
app.use('/api/songs', songRoutes);
app.use('/api/playlists', playlistRoutes);
app.use('/api/history', historyRoutes);
app.use('/api/dashboard', dashboardRoutes);

// Unknown API routes return JSON 404
app.use('/api', notFound);

// Serve built React app at / when client/dist exists (great for direct Safari access on :5000)
const clientDistDir = path.join(__dirname, '..', 'client', 'dist');
const clientIndexHtml = path.join(clientDistDir, 'index.html');
if (fs.existsSync(clientIndexHtml)) {
  app.use(express.static(clientDistDir));
  app.get('*', (req, res, next) => {
    if (req.path.startsWith('/api') || req.path.startsWith('/landing')) {
      return next();
    }
    return res.sendFile(clientIndexHtml);
  });
}

// 404 & centralized error middleware
app.use(notFound);
app.use(errorHandler);

function listenLoopbackPair(port) {
  return new Promise((resolve, reject) => {
    const ipv4Server = http.createServer(app);
    const ipv6Server = http.createServer(app);
    const servers = [];

    ipv4Server.once('error', (err) => {
      reject(err);
    });

    ipv4Server.listen(port, '127.0.0.1', () => {
      servers.push(ipv4Server);
      ipv6Server.once('error', () => {
        // IPv6 loopback may be unavailable on some systems; IPv4 is already bound
        resolve(servers);
      });
      ipv6Server.listen({ port, host: '::1', ipv6Only: true }, () => {
        servers.push(ipv6Server);
        resolve(servers);
      });
    });
  });
}

function startHttpServer(port) {
  return new Promise((resolve, reject) => {
    const server = http.createServer(app);
    server.once('error', async (err) => {
      if (err.code === 'EADDRINUSE') {
        try {
          // On macOS, AirPlay Receiver binds wildcard *:5000; binding explicit loopback succeeds cleanly.
          const servers = await listenLoopbackPair(port);
          resolve(servers);
        } catch (loopbackErr) {
          reject(loopbackErr);
        }
      } else {
        reject(err);
      }
    });

    server.listen(port, () => {
      resolve([server]);
    });
  });
}

async function bootstrap() {
  try {
    await connectDB();
    await seedIfEmpty();

    const PORT = parseInt(process.env.PORT, 10) || 5000;
    const servers = await startHttpServer(PORT);

    console.log(`MoodTunes API running on http://localhost:${PORT}/api`);
    console.log(`MoodTunes Landing running on http://localhost:${PORT}/landing`);

    const shutdown = async () => {
      for (const s of servers) {
        s.close();
      }
      await closeDB();
      process.exit(0);
    };

    process.on('SIGINT', shutdown);
    process.on('SIGTERM', shutdown);
  } catch (err) {
    console.error('Failed to start MoodTunes server:', err);
    process.exit(1);
  }
}

if (require.main === module) {
  bootstrap();
}

module.exports = app;
