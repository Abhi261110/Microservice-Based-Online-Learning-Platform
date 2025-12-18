
<template>
    <div class="register-container">
        
        <div class="left-section">
            <h1>Online Learning</h1>
            <p>Join us to learn anywhere, at any time!</p>
        </div>

        
        <div class="right-section">
            <div class="form-wrapper">
                <h2>Register Here</h2>
                <form @submit.prevent="register">
                    <div class="input-group">
                        <input v-model="form.name" placeholder="Name" required />
                    </div>
                    <div class="input-group">
                        <input v-model="form.email" type="email" placeholder="Email" required />
                    </div>
                    <div class="input-group">
                        <input v-model="form.password" type="password" placeholder="Password" required />
                    </div>
                    <button type="submit">Register</button>
                </form>
                <p>Already have an account? <router-link to="/login">Login Here</router-link></p>
                <button v-if="isLoggedIn" class="logout-btn" @click="logout">Logout</button>
            </div>
        </div>
    </div>
</template>

<script>
export default {
    data: () => ({
        form: { name: '', email: '', password: '' }
    }),
    computed: {
        isLoggedIn() {
            return !!localStorage.getItem('token');
        }
    },
    methods: {
        async register() {
            try {
                const response = await this.$http.post('http://localhost:8081/api/v1/users', this.form);
                localStorage.setItem('token', response.data.token);
                this.$router.push('/courses');
            } catch (error) {
                console.error('Registration failed:', error);
                alert('Registration failed! Please try again.');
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
.register-container {
    display: flex;
    position: fixed; /* Use fixed to ensure it covers the entire viewport */
    top: 0;
    left: 0;
    height: 100vh; /* Full viewport height */
    width: 100vw; /* Full viewport width */
    background: linear-gradient(135deg, #1E3A8A 0%, #3B82F6 100%); /* Blue gradient matching the login page */
    overflow: hidden; /* Prevent scrolling */
    font-family: 'Poppins', sans-serif;
    margin: 0;
    padding: 0;
    box-sizing: border-box;
}

/* Background overlay for subtle effect */
.register-container::before {
    content: '';
    position: absolute;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
    background: url('https://www.transparenttextures.com/patterns/stardust.png'); /* Subtle texture */
    opacity: 0.1;
    z-index: 0;
}

/* Left Section */
.left-section {
    flex: 1;
    display: flex;
    flex-direction: column;
    justify-content: center;
    align-items: center;
    padding: 40px;
    color: white;
    text-align: center;
    z-index: 1;
    overflow: hidden; /* Prevent scrolling */
}

.left-section h1 {
    font-size: 3rem;
    font-weight: 600;
    margin-bottom: 15px;
    text-shadow: 2px 2px 4px rgba(0, 0, 0, 0.2);
}

.left-section p {
    font-size: 1.3rem;
    font-weight: 300;
    margin-bottom: 30px;
    opacity: 0.9;
}

/* Right Section */
.right-section {
    flex: 1;
    display: flex;
    justify-content: center;
    align-items: center;
    background: transparent;
    padding: 40px;
    z-index: 1;
    overflow: hidden; /* Prevent scrolling */
}

/* Form Wrapper with Glassmorphism */
.form-wrapper {
    background: rgba(255, 255, 255, 0.15);
    backdrop-filter: blur(10px);
    border-radius: 20px;
    padding: 40px;
    width: 100%;
    max-width: 400px;
    box-shadow: 0 8px 32px rgba(0, 0, 0, 0.2);
    border: 1px solid rgba(255, 255, 255, 0.3);
    animation: fadeIn 1s ease-in-out;
    position: relative; /* For positioning the logout button */
}

/* Fade-in animation */
@keyframes fadeIn {
    0% { opacity: 0; transform: translateY(20px); }
    100% { opacity: 1; transform: translateY(0); }
}

.form-wrapper h2 {
    font-size: 2rem;
    font-weight: 600;
    color: white;
    margin-bottom: 30px;
    text-align: center;
    text-shadow: 1px 1px 3px rgba(0, 0, 0, 0.2);
}

form {
    display: flex;
    flex-direction: column;
    gap: 20px;
}

.input-group {
    display: flex;
    flex-direction: column;
    gap: 8px;
}

input {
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
    color: white;
}

button[type="submit"] {
    padding: 12px;
    background: linear-gradient(90deg, #1E3A8A, #3B82F6); /* Matching the login page button gradient */
    color: white;
    border: none;
    border-radius: 8px;
    font-size: 1rem;
    font-weight: 600;
    cursor: pointer;
    transition: all 0.3s ease;
}

button[type="submit"]:hover {
    background: linear-gradient(90deg, #1E3A8A, #3B82F6);
    box-shadow: 0 5px 15px rgba(0, 0, 0, 0.3);
    transform: translateY(-2px);
}

/* Logout Button */
.logout-btn {
    position: absolute;
    top: 10px;
    right: 10px;
    padding: 8px 16px;
    background-color: #dc3545; /* Red for logout */
    color: white;
    border: none;
    border-radius: 5px;
    cursor: pointer;
    font-size: 14px;
    font-family: 'Poppins', sans-serif;
    transition: background-color 0.3s ease, transform 0.3s ease;
}

.logout-btn:hover {
    background-color: #c82333; /* Darker red on hover */
    transform: translateY(-2px);
}

.form-wrapper p {
    margin-top: 20px;
    text-align: center;
    color: white;
    font-size: 0.9rem;
}

a {
    color: #1E3A8A; /* Matching the login page link color */
    text-decoration: none;
    font-weight: 600;
}

a:hover {
    text-decoration: underline;
    color: black; /* Matching the login page hover color */
}

/* Responsive Design */
@media (max-width: 768px) {
    .register-container {
        flex-direction: column;
    }

    .left-section {
        padding: 20px;
    }

    .right-section {
        padding: 20px;
    }

    .form-wrapper {
        padding: 30px;
    }

    .left-section h1 {
        font-size: 2rem;
    }

    .left-section p {
        font-size: 1rem;
    }
}

/* Fix for mobile browsers (ensure full height on mobile) */
@supports (-webkit-touch-callout: none) {
    .register-container {
        height: -webkit-fill-available;
    }
}
</style> 