/**
 * Course model - houses all student data and sessions for one subject
 */
export class Course {
  constructor(courseId, courseName) {
    this.courseId = courseId;
    this.courseName = courseName;
    this.students = []; // Array of Student objects
    this.sessions = []; // Array of ClassSession objects
    this.averages = {
      timeSpeaking: 0,
      reasoningQuality: 0,
      engagementLevel: 0,
      equityOfParticipation: 0,
      cognitiveDepth: 0,
      participationEquityScore: 0
    };
  }

  /**
   * Add a student to the course
   * @param {Student} student - Student object to add
   */
  addStudent(student) {
    if (!this.students.find(s => s.id === student.id)) {
      this.students.push(student);
    }
  }

  /**
   * Remove a student from the course
   * @param {string} studentId - ID of student to remove
   */
  removeStudent(studentId) {
    this.students = this.students.filter(s => s.id !== studentId);
    // Also remove from all sessions
    this.sessions.forEach(session => {
      session.students = session.students.filter(s => s.studentId !== studentId);
    });
  }

  /**
   * Get student by ID
   * @param {string} studentId - Student ID
   */
  getStudent(studentId) {
    return this.students.find(s => s.id === studentId);
  }

  /**
   * Add a new class session
   * @param {ClassSession} session - Session to add
   */
  addSession(session) {
    this.sessions.push(session);
    this.updateCourseAverages();
  }

  /**
   * Get session by ID
   * @param {string} sessionId - Session ID
   */
  getSession(sessionId) {
    return this.sessions.find(s => s.sessionId === sessionId);
  }

  /**
   * Update course-level averages across all sessions
   */
  updateCourseAverages() {
    if (this.sessions.length === 0) return;

    const allSessionAverages = this.sessions.map(session => session.classAverages);
    
    const totals = allSessionAverages.reduce((acc, averages) => {
      acc.timeSpeaking += averages.timeSpeaking || 0;
      acc.reasoningQuality += averages.reasoningQuality || 0;
      acc.engagementLevel += averages.engagementLevel || 0;
      acc.equityOfParticipation += averages.equityOfParticipation || 0;
      acc.cognitiveDepth += averages.cognitiveDepth || 0;
      acc.participationEquityScore += averages.participationEquityScore || 0;
      return acc;
    }, {
      timeSpeaking: 0,
      reasoningQuality: 0,
      engagementLevel: 0,
      equityOfParticipation: 0,
      cognitiveDepth: 0,
      participationEquityScore: 0
    });

    const count = allSessionAverages.length;
    this.averages.timeSpeaking = Math.round(totals.timeSpeaking / count);
    this.averages.reasoningQuality = Math.round((totals.reasoningQuality / count) * 10) / 10;
    this.averages.engagementLevel = Math.round((totals.engagementLevel / count) * 10) / 10;
    this.averages.equityOfParticipation = Math.round((totals.equityOfParticipation / count) * 10) / 10;
    this.averages.cognitiveDepth = Math.round((totals.cognitiveDepth / count) * 10) / 10;
    this.averages.participationEquityScore = Math.round((totals.participationEquityScore / count) * 100) / 100;
  }

  /**
   * Get student participation trends across sessions
   * @param {string} studentId - Student ID
   */
  getStudentTrends(studentId) {
    const student = this.getStudent(studentId);
    if (!student) return null;

    return {
      student: student,
      trends: student.sessionRecords.map(record => ({
        sessionId: record.sessionId,
        date: record.date,
        timeSpeaking: record.timeSpeaking,
        reasoningQuality: record.reasoningQuality,
        engagementLevel: record.engagementLevel,
        equityOfParticipation: record.equityOfParticipation,
        cognitiveDepth: record.cognitiveDepth,
        discourseScore: record.reasoningQuality * 0.3 + record.engagementLevel * 0.3 + 
                       record.equityOfParticipation * 0.2 + record.cognitiveDepth * 0.2
      }))
    };
  }

  /**
   * Get class participation statistics
   */
  getClassStatistics() {
    const presentStudents = this.students.filter(student => 
      student.sessionRecords.length > 0
    );

    if (presentStudents.length === 0) {
      return {
        totalStudents: this.students.length,
        activeStudents: 0,
        averageDiscourseScore: 0,
        mostEngaged: null,
        leastEngaged: null,
        participationDistribution: []
      };
    }

    const discourseScores = presentStudents.map(student => ({
      student: student,
      score: student.averages.discourseScore
    })).sort((a, b) => b.score - a.score);

    return {
      totalStudents: this.students.length,
      activeStudents: presentStudents.length,
      averageDiscourseScore: Math.round(
        discourseScores.reduce((sum, s) => sum + s.score, 0) / discourseScores.length * 10
      ) / 10,
      mostEngaged: discourseScores[0] || null,
      leastEngaged: discourseScores[discourseScores.length - 1] || null,
      participationDistribution: discourseScores
    };
  }

  /**
   * Export course data to CSV format
   */
  exportToCSV() {
    const headers = [
      'Student ID', 'Student Name', 'Session ID', 'Date', 'Topic',
      'Time Speaking (s)', 'Reasoning Quality', 'Engagement Level',
      'Equity of Participation', 'Cognitive Depth', 'Notes'
    ];

    const rows = [];
    
    this.sessions.forEach(session => {
      session.students.forEach(studentData => {
        const student = this.getStudent(studentData.studentId);
        rows.push([
          studentData.studentId,
          student ? student.name : 'Unknown',
          session.sessionId,
          session.metadata.date,
          session.topic,
          studentData.timeSpeaking || 0,
          studentData.reasoningQuality || 0,
          studentData.engagementLevel || 0,
          studentData.equityOfParticipation || 0,
          studentData.cognitiveDepth || 0,
          studentData.notes || ''
        ]);
      });
    });

    return { headers, rows };
  }

  /**
   * Convert to plain object for storage
   */
  toJSON() {
    return {
      courseId: this.courseId,
      courseName: this.courseName,
      students: this.students.map(student => student.toJSON()),
      sessions: this.sessions.map(session => session.toJSON()),
      averages: this.averages
    };
  }

  /**
   * Create Course from JSON data
   */
  static fromJSON(data) {
    const course = new Course(data.courseId, data.courseName);
    // Import classes dynamically to avoid circular dependencies
    const { Student } = require('./Student');
    const { ClassSession } = require('./ClassSession');
    
    course.students = (data.students || []).map(studentData => 
      Student.fromJSON(studentData)
    );
    course.sessions = (data.sessions || []).map(sessionData => 
      ClassSession.fromJSON(sessionData)
    );
    course.averages = data.averages || {};
    return course;
  }
}
