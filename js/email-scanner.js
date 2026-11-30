/**
 * FraudGuard AI - Email Phishing Detector Controller
 * Model 2: Custom ML Model (Training Pending)
 * 
 * Enforces:
 * - Transparent status display: "Custom ML Model Not Trained Yet"
 * - No fake or simulated predictions
 * - Input validation & presets
 */

document.addEventListener('DOMContentLoaded', () => {
  Navbar.render('navbar-mount');
  if (typeof Footer !== 'undefined') Footer.render('footer-mount');

  const senderInput = document.getElementById('email-sender-input');
  const bodyInput = document.getElementById('email-body-input');
  const charCount = document.getElementById('email-char-count');
  const scanBtn = document.getElementById('btn-scan-email');
  const clearBtn = document.getElementById('btn-clear-email');
  const presets = document.querySelectorAll('.preset-pill');
  const resultMessage = document.getElementById('email-result-message');

  // Character counter
  bodyInput.addEventListener('input', () => {
    charCount.textContent = `${bodyInput.value.length} / 2500 chars`;
  });

  // Presets
  presets.forEach(p => {
    p.addEventListener('click', () => {
      senderInput.value = p.getAttribute('data-sender') || '';
      bodyInput.value = p.getAttribute('data-body') || '';
      charCount.textContent = `${bodyInput.value.length} / 2500 chars`;
      Toast.info('Preset Loaded', 'Sample email loaded into input fields.');
    });
  });

  // Clear
  clearBtn.addEventListener('click', () => {
    senderInput.value = '';
    bodyInput.value = '';
    charCount.textContent = '0 / 2500 chars';
    resultMessage.style.display = 'none';
    Toast.info('Cleared', 'Input fields reset.');
  });

  // Submit
  scanBtn.addEventListener('click', () => {
    const body = bodyInput.value.trim();
    if (!body) {
      Toast.warning('Input Required', 'Please enter or paste the email body to check.');
      bodyInput.focus();
      return;
    }

    if (body.length < 5) {
      Toast.warning('Too Short', 'Please enter at least 5 characters.');
      return;
    }

    // Display status and strictly prevent fake prediction
    resultMessage.style.display = 'block';
    resultMessage.innerHTML = `<span style="color: #d97706;">Notice:</span> Email input validated (${body.length} chars). Custom ML Model Not Trained Yet. No fabricated prediction generated.`;
    Toast.info('Status: Training Pending', 'Custom ML Model Not Trained Yet — No fake prediction generated.');
  });
});
