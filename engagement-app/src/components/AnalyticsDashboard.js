import React, { useState } from 'react';

const AnalyticsDashboard = ({
  teacher,
  selectedCourse,
  onSelectCourse,
  onExportTrends,
  onExportStatistics
}) => {
  const [selectedStudent, setSelectedStudent] = useState(null);

  const handleExportTrends = (studentTrends) => {
    const format = window.confirm('Export as Excel (.xlsx)? Click OK for Excel, Cancel for CSV.') ? 'xlsx' : 'csv';
    onExportTrends(studentTrends, format);
  };

  const handleExportStatistics = () => {
    const format = window.confirm('Export as Excel (.xlsx)? Click OK for Excel, Cancel for CSV.') ? 'xlsx' : 'csv';
    onExportStatistics(selectedCourse, format);
  };

  const getOverallStats = () => {
    return teacher.getOverallStatistics();
  };

  const getCourseStats = (course) => {
    return course.getClassStatistics();
  };

  const getStudentTrends = (course, studentId) => {
    return course.getStudentTrends(studentId);
  };

  const getRatingColor = (rating) => {
    if (rating >= 3.5) return '#4CAF50'; // Green
    if (rating >= 2.5) return '#FF9800'; // Orange
    if (rating >= 1.5) return '#FF5722'; // Red
    return '#9E9E9E'; // Gray
  };

  const overallStats = getOverallStats();

  return (
    <div className="analytics-dashboard">
      <div className="dashboard-header">
        <h2>Analytics Dashboard</h2>
        <div className="course-selector">
          <label htmlFor="courseSelect">Select Course:</label>
          <select
            id="courseSelect"
            value={selectedCourse?.courseId || ''}
            onChange={(e) => {
              const course = teacher.courses.find(c => c.courseId === e.target.value);
              onSelectCourse(course);
              setSelectedStudent(null);
            }}
          >
            <option value="">All Courses</option>
            {teacher.courses.map(course => (
              <option key={course.courseId} value={course.courseId}>
                {course.courseName}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Overall Statistics */}
      <div className="overall-stats">
        <h3>Overall Statistics</h3>
        <div className="stats-grid">
          <div className="stat-card">
            <div className="stat-icon">📚</div>
            <div className="stat-content">
              <div className="stat-value">{overallStats.totalCourses}</div>
              <div className="stat-label">Total Courses</div>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-icon">👥</div>
            <div className="stat-content">
              <div className="stat-value">{overallStats.totalStudents}</div>
              <div className="stat-label">Total Students</div>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-icon">📝</div>
            <div className="stat-content">
              <div className="stat-value">{overallStats.totalSessions}</div>
              <div className="stat-label">Total Sessions</div>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-icon">📊</div>
            <div className="stat-content">
              <div className="stat-value">{overallStats.overallAverages.discourseScore}</div>
              <div className="stat-label">Avg Discourse Score</div>
            </div>
          </div>
        </div>
      </div>

      {/* Course-Specific Analytics */}
      {selectedCourse ? (
        <div className="course-analytics">
          <div className="course-header">
            <h3>{selectedCourse.courseName} Analytics</h3>
            <button 
              className="action-button export-button"
              onClick={handleExportStatistics}
            >
              📊 Export Statistics
            </button>
          </div>

          {/* Course Statistics */}
          <div className="course-stats">
            {(() => {
              const stats = getCourseStats(selectedCourse);
              return (
                <div className="stats-summary">
                  <div className="summary-item">
                    <span className="summary-label">Active Students:</span>
                    <span className="summary-value">{stats.activeStudents}/{stats.totalStudents}</span>
                  </div>
                  <div className="summary-item">
                    <span className="summary-label">Average Discourse Score:</span>
                    <span 
                      className="summary-value"
                      style={{ color: getRatingColor(stats.averageDiscourseScore) }}
                    >
                      {stats.averageDiscourseScore}
                    </span>
                  </div>
                  {stats.mostEngaged && (
                    <div className="summary-item">
                      <span className="summary-label">Most Engaged:</span>
                      <span className="summary-value">{stats.mostEngaged.student.name}</span>
                    </div>
                  )}
                  {stats.leastEngaged && (
                    <div className="summary-item">
                      <span className="summary-label">Needs Support:</span>
                      <span className="summary-value">{stats.leastEngaged.student.name}</span>
                    </div>
                  )}
                </div>
              );
            })()}
          </div>

          {/* Student Performance Table */}
          <div className="student-performance">
            <h4>Student Performance</h4>
            <div className="performance-table">
              <div className="table-header">
                <div className="table-cell">Student</div>
                <div className="table-cell">Sessions</div>
                <div className="table-cell">Avg Time</div>
                <div className="table-cell">Reasoning</div>
                <div className="table-cell">Engagement</div>
                <div className="table-cell">Equity</div>
                <div className="table-cell">Discourse Score</div>
                <div className="table-cell">Growth</div>
                <div className="table-cell">Actions</div>
              </div>
              {selectedCourse.students.map(student => (
                <div key={student.id} className="table-row">
                  <div className="table-cell student-name">{student.name}</div>
                  <div className="table-cell">{student.sessionRecords.length}</div>
                  <div className="table-cell">{student.averages.timeSpeaking}s</div>
                  <div 
                    className="table-cell"
                    style={{ color: getRatingColor(student.averages.reasoningQuality) }}
                  >
                    {student.averages.reasoningQuality}
                  </div>
                  <div 
                    className="table-cell"
                    style={{ color: getRatingColor(student.averages.engagementLevel) }}
                  >
                    {student.averages.engagementLevel}
                  </div>
                  <div 
                    className="table-cell"
                    style={{ color: getRatingColor(student.averages.equityOfParticipation) }}
                  >
                    {student.averages.equityOfParticipation}
                  </div>
                  <div 
                    className="table-cell discourse-score"
                    style={{ color: getRatingColor(student.averages.discourseScore) }}
                  >
                    {student.averages.discourseScore}
                  </div>
                  <div 
                    className="table-cell growth"
                    style={{ 
                      color: student.getGrowthOverTime() > 0 ? '#4CAF50' : 
                             student.getGrowthOverTime() < 0 ? '#FF5722' : '#9E9E9E'
                    }}
                  >
                    {student.getGrowthOverTime() > 0 ? '+' : ''}{student.getGrowthOverTime()}
                  </div>
                  <div className="table-cell">
                    <button 
                      className="small-button"
                      onClick={() => setSelectedStudent(student)}
                    >
                      📈 View Trends
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Student Trends Modal */}
          {selectedStudent && (
            <div className="modal-overlay">
              <div className="modal trends-modal">
                <div className="modal-header">
                  <h3>{selectedStudent.name} - Performance Trends</h3>
                  <button 
                    className="close-button"
                    onClick={() => setSelectedStudent(null)}
                  >
                    ✕
                  </button>
                </div>
                
                <div className="trends-content">
                  {(() => {
                    const trends = getStudentTrends(selectedCourse, selectedStudent.id);
                    if (!trends || trends.trends.length === 0) {
                      return <p>No session data available for this student.</p>;
                    }

                    return (
                      <div className="trends-data">
                        <div className="trends-summary">
                          <div className="trend-item">
                            <span className="trend-label">Sessions Participated:</span>
                            <span className="trend-value">{trends.trends.length}</span>
                          </div>
                          <div className="trend-item">
                            <span className="trend-label">Average Discourse Score:</span>
                            <span 
                              className="trend-value"
                              style={{ color: getRatingColor(selectedStudent.averages.discourseScore) }}
                            >
                              {selectedStudent.averages.discourseScore}
                            </span>
                          </div>
                          <div className="trend-item">
                            <span className="trend-label">Growth Over Time:</span>
                            <span 
                              className="trend-value"
                              style={{ 
                                color: selectedStudent.getGrowthOverTime() > 0 ? '#4CAF50' : 
                                       selectedStudent.getGrowthOverTime() < 0 ? '#FF5722' : '#9E9E9E'
                              }}
                            >
                              {selectedStudent.getGrowthOverTime() > 0 ? '+' : ''}{selectedStudent.getGrowthOverTime()}
                            </span>
                          </div>
                        </div>

                        <div className="trends-table">
                          <div className="table-header">
                            <div className="table-cell">Session</div>
                            <div className="table-cell">Date</div>
                            <div className="table-cell">Time Speaking</div>
                            <div className="table-cell">Reasoning</div>
                            <div className="table-cell">Engagement</div>
                            <div className="table-cell">Equity</div>
                            <div className="table-cell">Cognitive Depth</div>
                            <div className="table-cell">Discourse Score</div>
                          </div>
                          {trends.trends.map((trend, index) => (
                            <div key={index} className="table-row">
                              <div className="table-cell">{trend.sessionId}</div>
                              <div className="table-cell">
                                {new Date(trend.date).toLocaleDateString()}
                              </div>
                              <div className="table-cell">{trend.timeSpeaking}s</div>
                              <div 
                                className="table-cell"
                                style={{ color: getRatingColor(trend.reasoningQuality) }}
                              >
                                {trend.reasoningQuality}
                              </div>
                              <div 
                                className="table-cell"
                                style={{ color: getRatingColor(trend.engagementLevel) }}
                              >
                                {trend.engagementLevel}
                              </div>
                              <div 
                                className="table-cell"
                                style={{ color: getRatingColor(trend.equityOfParticipation) }}
                              >
                                {trend.equityOfParticipation}
                              </div>
                              <div 
                                className="table-cell"
                                style={{ color: getRatingColor(trend.cognitiveDepth) }}
                              >
                                {trend.cognitiveDepth}
                              </div>
                              <div 
                                className="table-cell discourse-score"
                                style={{ color: getRatingColor(trend.discourseScore) }}
                              >
                                {trend.discourseScore}
                              </div>
                            </div>
                          ))}
                        </div>

                        <div className="modal-actions">
                          <button 
                            className="action-button export-button"
                            onClick={() => handleExportTrends(trends)}
                          >
                            📈 Export Trends
                          </button>
                        </div>
                      </div>
                    );
                  })()}
                </div>
              </div>
            </div>
          )}
        </div>
      ) : (
        <div className="no-course-selected">
          <p>Select a course to view detailed analytics.</p>
        </div>
      )}
    </div>
  );
};

export default AnalyticsDashboard;
