import React, { useState } from 'react';

const CourseManagement = ({
  teacher,
  onCreateCourse,
  onDeleteCourse,
  onAddStudent,
  onRemoveStudent,
  onSelectCourse,
  selectedCourse,
  onCreateSession,
  onSelectSession,
  selectedSession,
  onExportCourse,
  onExportSession,
  onExportStatistics
}) => {
  const [newCourseName, setNewCourseName] = useState('');
  const [newStudentName, setNewStudentName] = useState('');
  const [showCreateCourse, setShowCreateCourse] = useState(false);
  const [showAddStudent, setShowAddStudent] = useState(false);
  const [showCreateSession, setShowCreateSession] = useState(false);
  const [sessionTopic, setSessionTopic] = useState('');
  const [sessionMetadata, setSessionMetadata] = useState({
    groupStructure: 'heterogeneous',
    groupSize: 3,
    rolesUsed: false,
    teacherNotes: ''
  });

  const handleCreateCourse = (e) => {
    e.preventDefault();
    if (newCourseName.trim()) {
      onCreateCourse(newCourseName.trim());
      setNewCourseName('');
      setShowCreateCourse(false);
    }
  };

  const handleAddStudent = (e) => {
    e.preventDefault();
    if (newStudentName.trim() && selectedCourse) {
      onAddStudent(selectedCourse.courseId, newStudentName.trim());
      setNewStudentName('');
      setShowAddStudent(false);
    }
  };

  const handleCreateSession = (e) => {
    e.preventDefault();
    if (sessionTopic.trim() && selectedCourse) {
      const session = onCreateSession(selectedCourse.courseId, sessionTopic.trim(), sessionMetadata);
      if (session) {
        onSelectSession(session);
        setSessionTopic('');
        setSessionMetadata({
          groupStructure: 'heterogeneous',
          groupSize: 3,
          rolesUsed: false,
          teacherNotes: ''
        });
        setShowCreateSession(false);
      }
    }
  };

  const handleExportCourse = () => {
    const format = window.confirm('Export as Excel (.xlsx)? Click OK for Excel, Cancel for CSV.') ? 'xlsx' : 'csv';
    onExportCourse(selectedCourse, format);
  };

  const handleExportSession = (session) => {
    const format = window.confirm('Export as Excel (.xlsx)? Click OK for Excel, Cancel for CSV.') ? 'xlsx' : 'csv';
    onExportSession(session, selectedCourse, format);
  };

  const handleExportStatistics = () => {
    const format = window.confirm('Export as Excel (.xlsx)? Click OK for Excel, Cancel for CSV.') ? 'xlsx' : 'csv';
    onExportStatistics(selectedCourse, format);
  };

  return (
    <div className="course-management">
      <div className="section-header">
        <h2>Course Management</h2>
        <button 
          className="primary-button"
          onClick={() => setShowCreateCourse(true)}
        >
          ➕ New Course
        </button>
      </div>

      {/* Create Course Modal */}
      {showCreateCourse && (
        <div className="modal-overlay">
          <div className="modal">
            <h3>Create New Course</h3>
            <form onSubmit={handleCreateCourse}>
              <div className="form-group">
                <label htmlFor="courseName">Course Name:</label>
                <input
                  type="text"
                  id="courseName"
                  value={newCourseName}
                  onChange={(e) => setNewCourseName(e.target.value)}
                  placeholder="e.g., Math 101, Algebra I"
                  required
                />
              </div>
              <div className="form-actions">
                <button type="submit" className="primary-button">Create Course</button>
                <button 
                  type="button" 
                  className="secondary-button"
                  onClick={() => setShowCreateCourse(false)}
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Courses List */}
      <div className="courses-list">
        {teacher.courses.length === 0 ? (
          <div className="empty-state">
            <p>No courses yet. Create your first course to get started!</p>
          </div>
        ) : (
          teacher.courses.map(course => (
            <div 
              key={course.courseId} 
              className={`course-card ${selectedCourse?.courseId === course.courseId ? 'selected' : ''}`}
            >
              <div className="course-header">
                <h3 onClick={() => onSelectCourse(course)}>{course.courseName}</h3>
                <div className="course-actions">
                  <button 
                    className="action-button"
                    onClick={() => onSelectCourse(course)}
                    title="Select course"
                  >
                    {selectedCourse?.courseId === course.courseId ? '✓ Selected' : 'Select'}
                  </button>
                  <button 
                    className="action-button export-button"
                    onClick={handleExportCourse}
                    title="Export course data"
                  >
                    📤 Export
                  </button>
                  <button 
                    className="action-button danger-button"
                    onClick={() => onDeleteCourse(course.courseId)}
                    title="Delete course"
                  >
                    🗑️ Delete
                  </button>
                </div>
              </div>

              <div className="course-stats">
                <span>👥 {course.students.length} students</span>
                <span>📝 {course.sessions.length} sessions</span>
                {course.averages.discourseScore > 0 && (
                  <span>📊 Avg Score: {course.averages.discourseScore}</span>
                )}
              </div>

              {/* Students List */}
              <div className="students-section">
                <div className="students-header">
                  <h4>Students</h4>
                  {selectedCourse?.courseId === course.courseId && (
                    <button 
                      className="small-button"
                      onClick={() => setShowAddStudent(true)}
                    >
                      ➕ Add Student
                    </button>
                  )}
                </div>
                
                {course.students.length === 0 ? (
                  <p className="empty-students">No students added yet.</p>
                ) : (
                  <div className="students-list">
                    {course.students.map(student => (
                      <div key={student.id} className="student-item">
                        <span>{student.name}</span>
                        {selectedCourse?.courseId === course.courseId && (
                          <button 
                            className="remove-button"
                            onClick={() => onRemoveStudent(course.courseId, student.id)}
                            title="Remove student"
                          >
                            ✕
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Sessions List */}
              <div className="sessions-section">
                <div className="sessions-header">
                  <h4>Sessions</h4>
                  {selectedCourse?.courseId === course.courseId && (
                    <button 
                      className="small-button"
                      onClick={() => setShowCreateSession(true)}
                    >
                      ➕ New Session
                    </button>
                  )}
                </div>
                
                {course.sessions.length === 0 ? (
                  <p className="empty-sessions">No sessions yet.</p>
                ) : (
                  <div className="sessions-list">
                    {course.sessions.map(session => (
                      <div key={session.sessionId} className="session-item">
                        <div className="session-info">
                          <span className="session-topic">
                            {session.topic || 'Untitled Session'}
                          </span>
                          <span className="session-date">
                            {new Date(session.metadata.date).toLocaleDateString()}
                          </span>
                        </div>
                        <div className="session-actions">
                          <button 
                            className="action-button"
                            onClick={() => onSelectSession(session)}
                            title="Select session"
                          >
                            {selectedSession?.sessionId === session.sessionId ? '✓ Active' : 'Select'}
                          </button>
                          <button 
                            className="action-button export-button"
                            onClick={() => handleExportSession(session)}
                            title="Export session data"
                          >
                            📤 Export
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Course Statistics */}
              {course.sessions.length > 0 && (
                <div className="course-statistics">
                  <h4>Course Statistics</h4>
                  <div className="stats-grid">
                    <div className="stat-item">
                      <span className="stat-label">Avg Time Speaking:</span>
                      <span className="stat-value">{course.averages.timeSpeaking}s</span>
                    </div>
                    <div className="stat-item">
                      <span className="stat-label">Avg Reasoning:</span>
                      <span className="stat-value">{course.averages.reasoningQuality}/4</span>
                    </div>
                    <div className="stat-item">
                      <span className="stat-label">Avg Engagement:</span>
                      <span className="stat-value">{course.averages.engagementLevel}/4</span>
                    </div>
                    <div className="stat-item">
                      <span className="stat-label">Equity Score:</span>
                      <span className="stat-value">{course.averages.participationEquityScore}</span>
                    </div>
                  </div>
                  <button 
                    className="action-button export-button"
                    onClick={handleExportStatistics}
                    title="Export course statistics"
                  >
                    📊 Export Statistics
                  </button>
                </div>
              )}
            </div>
          ))
        )}
      </div>

      {/* Add Student Modal */}
      {showAddStudent && (
        <div className="modal-overlay">
          <div className="modal">
            <h3>Add Student to {selectedCourse?.courseName}</h3>
            <form onSubmit={handleAddStudent}>
              <div className="form-group">
                <label htmlFor="studentName">Student Name:</label>
                <input
                  type="text"
                  id="studentName"
                  value={newStudentName}
                  onChange={(e) => setNewStudentName(e.target.value)}
                  placeholder="Enter student name"
                  required
                />
              </div>
              <div className="form-actions">
                <button type="submit" className="primary-button">Add Student</button>
                <button 
                  type="button" 
                  className="secondary-button"
                  onClick={() => setShowAddStudent(false)}
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Create Session Modal */}
      {showCreateSession && (
        <div className="modal-overlay">
          <div className="modal">
            <h3>Create New Session for {selectedCourse?.courseName}</h3>
            <form onSubmit={handleCreateSession}>
              <div className="form-group">
                <label htmlFor="sessionTopic">Session Topic:</label>
                <input
                  type="text"
                  id="sessionTopic"
                  value={sessionTopic}
                  onChange={(e) => setSessionTopic(e.target.value)}
                  placeholder="e.g., Linear Equations, Problem Solving"
                  required
                />
              </div>
              
              <div className="form-group">
                <label htmlFor="groupStructure">Group Structure:</label>
                <select
                  id="groupStructure"
                  value={sessionMetadata.groupStructure}
                  onChange={(e) => setSessionMetadata({...sessionMetadata, groupStructure: e.target.value})}
                >
                  <option value="heterogeneous">Heterogeneous</option>
                  <option value="homogeneous">Homogeneous</option>
                  <option value="mixed">Mixed</option>
                </select>
              </div>

              <div className="form-group">
                <label htmlFor="groupSize">Group Size:</label>
                <select
                  id="groupSize"
                  value={sessionMetadata.groupSize}
                  onChange={(e) => setSessionMetadata({...sessionMetadata, groupSize: parseInt(e.target.value)})}
                >
                  <option value={2}>2 students</option>
                  <option value={3}>3 students</option>
                  <option value={4}>4 students</option>
                </select>
              </div>

              <div className="form-group">
                <label>
                  <input
                    type="checkbox"
                    checked={sessionMetadata.rolesUsed}
                    onChange={(e) => setSessionMetadata({...sessionMetadata, rolesUsed: e.target.checked})}
                  />
                  Roles were used in this session
                </label>
              </div>

              <div className="form-group">
                <label htmlFor="teacherNotes">Teacher Notes:</label>
                <textarea
                  id="teacherNotes"
                  value={sessionMetadata.teacherNotes}
                  onChange={(e) => setSessionMetadata({...sessionMetadata, teacherNotes: e.target.value})}
                  placeholder="Any additional notes about this session..."
                  rows={3}
                />
              </div>

              <div className="form-actions">
                <button type="submit" className="primary-button">Create Session</button>
                <button 
                  type="button" 
                  className="secondary-button"
                  onClick={() => setShowCreateSession(false)}
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default CourseManagement;
