const mongoose = require('mongoose');

let cached = global.__widelensMongooseCache;
if (!cached) {
  cached = global.__widelensMongooseCache = { conn: null, promise: null };
}

async function connectDB() {
  if (cached.conn && mongoose.connection.readyState === 1) {
    return cached.conn;
  }

  const isProdOrServerless = Boolean(process.env.VERCEL || process.env.NODE_ENV === 'production');
  const uri = process.env.MONGODB_URI;

  if (!uri && isProdOrServerless) {
    throw new Error(
      'MONGODB_URI environment variable is not set. Please configure your MongoDB Atlas URI in Vercel Environment Variables.'
    );
  }

  const resolvedUri = uri || 'mongodb://127.0.0.1:27017/widelensby_amol';
  mongoose.set('strictQuery', true);

  if (!cached.promise) {
    cached.promise = mongoose
      .connect(resolvedUri, {
        bufferCommands: false,
        serverSelectionTimeoutMS: 6000,
        socketTimeoutMS: 20000
      })
      .then((m) => {
        console.log(`MongoDB connected: ${m.connection.host}/${m.connection.name}`);
        return m;
      })
      .catch((err) => {
        cached.promise = null;
        throw err;
      });
  }

  cached.conn = await cached.promise;
  return cached.conn;
}

module.exports = connectDB;
