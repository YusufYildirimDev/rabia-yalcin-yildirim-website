/**
 * Automatic Email Delivery Helper via FormSubmit AJAX API
 * Delivers appointment requests & contact form messages directly to Rabia Yalcin Yildirim's email
 * without requiring a backend server (compatible with GitHub Pages).
 */

const FORMSUBMIT_ENDPOINT = 'https://formsubmit.co/ajax/rabiayalcin006@gmail.com';
const REQUEST_TIMEOUT_MS = 12000;

async function postToFormSubmit(payload) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

  try {
    const response = await fetch(FORMSUBMIT_ENDPOINT, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json'
      },
      body: JSON.stringify(payload),
      signal: controller.signal
    });

    const data = await response.json().catch(() => ({}));
    const succeeded = response.ok && (data.success === true || data.success === 'true');

    if (succeeded) {
      return { ok: true, message: data.message || 'İletildi' };
    }

    return {
      ok: false,
      message: data.message || 'E-posta servisi yanıt vermedi.'
    };
  } catch (error) {
    return {
      ok: false,
      message: error?.name === 'AbortError' ? 'İstek zaman aşımına uğradı.' : 'Bağlantı hatası oluştu.'
    };
  } finally {
    clearTimeout(timer);
  }
}

export async function sendBookingNotification(state) {
  const modeLabel = state.mode === 'online'
    ? 'Online Terapi (Google Meet)'
    : 'Yüz Yüze Seans (Kuzguncuk Klinik)';

  return postToFormSubmit({
    _subject: `Yeni Randevu Talebi - ${state.name} (${state.refCode})`,
    _replyto: state.email,
    _template: 'table',
    _captcha: 'false',
    'Referans Kodu': state.refCode,
    'Hizmet': state.service,
    'Danışmanlık Türü': modeLabel,
    'Tarih': state.date,
    'Saat': state.time,
    'Danışan Ad Soyad': state.name,
    'Telefon': state.phone,
    'E-Posta': state.email,
    'Ön Not': state.note || 'Belirtilmedi'
  });
}

export async function sendContactNotification(contact) {
  return postToFormSubmit({
    _subject: `Yeni İletişim Formu Mesajı - ${contact.name}`,
    _replyto: contact.email,
    _template: 'table',
    _captcha: 'false',
    'Ad Soyad': contact.name,
    'E-Posta': contact.email,
    'Telefon': contact.phone || 'Belirtilmedi',
    'Konu': contact.subject || 'Genel İletişim',
    'Mesaj': contact.message
  });
}
