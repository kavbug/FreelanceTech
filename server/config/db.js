const mongoose = require('mongoose');

let memoryServer = null;
let connectingPromise = null;
let dbState = {
  mode: 'disconnected',
  uri: null,
  host: null,
  dbName: 'freelancetech',
  compassUri: null,
};

function attachConnectionListeners() {
  if (mongoose.connection.listenerCount('error') === 0) {
    mongoose.connection.on('error', (err) => {
      console.error('MongoDB runtime connection error:', err.message);
    });
  }
  if (mongoose.connection.listenerCount('disconnected') === 0) {
    mongoose.connection.on('disconnected', () => {
      console.warn('MongoDB disconnected.');
    });
  }
}

function maskUri(uri) {
  if (!uri) return '';
  return uri.replace(/\/\/([^:]+):([^@]+)@/, '//$1:***@');
}

/**
 * Connects to MongoDB using MONGO_URI or MONGODB_URI (MongoDB Compass / Atlas compatible).
 * Guards against creating duplicate Mongoose connections.
 * Falls back to mongodb-memory-server when USE_IN_MEMORY_DB is 'true', or when 'auto' and
 * either non-production or no external MONGO_URI was configured (for instant zero-config hosting previews).
 */
async function connectDB() {
  if (mongoose.connection.readyState === 1) {
    return dbState;
  }
  if (connectingPromise) {
    return connectingPromise;
  }

  attachConnectionListeners();

  const explicitUri = process.env.MONGO_URI || process.env.MONGODB_URI;
  const uri = explicitUri || 'mongodb://127.0.0.1:27017/freelancetech';
  const useMemory = process.env.USE_IN_MEMORY_DB || (explicitUri ? 'false' : 'auto');

  connectingPromise = (async () => {
    try {
      if (useMemory === 'true') {
        return await startMemoryMongo();
      }

      try {
        await mongoose.connect(uri, { serverSelectionTimeoutMS: 5000 });
        dbState = {
          mode: 'external',
          uri: maskUri(uri),
          host: mongoose.connection.host,
          dbName: mongoose.connection.name || 'freelancetech',
          compassUri: uri.startsWith('mongodb://') ? uri : null,
        };
        console.log(`MongoDB connected (${dbState.dbName}) at ${mongoose.connection.host}`);
        if (dbState.compassUri) {
          console.log(`MongoDB Compass URI: ${dbState.compassUri}`);
        }
        return dbState;
      } catch (err) {
        const allowAutoFallback =
          useMemory === 'auto' &&
          (process.env.NODE_ENV !== 'production' || !explicitUri);
        if (allowAutoFallback) {
          console.warn(
            `MongoDB at ${maskUri(uri)} unavailable (${err.message}). Starting mongodb-memory-server fallback...`
          );
          return await startMemoryMongo();
        }
        throw new Error(
          `Unable to connect to MongoDB at ${maskUri(uri)}: ${err.message}`
        );
      }
    } finally {
      connectingPromise = null;
    }
  })();

  return connectingPromise;
}

async function startMemoryMongo() {
  const { MongoMemoryServer } = require('mongodb-memory-server');
  memoryServer = await MongoMemoryServer.create({
    instance: { dbName: 'freelancetech' },
  });
  const memUri = `${memoryServer.getUri()}freelancetech`;
  await mongoose.connect(memUri);
  dbState = {
    mode: 'memory',
    uri: memUri,
    host: mongoose.connection.host,
    dbName: mongoose.connection.name || 'freelancetech',
    compassUri: memUri,
  };
  console.log(`In-memory MongoDB started: ${memUri}`);
  if (process.env.NODE_ENV !== 'production') {
    console.log(`MongoDB Compass URI (active while server runs): ${memUri}`);
  }
  return dbState;
}

async function disconnectDB() {
  await mongoose.disconnect();
  if (memoryServer) {
    await memoryServer.stop();
    memoryServer = null;
  }
  dbState = {
    mode: 'disconnected',
    uri: null,
    host: null,
    dbName: 'freelancetech',
    compassUri: null,
  };
}

function getDBStatus() {
  const readyState = mongoose.connection.readyState;
  return {
    connected: readyState === 1,
    readyState,
    mode: dbState.mode,
    host: mongoose.connection.host || dbState.host,
    name: mongoose.connection.name || dbState.dbName,
    compassUri: process.env.NODE_ENV !== 'production' ? dbState.compassUri : undefined,
  };
}

module.exports = { connectDB, disconnectDB, getDBStatus };
