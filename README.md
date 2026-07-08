# ZenTask — Clean & Modern Task Manager

ZenTask is a production-ready, minimal task management application built using a clean, layered architecture.

## 🚀 Tech Stack

### Frontend
- **Framework**: Next.js 15 (App Router)
- **Styling**: Tailwind CSS & Vanilla CSS
- **Forms & Validation**: React Hook Form & Zod
- **API Client**: Axios with interceptors
- **Theme**: next-themes (System & manual toggle)

### Backend
- **Framework**: Node.js & Express.js
- **Database**: MongoDB & Mongoose
- **Security**: JWT Authentication, bcryptjs, Helmet, and CORS
- **AI Engine**: Groq SDK integration (`llama-3.1-8b-instant`)

---

## 📂 Project Architecture

ZenTask follows a strict separation of concerns:

- **Backend**: Route -> Controller -> Service -> Model layer structure. Controllers are responsible only for request parsing and response sending, while Services contain pure business logic.
- **Frontend**: API Services -> State Hooks (Context) -> Page Components structure. Forms are strictly validated client-side with Zod schemas matching backend expectations.

---

## ⚙️ Setup & Installation

### Prerequisites
- Node.js (v20+ recommended)
- MongoDB running locally or a MongoDB Atlas URI

### 1. Clone and Install Dependencies

```bash
# Clone the repository
git clone https://github.com/your-username/task_management.git
cd task_management

# Install backend dependencies
cd backend
npm install

# Install frontend dependencies
cd ../frontend
npm install
```

### 2. Configure Environment Variables

Create a `.env` file in the `backend/` directory:

```dotenv
PORT=5000
MONGODB_URI=mongodb://localhost:27017/task_management
JWT_SECRET=your_jwt_secret_key_here
JWT_ACCESS_EXPIRATION_MINUTES=7d
GROQ_API_KEY=your_groq_api_key_here
NODE_ENV=development
```

Create a `.env.local` file in the `frontend/` directory:

```dotenv
NEXT_PUBLIC_API_URL=http://localhost:5000/api
```

### 3. Run the Application

Start the backend (Terminal 1):
```bash
cd backend
npm run dev
```

Start the frontend (Terminal 2):
```bash
cd frontend
npm run dev
```

The application will be accessible at `http://localhost:3000`.

---

## 📡 API Spec

| Endpoint | Method | Auth | Description |
|---|---|---|---|
| `/api/auth/signup` | POST | Public | Register a new user |
| `/api/auth/login` | POST | Public | Login and receive a JWT token |
| `/api/auth/profile` | GET | Private | Retrieve current user profile |
| `/api/tasks` | GET | Private | List tasks (supports `status` and `priority` query parameters) |
| `/api/tasks` | POST | Private | Create a new task |
| `/api/tasks/:id` | PUT | Private | Update an existing task / status |
| `/api/tasks/:id` | DELETE | Private | Delete a task |
| `/api/ai/suggest` | POST | Private | Generate description & priority suggestions using Groq AI |

---

## 🎨 UI/UX Features
- **Glassmorphism**: Sleek, modern blurred backdrop elements for modals and navigation.
- **Micro-Animations**: Smooth transitions, card hover scales, modal fade-ins, and skeleton loaders.
- **Optimistic Updates**: Real-time status toggle with automatic rollback on API failure.
- **Toast System**: Visual alerts for form confirmations and API response feedback.
- **Responsive Layout**: Designed for seamless transition between mobile, tablet, and widescreen viewports.
