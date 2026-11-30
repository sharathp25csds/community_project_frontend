/**
 * FraudGuard AI - Shared Footer Component
 * Clean prototype footer.
 */

const Footer = {
  render(mountId = 'footer-mount') {
    const container = document.getElementById(mountId);
    if (!container) return;

    const currentPath = window.location.pathname.replace(/\\/g, '/');
    let basePath = './';
    if (currentPath.includes('/pages/')) {
      basePath = '../';
    }

    container.innerHTML = `
      <footer class="site-footer">
        <div class="app-container">
          <div class="footer-grid">
            <!-- Brand Info -->
            <div class="footer-brand">
              <a href="${basePath}index.html" class="brand-logo">
                <div class="brand-icon">
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2">
                    <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
                    <path d="m9 12 2 2 4-4"/>
                  </svg>
                </div>
                <span>FraudGuard<span class="gradient-text-cyan">AI</span></span>
              </a>
              <p>
                AI-Powered Scam and Phishing Detection Prototype featuring eight dedicated scanner modules. Runs locally without external database servers.
              </p>
              <div style="margin-top: 14px;">
                <span class="system-status-pill">
                  <span class="status-dot-pulse"></span>
                  Local Prototype Active (No Registration Required)
                </span>
              </div>
            </div>

            <!-- Detection Tools -->
            <div>
              <div class="footer-col-title">Detection Scanners</div>
              <ul class="footer-links">
                <li><a href="${basePath}pages/url-scanner.html">Phishing URL Detector</a></li>
                <li><a href="${basePath}pages/scam-category.html">Scam Category Classifier</a></li>
                <li><a href="${basePath}pages/screenshot.html">Screenshot Scam Detector</a></li>
                <li><a href="${basePath}pages/qr.html">QR Code Phishing Detector</a></li>
                <li><a href="${basePath}pages/attachment.html">Attachment Security Analyzer</a></li>
                <li><a href="${basePath}pages/report-text.html">Scam Report Classifier</a></li>
                <li><a href="${basePath}pages/sms-scanner.html">SMS Scam Detector (Reserved)</a></li>
                <li><a href="${basePath}pages/email-scanner.html">Email Phishing Detector (Reserved)</a></li>
              </ul>
            </div>

            <!-- Project Specifications -->
            <div>
              <div class="footer-col-title">Architecture</div>
              <ul class="footer-links">
                <li><span style="color:var(--text-muted); font-size:0.85rem;">Frontend: HTML5 / CSS3 / Vanilla JS</span></li>
                <li><span style="color:var(--text-muted); font-size:0.85rem;">Backend: Node.js / Express (Port 5000)</span></li>
                <li><span style="color:var(--text-muted); font-size:0.85rem;">ML Service: Python / FastAPI (Port 8000)</span></li>
                <li><span style="color:var(--text-muted); font-size:0.85rem;">Storage: Local JSON Files Only (No DB)</span></li>
              </ul>
            </div>
          </div>

          <div class="footer-bottom">
            <div>
              &copy; ${new Date().getFullYear()} FraudGuard AI — Academic Scam & Phishing Detection Prototype.
            </div>
            <div style="display:flex; align-items:center; gap: 16px;">
              <span style="color: var(--text-dim); font-size:0.775rem;">Privacy-First • No Tracking • No Database</span>
            </div>
          </div>
        </div>
      </footer>
    `;
  }
};
