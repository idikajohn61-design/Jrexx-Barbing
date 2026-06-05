import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import { getAuth, onAuthStateChanged, createUserWithEmailAndPassword, signInWithEmailAndPassword, signOut } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
import { getFirestore, collection, addDoc, getDocs, query, orderBy } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

const firebaseConfig = {
  apiKey: "AIzaSyDQp7P_IlgjdK-XVqtNEeY8qTFFPtGz-zQ",
  authDomain: "blvck-town-barbing-salon.firebaseapp.com",
  projectId: "blvck-town-barbing-salon",
  storageBucket: "blvck-town-barbing-salon.appspot.com",
  messagingSenderId: "380967735043",
  appId: "1:380967735043:web:298b5f20bb27a5dc6273b4"
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

// 1. NAV BAR FIX - This makes hamburger menu work again
document.addEventListener('DOMContentLoaded', () => {
  const navToggle = document.querySelector('.nav-toggle');
  const nav = document.querySelector('.nav');
  if(navToggle && nav) {
    navToggle.addEventListener('click', () => {
      nav.classList.toggle('active');
    });
  }
});

// 2. MODAL FUNCTIONS
window.openModal = (type) => document.getElementById(type + 'Modal').classList.add('active');
window.closeModal = (type) => document.getElementById(type + 'Modal').classList.remove('active');

// 3. AUTH FUNCTIONS
window.signup = async () => {
  const email = document.getElementById('signupEmail').value;
  const password = document.getElementById('signupPassword').value;
  try {
    await createUserWithEmailAndPassword(auth, email, password);
    alert('Account created! You can now book.');
    closeModal('signup');
  } catch (error) { alert(error.message); }
};

window.login = async () => {
  const email = document.getElementById('loginEmail').value;
  const password = document.getElementById('loginPassword').value;
  try {
    await signInWithEmailAndPassword(auth, email, password);
    alert('Logged in!');
    closeModal('login');
  } catch (error) { alert(error.message); }
};

window.logout = () => signOut(auth);

// 4. CHECK LOGIN STATUS + DISABLE FORM IF NOT LOGGED IN
onAuthStateChanged(auth, user => {
  const authLinks = document.getElementById('authLinks');
  const userLinks = document.getElementById('userLinks');
  const form = document.querySelector(".booking-form");
  const bookBtn = document.getElementById('bookBtn');

  if (user) {
    authLinks.style.display = 'none';
    userLinks.style.display = 'flex';
    document.getElementById('userEmail').textContent = user.email;
    form.style.opacity = "1";
    form.style.pointerEvents = "auto";
    bookBtn.textContent = "Confirm Booking";
    bookBtn.onclick = bookNow;
  } else {
    authLinks.style.display = 'flex';
    userLinks.style.display = 'none';
    form.style.opacity = "0.5";
    form.style.pointerEvents = "none";
    bookBtn.textContent = "Login First To Book";
    bookBtn.onclick = () => openModal('login');
  }
});

// 5. BOOKING FIX - This makes confirm button work
window.bookNow = async () => {
  const user = auth.currentUser;
  if (!user) {
    openModal('login');
    return;
  }
  
  const name = document.getElementById('name').value;
  const service = document.getElementById('service').value;
  const date = document.getElementById('date').value;
  const time = document.getElementById('time').value;
  const phone = document.getElementById('phone').value;

  if (!name || !service || !date || !time || !phone) {
    alert('Please fill all fields');
    return;
  }

  try {
    await addDoc(collection(db, "bookings"), {
      userId: user.uid,
      email: user.email,
      name, service, date, time, phone,
      status: "Pending",
      createdAt: new Date()
    });
    alert('Booking Confirmed! We will contact you.');
    document.querySelector(".booking-form").reset();
  } catch (error) {
    alert('Error saving booking: ' + error.message);
  }
};
