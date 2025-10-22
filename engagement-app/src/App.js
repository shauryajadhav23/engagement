import React, { useState, useEffect } from 'react';
import './App.css';
import { Teacher } from './models/Teacher';
import { Course } from './models/Course';
import { ClassSession } from './models/ClassSession';
import { Student } from './models/Student';
import { dataStorage } from './services/DataStorage';
import { ExportService } from './utils/ExportService';

// Import components
import CourseManagement from './components/CourseManagement';
import SessionTracking from './components/SessionTracking';
import AnalyticsDashboard from './components/AnalyticsDashboard';
import Navigation from './components/Navigation';

function App() {
  const [teacher, setTeacher] = useState(null);
  const [currentView, setCurrentView] = useState('courses');
  const [selectedCourse, setSelectedCourse] = useState(null);
  const [selectedSession, setSelectedSession] = useState(null);
  const [loading, setLoading] = useState(true);

  // Initialize app
  useEffect(() => {
    initializeApp();
  }, []);

  const initializeApp = async () => {
    try {
      await dataStorage.initDB();
      const loadedTeacher = await dataStorage.loadTeacher();
      setTeacher(loadedTeacher);
    } catch (error) {
      console.error('Error initializing app:', error);
      // Fallback to default teacher
      setTeacher(new Teacher('Default Teacher'));
    } finally {
      setLoading(false);
    }
  };

  // Course management functions
  const createCourse = (courseName) => {
    const courseId = `course_${Date.now()}`;
    const newCourse = new Course(courseId, courseName);
    teacher.addCourse(newCourse);
    setTeacher(teacher); // Keep the Teacher instance
    dataStorage.saveTeacher(teacher);
  };

  const deleteCourse = (courseId) => {
    teacher.removeCourse(courseId);
    setTeacher(teacher); // Keep the Teacher instance
    dataStorage.saveTeacher(teacher);
  };

  const addStudentToCourse = (courseId, studentName) => {
    const course = teacher.getCourse(courseId);
    if (course) {
      const studentId = `student_${Date.now()}`;
      const newStudent = new Student(studentId, studentName);
      course.addStudent(newStudent);
      setTeacher(teacher); // Keep the Teacher instance
      dataStorage.saveTeacher(teacher);
    }
  };

  const removeStudentFromCourse = (courseId, studentId) => {
    const course = teacher.getCourse(courseId);
    if (course) {
      course.removeStudent(studentId);
      setTeacher(teacher); // Keep the Teacher instance
      dataStorage.saveTeacher(teacher);
    }
  };

  // Session management functions
  const createSession = (courseId, topic, metadata) => {
    const course = teacher.getCourse(courseId);
    if (course) {
      const sessionId = `session_${Date.now()}`;
      const newSession = new ClassSession(sessionId, topic, metadata);
      
      // Initialize student data for all students in the course
      course.students.forEach(student => {
        newSession.markAttendance(student.id, true);
      });
      
      course.addSession(newSession);
      setTeacher(teacher); // Keep the Teacher instance
      dataStorage.saveTeacher(teacher);
      return newSession;
    }
    return null;
  };

  const updateStudentData = (courseId, sessionId, studentData) => {
    const course = teacher.getCourse(courseId);
    if (course) {
      const session = course.getSession(sessionId);
      if (session) {
        session.addStudentData(studentData);
        
        // Also update the student's session records for analytics
        if (studentData.studentId) {
          const student = course.getStudent(studentData.studentId);
          if (student) {
            // Check if this session record already exists
            const existingRecordIndex = student.sessionRecords.findIndex(
              record => record.sessionId === sessionId
            );
            
            const sessionRecordData = {
              sessionId: sessionId,
              timeSpeaking: studentData.timeSpeaking || 0,
              reasoningQuality: studentData.reasoningQuality || 0,
              engagementLevel: studentData.engagementLevel || 0,
              equityOfParticipation: studentData.equityOfParticipation || 0,
              cognitiveDepth: studentData.cognitiveDepth || 0,
              notes: studentData.notes || '',
              date: session.metadata.date || new Date().toISOString()
            };
            
            if (existingRecordIndex >= 0) {
              // Update existing record
              student.sessionRecords[existingRecordIndex] = sessionRecordData;
            } else {
              // Add new record
              student.sessionRecords.push(sessionRecordData);
            }
            
            // Update student averages
            student.updateAverages();
          }
        }
        
        course.updateCourseAverages();
        setTeacher(teacher); // Keep the Teacher instance
        dataStorage.saveTeacher(teacher);
      }
    }
  };

  const markAttendance = (courseId, sessionId, studentId, present) => {
    const course = teacher.getCourse(courseId);
    if (course) {
      const session = course.getSession(sessionId);
      if (session) {
        session.markAttendance(studentId, present);
        course.updateCourseAverages();
        setTeacher(teacher); // Keep the Teacher instance
        dataStorage.saveTeacher(teacher);
      }
    }
  };

  // Export functions
  const exportCourseData = (course, format = 'xlsx') => {
    ExportService.exportCourseData(course, format);
  };

  const exportSessionData = (session, course, format = 'xlsx') => {
    ExportService.exportSessionData(session, course, format);
  };

  const exportStudentTrends = (studentTrends, format = 'xlsx') => {
    ExportService.exportStudentTrends(studentTrends, format);
  };

  const exportAllData = (format = 'xlsx') => {
    ExportService.exportAllTeacherData(teacher, format);
  };

  const exportCourseStatistics = (course, format = 'xlsx') => {
    ExportService.exportCourseStatistics(course, format);
  };

  // Clear all data
  const clearAllData = async () => {
    if (window.confirm('Are you sure you want to clear all data? This action cannot be undone.')) {
      await dataStorage.clearAllData();
      setTeacher(new Teacher('Default Teacher'));
      setSelectedCourse(null);
      setSelectedSession(null);
    }
  };

  if (loading) {
    return (
      <div className="app">
        <div className="loading">
          <h2>Loading Classroom Discourse Tracker...</h2>
          <p>Initializing your data...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="app">
      <header className="app-header">
        <h1>Math Discourse Tracker</h1>
        <p>Rockville High School</p>
      </header>

      <Navigation 
        currentView={currentView}
        setCurrentView={setCurrentView}
        teacher={teacher}
        selectedCourse={selectedCourse}
        selectedSession={selectedSession}
        onClearData={clearAllData}
        onExportAll={exportAllData}
      />

      <main className="app-main">
        {currentView === 'courses' && (
          <CourseManagement
            teacher={teacher}
            onCreateCourse={createCourse}
            onDeleteCourse={deleteCourse}
            onAddStudent={addStudentToCourse}
            onRemoveStudent={removeStudentFromCourse}
            onSelectCourse={setSelectedCourse}
            selectedCourse={selectedCourse}
            onCreateSession={createSession}
            onSelectSession={setSelectedSession}
            selectedSession={selectedSession}
            onExportCourse={exportCourseData}
            onExportSession={exportSessionData}
            onExportStatistics={exportCourseStatistics}
          />
        )}

        {currentView === 'session' && selectedSession && selectedCourse && (
          <SessionTracking
            course={selectedCourse}
            session={selectedSession}
            onUpdateStudentData={updateStudentData}
            onMarkAttendance={markAttendance}
            onExportSession={exportSessionData}
          />
        )}

        {currentView === 'analytics' && (
          <AnalyticsDashboard
            teacher={teacher}
            selectedCourse={selectedCourse}
            onSelectCourse={setSelectedCourse}
            onExportTrends={exportStudentTrends}
            onExportStatistics={exportCourseStatistics}
          />
        )}
      </main>

      <footer className="app-footer">
        <p>All data is stored locally on your device. No data is sent to external servers.</p>
      </footer>
    </div>
  );
}

export default App;
