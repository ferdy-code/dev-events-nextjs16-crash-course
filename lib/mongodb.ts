import mongoose, { Mongoose } from "mongoose";

const MONGODB_URI = process.env.MONGODB_URI as string;

if (!MONGODB_URI) {
  throw new Error("Please define the MONGODB_URI environment variable in .env.local");
}

/**
 * Cached connection object stored on the Node.js global object.
 * This prevents Next.js from opening a new connection on every hot-reload
 * in development, where modules are re-evaluated frequently.
 */
interface MongooseCache {
  conn: Mongoose | null;
  promise: Promise<Mongoose> | null;
}

// Extend the global namespace so TypeScript knows about our cache property.
declare global {
  // var is required here — let/const are not allowed in global augmentations.
  // eslint-disable-next-line no-var
  var mongoose: MongooseCache | undefined;
}

// Reuse the existing cache across hot-reloads, or create a fresh one.
const cached: MongooseCache = global.mongoose ?? { conn: null, promise: null };
global.mongoose = cached;

/**
 * Establishes a connection to MongoDB and caches it for reuse.
 * Call this at the top of any Server Action or Route Handler that needs the DB.
 */
export async function connectToDatabase(): Promise<Mongoose> {
  // Return early if a connection is already open.
  if (cached.conn) return cached.conn;

  // If no in-flight connection exists, start one.
  if (!cached.promise) {
    cached.promise = mongoose.connect(MONGODB_URI, {
      // Disable command buffering so operations fail fast when disconnected
      // rather than silently queuing and timing out later.
      bufferCommands: false,
    });
  }

  // Await the connection, cache it, then return it.
  cached.conn = await cached.promise;
  return cached.conn;
}
