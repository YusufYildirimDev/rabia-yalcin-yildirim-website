import { initNavbar } from './components/Navbar.js';
import { initServices } from './components/Services.js';
import { initBlog } from './components/Blog.js';
import { initVideos } from './components/Videos.js';
import { initAppointmentWizard } from './components/AppointmentWizard.js?v=7';
import { initFloatingContact } from './components/FloatingContact.js?v=7';
import { sendContactNotification } from './utils/formSubmitHelper.js?v=7';

document.addEventListener('DOMContentLoaded', () => {
  // Initialize Lucide Icons
  if (window.lucide) {
    lucide.createIcons();
  }

  // Initialize Component Modules
  initNavbar();

  const wizard = initAppointmentWizard();

  initServices((serviceName) => {
    wizard.launchWizard(serviceName);
  });

  initBlog();
  initVideos();
  initFloatingContact();

  // Global Event Listener for any "Randevu Al" / "Danışmanlık Seansı Alın" buttons across all pages
  document.addEventListener('click', (e) => {
    const btn = e.target.closest('.open-appointment-btn') || e.target.closest('[data-open-wizard]');
    if (btn) {
      e.preventDefault();
      const serviceName = btn.getAttribute('data-service-name');
      wizard.launchWizard(serviceName);
    }
  });

  // Contact Form Submission Handler: Sends automatic email via FormSubmit with WhatsApp fallback
  const contactForm = document.getElementById('contact-form');
  if (contactForm) {
    contactForm.addEventListener('submit', async (e) => {
      e.preventDefault();

      const name = document.getElementById('contact-name')?.value.trim() || '';
      const email = document.getElementById('contact-email')?.value.trim() || '';
      const phone = document.getElementById('contact-phone')?.value.trim() || '';
      const subject = document.getElementById('contact-subject')?.value || 'İletişim Formu Mesajı';
      const message = document.getElementById('contact-message')?.value.trim() || '';

      const submitBtn = contactForm.querySelector('button[type="submit"]');
      const originalBtnHtml = submitBtn ? submitBtn.innerHTML : '';

      let feedbackEl = contactForm.querySelector('.contact-form-feedback');
      if (!feedbackEl) {
        feedbackEl = document.createElement('div');
        feedbackEl.className = 'contact-form-feedback';
        contactForm.appendChild(feedbackEl);
      }

      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.innerHTML = '<i data-lucide="loader" class="spin-icon"></i><span>Gönderiliyor...</span>';
        if (window.lucide) lucide.createIcons();
      }

      const waText = `Merhaba Rabia Hanım, web sitenizdeki iletişim formundan mesaj gönderiyorum.\n\nAd Soyad: ${name}\nE-Posta: ${email}\nTelefon: ${phone || 'Belirtilmedi'}\nKonu: ${subject}\nMesaj: ${message}`;
      const waUrl = `https://wa.me/905395535593?text=${encodeURIComponent(waText)}`;

      const result = await sendContactNotification({ name, email, phone, subject, message });

      if (submitBtn) {
        submitBtn.disabled = false;
        submitBtn.innerHTML = originalBtnHtml;
        if (window.lucide) lucide.createIcons();
      }

      if (result.ok) {
        feedbackEl.className = 'contact-form-feedback form-feedback form-feedback-success';
        feedbackEl.innerHTML = `
          <strong>Mesajınız başarıyla iletildi!</strong> En kısa sürede size dönüş yapılacaktır.
          <div style="margin-top: 0.6rem;">
            <a href="${waUrl}" target="_blank" rel="noopener noreferrer" style="color: inherit; font-weight: 600; text-decoration: underline;">İsterseniz WhatsApp üzerinden de iletebilirsiniz</a>
          </div>
        `;
        contactForm.reset();
      } else {
        feedbackEl.className = 'contact-form-feedback form-feedback form-feedback-warn';
        feedbackEl.innerHTML = `
          <strong>Otomatik e-posta gönderimi şu an tamamlanamadı.</strong> Mesajınızın ulaşması için lütfen WhatsApp veya telefon ile iletiniz:
          <div style="margin-top: 0.75rem; display: flex; gap: 0.6rem; flex-wrap: wrap;">
            <a href="${waUrl}" target="_blank" rel="noopener noreferrer" class="btn btn-primary" style="padding: 0.55rem 1rem; font-size: 0.85rem;">WhatsApp İle Gönder</a>
            <a href="tel:+905395535593" class="btn btn-secondary" style="padding: 0.55rem 1rem; font-size: 0.85rem;">Telefon İle Ara</a>
          </div>
        `;
      }
    });
  }
});
