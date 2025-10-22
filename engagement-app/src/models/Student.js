/**
 * Student model - represents a student enrolled in courses
 */
export class Student {
  constructor(id, name) {
    this.id = id;
    this.name = name;
    this.sessionRecords = []; // Array of session snapshots
    this.averages = {
      timeSpeaking: 0,
      reasoningQuality: 0,
      engagementLevel: 0,
      equityOfParticipation: 0,
      cognitiveDepth: 0,
      discourseScore: 0
    };
  }

  /**
   * Add a session record for this student
   * @param {Object} sessionData - Data from a class session
   */
  addSessionRecord(sessionData) {
    this.sessionRecords.push({
      sessionId: sessionData.sessionId,
      timeSpeaking: sessionData.timeSpeaking || 0,
      reasoningQuality: sessionData.reasoningQuality || 0,
      engagementLevel: sessionData.engagementLevel || 0,
      equityOfParticipation: sessionData.equityOfParticipation || 0,
      cognitiveDepth: sessionData.cognitiveDepth || 0,
      notes: sessionData.notes || '',
      date: sessionData.date || new Date().toISOString()
    });
    this.updateAverages();
  }

  /**
   * Update computed averages based on session records
   */
  updateAverages() {
    if (this.sessionRecords.length === 0) return;

    const totals = this.sessionRecords.reduce((acc, record) => {
      acc.timeSpeaking += record.timeSpeaking;
      acc.reasoningQuality += record.reasoningQuality;
      acc.engagementLevel += record.engagementLevel;
      acc.equityOfParticipation += record.equityOfParticipation;
      acc.cognitiveDepth += record.cognitiveDepth;
      return acc;
    }, {
      timeSpeaking: 0,
      reasoningQuality: 0,
      engagementLevel: 0,
      equityOfParticipation: 0,
      cognitiveDepth: 0
    });

    const count = this.sessionRecords.length;
    this.averages.timeSpeaking = Math.round(totals.timeSpeaking / count);
    this.averages.reasoningQuality = Math.round((totals.reasoningQuality / count) * 10) / 10;
    this.averages.engagementLevel = Math.round((totals.engagementLevel / count) * 10) / 10;
    this.averages.equityOfParticipation = Math.round((totals.equityOfParticipation / count) * 10) / 10;
    this.averages.cognitiveDepth = Math.round((totals.cognitiveDepth / count) * 10) / 10;

    // Calculate discourse score (weighted average)
    this.averages.discourseScore = Math.round((
      this.averages.reasoningQuality * 0.3 +
      this.averages.engagementLevel * 0.3 +
      this.averages.equityOfParticipation * 0.2 +
      this.averages.cognitiveDepth * 0.2
    ) * 10) / 10;
  }

  /**
   * Get growth over time (comparing first half vs second half of sessions)
   */
  getGrowthOverTime() {
    if (this.sessionRecords.length < 4) return 0;

    const midPoint = Math.floor(this.sessionRecords.length / 2);
    const firstHalf = this.sessionRecords.slice(0, midPoint);
    const secondHalf = this.sessionRecords.slice(midPoint);

    const firstHalfAvg = firstHalf.reduce((sum, record) => sum + record.discourseScore || 0, 0) / firstHalf.length;
    const secondHalfAvg = secondHalf.reduce((sum, record) => sum + record.discourseScore || 0, 0) / secondHalf.length;

    return Math.round((secondHalfAvg - firstHalfAvg) * 10) / 10;
  }

  /**
   * Convert to plain object for storage
   */
  toJSON() {
    return {
      id: this.id,
      name: this.name,
      sessionRecords: this.sessionRecords,
      averages: this.averages
    };
  }

  /**
   * Create Student from JSON data
   */
  static fromJSON(data) {
    const student = new Student(data.id, data.name);
    student.sessionRecords = data.sessionRecords || [];
    student.averages = data.averages || {};
    return student;
  }
}
