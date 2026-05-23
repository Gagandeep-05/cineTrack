// backend/config/db.js
// ─────────────────────────────────────────────────────────────────────────────
// MongoDB connection using Mongoose.
//
// HOW IT WORKS:
//   1. mongoose.connect() opens a connection to your Atlas cluster.
//   2. We export a `connectDB` function and call it once from server.js.
//   3. If the connection fails, we log the error and exit the process (exit 1).
//      Crashing on startup is intentional — a server without a DB is useless.
// ─────────────────────────────────────────────────────────────────────────────
import mongoose from 'mongoose'

const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGO_URI)

    console.log(`✅ MongoDB Connected: ${conn.connection.host}`)
  } catch (error) {
    console.error(`❌ MongoDB connection error: ${error.message}`)
    process.exit(1) // Exit with failure code so the process manager restarts it
  }
}

export default connectDB
