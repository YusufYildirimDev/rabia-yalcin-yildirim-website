/**
 * Floating Quick Contact Buttons (Phone Call & WhatsApp)
 * Automatically rendered on every page via src/app.js
 */

const PHONE_NUMBER_E164 = '+905395535593';
const WHATSAPP_NUMBER = '905395535593';
const DEFAULT_WHATSAPP_TEXT = 'Merhaba Rabia Hanım, psikolojik danışmanlık hakkında bilgi ve randevu almak istiyorum.';

export function initFloatingContact() {
  if (document.getElementById('floating-contact-dock')) return;

  const waHref = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(DEFAULT_WHATSAPP_TEXT)}`;
  const telHref = `tel:${PHONE_NUMBER_E164}`;

  const dock = document.createElement('div');
  dock.id = 'floating-contact-dock';
  dock.className = 'floating-contact-dock';
  dock.setAttribute('aria-label', 'Hızlı İletişim Kanalları');

  dock.innerHTML = `
    <a href="${telHref}" class="floating-contact-btn floating-contact-call" aria-label="Telefon ile Ara: +90 539 553 55 93" title="Telefon ile Ara">
      <span class="floating-contact-label">Hemen Ara</span>
      <span class="floating-contact-icon" aria-hidden="true">
        <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/>
        </svg>
      </span>
    </a>

    <a href="${waHref}" target="_blank" rel="noopener noreferrer" class="floating-contact-btn floating-contact-whatsapp" aria-label="WhatsApp ile İletişime Geç" title="WhatsApp İle Yazın">
      <span class="floating-contact-label">WhatsApp</span>
      <span class="floating-contact-icon" aria-hidden="true">
        <svg viewBox="0 0 24 24" width="24" height="24" fill="currentColor">
          <path d="M20.52 3.48A11.82 11.82 0 0 0 12.06 0C5.46 0 .1 5.36.1 11.96c0 2.1.55 4.16 1.6 5.97L0 24l6.24-1.64a11.9 11.9 0 0 0 5.82 1.49h.01c6.6 0 11.96-5.36 11.96-11.96 0-3.19-1.24-6.19-3.51-8.41zm-8.46 18.35h-.01a9.9 9.9 0 0 1-5.05-1.38l-.36-.22-3.7.97.99-3.6-.24-.37a9.9 9.9 0 0 1-1.52-5.27c0-5.47 4.45-9.92 9.93-9.92 2.65 0 5.14 1.03 7.01 2.91a9.86 9.86 0 0 1 2.9 7.02c0 5.47-4.45 9.86-9.95 9.86zm5.44-7.43c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.17-.17.2-.35.22-.65.07-.3-.15-1.26-.46-2.4-1.48-.89-.79-1.49-1.77-1.66-2.07-.17-.3-.02-.46.13-.61.13-.13.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.02-.52-.08-.15-.67-1.62-.92-2.22-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.79.37-.27.3-1.04 1.02-1.04 2.48s1.07 2.88 1.22 3.08c.15.2 2.1 3.21 5.09 4.5.71.31 1.27.49 1.7.63.72.23 1.37.2 1.88.12.57-.09 1.76-.72 2.01-1.41.25-.7.25-1.29.17-1.41-.07-.13-.27-.2-.57-.35z"/>
        </svg>
      </span>
    </a>
  `;

  document.body.appendChild(dock);
}
