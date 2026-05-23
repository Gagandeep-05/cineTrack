// backend/models/User.js
// ─────────────────────────────────────────────────────────────────────────────
// Mongoose User schema with:
//   • Field validation (name, email, password)
//   • Pre-save hook  → hashes the password with bcrypt before storing
//   • Instance method → compares a plain-text password to the stored hash
//
// WHY HASH PASSWORDS?
//   If your database is ever compromised, attackers get the hashed values —
//   NOT the real passwords.  bcrypt hashes are one-way (you can't reverse them)
//   and deliberately slow, making brute-force attacks impractical.
//
// SALT ROUNDS:
//   bcrypt.hash(password, 12) — the "12" is the cost factor (salt rounds).
//   Higher = slower hash = harder to brute-force = safer.
//   12 is a good balance between security and server performance.
// ─────────────────────────────────────────────────────────────────────────────
import mongoose from 'mongoose'
import bcrypt from 'bcryptjs'

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Name is required'],
      trim: true,
      minlength: [2, 'Name must be at least 2 characters'],
      maxlength: [50, 'Name cannot exceed 50 characters'],
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,        // MongoDB creates a unique index → prevents duplicate accounts
      lowercase: true,     // Always store emails in lowercase
      trim: true,
      match: [
        /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
        'Please provide a valid email address',
      ],
    },
    password: {
      type: String,
      required: [true, 'Password is required'],
      minlength: [6, 'Password must be at least 6 characters'],
      select: false, // ← IMPORTANT: password is NEVER returned by default in queries
                     //   You must explicitly do .select('+password') to get it
    },
    avatar: {
      type: String,
      default: '',
    },
    watchlist: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Movie',
      },
    ],
  },
  {
    timestamps: true, // Adds createdAt + updatedAt automatically
  },
)

// ── Pre-save hook ─────────────────────────────────────────────────────────────
// Runs automatically every time .save() is called on a User document.
// The `function` keyword (not arrow) is intentional — we need `this` to refer
// to the document being saved.
userSchema.pre('save', async function (next) {
  // Skip hashing if the password field was NOT changed
  // (e.g. when only updating the name or avatar)
  if (!this.isModified('password')) return next()

  // Hash the plain-text password with cost factor 12
  // bcrypt.hash() returns a new string like: "$2a$12$<22-char-salt><31-char-hash>"
  this.password = await bcrypt.hash(this.password, 12)
  next()
})

// ── Instance method: comparePassword ─────────────────────────────────────────
// Called during login to check if the user-supplied password matches the hash.
// bcrypt.compare() hashes the candidate and compares — it CANNOT un-hash.
//
// Usage in controller:
//   const isMatch = await user.comparePassword(req.body.password)
userSchema.methods.comparePassword = async function (candidatePassword) {
  // `this.password` is the stored hash
  return await bcrypt.compare(candidatePassword, this.password)
}

const User = mongoose.model('User', userSchema)

export default User
