import mongoose from 'mongoose';
import dns from 'dns';

// Fix Windows DNS SRV lookup issues for mongodb+srv:// Atlas connection strings
try {
  dns.setServers(['8.8.8.8', '1.1.1.1']);
} catch (e) {
  console.warn('⚠️ Could not set custom DNS servers:', e);
}

interface MongooseCache {
  conn: typeof mongoose | null;
  promise: Promise<typeof mongoose> | null;
}

declare global {
  // eslint-disable-next-line no-var
  var mongooseCache: MongooseCache | undefined;
}

const cached: MongooseCache = globalThis.mongooseCache || { conn: null, promise: null };

if (!globalThis.mongooseCache) {
  globalThis.mongooseCache = cached;
}

export async function connectToDatabase(): Promise<typeof mongoose> {
  const MONGO_URI =
    process.env.MONGO_URI ||
    'mongodb+srv://adichhipa2_db_user:Oo2WWuEiChjI7Ab8@swasthyatap.abo8hz9.mongodb.net/swasthyatap?appName=swasthyatap';

  // If connected, test ping with a 1-second timeout
  if (cached.conn && cached.conn.connection.readyState === 1) {
    try {
      const db = cached.conn.connection.db;
      if (db) {
        const pingPromise = db.admin().ping();
        const timeoutPromise = new Promise((_, reject) =>
          setTimeout(() => reject(new Error('Mongo ping timeout')), 1000)
        );
        await Promise.race([pingPromise, timeoutPromise]);
        return cached.conn;
      }
    } catch (err) {
      console.warn('⚠️ Existing MongoDB connection ping failed, reconnecting...', err);
      cached.conn = null;
      cached.promise = null;
    }
  }

  if (!cached.promise) {
    const opts: mongoose.ConnectOptions = {
      bufferCommands: false,
      serverSelectionTimeoutMS: 10000,
    };

    cached.promise = mongoose
      .connect(MONGO_URI, opts)
      .then((mongooseInstance) => {
        console.log(`✅ Connected to MongoDB Atlas (${mongooseInstance.connection.name})`);
        return mongooseInstance;
      })
      .catch((err) => {
        console.error('❌ MongoDB Atlas connection error:', err);
        throw err;
      });
  }

  try {
    cached.conn = await cached.promise;
  } catch (e) {
    cached.promise = null;
    throw e;
  }

  return cached.conn;
}
