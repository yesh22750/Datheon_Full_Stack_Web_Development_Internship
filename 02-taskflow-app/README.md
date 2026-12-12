# TaskFlow — Productivity & Task Management App

A clean, responsive task management web application built with **HTML5**, **CSS3**, and **vanilla ES6+ JavaScript** featuring full CRUD operations, categories, due dates, drag-and-drop reordering, search & status filtering, completion animations, and persistent `localStorage` storage.

## Folder Structure

```text
taskflow-productivity-app/
├── index.html          # Semantic app layout, composer form, filters, task list & edit modal
├── css/
│   └── styles.css      # Responsive CSS3, dark/light theme, drag-drop & completion animations
├── js/
│   └── app.js          # ES6+ state array (`tasks`), CRUD, `localStorage` helpers & drag-and-drop
├── assets/
│   └── favicon.svg     # App icon
├── vercel.json         # Vercel static config
├── netlify.toml        # Netlify static config
└── README.md
```

## Implemented Features

- **Complete Task CRUD**:
  - **Create**: Add tasks with title, category (`Work`, `Personal`, `Study`), due date, and priority (`High`, `Medium`, `Low`).
  - **Read**: Live progress bar, total/active/completed counts, overdue/today badges.
  - **Update**: Toggle completion status with CSS pulse & strikethrough animations, or edit any task field in an accessible modal dialog.
  - **Delete**: Remove individual tasks with smooth exit animation or clear all completed tasks at once.
- **Filtering & Quick Search**: Filter by status (`All`, `Active`, `Completed`), filter by category, and search live by keyword.
- **Drag-and-Drop Reordering**: Drag tasks by the `⋮⋮` handle to reorder them; new order persists automatically.
- **Persistent `localStorage`**: Uses `saveToLocalStorage()` and `loadFromLocalStorage()` so all tasks and ordering survive page reloads.

## Run Locally

Open [index.html](index.html) directly in your browser, or run a local server:

```powershell
cd C:\Users\HomePC\.gemini\antigravity\scratch\taskflow-productivity-app
python -m http.server 8081
```
Then visit `http://localhost:8081`.
