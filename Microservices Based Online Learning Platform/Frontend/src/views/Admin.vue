<template>
  <div class="admin-container">
    <button v-if="isLoggedIn" class="logout-btn" @click="logout">
      <i class="fas fa-sign-out-alt"></i> Logout
    </button>

    <!-- Add New Course Section -->
    <section class="course-section">
      <div class="section-wrapper">
        <h3>Add New Course</h3>
        <form @submit.prevent="addCourse" class="course-form">
          <div class="input-group">
            <input v-model="courseForm.title" placeholder="Course Title" required />
          </div>
          <div class="input-group">
            <input v-model="courseForm.description" placeholder="Course Description" required />
          </div>
          <div class="input-group">
            <input v-model="courseForm.instructor" placeholder="Course Instructor" required />
          </div>
          <button type="submit" :disabled="loading" class="action-btn">
            <i class="fas fa-plus"></i> Add Course
          </button>
          <p v-if="courseError" class="error">{{ courseError }}</p>
          <p v-if="courseSuccess" class="success">{{ courseSuccess }}</p>
        </form>
      </div>
    </section>

    <!-- Course List Section -->
    <section class="course-list-section">
      <div class="section-wrapper">
        <h3>Your Courses</h3>
        <div v-if="loading">Loading courses...</div>
        <div v-else-if="courses.length === 0">No courses available.</div>
        <ul v-else class="course-list">
          <li v-for="course in courses" :key="course._id" class="course-item">
            <span>{{ course.title }} - {{ course.instructor }}</span>
            <div class="course-actions">
              <i class="fas fa-edit action-icon" @click="editCourseContent(course)" title="Edit Content"></i>
              <i class="fas fa-trash action-icon" @click="deleteCourse(course._id)" title="Delete Course"></i>
            </div>
          </li>
        </ul>
      </div>
    </section>

    <!-- Edit Course Content Modal -->
    <div v-if="selectedCourse" class="modal">
      <div class="modal-content">
        <h4>Manage Content for {{ selectedCourse.title }}</h4>
        <button class="close-btn" @click="closeModal">Close</button>

        <!-- Content Preview -->
        <div v-if="activeContent" class="content-preview">
          <h5>{{ activeContent.title }}</h5>
          <button class="close-content-btn" @click="activeContent = null">Close Content</button>
          <video v-if="activeContent.type === 'video'" controls ref="videoPlayer">
            <source :src="activeContentUrl" type="video/mp4">
            Your browser does not support the video tag.
          </video>
          <div v-else-if="activeContent.type === 'pdf'" class="pdf-container">
            <object :data="activeContentUrl" type="application/pdf" width="100%" height="500px"></object>
          </div>
          <div v-else-if="activeContent.type === 'image'" class="image-container">
            <img :src="activeContentUrl" @error="handleImageError" alt="Course content image" />
          </div>
          <div v-else-if="activeContent.type === 'text'" class="text-container">
            <pre v-text="activeTextContent"></pre>
            <p v-if="!activeTextContent">Loading text content...</p>
          </div>
        </div>

        <!-- Upload New Content and Content List -->
        <div v-else>
          <form @submit.prevent="uploadContent" class="content-form">
            <div class="input-group">
              <label for="title">Title:</label>
              <input v-model="form.title" id="title" type="text" placeholder="Content Title" required />
            </div>
            <div class="input-group">
              <label for="type">Type:</label>
              <select v-model="form.type" id="type" @change="updateFileAccept" required>
                <option value="" disabled selected>Select a file type</option>
                <option value="video">Video (.mp4)</option>
                <option value="pdf">PDF (.pdf)</option>
                <option value="image">Image (.jpg, .jpeg, .png)</option>
                <option value="text">Text (.txt, .doc, .docx)</option>
              </select>
            </div>
            <div class="input-group file-input-group">
              <label for="file">File:</label>
              <div class="file-input-wrapper">
                <input type="file" id="file" ref="fileInput" :accept="fileAccept" @change="onFileChange" required />
                <span class="file-name">{{ form.file ? form.file.name : 'No file chosen' }}</span>
              </div>
            </div>
            <button type="submit" :disabled="loading" class="action-btn">
              <i class="fas fa-upload"></i> Upload Content
            </button>
          </form>
          <p v-if="error" class="error">{{ error }}</p>

          <!-- Existing Content List -->
          <h5>Existing Content</h5>
          <div v-if="contentLoading">Loading content...</div>
          <ul v-else-if="courseContent.length > 0" class="content-list">
            <li v-for="content in courseContent" :key="content._id" class="content-item">
              <span class="content-title" @click="viewContent(content)">
                {{ content.title }} ({{ formatSize(content.size) }})
              </span>
              <i class="fas fa-trash action-icon" @click="deleteContent(content._id)" title="Delete Content"></i>
            </li>
          </ul>
          <div v-else>No content available for this course.</div>

          <!-- Add Quiz -->
          <h5>Add Quiz</h5>
          <form @submit.prevent="addQuiz" class="quiz-form">
            <div class="input-group">
              <label for="quizTitle">Quiz Title:</label>
              <input v-model="quizForm.title" id="quizTitle" type="text" placeholder="Quiz Title" required />
            </div>
            <div v-for="(question, index) in quizForm.questions" :key="index" class="question-block">
              <div class="input-group">
                <label :for="'question' + index">Question {{ index + 1 }}:</label>
                <input v-model="question.text" :id="'question' + index" type="text" placeholder="Question text" required />
              </div>
              <div v-for="(option, optIndex) in question.options" :key="optIndex" class="option-block">
                <div class="input-group">
                  <label :for="'option' + index + optIndex">Option {{ optIndex + 1 }}:</label>
                  <input v-model="question.options[optIndex]" :id="'option' + index + optIndex" type="text" placeholder="Option" required />
                </div>
              </div>
              <button type="button" @click="addOption(index)" class="add-option-btn">Add Option</button>
              <div class="input-group">
                <label :for="'correct' + index">Correct Answer (Option #):</label>
                <input v-model.number="question.correctAnswer" :id="'correct' + index" type="number" min="0" :max="question.options.length - 1" required />
              </div>
            </div>
            <button type="button" @click="addQuestion" class="add-question-btn">Add Question</button>
            <button type="submit" :disabled="loading || quizForm.questions.length === 0" class="action-btn">
              <i class="fas fa-plus"></i> Add Quiz
            </button>
          </form>
          <p v-if="quizError" class="error">{{ quizError }}</p>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import jwt_decode from 'jwt-decode';

export default {
  data: () => ({
    courses: [],
    courseForm: {
      title: '',
      description: '',
      instructor: ''
    },
    form: {
      courseId: '',
      title: '',
      type: '',
      file: null
    },
    selectedCourse: null,
    courseContent: [],
    error: null,
    courseError: null,
    courseSuccess: null,
    loading: false,
    contentLoading: false,
    fileAccept: '',
    quizForm: { title: '', questions: [{ text: '', options: ['', ''], correctAnswer: 0 }] },
    quizError: null,
    activeContent: null,
    activeContentUrl: null,
    activeTextContent: ''
  }),
  computed: {
    isLoggedIn() {
      return !!localStorage.getItem('token');
    }
  },
  async created() {
    await this.fetchCourses();
    const token = localStorage.getItem('token');
    if (!token) {
      this.$router.push('/login');
      return;
    }
    const decoded = jwt_decode(token);
    if (decoded.role !== 'admin') {
      this.$router.push('/login');
    }
  },
  methods: {
    async fetchCourses() {
      this.loading = true;
      try {
        const token = localStorage.getItem('token');
        const headers = { Authorization: `Bearer ${token}` };
        const response = await this.$http.get('http://localhost:8081/api/v1/courses', { headers });
        this.courses = response.data.data;
      } catch (error) {
        console.error('Error fetching courses:', error);
        this.error = 'Failed to load courses';
      } finally {
        this.loading = false;
      }
    },
    async addCourse() {
      this.loading = true;
      this.courseError = null;
      this.courseSuccess = null;

      const token = localStorage.getItem('token');
      const headers = { Authorization: `Bearer ${token}` };

      try {
        const response = await this.$http.post('http://localhost:8081/api/v1/courses', this.courseForm, { headers });
        this.courseSuccess = 'Course added successfully!';
        this.courseForm = { title: '', description: '', instructor: '' };
        await this.fetchCourses();
      } catch (error) {
        console.error('Error adding course:', error);
        this.courseError = error.response?.data?.error || 'Failed to add course';
      } finally {
        this.loading = false;
      }
    },
    async deleteCourse(courseId) {
      if (!confirm('Are you sure you want to delete this course?')) return;
      this.loading = true;
      const token = localStorage.getItem('token');
      const headers = { Authorization: `Bearer ${token}` };

      try {
        await this.$http.delete(`http://localhost:8081/api/v1/courses/${courseId}`, { headers });
        this.courseSuccess = 'Course deleted successfully!';
        await this.fetchCourses();
      } catch (error) {
        console.error('Error deleting course:', error);
        this.courseError = error.response?.data?.error || 'Failed to delete course';
      } finally {
        this.loading = false;
      }
    },
    async editCourseContent(course) {
      this.selectedCourse = course;
      this.form.courseId = course._id;
      this.error = null;
      await this.fetchCourseContent(course._id);
    },
    async fetchCourseContent(courseId) {
      this.contentLoading = true;
      const token = localStorage.getItem('token');
      const headers = { Authorization: `Bearer ${token}` };

      try {
        const response = await this.$http.get(`http://localhost:8081/api/v1/content/course/${courseId}`, { headers });
        this.courseContent = response.data;
      } catch (error) {
        console.error('Error fetching course content:', error);
        this.error = 'Failed to load course content';
      } finally {
        this.contentLoading = false;
      }
    },
    onFileChange(event) {
      this.form.file = event.target.files[0];
      this.error = null;
    },
    updateFileAccept() {
      switch (this.form.type) {
        case 'video':
          this.fileAccept = '.mp4';
          break;
        case 'pdf':
          this.fileAccept = '.pdf';
          break;
        case 'image':
          this.fileAccept = '.jpg,.jpeg,.png';
          break;
        case 'text':
          this.fileAccept = '.txt,.doc,.docx';
          break;
        default:
          this.fileAccept = '';
      }
    },
    async uploadContent() {
      if (!this.form.file) {
        this.error = 'Please select a file';
        return;
      }

      this.loading = true;
      this.error = null;

      const token = localStorage.getItem('token');
      const headers = { Authorization: `Bearer ${token}` };
      const formData = new FormData();
      formData.append('courseId', this.form.courseId);
      formData.append('title', this.form.title);
      formData.append('file', this.form.file);

      try {
        await this.$http.post('http://localhost:8081/api/v1/content', formData, { headers });
        this.form = { courseId: this.form.courseId, title: '', type: '', file: null };
        this.$refs.fileInput.value = '';
        alert('Content uploaded successfully!');
        await this.fetchCourseContent(this.selectedCourse._id);
      } catch (error) {
        this.error = error.response?.data?.error || 'Upload failed. Check file type and size (max 100MB).';
        console.error('Error uploading content:', error);
      } finally {
        this.loading = false;
      }
    },
    async deleteContent(contentId) {
      if (!confirm('Are you sure you want to delete this content?')) return;
      this.loading = true;
      const token = localStorage.getItem('token');
      const headers = { Authorization: `Bearer ${token}` };

      try {
        await this.$http.delete(`http://localhost:8081/api/v1/content/${contentId}`, { headers });
        alert('Content deleted successfully!');
        await this.fetchCourseContent(this.selectedCourse._id);
      } catch (error) {
        console.error('Error deleting content:', error);
        this.error = error.response?.data?.error || 'Failed to delete content';
      } finally {
        this.loading = false;
      }
    },
    async viewContent(content) {
      this.activeContent = content;
      this.activeContentUrl = null;
      this.activeTextContent = '';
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
        this.error = `Failed to load ${content.type} content`;
        this.activeContent = null;
        this.activeContentUrl = null;
        this.activeTextContent = '';
      }
    },
    handleImageError() {
      console.error('Image failed to load:', this.activeContent?._id);
      this.error = 'Failed to load image';
      this.activeContent = null;
      this.activeContentUrl = null;
      this.activeTextContent = '';
    },
    closeModal() {
      this.selectedCourse = null;
      this.activeContent = null;
      this.activeContentUrl = null;
      this.activeTextContent = '';
      this.courseContent = [];
      this.form = { courseId: '', title: '', type: '', file: null };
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
    addQuestion() {
      this.quizForm.questions.push({ text: '', options: ['', ''], correctAnswer: 0 });
    },
    addOption(questionIndex) {
      this.quizForm.questions[questionIndex].options.push('');
    },
    async addQuiz() {
      this.loading = true;
      this.quizError = null;
      const token = localStorage.getItem('token');
      const headers = { Authorization: `Bearer ${token}` };
      try {
        await this.$http.post('http://localhost:8081/api/v1/courses/quiz', {
          courseId: this.selectedCourse._id,
          title: this.quizForm.title,
          questions: this.quizForm.questions
        }, { headers });
        alert('Quiz added successfully!');
        this.quizForm = { title: '', questions: [{ text: '', options: ['', ''], correctAnswer: 0 }] };
        await this.fetchCourses();
      } catch (error) {
        this.quizError = error.response?.data?.error || 'Failed to add quiz';
      } finally {
        this.loading = false;
      }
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

/* Main container */
.admin-container {
  position: fixed;
  top: 0;
  left: 0;
  height: 100vh;
  width: 100vw;
  background: linear-gradient(135deg, #1E3A8A 0%, #3B82F6 100%);
  font-family: 'Poppins', sans-serif;
  overflow-y: auto;
  margin: 0;
  padding: 20px;
  box-sizing: border-box;
}

/* Background overlay */
.admin-container::before {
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

/* Section Styles */
.course-section, .course-list-section {
  padding: 10px;
  z-index: 1;
}

.section-wrapper {
  background: rgba(255, 255, 255, 0.15);
  backdrop-filter: blur(10px);
  border-radius: 20px;
  padding: 30px;
  max-width: 800px;
  margin: 0 auto 30px;
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.2);
  border: 1px solid rgba(255, 255, 255, 0.3);
  animation: fadeIn 1s ease-in-out;
}

h3 {
  font-size: 2rem;
  font-weight: 600;
  color: white;
  margin-bottom: 20px;
  text-align: center;
  text-shadow: 1px 1px 3px rgba(0, 0, 0, 0.2);
}

h4 {
  font-size: 1.8rem;
  font-weight: 600;
  margin-bottom: 20px;
  text-align: center;
}

h5 {
  font-size: 1.2rem;
  font-weight: 600;
  margin: 20px 0 10px;
  color: white;
}

/* Form Styles */
.course-form, .content-form, .quiz-form {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.input-group {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

label {
  font-size: 0.9rem;
  color: white;
  font-weight: 400;
}

input, select {
  padding: 12px;
  font-size: 1rem;
  border: none;
  border-radius: 8px;
  background: rgba(255, 255, 255, 0.2);
  color: white;
  outline: none;
  transition: all 0.3s ease;
}

input::placeholder {
  color: rgba(255, 255, 255, 0.7);
}

select {
  padding-right: 40px;
  background: rgba(255, 255, 255, 0.2) url('data:image/svg+xml;utf8,<svg fill="rgba(255,255,255,0.7)" height="24" viewBox="0 0 24 24" width="24" xmlns="http://www.w3.org/2000/svg"><path d="M7 10l5 5 5-5z"/></svg>') no-repeat right 12px center;
  background-size: 20px;
  color: rgba(255, 255, 255, 0.7);
  cursor: pointer;
  border: 1px solid rgba(255, 255, 255, 0.3);
  box-shadow: inset 0 2px 4px rgba(0, 0, 0, 0.1);
}

select option {
  color: #333;
  background: #fff;
}

select:hover, select:focus {
  background: rgba(255, 255, 255, 0.3) url('data:image/svg+xml;utf8,<svg fill="white" height="24" viewBox="0 0 24 24" width="24" xmlns="http://www.w3.org/2000/svg"><path d="M7 10l5 5 5-5z"/></svg>') no-repeat right 12px center;
  background-size: 20px;
  color: white;
  box-shadow: 0 0 10px rgba(255, 255, 255, 0.3);
}

input:hover, input:focus {
  background: rgba(255, 255, 255, 0.3);
  box-shadow: 0 0 10px rgba(255, 255, 255, 0.3);
}

/* File Input Styling */
.file-input-group {
  position: relative;
}

.file-input-wrapper {
  display: flex;
  align-items: center;
  gap: 10px;
}

.file-input-wrapper input[type="file"] {
  opacity: 0;
  position: absolute;
  width: 100%;
  height: 100%;
  cursor: pointer;
}

.file-input-wrapper::before {
  content: 'Choose File';
  padding: 5px 15px;
  background: #808080;
  border-radius: 10px;
  color: white;
  font-size: 1rem;
  font-weight: 400;
  cursor: pointer;
  transition: all 0.3s ease;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.2);
}

.file-input-wrapper:hover::before, .file-input-wrapper input[type="file"]:focus + ::before {
  background: #666666;
  box-shadow: 0 4px 8px rgba(0, 0, 0, 0.3);
}

.file-name {
  color: rgba(255, 255, 255, 0.7);
  font-size: 0.9rem;
  margin-left: 10px;
}

/* Button Styles */
.action-btn {
  padding: 12px;
  background: linear-gradient(90deg, #1E3A8A, #3B82F6);
  color: white;
  border: none;
  border-radius: 8px;
  font-size: 1rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
}

.action-btn:hover {
  box-shadow: 0 5px 15px rgba(0, 0, 0, 0.3);
  transform: translateY(-2px);
}

.action-btn:disabled {
  background: rgba(255, 255, 255, 0.3);
  cursor: not-allowed;
  transform: none;
}

.close-content-btn {
  padding: 8px 16px;
  background: rgba(255, 255, 255, 0.2);
  color: white;
  border: none;
  border-radius: 8px;
  cursor: pointer;
  font-size: 0.9rem;
  margin: 10px 0;
  transition: all 0.3s ease;
}

.close-content-btn:hover {
  background: rgba(255, 255, 255, 0.3);
}

.add-question-btn, .add-option-btn {
  padding: 8px 16px;
  background: linear-gradient(90deg, #28a745, #4bff4b);
  color: white;
  border: none;
  border-radius: 8px;
  cursor: pointer;
  font-size: 0.9rem;
  margin-top: 10px;
  transition: all 0.3s ease;
}

.add-question-btn:hover, .add-option-btn:hover {
  box-shadow: 0 5px 15px rgba(0, 0, 0, 0.3);
  transform: translateY(-2px);
}

/* Error and Success Messages */
.error {
  color: #ff6b6b;
  margin-top: 10px;
  text-align: center;
}

.success {
  color: #4bff4b;
  margin-top: 10px;
  text-align: center;
}

/* Course List Styles */
.course-list {
  list-style: none;
  padding: 0;
}

.course-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px;
  background: rgba(255, 255, 255, 0.1);
  border-radius: 8px;
  margin-bottom: 10px;
  color: white;
  transition: all 0.3s ease;
}

.course-item:hover {
  background: rgba(255, 255, 255, 0.2);
}

.course-actions {
  display: flex;
  gap: 15px;
}

.action-icon {
  font-size: 1.2rem;
  cursor: pointer;
  color: white;
  transition: color 0.3s ease;
}

.action-icon.fa-edit:hover {
  color: #3B82F6;
}

.action-icon.fa-trash:hover {
  color: #ff6b6b;
}

/* Modal Styles */
.modal {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  justify-content: center;
  align-items: center;
  z-index: 2;
}

.modal-content {
  background: rgba(255, 255, 255, 0.15);
  backdrop-filter: blur(10px);
  padding: 30px;
  border-radius: 20px;
  width: 90%;
  max-width: 600px;
  max-height: 80vh;
  overflow-y: auto;
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.2);
  border: 1px solid rgba(255, 255, 255, 0.3);
  color: white;
  position: relative;
}

.close-btn {
  position: absolute;
  top: 15px;
  right: 15px;
  padding: 8px 16px;
  background: rgba(255, 255, 255, 0.2);
  color: white;
  border: none;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.3s ease;
}

.close-btn:hover {
  background: rgba(255, 255, 255, 0.3);
}

/* Content List and Preview */
.content-list {
  list-style: none;
  padding: 0;
}

.content-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 10px;
  border-bottom: 1px solid rgba(255, 255, 255, 0.2);
}

.content-title {
  cursor: pointer;
  color: #3B82F6;
  transition: color 0.3s ease;
}

.content-title:hover {
  color: #ffffff;
}

.content-preview {
  margin-bottom: 20px;
}

.pdf-container, .image-container, .text-container {
  width: 100%;
  margin-top: 10px;
  border-radius: 8px;
  overflow: hidden;
}

.image-container img {
  max-width: 100%;
  border-radius: 8px;
}

.text-container pre {
  white-space: pre-wrap;
  background: rgba(255, 255, 255, 0.1);
  padding: 10px;
  border-radius: 8px;
  color: white;
}

/* Quiz Form Styles */
.quiz-form {
  margin-top: 20px;
}

.question-block {
  background: rgba(255, 255, 255, 0.1);
  padding: 15px;
  border-radius: 8px;
  margin-bottom: 15px;
}

.option-block {
  margin-left: 20px;
  margin-top: 10px;
}

/* Animation */
@keyframes fadeIn {
  from { opacity: 0; transform: translateY(20px); }
  to { opacity: 1; transform: translateY(0); }
}

/* Responsive Design */
@media (max-width: 768px) {
  .admin-container {
    padding: 10px;
  }

  .section-wrapper {
    padding: 20px;
  }

  h3 {
    font-size: 1.5rem;
  }

  h4 {
    font-size: 1.3rem;
  }

  .modal-content {
    width: 95%;
    padding: 20px;
  }
}
</style>