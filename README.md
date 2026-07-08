# ZenTask — Clean & Modern Task Manager

A professional, production-ready, minimal task management application built using a clean, layered architecture with Next.js and Node.js/Express.

---

## 🛠️ Tech Stack & Rationale

We selected the following technologies for ZenTask to ensure maximum scalability, performance, developer experience, and user experience:

### 1. Frontend
*   **Next.js 15 (App Router)**: We chose Next.js because of its built-in optimizations (routing, image loading, code-splitting), folder-based routing structure, and hybrid rendering capabilities (SSR/CSR) which ensure high performance and SEO readiness.
*   **Tailwind CSS & Vanilla CSS**: Tailwind CSS allows rapid UI development using modern design patterns, while custom Vanilla CSS provides fine-grained control for specific glassmorphism styles and micro-animations.
*   **React Hook Form & Zod**: Managing forms and client-side validation is streamlined, robust, and performant. Zod allows us to share schema definitions matching backend validation models.
*   **Axios**: Features clean error handling, auto-JSON serialization, and request/response interceptor capabilities for JWT attachment.

### 2. Backend
*   **Node.js & Express**: Provides an asynchronous, single-threaded runtime environment suited for high-throughput, I/O-bound REST APIs.
*   **MongoDB & Mongoose**: As a document database, MongoDB maps naturally to JavaScript objects. Mongoose schema definitions ensure type safety and validation at the database layer.
*   **JWT (JSON Web Tokens)**: Used for secure, stateless, and scalable session management and authorization.

### 3. AI Engine
*   **Groq SDK (`llama-3.1-8b-instant`)**: Integrated for sub-second, blazing-fast AI response times when generating task descriptions and prioritizing metadata.

---

## 🤖 AI Tools, Libraries, & Resources Used

*   **Groq API / Llama 3.1**: Utilized to provide the "AI Suggest" feature that automatically drafts descriptions and recommends task priorities based on titles.
*   **Lucide React**: For sleek, lightweight, and modern iconography.
*   **next-themes**: To support a seamless system and manual dark mode theme toggle.
*   **Helmet & CORS**: Backend middlewares utilized to secure HTTP headers and control resource-sharing permissions.

---

## ⚙️ How to Run the Project Locally

### Prerequisites
*   Node.js (v20+ recommended)
*   MongoDB running locally or a MongoDB Atlas URI

### Step-by-Step Setup

1. **Clone the Repository**
   ```bash
   git clone https://github.com/harishmarimuthu13022003/task_management.git
   cd task_management
   ```

2. **Backend Setup**
   *   Navigate to the backend directory and install dependencies:
       ```bash
       cd backend
       npm install
       ```
   *   Create a `.env` file inside the `backend/` directory and configure the environment variables:
       ```dotenv
       PORT=5000
       MONGODB_URI=mongodb://localhost:27017/task_management
       JWT_SECRET=your_jwt_secret_key_here
       JWT_ACCESS_EXPIRATION_MINUTES=7d
       GROQ_API_KEY=your_groq_api_key_here
       NODE_ENV=development
       ```

3. **Frontend Setup**
   *   Navigate to the frontend directory and install dependencies:
       ```bash
       cd ../frontend
       npm install
       ```
   *   Create a `.env.local` file inside the `frontend/` directory:
       ```dotenv
       NEXT_PUBLIC_API_URL=http://localhost:5000/api
       ```

4. **Running the Application**
   *   **Start the Backend**:
       ```bash
       cd ../backend
       npm run dev
       ```
   *   **Start the Frontend**:
       ```bash
       cd ../frontend
       npm run dev
       ```
   *   The frontend app will be accessible at: `http://localhost:3000`
   *   The backend API will run at: `http://localhost:5000`

---

## 🔐 Credentials for Testing

Use the credentials below to log in and test different access levels:

| Role | Email | Password | Permissions & Actions |
|---|---|---|---|
| **Admin** | `admin@example.com` | `Password123` | Full access: View all teams, manage, create, and assign tasks. |
| **Project Manager** | `design_pm@example.com` | `Password123` | PM access: Manage specific team members, update and assign tasks. |
| **Team Member** | `design_staff1@example.com` | `Password123` | Member access: View assigned tasks and update status (e.g. To Do -> In Progress -> Done). |

*(Alternatively, you can sign up as a new user directly using the signup page in the UI).*

---

## 💡 Improvements with More Time

If given more time, the next priority would be to implement **Real-Time Synchronisation (WebSockets)**:
*   Integrating **Socket.io** so that when an Admin or Project Manager creates, assigns, or deletes a task, those changes are immediately broadcast and updated on the active dashboards of the assigned team members in real-time, eliminating the need for manual browser refreshes or background HTTP polling.
