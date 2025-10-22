import React from 'react';

const Navigation = ({ 
  currentView, 
  setCurrentView, 
  teacher, 
  selectedCourse, 
  selectedSession,
  onClearData,
  onExportAll 
}) => {
  const handleExportAll = () => {
    const format = window.confirm('Export as Excel (.xlsx)? Click OK for Excel, Cancel for CSV.') ? 'xlsx' : 'csv';
    onExportAll(format);
  };

  return (
    <nav className="navigation">
      <div className="nav-buttons">
        <button 
          className={`nav-button ${currentView === 'courses' ? 'active' : ''}`}
          onClick={() => setCurrentView('courses')}
        >
          📚 Courses
        </button>
        
        {selectedSession && (
          <button 
            className={`nav-button ${currentView === 'session' ? 'active' : ''}`}
            onClick={() => setCurrentView('session')}
          >
            📝 Current Session
          </button>
        )}
        
        <button 
          className={`nav-button ${currentView === 'analytics' ? 'active' : ''}`}
          onClick={() => setCurrentView('analytics')}
        >
          📊 Analytics
        </button>
      </div>

      <div className="nav-actions">
        {teacher && teacher.courses.length > 0 && (
          <button 
            className="action-button export-button"
            onClick={handleExportAll}
            title="Export all data"
          >
            📤 Export All
          </button>
        )}
        
        <button 
          className="action-button danger-button"
          onClick={onClearData}
          title="Clear all data"
        >
          🗑️ Clear Data
        </button>
      </div>

      {selectedCourse && (
        <div className="nav-context">
          <span className="context-info">
            📖 {selectedCourse.courseName}
            {selectedSession && ` • Session: ${selectedSession.topic || selectedSession.sessionId}`}
          </span>
        </div>
      )}
    </nav>
  );
};

export default Navigation;
