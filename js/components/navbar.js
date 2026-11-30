/**
 * FraudGuard AI - Shared Cybersecurity Navigation Sidebar Component
 * Features:
 * - Permanent 8-module left sidebar with exact specification hierarchy
 * - Active page detection and highlighting
 * - Real-time system health checks (ML Service & Express Backend)
 * - Full responsive support (mobile hamburger drawer, overlay backdrop, Escape key handling)
 * - Independent scrolling on small viewports
 */

const Navbar = {
  healthInterval: null,

  render(mountId = 'navbar-mount') {
    const container = document.getElementById(mountId);
    if (!container) return;

    // Determine current path depth for relative links
    const currentPath = window.location.pathname.replace(/\\/g, '/');
    const isSubpage = currentPath.includes('/pages/');
    const basePath = isSubpage ? '../' : './';

    // Active state checks
    const isHome = !isSubpage && (currentPath.endsWith('index.html') || currentPath.endsWith('/') || currentPath.endsWith('frontend/'));
    const isSms = currentPath.includes('sms-scanner.html');
    const isEmail = currentPath.includes('email-scanner.html');
    const isUrl = currentPath.includes('url-scanner.html');
    const isCategory = currentPath.includes('scam-category.html');
    const isScreenshot = currentPath.includes('screenshot.html');
    const isQr = currentPath.includes('qr.html');
    const isAttachment = currentPath.includes('attachment.html');
    const isReport = currentPath.includes('report-text.html');

    container.innerHTML = `
      <!-- Mobile Top Bar with Hamburger -->
      <header class="mobile-top-bar" aria-label="Mobile Navigation Bar">
        <a href="${basePath}index.html" class="mobile-brand-logo">
          <div class="brand-icon-sm">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
              <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
              <path d="m9 12 2 2 4-4"/>
            </svg>
          </div>
          <span>FraudGuard<strong>AI</strong></span>
          <span class="brand-badge-mini">PROTOTYPE</span>
        </a>
        <button id="sidebar-toggle-btn" class="sidebar-hamburger" aria-label="Open Navigation Menu" aria-expanded="false" aria-controls="site-sidebar">
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <line x1="3" y1="12" x2="21" y2="12"></line>
            <line x1="3" y1="6" x2="21" y2="6"></line>
            <line x1="3" y1="18" x2="21" y2="18"></line>
          </svg>
        </button>
      </header>

      <!-- Sidebar Backdrop for Mobile -->
      <div id="sidebar-backdrop" class="sidebar-backdrop" aria-hidden="true"></div>

      <!-- Main Cybersecurity Left Sidebar -->
      <aside id="site-sidebar" class="site-sidebar" aria-label="Primary Navigation">
        <div class="sidebar-inner">
          
          <!-- Brand Header -->
          <div class="sidebar-brand-header">
            <a href="${basePath}index.html" class="sidebar-brand" aria-label="FraudGuard AI Homepage">
              <div class="brand-icon">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
                  <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
                  <path d="m9 12 2 2 4-4"/>
                </svg>
              </div>
              <div class="brand-text-group">
                <span class="brand-title">FRAUDGUARD <span class="brand-accent">AI</span></span>
                <span class="brand-badge">PROTOTYPE</span>
              </div>
            </a>
            <button id="sidebar-close-btn" class="sidebar-close-btn" aria-label="Close Navigation Menu">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <line x1="18" y1="6" x2="6" y2="18"></line>
                <line x1="6" y1="6" x2="18" y2="18"></line>
              </svg>
            </button>
          </div>

          <!-- Navigation Groups (Independent Scrollable Container) -->
          <nav class="sidebar-nav-container" aria-label="Navigation Links">
            
            <!-- SECTION 1: MAIN MENU -->
            <div class="nav-group">
              <span class="nav-group-title">MAIN MENU</span>
              <ul class="nav-list">
                <li>
                  <a href="${basePath}index.html" class="nav-item ${isHome ? 'active' : ''}">
                    <span class="nav-icon">
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                        <path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>
                        <polyline points="9 22 9 12 15 12 15 22"/>
                      </svg>
                    </span>
                    <span class="nav-label">Home</span>
                  </a>
                </li>
              </ul>
            </div>

            <!-- SECTION 2: AI DETECTION TOOLS -->
            <div class="nav-group">
              <span class="nav-group-title">AI DETECTION TOOLS</span>
              <ul class="nav-list">
                
                <!-- 01 SMS -->
                <li>
                  <a href="${basePath}pages/sms-scanner.html" class="nav-item ${isSms ? 'active' : ''}">
                    <span class="nav-prefix">01</span>
                    <span class="nav-icon">
                      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                        <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>
                      </svg>
                    </span>
                    <span class="nav-label">SMS &amp; Text Scam</span>
                  </a>
                </li>

                <!-- 02 Email -->
                <li>
                  <a href="${basePath}pages/email-scanner.html" class="nav-item ${isEmail ? 'active' : ''}">
                    <span class="nav-prefix">02</span>
                    <span class="nav-icon">
                      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                        <rect width="20" height="16" x="2" y="4" rx="2"/>
                        <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/>
                      </svg>
                    </span>
                    <span class="nav-label">Email Phishing</span>
                  </a>
                </li>

                <!-- 03 URL -->
                <li>
                  <a href="${basePath}pages/url-scanner.html" class="nav-item ${isUrl ? 'active' : ''}">
                    <span class="nav-prefix">03</span>
                    <span class="nav-icon">
                      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                        <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/>
                        <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/>
                      </svg>
                    </span>
                    <span class="nav-label">Phishing URL</span>
                  </a>
                </li>

                <!-- 04 Scam Category -->
                <li>
                  <a href="${basePath}pages/scam-category.html" class="nav-item ${isCategory ? 'active' : ''}">
                    <span class="nav-prefix">04</span>
                    <span class="nav-icon">
                      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                        <rect x="3" y="3" width="7" height="7"/>
                        <rect x="14" y="3" width="7" height="7"/>
                        <rect x="14" y="14" width="7" height="7"/>
                        <rect x="3" y="14" width="7" height="7"/>
                      </svg>
                    </span>
                    <span class="nav-label">Scam Category</span>
                  </a>
                </li>

                <!-- 05 Screenshot -->
                <li>
                  <a href="${basePath}pages/screenshot.html" class="nav-item ${isScreenshot ? 'active' : ''}">
                    <span class="nav-prefix">05</span>
                    <span class="nav-icon">
                      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                        <rect width="18" height="18" x="3" y="3" rx="2" ry="2"/>
                        <circle cx="9" cy="9" r="2"/>
                        <path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21"/>
                      </svg>
                    </span>
                    <span class="nav-label">Screenshot Scanner</span>
                  </a>
                </li>

                <!-- 06 QR Code -->
                <li>
                  <a href="${basePath}pages/qr.html" class="nav-item ${isQr ? 'active' : ''}">
                    <span class="nav-prefix">06</span>
                    <span class="nav-icon">
                      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                        <rect x="3" y="3" width="7" height="7"/>
                        <rect x="14" y="3" width="7" height="7"/>
                        <rect x="3" y="14" width="7" height="7"/>
                        <path d="M14 14h3v3h-3z"/>
                        <path d="M20 14v3"/>
                        <path d="M14 20h6"/>
                      </svg>
                    </span>
                    <span class="nav-label">QR Code Scanner</span>
                  </a>
                </li>

                <!-- 07 Attachment -->
                <li>
                  <a href="${basePath}pages/attachment.html" class="nav-item ${isAttachment ? 'active' : ''}">
                    <span class="nav-prefix">07</span>
                    <span class="nav-icon">
                      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                        <path d="m21.44 11.05-9.19 9.19a6 6 0 0 1-8.49-8.49l8.57-8.57A4 4 0 1 1 18 8.84l-8.59 8.57a2 2 0 0 1-2.83-2.83l8.49-8.48"/>
                      </svg>
                    </span>
                    <span class="nav-label">Attachment Scanner</span>
                  </a>
                </li>

                <!-- 08 Scam Report -->
                <li>
                  <a href="${basePath}pages/report-text.html" class="nav-item ${isReport ? 'active' : ''}">
                    <span class="nav-prefix">08</span>
                    <span class="nav-icon">
                      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                        <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
                        <polyline points="14 2 14 8 20 8"/>
                        <line x1="16" y1="13" x2="8" y2="13"/>
                        <line x1="16" y1="17" x2="8" y2="17"/>
                        <polyline points="10 9 9 9 8 9"/>
                      </svg>
                    </span>
                    <span class="nav-label">Scam Report Scanner</span>
                  </a>
                </li>

              </ul>
            </div>

          </nav>

          <!-- SECTION 3: SYSTEM STATUS (Pinned at bottom) -->
          <div class="sidebar-status-box">
            <span class="nav-group-title status-title">SYSTEM STATUS</span>
            <div class="status-rows">
              
              <!-- ML Service Status -->
              <div class="status-row" id="sidebar-ml-status-row">
                <div class="status-info">
                  <span class="status-dot status-checking" id="sidebar-ml-dot"></span>
                  <span class="status-name">ML Service</span>
                </div>
                <span class="status-badge status-badge-checking" id="sidebar-ml-badge">Checking...</span>
              </div>

              <!-- Backend Status -->
              <div class="status-row" id="sidebar-backend-status-row">
                <div class="status-info">
                  <span class="status-dot status-checking" id="sidebar-backend-dot"></span>
                  <span class="status-name">Backend</span>
                </div>
                <span class="status-badge status-badge-checking" id="sidebar-backend-badge">Checking...</span>
              </div>

            </div>
          </div>

        </div>
      </aside>
    `;

    // Initialize sidebar event listeners and status polling
    this.initSidebarEvents();
    this.startHealthPolling();
  },

  initSidebarEvents() {
    const sidebar = document.getElementById('site-sidebar');
    const backdrop = document.getElementById('sidebar-backdrop');
    const toggleBtn = document.getElementById('sidebar-toggle-btn');
    const closeBtn = document.getElementById('sidebar-close-btn');

    if (!sidebar) return;

    const openSidebar = () => {
      sidebar.classList.add('open');
      if (backdrop) backdrop.classList.add('visible');
      if (toggleBtn) toggleBtn.setAttribute('aria-expanded', 'true');
      document.body.style.overflow = 'hidden';
    };

    const closeSidebar = () => {
      sidebar.classList.remove('open');
      if (backdrop) backdrop.classList.remove('visible');
      if (toggleBtn) toggleBtn.setAttribute('aria-expanded', 'false');
      document.body.style.overflow = '';
    };

    if (toggleBtn) toggleBtn.addEventListener('click', openSidebar);
    if (closeBtn) closeBtn.addEventListener('click', closeSidebar);
    if (backdrop) backdrop.addEventListener('click', closeSidebar);

    // Close on mobile nav click
    const navLinks = sidebar.querySelectorAll('.nav-item');
    navLinks.forEach(link => {
      link.addEventListener('click', () => {
        if (window.innerWidth <= 1024) {
          closeSidebar();
        }
      });
    });

    // Close on Escape key press
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && sidebar.classList.contains('open')) {
        closeSidebar();
      }
    });
  },

  async checkHealth() {
    // 1. Check Backend Health
    const backendDot = document.getElementById('sidebar-backend-dot');
    const backendBadge = document.getElementById('sidebar-backend-badge');

    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 4000);
      const res = await fetch('/api/health', { signal: controller.signal });
      clearTimeout(timeoutId);

      if (res.ok) {
        if (backendDot) {
          backendDot.className = 'status-dot status-online';
        }
        if (backendBadge) {
          backendBadge.className = 'status-badge status-badge-online';
          backendBadge.textContent = 'Online';
        }
      } else {
        throw new Error('Non-200 status');
      }
    } catch {
      if (backendDot) {
        backendDot.className = 'status-dot status-offline';
      }
      if (backendBadge) {
        backendBadge.className = 'status-badge status-badge-offline';
        backendBadge.textContent = 'Offline';
      }
    }

    // 2. Check ML Service Health
    const mlDot = document.getElementById('sidebar-ml-dot');
    const mlBadge = document.getElementById('sidebar-ml-badge');

    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 4000);
      const res = await fetch('/api/ml/health', { signal: controller.signal });
      clearTimeout(timeoutId);

      if (res.ok) {
        const data = await res.json();
        const isOnline = data && (data.success !== false) && (!data.data || data.data.online !== false);
        if (isOnline) {
          if (mlDot) {
            mlDot.className = 'status-dot status-online';
          }
          if (mlBadge) {
            mlBadge.className = 'status-badge status-badge-online';
            mlBadge.textContent = 'Online';
          }
        } else {
          throw new Error('ML offline flag');
        }
      } else {
        throw new Error('Non-200 status');
      }
    } catch {
      if (mlDot) {
        mlDot.className = 'status-dot status-offline';
      }
      if (mlBadge) {
        mlBadge.className = 'status-badge status-badge-offline';
        mlBadge.textContent = 'Offline';
      }
    }
  },

  startHealthPolling() {
    if (this.healthInterval) {
      clearInterval(this.healthInterval);
    }
    // Check immediately
    this.checkHealth();
    // Poll every 15 seconds
    this.healthInterval = setInterval(() => this.checkHealth(), 15000);
  }
};
