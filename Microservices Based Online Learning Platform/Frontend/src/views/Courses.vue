<template>
  <div class="course-container">
    <!-- Logout Button -->
    <button v-if="isLoggedIn" class="logout-btn" @click="logout">
      <i class="fas fa-sign-out-alt"></i> Logout
    </button>

    <!-- Main Content: Registered Courses, Content, and Quizzes -->
    <div class="content-wrapper">
      <h1>Your Learning</h1>
      <p>Manage your courses and track your progress</p>

      <!-- Registered Courses Section -->
      <div class="section">
        <h2>Your Registered Courses</h2>
        <div v-if="loading" class="loading">Loading...</div>
        <div v-else-if="registeredCourses.length === 0" class="empty-message">
          You haven’t registered for any courses yet.
        </div>
        <ul v-else class="course-list">
          <li v-for="course in registeredCourses" :key="course._id" class="course-item">
            <span>{{ course.title }} - Progress: {{ course.progress.percentage }}%</span>
            <div class="course-actions">
              <button @click="viewCourse(course)" class="action-btn">View Content</button>
              <i class="fas fa-times action-icon" @click="dropCourse(course._id)" title="Drop Course"></i>
            </div>
          </li>
        </ul>
      </div>

      <!-- Course Content and Quizzes Section -->
      <div v-if="selectedCourse" class="section">
        <h3>Course Content</h3>
        <ul class="content-list">
          <li v-for="content in selectedCourse.contents" :key="content._id" @click="openContent(content)" class="content-item">
            <span :class="['status-icon', { completed: progress.completedContents.includes(content._id) }]"></span>
            {{ content.title }} ({{ formatSize(content.size) }})
          </li>
        </ul>

        <h3>Quizzes</h3>
        <ul v-if="selectedCourse.quizzes && selectedCourse.quizzes.length > 0" class="quiz-list">
          <li v-for="quiz in selectedCourse.quizzes" :key="quiz._id" @click="openQuiz(quiz)" class="content-item">
            <span :class="['status-icon', { completed: getQuizScore(quiz._id) !== null }]"></span>
            {{ quiz.title }}
          </li>
        </ul>
        <div v-else class="empty-message">No quizzes available for this course.</div>

        <!-- Active Content Display -->
        <div v-if="activeContent" class="content-display">
          <h4>{{ activeContent.title }}</h4>
          <video v-if="activeContent.type === 'video'" controls @ended="markCompleted(activeContent._id)" ref="videoPlayer" class="media">
            <source :src="activeContentUrl" type="video/mp4">
            Your browser does not support the video tag.
          </video>
          <div v-else-if="activeContent.type === 'pdf'" class="pdf-container">
            <object :data="activeContentUrl" type="application/pdf" width="100%" height="500px"></object>
            <button v-if="!progress.completedContents.includes(activeContent._id)" @click="markCompleted(activeContent._id)" class="complete-btn">Mark as Complete</button>
          </div>
          <div v-else-if="activeContent.type === 'image'" class="image-container">
            <img :src="activeContentUrl" @error="handleImageError" class="media" alt="Course content image" />
            <button v-if="!progress.completedContents.includes(activeContent._id)" @click="markCompleted(activeContent._id)" class="complete-btn">Mark as Complete</button>
          </div>
          <div v-else-if="activeContent.type === 'text'" class="text-container">
            <pre v-text="activeTextContent"></pre>
            <button v-if="!progress.completedContents.includes(activeContent._id)" @click="markCompleted(activeContent._id)" class="complete-btn">Mark as Complete</button>
            <p v-if="!activeTextContent">Loading text content...</p>
          </div>
        </div>

        <!-- Active Quiz Display -->
        <div v-if="activeQuiz" class="content-display quiz-container">
          <h4>{{ activeQuiz.title }}</h4>
          <form @submit.prevent="submitQuiz" class="quiz-form">
            <div v-for="(question, index) in activeQuiz.questions" :key="index" class="question-block">
              <p>{{ question.text }}</p>
              <div v-for="(option, optIndex) in question.options" :key="optIndex" class="option">
                <input type="radio" :name="'question' + index" :value="optIndex" v-model="quizAnswers[index]" required />
                {{ option }}
              </div>
            </div>
            <button type="submit" class="action-btn">Submit Quiz</button>
          </form>
          <p v-if="quizScore !== null" class="score">Your Score: {{ quizScore }}% ({{ quizRawScore }}/{{ activeQuiz.questions.length }})</p>
        </div>
      </div>
    </div>

    <!-- Registration Container -->
    <div class="registration-wrapper">
      <h2>Register for a New Course</h2>
      <select v-model="selectedCourseId" @change="registerForCourse" class="course-select">
        <option value="">Select a course</option>
        <option v-for="course in availableCourses" :key="course._id" :value="course._id">
          {{ course.title }}
        </option>
      </select>
    </div>
  </div>
</template>

<script>
import jwt_decode from 'jwt-decode';

export default {
  data: () => ({
    registeredCourses: [],
    availableCourses: [],
    selectedCourseId: '',
    selectedCourse: null,
    progress: { completedContents: [], quizScores: [] },
    loading: true,
    activeContent: null,
    activeContentUrl: null,
    activeTextContent: '',
    activeQuiz: null,
    quizAnswers: [],
    quizScore: null,
    quizRawScore: null
  }),
  computed: {
    isLoggedIn() {
      return !!localStorage.getItem('token');
    }
  },
  async created() {
    await this.fetchCourses();
  },
  methods: {
    async fetchCourses() {
      this.loading = true;
      const token = localStorage.getItem('token');
      const userId = jwt_decode(token).id;
      const headers = { Authorization: `Bearer ${token}` };

      try {
        const coursesResponse = await this.$http.get('http://localhost:8081/api/v1/courses', { headers });
        const progressResponse = await this.$http.get(`http://localhost:8081/api/v1/progress/user/${userId}`, { headers });
        const userProgress = progressResponse.data;

        this.registeredCourses = coursesResponse.data.data
          .filter(course => userProgress.registeredCourses.includes(course._id.toString()))
          .map(course => {
            const courseProgress = userProgress.courses.find(c => c.courseId.toString() === course._id.toString()) || { completedContents: [], quizScores: [] };
            const totalContent = course.contents.length;
            const totalQuizzes = course.quizzes.length;
            const completedContent = courseProgress.completedContents.length;
            const completedQuizzes = courseProgress.quizScores.length;
            const totalItems = totalContent + totalQuizzes;
            const completedItems = completedContent + completedQuizzes;
            const percentage = totalItems > 0 ? Math.round((completedItems / totalItems) * 100) : 0;
            return {
              ...course,
              progress: {
                completedContents: courseProgress.completedContents,
                quizScores: courseProgress.quizScores,
                percentage
              }
            };
          });

        const registeredIds = this.registeredCourses.map(c => c._id.toString());
        this.availableCourses = coursesResponse.data.data.filter(course => !registeredIds.includes(course._id.toString()));
      } catch (error) {
        console.error('Error fetching courses:', error);
      } finally {
        this.loading = false;
      }
    },
    async registerForCourse() {
      if (!this.selectedCourseId) return;
      const token = localStorage.getItem('token');
      const userId = jwt_decode(token).id;
      const headers = { Authorization: `Bearer ${token}` };

      try {
        await this.$http.post(`http://localhost:8081/api/v1/progress/register`, {
          userId,
          courseId: this.selectedCourseId
        }, { headers });
        await this.fetchCourses();
        this.selectedCourseId = '';
      } catch (error) {
        console.error('Error registering for course:', error);
      }
    },
    async dropCourse(courseId) {
      if (!confirm('Are you sure you want to drop this course?')) return;
      const token = localStorage.getItem('token');
      const userId = jwt_decode(token).id;
      const headers = { Authorization: `Bearer ${token}` };

      try {
        await this.$http.delete(`http://localhost:8081/api/v1/progress`, {
          data: { userId, courseId },
          headers
        });
        await this.fetchCourses();
        if (this.selectedCourse && this.selectedCourse._id === courseId) {
          this.selectedCourse = null;
          this.activeContent = null;
          this.activeContentUrl = null;
          this.activeTextContent = '';
          this.activeQuiz = null;
          this.quizAnswers = [];
          this.quizScore = null;
        }
      } catch (error) {
        console.error('Error dropping course:', error.response?.data || error.message);
      }
    },
    viewCourse(course) {
      this.selectedCourse = course;
      this.progress = course.progress;
      this.activeContent = null;
      this.activeContentUrl = null;
      this.activeTextContent = '';
      this.activeQuiz = null;
      this.quizAnswers = [];
      this.quizScore = null;
    },
    async openContent(content) {
      this.activeContent = content;
      this.activeContentUrl = null;
      this.activeTextContent = '';
      this.activeQuiz = null;
      this.quizAnswers = [];
      this.quizScore = null;
      const token = localStorage.getItem('token');
      const headers = { Authorization: `Bearer ${token}` };

      try {
        if (content.type === 'video') {
          this.activeContentUrl = `http://localhost:8081/api/v1/content/stream/${content._id}`;
        } else if (content.type === 'image' || content.type === 'pdf') {
          this.activeContentUrl = `http://localhost:8081/api/v1/content/file/${content._id}`;
        } else if (content.type === 'text') {
          const response = await this.$http.get(`http://localhost:8081/api/v1/content/file/${content._id}`, { headers, responseType: 'text' });
          this.activeTextContent = response.data;
        }
      } catch (error) {
        console.error(`Error loading ${content.type} content:`, error.response?.data || error.message);
        this.activeContent = null;
        this.activeContentUrl = null;
        this.activeTextContent = '';
      }
    },
    async markCompleted(contentId) {
      const token = localStorage.getItem('token');
      const userId = jwt_decode(token).id;
      const headers = { Authorization: `Bearer ${token}` };

      try {
        const response = await this.$http.post('http://localhost:8081/api/v1/progress', {
          userId,
          courseId: this.selectedCourse._id,
          contentId
        }, { headers });
        console.log('Mark completed response:', response.data);
        if (!this.progress.completedContents.includes(contentId)) {
          this.progress.completedContents.push(contentId);
          await this.fetchCourses();
        }
      } catch (error) {
        console.error('Error marking content completed:', error.response?.data || error.message);
      }
    },
    openQuiz(quiz) {
      this.activeContent = null;
      this.activeContentUrl = null;
      this.activeTextContent = '';
      this.activeQuiz = quiz;
      this.quizAnswers = new Array(quiz.questions.length).fill(null);
      this.quizScore = this.getQuizScore(quiz._id);
      this.quizRawScore = null;
    },
    async submitQuiz() {
      const token = localStorage.getItem('token');
      const userId = jwt_decode(token).id;
      const headers = { Authorization: `Bearer ${token}` };

      try {
        const response = await this.$http.post('http://localhost:8081/api/v1/progress/quiz', {
          userId,
          courseId: this.selectedCourse._id,
          quizId: this.activeQuiz._id,
          answers: this.quizAnswers
        }, { headers });
        this.quizScore = response.data.score;
        this.quizRawScore = response.data.score / 100 * this.activeQuiz.questions.length;
        if (response.data.progress) {
          this.progress = response.data.progress;
          await this.fetchCourses();
        }
      } catch (error) {
        console.error('Error submitting quiz:', error.response?.data || error.message);
      }
    },
    getQuizScore(quizId) {
      const courseProgress = this.progress.quizScores || [];
      const quizScore = courseProgress.find(q => q.quizId.toString() === quizId.toString());
      return quizScore ? quizScore.score : null;
    },
    formatSize(bytes) {
      if (!bytes) return 'Unknown size';
      const units = ['B', 'KB', 'MB', 'GB'];
      let size = bytes;
      let unitIndex = 0;
      while (size >= 1024 && unitIndex < units.length - 1) {
        size /= 1024;
        unitIndex++;
      }
      return `${size.toFixed(1)} ${units[unitIndex]}`;
    },
    handleImageError() {
      console.error('Image failed to load:', this.activeContent?._id);
      this.activeContent = null;
      this.activeContentUrl = null;
      this.activeTextContent = '';
    },
    logout() {
      localStorage.removeItem('token');
      this.$router.push('/login');
    }
  }
};
</script>

<style scoped>
/* Import Poppins font */
@import url('https://fonts.googleapis.com/css2?family=Poppins:wght@300;400;600&display=swap');

/* Main Container */
.course-container {
  display: flex;
  flex-direction: column;
  position: fixed;
  top: 0;
  left: 0;
  height: 100vh;
  width: 100vw;
  background: linear-gradient(135deg, #1E3A8A 0%, #3B82F6 100%);
  overflow-y: auto;
  font-family: 'Poppins', sans-serif;
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

/* Background Overlay */
.course-container::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: url('https://www.transparenttextures.com/patterns/stardust.png');
  opacity: 0.1;
  z-index: 0;
}

/* Content Wrapper with Glassmorphism */
.content-wrapper {
  background: rgba(255, 255, 255, 0.15);
  backdrop-filter: blur(10px);
  border-radius: 20px;
  padding: 40px;
  margin: 20px auto;
  max-width: 900px;
  width: 90%;
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.2);
  border: 1px solid rgba(255, 255, 255, 0.3);
  animation: fadeIn 1s ease-in-out;
  z-index: 1;
  color: white;
  text-align: center;
}

/* Registration Wrapper with Glassmorphism */
.registration-wrapper {
  background: rgba(255, 255, 255, 0.15);
  backdrop-filter: blur(10px);
  border-radius: 20px;
  padding: 30px;
  margin: 0 auto 20px;
  max-width: 500px;
  width: 90%;
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.2);
  border: 1px solid rgba(255, 255, 255, 0.3);
  animation: fadeIn 1s ease-in-out;
  z-index: 1;
  color: white;
  text-align: center;
}

/* Fade-in Animation */
@keyframes fadeIn {
  0% { opacity: 0; transform: translateY(20px); }
  100% { opacity: 1; transform: translateY(0); }
}

/* Headings */
h1 {
  font-size: 2.5rem;
  font-weight: 600;
  margin-bottom: 15px;
  text-shadow: 2px 2px 4px rgba(0, 0, 0, 0.2);
}

h2 {
  font-size: 1.8rem;
  font-weight: 600;
  margin-bottom: 20px;
  text-shadow: 1px 1px 3px rgba(0, 0, 0, 0.2);
}

h3 {
  font-size: 1.5rem;
  font-weight: 600;
  margin: 30px 0 15px;
}

h4 {
  font-size: 1.2rem;
  font-weight: 600;
  margin: 20px 0 10px;
}

p {
  font-size: 1.1rem;
  font-weight: 300;
  opacity: 0.9;
  margin-bottom: 20px;
}

/* Sections */
.section {
  margin: 20px 0;
}

/* Lists */
.course-list, .content-list, .quiz-list {
  list-style-type: none;
  padding: 0;
}

.course-item, .content-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 15px;
  background: rgba(255, 255, 255, 0.2);
  border-radius: 10px;
  margin-bottom: 10px;
  transition: all 0.3s ease;
  cursor: pointer;
}

.course-item:hover, .content-item:hover {
  background: rgba(255, 255, 255, 0.3);
  transform: translateY(-2px);
}

.course-actions {
  display: flex;
  align-items: center;
  gap: 10px;
}

/* Buttons */
.action-btn, .complete-btn {
  padding: 8px 16px;
  background: linear-gradient(90deg, #1E3A8A, #3B82F6);
  color: white;
  border: none;
  border-radius: 8px;
  font-size: 0.9rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
}

.action-btn:hover, .complete-btn:hover {
  box-shadow: 0 5px 15px rgba(0, 0, 0, 0.3);
  transform: translateY(-2px);
}

.complete-btn {
  margin-top: 10px;
}

/* Logout Button */
.logout-btn {
  position: absolute;
  top: 20px;
  right: 20px;
  padding: 10px 20px;
  background: rgba(255, 255, 255, 0.2);
  color: white;
  border: none;
  border-radius: 8px;
  cursor: pointer;
  font-size: 1rem;
  font-weight: 600;
  transition: all 0.3s ease;
  display: flex;
  align-items: center;
  gap: 5px;
  z-index: 1;
}

.logout-btn:hover {
  background: rgba(255, 255, 255, 0.3);
  box-shadow: 0 5px 15px rgba(0, 0, 0, 0.3);
  transform: translateY(-2px);
}

/* Action Icon */
.action-icon {
  font-size: 18px;
  color: white;
  cursor: pointer;
  transition: color 0.3s ease;
}

.action-icon:hover {
  color: #dc3545;
}

/* Select Dropdown */
.course-select {
  padding: 12px;
  font-size: 1rem;
  border: none;
  border-radius: 8px;
  background: rgba(255, 255, 255, 0.2);
  color: white;
  outline: none;
  width: 100%;
  max-width: 300px;
  transition: all 0.3s ease;
}

.course-select:hover, .course-select:focus {
  background: rgba(255, 255, 255, 0.3);
  box-shadow: 0 0 10px rgba(255, 255, 255, 0.3);
}

.course-select option {
  color: black;
}

/* Status Icon */
.status-icon {
  width: 12px;
  height: 12px;
  border-radius: 50%;
  background-color: rgba(255, 255, 255, 0.5);
  margin-right: 10px;
}

.status-icon.completed {
  background-color:rgb(8, 134, 38);
}

/* Content Display */
.content-display {
  margin-top: 20px;
  padding: 20px;
  background: rgba(255, 255, 255, 0.1);
  border-radius: 10px;
}

.media {
  max-width: 100%;
  border-radius: 8px;
  margin-top: 10px;
}

.pdf-container, .image-container, .text-container {
  width: 100%;
  margin-top: 10px;
}

.text-container pre {
  white-space: pre-wrap;
  background: rgba(255, 255, 255, 0.2);
  padding: 10px;
  border-radius: 8px;
  color: white;
}

/* Quiz Styles */
.quiz-container {
  margin-top: 20px;
}

.quiz-form {
  display: flex;
  flex-direction: column;
  gap: 15px;
}

.question-block {
  background: rgba(255, 255, 255, 0.2);
  padding: 15px;
  border-radius: 8px;
}

.option {
  margin-left: 20px;
  display: flex;
  align-items: center;
  gap: 5px;
  color: white;
}

.option input[type="radio"] {
  cursor: pointer;
}

.score {
  margin-top: 10px;
  color:rgb(5, 116, 5);
  font-weight: 600;
}

/* Loading and Empty States */
.loading, .empty-message {
  font-size: 1.1rem;
  opacity: 0.8;
  padding: 20px;
}

/* Responsive Design */
@media (max-width: 768px) {
  .content-wrapper, .registration-wrapper {
    padding: 20px;
    margin: 10px;
  }

  h1 {
    font-size: 2rem;
  }

  h2 {
    font-size: 1.5rem;
  }

  h3 {
    font-size: 1.3rem;
  }

  .course-item, .content-item {
    flex-direction: column;
    text-align: left;
    padding: 10px;
  }

  .course-actions {
    margin-top: 10px;
    justify-content: flex-end;
    width: 100%;
  }

  .logout-btn {
    top: 10px;
    right: 15px;
    padding: 8px 16px;
  }
}

/* Fix for mobile browsers */
@supports (-webkit-touch-callout: none) {
  .course-container {
    height: -webkit-fill-available;
  }
}
</style>