import mongoose from "mongoose";

/*
 * One MongoDB connection per server process. The connection promise lives on
 * globalThis so that dev hot reloads and warm serverless invocations reuse it
 * instead of opening a new pool each time. Nothing here runs at build time:
 * every caller sits behind connection() or a request (see lib/products.ts).
 */

type MongooseCache = { conn: typeof mongoose | null; promise: Promise<typeof mongoose> | null };

const globalForMongoose = globalThis as typeof globalThis & { __mongoose?: MongooseCache };
const cached: MongooseCache = (globalForMongoose.__mongoose ??= { conn: null, promise: null });

/** Used when the URI carries no database path (e.g. `...mongodb.net/?retryWrites=true`). */
const DEFAULT_DB_NAME = "mundke-jewels";

function hasDatabaseInUri(uri: string): boolean {
  const afterHost = uri.replace(/^mongodb(\+srv)?:\/\/[^/]+/, "");
  const path = afterHost.split("?")[0].replace(/^\//, "");
  return path.length > 0;
}

export async function dbConnect(): Promise<typeof mongoose> {
  if (cached.conn) return cached.conn;

  const uri = process.env.MONGODB_URI;
  if (!uri) {
    throw new Error(
      "MONGODB_URI is not set. Add it to .env.local (locally) or to the Vercel project's environment variables. See .env.example.",
    );
  }

  cached.promise ??= mongoose.connect(uri, {
    // The database name comes from the URI (`/mundke-jewels`); fall back to it if the path is empty.
    ...(hasDatabaseInUri(uri) ? {} : { dbName: DEFAULT_DB_NAME }),
    bufferCommands: false,
    maxPoolSize: 10,
    serverSelectionTimeoutMS: 10_000,
  });

  try {
    cached.conn = await cached.promise;
  } catch (error) {
    // Let the next request try again instead of caching the failure.
    cached.promise = null;
    throw error;
  }
  return cached.conn;
}
