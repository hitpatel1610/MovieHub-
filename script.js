// Global user state
let currentUser = localStorage.getItem('currentUser') || null;
let userBookings = JSON.parse(localStorage.getItem('userBookings')) || {};
let selectedSeats = [];
let currentMoviePrice = 200;
let currentMovieName = '';

// DOM Elements
const filterBtns = document.querySelectorAll('.filter-btn');
const movieItems = document.querySelectorAll('.movie-item');
const timeBtns = document.querySelectorAll('.time-btn');
const searchInput = document.querySelector('.search-box input');

// DYNAMIC NAVBAR FUNCTION
function updateNavbar() {
    const authLink = document.getElementById('authLink');
    const profileContainer = document.getElementById('profileContainer');
    
    if (currentUser) {
        // LOGGED IN - Show Profile + Logout
        authLink.innerHTML = `
            <a class="nav-link" href="profile.html">
                <i class="fas fa-user"></i> ${currentUser}
            </a>
        `;
        profileContainer.style.display = 'block';
    } else {
        // NOT LOGGED IN - Show Sign In (NO page redirect)
        authLink.innerHTML = `
            <a class="nav-link" href="signin.html">
                <i class="fas fa-user"></i> Sign In
            </a>
        `;
        profileContainer.style.display = 'none';
    }
}

function logout() {
    localStorage.removeItem('currentUser');
    currentUser = null;
    updateNavbar();
    alert('Logged out successfully!');
}

// Update Navbar on page load
document.addEventListener('DOMContentLoaded', function() {
    updateNavbar();
});

// Filter functionality
filterBtns.forEach(btn => {
    btn.addEventListener('click', function() {
        filterBtns.forEach(b => b.classList.remove('active'));
        this.classList.add('active');
        
        const filter = this.getAttribute('data-filter');
        movieItems.forEach(item => {
            if (filter === 'all' || item.getAttribute('data-genre') === filter) {
                item.style.display = 'block';
            } else {
                item.style.display = 'none';
            }
        });
    });
});

// Time slot selection
timeBtns.forEach(btn => {
    btn.addEventListener('click', function() {
        timeBtns.forEach(b => b.classList.remove('active'));
        this.classList.add('active');
    });
});

// Search functionality
searchInput.addEventListener('input', function() {
    const searchTerm = this.value.toLowerCase();
    movieItems.forEach(item => {
        const title = item.querySelector('.movie-title').textContent.toLowerCase();
        if (title.includes(searchTerm)) {
            item.style.display = 'block';
        } else {
            item.style.display = 'none';
        }
    });
});

// Updated Booking Functions - Login Check ONLY on Book Now
function openBookingModal(movieName, price) {
    if (!currentUser) {
        alert('Please sign in to book tickets!');
        window.location.href = 'signin.html';
        return;
    }
    
    currentMovieName = movieName;
    currentMoviePrice = price;
    document.getElementById('modalMovieTitle').textContent = `Book Tickets - ${movieName}`;
    document.getElementById('ticketPrice').textContent = price;
    
    selectedSeats = [];
    generateSeats(); // Now loads PREVIOUSLY BOOKED seats
    updateBookingInfo();
    
    const modal = new bootstrap.Modal(document.getElementById('bookingModal'));
    modal.show();
}

function generateSeats() {
    const seatLayout = document.getElementById('seatLayout');
    seatLayout.innerHTML = '';
    
    // Load user's previously booked seats for this movie
    const userBookedSeats = userBookings[currentUser]?.[currentMovieName] || [];
    const systemBookedSeats = [5, 12, 23, 34, 45, 8, 19, 30, 7, 16, 28, 41]; // Default sold out
    
    for (let i = 1; i <= 60; i++) {
        const seat = document.createElement('div');
        seat.className = 'seat';
        seat.textContent = i;
        seat.setAttribute('data-seat', i);
        
        if (systemBookedSeats.includes(i) || userBookedSeats.includes(i)) {
            seat.classList.add('booked');
            seat.title = 'Already Booked';
        } else {
            seat.addEventListener('click', function() {
                if (!this.classList.contains('booked')) {
                    this.classList.toggle('selected');
                    toggleSeat(i);
                }
            });
        }
        seatLayout.appendChild(seat);
    }
}

function toggleSeat(seatNum) {
    const index = selectedSeats.indexOf(seatNum);
    if (index > -1) {
        selectedSeats.splice(index, 1);
    } else {
        selectedSeats.push(seatNum);
    }
    updateBookingInfo();
}

function updateBookingInfo() {
    const seatsDisplay = selectedSeats.length > 0 ? 
        selectedSeats.sort((a, b) => a - b).join(', ') : 'None';
    document.getElementById('selectedSeats').textContent = seatsDisplay;
    document.getElementById('totalAmount').textContent = selectedSeats.length * currentMoviePrice;
}

function confirmBooking() {
    if (selectedSeats.length === 0) {
        alert('Please select at least one seat!');
        return;
    }
    
    // Save booking to localStorage
    if (!userBookings[currentUser]) {
        userBookings[currentUser] = {};
    }
    if (!userBookings[currentUser][currentMovieName]) {
        userBookings[currentUser][currentMovieName] = [];
    }
    
    // Add new seats to user's booking
    selectedSeats.forEach(seat => {
        if (!userBookings[currentUser][currentMovieName].includes(seat)) {
            userBookings[currentUser][currentMovieName].push(seat);
        }
    });
    
    localStorage.setItem('userBookings', JSON.stringify(userBookings));
    
    const seatsText = selectedSeats.sort((a, b) => a - b).join(', ');
    const total = selectedSeats.length * currentMoviePrice;
    
    alert(`🎉 Booking Confirmed!\n\nMovie: ${currentMovieName}\nSeats: ${seatsText}\nPrice: ₹${currentMoviePrice} each\nTotal: ₹${total}\n\nThank you for booking with MovieHub!`);
    
    const modal = bootstrap.Modal.getInstance(document.getElementById('bookingModal'));
    modal.hide();
    selectedSeats = [];
}


// function updateNavbar() {
//     const authLink = document.getElementById('authLink');
//     const profileContainer = document.getElementById('profileContainer');
    
//     if (currentUser) {
//         // SHORT NAME from email - admin@moviehub.com → "Admin"
//         const shortName = currentUser.split('@')[0].replace(/[^a-zA-Z]/g, '').charAt(0).toUpperCase() + 
//                          currentUser.split('@')[0].replace(/[^a-zA-Z]/g, '').slice(1).toLowerCase();
        
//         // LOGGED IN - Profile + Logout dropdown
//         authLink.innerHTML = `
//             <div class="dropdown">
//                 <a class="nav-link dropdown-toggle d-flex align-items-center" href="#" role="button" data-bs-toggle="dropdown">
//                     <div class="profile-avatar me-1">${shortName.charAt(0).toUpperCase()}</div>
//                     <span class="d-none d-md-inline">${shortName}</span>
//                 </a>
//                 <ul class="dropdown-menu dropdown-menu-end">
//                     <li><a class="dropdown-item" href="profile.html"><i class="fas fa-ticket-alt me-2"></i>My Bookings</a></li>
//                     <li><hr class="dropdown-divider"></li>
//                     <li><a class="dropdown-item text-danger" href="#index.html" onclick="logout()">
//                         <i class="fas fa-sign-out-alt me-2"></i>Logout
//                     </a></li>
//                 </ul>
//             </div>
//         `;
//         profileContainer.style.display = 'block';
//     } else {
//         // NOT LOGGED IN - Sign In
//         authLink.innerHTML = `
//             <a class="nav-mobile" href="signin.html">
//                 <i class="fas fa-user"></i> <span class="d-none d-md-inline">Sign In</span>
//             </a>
//         `;
//         profileContainer.style.display = 'none';
//     }
// }

function updateNavbar() {
    const authLink = document.getElementById('authLink');
    const profileContainer = document.getElementById('profileContainer');
    
    if (currentUser) {
        const shortName = currentUser.split('@')[0].replace(/[^a-zA-Z]/g, '').charAt(0).toUpperCase() + 
                         currentUser.split('@')[0].replace(/[^a-zA-Z]/g, '').slice(1).toLowerCase();
        
        authLink.innerHTML = `
            <div class="dropdown">
                <a class="nav-link dropdown-toggle d-flex align-items-center" href="#" role="button" data-bs-toggle="dropdown">
                    <div class="profile-avatar me-1">${shortName.charAt(0).toUpperCase()}</div>
                    <span class="d-none d-md-inline">${shortName}</span>
                </a>
                <ul class="dropdown-menu dropdown-menu-end">
                    <li><a class="dropdown-item" href="profile.html"><i class="fas fa-ticket-alt me-2"></i>My Bookings</a></li>
                    <li><hr class="dropdown-divider"></li>
                    <li><a class="dropdown-item text-danger" href="#" onclick="logout()">
                        <i class="fas fa-sign-out-alt me-2"></i>Logout
                    </a></li>
                </ul>
            </div>
        `;
        profileContainer.style.display = 'block';
    } else {
        // Sign In - Perfect center with spacing
        authLink.innerHTML = `
            <a class="nav-mobile" href="signin.html">
                <i class="fas fa-user me-1"></i>
                <span class="d-none d-md-inline">Sign In</span>
                <span class="d-md-none">Sign In</span>
            </a>
        `;
        profileContainer.style.display = 'none';
    }
}

