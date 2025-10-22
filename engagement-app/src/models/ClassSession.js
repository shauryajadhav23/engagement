/**
 * ClassSession model - represents one day's observation
 */
export class ClassSession {
  constructor(sessionId, topic = '', metadata = {}) {
    this.sessionId = sessionId;
    this.topic = topic;
    this.metadata = {
      groupStructure: metadata.groupStructure || 'heterogeneous',
      groupSize: metadata.groupSize || 3,
      rolesUsed: metadata.rolesUsed || false,
      teacherNotes: metadata.teacherNotes || '',
      date: metadata.date || new Date().toISOString()
    };
    this.students = []; // Array of student data for this session
    this.groups = []; // Array of group objects { id, name, studentIds }
    this.classAverages = {
      timeSpeaking: 0,
      reasoningQuality: 0,
      engagementLevel: 0,
      equityOfParticipation: 0,
      cognitiveDepth: 0,
      participationEquityScore: 0
    };
  }

  /**
   * Add or update student data for this session
   * @param {Object} studentData - Student observation data
   */
  addStudentData(studentData) {
    const existingIndex = this.students.findIndex(s => s.studentId === studentData.studentId);
    
    if (existingIndex >= 0) {
      this.students[existingIndex] = { ...this.students[existingIndex], ...studentData };
    } else {
      this.students.push({
        studentId: studentData.studentId,
        timeSpeaking: studentData.timeSpeaking || 0,
        reasoningQuality: studentData.reasoningQuality || 0,
        engagementLevel: studentData.engagementLevel || 0,
        equityOfParticipation: studentData.equityOfParticipation || 0,
        cognitiveDepth: studentData.cognitiveDepth || 0,
        notes: studentData.notes || '',
        present: studentData.present !== false // Default to present
      });
    }
    
    this.updateClassAverages();
  }

  /**
   * Mark student as present or absent
   * @param {string} studentId - Student ID
   * @param {boolean} present - Whether student is present
   */
  markAttendance(studentId, present) {
    const studentData = this.students.find(s => s.studentId === studentId);
    if (studentData) {
      studentData.present = present;
    } else {
      this.students.push({
        studentId,
        present,
        timeSpeaking: 0,
        reasoningQuality: 0,
        engagementLevel: 0,
        equityOfParticipation: 0,
        cognitiveDepth: 0,
        notes: ''
      });
    }
  }

  /**
   * Update class averages based on present students
   */
  updateClassAverages() {
    const presentStudents = this.students.filter(s => s.present);
    
    if (presentStudents.length === 0) {
      this.classAverages = {
        timeSpeaking: 0,
        reasoningQuality: 0,
        engagementLevel: 0,
        equityOfParticipation: 0,
        cognitiveDepth: 0,
        participationEquityScore: 0
      };
      return;
    }

    const totals = presentStudents.reduce((acc, student) => {
      acc.timeSpeaking += student.timeSpeaking || 0;
      acc.reasoningQuality += student.reasoningQuality || 0;
      acc.engagementLevel += student.engagementLevel || 0;
      acc.equityOfParticipation += student.equityOfParticipation || 0;
      acc.cognitiveDepth += student.cognitiveDepth || 0;
      return acc;
    }, {
      timeSpeaking: 0,
      reasoningQuality: 0,
      engagementLevel: 0,
      equityOfParticipation: 0,
      cognitiveDepth: 0
    });

    const count = presentStudents.length;
    this.classAverages.timeSpeaking = Math.round(totals.timeSpeaking / count);
    this.classAverages.reasoningQuality = Math.round((totals.reasoningQuality / count) * 10) / 10;
    this.classAverages.engagementLevel = Math.round((totals.engagementLevel / count) * 10) / 10;
    this.classAverages.equityOfParticipation = Math.round((totals.equityOfParticipation / count) * 10) / 10;
    this.classAverages.cognitiveDepth = Math.round((totals.cognitiveDepth / count) * 10) / 10;

    // Calculate participation equity score (Gini-like coefficient)
    this.classAverages.participationEquityScore = this.calculateParticipationEquity(presentStudents);
  }

  /**
   * Calculate participation equity score (0-1, where 1 is perfectly equitable)
   */
  calculateParticipationEquity(students) {
    if (students.length <= 1) return 1;

    const speakingTimes = students.map(s => s.timeSpeaking || 0);
    const totalTime = speakingTimes.reduce((sum, time) => sum + time, 0);
    
    if (totalTime === 0) return 1;

    // Sort speaking times
    const sortedTimes = speakingTimes.sort((a, b) => a - b);
    const n = sortedTimes.length;
    
    // Calculate Gini coefficient
    let giniSum = 0;
    for (let i = 0; i < n; i++) {
      giniSum += (2 * (i + 1) - n - 1) * sortedTimes[i];
    }
    
    const giniCoefficient = giniSum / (n * totalTime);
    
    // Convert to equity score (1 - Gini coefficient)
    return Math.round((1 - giniCoefficient) * 100) / 100;
  }

  /**
   * Get student data by ID
   */
  getStudentData(studentId) {
    return this.students.find(s => s.studentId === studentId);
  }

  /**
   * Get all present students
   */
  getPresentStudents() {
    return this.students.filter(s => s.present);
  }

  /**
   * Create a new group for this session
   * @param {string} groupName - Name of the group
   * @returns {string} - Group ID
   */
  createGroup(groupName) {
    const groupId = `group_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    const group = {
      id: groupId,
      name: groupName,
      studentIds: []
    };
    this.groups.push(group);
    return groupId;
  }

  /**
   * Delete a group and remove all students from it
   * @param {string} groupId - Group ID to delete
   */
  deleteGroup(groupId) {
    const group = this.groups.find(g => g.id === groupId);
    if (group) {
      // Remove all students from this group
      group.studentIds.forEach(studentId => {
        const studentData = this.getStudentData(studentId);
        if (studentData) {
          studentData.groupId = null;
          studentData.groupName = null;
        }
      });
      // Remove the group
      this.groups = this.groups.filter(g => g.id !== groupId);
    }
  }

  /**
   * Add a student to a group
   * @param {string} studentId - Student ID
   * @param {string} groupId - Group ID
   */
  addStudentToGroup(studentId, groupId) {
    const studentData = this.getStudentData(studentId);
    const group = this.groups.find(g => g.id === groupId);
    
    if (studentData && group) {
      // Remove student from any existing group first
      this.removeStudentFromGroup(studentId);
      
      // Add to new group
      studentData.groupId = groupId;
      studentData.groupName = group.name;
      if (!group.studentIds.includes(studentId)) {
        group.studentIds.push(studentId);
      }
    }
  }

  /**
   * Remove a student from their current group
   * @param {string} studentId - Student ID
   */
  removeStudentFromGroup(studentId) {
    const studentData = this.getStudentData(studentId);
    if (studentData && studentData.groupId) {
      const group = this.groups.find(g => g.id === studentData.groupId);
      if (group) {
        group.studentIds = group.studentIds.filter(id => id !== studentId);
      }
      studentData.groupId = null;
      studentData.groupName = null;
    }
  }

  /**
   * Get all students in a group
   * @param {string} groupId - Group ID
   * @returns {Array} - Array of student data objects
   */
  getGroupStudents(groupId) {
    const group = this.groups.find(g => g.id === groupId);
    if (!group) return [];
    
    return group.studentIds
      .map(studentId => this.getStudentData(studentId))
      .filter(studentData => studentData !== undefined);
  }

  /**
   * Get students not in any group
   * @returns {Array} - Array of student data objects
   */
  getUngroupedStudents() {
    return this.students.filter(studentData => !studentData.groupId);
  }

  /**
   * Get group by ID
   * @param {string} groupId - Group ID
   * @returns {Object|null} - Group object or null
   */
  getGroup(groupId) {
    return this.groups.find(g => g.id === groupId);
  }

  /**
   * Check if a student is in a group
   * @param {string} studentId - Student ID
   * @returns {boolean} - True if student is in a group
   */
  isStudentInGroup(studentId) {
    const studentData = this.getStudentData(studentId);
    return studentData && studentData.groupId !== null;
  }

  /**
   * Convert to plain object for storage
   */
  toJSON() {
    return {
      sessionId: this.sessionId,
      topic: this.topic,
      metadata: this.metadata,
      students: this.students,
      groups: this.groups,
      classAverages: this.classAverages
    };
  }

  /**
   * Create ClassSession from JSON data
   */
  static fromJSON(data) {
    const session = new ClassSession(data.sessionId, data.topic, data.metadata);
    session.students = data.students || [];
    session.groups = data.groups || [];
    session.classAverages = data.classAverages || {};
    return session;
  }
}
