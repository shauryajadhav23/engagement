/**
 * Export utility for CSV and XLSX functionality
 */
import * as XLSX from 'xlsx';

export class ExportService {
  /**
   * Export data to CSV format
   * @param {Object} data - Data object with headers and rows
   * @param {string} filename - Name of the file to download
   */
  static exportToCSV(data, filename = 'classroom-data.csv') {
    const { headers, rows } = data;
    
    // Create CSV content
    const csvContent = [
      headers.join(','),
      ...rows.map(row => row.map(cell => `"${cell}"`).join(','))
    ].join('\n');

    // Create and download file
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    
    link.setAttribute('href', url);
    link.setAttribute('download', filename);
    link.style.visibility = 'hidden';
    
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    
    URL.revokeObjectURL(url);
  }

  /**
   * Export data to XLSX format
   * @param {Object} data - Data object with headers and rows
   * @param {string} filename - Name of the file to download
   */
  static exportToXLSX(data, filename = 'classroom-data.xlsx') {
    const { headers, rows } = data;
    
    // Create worksheet
    const worksheet = XLSX.utils.aoa_to_sheet([headers, ...rows]);
    
    // Create workbook
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Classroom Data');
    
    // Generate and download file
    XLSX.writeFile(workbook, filename);
  }

  /**
   * Export course data with statistics
   * @param {Course} course - Course object to export
   * @param {string} format - 'csv' or 'xlsx'
   */
  static exportCourseData(course, format = 'xlsx') {
    const courseData = course.exportToCSV();
    const filename = `${course.courseName.replace(/[^a-z0-9]/gi, '_')}_data.${format}`;
    
    if (format === 'csv') {
      this.exportToCSV(courseData, filename);
    } else {
      this.exportToXLSX(courseData, filename);
    }
  }

  /**
   * Export session data with class averages
   * @param {ClassSession} session - Session object to export
   * @param {Course} course - Course object for context
   * @param {string} format - 'csv' or 'xlsx'
   */
  static exportSessionData(session, course, format = 'xlsx') {
    const headers = [
      'Student ID', 'Student Name', 'Present', 'Time Speaking (s)', 
      'Reasoning Quality', 'Engagement Level', 'Equity of Participation', 
      'Cognitive Depth', 'Notes'
    ];

    const rows = session.students.map(studentData => {
      const student = course.getStudent(studentData.studentId);
      return [
        studentData.studentId,
        student ? student.name : 'Unknown',
        studentData.present ? 'Yes' : 'No',
        studentData.timeSpeaking || 0,
        studentData.reasoningQuality || 0,
        studentData.engagementLevel || 0,
        studentData.equityOfParticipation || 0,
        studentData.cognitiveDepth || 0,
        studentData.notes || ''
      ];
    });

    // Add class averages row
    rows.push([
      'CLASS AVERAGES', '', '', 
      session.classAverages.timeSpeaking,
      session.classAverages.reasoningQuality,
      session.classAverages.engagementLevel,
      session.classAverages.equityOfParticipation,
      session.classAverages.cognitiveDepth,
      `Equity Score: ${session.classAverages.participationEquityScore}`
    ]);

    const data = { headers, rows };
    const filename = `${course.courseName.replace(/[^a-z0-9]/gi, '_')}_${session.sessionId}.${format}`;
    
    if (format === 'csv') {
      this.exportToCSV(data, filename);
    } else {
      this.exportToXLSX(data, filename);
    }
  }

  /**
   * Export student trends across sessions
   * @param {Object} studentTrends - Student trends data
   * @param {string} format - 'csv' or 'xlsx'
   */
  static exportStudentTrends(studentTrends, format = 'xlsx') {
    const headers = [
      'Session ID', 'Date', 'Time Speaking (s)', 'Reasoning Quality', 
      'Engagement Level', 'Equity of Participation', 'Cognitive Depth', 
      'Discourse Score'
    ];

    const rows = studentTrends.trends.map(trend => [
      trend.sessionId,
      trend.date,
      trend.timeSpeaking,
      trend.reasoningQuality,
      trend.engagementLevel,
      trend.equityOfParticipation,
      trend.cognitiveDepth,
      trend.discourseScore
    ]);

    // Add student averages row
    rows.push([
      'STUDENT AVERAGES', '', 
      studentTrends.student.averages.timeSpeaking,
      studentTrends.student.averages.reasoningQuality,
      studentTrends.student.averages.engagementLevel,
      studentTrends.student.averages.equityOfParticipation,
      studentTrends.student.averages.cognitiveDepth,
      studentTrends.student.averages.discourseScore
    ]);

    const data = { headers, rows };
    const filename = `${studentTrends.student.name.replace(/[^a-z0-9]/gi, '_')}_trends.${format}`;
    
    if (format === 'csv') {
      this.exportToCSV(data, filename);
    } else {
      this.exportToXLSX(data, filename);
    }
  }

  /**
   * Export all teacher data
   * @param {Teacher} teacher - Teacher object to export
   * @param {string} format - 'csv' or 'xlsx'
   */
  static exportAllTeacherData(teacher, format = 'xlsx') {
    const allData = teacher.exportAllToCSV();
    const filename = `${teacher.name.replace(/[^a-z0-9]/gi, '_')}_all_data.${format}`;
    
    if (format === 'csv') {
      this.exportToCSV(allData, filename);
    } else {
      this.exportToXLSX(allData, filename);
    }
  }

  /**
   * Export course statistics summary
   * @param {Course} course - Course object to export
   * @param {string} format - 'csv' or 'xlsx'
   */
  static exportCourseStatistics(course, format = 'xlsx') {
    const stats = course.getClassStatistics();
    
    const headers = [
      'Student ID', 'Student Name', 'Sessions Participated', 
      'Avg Time Speaking (s)', 'Avg Reasoning Quality', 'Avg Engagement Level',
      'Avg Equity of Participation', 'Avg Cognitive Depth', 'Discourse Score', 'Growth Over Time'
    ];

    const rows = course.students.map(student => [
      student.id,
      student.name,
      student.sessionRecords.length,
      student.averages.timeSpeaking,
      student.averages.reasoningQuality,
      student.averages.engagementLevel,
      student.averages.equityOfParticipation,
      student.averages.cognitiveDepth,
      student.averages.discourseScore,
      student.getGrowthOverTime()
    ]);

    // Add course summary rows
    rows.push([]); // Empty row
    rows.push(['COURSE SUMMARY', '', '', '', '', '', '', '', '', '']);
    rows.push(['Total Students', stats.totalStudents, '', '', '', '', '', '', '', '']);
    rows.push(['Active Students', stats.activeStudents, '', '', '', '', '', '', '', '']);
    rows.push(['Average Discourse Score', stats.averageDiscourseScore, '', '', '', '', '', '', '', '']);
    rows.push(['Most Engaged Student', stats.mostEngaged ? stats.mostEngaged.student.name : 'N/A', '', '', '', '', '', '', '', '']);
    rows.push(['Least Engaged Student', stats.leastEngaged ? stats.leastEngaged.student.name : 'N/A', '', '', '', '', '', '', '', '']);

    const data = { headers, rows };
    const filename = `${course.courseName.replace(/[^a-z0-9]/gi, '_')}_statistics.${format}`;
    
    if (format === 'csv') {
      this.exportToCSV(data, filename);
    } else {
      this.exportToXLSX(data, filename);
    }
  }
}
