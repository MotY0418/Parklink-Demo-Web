// script.js - Parklink Complete App

document.addEventListener('DOMContentLoaded', function() {
    // ==================== STATE ====================
    let currentScreen = 'explore';
    let authState = {
        isLoggedIn: false,
        user: null,
        agreedTerms: false
    };
    
    const FIXED_RATE = { basePrice: 70, baseHours: 4, overtimeRate: 30 };
    
    let parkingSpots = [
        { id: 1, name: "East Manila Dormitory", address: "Km 12 Eastwood Ave", slots: 29, distance: "500 m", hoursOp: "6AM - 10PM", rating: 4.6, category: "home" },
        { id: 2, name: "Dorm 690", address: "690 R. Magsaysay", slots: 10, distance: "750 m", hoursOp: "7AM - 11PM", rating: 4.8, category: "home" },
        { id: 3, name: "Jolly Dormitory", address: "1514 Padre Paredes, Sampaloc", slots: 23, distance: "1 km", hoursOp: "8AM - 9PM", rating: 4.7, category: "home" },
        { id: 4, name: "SkyTech Office Hub", address: "BGC Corporate Center", slots: 45, distance: "1.2 km", hoursOp: "7AM - 8PM", rating: 4.9, category: "office" },
        { id: 5, name: "FitPlus Gym Parking", address: "Ortigas Fitness District", slots: 18, distance: "850 m", hoursOp: "5AM - 11PM", rating: 4.5, category: "fitness" },
        { id: 6, name: "St. Luke's Medical Parking", address: "E. Rodriguez Sr. Blvd", slots: 34, distance: "2 km", hoursOp: "24/7", rating: 4.7, category: "hospital" }
    ];
    
    let bookingHistory = [];
    let savedSpots = [];
    let activeCategory = "home";
    
    function calculateBookingPrice(hours) {
        if (hours <= FIXED_RATE.baseHours) return FIXED_RATE.basePrice;
        return FIXED_RATE.basePrice + ((hours - FIXED_RATE.baseHours) * FIXED_RATE.overtimeRate);
    }
    
    function getFilteredSpots() {
        if (activeCategory === "home") return parkingSpots.filter(s => s.category === "home");
        if (activeCategory === "office") return parkingSpots.filter(s => s.category === "office");
        if (activeCategory === "fitness") return parkingSpots.filter(s => s.category === "fitness");
        if (activeCategory === "hospital") return parkingSpots.filter(s => s.category === "hospital");
        return parkingSpots;
    }
    
    function renderMapView() {
        const names = { home: "🏠 Residential · Sampaloc", office: "🏢 Business District · BGC", fitness: "💪 Fitness Hubs · Ortigas", hospital: "🏥 Medical Centers · Manila" };
        return `
            <div class="map-preview">
                <div style="font-weight:600; margin-bottom:8px;"><i class="fas fa-map-marked-alt"></i> ${names[activeCategory]} · ${getFilteredSpots().length} lots</div>
                <div class="map-placeholder">
                    <div style="background:white; border-radius:40px; padding:8px 18px; margin-bottom:12px;"><i class="fas fa-location-dot" style="color:#0066CC;"></i> Padre Paredes, Sampaloc</div>
                    <div class="map-marker"><i class="fas fa-parking"></i> ${getFilteredSpots().length} spots • ₱70/4h</div>
                </div>
            </div>
        `;
    }
    
    function updateActiveNav(screenId) {
        document.querySelectorAll('.nav-item').forEach(item => {
            let nav = item.getAttribute('data-nav');
            if ((screenId === 'explore' && nav === 'explore') ||
                (screenId === 'list' && nav === 'list') ||
                (screenId === 'profile' && nav === 'profile') ||
                (screenId === 'history' && nav === 'history')) {
                item.classList.add('active');
            } else {
                item.classList.remove('active');
            }
        });
    }
    
    // AUTH FLOW
    function renderAuthFlow() {
        const screen = document.getElementById('app-screen');
        if (!authState.agreedTerms) {
            screen.innerHTML = `
                <div class="card" style="text-align:center;">
                    <i class="fas fa-parking" style="font-size:56px; color:#0066CC;"></i>
                    <h2>Welcome to Parklink FCO</h2>
                    <p>Please agree to the terms for condo owners</p>
                    <div class="rules-text" style="margin:16px 0; text-align:left;">
                        <strong>📋 Terms & Conditions</strong><br>
                        Fixed rate: ₱70 for first 4 hours, ₱30 per overtime hour.
                    </div>
                    <div style="display:flex; gap:12px;">
                        <button id="decline-terms" class="btn btn-outline" style="flex:1">Decline</button>
                        <button id="accept-terms" class="btn" style="flex:1">Accept</button>
                    </div>
                </div>
                <div class="search-global"><i class="fas fa-search"></i><span>Search or enter website</span></div>
            `;
            document.getElementById('accept-terms')?.addEventListener('click', () => { authState.agreedTerms = true; renderAuthFlow(); });
            document.getElementById('decline-terms')?.addEventListener('click', () => alert("You must accept terms to continue."));
            return;
        }
        screen.innerHTML = `
            <div class="card">
                <div style="text-align:center;"><i class="fas fa-users" style="font-size:44px; color:#0066CC;"></i></div>
                <h2 style="text-align:center;">Join Parklink!</h2>
                <p style="text-align:center; color:#4A6E91;">Start earning or find perfect parking</p>
                <div class="input-group"><label>Full Name</label><input type="text" id="fullname-join" value="Juan Dela Cruz"></div>
                <div class="input-group"><label>Email</label><input type="email" id="email-join" value="jd.c.pogi@gmail.com"></div>
                <div class="input-group"><label>Phone</label><input type="tel" id="phone-join" value="+63 915 123 4567"></div>
                <div class="input-group"><label>Password</label><input type="password" id="password-join" value="password123"></div>
                <button id="create-account-btn" class="btn">Create Account</button>
            </div>
            <div class="search-global"><i class="fas fa-search"></i><span>Search or enter website</span></div>
        `;
        document.getElementById('create-account-btn')?.addEventListener('click', () => {
            authState.isLoggedIn = true;
            authState.user = { name: document.getElementById('fullname-join')?.value || "Juan Dela Cruz" };
            currentScreen = 'explore';
            render();
        });
    }
    
    // EXPLORE SCREEN
    function renderExplore() {
        const filtered = getFilteredSpots();
        const screen = document.getElementById('app-screen');
        screen.innerHTML = `
            <div class="flex-between"><h2>Hello, ${authState.user?.name.split(' ')[0]} 👋</h2><i class="fas fa-bell" style="color:#0066CC;"></i></div>
            <div class="tag-group">
                <span class="tag-option ${activeCategory === 'home' ? 'active-category' : ''}" data-category="home"><i class="fas fa-home"></i> Home</span>
                <span class="tag-option ${activeCategory === 'office' ? 'active-category' : ''}" data-category="office"><i class="fas fa-building"></i> Office</span>
                <span class="tag-option ${activeCategory === 'fitness' ? 'active-category' : ''}" data-category="fitness"><i class="fas fa-dumbbell"></i> Fitness</span>
                <span class="tag-option ${activeCategory === 'hospital' ? 'active-category' : ''}" data-category="hospital"><i class="fas fa-hospital"></i> Hospital</span>
            </div>
            <div class="search-global"><i class="fas fa-search"></i><span>Search your destination</span></div>
            ${renderMapView()}
            <div class="flex-between"><h3>📍 NEARBY PARKING</h3><span class="badge-primary">${filtered.length} spots</span></div>
            ${filtered.map(spot => `
                <div class="card">
                    <div class="flex-between"><h3>${spot.name}</h3><span class="badge-primary">${spot.slots} slots</span></div>
                    <p style="color:#5F7D9C;"><i class="fas fa-map-pin"></i> ${spot.address}</p>
                    <div class="flex-between" style="margin:12px 0;">
                        <span class="price-fixed-badge"><i class="fas fa-tag"></i> ₱70/4h +₱30/hr</span>
                        <span><i class="far fa-clock"></i> ${spot.hoursOp}</span>
                        <span><i class="fas fa-route"></i> ${spot.distance}</span>
                    </div>
                    <div style="display:flex; gap:12px;">
                        <button class="btn-small book-spot" data-id="${spot.id}">Book Now</button>
                        <button class="btn-small save-spot" data-id="${spot.id}"><i class="far fa-bookmark"></i> Save</button>
                    </div>
                </div>
            `).join('')}
            <div class="search-global"><i class="fas fa-search"></i><span>Search or enter website</span></div>
        `;
        
        document.querySelectorAll('[data-category]').forEach(el => {
            el.addEventListener('click', () => { activeCategory = el.dataset.category; renderExplore(); });
        });
        document.querySelectorAll('.book-spot').forEach(btn => {
            btn.addEventListener('click', (e) => {
                let spot = parkingSpots.find(s => s.id == btn.dataset.id);
                let hours = prompt(`Hours for ${spot.name} (₱70/4h, +₱30/h)`, "4");
                if (hours && !isNaN(parseFloat(hours))) {
                    let total = calculateBookingPrice(parseFloat(hours));
                    bookingHistory.unshift({ ...spot, hoursBooked: parseFloat(hours), total, bookedAt: new Date().toLocaleString() });
                    alert(`✅ Booked! Total: ₱${total}`);
                    render();
                }
            });
        });
        document.querySelectorAll('.save-spot').forEach(btn => {
            btn.addEventListener('click', () => {
                let spot = parkingSpots.find(s => s.id == btn.dataset.id);
                if (!savedSpots.some(s => s.id === spot.id)) {
                    savedSpots.push({ ...spot });
                    alert(`⭐ Saved: ${spot.name}`);
                    render();
                } else alert("Already saved");
            });
        });
    }
    
    // LIST SPACE
    function renderListSpace() {
        document.getElementById('app-screen').innerHTML = `
            <h2><i class="fas fa-plus-circle"></i> List Your Space</h2>
            <div class="card">
                <div style="background:#E9F3FF; border-radius:60px; padding:12px; margin-bottom:20px; text-align:center;">
                    <i class="fas fa-info-circle"></i> Fixed rate: ₱70/4h + ₱30/overtime
                </div>
                <div class="input-group"><label>Parking Name</label><input type="text" id="listing-name" value="My Condo Parking"></div>
                <div class="input-group"><label>Address</label><input type="text" id="listing-address" value="1514 Padre Paredes, Sampaloc"></div>
                <div class="input-group"><label>Available Slots</label><input type="number" id="listing-slots" value="5"></div>
                <button id="finalize-listing" class="btn">Finalize Listing</button>
            </div>
            <div class="search-global"><i class="fas fa-search"></i><span>Search or enter website</span></div>
        `;
        document.getElementById('finalize-listing')?.addEventListener('click', () => {
            alert("✅ Listing submitted for review!");
            currentScreen = 'explore';
            render();
        });
    }
    
    // PROFILE
    function renderProfile() {
        document.getElementById('app-screen').innerHTML = `
            <div class="profile-header">
                <div class="avatar-icon"><i class="fas fa-user-astronaut"></i></div>
                <div><h3>${authState.user?.name}</h3><p>Metro Manila</p><div class="rating-stars">★★★★★ 4.8</div></div>
            </div>
            <div class="pressable-card" id="saved-btn"><i class="fas fa-bookmark"></i><div><h4>Saved Spaces</h4><p>${savedSpots.length} spots</p></div><i class="fas fa-chevron-right"></i></div>
            <div class="pressable-card" id="payment-btn"><i class="fas fa-credit-card"></i><div><h4>Payment Methods</h4><p>GCash, Bank</p></div><i class="fas fa-chevron-right"></i></div>
            <div class="pressable-card" id="support-btn"><i class="fas fa-headset"></i><div><h4>Support Chat</h4><p>24/7</p></div><i class="fas fa-chevron-right"></i></div>
            <button id="logout-btn" class="btn btn-outline">Logout</button>
            <div class="search-global"><i class="fas fa-search"></i><span>Search or enter website</span></div>
        `;
        document.getElementById('saved-btn')?.addEventListener('click', showSaved);
        document.getElementById('payment-btn')?.addEventListener('click', showPayment);
        document.getElementById('support-btn')?.addEventListener('click', showChat);
        document.getElementById('logout-btn')?.addEventListener('click', () => {
            authState = { isLoggedIn: false, user: null, agreedTerms: false };
            render();
        });
    }
    
    function showSaved() {
        if (savedSpots.length === 0) { alert("No saved spots"); renderProfile(); return; }
        let html = `<h2><i class="fas fa-bookmark"></i> Saved Spaces</h2>`;
        savedSpots.forEach(s => {
            html += `<div class="saved-item"><strong>${s.name}</strong><br>${s.address}<br><button class="btn-small remove-saved" data-id="${s.id}">Remove</button></div>`;
        });
        html += `<button id="back-btn" class="btn btn-outline">Back</button>`;
        document.getElementById('app-screen').innerHTML = html;
        document.querySelectorAll('.remove-saved').forEach(btn => {
            btn.addEventListener('click', () => {
                savedSpots = savedSpots.filter(s => s.id != btn.dataset.id);
                showSaved();
            });
        });
        document.getElementById('back-btn')?.addEventListener('click', renderProfile);
    }
    
    function showPayment() {
        document.getElementById('app-screen').innerHTML = `
            <h2><i class="fas fa-credit-card"></i> Payment Methods</h2>
            <div class="payment-method"><i class="fab fa-gcash" style="font-size:36px;"></i><div><strong>GCash</strong><p>Mobile payment</p></div><button class="btn-small select-pay" data-method="GCash">Select</button></div>
            <div class="payment-method"><i class="fas fa-university" style="font-size:36px;"></i><div><strong>Bank Transfer</strong><p>BPI, BDO, Metrobank</p></div><button class="btn-small select-pay" data-method="Bank">Select</button></div>
            <button id="back-pay" class="btn btn-outline">Back</button>
        `;
        document.querySelectorAll('.select-pay').forEach(btn => {
            btn.addEventListener('click', () => alert(`✅ ${btn.dataset.method} selected!`));
        });
        document.getElementById('back-pay')?.addEventListener('click', renderProfile);
    }
    
    function showChat() {
        let msgs = [{ text: "👋 Hi! How can I help you?", sender: "support" }];
        const build = () => {
            document.getElementById('app-screen').innerHTML = `
                <h2><i class="fas fa-headset"></i> Support Chat</h2>
                <div class="chat-container">
                    <div class="chat-messages" id="chatMsgs">${msgs.map(m => `<div class="message-bubble ${m.sender}">${m.text}</div>`).join('')}</div>
                    <div class="chat-input-area"><input id="chatInput" placeholder="Type message..."><button id="sendChat" class="btn-small">Send</button></div>
                </div>
                <button id="back-chat" class="btn btn-outline">Back</button>
            `;
            document.getElementById('chatMsgs').scrollTop = document.getElementById('chatMsgs').scrollHeight;
            document.getElementById('sendChat')?.addEventListener('click', () => {
                let inp = document.getElementById('chatInput');
                if (inp.value.trim()) {
                    msgs.push({ text: inp.value, sender: "user" });
                    setTimeout(() => { msgs.push({ text: "Thanks! We'll respond shortly.", sender: "support" }); build(); }, 500);
                    build();
                }
            });
            document.getElementById('back-chat')?.addEventListener('click', renderProfile);
        };
        build();
    }
    
    // HISTORY
    function renderHistory() {
        let html = `<h2><i class="fas fa-history"></i> Parking History</h2>`;
        if (bookingHistory.length === 0) html += `<div class="card">No bookings yet. Explore and book a spot!</div>`;
        else bookingHistory.forEach(h => {
            html += `<div class="history-item"><strong>${h.name}</strong><br>${h.address}<br>📅 ${h.bookedAt} | ⏱️ ${h.hoursBooked} hrs | 💵 ₱${h.total}</div>`;
        });
        html += `<div class="search-global"><i class="fas fa-search"></i><span>Search or enter website</span></div>`;
        document.getElementById('app-screen').innerHTML = html;
    }
    
    // MAIN RENDER
    function render() {
        if (!authState.isLoggedIn) { renderAuthFlow(); updateActiveNav('explore'); return; }
        if (currentScreen === 'explore') renderExplore();
        else if (currentScreen === 'list') renderListSpace();
        else if (currentScreen === 'profile') renderProfile();
        else if (currentScreen === 'history') renderHistory();
        updateActiveNav(currentScreen);
    }
    
    // NAVIGATION
    document.querySelectorAll('.nav-item').forEach(item => {
        item.addEventListener('click', () => {
            let nav = item.dataset.nav;
            if (!authState.isLoggedIn && nav !== 'explore') { alert("Please create an account first"); return; }
            currentScreen = nav;
            render();
        });
    });
    
    render();
});