import { initializeApp } from "https://www.gstatic.com/firebasejs/12.4.0/firebase-app.js";
import { getAuth, createUserWithEmailAndPassword, signInWithEmailAndPassword, signOut, onAuthStateChanged } from "https://www.gstatic.com/firebasejs/12.4.0/firebase-auth.js";

// TODO: Replace with your app's Firebase project configuration
const firebaseConfig = {
  apiKey: "AIzaSyCi4rTZH9kcj6Q0aInR643s5GhMNszYqYw",
  authDomain: "get-it-done-f6741.firebaseapp.com",
  projectId: "get-it-done-f6741",
  storageBucket: "get-it-done-f6741.appspot.com",
  messagingSenderId: "301831431239",
  appId: "1:301831431239:web:8f91de8e70e740304f7d62"
};

// Initialize Firebase app and auth SDK, then wire auth UI handlers.
const app = initializeApp(firebaseConfig); // Firebase app instance
const auth = getAuth(app); // Auth instance to manage user auth

// Elements used by auth UI (register/login modals and navbar)
const registerLink = document.getElementById('register-link');
const loginLink = document.getElementById('login-link');
const logoutLink = document.getElementById('logout-link');
const welcomeMessage = document.getElementById('welcome-message');
const registerModal = document.getElementById('register-modal');
const loginModal = document.getElementById('login-modal');
const closeRegister = document.getElementById('close-register');
const closeLogin = document.getElementById('close-login');
const registerForm = document.getElementById('register-form');
const loginForm = document.getElementById('login-form');
const registerMessage = document.getElementById('register-message');
const loginMessage = document.getElementById('login-message');

// Simple show/hide helpers for modals (reused)
function showModal(modal) {
  modal.style.display = 'block';
}
function hideModal(modal) {
  modal.style.display = 'none';
}

// Wire modal open/close links for register/login
registerLink.addEventListener('click', (e) => {
  e.preventDefault();
  showModal(registerModal);
});
loginLink.addEventListener('click', (e) => {
  e.preventDefault();
  showModal(loginModal);
});
closeRegister.addEventListener('click', () => hideModal(registerModal));
closeLogin.addEventListener('click', () => hideModal(loginModal));
window.addEventListener('click', (e) => {
  if (e.target === registerModal) hideModal(registerModal);
  if (e.target === loginModal) hideModal(loginModal);
});

// Logout using Firebase auth
logoutLink.addEventListener('click', (e) => {
  e.preventDefault();
  signOut(auth);
});

// Register a new user via Firebase Authentication
registerForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  const email = document.getElementById('register-email').value.trim();
  const password = document.getElementById('register-password').value;
  registerMessage.textContent = '';
  try {
    await createUserWithEmailAndPassword(auth, email, password);
    registerMessage.textContent = 'Registration successful!';
    setTimeout(() => {
      hideModal(registerModal);
      registerMessage.textContent = '';
    }, 1000);
  } catch (error) {
    // Show Firebase returned error message
    registerMessage.textContent = error.message;
  }
});

// Login existing user via Firebase Authentication
loginForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  const email = document.getElementById('login-email').value.trim();
  const password = document.getElementById('login-password').value;
  loginMessage.textContent = '';
  try {
    await signInWithEmailAndPassword(auth, email, password);
    loginMessage.textContent = 'Login successful!';
    setTimeout(() => {
      hideModal(loginModal);
      loginMessage.textContent = '';
    }, 1000);
  } catch (error) {
    // Show Firebase returned error message
    loginMessage.textContent = error.message;
  }
});

// Update navbar UI based on auth state (show welcome or show login/register)
function updateNavbar(user) {
  if (user) {
    loginLink.style.display = 'none';
    registerLink.style.display = 'none';
    logoutLink.style.display = 'inline';
    welcomeMessage.style.display = 'inline';
    // Use email before @ as username
    const username = user.email.split('@')[0];
    welcomeMessage.textContent = `Welcome ${username}!`;
  } else {
    loginLink.style.display = 'inline';
    registerLink.style.display = 'inline';
    logoutLink.style.display = 'none';
    welcomeMessage.style.display = 'none';
    welcomeMessage.textContent = '';
  }
}

// Listen for auth state changes and update navbar accordingly
onAuthStateChanged(auth, (user) => {
  updateNavbar(user);
});