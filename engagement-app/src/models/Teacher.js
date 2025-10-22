/**
 * Teacher model - represents a single user of the app
 */
export class Teacher {
  constructor(name) {
    this.name = name;
    this.courses = []; // Array of Course objects
  }

  /**
   * Add a new course
   * @param {Course} course - Course to add
   */
  addCourse(course) {
    if (!this.courses.find(c => c.courseId === course.courseId)) {
      this.courses.push(course);
    }
  }

  /**
   * Remove a course
   * @param {string} courseId - ID of course to remove
   */
  removeCourse(courseId) {
    this.courses = this.courses.filter(c => c.courseId !== courseId);
  }

  /**
   * Get course by ID
   * @param {string} courseId - Course ID
   */
  getCourse(courseId) {
    return this.courses.find(c => c.courseId === courseId);
  }

  /**
   * Get all courses
   */
  getAllCourses() {
    return this.courses;
  }

  /**
   * Get overall statistics across all courses
   */
  getOverallStatistics() {
    const totalStudents = this.courses.reduce((sum, course) => sum + course.students.length, 0);
    const totalSessions = this.courses.reduce((sum, course) => sum + course.sessions.length, 0);
    
    const allCourseAverages = this.courses.map(course => course.averages);
    
    if (allCourseAverages.length === 0) {
      return {
        totalCourses: this.courses.length,
        totalStudents,
        totalSessions,
        overallAverages: {
          timeSpeaking: 0,
          reasoningQuality: 0,
          engagementLevel: 0,
          equityOfParticipation: 0,
          cognitiveDepth: 0,
          participationEquityScore: 0
        }
      };
    }

    const overallTotals = allCourseAverages.reduce((acc, averages) => {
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

    const count = allCourseAverages.length;
    const overallAverages = {
      timeSpeaking: Math.round(overallTotals.timeSpeaking / count),
      reasoningQuality: Math.round((overallTotals.reasoningQuality / count) * 10) / 10,
      engagementLevel: Math.round((overallTotals.engagementLevel / count) * 10) / 10,
      equityOfParticipation: Math.round((overallTotals.equityOfParticipation / count) * 10) / 10,
      cognitiveDepth: Math.round((overallTotals.cognitiveDepth / count) * 10) / 10,
      participationEquityScore: Math.round((overallTotals.participationEquityScore / count) * 100) / 100
    };

    return {
      totalCourses: this.courses.length,
      totalStudents,
      totalSessions,
      overallAverages
    };
  }

  /**
   * Export all data to CSV format
   */
  exportAllToCSV() {
    const allData = [];
    
    this.courses.forEach(course => {
      const courseData = course.exportToCSV();
      courseData.rows.forEach(row => {
        allData.push([course.courseName, ...row]);
      });
    });

    // Define headers directly instead of trying to call method on empty object
    const headers = [
      'Course Name', 'Student ID', 'Student Name', 'Session ID', 'Date', 'Topic',
      'Time Speaking (s)', 'Reasoning Quality', 'Engagement Level',
      'Equity of Participation', 'Cognitive Depth', 'Notes'
    ];
    return { headers, rows: allData };
  }

  /**
   * Convert to plain object for storage
   */
  toJSON() {
    return {
      name: this.name,
      courses: this.courses.map(course => course.toJSON())
    };
  }

  /**
   * Create Teacher from JSON data
   */
  static fromJSON(data) {
    const teacher = new Teacher(data.name);
    // Import Course dynamically to avoid circular dependencies
    const { Course } = require('./Course');
    teacher.courses = (data.courses || []).map(courseData => 
      Course.fromJSON(courseData)
    );
    return teacher;
  }
}
