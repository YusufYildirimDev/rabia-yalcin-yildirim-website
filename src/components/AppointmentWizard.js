import { openModal, closeModal, closeAllModals } from '../utils/modal.js';
import { bookingState, generateRefCode } from '../utils/state.js?v=7';
import { generateWhatsAppUrl } from '../utils/whatsappHelper.js?v=7';
import { sendBookingNotification } from '../utils/formSubmitHelper.js?v=7';

function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function initAppointmentWizard() {
  const modalId = 'appointment-modal';
  let modal = document.getElementById(modalId);

  // Dynamically create appointment modal overlay if missing from page
  if (!modal) {
    modal = document.createElement('div');
    modal.className = 'modal-overlay';
    modal.id = modalId;
    modal.innerHTML = `
      <div class="modal-container">
        <button class="modal-close-btn" id="close-appointment-modal" aria-label="Kapat" onclick="window.closeAllModals()">
          <i data-lucide="x"></i>
        </button>
        <div class="modal-body" id="wizard-container"></div>
      </div>
    `;
    document.body.appendChild(modal);
  } else {
    const closeBtn = modal.querySelector('.modal-close-btn');
    if (closeBtn) {
      closeBtn.setAttribute('onclick', 'window.closeAllModals()');
    }
  }

  let wizardContainer = document.getElementById('wizard-container');
  if (!wizardContainer) {
    const modalBody = modal.querySelector('.modal-body');
    if (modalBody) {
      modalBody.id = 'wizard-container';
      wizardContainer = modalBody;
    }
  }

  if (!wizardContainer) return { launchWizard: () => {} };

  // Inject full wizard HTML dynamically into wizardContainer
  wizardContainer.innerHTML = `
    <!-- Wizard View Container -->
    <div id="quick-wizard-view">
      <!-- Wizard Steps Indicator Header -->
      <div class="wizard-steps" id="wizard-steps-header">
        <div class="step-indicator active" id="ind-1">1</div>
        <div class="step-indicator" id="ind-2">2</div>
        <div class="step-indicator" id="ind-3">3</div>
        <div class="step-indicator" id="ind-4">4</div>
      </div>

      <!-- Step 1: Therapy Service Selection -->
      <div class="wizard-step-content" id="step-1">
        <h3 style="font-size: 1.35rem; font-weight: 700; margin-bottom: 0.5rem; text-align: center;">Danışmanlık Hizmetini Seçin</h3>
        <p style="font-size: 0.88rem; color: var(--text-muted); margin-bottom: 1.5rem; text-align: center;">Almak istediğiniz seans türünü belirleyin.</p>
        
        <div class="option-cards">
          <div class="option-card selected" data-service="Bireysel Terapi">
            <i data-lucide="user" style="margin-bottom: 0.5rem; color: var(--primary-sage);"></i>
            <h4 style="font-size: 1rem; font-weight: 700;">Bireysel Terapi</h4>
            <span style="font-size: 0.8rem; color: var(--text-muted);">50 Dakika</span>
          </div>
          <div class="option-card" data-service="Çift & İlişki Terapisi">
            <i data-lucide="users" style="margin-bottom: 0.5rem; color: var(--primary-sage);"></i>
            <h4 style="font-size: 1rem; font-weight: 700;">Çift & İlişki Terapisi</h4>
            <span style="font-size: 0.8rem; color: var(--text-muted);">60 Dakika</span>
          </div>
          <div class="option-card" data-service="Ergen Danışmanlığı">
            <i data-lucide="sparkles" style="margin-bottom: 0.5rem; color: var(--primary-sage);"></i>
            <h4 style="font-size: 1rem; font-weight: 700;">Ergen Danışmanlığı</h4>
            <span style="font-size: 0.8rem; color: var(--text-muted);">50 Dakika</span>
          </div>
          <div class="option-card" data-service="Online Terapi">
            <i data-lucide="video" style="margin-bottom: 0.5rem; color: var(--primary-sage);"></i>
            <h4 style="font-size: 1rem; font-weight: 700;">Online Terapi</h4>
            <span style="font-size: 0.8rem; color: var(--text-muted);">50 Dakika (Google Meet)</span>
          </div>
        </div>

        <button class="btn btn-primary" id="goto-step-2" style="width: 100%;">
          <span>Devam Et</span> <i data-lucide="arrow-right"></i>
        </button>
      </div>

      <!-- Step 2: Consultation Format (Online vs Face-to-Face) -->
      <div class="wizard-step-content" id="step-2" style="display: none;">
        <h3 style="font-size: 1.35rem; font-weight: 700; margin-bottom: 0.5rem; text-align: center;">Danışmanlık Biçimi</h3>
        <p style="font-size: 0.88rem; color: var(--text-muted); margin-bottom: 1.5rem; text-align: center;">Seansınızı nerede gerçekleştirmek istersiniz?</p>

        <div class="option-cards">
          <div class="option-card selected" data-mode="online">
            <i data-lucide="video" style="margin-bottom: 0.5rem; color: var(--primary-sage);"></i>
            <h4 style="font-size: 1rem; font-weight: 700;">Online Terapi</h4>
            <span style="font-size: 0.8rem; color: var(--text-muted);">Google Meet Üzerinden</span>
          </div>
          <div class="option-card" data-mode="face-to-face">
            <i data-lucide="map-pin" style="margin-bottom: 0.5rem; color: var(--primary-sage);"></i>
            <h4 style="font-size: 1rem; font-weight: 700;">Yüz Yüze Seans</h4>
            <span style="font-size: 0.8rem; color: var(--text-muted);">Kuzguncuk Klinik Adresi</span>
          </div>
        </div>

        <div style="display: flex; gap: 1rem; margin-top: 1rem;">
          <button class="btn btn-secondary" id="backto-step-1" style="flex: 1;">Geri</button>
          <button class="btn btn-primary" id="goto-step-3" style="flex: 2;">Devam Et <i data-lucide="arrow-right"></i></button>
        </div>
      </div>

      <!-- Step 3: Date & Time Picker -->
      <div class="wizard-step-content" id="step-3" style="display: none;">
        <h3 style="font-size: 1.35rem; font-weight: 700; margin-bottom: 0.5rem; text-align: center;">Tarih ve Saat Seçimi</h3>
        <p style="font-size: 0.88rem; color: var(--text-muted); margin-bottom: 1.5rem; text-align: center;">Tercih ettiğiniz seans tarihini ve saatini seçiniz.</p>

        <div class="form-group">
          <label class="form-label" for="booking-date">Tarih Seçiniz</label>
          <input type="date" id="booking-date" class="form-control">
        </div>

        <div class="form-group">
          <label class="form-label">Tercih Edilen Saat Dilimleri</label>
          <div class="time-slots">
            <div class="time-slot selected" data-time="10:00">10:00</div>
            <div class="time-slot" data-time="11:30">11:30</div>
            <div class="time-slot" data-time="14:00">14:00</div>
            <div class="time-slot" data-time="15:30">15:30</div>
            <div class="time-slot" data-time="17:00">17:00</div>
            <div class="time-slot" data-time="18:30">18:30</div>
          </div>
        </div>

        <div style="display: flex; gap: 1rem; margin-top: 1rem;">
          <button class="btn btn-secondary" id="backto-step-2" style="flex: 1;">Geri</button>
          <button class="btn btn-primary" id="goto-step-4" style="flex: 2;">Devam Et <i data-lucide="arrow-right"></i></button>
        </div>
      </div>

      <!-- Step 4: Client Info Form -->
      <div class="wizard-step-content" id="step-4" style="display: none;">
        <h3 style="font-size: 1.35rem; font-weight: 700; margin-bottom: 0.5rem; text-align: center;">Danışan Bilgileri</h3>
        <p style="font-size: 0.88rem; color: var(--text-muted); margin-bottom: 1.5rem; text-align: center;">Randevu talebinizi iletmek için iletişim bilgilerinizi giriniz.</p>

        <div class="form-group">
          <label class="form-label" for="client-fullname">Adınız Soyadınız *</label>
          <input type="text" id="client-fullname" class="form-control" placeholder="Örn: Ayşe Yılmaz" required>
        </div>

        <div class="form-group">
          <label class="form-label" for="client-phone">Telefon Numaranız *</label>
          <input type="tel" id="client-phone" class="form-control" placeholder="Örn: 0539 553 55 93" required>
        </div>

        <div class="form-group">
          <label class="form-label" for="client-email">E-Posta Adresiniz *</label>
          <input type="email" id="client-email" class="form-control" placeholder="Örn: ayse@example.com" required>
        </div>

        <div class="form-group">
          <label class="form-label" for="client-note">Varsa Ön Notunuz (Opsiyonel)</label>
          <input type="text" id="client-note" class="form-control" placeholder="Görüşmek istediğiniz konu hakkında kısa not...">
        </div>

        <div id="wizard-form-error" class="form-feedback form-feedback-error" style="display: none;"></div>

        <div style="display: flex; gap: 1rem; margin-top: 1rem;">
          <button class="btn btn-secondary" id="backto-step-3" style="flex: 1;">Geri</button>
          <button class="btn btn-primary" id="finish-booking" style="flex: 2;">
            <i data-lucide="send"></i> <span>Randevu Talebini Gönder</span>
          </button>
        </div>
      </div>

      <!-- Step 5: Honest Confirmation / Fallback Hub -->
      <div class="wizard-step-content" id="step-confirm" style="display: none; text-align: center;">
        <div id="confirm-status-icon" style="width: 60px; height: 60px; border-radius: 50%; background: var(--primary-sage-light); color: var(--primary-sage); display: flex; align-items: center; justify-content: center; font-size: 1.8rem; margin: 0.5rem auto 1.2rem;">
          <i data-lucide="check-circle-2"></i>
        </div>

        <h3 id="confirm-status-title" style="font-size: 1.55rem; font-weight: 700; margin-bottom: 0.6rem; color: var(--primary-sage-dark);">Randevu Talebiniz İletildi!</h3>
        <p id="confirm-status-desc" style="font-size: 0.9rem; color: var(--text-muted); margin-bottom: 1.5rem; line-height: 1.6;"></p>

        <div id="booking-summary-box" style="background: var(--bg-cream); padding: 1.3rem; border-radius: var(--radius-md); border: 1px solid rgba(36, 77, 61, 0.15); text-align: left; margin-bottom: 1.6rem; font-size: 0.92rem; line-height: 1.6;"></div>

        <div style="display: flex; flex-direction: column; gap: 0.8rem;">
          <a id="send-whatsapp-btn" href="#" target="_blank" rel="noopener noreferrer" class="btn btn-primary" style="width: 100%; font-size: 0.92rem;">
            <i data-lucide="message-square"></i>
            <span id="send-whatsapp-label">WhatsApp İle Bildir</span>
          </a>

          <a id="call-phone-btn" href="tel:+905395535593" class="btn btn-secondary" style="width: 100%; font-size: 0.92rem;">
            <i data-lucide="phone"></i>
            <span>Telefon İle Ara (+90 539 553 55 93)</span>
          </a>
        </div>
      </div>
    </div>
  `;

  if (window.lucide) lucide.createIcons();

  const stepsHeader = document.getElementById('wizard-steps-header');
  const errorBox = document.getElementById('wizard-form-error');

  function setError(message) {
    if (!errorBox) return;
    if (!message) {
      errorBox.style.display = 'none';
      errorBox.textContent = '';
    } else {
      errorBox.textContent = message;
      errorBox.style.display = 'block';
    }
  }

  function showStep(stepNum) {
    setError('');
    if (stepsHeader) stepsHeader.style.display = 'flex';
    document.querySelectorAll('.wizard-step-content').forEach(el => el.style.display = 'none');
    document.querySelectorAll('.step-indicator').forEach((ind, idx) => {
      ind.classList.remove('active', 'completed');
      if (idx + 1 === stepNum) ind.classList.add('active');
      if (idx + 1 < stepNum) ind.classList.add('completed');
    });

    const stepEl = document.getElementById(`step-${stepNum}`);
    if (stepEl) stepEl.style.display = 'block';
  }

  function syncSelectionUI() {
    // Sync Step 1 service cards
    let matchedService = false;
    document.querySelectorAll('#step-1 .option-card').forEach(card => {
      const isMatch = card.getAttribute('data-service') === bookingState.service;
      card.classList.toggle('selected', isMatch);
      if (isMatch) matchedService = true;
    });
    if (!matchedService) {
      const firstCard = document.querySelector('#step-1 .option-card');
      if (firstCard) {
        firstCard.classList.add('selected');
        if (!bookingState.service) {
          bookingState.service = firstCard.getAttribute('data-service');
        }
      }
    }

    // Sync Step 2 mode cards
    document.querySelectorAll('#step-2 .option-card').forEach(card => {
      card.classList.toggle('selected', card.getAttribute('data-mode') === bookingState.mode);
    });

    // Sync Step 3 time slots
    document.querySelectorAll('.time-slot').forEach(slot => {
      slot.classList.toggle('selected', slot.getAttribute('data-time') === bookingState.time);
    });
  }

  function launchWizard(serviceName = null) {
    bookingState.service = serviceName || 'Bireysel Terapi';

    // Set default tomorrow date and minimum selectable date to today
    const today = new Date();
    const tomorrow = new Date(today);
    tomorrow.setDate(today.getDate() + 1);
    const dateInput = document.getElementById('booking-date');
    if (dateInput) {
      dateInput.min = today.toISOString().split('T')[0];
      dateInput.value = tomorrow.toISOString().split('T')[0];
      bookingState.date = dateInput.value;
    }
    bookingState.time = '10:00';
    bookingState.mode = 'online';

    syncSelectionUI();
    showStep(1);
    openModal(modalId);
  }

  // Card Option Event Listeners
  document.querySelectorAll('#step-1 .option-card').forEach(card => {
    card.addEventListener('click', () => {
      document.querySelectorAll('#step-1 .option-card').forEach(c => c.classList.remove('selected'));
      card.classList.add('selected');
      bookingState.service = card.getAttribute('data-service');
    });
  });

  document.querySelectorAll('#step-2 .option-card').forEach(card => {
    card.addEventListener('click', () => {
      document.querySelectorAll('#step-2 .option-card').forEach(c => c.classList.remove('selected'));
      card.classList.add('selected');
      bookingState.mode = card.getAttribute('data-mode');
    });
  });

  document.querySelectorAll('.time-slot').forEach(slot => {
    slot.addEventListener('click', () => {
      document.querySelectorAll('.time-slot').forEach(s => s.classList.remove('selected'));
      slot.classList.add('selected');
      bookingState.time = slot.getAttribute('data-time');
    });
  });

  // Step Navigation Buttons
  document.getElementById('goto-step-2')?.addEventListener('click', () => showStep(2));
  document.getElementById('backto-step-1')?.addEventListener('click', () => showStep(1));
  document.getElementById('goto-step-3')?.addEventListener('click', () => showStep(3));
  document.getElementById('backto-step-2')?.addEventListener('click', () => showStep(2));
  document.getElementById('goto-step-4')?.addEventListener('click', () => {
    const dateInput = document.getElementById('booking-date');
    if (dateInput && dateInput.value) {
      bookingState.date = dateInput.value;
    }
    showStep(4);
  });
  document.getElementById('backto-step-3')?.addEventListener('click', () => showStep(3));

  // Finish Booking: Real Email Delivery + Honest Status + WhatsApp/Call Options
  const finishBtn = document.getElementById('finish-booking');
  finishBtn?.addEventListener('click', async () => {
    const nameInput = document.getElementById('client-fullname');
    const phoneInput = document.getElementById('client-phone');
    const emailInput = document.getElementById('client-email');
    const noteInput = document.getElementById('client-note');

    const name = nameInput?.value.trim() || '';
    const phone = phoneInput?.value.trim() || '';
    const email = emailInput?.value.trim() || '';
    const note = noteInput?.value.trim() || '';

    if (!name || !phone || !email) {
      setError('Lütfen ad soyad, telefon ve e-posta alanlarını eksiksiz doldurunuz.');
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setError('Lütfen geçerli bir e-posta adresi giriniz.');
      return;
    }

    setError('');
    bookingState.name = name;
    bookingState.phone = phone;
    bookingState.email = email;
    bookingState.note = note;
    bookingState.refCode = generateRefCode();

    // Disable submit button while sending email notification
    finishBtn.disabled = true;
    finishBtn.innerHTML = `<i data-lucide="loader" class="spin-icon"></i> <span>Gönderiliyor...</span>`;
    if (window.lucide) lucide.createIcons();

    let deliveryResult = { ok: false };
    try {
      deliveryResult = await sendBookingNotification(bookingState);
    } finally {
      finishBtn.disabled = false;
      finishBtn.innerHTML = `<i data-lucide="send"></i> <span>Randevu Talebini Gönder</span>`;
      if (window.lucide) lucide.createIcons();
    }

    // Render Booking Summary (escaped for safety)
    const summaryBox = document.getElementById('booking-summary-box');
    const modeLabel = bookingState.mode === 'online'
      ? 'Online Terapi (Google Meet)'
      : 'Kuzguncuk Klinik Yüz Yüze';
    if (summaryBox) {
      summaryBox.innerHTML = `
        <div style="font-weight: 700; color: var(--primary-sage); font-size: 1rem; margin-bottom: 0.6rem;">Referans Kodu: ${escapeHtml(bookingState.refCode)}</div>
        <div><strong>Hizmet:</strong> ${escapeHtml(bookingState.service)}</div>
        <div><strong>Danışmanlık Türü:</strong> ${escapeHtml(modeLabel)}</div>
        <div><strong>Tarih &amp; Saat:</strong> ${escapeHtml(bookingState.date)} - Saat ${escapeHtml(bookingState.time)}</div>
        <div><strong>Danışan:</strong> ${escapeHtml(bookingState.name)} (${escapeHtml(bookingState.phone)})</div>
        ${bookingState.note ? `<div><strong>Ön Not:</strong> ${escapeHtml(bookingState.note)}</div>` : ''}
      `;
    }

    // Update Confirmation UI honestly based on real delivery outcome
    const statusIcon = document.getElementById('confirm-status-icon');
    const statusTitle = document.getElementById('confirm-status-title');
    const statusDesc = document.getElementById('confirm-status-desc');
    const whatsappLabel = document.getElementById('send-whatsapp-label');

    if (deliveryResult.ok) {
      if (statusIcon) {
        statusIcon.style.background = 'var(--primary-sage-light)';
        statusIcon.style.color = 'var(--primary-sage)';
        statusIcon.innerHTML = '<i data-lucide="check-circle-2"></i>';
      }
      if (statusTitle) statusTitle.textContent = 'Randevu Talebiniz İletildi!';
      if (statusDesc) {
        statusDesc.textContent = 'Talebiniz uzmanımıza e-posta olarak başarıyla iletildi. En kısa sürede size dönüş yapılacaktır. Daha hızlı onay almak için aşağıdan WhatsApp veya telefonla da ulaşabilirsiniz.';
      }
      if (whatsappLabel) whatsappLabel.textContent = 'WhatsApp İle Hızlı Onay Al';

      // Clear form fields after confirmed send
      if (nameInput) nameInput.value = '';
      if (phoneInput) phoneInput.value = '';
      if (emailInput) emailInput.value = '';
      if (noteInput) noteInput.value = '';
    } else {
      if (statusIcon) {
        statusIcon.style.background = '#FEF3C7';
        statusIcon.style.color = '#B45309';
        statusIcon.innerHTML = '<i data-lucide="alert-circle"></i>';
      }
      if (statusTitle) statusTitle.textContent = 'Son Adım: Talebinizi Gönderin';
      if (statusDesc) {
        statusDesc.textContent = 'Otomatik e-posta iletimi şu an tamamlanamadı. Randevu talebinizin uzmanımıza ulaşması için lütfen aşağıdaki WhatsApp veya Telefon butonuna tıklayarak bildiriniz.';
      }
      if (whatsappLabel) whatsappLabel.textContent = 'WhatsApp İle Talebi Gönder';
    }

    // Attach WhatsApp Link
    const whatsappBtn = document.getElementById('send-whatsapp-btn');
    if (whatsappBtn) {
      whatsappBtn.href = generateWhatsAppUrl(bookingState);
    }

    if (stepsHeader) stepsHeader.style.display = 'none';
    document.querySelectorAll('.wizard-step-content').forEach(el => el.style.display = 'none');
    const confirmEl = document.getElementById('step-confirm');
    if (confirmEl) confirmEl.style.display = 'block';
    if (window.lucide) lucide.createIcons();
  });

  // Attach global triggers to all appointment buttons
  document.querySelectorAll('.open-appointment-btn, [data-open-wizard]').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      const sName = btn.getAttribute('data-service-name');
      launchWizard(sName);
    });
  });

  return { launchWizard };
}
