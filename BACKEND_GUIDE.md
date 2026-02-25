# 🗄️ KAYI TV — MongoDB + Custom Auth Backend Guide

## Architecture

```
Browser (Next.js) ──► /api/auth/register   ──► MongoDB Atlas
                  ──► /api/auth/login
                  ──► /api/ratings
                  ──► /api/reactions
                  ──► /api/comments
```

## Step 1: Set up MongoDB Atlas (Free)

1. Go to → https://cloud.mongodb.com
2. Sign up → Create Project → Create Cluster → choose **FREE** M0
3. Create a database user (username + password)
4. Whitelist all IPs: `0.0.0.0/0`
5. Get your connection string:
   ```
   mongodb+srv://USERNAME:PASSWORD@cluster0.xxxxx.mongodb.net/kayitv
   ```
6. Add to Vercel environment variables:
   ```
   MONGODB_URI=mongodb+srv://...
   JWT_SECRET=your-super-secret-key-minimum-32-chars
   ```

## Step 2: Install packages

```bash
npm install mongoose bcryptjs jsonwebtoken
npm install --save-dev @types/jsonwebtoken @types/bcryptjs
```

## Step 3: Database Models

### `lib/models/User.ts`
```typescript
import mongoose from 'mongoose'

const UserSchema = new mongoose.Schema({
  username: { type: String, required: true, unique: true, lowercase: true, minlength: 3 },
  email: { type: String, required: true, unique: true, lowercase: true },
  password: { type: String, required: true },  // bcrypt hashed
  displayName: { type: String, required: true },
  avatarEmoji: { type: String, default: '👤' },
  avatarUrl: String,
  bio: { type: String, maxlength: 300 },
  isPremium: { type: Boolean, default: false },
  telegramId: String,
  joinedAt: { type: Date, default: Date.now },
}, { timestamps: true })

export default mongoose.models.User || mongoose.model('User', UserSchema)
```

### `lib/models/Rating.ts`
```typescript
const RatingSchema = new mongoose.Schema({
  seriesName: { type: String, required: true },
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  rating: { type: Number, required: true, min: 1, max: 5 },
}, { timestamps: true })

RatingSchema.index({ seriesName: 1, userId: 1 }, { unique: true }) // one rating per user per series
```

### `lib/models/Reaction.ts`
```typescript
const ReactionSchema = new mongoose.Schema({
  episodeId: { type: String, required: true },
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  type: { type: String, enum: ['like', 'dislike'], required: true },
}, { timestamps: true })

ReactionSchema.index({ episodeId: 1, userId: 1 }, { unique: true })
```

### `lib/models/Comment.ts`
```typescript
const CommentSchema = new mongoose.Schema({
  seriesName: { type: String, required: true },
  episodeId: String,
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  text: { type: String, required: true, maxlength: 1000 },
  likes: { type: Number, default: 0 },
  likedBy: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  replyTo: { type: mongoose.Schema.Types.ObjectId, ref: 'Comment' },
  isEdited: { type: Boolean, default: false },
  isDeleted: { type: Boolean, default: false },
}, { timestamps: true })
```

## Step 4: API Routes (Next.js App Router)

### `app/api/auth/register/route.ts`
```typescript
import { NextResponse } from 'next/server'
import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import User from '@/lib/models/User'
import { connectDB } from '@/lib/db'

export async function POST(req: Request) {
  await connectDB()
  const { username, email, password, displayName } = await req.json()

  // Validation
  if (!username || username.length < 3) return NextResponse.json({ error: 'Username too short' }, { status: 400 })
  if (!password || password.length < 6) return NextResponse.json({ error: 'Password too short' }, { status: 400 })

  const exists = await User.findOne({ $or: [{ username }, { email }] })
  if (exists) return NextResponse.json({ error: 'Username or email already taken' }, { status: 409 })

  const hashed = await bcrypt.hash(password, 12)
  const user = await User.create({ username, email, password: hashed, displayName: displayName || username })

  const token = jwt.sign({ userId: user._id }, process.env.JWT_SECRET!, { expiresIn: '30d' })
  const { password: _, ...userObj } = user.toObject()

  return NextResponse.json({ success: true, user: userObj, token })
}
```

### `app/api/auth/login/route.ts`
```typescript
export async function POST(req: Request) {
  await connectDB()
  const { usernameOrEmail, password } = await req.json()

  const user = await User.findOne({
    $or: [{ username: usernameOrEmail }, { email: usernameOrEmail }]
  })
  if (!user) return NextResponse.json({ error: 'Invalid credentials' }, { status: 401 })

  const valid = await bcrypt.compare(password, user.password)
  if (!valid) return NextResponse.json({ error: 'Invalid credentials' }, { status: 401 })

  const token = jwt.sign({ userId: user._id }, process.env.JWT_SECRET!, { expiresIn: '30d' })
  const { password: _, ...userObj } = user.toObject()

  return NextResponse.json({ success: true, user: userObj, token })
}
```

## Step 5: Replace mock functions

In `lib/social-api.ts`, replace each function body with real fetch calls:

```typescript
export async function submitRating(seriesName, rating, userId) {
  const res = await fetch('/api/ratings', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${localStorage.getItem('kayi_tv_auth_token')}`
    },
    body: JSON.stringify({ seriesName, rating })
  })
  return res.json()
}
```

## Step 6: MongoDB Storage Estimates (for 50K users)

| Collection  | Avg doc size | 50K users    | Free tier (512MB) |
|-------------|-------------|--------------|-------------------|
| Users       | 1 KB        | ~50 MB       | ✅ Fine            |
| Ratings     | 100 B       | ~5 MB        | ✅ Fine            |
| Reactions   | 100 B       | ~10 MB       | ✅ Fine            |
| Comments    | 500 B       | ~25 MB       | ✅ Fine            |
| **Total**   |             | **~90 MB**   | ✅ Well within 512MB |

## Step 7: Profile Images Storage (Free)

Use **Cloudinary** (free tier: 25 credits/month, ~1GB storage):

```typescript
// app/api/auth/avatar/route.ts
import { v2 as cloudinary } from 'cloudinary'

cloudinary.config({ cloud_name: process.env.CLOUDINARY_NAME, ... })

export async function POST(req: Request) {
  const formData = await req.formData()
  const file = formData.get('file') as File
  const buffer = Buffer.from(await file.arrayBuffer())
  const result = await cloudinary.uploader.upload(`data:image/jpeg;base64,${buffer.toString('base64')}`, { folder: 'kayitv-avatars', transformation: [{ width: 200, height: 200, crop: 'fill' }] })
  return NextResponse.json({ url: result.secure_url })
}
```
