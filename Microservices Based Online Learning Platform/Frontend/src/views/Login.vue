<template>
    <div class="login-container">
        
        <div class="left-section">
            <h1>Online Learning</h1>
            <p>Join us to learn anywhere, at any time!</p>
           
        </div>

    
        <div class="right-section">
            <div class="form-wrapper">
                <h2>Welcome</h2>
                <form @submit.prevent="login">
                    <div class="input-group">
                        <input v-model="form.email" type="email" id="email" placeholder="Email" required />
                    </div>
                    <div class="input-group">
                        <input v-model="form.password" type="password" id="password" placeholder="Password" required />
                    </div>
                    <button type="submit">Login</button>
                </form>
                <p>Don't have an account? <router-link to="/register">Register Here</router-link></p>
            </div>
        </div>
    </div>
</template>

<script>
import jwt_decode from 'jwt-decode';

export default {
    data: () => ({
        form: { email: '', password: '' }
    }),
    methods: {
        async login() {
            try {
                const response = await this.$http.post('http://localhost:8081/api/v1/login', this.form);
                const token = response.data.token;
                localStorage.setItem('token', token);
                console.log('Token set:', localStorage.getItem('token'));
                const decoded = jwt_decode(token);
                if (decoded.role === 'admin') {
                    this.$router.push('/admin');
                } else {
                    this.$router.push('/courses');
                }
            } catch (error) {
                console.error('Login failed:', error);
                alert('Login failed! Please check your credentials.');
            }
        }
    }
};
</script>

<style scoped>
/* Import Poppins font */
@import url('https://fonts.googleapis.com/css2?family=Poppins:wght@300;400;600&display=swap');

/* Main container */
.login-container {
    display: flex;
    position: fixed; /* Use fixed to ensure it covers the entire viewport */
    top: 0;
    left: 0;
    height: 100vh; /* Full viewport height */
    width: 100vw; /* Full viewport width */
    background: linear-gradient(135deg, #1E3A8A 0%, #3B82F6 100%); /* Purple gradient */
    overflow: hidden; /* Prevent scrolling */
    font-family: 'Poppins', sans-serif;
    margin: 0;
    padding: 0;
    box-sizing: border-box;
}

/* Background overlay for subtle effect */
.login-container::before {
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

label {
    font-size: 0.9rem;
    color: white;
    font-weight: 400;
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

/* input:focus {
    background: rgba(255, 255, 255, 0.3);
    box-shadow: 0 0 10px rgba(255, 255, 255, 0.3);
} */

button {
    padding: 12px;
    background: linear-gradient(90deg, #1E3A8A, #3B82F6);
    color: white;
    border: none;
    border-radius: 8px;
    font-size: 1rem;
    font-weight: 600;
    cursor: pointer;
    transition: all 0.3s ease;
}

button:hover {
    background: linear-gradient(90deg,#1E3A8A, #3B82F6);
    box-shadow: 0 5px 15px rgba(0, 0, 0, 0.3);
    transform: translateY(-2px);
}

.form-wrapper p {
    margin-top: 20px;
    text-align: center;
    color: white;
    font-size: 0.9rem;
}

a {
    color: #1E3A8A;
    text-decoration: none;
    font-weight: 600;
}

a:hover {
    text-decoration: underline;
    color: black;
}

/* Responsive Design */
@media (max-width: 768px) {
    .login-container {
        flex-direction: column;
    }

    .left-section {
        padding: 20px;
    }

    .right-section {
        padding: 20px;
    }

    .illustration-placeholder {
        height: 250px;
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
    .login-container {
        height: -webkit-fill-available;
    }
}
</style>


  