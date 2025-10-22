# 🧮 Classroom Discourse Tracker

A privacy-preserving web application that allows teachers to observe, record, and analyze student mathematical discourse during group activities. All data is stored locally on your device with no cloud sync or login required.

## ✨ Features

- **Course Management**: Create courses and manage student rosters
- **Session Tracking**: Record student engagement, reasoning quality, and participation
- **Analytics Dashboard**: View trends, averages, and student performance over time
- **Data Export**: Export data to CSV or Excel format for further analysis
- **Privacy-First**: All data stored locally, no external servers involved
- **Mobile-Friendly**: Responsive design works on phones, tablets, and computers

## 🚀 Getting Started

### Prerequisites

- Node.js (version 14 or higher)
- npm or yarn

### Installation

1. Clone or download the project
2. Navigate to the project directory:
   ```bash
   cd engagement-app
   ```

3. Install dependencies:
   ```bash
   npm install
   ```

4. Start the development server:
   ```bash
   npm start
   ```

5. Open your browser and navigate to `http://localhost:3000`

## 📖 How to Use

### 1. Create a Course
- Click "New Course" to create your first course
- Enter a course name (e.g., "Math 101", "Algebra I")
- Add students to the course roster

### 2. Start a Session
- Select a course from your course list
- Click "New Session" to create a new observation session
- Enter session details:
  - Topic being covered
  - Group structure (heterogeneous/homogeneous)
  - Group size
  - Whether roles were used
  - Any teacher notes

### 3. Track Student Engagement
- Mark students as present or absent
- For each present student, click "Add Data" or "Edit Data"
- Record observations:
  - **Time Speaking**: How many seconds the student spoke
  - **Reasoning Quality**: Rate 1-4 (1=limited, 4=excellent)
  - **Engagement Level**: Rate 1-4 (1=low, 4=very high)
  - **Equity of Participation**: Rate 1-4 (1=dominates/withdrawn, 4=very balanced)
  - **Cognitive Depth**: Rate 1-4 (1=surface level, 4=deep understanding)
  - **Notes**: Any additional observations

### 4. View Analytics
- Switch to the "Analytics" tab to view performance trends
- Select a course to see detailed statistics
- View individual student trends over time
- Identify students who need support or are excelling

### 5. Export Data
- Export individual sessions, entire courses, or all data
- Choose between CSV or Excel format
- Use exported data for research, reports, or further analysis

## 📊 Data Model

The app follows a hierarchical structure:

```
Teacher
  ↳ Course
       ↳ ClassSession
            ↳ Students
```

### Rating Scales

All ratings use a 1-4 scale:
- **1**: Needs significant support
- **2**: Developing skills
- **3**: Proficient
- **4**: Exemplary

### Computed Metrics

- **Discourse Score**: Weighted average of reasoning, engagement, equity, and cognitive depth
- **Participation Equity Score**: Gini coefficient-based measure of participation balance
- **Growth Over Time**: Comparison of first half vs. second half of sessions

## 🔒 Privacy & Data Storage

- All data is stored locally in your browser using IndexedDB
- No data is sent to external servers
- Clearing browser data permanently erases all information
- Use the "Clear Data" button to reset the application

## 🛠️ Technical Details

### Built With
- React 19
- SheetJS (xlsx) for data export
- IndexedDB for local storage
- CSS Grid and Flexbox for responsive design

### Browser Compatibility
- Chrome/Edge (recommended)
- Firefox
- Safari
- Mobile browsers

## 📝 Example Use Case

> Ms. Johnson is teaching Algebra I. She opens the app on her iPad, creates a session on "Systems of Equations," marks absent students, and observes each group for 10 minutes. With a few taps, she records each student's participation and reasoning. At the end, she exports a spreadsheet summarizing the day's discourse — no Wi-Fi needed, no data shared.

## 🤝 Contributing

This is an educational tool designed for classroom use. Feel free to modify and adapt for your own classroom context.

## 📄 License

MIT License © 2025 — Created for educational and research use.

---

**Note**: This application is designed to be used offline and respects student privacy by keeping all data local to your device.
