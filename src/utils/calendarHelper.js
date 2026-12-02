/**
 * WhatsApp Booking Notification Helper
 */

/**
 * Generates pre-filled WhatsApp confirmation URL
 */
export function generateWhatsAppUrl(state) {
  const service = state.service || 'Psikolojik Danışmanlık';
  const mode = state.mode === 'online' ? 'Online Terapi' : 'Kuzguncuk Klinik Yüz Yüze';
  const noteLine = state.note ? `\nNot: ${state.note}` : '';
  const message = `Merhaba Rabia Hanım, web siteniz üzerinden randevu talebi oluşturdum.\n\nReferans Kodu: ${state.refCode}\nHizmet: ${service}\nDanışmanlık Türü: ${mode}\nTarih & Saat: ${state.date} - Saat ${state.time}\nDanışan: ${state.name}\nTelefon: ${state.phone}\nE-Posta: ${state.email}${noteLine}`;
  return `https://wa.me/905395535593?text=${encodeURIComponent(message)}`;
}
