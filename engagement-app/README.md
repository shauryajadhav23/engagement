# start by creating a student class. 


teacher --> course 

course --> functions: create new class // review previous data
data: studnet list, averages

review class --> able to review any previous class's statistics
student data --> for any particular student be able to check their data across all previous classes
class data --> running averages for entire class statistics


create new class 
- first be able to determine which students are absent or present (check from student list)
- add metadata such as what topics are being covered etc
- 


Absolutely — here’s a **complete, professional README** for your local-first classroom observation tool.
It’s written as if this were your project’s GitHub documentation, designed to clarify intent, architecture, and use while staying accessible for educators and developers alike.

---

# 🧮 Classroom Discourse Tracker (Local-First Version)

A **privacy-preserving web app** that allows teachers to **observe, record, and analyze student mathematical discourse** during group activities — all stored **locally** on your device (no cloud sync or login required).
Teachers can create courses, track class sessions, record student engagement and reasoning, and **export all data to CSV/XLSX** for later review or research.

---

## ✨ Overview

This tool is designed to help teachers quickly and systematically measure **student engagement in mathematical discourse**.
You can:

* Create new class sessions and mark attendance
* Track time spent speaking, reasoning quality, and engagement per student
* Compare participation patterns across sessions
* View running averages for the whole class
* Export data as a spreadsheet — no data ever leaves your computer

All data is stored **locally** in your browser using `localStorage` or `IndexedDB`, ensuring privacy and offline functionality.

---

## 🎯 Core Objectives

| Goal                                 | Description                                            |
| ------------------------------------ | ------------------------------------------------------ |
| **Capture student discourse**        | Measure who speaks, listens, and contributes reasoning |
| **Support equitable participation**  | Identify dominance or under-participation patterns     |
| **Enable longitudinal insight**      | Track individual and class trends across sessions      |
| **Preserve privacy**                 | No accounts, no external servers, no tracking          |
| **Keep workflow fast and intuitive** | Minimal clicks, mobile-friendly interface              |

---

## 🧩 Data Model

The app follows a simple, hierarchical structure that mirrors real classrooms:

```
Teacher
  ↳ Course
       ↳ ClassSession
            ↳ Students
```

### 1. `Teacher`

Represents a single user of the app.

**Fields**

* `name`
* `courses` → list of `Course` objects

---

### 2. `Course`

Houses all student data and sessions for one subject or class period.

**Fields**

* `course_id`
* `course_name`
* `students`: list of all enrolled students
* `sessions`: list of all `ClassSession` records
* `averages`: running statistics across sessions (optional)

**Example**

```json
{
  "course_id": "math-101",
  "course_name": "Math 101",
  "students": [{"id": "s1", "name": "Alice"}],
  "sessions": []
}
```

---

### 3. `ClassSession`

Represents one day’s observation.

**Fields**

* `session_id` (e.g., date string)
* `topic` (e.g., “Linear Equations”)
* `metadata`:

  * `group_structure` (“heterogeneous”, “homogeneous”)
  * `group_size` (2–4 students)
  * `roles_used` (boolean)
  * `teacher_notes`
* `students`: per-session data list

**Student entry within session**

```json
{
  "student_id": "s1",
  "time_speaking": 230,
  "reasoning_quality": 3,
  "engagement_level": 4,
  "equity_of_participation": 3,
  "cognitive_depth": 2,
  "notes": ""
}
```

---

### 4. `Student`

Base reference for all learners in a course.

**Persistent Fields**

* `id`
* `name`
* `session_records`: list of per-session snapshots
* `averages`: computed mean values across sessions

**Computed Metrics**

* `discourse_score` (weighted average of reasoning, engagement, equity)
* `growth_over_time`

---

## 💻 Application Flow

1. **Start App**

   * Opens in browser (offline-capable)
   * Loads any saved data from `localStorage`

2. **Create Course**

   * Enter course name, add students, optionally import CSV of names

3. **Create Class Session**

   * Mark students as present/absent
   * Add metadata (topic, grouping, roles)

4. **Observe & Record**

   * For each student:

     * Tap “+” to increase time speaking
     * Rate reasoning, engagement, cognitive depth (1–4 scale)
   * Data autosaves locally

5. **Review Results**

   * View averages for the session or across sessions
   * Identify under-engaged or dominant students

6. **Export Data**

   * Export current session, entire course, or student trends
   * Format: `.csv` or `.xlsx` (via [SheetJS](https://sheetjs.com/))

---

## 📊 Example Spreadsheet Export

| Student | Time Speaking (s) | Reasoning | Engagement | Equity | Cognitive Depth | Notes |
|----------|------------------:|-----------:|------------:|-----------------:|-------|
| Alice | 230 | 3 | 4 | 3 | 2 | – |
| Ben | 90 | 2 | 3 | 2 | 2 | – |

**Footer rows (auto-computed):**

* Class averages
* Standard deviation
* Participation equity score

---

## 🔒 Privacy & Data Policy

* All data is stored **locally** on the teacher’s device
* No cloud or network calls are made
* Clearing browser data or pressing *Reset* permanently erases data
* Exports are manually initiated by the teacher only

---

## ⚙️ Technical Design

| Layer                 | Technology                            | Description                                |
| --------------------- | ------------------------------------- | ------------------------------------------ |
| **Frontend**          | HTML, CSS, JavaScript                 | Responsive UI for phones/tablets/computers |
| **Local Storage**     | Browser `localStorage` or `IndexedDB` | Retains data between sessions              |
| **Data Export**       | `SheetJS (xlsx)`                      | Converts local JSON to spreadsheet         |
| **Charts (optional)** | Chart.js / D3.js                      | Visual analytics for participation trends  |

---

## 🧮 Core Class Architecture (Conceptual)

```
Teacher
 ├── courses[]
 │     ├── Course
 │     │     ├── students[]
 │     │     │     └── Student
 │     │     └── sessions[]
 │     │           └── ClassSession
 │     │                 └── student_data[]
```

Each class stores its own statistics, making exports and resets easy and modular.

---

## 🔧 Future Extensions

* 📈 Visualization Dashboard (bar, radar, or heatmap views)
* 🔁 Import previously exported JSON or CSV for re-analysis
* 🎯 Add tagging for task types (“problem-solving,” “discussion,” etc.)
* ⏱️ Built-in timers to automatically track “time speaking”
* 🧮 Equity Index computation (Gini-like participation distribution metric)
* 🧑‍💼 Multi-teacher mode with password-protected local profiles

---

## 🚀 Getting Started (Prototype Instructions)

1. Clone or download the project:

   ```bash
   git clone https://github.com/yourusername/classroom-discourse-tracker.git
   cd classroom-discourse-tracker
   ```

2. Open `index.html` in your browser.
   Works offline once loaded.

3. Add a course, input students, and start a session.

4. When finished, click **Export Data** to download your `.csv`.

---

## 📂 File Structure

```
/classroom-discourse-tracker
│
├── index.html         # Main UI
├── style.css          # Mobile-first layout and design
├── app.js             # Core logic, data model, localStorage handling
├── utils/
│    └── export.js     # CSV/XLSX export functions
└── assets/
     └── icons/        # Icons for attendance, rating, etc.
```

---

## 🧑‍🏫 Example Use Case

> Ms. Johnson is teaching Algebra I.
> She opens the app on her iPad, creates a session on “Systems of Equations,” marks absent students, and observes each group for 10 minutes.
> With a few taps, she records each student’s participation and reasoning.
> At the end, she exports a spreadsheet summarizing the day’s discourse — no Wi-Fi needed, no data shared.

---

## 🧠 Pedagogical Rationale

Grounded in math education research emphasizing **student discourse and equitable participation**, this tool enables teachers to:

* Quantify engagement qualitatively
* Identify participation patterns
* Encourage reflection and re-grouping strategies
* Build longitudinal evidence for classroom growth

---

## 📜 License

MIT License © 2025 — Created for educational and research use.
Feel free to modify and adapt for your own classroom context.

---

Would you like me to draft the **data schema table** (field names, types, and descriptions for each class: `Teacher`, `Course`, `Session`, `Student`) so it can go at the end of the README as a technical appendix? That would make this a complete developer-ready spec.
