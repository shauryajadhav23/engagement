import React, { useState } from 'react';

const SessionTracking = ({
  course,
  session,
  onUpdateStudentData,
  onMarkAttendance,
  onExportSession
}) => {
  const [editingStudent, setEditingStudent] = useState(null);
  const [quickRatingStudent, setQuickRatingStudent] = useState(null);
  const [quickRatingValue, setQuickRatingValue] = useState(0);
  const [ratingInstance, setRatingInstance] = useState(null);
  const [ratingInstanceIndex, setRatingInstanceIndex] = useState(-1);
  const [assigningRole, setAssigningRole] = useState(null);
  const [endingSession, setEndingSession] = useState(false);
  
  // Group management state
  const [newGroupName, setNewGroupName] = useState('');
  const [showCreateGroup, setShowCreateGroup] = useState(false);
  const [showGroupManagement, setShowGroupManagement] = useState(false);
  const [assigningToGroup, setAssigningToGroup] = useState(null);
  
  const [studentData, setStudentData] = useState({
    timeSpeaking: 0,
    reasoningQuality: 0,
    engagementLevel: 0,
    equityOfParticipation: 0,
    cognitiveDepth: 0,
    notes: ''
  });

  const handleStudentDataChange = (field, value) => {
    setStudentData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleQuickSpeak = (student) => {
    const existingData = session.getStudentData(student.id);
    const currentTime = existingData?.timeSpeaking || 0;
    
    // Increment speaking time by 30 seconds (adjustable)
    const newTime = currentTime + 30;
    
    // Add a new speaking instance
    const newInstance = {
      timestamp: new Date().toISOString(),
      duration: 30,
      reasoningQuality: 0, // Will be set when they rate it
      engagementLevel: 0,  // Will be set when they rate it
      notes: ''
    };
    
    // Get existing instances or create new array
    const existingInstances = existingData?.speakingInstances || [];
    const updatedInstances = [...existingInstances, newInstance];
    
    // Update the student data immediately
    onUpdateStudentData(course.courseId, session.sessionId, {
      studentId: student.id,
      timeSpeaking: newTime,
      speakingInstances: updatedInstances,
      reasoningQuality: existingData?.reasoningQuality || 0,
      engagementLevel: existingData?.engagementLevel || 0,
      equityOfParticipation: existingData?.equityOfParticipation || 0,
      cognitiveDepth: existingData?.cognitiveDepth || 0,
      notes: existingData?.notes || ''
    });
    
    // Immediately prompt for quality rating of this specific instance
    handleRateSpeakingInstance(student, newInstance, updatedInstances.length - 1);
  };


  const handleQuickRatingCancel = () => {
    setQuickRatingStudent(null);
    setQuickRatingValue(0);
    setRatingInstance(null);
    setRatingInstanceIndex(-1);
  };

  const handleAssignRole = (student) => {
    setAssigningRole(student);
  };

  const handleRoleAssignment = (student, role) => {
    const existingData = session.getStudentData(student.id);
    
    onUpdateStudentData(course.courseId, session.sessionId, {
      studentId: student.id,
      timeSpeaking: existingData?.timeSpeaking || 0,
      speakingInstances: existingData?.speakingInstances || [],
      reasoningQuality: existingData?.reasoningQuality || 0,
      engagementLevel: existingData?.engagementLevel || 0,
      equityOfParticipation: existingData?.equityOfParticipation || 0,
      cognitiveDepth: existingData?.cognitiveDepth || 0,
      assignedRole: role,
      notes: existingData?.notes || ''
    });
    
    setAssigningRole(null);
  };

  const handleRemoveRole = (student) => {
    const existingData = session.getStudentData(student.id);
    
    onUpdateStudentData(course.courseId, session.sessionId, {
      studentId: student.id,
      timeSpeaking: existingData?.timeSpeaking || 0,
      speakingInstances: existingData?.speakingInstances || [],
      reasoningQuality: existingData?.reasoningQuality || 0,
      engagementLevel: existingData?.engagementLevel || 0,
      equityOfParticipation: existingData?.equityOfParticipation || 0,
      cognitiveDepth: existingData?.cognitiveDepth || 0,
      assignedRole: null,
      notes: existingData?.notes || ''
    });
  };

  const handleEndSession = () => {
    setEndingSession(true);
  };

  const handleConfirmEndSession = () => {
    // Mark session as ended
    const existingData = session.toJSON();
    existingData.metadata.sessionEnded = true;
    existingData.metadata.endTime = new Date().toISOString();
    
    // Update session with end data
    onUpdateStudentData(course.courseId, session.sessionId, {
      sessionEnded: true,
      endTime: new Date().toISOString()
    });
    
    setEndingSession(false);
    
    // Show success message
    alert('Session ended successfully! You can now view the session summary or start a new session.');
  };

  const handleCancelEndSession = () => {
    setEndingSession(false);
  };

  const getSessionSummary = () => {
    const presentStudents = session.getPresentStudents();
    const totalSpeakingTime = presentStudents.reduce((sum, student) => sum + (student.timeSpeaking || 0), 0);
    const avgReasoning = presentStudents.length > 0 ? 
      presentStudents.reduce((sum, student) => sum + (student.reasoningQuality || 0), 0) / presentStudents.length : 0;
    const avgEngagement = presentStudents.length > 0 ? 
      presentStudents.reduce((sum, student) => sum + (student.engagementLevel || 0), 0) / presentStudents.length : 0;
    
    return {
      totalStudents: presentStudents.length,
      totalSpeakingTime,
      avgReasoning: Math.round(avgReasoning * 10) / 10,
      avgEngagement: Math.round(avgEngagement * 10) / 10,
      participationEquity: session.classAverages.participationEquityScore,
      rolesAssigned: presentStudents.filter(student => student.assignedRole).length
    };
  };

  // Group management handlers
  const handleCreateGroup = (e) => {
    e.preventDefault();
    if (newGroupName.trim()) {
      const groupId = session.createGroup(newGroupName.trim());
      // Force a re-render by updating session data
      const sessionData = session.toJSON();
      onUpdateStudentData(course.courseId, session.sessionId, {
        ...sessionData,
        groupCreated: true,
        newGroupId: groupId
      });
      setNewGroupName('');
      setShowCreateGroup(false);
    }
  };

  const handleDeleteGroup = (groupId) => {
    if (window.confirm('Are you sure you want to delete this group? Students will be removed from the group.')) {
      session.deleteGroup(groupId);
      // Force a re-render by updating session data
      const sessionData = session.toJSON();
      onUpdateStudentData(course.courseId, session.sessionId, {
        ...sessionData,
        groupDeleted: true,
        deletedGroupId: groupId
      });
    }
  };

  const handleAssignToGroup = (studentId) => {
    setAssigningToGroup(studentId);
  };

  const handleGroupAssignment = (groupId) => {
    if (assigningToGroup) {
      session.addStudentToGroup(assigningToGroup, groupId);
      // Force a re-render by updating session data
      const sessionData = session.toJSON();
      onUpdateStudentData(course.courseId, session.sessionId, {
        ...sessionData,
        studentAssignedToGroup: true,
        assignedStudentId: assigningToGroup,
        assignedGroupId: groupId
      });
      setAssigningToGroup(null);
    }
  };

  const handleRemoveFromGroup = (studentId) => {
    if (window.confirm('Remove this student from their current group?')) {
      session.removeStudentFromGroup(studentId);
      // Force a re-render by updating session data
      const sessionData = session.toJSON();
      onUpdateStudentData(course.courseId, session.sessionId, {
        ...sessionData,
        studentRemovedFromGroup: true,
        removedStudentId: studentId
      });
    }
  };

  const handleRateSpeakingInstance = (student, instance, instanceIndex) => {
    setQuickRatingStudent(student);
    setQuickRatingValue(0);
    setRatingInstance(instance);
    setRatingInstanceIndex(instanceIndex);
  };

  const handleSpeakingInstanceRatingSave = () => {
    if (quickRatingStudent && ratingInstance && ratingInstanceIndex >= 0) {
      const existingData = session.getStudentData(quickRatingStudent.id);
      const updatedInstances = [...(existingData?.speakingInstances || [])];
      
      // Update the specific instance
      updatedInstances[ratingInstanceIndex] = {
        ...updatedInstances[ratingInstanceIndex],
        reasoningQuality: quickRatingValue,
        engagementLevel: quickRatingValue,
        notes: `Rated: ${quickRatingValue}/4`
      };
      
      // Calculate new averages based on all instances
      const avgReasoning = updatedInstances.reduce((sum, inst) => sum + inst.reasoningQuality, 0) / updatedInstances.length;
      const avgEngagement = updatedInstances.reduce((sum, inst) => sum + inst.engagementLevel, 0) / updatedInstances.length;
      
      // For quick rating, we'll use the same rating for all metrics to encourage teachers to use the detailed form
      // But we'll preserve existing values if they were manually set
      const currentEquity = existingData?.equityOfParticipation || 0;
      const currentCognitive = existingData?.cognitiveDepth || 0;
      
      onUpdateStudentData(course.courseId, session.sessionId, {
        studentId: quickRatingStudent.id,
        timeSpeaking: existingData?.timeSpeaking || 0,
        speakingInstances: updatedInstances,
        reasoningQuality: Math.round(avgReasoning * 10) / 10,
        engagementLevel: Math.round(avgEngagement * 10) / 10,
        equityOfParticipation: currentEquity, // Preserve existing or keep 0
        cognitiveDepth: currentCognitive, // Preserve existing or keep 0
        notes: existingData?.notes || ''
      });
      
      // Reset state
      setQuickRatingStudent(null);
      setQuickRatingValue(0);
      setRatingInstance(null);
      setRatingInstanceIndex(-1);
    }
  };

  const handleSaveStudentData = () => {
    if (editingStudent) {
      onUpdateStudentData(course.courseId, session.sessionId, {
        studentId: editingStudent.id,
        ...studentData
      });
      setEditingStudent(null);
      setStudentData({
        timeSpeaking: 0,
        reasoningQuality: 0,
        engagementLevel: 0,
        equityOfParticipation: 0,
        cognitiveDepth: 0,
        notes: ''
      });
    }
  };

  const handleCancelEdit = () => {
    setEditingStudent(null);
    setStudentData({
      timeSpeaking: 0,
      reasoningQuality: 0,
      engagementLevel: 0,
      equityOfParticipation: 0,
      cognitiveDepth: 0,
      notes: ''
    });
  };

  const handleStartEdit = (student) => {
    const existingData = session.getStudentData(student.id);
    setStudentData({
      timeSpeaking: existingData?.timeSpeaking || 0,
      reasoningQuality: existingData?.reasoningQuality || 0,
      engagementLevel: existingData?.engagementLevel || 0,
      equityOfParticipation: existingData?.equityOfParticipation || 0,
      cognitiveDepth: existingData?.cognitiveDepth || 0,
      notes: existingData?.notes || ''
    });
    setEditingStudent(student);
  };

  const handleAttendanceToggle = (studentId, present) => {
    onMarkAttendance(course.courseId, session.sessionId, studentId, present);
  };

  const handleExport = () => {
    const format = window.confirm('Export as Excel (.xlsx)? Click OK for Excel, Cancel for CSV.') ? 'xlsx' : 'csv';
    onExportSession(session, course, format);
  };

  const getRatingColor = (rating) => {
    if (rating >= 3.5) return '#4CAF50'; // Green
    if (rating >= 2.5) return '#FF9800'; // Orange
    if (rating >= 1.5) return '#FF5722'; // Red
    return '#9E9E9E'; // Gray
  };

  return (
    <div className="session-tracking">
      <div className="session-header">
        <div className="session-info">
          <h2>{session.topic || 'Untitled Session'}</h2>
          <p className="session-meta">
            📅 {new Date(session.metadata.date).toLocaleDateString()} • 
            👥 {session.metadata.groupStructure} groups • 
            🔢 Groups of {session.metadata.groupSize} • 
            {session.metadata.rolesUsed ? ' 🎭 Roles used' : ' 🎭 No roles'}
          </p>
          {session.metadata.teacherNotes && (
            <p className="teacher-notes">📝 {session.metadata.teacherNotes}</p>
          )}
        </div>
        <div className="session-actions">
          <button className="action-button export-button" onClick={handleExport}>
            📤 Export Session
          </button>
          <button 
            className="action-button group-button" 
            onClick={() => setShowGroupManagement(!showGroupManagement)}
          >
            {showGroupManagement ? '📋 Hide Groups' : '👥 Manage Groups'}
          </button>
          <button className="action-button end-session-button" onClick={handleEndSession}>
            🏁 End Session
          </button>
        </div>
      </div>

      {/* Group Management Interface */}
      {showGroupManagement && (
        <div className="group-management-section">
          <div className="group-management-header">
            <h3>Session Groups</h3>
            <button 
              className="small-button"
              onClick={() => setShowCreateGroup(true)}
            >
              ➕ Create Group
            </button>
          </div>
          
          {session.groups && session.groups.length === 0 ? (
            <p className="empty-groups">No groups created for this session yet.</p>
          ) : (
            <div className="groups-list">
              {session.groups && session.groups.map(group => (
                <div key={group.id} className="group-item">
                  <div className="group-info">
                    <span className="group-name">👥 {group.name}</span>
                    <span className="group-count">
                      ({group.studentIds.length} students)
                    </span>
                  </div>
                  <div className="group-actions">
                    <button 
                      className="remove-button"
                      onClick={() => handleDeleteGroup(group.id)}
                      title="Delete group"
                    >
                      ✕
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          <div className="group-assignment-section">
            <h4>Assign Students to Groups</h4>
            <div className="ungrouped-students">
              <h5>Ungrouped Students</h5>
              {session.getUngroupedStudents().length === 0 ? (
                <p className="no-ungrouped">All students are assigned to groups.</p>
              ) : (
                <div className="ungrouped-list">
                  {session.getUngroupedStudents().map(studentData => (
                    <div key={studentData.studentId} className="ungrouped-student">
                      <span>{course.getStudent(studentData.studentId)?.name || 'Unknown Student'}</span>
                      <button 
                        className="assign-button"
                        onClick={() => handleAssignToGroup(studentData.studentId)}
                      >
                        Assign to Group
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="grouped-students">
              <h5>Grouped Students</h5>
              {session.students.filter(s => s.groupId).length === 0 ? (
                <p className="no-grouped">No students assigned to groups yet.</p>
              ) : (
                <div className="grouped-list">
                  {session.students.filter(s => s.groupId).map(studentData => (
                    <div key={studentData.studentId} className="grouped-student">
                      <span>{course.getStudent(studentData.studentId)?.name || 'Unknown Student'}</span>
                      <span className="group-badge">👥 {studentData.groupName}</span>
                      <button 
                        className="remove-button"
                        onClick={() => handleRemoveFromGroup(studentData.studentId)}
                        title="Remove from group"
                      >
                        ✕
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Class Averages Summary */}
      <div className="class-summary">
        <h3>Class Averages</h3>
        <div className="averages-grid">
          <div className="average-item">
            <span className="average-label">Time Speaking:</span>
            <span className="average-value">{session.classAverages.timeSpeaking}s</span>
          </div>
          <div className="average-item">
            <span className="average-label">Reasoning Quality:</span>
            <span 
              className="average-value"
              style={{ color: getRatingColor(session.classAverages.reasoningQuality) }}
            >
              {session.classAverages.reasoningQuality}/4
            </span>
          </div>
          <div className="average-item">
            <span className="average-label">Engagement Level:</span>
            <span 
              className="average-value"
              style={{ color: getRatingColor(session.classAverages.engagementLevel) }}
            >
              {session.classAverages.engagementLevel}/4
            </span>
          </div>
          <div className="average-item">
            <span className="average-label">Equity Score:</span>
            <span 
              className="average-value"
              style={{ color: getRatingColor(session.classAverages.participationEquityScore * 4) }}
            >
              {session.classAverages.participationEquityScore}
            </span>
          </div>
        </div>
      </div>

      {/* Students List */}
      <div className="students-tracking">
        <h3>Student Observations</h3>
        <div className="students-grid">
          {course.students.map(student => {
            const studentData = session.getStudentData(student.id);
            const isPresent = studentData?.present !== false;
            
            return (
              <div key={student.id} className={`student-card ${!isPresent ? 'absent' : ''}`}>
                <div className="student-header">
                  <h4>{student.name}</h4>
                  <div className="attendance-controls">
                    <button
                      className={`attendance-button ${isPresent ? 'present' : 'absent'}`}
                      onClick={() => handleAttendanceToggle(student.id, !isPresent)}
                    >
                      {isPresent ? '✓ Present' : '✗ Absent'}
                    </button>
                  </div>
                </div>

                {/* Role Display */}
                {studentData?.assignedRole && (
                  <div className="role-display">
                    <span className="role-badge">{studentData.assignedRole}</span>
                    <button
                      className="remove-role-button"
                      onClick={() => handleRemoveRole(student)}
                      title="Remove role"
                    >
                      ✕
                    </button>
                  </div>
                )}

                {/* Group Display */}
                {studentData?.groupId && (
                  <div className="group-display">
                    <span className="group-badge">👥 {studentData.groupName}</span>
                    <button
                      className="remove-group-button"
                      onClick={() => handleRemoveFromGroup(student.id)}
                      title="Remove from group"
                    >
                      ✕
                    </button>
                  </div>
                )}

                {isPresent ? (
                  <div className="student-data">
                    {studentData ? (
                      <div className="data-display">
                        <div className="data-item">
                          <span className="data-label">Time Speaking:</span>
                          <span className="data-value">{studentData.timeSpeaking || 0}s</span>
                        </div>
                        <div className="data-item">
                          <span className="data-label">Reasoning:</span>
                          <span 
                            className="data-value"
                            style={{ color: getRatingColor(studentData.reasoningQuality || 0) }}
                          >
                            {studentData.reasoningQuality || 0}/4
                          </span>
                        </div>
                        <div className="data-item">
                          <span className="data-label">Engagement:</span>
                          <span 
                            className="data-value"
                            style={{ color: getRatingColor(studentData.engagementLevel || 0) }}
                          >
                            {studentData.engagementLevel || 0}/4
                          </span>
                        </div>
                        <div className="data-item">
                          <span className="data-label">Equity:</span>
                          <span 
                            className="data-value"
                            style={{ color: getRatingColor(studentData.equityOfParticipation || 0) }}
                          >
                            {studentData.equityOfParticipation || 0}/4
                          </span>
                        </div>
                        <div className="data-item">
                          <span className="data-label">Cognitive Depth:</span>
                          <span 
                            className="data-value"
                            style={{ color: getRatingColor(studentData.cognitiveDepth || 0) }}
                          >
                            {studentData.cognitiveDepth || 0}/4
                          </span>
                        </div>
                        {studentData.notes && (
                          <div className="data-item notes">
                            <span className="data-label">Notes:</span>
                            <span className="data-value">{studentData.notes}</span>
                          </div>
                        )}
                        
                        {/* Speaking Instances */}
                        {studentData.speakingInstances && studentData.speakingInstances.length > 0 && (
                          <div className="speaking-instances">
                            <div className="data-label">Speaking Instances:</div>
                            <div className="instances-list">
                              {studentData.speakingInstances.map((instance, index) => (
                                <div key={index} className="instance-item">
                                  <span className="instance-time">
                                    {new Date(instance.timestamp).toLocaleTimeString()}
                                  </span>
                                  <span className="instance-duration">{instance.duration}s</span>
                                  <span className={`instance-quality ${instance.reasoningQuality > 0 ? 'rated' : 'unrated'}`}>
                                    {instance.reasoningQuality > 0 ? `${instance.reasoningQuality}/4` : 'Not rated'}
                                  </span>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    ) : (
                      <div className="no-data">
                        <p>No data recorded yet</p>
                      </div>
                    )}
                    
                    <div className="quick-actions">
                      <button
                        className="quick-button speak-button"
                        onClick={() => handleQuickSpeak(student)}
                        title="Student spoke - add 30 seconds and rate quality"
                      >
                        🗣️ +30s & Rate
                      </button>
                      <button
                        className="quick-button role-button"
                        onClick={() => handleAssignRole(student)}
                        title="Assign a role to this student"
                      >
                        🎭 Assign Role
                      </button>
                      {!studentData?.groupId && (
                        <button
                          className="quick-button group-button"
                          onClick={() => handleAssignToGroup(student.id)}
                          title="Assign this student to a group"
                        >
                          👥 Assign to Group
                        </button>
                      )}
                    </div>
                    
                    <button
                      className="edit-button"
                      onClick={() => handleStartEdit(student)}
                    >
                      {studentData ? '✏️ Edit Data' : '➕ Add Data'}
                    </button>
                  </div>
                ) : (
                  <div className="absent-message">
                    <p>Student marked as absent</p>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Edit Modal */}
      {editingStudent && (
        <div className="modal-overlay">
          <div className="modal edit-modal">
            <h3>Edit Data for {editingStudent.name}</h3>
            
            <div className="form-group">
              <label htmlFor="timeSpeaking">⏱️ Time Speaking (seconds):</label>
              <input
                type="number"
                id="timeSpeaking"
                value={studentData.timeSpeaking}
                onChange={(e) => handleStudentDataChange('timeSpeaking', parseInt(e.target.value) || 0)}
                min="0"
                step="1"
                placeholder="e.g., 120 for 2 minutes"
              />
              <small className="field-help">How long did this student actively participate in mathematical discourse?</small>
            </div>

            <div className="form-group">
              <label htmlFor="reasoningQuality">🧠 Quality of Mathematical Reasoning (1-4):</label>
              <select
                id="reasoningQuality"
                value={studentData.reasoningQuality}
                onChange={(e) => handleStudentDataChange('reasoningQuality', parseInt(e.target.value))}
              >
                <option value={0}>Not observed</option>
                <option value={1}>1 - Limited reasoning (basic answers, minimal explanation)</option>
                <option value={2}>2 - Some reasoning (shows some steps, partial explanations)</option>
                <option value={3}>3 - Good reasoning (clear explanations, logical steps)</option>
                <option value={4}>4 - Excellent reasoning (sophisticated thinking, multiple approaches)</option>
              </select>
              <small className="field-help">How well did the student explain their mathematical thinking?</small>
            </div>

            <div className="form-group">
              <label htmlFor="engagementLevel">🎯 Engagement Level (1-4):</label>
              <select
                id="engagementLevel"
                value={studentData.engagementLevel}
                onChange={(e) => handleStudentDataChange('engagementLevel', parseInt(e.target.value))}
              >
                <option value={0}>Not observed</option>
                <option value={1}>1 - Low engagement (mostly passive, minimal interaction)</option>
                <option value={2}>2 - Moderate engagement (some participation, occasional input)</option>
                <option value={3}>3 - High engagement (actively participates, asks questions)</option>
                <option value={4}>4 - Very high engagement (leads discussion, drives group thinking)</option>
              </select>
              <small className="field-help">How actively engaged was the student in the mathematical discussion?</small>
            </div>

            <div className="form-group">
              <label htmlFor="equityOfParticipation">⚖️ Participation Equity (1-4):</label>
              <select
                id="equityOfParticipation"
                value={studentData.equityOfParticipation}
                onChange={(e) => handleStudentDataChange('equityOfParticipation', parseInt(e.target.value))}
              >
                <option value={0}>Not observed</option>
                <option value={1}>1 - Dominates/withdrawn (takes over or stays silent)</option>
                <option value={2}>2 - Uneven participation (some imbalance in speaking time)</option>
                <option value={3}>3 - Mostly balanced (fair distribution of participation)</option>
                <option value={4}>4 - Very balanced (excellent shared participation)</option>
              </select>
              <small className="field-help">Did all students participate fairly, or did some dominate/withdraw?</small>
            </div>

            <div className="form-group">
              <label htmlFor="cognitiveDepth">🔍 Cognitive Depth (1-4):</label>
              <select
                id="cognitiveDepth"
                value={studentData.cognitiveDepth}
                onChange={(e) => handleStudentDataChange('cognitiveDepth', parseInt(e.target.value))}
              >
                <option value={0}>Not observed</option>
                <option value={1}>1 - Surface level (basic recall, simple answers)</option>
                <option value={2}>2 - Some depth (shows understanding, makes connections)</option>
                <option value={3}>3 - Good depth (analyzes patterns, explains relationships)</option>
                <option value={4}>4 - Deep understanding (synthesizes ideas, creates new insights)</option>
              </select>
              <small className="field-help">How deep was the student's mathematical thinking and understanding?</small>
            </div>

            <div className="form-group">
              <label htmlFor="notes">📝 Additional Observations:</label>
              <textarea
                id="notes"
                value={studentData.notes}
                onChange={(e) => handleStudentDataChange('notes', e.target.value)}
                placeholder="Note any specific behaviors: Did the student mostly listen? Copy from others? Ask clarifying questions? Show leadership? Struggle with concepts?"
                rows={3}
              />
              <small className="field-help">Record specific behaviors like listening patterns, copying, leadership, or struggles</small>
            </div>

            <div className="form-actions">
              <button type="button" className="primary-button" onClick={handleSaveStudentData}>
                Save Data
              </button>
              <button type="button" className="secondary-button" onClick={handleCancelEdit}>
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Quick Rating Modal */}
      {quickRatingStudent && (
        <div className="modal-overlay">
          <div className="modal quick-rating-modal">
            <h3>Rate Speaking Quality: {quickRatingStudent.name}</h3>
            <p className="rating-type">
              How was this speaking instance? ({new Date(ratingInstance.timestamp).toLocaleTimeString()})
            </p>
            
            <div className="rating-scale">
              <div className="rating-options">
                {[1, 2, 3, 4].map(rating => (
                  <button
                    key={rating}
                    className={`rating-option ${quickRatingValue === rating ? 'selected' : ''}`}
                    onClick={() => setQuickRatingValue(rating)}
                  >
                    <div className="rating-number">{rating}</div>
                    <div className="rating-label">
                      {rating === 1 && 'Poor Quality'}
                      {rating === 2 && 'Fair Quality'}
                      {rating === 3 && 'Good Quality'}
                      {rating === 4 && 'Excellent Quality'}
                    </div>
                  </button>
                ))}
              </div>
            </div>

            <div className="quick-rating-note">
              <p><strong>Note:</strong> This quick rating updates Reasoning and Engagement. Use "Edit Data" for detailed ratings of all metrics.</p>
            </div>

            <div className="form-actions">
              <button 
                type="button" 
                className="primary-button" 
                onClick={handleSpeakingInstanceRatingSave}
              >
                Save Rating
              </button>
              <button 
                type="button" 
                className="secondary-button" 
                onClick={handleQuickRatingCancel}
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Role Assignment Modal */}
      {assigningRole && (
        <div className="modal-overlay">
          <div className="modal role-assignment-modal">
            <h3>Assign Role: {assigningRole.name}</h3>
            <p className="role-description">Choose a role for this student during group work:</p>
            
            <div className="role-options">
              <button
                className="role-option"
                onClick={() => handleRoleAssignment(assigningRole, 'Facilitator')}
              >
                <div className="role-icon">👥</div>
                <div className="role-name">Facilitator</div>
                <div className="role-desc">Guides discussion, ensures all voices are heard, keeps group focused</div>
              </button>
              
              <button
                className="role-option"
                onClick={() => handleRoleAssignment(assigningRole, 'Recorder')}
              >
                <div className="role-icon">📝</div>
                <div className="role-name">Recorder</div>
                <div className="role-desc">Documents group's mathematical thinking and solutions</div>
              </button>
              
              <button
                className="role-option"
                onClick={() => handleRoleAssignment(assigningRole, 'Reporter')}
              >
                <div className="role-icon">📢</div>
                <div className="role-name">Reporter</div>
                <div className="role-desc">Presents group's findings and explains reasoning to class</div>
              </button>
              
              <button
                className="role-option"
                onClick={() => handleRoleAssignment(assigningRole, 'Questioner')}
              >
                <div className="role-icon">❓</div>
                <div className="role-name">Questioner</div>
                <div className="role-desc">Asks "Why?" and "How?" to deepen mathematical understanding</div>
              </button>
              
              <button
                className="role-option"
                onClick={() => handleRoleAssignment(assigningRole, 'Checker')}
              >
                <div className="role-icon">✅</div>
                <div className="role-name">Checker</div>
                <div className="role-desc">Verifies solutions, checks for errors, ensures accuracy</div>
              </button>
              
              <button
                className="role-option"
                onClick={() => handleRoleAssignment(assigningRole, 'Encourager')}
              >
                <div className="role-icon">🌟</div>
                <div className="role-name">Encourager</div>
                <div className="role-desc">Motivates peers, celebrates progress, builds confidence</div>
              </button>
              
              <button
                className="role-option"
                onClick={() => handleRoleAssignment(assigningRole, 'Connector')}
              >
                <div className="role-icon">🔗</div>
                <div className="role-name">Connector</div>
                <div className="role-desc">Links ideas to previous learning and real-world examples</div>
              </button>
              
              <button
                className="role-option"
                onClick={() => handleRoleAssignment(assigningRole, 'Timekeeper')}
              >
                <div className="role-icon">⏰</div>
                <div className="role-name">Timekeeper</div>
                <div className="role-desc">Monitors time, keeps group on schedule, manages pace</div>
              </button>
              
              <button
                className="role-option"
                onClick={() => handleRoleAssignment(assigningRole, 'Materials Manager')}
              >
                <div className="role-icon">🔧</div>
                <div className="role-name">Materials Manager</div>
                <div className="role-desc">Organizes tools, calculators, manipulatives, and resources</div>
              </button>
            </div>

            <div className="form-actions">
              <button 
                type="button" 
                className="secondary-button" 
                onClick={() => setAssigningRole(null)}
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Create Group Modal */}
      {showCreateGroup && (
        <div className="modal-overlay">
          <div className="modal">
            <h3>Create New Group for This Session</h3>
            <form onSubmit={handleCreateGroup}>
              <div className="form-group">
                <label htmlFor="groupName">Group Name:</label>
                <input
                  type="text"
                  id="groupName"
                  value={newGroupName}
                  onChange={(e) => setNewGroupName(e.target.value)}
                  placeholder="e.g., Group A, Team Alpha, etc."
                  required
                />
              </div>

              <div className="form-actions">
                <button type="submit" className="primary-button">
                  Create Group
                </button>
                <button 
                  type="button" 
                  className="secondary-button"
                  onClick={() => {
                    setShowCreateGroup(false);
                    setNewGroupName('');
                  }}
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Group Assignment Modal */}
      {assigningToGroup && (
        <div className="modal-overlay">
          <div className="modal">
            <h3>Assign Student to Group</h3>
            <p>Select a group for {course.getStudent(assigningToGroup)?.name || 'this student'}:</p>
            
            <div className="group-selection">
              {session.groups && session.groups.length > 0 ? (
                session.groups.map(group => (
                  <div key={group.id} className="group-option">
                    <button 
                      className="group-select-button"
                      onClick={() => handleGroupAssignment(group.id)}
                    >
                      👥 {group.name} ({group.studentIds.length} students)
                    </button>
                  </div>
                ))
              ) : (
                <p className="no-groups-message">No groups available. Create a group first.</p>
              )}
            </div>

            <div className="form-actions">
              <button 
                type="button" 
                className="secondary-button"
                onClick={() => setAssigningToGroup(null)}
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* End Session Confirmation Modal */}
      {endingSession && (
        <div className="modal-overlay">
          <div className="modal end-session-modal">
            <h3>End Session: {session.topic}</h3>
            <p className="session-end-warning">
              Are you sure you want to end this session? This will finalize all data and mark the session as complete.
            </p>
            
            <div className="session-summary">
              <h4>Session Summary</h4>
              {(() => {
                const summary = getSessionSummary();
                return (
                  <div className="summary-stats">
                    <div className="summary-item">
                      <span className="summary-label">Students Present:</span>
                      <span className="summary-value">{summary.totalStudents}</span>
                    </div>
                    <div className="summary-item">
                      <span className="summary-label">Total Speaking Time:</span>
                      <span className="summary-value">{Math.round(summary.totalSpeakingTime / 60)} minutes</span>
                    </div>
                    <div className="summary-item">
                      <span className="summary-label">Average Reasoning:</span>
                      <span className="summary-value">{summary.avgReasoning}/4</span>
                    </div>
                    <div className="summary-item">
                      <span className="summary-label">Average Engagement:</span>
                      <span className="summary-value">{summary.avgEngagement}/4</span>
                    </div>
                    <div className="summary-item">
                      <span className="summary-label">Participation Equity:</span>
                      <span className="summary-value">{summary.participationEquity}</span>
                    </div>
                    <div className="summary-item">
                      <span className="summary-label">Roles Assigned:</span>
                      <span className="summary-value">{summary.rolesAssigned}</span>
                    </div>
                  </div>
                );
              })()}
            </div>

            <div className="form-actions">
              <button 
                type="button" 
                className="primary-button end-confirm-button" 
                onClick={handleConfirmEndSession}
              >
                🏁 End Session
              </button>
              <button 
                type="button" 
                className="secondary-button" 
                onClick={handleCancelEndSession}
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default SessionTracking;
