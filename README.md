# 🔍 Lost & Found Community Portal

A production-ready, full-stack Lost & Found platform with premium UI/UX, blazing performance, and modern architecture.

---

## 🚀 Tech Stack

| Layer | Technology |
|-------|------------|
| **Frontend** | Next.js 15, TypeScript, Tailwind CSS, Framer Motion |
| **State** | Zustand + React Hook Form + Zod |
| **Backend** | Node.js, Express.js (MVC) |
| **Database** | MongoDB Atlas + Mongoose |
| **Auth** | JWT + bcrypt + Role-based |
| **Images** | Cloudinary |
| **Deploy** | Vercel (frontend) + Render (backend) |

---

## 📁 Folder Structure

```
lost-and-found/
├── frontend/
│   ├── src/
│   │   ├── app/               # Next.js App Router pages
│   │   │   ├── page.tsx       # Landing page
│   │   │   ├── items/         # Items listing + detail + new
│   │   │   ├── auth/          # Login + Register
│   │   │   ├── dashboard/     # User dashboard
│   │   │   ├── admin/         # Admin panel
│   │   │   └── profile/       # User profile
│   │   ├── components/
│   │   │   ├── layout/        # Navbar, LandingPage
│   │   │   ├── items/         # ItemCard, Skeleton
│   │   │   ├── auth/          # AuthForms
│   │   │   └── shared/        # ThemeProvider
│   │   ├── lib/
│   │   │   └── api.ts         # Axios API client
│   │   └── store/
│   │       └── index.ts       # Zustand stores
│   ├── tailwind.config.js
│   ├── next.config.js
│   └── package.json
│
└── backend/
    ├── src/
    │   ├── server.js          # Express app entry
    │   ├── config/
    │   │   ├── database.js    # MongoDB connection
    │   │   └── cloudinary.js  # Cloudinary + Multer
    │   ├── models/
    │   │   ├── User.js        # User schema
    │   │   └── Item.js        # Item schema
    │   ├── controllers/
    │   │   ├── authController.js
    │   │   ├── itemController.js
    │   │   └── adminController.js
    │   ├── routes/
    │   │   ├── auth.js
    │   │   ├── items.js
    │   │   ├── users.js
    │   │   └── admin.js
    │   └── middleware/
    │       ├── auth.js        # JWT protect/adminOnly
    │       └── errorHandler.js
    └── package.json
```

---

## ⚙️ Environment Setup

### Backend `.env`
```env
PORT=5000
NODE_ENV=development
MONGODB_URI=mongodb+srv://<user>:<pass>@cluster.mongodb.net/lost-found-db
JWT_SECRET=your_super_secret_32char_key
JWT_EXPIRE=7d
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret
FRONTEND_URL=http://localhost:3000
```

### Frontend `.env.local`
```env
NEXT_PUBLIC_API_URL=http://localhost:5000/api
```

---

## 🏃 Running Locally

### Backend
```bash
cd backend
npm install
cp .env.example .env   # fill in your values
npm run dev            # runs on http://localhost:5000
```

### Frontend
```bash
cd frontend
npm install
cp .env.example .env.local   # fill in your values
npm run dev                  # runs on http://localhost:3000
```

---

## 📡 API Reference

### Auth
| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | `/api/auth/register` | ❌ | Create account |
| POST | `/api/auth/login` | ❌ | Login |
| GET | `/api/auth/me` | ✅ | Get current user |
| PUT | `/api/auth/profile` | ✅ | Update profile |
| PUT | `/api/auth/password` | ✅ | Change password |

### Items
| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | `/api/items` | Optional | List items (filter/search/page) |
| GET | `/api/items/:id` | Optional | Get single item |
| POST | `/api/items` | ✅ | Create item (multipart) |
| PUT | `/api/items/:id` | ✅ | Update item |
| DELETE | `/api/items/:id` | ✅ | Delete item |
| POST | `/api/items/:id/bookmark` | ✅ | Toggle bookmark |
| GET | `/api/items/stats` | ❌ | Platform stats |
| GET | `/api/items/user/my-items` | ✅ | My items |

### Admin (role: admin)
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/admin/dashboard` | Analytics overview |
| GET | `/api/admin/users` | All users |
| PATCH | `/api/admin/users/:id/toggle` | Activate/deactivate user |
| GET | `/api/admin/items` | All items |
| PATCH | `/api/admin/items/:id/remove` | Remove item |

### Query Params for `GET /api/items`
```
?type=lost|found
&category=Electronics
&status=active|resolved
&search=iphone
&city=Mumbai
&page=1
&limit=12
&sortBy=createdAt
&order=desc
```

---

## ☁️ Deployment

### Frontend → Vercel
1. Push `frontend/` to GitHub
2. Import repo at vercel.com
3. Set root directory to `frontend`
4. Add env: `NEXT_PUBLIC_API_URL=https://your-backend.onrender.com/api`
5. Deploy ✅

### Backend → Render
1. Push `backend/` to GitHub
2. New **Web Service** on render.com
3. Build command: `npm install`
4. Start command: `node src/server.js`
5. Add all `.env` variables in Render dashboard
6. Deploy ✅

### MongoDB Atlas
1. Create free cluster at mongodb.com/atlas
2. Add IP `0.0.0.0/0` to network access
3. Create DB user and copy connection string to `MONGODB_URI`

### Cloudinary
1. Sign up at cloudinary.com (free tier)
2. Copy Cloud Name, API Key, API Secret to `.env`

---

## 🎨 UI Features

- **Glassmorphism** — backdrop-blur cards with translucent borders
- **Dark/Light mode** — next-themes, persisted preference
- **Framer Motion** — page transitions, card hovers, staggered lists
- **Skeleton loaders** — pulse animations while data loads
- **Responsive** — mobile/tablet/desktop grid layouts
- **Gradient text & buttons** — brand-consistent design system
- **Real-time search** — debounced 400ms input filtering

---

## 🔐 Security

- JWT tokens with 7-day expiry
- bcrypt with 12 salt rounds
- Helmet.js security headers
- express-rate-limit (200 req/15min general, 20 auth)
- CORS restricted to frontend URL
- Input validation on all routes
- Admin-only route middleware
- Cloudinary: file type + size validation (5MB, images only)

---

## 🧑‍💻 First Admin Account

After registering normally, manually update your user in MongoDB Atlas:
```js
db.users.updateOne({ email: "your@email.com" }, { $set: { role: "admin" } })
```

---

## 📸 Sample API Requests

```bash
# Register
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"name":"Alice","email":"alice@test.com","password":"secret123"}'

# Login
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"alice@test.com","password":"secret123"}'

# Get items
curl http://localhost:5000/api/items?type=lost&category=Electronics&page=1

# Create item (with auth token)
curl -X POST http://localhost:5000/api/items \
  -H "Authorization: Bearer <token>" \
  -F "title=Lost iPhone 15" \
  -F "type=lost" \
  -F "category=Electronics" \
  -F "description=Black iPhone 15 Pro, lost near Central Park" \
  -F "date=2024-05-10" \
  -F "locationAddress=Central Park, NY" \
  -F "locationCity=New York" \
  -F "images=@/path/to/photo.jpg"
```

---

Built with ❤️ for the community. Star ⭐ if this helped you!
