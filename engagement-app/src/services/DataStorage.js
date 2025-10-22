/**
 * DataStorage service - handles localStorage and IndexedDB operations
 */
import { Teacher } from '../models/Teacher';
import { Course } from '../models/Course';
import { ClassSession } from '../models/ClassSession';

export class DataStorage {
  constructor() {
    this.storageKey = 'classroom-discourse-tracker';
    this.dbName = 'ClassroomDiscourseDB';
    this.dbVersion = 1;
    this.db = null;
  }

  /**
   * Initialize IndexedDB
   */
  async initDB() {
    return new Promise((resolve, reject) => {
      const request = indexedDB.open(this.dbName, this.dbVersion);
      
      request.onerror = () => reject(request.error);
      request.onsuccess = () => {
        this.db = request.result;
        resolve(this.db);
      };
      
      request.onupgradeneeded = (event) => {
        const db = event.target.result;
        
        // Create object stores
        if (!db.objectStoreNames.contains('teachers')) {
          db.createObjectStore('teachers', { keyPath: 'name' });
        }
        
        if (!db.objectStoreNames.contains('courses')) {
          const courseStore = db.createObjectStore('courses', { keyPath: 'courseId' });
          courseStore.createIndex('teacherName', 'teacherName', { unique: false });
        }
        
        if (!db.objectStoreNames.contains('sessions')) {
          const sessionStore = db.createObjectStore('sessions', { keyPath: 'sessionId' });
          sessionStore.createIndex('courseId', 'courseId', { unique: false });
        }
      };
    });
  }

  /**
   * Save teacher data
   * @param {Teacher} teacher - Teacher object to save
   */
  async saveTeacher(teacher) {
    try {
      if (this.db) {
        const transaction = this.db.transaction(['teachers'], 'readwrite');
        const store = transaction.objectStore('teachers');
        await store.put(teacher.toJSON());
      } else {
        // Fallback to localStorage
        localStorage.setItem(this.storageKey, JSON.stringify(teacher.toJSON()));
      }
    } catch (error) {
      console.error('Error saving teacher:', error);
      // Fallback to localStorage
      localStorage.setItem(this.storageKey, JSON.stringify(teacher.toJSON()));
    }
  }

  /**
   * Load teacher data
   */
  async loadTeacher() {
    try {
      if (this.db) {
        const transaction = this.db.transaction(['teachers'], 'readonly');
        const store = transaction.objectStore('teachers');
        const request = store.get('default');
        
        return new Promise((resolve, reject) => {
          request.onsuccess = () => {
            const data = request.result;
            resolve(data ? Teacher.fromJSON(data) : new Teacher('Default Teacher'));
          };
          request.onerror = () => reject(request.error);
        });
      } else {
        // Fallback to localStorage
        const data = localStorage.getItem(this.storageKey);
        return data ? Teacher.fromJSON(JSON.parse(data)) : new Teacher('Default Teacher');
      }
    } catch (error) {
      console.error('Error loading teacher:', error);
      // Fallback to localStorage
      const data = localStorage.getItem(this.storageKey);
      return data ? Teacher.fromJSON(JSON.parse(data)) : new Teacher('Default Teacher');
    }
  }

  /**
   * Save course data
   * @param {Course} course - Course object to save
   * @param {string} teacherName - Name of the teacher
   */
  async saveCourse(course, teacherName) {
    try {
      if (this.db) {
        const transaction = this.db.transaction(['courses'], 'readwrite');
        const store = transaction.objectStore('courses');
        const courseData = course.toJSON();
        courseData.teacherName = teacherName;
        await store.put(courseData);
      }
    } catch (error) {
      console.error('Error saving course:', error);
    }
  }

  /**
   * Load all courses for a teacher
   * @param {string} teacherName - Name of the teacher
   */
  async loadCourses(teacherName) {
    try {
      if (this.db) {
        const transaction = this.db.transaction(['courses'], 'readonly');
        const store = transaction.objectStore('courses');
        const index = store.index('teacherName');
        const request = index.getAll(teacherName);
        
        return new Promise((resolve, reject) => {
          request.onsuccess = () => {
            const courses = request.result.map(courseData => Course.fromJSON(courseData));
            resolve(courses);
          };
          request.onerror = () => reject(request.error);
        });
      }
    } catch (error) {
      console.error('Error loading courses:', error);
      return [];
    }
  }

  /**
   * Save session data
   * @param {ClassSession} session - Session object to save
   * @param {string} courseId - ID of the course
   */
  async saveSession(session, courseId) {
    try {
      if (this.db) {
        const transaction = this.db.transaction(['sessions'], 'readwrite');
        const store = transaction.objectStore('sessions');
        const sessionData = session.toJSON();
        sessionData.courseId = courseId;
        await store.put(sessionData);
      }
    } catch (error) {
      console.error('Error saving session:', error);
    }
  }

  /**
   * Load all sessions for a course
   * @param {string} courseId - ID of the course
   */
  async loadSessions(courseId) {
    try {
      if (this.db) {
        const transaction = this.db.transaction(['sessions'], 'readonly');
        const store = transaction.objectStore('sessions');
        const index = store.index('courseId');
        const request = index.getAll(courseId);
        
        return new Promise((resolve, reject) => {
          request.onsuccess = () => {
            const sessions = request.result.map(sessionData => ClassSession.fromJSON(sessionData));
            resolve(sessions);
          };
          request.onerror = () => reject(request.error);
        });
      }
    } catch (error) {
      console.error('Error loading sessions:', error);
      return [];
    }
  }

  /**
   * Clear all data
   */
  async clearAllData() {
    try {
      if (this.db) {
        const transaction = this.db.transaction(['teachers', 'courses', 'sessions'], 'readwrite');
        await Promise.all([
          transaction.objectStore('teachers').clear(),
          transaction.objectStore('courses').clear(),
          transaction.objectStore('sessions').clear()
        ]);
      } else {
        localStorage.removeItem(this.storageKey);
      }
    } catch (error) {
      console.error('Error clearing data:', error);
      localStorage.removeItem(this.storageKey);
    }
  }

  /**
   * Export all data as JSON
   */
  async exportAllData() {
    const teacher = await this.loadTeacher();
    return teacher.toJSON();
  }

  /**
   * Import data from JSON
   * @param {Object} data - JSON data to import
   */
  async importData(data) {
    try {
      const teacher = Teacher.fromJSON(data);
      await this.saveTeacher(teacher);
      return teacher;
    } catch (error) {
      console.error('Error importing data:', error);
      throw error;
    }
  }
}

// Create singleton instance
export const dataStorage = new DataStorage();
