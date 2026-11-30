/**
 * FraudGuard AI - Screenshot Scam Detection Controller
 *
 * Strict ML Compliance:
 *  - No fabricated ML predictions, confidence scores, or fake risk levels.
 *  - Keyword matching is clearly labeled as rule-based heuristic, NOT ML.
 *  - Gemini explanations are labeled as AI-generated guidance, not ML classification.
 *  - Local rule-based risk remains available when the ML service is offline.
 *  - Category match scores are not presented as fraud probabilities.
 */

document.addEventListener('DOMContentLoaded', () => {
  Navbar.render('navbar-mount');
  if (typeof Footer !== 'undefined') Footer.render('footer-mount');

  ScreenshotController.init();
});

const ScreenshotController = {
  selectedFile: null,
  extractedText: '',
  analysisVersion: 0,
  activeRequestController: null,

  init() {
    this.cacheElements();
    this.bindEvents();
  },

  cacheElements() {
    this.dropZone = document.getElementById('drop-zone');
    this.fileInput = document.getElementById('file-input');
    this.previewCard = document.getElementById('preview-card');
    this.previewImage = document.getElementById('preview-image');
    this.previewName = document.getElementById('preview-name');
    this.previewSpecs = document.getElementById('preview-specs');
    this.btnRemove = document.getElementById('btn-remove-image');
    this.btnAnalyze = document.getElementById('btn-analyze');

    // Scanning state
    this.scanningState = document.getElementById('scanning-state');
    this.scannerStepTitle = document.getElementById('scanner-step-title');
    this.scannerStepSub = document.getElementById('scanner-step-sub');
    this.scannerProgressFill = document.getElementById('scanner-progress-fill');

    // Results
    this.resultsEmpty = document.getElementById('results-empty');
    this.resultsEmptyTitle = document.getElementById('results-empty-title');
    this.resultsEmptyMessage = document.getElementById('results-empty-message');
    this.resultsContent = document.getElementById('results-content');
    this.statusBanner = document.getElementById('status-banner');
    this.resStatusText = document.getElementById('res-status-text');
    this.resMlPill = document.getElementById('res-ml-pill');
    this.resMlText = document.getElementById('res-ml-text');
    this.resRiskLevel = document.getElementById('res-risk-level');
    this.resCategory = document.getElementById('res-category');
    this.resConfidence = document.getElementById('res-confidence');
    this.ocrTextBox = document.getElementById('ocr-text-box');
    this.ocrCharCount = document.getElementById('ocr-char-count');
    this.ocrConfidence = document.getElementById('ocr-confidence');
    this.ocrLimitations = document.getElementById('ocr-limitations');
    this.ruleRiskLevel = document.getElementById('rule-risk-level');
    this.ruleRiskExplanation = document.getElementById('rule-risk-explanation');
    this.ruleRiskEvidence = document.getElementById('rule-risk-evidence');
    this.urlAnalysisSummary = document.getElementById('url-analysis-summary');
    this.urlAnalysisList = document.getElementById('url-analysis-list');
    this.mlCategoryPill = document.getElementById('ml-category-pill');
    this.mlCategoryCandidate = document.getElementById('ml-category-candidate');
    this.aiAdviceStatus = document.getElementById('ai-advice-status');
    this.btnCopyOcr = document.getElementById('btn-copy-ocr');
    this.keywordChipsContainer = document.getElementById('keyword-chips-container');
    this.keywordCountBadge = document.getElementById('keyword-count-badge');
    this.aiAdviceContainer = document.getElementById('ai-advice-container');
    this.aiAdviceText = document.getElementById('ai-advice-text');
    this.safetyList = document.getElementById('safety-list');
  },

  bindEvents() {
    // Drag and drop
    this.dropZone.addEventListener('dragover', (e) => {
      e.preventDefault();
      e.stopPropagation();
      this.dropZone.classList.add('drag-active');
    });

    this.dropZone.addEventListener('dragleave', (e) => {
      e.preventDefault();
      e.stopPropagation();
      this.dropZone.classList.remove('drag-active');
    });

    this.dropZone.addEventListener('drop', (e) => {
      e.preventDefault();
      e.stopPropagation();
      this.dropZone.classList.remove('drag-active');
      if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
        this.handleFileSelect(e.dataTransfer.files[0]);
      }
    });

    // Click on drop zone triggers file input
    this.dropZone.addEventListener('click', (e) => {
      if (e.target === this.fileInput) return;
      this.fileInput.click();
    });

    this.dropZone.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        this.fileInput.click();
      }
    });

    // File input change
    this.fileInput.addEventListener('change', () => {
      if (this.fileInput.files && this.fileInput.files.length > 0) {
        this.handleFileSelect(this.fileInput.files[0]);
      }
    });

    // Remove image
    this.btnRemove.addEventListener('click', () => {
      this.clearSelection();
    });

    // Analyze button
    this.btnAnalyze.addEventListener('click', () => {
      this.analyzeScreenshot();
    });

    // Copy OCR text
    this.btnCopyOcr.addEventListener('click', () => {
      this.copyOcrText();
    });

  },

  // ── File Selection & Validation ────────────────────────────────────────

  handleFileSelect(file) {
    const allowedTypes = ['image/png', 'image/jpeg', 'image/jpg', 'image/webp'];
    const allowedExts = ['.png', '.jpg', '.jpeg', '.webp'];
    const maxSize = 10 * 1024 * 1024; // 10 MB

    const ext = '.' + file.name.split('.').pop().toLowerCase();

    if (!allowedTypes.includes(file.type) && !allowedExts.includes(ext)) {
      if (typeof Toast !== 'undefined') {
        Toast.error('Invalid Format', 'Please upload a PNG, JPG, JPEG, or WEBP image.');
      } else {
        alert('Invalid format. Please upload a PNG, JPG, JPEG, or WEBP image.');
      }
      return;
    }

    if (file.size > maxSize) {
      if (typeof Toast !== 'undefined') {
        Toast.error('File Too Large', 'Maximum upload size is 10 MB.');
      } else {
        alert('File too large. Maximum upload size is 10 MB.');
      }
      return;
    }

    this.selectedFile = file;
    this.resetAnalysisState();
    this.showPreview(file);
    this.btnAnalyze.disabled = false;
  },

  showPreview(file) {
    const reader = new FileReader();
    reader.onload = (e) => {
      this.previewImage.src = e.target.result;

      // Get image dimensions
      const img = new Image();
      img.onload = () => {
        const sizeKB = (file.size / 1024).toFixed(1);
        const sizeLabel = file.size >= 1024 * 1024
          ? `${(file.size / (1024 * 1024)).toFixed(2)} MB`
          : `${sizeKB} KB`;
        this.previewSpecs.textContent = `${sizeLabel} • ${img.naturalWidth} × ${img.naturalHeight} px`;
      };
      img.src = e.target.result;
    };
    reader.readAsDataURL(file);

    this.previewName.textContent = file.name;
    this.previewSpecs.textContent = 'Loading...';
    this.previewCard.classList.add('show');
    this.dropZone.style.display = 'none';
  },

  clearSelection() {
    this.selectedFile = null;
    this.fileInput.value = '';
    this.previewCard.classList.remove('show');
    this.previewImage.src = '';
    this.dropZone.style.display = '';
    this.btnAnalyze.disabled = true;
    this.resetAnalysisState();
  },

  resetAnalysisState() {
    if (this.activeRequestController) {
      this.activeRequestController.abort();
      this.activeRequestController = null;
    }
    this.analysisVersion += 1;
    this.extractedText = '';
    this.resultsEmpty.style.display = '';
    this.resultsEmptyTitle.textContent = 'Awaiting Analysis';
    this.resultsEmptyMessage.textContent = 'Upload or drop a screenshot of a suspicious message on the left and click Analyze Screenshot to extract visible text and inspect deceptive patterns.';
    this.resultsContent.classList.remove('show');
    this.scanningState.classList.remove('show');
    this.ocrTextBox.textContent = '';
    this.ocrTextBox.classList.remove('ocr-empty-notice');
    this.ocrCharCount.textContent = '0 chars';
    this.ocrConfidence.textContent = 'Confidence: N/A';
    this.ocrLimitations.replaceChildren();
    this.resRiskLevel.textContent = 'Awaiting Analysis';
    this.resCategory.textContent = 'Awaiting Analysis';
    this.resConfidence.textContent = 'N/A';
    this.ruleRiskLevel.textContent = 'Awaiting analysis';
    this.ruleRiskExplanation.textContent = '';
    this.ruleRiskEvidence.replaceChildren();
    this.urlAnalysisSummary.textContent = 'No URLs analyzed.';
    this.urlAnalysisList.replaceChildren();
    this.keywordChipsContainer.replaceChildren();
    this.keywordCountBadge.textContent = '0 Found';
    this.mlCategoryPill.textContent = 'Awaiting analysis';
    this.mlCategoryCandidate.textContent = '';
    this.aiAdviceText.textContent = '';
    this.aiAdviceStatus.textContent = '';
    document.getElementById('ml-category-section').style.display = 'none';
    this.aiAdviceContainer.style.display = 'none';
    this.setHeaderServiceStatus('Awaiting Analysis', 'neutral');
  },

  setHeaderServiceStatus(message, state) {
    const headerDot = document.getElementById('header-ml-dot');
    const headerText = document.getElementById('header-ml-text');
    if (!headerDot || !headerText) return;

    const color = state === 'online'
      ? 'var(--success)'
      : state === 'neutral'
        ? 'var(--text-muted)'
        : '#DC2626';
    const statusBar = headerDot.closest('.scanner-status-bar');
    statusBar.dataset.state = state === 'online'
      ? 'ready'
      : state === 'neutral'
        ? 'neutral'
        : 'unavailable';
    headerDot.style.background = color;
    headerDot.style.boxShadow = state === 'neutral' ? 'none' : '';
    headerText.style.color = color;
    headerText.textContent = message;
  },

  // ── Screenshot Analysis ────────────────────────────────────────────────

  async analyzeScreenshot() {
    if (!this.selectedFile) return;
    const requestVersion = ++this.analysisVersion;
    const requestController = new AbortController();
    this.activeRequestController = requestController;

    // Show scanning state, hide results
    this.scanningState.classList.add('show');
    this.resultsEmpty.style.display = 'none';
    this.resultsContent.classList.remove('show');
    this.btnAnalyze.disabled = true;
    this.btnAnalyze.innerHTML = `
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="animation: spin 1s linear infinite;">
        <circle cx="12" cy="12" r="10"/>
        <path d="M12 2v4"/>
      </svg>
      <span>Analyzing...</span>`;

    // Animate progress steps
    this.updateProgress(10, 'Analyzing Screenshot...', 'Transferring screenshot to analysis engine...');

    const formData = new FormData();
    formData.append('screenshot', this.selectedFile);

    try {
      this.updateProgress(25, 'Validating Image...', 'Inspecting binary magic bytes and format compliance...');

      await this.wait(400);
      if (requestController.signal.aborted) return;
      this.updateProgress(40, 'Preprocessing with OpenCV...', 'Applying grayscale, noise reduction, contrast enhancement & Otsu binarization...');

      await this.wait(500);
      if (requestController.signal.aborted) return;
      this.updateProgress(55, 'Extracting Text (OCR)...', 'Running Tesseract.js OCR engine on preprocessed image...');

      // Fire the actual API request
      const response = await fetch(CONFIG.API_BASE_URL + CONFIG.ENDPOINTS.SCREENSHOT_ANALYZE, {
        method: 'POST',
        body: formData,
        signal: requestController.signal,
      });

      this.updateProgress(80, 'Analyzing Evidence...', 'Separating contextual risk, category matching, and embedded URL results...');

      const result = await response.json();
      if (requestVersion !== this.analysisVersion || requestController.signal.aborted) return;

      if (!response.ok || result.success !== true || !result.data ||
          !result.data.detection || !result.data.ocr || !result.data.indicators) {
        throw new Error(
          (result.error && result.error.message) || result.message || 'Analysis failed. Please try again.'
        );
      }

      this.updateProgress(100, 'Complete', 'Results ready.');
      await this.wait(400);
      if (requestVersion !== this.analysisVersion || requestController.signal.aborted) return;

      this.renderResults(result.data);

      if (typeof Toast !== 'undefined') {
        Toast.success('Analysis Complete', 'Screenshot processed successfully. Review the results.');
      }
    } catch (err) {
      if (err.name === 'AbortError' || requestVersion !== this.analysisVersion) return;
      console.error('[Screenshot] Analysis error:', err);
      this.resultsContent.classList.remove('show');
      this.resultsEmpty.style.display = '';
      this.resultsEmptyTitle.textContent = 'Analysis Failed';
      this.resultsEmptyMessage.textContent = err.message || 'An unexpected error occurred. Please try again.';
      this.setHeaderServiceStatus('Analysis Failed', 'error');
      if (typeof Toast !== 'undefined') {
        Toast.error('Analysis Failed', err.message || 'An unexpected error occurred.');
      } else {
        alert('Analysis failed: ' + (err.message || 'Unknown error'));
      }
    } finally {
      if (requestVersion !== this.analysisVersion) return;
      this.activeRequestController = null;
      this.scanningState.classList.remove('show');
      this.btnAnalyze.disabled = false;
      this.btnAnalyze.innerHTML = `
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <circle cx="11" cy="11" r="8"/>
          <path d="m21 21-4.3-4.3"/>
        </svg>
        <span>Analyze Screenshot</span>`;
    }
  },

  updateProgress(percent, title, subtitle) {
    this.scannerProgressFill.style.width = `${percent}%`;
    this.scannerStepTitle.textContent = title;
    this.scannerStepSub.textContent = subtitle;
  },

  wait(ms) {
    return new Promise((resolve) => setTimeout(resolve, ms));
  },

  // ── Render Results ─────────────────────────────────────────────────────

  renderResults(data) {
    this.resultsEmpty.style.display = 'none';
    this.resultsContent.classList.add('show');

    // Detection status banner
    const mlConnected = Boolean(data.mlService && data.mlService.connected);
    const status = data.detection.status || 'Unable to Determine';
    const statusText = this.resStatusText;
    statusText.innerHTML = '';

    const dot = document.createElement('span');
    dot.style.cssText = 'display:inline-block; width:10px; height:10px; border-radius:50%; background:currentColor;';
    statusText.appendChild(dot);

    const label = document.createElement('span');
    label.textContent = status;
    statusText.appendChild(label);

    // Remove previous status classes
    this.statusBanner.className = 'detection-status-banner';
    if (status === 'Scam Detected') {
      this.statusBanner.classList.add('status-scam');
    } else if (status === 'Suspicious') {
      this.statusBanner.classList.add('status-suspicious');
    } else if (status === 'Legitimate') {
      this.statusBanner.classList.add('status-legitimate');
    } else {
      this.statusBanner.classList.add('status-unable');
    }

    this.resMlPill.className = 'ml-status-pill ' + (mlConnected ? 'ml-online' : 'ml-offline');
    this.resMlText.textContent = `Category model: ${(data.mlService && data.mlService.status) || 'Unavailable'}`;

    this.setHeaderServiceStatus(
      (data.mlService && data.mlService.status) || 'Unavailable',
      mlConnected ? 'online' : (data.mlService && data.mlService.status === 'Model Unavailable' ? 'neutral' : 'error')
    );

    // Meta grid
    const riskAssessment = data.ruleBasedRisk?.level || data.detection.riskLevel || 'Undetermined';
    this.resRiskLevel.textContent = riskAssessment;
    this.resRiskLevel.style.color = riskAssessment === 'High Risk'
      ? 'var(--danger)'
      : riskAssessment === 'Moderate Risk'
        ? 'var(--warning)'
        : 'var(--text-main)';

    const scamCategory = data.detection.scamCategory || (mlConnected ? 'Uncertain' : 'Unavailable');
    this.resCategory.textContent = scamCategory;
    this.resCategory.style.color = mlConnected && data.detection.scamCategory
      ? 'var(--text-main)'
      : 'var(--text-muted)';

    const categoryMatchScore = data.detection.modelConfidence;
    if (Number.isFinite(categoryMatchScore) && categoryMatchScore >= 0 && categoryMatchScore <= 1) {
      this.resConfidence.textContent = categoryMatchScore.toFixed(4);
      this.resConfidence.style.color = 'var(--text-main)';
    } else {
      this.resConfidence.textContent = 'N/A';
      this.resConfidence.style.color = 'var(--text-muted)';
    }

    // OCR text
    const extractedText = data.ocr.extractedText || '';
    this.extractedText = extractedText;
    if (extractedText.trim()) {
      this.ocrTextBox.textContent = extractedText;
      this.ocrTextBox.classList.remove('ocr-empty-notice');
    } else {
      this.ocrTextBox.textContent = data.ocr.message || 'No readable text was detected in the uploaded screenshot.';
      this.ocrTextBox.classList.add('ocr-empty-notice');
    }
    this.ocrCharCount.textContent = `${Number.isFinite(data.ocr.charCount) ? data.ocr.charCount : extractedText.length} chars`;
    this.ocrConfidence.textContent = Number.isFinite(data.ocr.confidence)
      ? `OCR confidence: ${data.ocr.confidence}%`
      : 'Confidence: N/A';
    this.ocrConfidence.title = data.ocr.confidenceScale || 'Tesseract OCR recognition confidence';
    this.ocrLimitations.replaceChildren();
    const ocrLimitations = Array.isArray(data.ocr.limitations) ? data.ocr.limitations : [];
    (ocrLimitations.length
      ? ocrLimitations
      : ['OCR confidence is a text-recognition measure, not a scam score.']).forEach((limitation) => {
      const item = document.createElement('li');
      item.textContent = limitation;
      this.ocrLimitations.appendChild(item);
    });

    const ruleRisk = data.ruleBasedRisk || {};
    this.ruleRiskLevel.textContent = ruleRisk.level || 'Undetermined';
    this.ruleRiskLevel.style.color = ruleRisk.level === 'High Risk'
      ? 'var(--danger)'
      : ruleRisk.level === 'Moderate Risk'
        ? 'var(--warning)'
        : 'var(--text-main)';
    this.ruleRiskExplanation.textContent = ruleRisk.explanation || 'No rule-based assessment is available.';
    this.ruleRiskEvidence.replaceChildren();
    (Array.isArray(ruleRisk.evidence) ? ruleRisk.evidence : []).forEach((evidence) => {
      const item = document.createElement('li');
      item.textContent = evidence.matchedPhrase
        ? `${evidence.type}: ${evidence.matchedPhrase}`
        : evidence.type || 'Contextual evidence';
      this.ruleRiskEvidence.appendChild(item);
    });

    const urlAnalysis = data.urlAnalysis || {};
    const urlItems = Array.isArray(urlAnalysis.items) ? urlAnalysis.items : [];
    this.urlAnalysisSummary.textContent = urlAnalysis.urlsFound
      ? `${urlAnalysis.urlsFound} URL(s) found; ${urlAnalysis.analyzedCount || 0} analyzed, ${urlAnalysis.skippedCount || 0} skipped.`
      : 'No complete HTTP or HTTPS URLs were detected in the OCR text.';
    this.urlAnalysisList.replaceChildren();
    urlItems.forEach((urlItem) => {
      const row = document.createElement('li');
      const hostname = document.createElement('strong');
      hostname.textContent = urlItem.hostname || 'Embedded URL';
      const details = document.createElement('span');
      const statusText = urlItem.prediction
        ? `Model 3: ${urlItem.prediction}`
        : urlItem.reason || urlItem.status || 'Not analyzed';
      const scoreText = Number.isFinite(urlItem.score) ? ` (score ${urlItem.score.toFixed(4)})` : '';
      details.textContent = ` — ${statusText}${scoreText}`;
      row.append(hostname, details);
      this.urlAnalysisList.appendChild(row);
    });

    // Pretrained DeBERTa Zero-Shot Classification Section (Model 5)
    const mlCatSec = document.getElementById('ml-category-section');
    const mlCatRes = document.getElementById('ml-category-result');
    const mlCatScore = document.getElementById('ml-category-score');
    const mlCatList = document.getElementById('ml-category-scores-list');

    if (mlCatSec && data.pythonMLAnalysis) {
      mlCatSec.style.display = 'block';
      const categoryAvailable = data.pythonMLAnalysis.modelAvailable === true;
      if (this.mlCategoryPill) {
        this.mlCategoryPill.textContent = categoryAvailable
          ? (data.pythonMLAnalysis.status === 'low_confidence' ? 'Below threshold' : 'Model available')
          : 'Unavailable';
      }
      if (mlCatRes) mlCatRes.textContent = data.pythonMLAnalysis.topCategory || 'Unavailable';
      if (mlCatScore && Number.isFinite(data.pythonMLAnalysis.confidence)) {
        mlCatScore.textContent = `(Match score: ${data.pythonMLAnalysis.confidence.toFixed(4)})`;
      } else if (mlCatScore) {
        mlCatScore.textContent = '(Match score: N/A)';
      }
      if (this.mlCategoryCandidate) {
        const candidate = data.pythonMLAnalysis.highestCandidate;
        const threshold = data.pythonMLAnalysis.threshold;
        this.mlCategoryCandidate.textContent = candidate
          ? `Strongest candidate: ${candidate}${Number.isFinite(threshold) ? `; acceptance threshold: ${threshold.toFixed(2)}` : ''}`
          : (data.pythonMLAnalysis.message || 'No category result was returned.');
      }
      if (mlCatList && Array.isArray(data.pythonMLAnalysis.allScores)) {
        mlCatList.innerHTML = data.pythonMLAnalysis.allScores.slice(0, 5).map(item => {
          if (!item || typeof item.category !== 'string' || !Number.isFinite(item.score)) return '';
          const pct = Math.round(item.score * 100);
          return `
            <div style="display:flex; justify-content:space-between; font-size:0.775rem; color:var(--text-muted);">
              <span>${this.escapeHtml(item.category)}</span>
              <span style="font-family:var(--font-mono);">${item.score.toFixed(4)} (${pct}%)</span>
            </div>
          `;
        }).join('');
      }
    } else if (mlCatSec) {
      mlCatSec.style.display = 'none';
    }

    // Keyword chips
    this.keywordChipsContainer.innerHTML = '';
    const keywords = data.indicators.detectedKeywords || [];
    const suspiciousCount = Number.isFinite(data.indicators.suspiciousCount)
      ? data.indicators.suspiciousCount
      : keywords.filter((item) => item.suspicious).length;
    this.keywordCountBadge.textContent = `${suspiciousCount} suspicious`;

    if (keywords.length === 0) {
      this.keywordChipsContainer.textContent = 'No contextual indicators were detected.';
    } else {
      keywords.forEach((kw) => {
        const chip = document.createElement('span');
        chip.className = `keyword-chip${kw.suspicious ? '' : ' keyword-chip-context'}`;
        const label = document.createElement('span');
        label.textContent = kw.term;
        const count = document.createElement('span');
        count.className = 'keyword-chip-count';
        count.textContent = String(kw.occurrences || kw.count || 1);
        chip.append(label, count);
        chip.title = kw.explanation || `Category: ${kw.category}`;
        this.keywordChipsContainer.appendChild(chip);
      });
    }

    // AI Explanatory Advice (Gemini — clearly not ML)
    if (data.explanatoryAdvice && data.explanatoryAdvice.explanation) {
      this.aiAdviceContainer.style.display = '';
      this.aiAdviceStatus.textContent = 'Gemini guidance available.';
      let adviceHtml = `<p style="margin-bottom: 8px;"><strong>Explanation:</strong> ${this.escapeHtml(data.explanatoryAdvice.explanation)}</p>`;
      if (data.explanatoryAdvice.safetyAdvice) {
        const adviceItems = (Array.isArray(data.explanatoryAdvice.safetyAdvice)
          ? data.explanatoryAdvice.safetyAdvice
          : data.explanatoryAdvice.safetyAdvice.split(/\r?\n|(?=•\s)/))
          .map(item => item.replace(/^\s*(?:[•*-]|\d+[.)])\s*/, '').trim())
          .filter(Boolean);
        if (adviceItems.length) {
          adviceHtml += `<strong>Safety Advice:</strong><ul class="ai-advice-list">${adviceItems
            .map(item => `<li>${this.escapeHtml(item)}</li>`)
            .join('')}</ul>`;
        }
      }
      this.aiAdviceText.innerHTML = adviceHtml;
    } else if (data.mlService && data.mlService.geminiStatus) {
      this.aiAdviceContainer.style.display = '';
      const guidanceStatus = data.mlService.geminiStatus;
      this.aiAdviceStatus.textContent = guidanceStatus === 'Not requested'
        ? 'Gemini guidance was not requested; local findings are unchanged.'
        : guidanceStatus === 'Not run'
          ? 'Gemini guidance was not run because no readable OCR text was available.'
          : 'Gemini guidance is unavailable; local OCR, category, URL, and rule-based findings are unchanged.';
      this.aiAdviceText.textContent = '';
    } else {
      this.aiAdviceContainer.style.display = 'none';
    }

    // Safety recommendations
    if (data.safetyRecommendations && data.safetyRecommendations.length > 0) {
      this.safetyList.innerHTML = data.safetyRecommendations
        .map((rec) => `<li>${this.escapeHtml(rec)}</li>`)
        .join('');
    }
  },

  escapeHtml(str) {
    const div = document.createElement('div');
    div.textContent = str;
    return div.innerHTML;
  },

  // ── Copy OCR Text ──────────────────────────────────────────────────────

  copyOcrText() {
    const text = this.extractedText;
    if (!text.trim()) {
      if (typeof Toast !== 'undefined') Toast.info('Nothing to Copy', 'No extracted text available.');
      return;
    }

    navigator.clipboard.writeText(text).then(() => {
      if (typeof Toast !== 'undefined') Toast.success('Copied', 'Extracted text copied to clipboard.');
      this.btnCopyOcr.innerHTML = `
        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="20 6 9 17 4 12"/></svg>
        <span>Copied!</span>`;
      setTimeout(() => {
        this.btnCopyOcr.innerHTML = `
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="9" y="9" width="13" height="13" rx="2" ry="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>
          <span>Copy Text</span>`;
      }, 2000);
    }).catch(() => {
      // Fallback
      const textarea = document.createElement('textarea');
      textarea.value = text;
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
      if (typeof Toast !== 'undefined') Toast.success('Copied', 'Extracted text copied to clipboard.');
    });
  },

};