const mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server');

let memoryServer = null;

/**
 * Connect to MongoDB using MONGO_URI with a 3-second timeout.
 * Falls back automatically to mongodb-memory-server when unreachable.
 */
async function connectDB() {
  const uri = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/moodtunes';

  try {
    await mongoose.connect(uri, {
      serverSelectionTimeoutMS: 3000,
      connectTimeoutMS: 3000,
    });
    console.log(`Connected to MongoDB: ${uri}`);
    return { inMemory: false, uri };
  } catch (err) {
    console.warn(`Primary MongoDB connection failed (${err.message}). Falling back...`);
    try {
      await mongoose.disconnect().catch(() => {});
      memoryServer = await MongoMemoryServer.create();
      const memUri = memoryServer.getUri();
      await mongoose.connect(memUri);
      console.log('Using in-memory MongoDB');
      return { inMemory: true, uri: memUri };
    } catch (memErr) {
      console.error('Failed to start in-memory MongoDB:', memErr);
      throw memErr;
    }
  }
}

async function closeDB() {
  await mongoose.disconnect().catch(() => {});
  if (memoryServer) {
    await memoryServer.stop().catch(() => {});
    memoryServer = null;
  }
}

module.exports = { connectDB, closeDB };
