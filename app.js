/**
 * Lost & Found Portal Logic
 * Handles Routing, State Management, and UI Updates
 */

const STORAGE_KEY = 'campus_lost_found_items_v6';

// -- Mock Data for Initial Load --
const INITIAL_DATA = [
  {
    id: '1',
    type: 'lost',
    title: 'Water Bottle',
    description: 'Lost my blue water bottle. Last seen in the library.',
    location: 'Central Library',
    date: '2023-10-24',
    contact: 'student@campus.edu',
    image: 'https://images.unsplash.com/photo-1523362628745-0c100150b504?w=500&auto=format&fit=crop&q=80'
  },
  {
    id: '2',
    type: 'found',
    title: 'Wireless Earbuds',
    description: 'Found a black case with wireless earbuds on a bench near the fountain.',
    location: 'Science Quad',
    date: '2023-10-25',
    contact: 'security@campus.edu',
    image: 'https://images.unsplash.com/photo-1590658268037-6bf12165a8df?w=500&auto=format&fit=crop&q=80'
  },
  {
    id: '3',
    type: 'lost',
    title: 'Calculus Textbook',
    description: 'Left my Stewart Calculus book in room 304.',
    location: 'Math Building',
    date: '2023-10-26',
    contact: 'math_major@campus.edu',
    image: 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?w=500&auto=format&fit=crop&q=80'
  },
  {
    id: '4',
    type: 'found',
    title: 'Silver Apple Watch',
    description: 'Found a silver Apple Watch with a white band in the gym locker room.',
    location: 'Recreation Center',
    date: '2023-10-27',
    contact: 'rec_staff@campus.edu',
    image: 'https://images.unsplash.com/photo-1434493789847-2f02dc6ca35d?w=500&auto=format&fit=crop&q=80'
  },
  {
    id: '5',
    type: 'lost',
    title: 'Leather Wallet',
    description: 'Lost a brown leather bi-fold wallet. Contains student ID and some cash. If found, please return the ID!',
    location: 'Dining Hall',
    date: '2023-10-28',
    contact: 'freshman@campus.edu',
    image: 'https://images.unsplash.com/photo-1627123424574-724758594e93?w=500&auto=format&fit=crop&q=80'
  },
  {
    id: '6',
    type: 'found',
    title: 'Car Keys (Honda)',
    description: 'Found a set of Honda car keys attached to a red lanyard in the parking lot.',
    location: 'North Parking Lot',
    date: '2023-10-28',
    contact: 'parking_services@campus.edu',
    image: 'https://images.unsplash.com/photo-1542282088-fe8426682b8f?w=500&auto=format&fit=crop&q=80'
  },
  {
    id: '7',
    type: 'lost',
    title: 'Reading Glasses',
    description: 'Lost black-framed prescription reading glasses during the physics lecture.',
    location: 'Science Building',
    date: '2023-10-29',
    contact: 'senior@campus.edu',
    image: 'https://images.unsplash.com/photo-1511499767150-a48a237f0083?w=500&auto=format&fit=crop&q=80'
  },
  {
    id: '8',
    type: 'found',
    title: 'Denim Jacket',
    description: 'Someone left a vintage Levi\'s denim jacket on a chair outside the student center.',
    location: 'Student Center Patio',
    date: '2023-10-29',
    contact: 'lost_found_desk@campus.edu',
    image: 'https://images.unsplash.com/photo-1576871337622-98d48d1cf531?w=500&auto=format&fit=crop&q=80'
  }
];

class App {
  constructor() {
    this.items = this.loadItems();
    this.root = document.getElementById('app-root');
    this.currentRoute = 'home';
    
    // Auth State
    const storedUser = localStorage.getItem('campus_user');
    this.currentUser = storedUser ? JSON.parse(storedUser) : null;

    // Bind methods
    this.navigate = this.navigate.bind(this);
    this.handleSubmit = this.handleSubmit.bind(this);
    this.render = this.render.bind(this);
    this.renderNavbar = this.renderNavbar.bind(this);
    this.toggleTheme = this.toggleTheme.bind(this);
    this.setTheme = this.setTheme.bind(this);
    
    // Auth bindings
    this.openLoginModal = this.openLoginModal.bind(this);
    this.openRegisterModal = this.openRegisterModal.bind(this);
    this.handleLogin = this.handleLogin.bind(this);
    this.handleRegister = this.handleRegister.bind(this);
    this.logout = this.logout.bind(this);
    
    // Profile bindings
    this.openProfileModal = this.openProfileModal.bind(this);
    this.handleProfileUpdate = this.handleProfileUpdate.bind(this);
    
    // Theme Management
    setTimeout(() => {
        this.setTheme(localStorage.getItem('theme') || 'dark');
    }, 0);
  }

  // -- Theme Management --
  setTheme(theme) {
    if (theme === 'light') {
        document.body.classList.add('light-theme');
        localStorage.setItem('theme', 'light');
    } else {
        document.body.classList.remove('light-theme');
        localStorage.setItem('theme', 'dark');
    }
    
    // Update icon
    const themeBtnIcon = document.querySelector('#theme-btn i');
    if (themeBtnIcon && window.lucide) {
        themeBtnIcon.setAttribute('data-lucide', theme === 'light' ? 'moon' : 'sun');
        lucide.createIcons();
    }
  }

  toggleTheme() {
    const currentTheme = document.body.classList.contains('light-theme') ? 'light' : 'dark';
    this.setTheme(currentTheme === 'light' ? 'dark' : 'light');
  }

  // -- Data Management --
  loadItems() {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (!stored) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(INITIAL_DATA));
      return INITIAL_DATA;
    }
    return JSON.parse(stored);
  }

  saveItem(item) {
    this.items.unshift(item); // Add to top
    localStorage.setItem(STORAGE_KEY, JSON.stringify(this.items));
    this.navigate('listings'); // Go to listings after save
  }

  // -- Routing --
  navigate(page) {
    this.currentRoute = page;

    // Update nav active state
    document.querySelectorAll('.nav-btn').forEach(btn => {
      btn.classList.remove('active');
      if (btn.innerText.toLowerCase().includes(page === 'listings' ? 'browse' : page)) {
        btn.classList.add('active');
      }
    });

    this.render();
    window.scrollTo(0, 0);
  }

  // -- Views --

  homeView() {
    const recentItems = this.items.slice(0, 3);

    return `
      <section class="hero">
        <h1>Lost something?<br>Let's find it.</h1>
        <p>The centralized hub for lost and found items across campus. Report what you've missing or help return what you've found.</p>
        <div class="hero-actions">
          <button class="btn-primary btn-large" onclick="app.navigate('report')">
            I Lost Something
          </button>
          <button class="btn-secondary btn-large" onclick="app.navigate('report')">
            I Found Something
          </button>
        </div>
      </section>

      <div class="section-header">
        <h2>Recent Activity</h2>
        <button class="nav-btn" onclick="app.navigate('listings')">View All →</button>
      </div>
      
      <div class="grid">
        ${recentItems.map(item => this.cardComponent(item)).join('')}
      </div>
    `;
  }

  listingsView() {
    return `
      <div class="section-header">
        <h2>Browse Items</h2>
        <div style="display: flex; gap: 10px;">
          <input type="text" placeholder="Search..." class="form-input" style="width: 200px;" onkeyup="app.filterListings(this.value)">
        </div>
      </div>
      
      <div class="grid" id="listings-grid">
        ${this.items.map(item => this.cardComponent(item)).join('')}
      </div>
    `;
  }

  reportView() {
    if (!this.currentUser) {
        return `
          <div class="form-container" style="text-align: center; padding: 4rem 2rem;">
            <h2>Authentication Required</h2>
            <p style="color: var(--text-muted); margin: 1rem 0 2rem;">You must be logged in to report a lost or found item.</p>
            <button class="btn-primary" style="margin: 0 auto;" onclick="app.openLoginModal()">
              <i data-lucide="log-in" class="btn-icon"></i> Login to Continue
            </button>
          </div>
        `;
    }

    return `
      <div class="form-container">
        <h2>Report an Item</h2>
        <p style="color: var(--text-muted); margin-bottom: 2rem;">Fill in the details below to post a listing as ${this.currentUser.name}.</p>
        
        <form onsubmit="app.handleSubmit(event)">
          <div class="form-group">
            <label class="form-label">Type</label>
            <select name="type" class="form-select" required>
              <option value="lost">I Lost It</option>
              <option value="found">I Found It</option>
            </select>
          </div>

          <div class="form-group">
            <label class="form-label">Item Name</label>
            <input type="text" name="title" class="form-input" placeholder="e.g. Blue Hoodie" required>
          </div>

          <div class="form-group">
            <label class="form-label">Description</label>
            <textarea name="description" class="form-textarea" rows="4" placeholder="Describe the item..." required></textarea>
          </div>

          <div class="form-group">
            <label class="form-label">Location</label>
            <input type="text" name="location" class="form-input" placeholder="e.g. Student Center" required>
          </div>
          
           <div class="form-group">
            <label class="form-label">Contact Email</label>
            <input type="email" name="contact" class="form-input" value="${this.currentUser.email}" required>
          </div>

          <div class="form-group">
            <label class="form-label">Phone Number</label>
            <input type="tel" name="phone" class="form-input" placeholder="(555) 555-5555" value="${this.currentUser.phone || ''}" required>
          </div>

          <div class="form-group">
            <label class="form-label">Image URL (Optional)</label>
            <input type="url" name="image" class="form-input" placeholder="https://...">
          </div>

          <button type="submit" class="btn-primary" style="width: 100%; justify-content: center; margin-top: 1rem;">
            Submit Report
          </button>
        </form>
      </div>
    `;
  }

  // -- Components --

  cardComponent(item) {
    const badgeClass = item.type === 'lost' ? 'lost' : 'found';
    const fallbackImage = 'https://images.unsplash.com/photo-1557683316-973673baf926?w=500&auto=format&fit=crop&q=60';

    // Escape quotes for onclick handler
    const itemStr = JSON.stringify(item).replace(/"/g, '&quot;');

    return `
      <div class="card" onclick="app.openModal(${itemStr})">
        <img src="${item.image || fallbackImage}" class="card-image" alt="${item.title}" onerror="this.src='${fallbackImage}'">
        <div class="card-body">
          <div class="card-title">
            ${item.title}
            <span class="badge ${badgeClass}">${item.type.toUpperCase()}</span>
          </div>
          <div class="card-info">
            <i data-lucide="map-pin" style="width: 16px;"></i> ${item.location}
          </div>
          <div class="card-info">
            <i data-lucide="calendar" style="width: 16px;"></i> ${item.date}
          </div>
        </div>
      </div>
    `;
  }

  // -- Actions --

  filterListings(query) {
    const grid = document.getElementById('listings-grid');
    const filtered = this.items.filter(item =>
      item.title.toLowerCase().includes(query.toLowerCase()) ||
      item.description.toLowerCase().includes(query.toLowerCase())
    );
    grid.innerHTML = filtered.map(item => this.cardComponent(item)).join('');
    lucide.createIcons();
  }

  handleSubmit(e) {
    e.preventDefault();
    const formData = new FormData(e.target);
    const newItem = {
      id: Date.now().toString(),
      type: formData.get('type'),
      title: formData.get('title'),
      description: formData.get('description'),
      location: formData.get('location'),
      contact: formData.get('contact'),
      phone: formData.get('phone'),
      date: new Date().toISOString().split('T')[0],
      image: formData.get('image')
    };

    this.saveItem(newItem);

    // Smart Match Notification
    const matches = this.findSimilarItems(newItem);
    if (matches.length > 0) {
        // Delay slighty so the user sees the routing finish first
        setTimeout(() => {
            const oppositeType = newItem.type === 'lost' ? 'Found' : 'Lost';
            this.showNotification(
                'Potential Match Found!', 
                `We noticed ${matches.length} similar item(s) already reported as ${oppositeType}. Check the Browse page!`,
                'warning',
                8000
            );
        }, 800);
    } else {
        setTimeout(() => {
            this.showNotification('Report Success', 'Your item report has been publicly posted.', 'success');
        }, 500);
    }
  }

  // -- Smart Matching & Notifications --

  findSimilarItems(newItem) {
      // Look for items of the OPPOSITE type
      const targetType = newItem.type === 'lost' ? 'found' : 'lost';
      const existingItems = this.items.filter(item => item.type === targetType && item.id !== newItem.id);

      // Simple keyword extraction (words > 3 chars)
      const extractKeywords = (text) => {
          return text.toLowerCase()
                     .replace(/[^\w\s]/gi, '')
                     .split(/\s+/)
                     .filter(word => word.length > 3);
      };

      const newKeywords = new Set([
          ...extractKeywords(newItem.title),
          ...extractKeywords(newItem.description)
      ]);

      const matches = existingItems.filter(item => {
          const itemKeywords = [
              ...extractKeywords(item.title),
              ...extractKeywords(item.description)
          ];
          
          // Count intersections
          let matchCount = 0;
          for (let kw of itemKeywords) {
              if (newKeywords.has(kw)) matchCount++;
          }
          
          // Consider it a match if they share at least 2 significant keywords
          return matchCount >= 2;
      });

      return matches;
  }

  showNotification(title, message, type = 'primary', duration = 5000) {
      const container = document.getElementById('toast-container');
      if (!container) return;

      const toastId = 'toast_' + Date.now();
      const toast = document.createElement('div');
      toast.className = `toast ${type}`;
      toast.id = toastId;

      // Icon determination
      let icon = 'info';
      if (type === 'success') icon = 'check-circle';
      if (type === 'warning') icon = 'alert-triangle';

      toast.innerHTML = `
          <div style="padding-top: 2px;">
              <i data-lucide="${icon}" style="width: 20px; color: var(--accent-${type === 'warning' ? 'warning' : type === 'success' ? 'success' : 'primary'})"></i>
          </div>
          <div class="toast-content">
              <div class="toast-title">${title}</div>
              <div class="toast-message">${message}</div>
          </div>
          <button class="toast-close" onclick="app.closeNotification('${toastId}')">
              <i data-lucide="x" style="width: 16px;"></i>
          </button>
      `;

      container.appendChild(toast);
      lucide.createIcons();

      // Auto dismiss
      setTimeout(() => {
          this.closeNotification(toastId);
      }, duration);
  }

  closeNotification(id) {
      const toast = document.getElementById(id);
      if (toast) {
          toast.style.animation = 'slideOutToRight 0.4s forwards';
          setTimeout(() => {
              if (toast.parentElement) toast.remove();
          }, 400);
      }
  }

  openModal(item) {
    const modal = document.getElementById('modal-container');
    const badgeClass = item.type === 'lost' ? 'lost' : 'found';

    modal.innerHTML = `
      <div class="modal-content">
        <button class="close-modal" onclick="app.closeModal()">
          <i data-lucide="x"></i>
        </button>
        <span class="badge ${badgeClass}" style="margin-bottom: 1rem; display: inline-block;">${item.type.toUpperCase()}</span>
        <h2>${item.title}</h2>
        <div style="color: var(--text-muted); margin: 0.5rem 0 1.5rem;">
          <i data-lucide="map-pin" style="width: 16px; display: inline; margin-right: 5px;"></i> ${item.location} • 
          <i data-lucide="calendar" style="width: 16px; display: inline; margin-right: 5px; margin-left: 10px;"></i> ${item.date}
          ${item.phone ? `<br><i data-lucide="phone" style="width: 16px; display: inline; margin-right: 5px; margin-top: 5px;"></i> ${item.phone}` : ''}
        </div>
        
        <img src="${item.image || 'https://images.unsplash.com/photo-1557683316-973673baf926?w=500'}" 
             style="width: 100%; height: 250px; object-fit: cover; border-radius: var(--radius-md); margin-bottom: 1.5rem;">
        
        <p style="line-height: 1.6; margin-bottom: 2rem;">${item.description}</p>
        
        <div style="display: flex; gap: 1rem;">
          <button class="btn-primary" style="flex: 1; justify-content: center;" onclick="app.closeModal(); app.navigate('report');">
            ${item.type === 'lost' ? 'I Found This' : 'This is Mine'}
          </button>
        </div>
      </div>
    `;

    modal.classList.remove('hidden');
    lucide.createIcons();
  }

  closeModal() {
    document.getElementById('modal-container').classList.add('hidden');
  }

  // -- Auth Modals & Actions --

  openLoginModal() {
    const modal = document.getElementById('modal-container');
    modal.innerHTML = `
      <div class="modal-content auth-modal">
        <button class="close-modal" onclick="app.closeModal()"><i data-lucide="x"></i></button>
        <div style="text-align: center; margin-bottom: 2rem;">
            <h2>Welcome Back</h2>
            <p style="color: var(--text-muted); margin-top: 0.5rem;">Enter your details to login.</p>
        </div>
        
        <form onsubmit="app.handleLogin(event)">
          <div class="form-group">
            <label class="form-label">Email</label>
            <input type="email" name="email" class="form-input" placeholder="student@campus.edu" required>
          </div>
          <div class="form-group">
            <label class="form-label">Password</label>
            <input type="password" name="password" class="form-input" placeholder="••••••••" required>
          </div>
          <button type="submit" class="btn-primary" style="width: 100%; justify-content: center; margin-top: 1rem;">
            Login
          </button>
        </form>
        <p style="text-align: center; margin-top: 1.5rem; color: var(--text-muted);">
            Don't have an account? <a href="#" onclick="app.openRegisterModal(); return false;" class="text-accent">Sign up</a>
        </p>
      </div>
    `;
    modal.classList.remove('hidden');
    lucide.createIcons();
  }

  openRegisterModal() {
    const modal = document.getElementById('modal-container');
    modal.innerHTML = `
      <div class="modal-content auth-modal">
        <button class="close-modal" onclick="app.closeModal()"><i data-lucide="x"></i></button>
        <div style="text-align: center; margin-bottom: 2rem;">
            <h2>Create Account</h2>
            <p style="color: var(--text-muted); margin-top: 0.5rem;">Join the CampusFind community.</p>
        </div>
        
        <form onsubmit="app.handleRegister(event)">
          <div class="form-group">
            <label class="form-label">Full Name</label>
            <input type="text" name="name" class="form-input" placeholder="John Doe" required>
          </div>
          <div class="form-group">
            <label class="form-label">Email</label>
            <input type="email" name="email" class="form-input" placeholder="student@campus.edu" required>
          </div>
          <div class="form-group">
            <label class="form-label">Password</label>
            <input type="password" name="password" class="form-input" placeholder="••••••••" required>
          </div>
          <button type="submit" class="btn-primary" style="width: 100%; justify-content: center; margin-top: 1rem;">
            Create Account
          </button>
        </form>
        <p style="text-align: center; margin-top: 1.5rem; color: var(--text-muted);">
            Already have an account? <a href="#" onclick="app.openLoginModal(); return false;" class="text-accent">Login</a>
        </p>
      </div>
    `;
    modal.classList.remove('hidden');
    lucide.createIcons();
  }

  handleLogin(e) {
    e.preventDefault();
    const formData = new FormData(e.target);
    const email = formData.get('email');
    
    // Simulate API delay
    const btn = e.target.querySelector('button[type="submit"]');
    const originalText = btn.innerHTML;
    btn.innerHTML = 'Connecting...';
    btn.disabled = true;

    setTimeout(() => {
        // Mock simple auth - accept any email for demo
        this.currentUser = {
            id: 'usr_' + Date.now(),
            name: email.split('@')[0], // Extract name from email
            email: email
        };
        localStorage.setItem('campus_user', JSON.stringify(this.currentUser));
        
        this.closeModal();
        this.renderNavbar();
        if (this.currentRoute === 'report') this.render(); // Reload report view if there
    }, 800);
  }

  handleRegister(e) {
    e.preventDefault();
    const formData = new FormData(e.target);
    const name = formData.get('name');
    const email = formData.get('email');
    
    const btn = e.target.querySelector('button[type="submit"]');
    btn.innerHTML = 'Creating...';
    btn.disabled = true;

    setTimeout(() => {
        this.currentUser = {
            id: 'usr_' + Date.now(),
            name: name,
            email: email
        };
        localStorage.setItem('campus_user', JSON.stringify(this.currentUser));
        
        this.closeModal();
        this.renderNavbar();
        if (this.currentRoute === 'report') this.render();
    }, 800);
  }

  logout() {
      this.currentUser = null;
      localStorage.removeItem('campus_user');
      this.renderNavbar();
      if (this.currentRoute === 'report') {
          // Kick them out of protected route
          this.navigate('home');
      }
  }

  // -- Profile Management --

  openProfileModal() {
      if (!this.currentUser) return;

      const modal = document.getElementById('modal-container');
      modal.innerHTML = `
        <div class="modal-content auth-modal">
          <button class="close-modal" onclick="app.closeModal()"><i data-lucide="x"></i></button>
          <div style="text-align: center; margin-bottom: 2rem;">
              <h2>Edit Profile</h2>
              <p style="color: var(--text-muted); margin-top: 0.5rem;">Update your student information.</p>
          </div>
          
          <form onsubmit="app.handleProfileUpdate(event)">
            <div class="form-group">
              <label class="form-label">Full Name</label>
              <input type="text" name="name" class="form-input" value="${this.currentUser.name}" required>
            </div>
            <div class="form-group">
              <label class="form-label">Email</label>
              <input type="email" name="email" class="form-input" value="${this.currentUser.email}" required>
            </div>
            <div class="form-group">
              <label class="form-label">Phone Number</label>
              <input type="tel" name="phone" class="form-input" placeholder="(555) 555-5555" value="${this.currentUser.phone || ''}">
            </div>
            <div class="form-group">
              <label class="form-label">Profile Photo URL</label>
              <input type="url" name="avatar" class="form-input" placeholder="https://..." value="${this.currentUser.avatar || ''}">
            </div>
            <button type="submit" class="btn-primary" style="width: 100%; justify-content: center; margin-top: 1rem;">
              Save Changes
            </button>
          </form>
        </div>
      `;
      modal.classList.remove('hidden');
      lucide.createIcons();
  }

  handleProfileUpdate(e) {
      e.preventDefault();
      const formData = new FormData(e.target);
      
      const btn = e.target.querySelector('button[type="submit"]');
      btn.innerHTML = 'Saving...';
      btn.disabled = true;

      setTimeout(() => {
          this.currentUser = {
              ...this.currentUser,
              name: formData.get('name'),
              email: formData.get('email'),
              phone: formData.get('phone'),
              avatar: formData.get('avatar')
          };
          localStorage.setItem('campus_user', JSON.stringify(this.currentUser));
          
          this.closeModal();
          this.renderNavbar();
          this.showNotification('Profile Updated', 'Your profile information has been saved successfully.', 'success');
      }, 500);
  }

  // -- Render --
  renderNavbar() {
     const authContainer = document.getElementById('auth-nav-container');
     if (!authContainer) return;

     if (this.currentUser) {
         let avatarHTML = `
            <div class="avatar" style="width: 32px; height: 32px; border-radius: 50%; background: var(--accent-primary); color: white; display: flex; align-items: center; justify-content: center; font-size: 0.8rem; font-weight: 700;">
                ${this.currentUser.name.charAt(0).toUpperCase()}
            </div>
         `;
         if (this.currentUser.avatar) {
             avatarHTML = `<img src="${this.currentUser.avatar}" alt="Avatar" style="width: 32px; height: 32px; border-radius: 50%; object-fit: cover;">`;
         }

         authContainer.innerHTML = `
            <div class="user-profile" style="display: flex; align-items: center; gap: 0.5rem; color: var(--text-main); font-weight: 500;">
                ${avatarHTML}
                <button class="nav-btn" onclick="app.openProfileModal()" style="font-weight: bold;">${this.currentUser.name}</button>
                <button class="nav-btn" onclick="app.logout()" title="Logout" style="margin-left: 0.5rem; padding: 0.2rem;">
                    <i data-lucide="log-out" style="width: 18px;"></i>
                </button>
            </div>
         `;
     } else {
         authContainer.innerHTML = `
            <button class="nav-btn" onclick="app.openLoginModal()">Login</button>
            <button class="btn-primary" onclick="app.openRegisterModal()" style="padding: 0.5rem 1rem;">Sign Up</button>
         `;
     }
     lucide.createIcons();
  }

  render() {
    if (this.currentRoute === 'home') {
      this.root.innerHTML = this.homeView();
    } else if (this.currentRoute === 'report') {
      this.root.innerHTML = this.reportView();
    } else if (this.currentRoute === 'listings') {
      this.root.innerHTML = this.listingsView();
    }

    // Refresh icons and navbar
    this.renderNavbar();
    lucide.createIcons();
  }
}

// Initialize App
const app = new App();
app.render();
