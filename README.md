# TaskFlow AI — Full-Stack AI Task Manager

TaskFlow AI is a full-stack MERN task management application integrated with **Google Gemini AI**. It helps users organize projects, automatically break complex tasks into actionable subtasks, receive tailored productivity insights, and monitor progress through real-time analytics.

---

## Features

- **AI Task Breakdown:** Generates a structured task description and 4–6 actionable subtasks from a task title using **Gemini 2.5 Flash** (with an automatic built-in smart fallback when no API key is configured).
- **AI Productivity Coach:** Analyzes active, high-priority, and overdue tasks to surface personalized daily productivity recommendations.
- **Interactive Task & Subtask Management:** Create, edit, delete, and organize tasks with priority levels (`Low`, `Medium`, `High`), statuses (`To Do`, `In Progress`, `Completed`), custom categories, deadlines, and live subtask progress bars.
- **Real-Time Analytics Dashboard:** Visualizes KPI metrics (Total Tasks, Completion Rate, In Progress, Overdue) alongside interactive **Tasks by Status** donut charts and **Tasks by Priority** bar charts powered by Recharts.
- **Search, Filter & Sort:** Filter tasks instantaneously by keyword, status, or priority, and sort by newest, deadline, or priority.
- **Secure Authentication:** JWT-based user registration and login with `bcryptjs` password hashing, Zod request validation, and protected API routes.

---

## Tech Stack

| Layer | Technologies |
| :--- | :--- |
| **Frontend** | React, Vite, Tailwind CSS, React Router, Axios, Recharts, Lucide React |
| **Backend** | Node.js, Express.js, Mongoose, Zod, JSON Web Tokens (JWT), bcryptjs |
| **Database** | MongoDB Atlas |
| **AI Integration** | Google Gemini API (`gemini-2.5-flash`) with intelligent rule-based fallback |

---

## Project Structure

```text
Ai-task-manager/
├── backend/
│   ├── config/
│   │   └── db.js                  # MongoDB Atlas connection setup
│   ├── controllers/
│   │   ├── aiController.js        # AI breakdown & suggestions handlers
│   │   ├── authController.js      # User registration & login logic
│   │   └── taskController.js      # Task CRUD & analytics aggregation
│   ├── middleware/
│   │   ├── authMiddleware.js      # JWT route protection
│   │   └── errorMiddleware.js     # Centralized Zod & Express error handler
│   ├── models/
│   │   ├── Task.js                # Task & embedded subtask schema
│   │   └── User.js                # User schema with password hashing
│   ├── routes/
│   │   ├── aiRoutes.js            # /api/ai endpoints
│   │   ├── authRoutes.js          # /api/auth endpoints
│   │   └── taskRoutes.js          # /api/tasks endpoints
│   ├── services/
│   │   └── aiService.js           # Gemini API integration & fallback engine
│   ├── .env.example
│   ├── package.json
│   └── server.js                  # Express entry point
├── frontend/
│   ├── src/
│   │   ├── api/
│   │   │   └── axios.js           # Axios instance with JWT interceptor
│   │   ├── components/
│   │   │   ├── StatsCharts.jsx    # KPI cards & Recharts visualizations
│   │   │   └── TaskModal.jsx      # Create/Edit task modal with AI Breakdown
│   │   ├── context/
│   │   │   └── AuthContext.jsx    # Global authentication state
│   │   ├── pages/
│   │   │   ├── Dashboard.jsx      # Main workspace & task board
│   │   │   ├── Login.jsx          # Sign-in page
│   │   │   └── Register.jsx       # Account registration page
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── .env.example
│   ├── package.json
│   └── vite.config.js
├── .gitignore
└── README.md
```

---

## API Endpoints

### Authentication (`/api/auth`)
| Method | Endpoint | Description | Access |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/auth/register` | Register a new user account | Public |
| `POST` | `/api/auth/login` | Authenticate user & return JWT | Public |

### Tasks (`/api/tasks`)
| Method | Endpoint | Description | Access |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/tasks` | Fetch user tasks (supports search, filter & sort) | Private |
| `POST` | `/api/tasks` | Create a new task with optional subtasks | Private |
| `PUT` | `/api/tasks/:id` | Update task details, status, or subtask states | Private |
| `DELETE` | `/api/tasks/:id` | Delete a task | Private |
| `GET` | `/api/tasks/stats` | Retrieve completion rate, status, and priority counts | Private |

### AI Assistant (`/api/ai`)
| Method | Endpoint | Description | Access |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/ai/breakdown` | Generate task description & actionable subtasks | Private |
| `GET` | `/api/ai/suggestions` | Generate personalized productivity tips | Private |

---

## Local Setup & Installation

### 1. Clone the Repository
```bash
git clone [https://github.com/Anupyadav9/Ai-task-manager.git](https://github.com/Anupyadav9/Ai-task-manager.git)
cd Ai-task-manager
```

### 2. Configure & Run the Backend
```bash
cd backend
npm install
```

Create a `.env` file inside `backend/` (refer to `backend/.env.example`):
```env
PORT=5000
MONGO_URI=your_mongodb_atlas_connection_string
JWT_SECRET=your_super_secret_jwt_key
JWT_EXPIRES_IN=7d
CLIENT_URL=http://localhost:5173
GEMINI_API_KEY=your_google_gemini_api_key
```

Start the backend server:
```bash
npm run dev
```

### 3. Configure & Run the Frontend
Open a second terminal:
```bash
cd frontend
npm install
```

Create a `.env` file inside `frontend/` (refer to `frontend/.env.example`):
```env
VITE_API_URL=http://localhost:5000/api
```

Start the Vite development server:
```bash
npm run dev
```

Open `http://localhost:5173` in your browser to use the application.

---

## Author

**Anup Yadav** — [@Anupyadav9](https://github.com/Anupyadav9)
