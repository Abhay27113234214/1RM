# 1RM ✱ The Minimal Workout Log

**Track every set. Log every session. Never lose your numbers.**

[![Live Demo](https://img.shields.io/badge/Live%20Demo-https://onerm-1.onrender.com-FF4A11?style=for-the-badge&logo=netlify&logoColor=white)](https://onerm-1.onrender.com/)
[![Node.js](https://img.shields.io/badge/Node.js-18%2B-green?style=for-the-badge&logo=node.js&logoColor=white)](https://nodejs.org/)
[![Express.js](https://img.shields.io/badge/Express.js-Backend-black?style=for-the-badge&logo=express&logoColor=white)](https://expressjs.com/)
[![MongoDB](https://img.shields.io/badge/MongoDB-Mongoose-47A248?style=for-the-badge&logo=mongodb&logoColor=white)](https://www.mongodb.com/)
[![Cloudinary](https://img.shields.io/badge/Cloudinary-Media%20Uploads-3448C5?style=for-the-badge&logo=cloudinary&logoColor=white)](https://cloudinary.com/)

1RM is a high-performance, minimalist strength-training log designed for lifters who prioritize focus and momentum over clutter. Built with modern vanilla JavaScript (ES Modules), HTML5, and CSS3 on the frontend, and an Express, MongoDB, and Cloudinary REST API on the backend.

Sign up, pick movements from a seeded catalogue of 200+ exercises or create your own, track sets with real-time volume calculations and rest timers, save session photos to Cloudinary, calculate your estimated One-Rep Maxes, and analyze your consistency across monthly heatmaps.

---

## Table of Contents

- [Overview & Key Features](#overview--key-features)
- [Tech Stack](#tech-stack)
- [Project Architecture](#project-architecture)
- [Environment Configuration](#environment-configuration)
- [Getting Started & Installation](#getting-started--installation)
  - [Prerequisites](#prerequisites)
  - [1. Backend Setup](#1-backend-setup)
  - [2. Frontend Setup](#2-frontend-setup)
  - [3. Optional Seed & Mock Server](#3-optional-seed--mock-server)
- [REST API Reference](#rest-api-reference)
  - [Authentication & Users (`/api/auth`)](#authentication--users-apiauth)
  - [Workouts & Sessions (`/api/workouts`)](#workouts--sessions-apiworkouts)
  - [Exercises Catalogue (`/api/exercises`)](#exercises-catalogue-apiexercises)
- [Page-by-Page Walkthrough](#page-by-page-walkthrough)
- [Database Models & Schemas](#database-models--schemas)
- [Formulas & The Progression Engine](#formulas--the-progression-engine)
- [Deployment](#deployment)
- [Contributing](#contributing)
- [License](#license)

---

## Overview & Key Features

- **Frictionless Workout Logging:** Record sets across multiple movement styles (`weight_and_reps`, `bodyweight_reps`, `duration`, `distance_and_duration`). Mark completed sets with visual checkmarks, duplicate previous numbers, and log qualitative exercise notes.
- **Built-in Session Utilities:** Live elapsed session timer, real-time total volume aggregator, and an integrated modal rest timer with customizable presets (60s, 90s, 120s, 180s).
- **Session Auto-Save & Recovery:** Live session state is backed up to `localStorage` (`current_user_workout`) in real time. If a page is accidentally refreshed or navigated away from, a resume floater allows seamless restoration without losing sets.
- **Cloudinary Photo Uploads:** Upload multiple workout photos directly when finishing a session, automatically processed and stored via Cloudinary with image previews.
- **Community Feed & Social Spots:** Browse community sessions, celebrate PRs by "spotting" (liking) workouts, and leave inline comments on peer workout logs.
- **200+ Exercise Catalogue & Custom Creator:** Search exercises by name, primary muscle group, or equipment type. Create and save new custom movements directly from the active workout screen.
- **Dedicated Session View (`post.html`):** Standalone workout summary displaying photo carousels, set tables, volume distribution bars, estimated 1RM calculations, and comment threads.
- **Personal Lifter Profile (`profile.html`):** Interactive GitHub-style monthly activity heatmap, lifetime statistics (volume, sessions, streaks, heaviest lift), editable body measurements, and estimated 1RM records.
- **Secure Authentication & Onboarding:** JWT-based stateless authentication with password hashing via `bcrypt`, protected route verification, and a guided multi-step onboarding wizard (goals, experience, training frequency, measurements).

---

## Tech Stack

| Layer | Technology | Details |
|---|---|---|
| **Frontend** | Vanilla JavaScript (ES Modules), HTML5, CSS3 | No bundler, no heavy framework. Pure modern ES Modules (`type="module"`), Intersection Observer, CSS Grid/Flexbox, and custom design system. |
| **Backend Framework** | Node.js & Express.js | Structured MVC architecture (`config/`, `controllers/`, `middlewares/`, `models/`, `routes/`) running on port `5000`. |
| **Database & ODM** | MongoDB & Mongoose | Flexible NoSQL schemas with document references (`ref`), relational population, timestamps, and schema transforms. |
| **Authentication** | JSON Web Tokens (JWT) & bcrypt | Bearer token authentication header, 1-hour expiration, salted bcrypt password hashing. |
| **File Storage** | Cloudinary v2 SDK & Multer | Multi-file workout photo uploads streamed to Cloudinary's secure media CDN with temporary local file cleanup. |
| **Deployment** | Netlify + Node Host | Frontend configured via [`netlify.toml`](file:///c:/Users/adity/Desktop/1RM-main/netlify.toml); backend runs on any standard Node.js runtime (e.g. Render, Railway, Fly.io). |
| **Seed Data / Utilities** | `db.json` & `node:dns` | Pre-configured library with 200+ categorized exercises, plus fallback Google DNS configuration for reliable SRV/MongoDB cluster resolution. |

---

## Project Architecture

```
1RM/
├── .env.example                # Sample environment variables template
├── .gitattributes              # Git line endings and attributes
├── .gitignore                  # Git ignore rules (node_modules, .env, uploads)
├── db.json                     # Seed data: 200+ exercises, sample users & workouts
├── netlify.toml                # Netlify deployment and route redirection configuration
├── README.md                   # Project documentation
└── src/
    ├── backend/
    │   ├── server.js           # Express app bootstrap, CORS, route mounting & DB connection
    │   ├── config/
    │   │   ├── cloudinary.js   # Cloudinary v2 SDK credentials & configuration
    │   │   └── db.js           # Mongoose MongoDB connection handler
    │   ├── controllers/
    │   │   ├── exerciseController.js  # CRUD logic, query filters (?muscle, ?equipment, ?q)
    │   │   ├── userController.js      # Register, login, profile fetch, updates
    │   │   └── workoutController.js   # Submission, Cloudinary upload, feed, spots, comments
    │   ├── middlewares/
    │   │   └── authMiddlewares.js     # Bearer JWT verification & error handling
    │   ├── models/
    │   │   ├── exerciseModel.js       # Exercise Mongoose schema
    │   │   ├── userModel.js           # User Mongoose schema
    │   │   └── workoutModel.js        # Workout, Set, and Comment schemas
    │   └── routes/
    │       ├── exerciseRoutes.js      # /api/exercises endpoints
    │       ├── userRoutes.js          # /api/auth endpoints
    │       └── workoutRoutes.js       # /api/workouts endpoints
    └── frontend/
        ├── assets/
        │   └── default_workout_image.png  # Fallback session thumbnail
        ├── templates/          # HTML pages (one per application view)
        │   ├── index.html      # Landing page, feature overview, auth & onboarding modal
        │   ├── home.html       # Main feed, daily streak, weekly rail & active session floater
        │   ├── workout.html    # Active workout logger, rest timer, exercise & photo modals
        │   ├── post.html       # Standalone session post, Epley 1RM stats, comments & spots
        │   ├── discover.html   # Community lifter discovery, routines & workout tags
        │   ├── creator.html    # Creator profile deep dive & routine breakdown
        │   └── profile.html    # User profile, monthly consistency heatmap & body stats
        ├── scripts/            # ES Module controllers matching each template
        │   ├── index.js
        │   ├── home.js
        │   ├── workout.js
        │   ├── post.js
        │   ├── discover.js
        │   ├── creator.js
        │   ├── profile.js
        │   └── utils/
        │       ├── authUtils.js       # authenticate() token verification
        │       ├── frontend_utils.js  # DOM selectors ($ / $$) & animated toast system
        │       ├── userUtils.js       # Auth API client (login, register, measurements)
        │       └── workoutUtils.js    # Workout feed query helpers
        └── styles/             # Dedicated CSS stylesheets for each page
            ├── index.css
            ├── home.css
            ├── workout.css
            ├── post.css
            ├── discover.css
            ├── creator.css
            └── profile.css
```

---

## Environment Configuration

The backend reads configuration values from a root `.env` file via `dotenv`. Create a `.env` file in the root directory:

```bash
cp .env.example .env
```

Populate the required environment variables:

| Variable | Description | Example / Default |
|---|---|---|
| `MONGO_URL` | MongoDB connection string (Atlas URI or local instance) | `mongodb+srv://<user>:<password>@cluster.mongodb.net/1RM` |
| `SECRET_KEY` | Secret key used to sign and verify JSON Web Tokens | `your_secure_jwt_secret_key` |
| `CLOUDINARY_CLOUD_NAME` | Cloudinary account cloud name | `your_cloud_name` |
| `CLOUDINARY_API_KEY` | Cloudinary account API key | `123456789012345` |
| `CLOUDINARY_API_SECRET` | Cloudinary account API secret | `abcdefghijklmnopqrstuvwxyz` |
| `PORT` *(optional)* | HTTP port for the Express backend | `5000` |

---

## Getting Started & Installation

### Prerequisites

1. **[Node.js](https://nodejs.org/)** (v18.x or later recommended).
2. A **MongoDB** database instance (e.g. free tier on [MongoDB Atlas](https://www.mongodb.com/cloud/atlas) or local `mongodb://localhost:27017/1RM`).
3. A free **[Cloudinary](https://cloudinary.com/)** account for workout photo hosting.
4. A static HTTP server to serve the frontend ES modules (e.g. VS Code Live Server, `npx serve`, or Python's `http.server`).

---

### 1. Backend Setup

1. **Clone the repository:**
   ```bash
   git clone https://github.com/Abhay27113234214/1RM.git
   cd 1RM
   ```

2. **Install backend dependencies:**
   ```bash
   npm install express cors dotenv mongoose bcrypt jsonwebtoken cloudinary multer
   ```

3. **Configure your `.env` file:**
   Ensure you have created `.env` in the root folder with your MongoDB and Cloudinary credentials as shown in [Environment Configuration](#environment-configuration).

4. **Start the Express backend:**
   ```bash
   node src/backend/server.js
   ```
   You should see:
   ```
   DB connected successfully
   ```
   The backend API is now running at `http://localhost:5000`.

---

### 2. Frontend Setup

Because the frontend uses native ES Modules (`import`/`export` and `<script type="module">`), modern browsers block module imports if loaded via `file://`. Always serve the frontend via an HTTP server.

**Option A: VS Code Live Server (Recommended)**
1. Open the project folder in VS Code.
2. Ensure the **Live Server** extension is installed.
3. Right-click on [`src/frontend/templates/index.html`](file:///c:/Users/adity/Desktop/1RM-main/src/frontend/templates/index.html) and select **Open with Live Server**.
4. Live Server typically runs on `http://127.0.0.1:5500` or `http://localhost:5500`, which is already whitelisted in the backend CORS configuration.

**Option B: Using `npx serve`**
From the project root:
```bash
npx serve src/frontend -p 5500
```
Then navigate to:
```
http://localhost:5500/templates/index.html
```

---

### 3. Optional Seed & Mock Server

The root [`db.json`](file:///c:/Users/adity/Desktop/1RM-main/db.json) file contains 200+ detailed exercises, categorized by equipment and target muscle groups. You can inspect or seed this data into MongoDB, or spin up an optional `json-server` on port `3000`:

```bash
npx json-server --watch db.json --port 3000
```

---

## REST API Reference

All backend API routes are prefixed with `/api`. Protected routes require an `Authorization: Bearer <token>` header obtained during login or registration.

### Authentication & Users (`/api/auth`)

| Method | Endpoint | Protection | Description | Request Body / Parameters |
|---|---|---|---|---|
| `POST` | `/api/auth/register` | Public | Register a new user | `{ "name": "...", "username": "...", "email": "...", "password": "..." }` |
| `POST` | `/api/auth/login` | Public | Authenticate existing user | `{ "email": "...", "password": "..." }` |
| `GET` | `/api/auth` | Bearer Token | Validate JWT token | Returns `{ "success": true }` |
| `GET` | `/api/auth/get` | Bearer Token | Get current user's profile | Returns user ID, email, name, and username |
| `GET` | `/api/auth/get/:id` | Bearer Token | Get user profile by ID | Path parameter `:id` |
| `PATCH` | `/api/auth/update` | Bearer Token | Update user profile & measurements | `{ "age": 25, "sex": "Man", "main_goal": "Strength", ... }` |

### Workouts & Sessions (`/api/workouts`)

| Method | Endpoint | Protection | Description | Request Body / Parameters |
|---|---|---|---|---|
| `POST` | `/api/workouts` | Bearer Token | Create a workout session | Multipart form-data: `title`, `description`, `start_time`, `total_time`, `total_volume`, `exercises` (JSON string), `comments` (JSON string), `photos` (file array) |
| `POST` | `/api/workouts/get` | Bearer Token | Fetch workouts list | `{ "filter": { ... }, "sort": { "start_time": -1 } }` (populates `user` and `exercises.exercise`) |
| `GET` | `/api/workouts/:id` | Bearer Token | Fetch single workout by ID | Path parameter `:id` (populates `user` and `exercises.exercise`) |
| `PATCH` | `/api/workouts/:id` | Bearer Token | Update workout (spots, comments) | `{ "spots": [ ... ], "comments": [ ... ] }` |

### Exercises Catalogue (`/api/exercises`)

| Method | Endpoint | Protection | Description | Query / Request Body |
|---|---|---|---|---|
| `GET` | `/api/exercises` | Public | List exercises with filters | Query params: `?muscle=chest`, `?equipment=barbell`, `?q=bench` |
| `GET` | `/api/exercises/:id` | Public | Get single exercise by ID | Path parameter `:id` |
| `POST` | `/api/exercises` | Public | Create new custom exercise | `{ "name": "Incline DB Press", "primary_muscle_group": "chest", "exercise_type": "weight_and_reps", ... }` |
| `PUT` | `/api/exercises/:id` | Public | Update existing exercise | Exercise updates payload |
| `DELETE` | `/api/exercises/:id` | Public | Delete exercise | Path parameter `:id` |

---

## Page-by-Page Walkthrough

```
┌──────────────┐     ┌──────────────┐     ┌──────────────┐
│  index.html  │ ──> │  home.html   │ ──> │ workout.html │
│ Landing/Auth │     │ Feed & Rail  │     │ Logger/Timer │
└──────────────┘     └──────┬───────┘     └──────┬───────┘
                            │                    │
                            ▼                    ▼
                     ┌──────────────┐     ┌──────────────┐
                     │ discover.html│     │  post.html   │
                     │  Community   │     │ Detail/1RM   │
                     └──────┬───────┘     └──────────────┘
                            │
                            ▼
                     ┌──────────────┐     ┌──────────────┐
                     │ creator.html │     │ profile.html │
                     │ Athlete Bio  │     │ Heatmap/PRs  │
                     └──────────────┘     └──────────────┘
```

1. **Landing & Onboarding ([`index.html`](file:///c:/Users/adity/Desktop/1RM-main/src/frontend/templates/index.html)):**
   - Brand showcase featuring an interactive live typing simulation, marquee ticker, dynamic statistics, feature grid, and FAQ accordion.
   - Modal authentication with smooth tab switching between Sign In and Sign Up.
   - Multi-step onboarding sequence capturing gender, age, experience level (Beginner / Intermediate / Advanced), main goal, training frequency, and starting measurements (height, weight, body fat percentage).

2. **Dashboard Feed ([`home.html`](file:///c:/Users/adity/Desktop/1RM-main/src/frontend/templates/home.html)):**
   - Feed of recent workouts displaying author avatars, timestamps, lifted volume tags, and photo carousels.
   - In-progress workout resume banner (`#resumeFloat`) that detects active unsaved sessions in `localStorage`.
   - Interactive weekly consistency rail tracking workouts per day of the current week.
   - Real-time social engagement: spot (like) workouts and add inline comments.

3. **Active Workout Logger ([`workout.html`](file:///c:/Users/adity/Desktop/1RM-main/src/frontend/templates/workout.html)):**
   - Live elapsed session timer and live calculated lifted volume counter.
   - Exercise search modal querying `/api/exercises` with cached results and instant filtering.
   - "Custom Exercise" creation modal allowing on-the-fly additions to the database.
   - Interactive set management: enter weight and reps, toggle completion checkmarks, duplicate sets, delete sets, and add exercise notes.
   - Rest timer modal with audio-visual countdown presets (60s, 90s, 120s, 180s) or custom durations.
   - Finish workout modal supporting multi-photo drag-and-drop / file upload to Cloudinary.

4. **Session Deep Dive ([`post.html`](file:///c:/Users/adity/Desktop/1RM-main/src/frontend/templates/post.html)):**
   - Dedicated view for individual logged workouts.
   - Detailed set table and notes breakdown.
   - "Where the Volume Went": visual distribution bars illustrating total kilograms lifted per exercise.
   - "Estimated Maxes": automatic calculation of estimated 1RMs using the Epley formula for each compound movement.
   - Full commenting and spotting panel.

5. **Community Discovery ([`discover.html`](file:///c:/Users/adity/Desktop/1RM-main/src/frontend/templates/discover.html)):**
   - Explore community lifters and featured coaches.
   - Filter workouts by timeframe (Today vs. This Week) and category tags (Push, Pull, Legs, Coach, Core).
   - View follower counts, streaks, spot counts, and training routines.

6. **Creator Profile ([`creator.html`](file:///c:/Users/adity/Desktop/1RM-main/src/frontend/templates/creator.html)):**
   - Deep-dive into specific athlete routines, weekly training splits, and lifting philosophies.

7. **Lifter Profile ([`profile.html`](file:///c:/Users/adity/Desktop/1RM-main/src/frontend/templates/profile.html)):**
   - Visual monthly consistency calendar heatmap showing daily workout intensity and volume tooltips.
   - Lifetime lifting metrics: total kilograms moved, sessions logged, active streak, and heaviest single lift.
   - Estimated 1RM personal records benchmark table (Squat, Bench, Deadlift, Overhead Press).
   - Editable body stats panel to update bodyweight, height, and target training goals.

---

## Database Models & Schemas

### User Schema (`User`)
- `name` *(String, required)* — Lifter's full name.
- `username` *(String, required, unique)* — Handle (e.g. `@lifter`).
- `email` *(String, required, unique)* — Account login email.
- `password` *(String, required)* — Hashed using `bcrypt`.
- `incomplete` *(Boolean, default: true)* — Indicates if onboarding is pending.
- `age`, `sex`, `main_goal`, `experience`, `training_days` — Fitness profiling.
- `measurements` *(Object)* — `{ height, weight, body_fat }`.

### Workout Schema (`Workout`)
- `start_time` *(Number, required)* — Unix timestamp of workout start.
- `user` *(ObjectId, ref: 'users', required)* — Associated lifter.
- `title` *(String, required)* — Workout title (e.g., "Heavy Push Day").
- `description` *(String)* — Qualitative recap or notes.
- `photos` *([String])* — Cloudinary secure image URLs.
- `total_time` *(String)* — Formatted duration (e.g., `"1:12"`).
- `total_volume` *(String)* — Cumulative volume lifted in kg.
- `exercises` *([workoutExerciseSchema])*:
  - `exercise` *(ObjectId, ref: 'exercises')* — Reference to exercise catalog.
  - `notes` *(String)* — Form cues or tempo notes.
  - `type` *(String)* — Movement tracking style (`weight_and_reps`, etc.).
  - `sets` *([setSchema])*:
    - `kg` *(Number)*, `reps` *(Number)*, `time` *(String)*, `distance` *(Number)*.
- `spots` *([ObjectId, ref: 'users'])* — Lifters who spotted (liked) this session.
- `comments` *([commentSchema])* — Inline discussion comments with user info and timestamps.

### Exercise Schema (`Exercise`)
- `name` *(String, required, unique)* — Movement name.
- `primary_muscle_group` *(String, required)* — e.g. chest, back, legs, shoulders.
- `other_muscles` *([String])* — Secondary muscle groups recruited.
- `equipment_type` *(String)* — barbell, dumbbell, machine, cable, bodyweight.
- `exercise_type` *(String, required)* — `weight_and_reps`, `bodyweight_reps`, `duration`, `distance_and_duration`.
- `measurement` *([String])* — Metrics recorded (e.g. `['reps', 'kg']`).
- `is_custom` *(Boolean, default: false)* — User-created flag.

---

## Formulas & The Progression Engine

### Epley One-Rep Max (1RM) Formula
The app calculates your theoretical One-Rep Max from your heaviest working set in [`post.js`](file:///c:/Users/adity/Desktop/1RM-main/src/frontend/scripts/post.js) using the industry-standard **Epley formula**:

$$\text{1RM} = w \cdot \left(1 + \frac{r}{30}\right)$$

*Where $w$ is the weight lifted in kg, and $r$ is the number of repetitions completed (for $r > 1$; when $r = 1$, $\text{1RM} = w$).*

### Roadmap: Automated Progressive Overload Engine
The next development milestone is a client-side state machine that computes personalized recommendations for subsequent sessions:
- **Success Criteria:** If all target sets and reps for an exercise are completed with clean form, the engine automatically prescribes a +2.5 kg (upper body) or +5.0 kg (lower body) increment for the following session.
- **Auto-Deload Detection:** If target repetitions are missed across two consecutive sessions on the same exercise, the engine triggers a deload recommendation (-10% volume/weight) to facilitate systemic recovery.

---

## Deployment

### Frontend (Netlify)
The frontend is pre-configured for one-click deployment via [Netlify](https://www.netlify.com/):
- **Build Settings:** Defined in [`netlify.toml`](file:///c:/Users/adity/Desktop/1RM-main/netlify.toml).
- **Publish Directory:** `src/frontend`
- **Redirects:** Directs root `/` requests to `/templates/index.html`.

### Backend (Render / Railway / VPS)
1. Push the repository to GitHub.
2. Connect the repository to your preferred Node.js hosting platform (e.g., [Render](https://render.com/), [Railway](https://railway.app/)).
3. Set the build command: `npm install`
4. Set the start command: `node src/backend/server.js`
5. Configure the environment variables (`MONGO_URL`, `SECRET_KEY`, `CLOUDINARY_*`) in your host's dashboard.
6. In [`src/frontend/scripts/workout.js`](file:///c:/Users/adity/Desktop/1RM-main/src/frontend/scripts/workout.js) and other frontend scripts, update the `API_BASE` variable from `http://localhost:5000/api` to your production backend URL.

---

## Contributing

1. Fork the repository.
2. Create a dedicated feature branch:
   ```bash
   git checkout -b feat/your-feature-name
   ```
3. Commit your changes following conventional commit syntax (`feat:`, `fix:`, `refactor:`).
4. Maintain the clean **template / script / style** tripartite structure for all frontend components.
5. Push to your branch and open a Pull Request.

---

## License

This project is open-source and available under the [MIT License](https://opensource.org/licenses/MIT).
