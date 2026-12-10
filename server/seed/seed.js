require('dotenv').config({ path: require('path').join(__dirname, '..', '.env') });
const { connectDB, closeDB } = require('../config/db');
const Mood = require('../models/Mood');
const Song = require('../models/Song');
const User = require('../models/User');
const Playlist = require('../models/Playlist');
const History = require('../models/History');
const { MOODS, SONGS } = require('./seedData');

async function ensureDemoUser() {
  let demoUser = await User.findOne({ email: 'demo@moodtunes.com' });
  if (!demoUser) {
    demoUser = await User.create({
      name: 'Demo User',
      email: 'demo@moodtunes.com',
      password: 'Demo@123',
      followedArtists: ['Arijit Singh', 'A.R. Rahman', 'Diljit Dosanjh', 'The Weeknd'],
    });
  }
  return demoUser;
}

async function ensureMoods() {
  const existingCount = await Mood.countDocuments();
  if (existingCount === 0) {
    await Mood.insertMany(MOODS);
    return MOODS.length;
  }
  return 0;
}

/**
 * Syncs new songs and media URLs (imageUrl, videoUrl) into an existing
 * database idempotently without disturbing user playlists or history.
 */
async function syncCatalogSongs() {
  const existing = await Song.find({})
    .select('title artist imageUrl artistImageUrl videoUrl audioUrl youtubeId isFullTrack duration')
    .lean();
  const existingMap = new Map(existing.map((s) => [`${s.title}::${s.artist}`, s]));

  const missingSongs = SONGS.filter((s) => !existingMap.has(`${s.title}::${s.artist}`));
  if (missingSongs.length > 0) {
    await Song.insertMany(missingSongs);
    console.log(`Added ${missingSongs.length} new tracks to catalog`);
  }

  const bulkMediaUpdates = [];
  for (const song of SONGS) {
    const doc = existingMap.get(`${song.title}::${song.artist}`);
    if (
      doc &&
      (doc.imageUrl !== song.imageUrl ||
        doc.artistImageUrl !== song.artistImageUrl ||
        doc.videoUrl !== song.videoUrl ||
        doc.audioUrl !== song.audioUrl ||
        doc.youtubeId !== (song.youtubeId || '') ||
        Boolean(doc.isFullTrack) !== Boolean(song.isFullTrack) ||
        doc.duration !== song.duration)
    ) {
      bulkMediaUpdates.push({
        updateOne: {
          filter: { _id: doc._id },
          update: {
            $set: {
              imageUrl: song.imageUrl,
              artistImageUrl: song.artistImageUrl,
              videoUrl: song.videoUrl,
              audioUrl: song.audioUrl,
              youtubeId: song.youtubeId || '',
              isFullTrack: Boolean(song.isFullTrack),
              duration: song.duration,
            },
          },
        },
      });
    }
  }

  if (bulkMediaUpdates.length > 0) {
    await Song.bulkWrite(bulkMediaUpdates);
    console.log(`Updated audio/video/YouTube HD metadata on ${bulkMediaUpdates.length} tracks`);
  }

  return missingSongs.length;
}

async function seedIfEmpty({ force = false } = {}) {
  if (force) {
    await Promise.all([
      Mood.deleteMany({}),
      Song.deleteMany({}),
      Playlist.deleteMany({}),
      History.deleteMany({}),
    ]);
  }

  const insertedMoods = await ensureMoods();
  const demoUser = await ensureDemoUser();

  const existingSongCount = await Song.countDocuments();
  if (existingSongCount > 0) {
    await syncCatalogSongs();

    if (!demoUser.likedSongs || demoUser.likedSongs.length === 0) {
      const topStarterSongs = await Song.find({}).sort({ plays: -1 }).limit(6).select('_id').lean();
      demoUser.likedSongs = topStarterSongs.map((s) => s._id);
      if (!demoUser.followedArtists || demoUser.followedArtists.length === 0) {
        demoUser.followedArtists = ['Arijit Singh', 'A.R. Rahman', 'Diljit Dosanjh', 'The Weeknd'];
      }
      await demoUser.save();
    }

    return {
      seeded: false,
      moodsCount: await Mood.countDocuments(),
      songsCount: await Song.countDocuments(),
    };
  }

  const insertedSongs = await Song.insertMany(SONGS);

  const featuredLikes = insertedSongs.slice(0, 6).map((s) => s._id);
  demoUser.likedSongs = featuredLikes;
  demoUser.followedArtists = ['Arijit Singh', 'A.R. Rahman', 'Diljit Dosanjh', 'The Weeknd'];
  await demoUser.save();

  const playlistCount = await Playlist.countDocuments({ owner: demoUser._id });
  if (playlistCount === 0 && insertedSongs.length >= 12) {
    const indianHits = insertedSongs.filter((s) => s.isIndianStar).slice(0, 6);
    const happySongs = insertedSongs.filter((s) => s.moodTags.includes('Happy')).slice(0, 5);
    const studySongs = insertedSongs.filter((s) => s.moodTags.includes('Study')).slice(0, 5);

    await Playlist.insertMany([
      {
        name: 'Indian Stars Essentials',
        owner: demoUser._id,
        songs: indianHits.map((s) => s._id),
        mood: 'Happy',
        isPublic: true,
        status: 'saved',
      },
      {
        name: 'Morning Sunshine Mix',
        owner: demoUser._id,
        songs: happySongs.map((s) => s._id),
        mood: 'Happy',
        isPublic: true,
        status: 'saved',
      },
      {
        name: 'Late Night Focus',
        owner: demoUser._id,
        songs: studySongs.map((s) => s._id),
        mood: 'Study',
        isPublic: false,
        status: 'draft',
      },
    ]);
  }

  const historyCount = await History.countDocuments({ user: demoUser._id });
  if (historyCount === 0 && insertedSongs.length >= 6) {
    const now = Date.now();
    const sampleIndices = [0, 4, 8, 12, 24, 25];
    const historyDocs = sampleIndices.map((idx, i) => ({
      user: demoUser._id,
      song: insertedSongs[idx]._id,
      playedAt: new Date(now - i * 18 * 60 * 1000),
    }));
    await History.insertMany(historyDocs);
  }

  console.log(
    `Database seeded: ${insertedMoods || (await Mood.countDocuments())} moods, ${insertedSongs.length} songs, demo user (demo@moodtunes.com)`
  );

  return {
    seeded: true,
    moodsCount: await Mood.countDocuments(),
    songsCount: insertedSongs.length,
  };
}

if (require.main === module) {
  (async () => {
    try {
      await connectDB();
      const force = process.argv.includes('--force');
      const result = await seedIfEmpty({ force });
      console.log('Seed script finished:', result);
      await closeDB();
      process.exit(0);
    } catch (err) {
      console.error('Seed script failed:', err);
      await closeDB();
      process.exit(1);
    }
  })();
}

module.exports = { seedIfEmpty };
