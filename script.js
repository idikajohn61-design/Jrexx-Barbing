import { initializeApp } from 'https://www.gstatic.com/firebasejs/10.7.1/firebase-app.js';
import { getAuth, createUserWithEmailAndPassword, signInWithEmailAndPassword, signOut, onAuthStateChanged, updateProfile } from 'https://www.gstatic.com/firebasejs/10.7.1/firebase-auth.js';
import { getFirestore, collection, addDoc, query, where, getDocs, orderBy } from 'https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js';

  // Your web app's Firebase configuration


const firebaseConfig = {


  apiKey: "AIzaSyAXsa7aWoONqTD5Dh5qHU74ndvDygoQwtw",


  authDomain: "jrexx-barbing.firebaseapp.com",


  projectId: "jrexx-barbing",


  storageBucket: "jrexx-barbing.firebasestorage.app",


  messagingSenderId: "672341227558",


  appId: "1:672341227558:web:df93466aba4cf69e7e4ee7"


};




const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

// Mobile Menu
window.toggleMenu = function(){
  document.getElementById('navLinks').classList.toggle('active');
}

// Modal Controls
window.openModal = function(type){
  closeModal();
  document.getElementById(type+'Modal').classList.add('active');
  document.getElementById('navLinks').classList.remove('active');
}
window.closeModal = function(){
  document.querySelectorAll('.modal').forEach(m=>m.classList.remove('active'));
  document.querySelectorAll('.error-msg').forEach(e=>e.textContent='');
}
document.querySelectorAll('.modal').forEach(m=>{
  m.addEventListener('click',e=>{if(e.target===m)closeModal()})
})

// Search + Filter
const searchInput = document.getElementById('searchInput');
const searchBtn = document.getElementById('searchBtn');
const tags = document.querySelectorAll('.tag');
const items = document.querySelectorAll('.gallery-item');
let activeFilter = 'all';

window.filterGallery = function(){
  const searchTerm = searchInput.value.toLowerCase();
  let visibleCount = 0;
  
  items.forEach(item=>{
    const category = item.dataset.category;
    const text = item.textContent.toLowerCase();
    const matchSearch = searchTerm === '' || text.includes(searchTerm);
    const matchFilter = activeFilter==='all'||category.includes(activeFilter);
    
    if(matchSearch && matchFilter){
      item.style.display = 'block';
      visibleCount++;
    }else{
      item.style.display = 'none';
    }
  });
  
  const noResults = document.getElementById('noResults');
  if(visibleCount === 0){
    if(!noResults){
      const msg = document.createElement('p');
      msg.id = 'noResults';
      msg.style.cssText = 'text-align:center;opacity:.7;padding:2rem;grid-column:1/-1';
      msg.textContent = 'No styles found. Try a different search.';
      document.getElementById('galleryGrid').appendChild(msg);
    }
  }else{
    if(noResults) noResults.remove();
  }
}

searchInput.addEventListener('keypress',e=>{
  if(e.key==='Enter') filterGallery();
});
searchInput.addEventListener('input',filterGallery);
if(searchBtn) searchBtn.addEventListener('click',filterGallery);

tags.forEach(tag=>{
  tag.addEventListener('click',()=>{
    tags.forEach(t=>t.classList.remove('active'));
    tag.classList.add('active');
    activeFilter=tag.dataset.filter;
    filterGallery();
  })
})

// Lightbox
const lightbox = document.getElementById('lightbox');
const lightboxImg = document.getElementById('lightboxImg');
const lightboxCaption = document.getElementById('lightboxCaption');
const galleryImages = Array.from(document.querySelectorAll('.gallery-item img'));
const galleryCaptions = Array.from(document.querySelectorAll('.gallery-overlay h3'));
let currentSlide = 0;
window.openLightbox = function(index){
  currentSlide = index;
  lightbox.classList.add('active');
  updateLightbox();
}
window.closeLightbox = function(){ lightbox.classList.remove('active'); }
window.changeSlide = function(n){
  currentSlide += n;
  if(currentSlide >= galleryImages.length) currentSlide = 0;
  if(currentSlide < 0) currentSlide = galleryImages.length - 1;
  updateLightbox();
}
function updateLightbox(){
  lightboxImg.src = galleryImages[currentSlide].src;
  lightboxCaption.textContent = galleryCaptions[currentSlide].textContent;
}
document.addEventListener('keydown',e=>{
  if(!lightbox.classList.contains('active')) return;
  if(e.key==='Escape') closeLightbox();
  if(e.key==='ArrowLeft') changeSlide(-1);
  if(e.key==='ArrowRight') changeSlide(1);
})

// Booking
window.scrollToBooking = function(){
  document.getElementById('booking').scrollIntoView();
}
window.bookNow = async function(e){
  e.preventDefault();
  const name=document.getElementById('bookName').value;
  const phone=document.getElementById('bookPhone').value;
  const email=document.getElementById('bookEmail').value;
  const service=document.getElementById('bookService').value;
  const date=document.getElementById('bookDate').value;
  const time=document.getElementById('bookTime').value;
  const user = auth.currentUser;

  if(user){
    try{
      await addDoc(collection(db, "bookings"), {
        userId: user.uid,
        userEmail: user.email,
        name, phone, email, service, date, time,
        status: "pending",
        createdAt: new Date().toISOString()
      });
      alert('Booking saved! Check "My Bookings" for status.');
      e.target.reset();
      loadBookingHistory();
    }catch(err){
      alert('Error saving booking: '+err.message);
    }
  }else{
    const msg=`Hi jrexx! I want to book:%0AName: ${name}%0APhone: ${phone}%0AService: ${service}%0ADate: ${date}%0ATime: ${time}`;
    window.open(`https://wa.me/2348012345678?text=${msg}`,'_blank');
    e.target.reset();
  }
}

// Auth
window.signupUser = async function(){
  const name = document.getElementById('signupName').value;
  const email = document.getElementById('signupEmail').value;
  const pass = document.getElementById('signupPass').value;
  const errorEl = document.getElementById('signupError');
  errorEl.textContent = '';
  try{
    const cred = await createUserWithEmailAndPassword(auth, email, pass);
    await updateProfile(cred.user, { displayName: name });
    closeModal();
  }catch(err){
    errorEl.textContent = err.message;
  }
}
window.loginUser = async function(){
  const email = document.getElementById('loginEmail').value;
  const pass = document.getElementById('loginPass').value;
  const errorEl = document.getElementById('loginError');
  errorEl.textContent = '';
  try{
    await signInWithEmailAndPassword(auth, email, pass);
    closeModal();
  }catch(err){
    errorEl.textContent = err.message;
  }
}
window.logoutUser = async function(){
  await signOut(auth);
}

// Load booking history
async function loadBookingHistory(){
  const user = auth.currentUser;
  if(!user) return;
  const historyList = document.getElementById('historyList');
  historyList.innerHTML = '<p>Loading...</p>';
  try{
    const q = query(
      collection(db, "bookings"),
      where("userId", "==", user.uid),
      orderBy("date", "desc")
    );
    const snapshot = await getDocs(q);
    if(snapshot.empty){
      historyList.innerHTML = '<p style="text-align:center;opacity:.7">No bookings yet.</p>';
      return;
    }
    historyList.innerHTML = '';
    snapshot.forEach(doc=>{
      const b = doc.data();
      const date = new Date(b.date).toLocaleDateString();
      historyList.innerHTML += `
        <div class="history-card">
          <div>
            <h3>${b.service}</h3>
            <p>${date} at ${b.time}</p>
            <p style="font-size:.85rem;opacity:.7">Name: ${b.name}</p>
          </div>
          <span class="status ${b.status}">${b.status}</span>
        </div>
      `;
    });
  }catch(err){
    historyList.innerHTML = `<p class="error-msg">Error: ${err.message}</p>`;
  }
}

// Auth state listener
onAuthStateChanged(auth, async user => {
  const authBtns = document.getElementById('authBtns');
  const userBtns = document.getElementById('userBtns');
  const userEmail = document.getElementById('userEmail');
  const historyLink = document.getElementById('historyLink');
  const historySection = document.getElementById('history');
  const adminLink = document.getElementById('adminLink');
  const bookingPrompt = document.getElementById('bookingPrompt');

  if(user){
    authBtns.style.display = 'none';
    userBtns.style.display = 'flex';
    userEmail.textContent = user.displayName || user.email;
    historyLink.style.display = 'block';
    historySection.style.display = 'block';
    bookingPrompt.textContent = 'Logged in. Your bookings will be saved to your history.';
    document.getElementById('bookName').value = user.displayName || '';
    document.getElementById('bookEmail').value = user.email || '';
    
    // Check if admin
    const token = await user.getIdTokenResult();
    if(token.claims.admin){
      adminLink.style.display = 'block';
    }
    
    loadBookingHistory();
  }else{
    authBtns.style.display = 'flex';
    userBtns.style.display = 'none';
    historyLink.style.display = 'none';
    historySection.style.display = 'none';
    adminLink.style.display = 'none';
    bookingPrompt.textContent = 'Login to save your booking history.';
  }
})

// Smooth scroll + close mobile menu
document.querySelectorAll('a[href^="#"]').forEach(a=>{
  a.addEventListener('click',()=>document.getElementById('navLinks').classList.remove('active'))
})

// Set min date to today
document.getElementById('bookDate').min = new Date().toISOString().split('T')[0];