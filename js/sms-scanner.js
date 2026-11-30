/**
 * FraudGuard AI - SMS & Text Scam Detector Controller
 * Model 1: Custom ML Model (Training Pending)
 * 
 * Enforces:
 * - Transparent status display: "Custom ML Model Not Trained Yet"
 * - No fake or simulated predictions
 * - Input validation & sample presets
 */

document.addEventListener('DOMContentLoaded', () => {
  Navbar.render('navbar-mount');
  if (typeof Footer !== 'undefined') Footer.render('footer-mount');

  const textInput = document.getElementById('sms-text-input');
  const charCount = document.getElementById('sms-char-count');
  const scanBtn = document.getElementById('btn-scan-sms');
  const clearBtn = document.getElementById('btn-clear-sms');
  const presets = document.querySelectorAll('.preset-pill');
  const resultMessage = document.getElementById('sms-result-message');

  // Character counter
  textInput.addEventListener('input', () => {
    charCount.textContent = `${textInput.value.length} / 1000 chars`;
  });

  // Presets
  presets.forEach(p => {
    p.addEventListener('click', () => {
      textInput.value = p.getAttribute('data-text') || '';
      charCount.textContent = `${textInput.value.length} / 1000 chars`;
      Toast.info('Preset Loaded', 'Sample text loaded into SMS input field.');
    });
  });

  // Clear
  clearBtn.addEventListener('click', () => {
    textInput.value = '';
    charCount.textContent = '0 / 1000 chars';
    resultMessage.style.display = 'none';
    Toast.info('Cleared', 'Input field reset.');
  });

  // Submit
  scanBtn.addEventListener('click', () => {
    const text = textInput.value.trim();
    if (!text) {
      Toast.warning('Input Required', 'Please enter or paste an SMS message to check.');
      textInput.focus();
      return;
    }

    if (text.length < 5) {
      Toast.warning('Too Short', 'Please enter at least 5 characters.');
      return;
    }

    // Display status and strictly prevent fake prediction
    resultMessage.style.display = 'block';
    resultMessage.innerHTML = `<span style="color: #d97706;">Notice:</span> Input validated (${text.length} chars). Custom ML Model Not Trained Yet. No fabricated prediction generated.`;
    Toast.info('Status: Training Pending', 'Custom ML Model Not Trained Yet — No fake prediction generated.');
  });
});
