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
