export const bookingState = {
  service: 'Bireysel Terapi',
  mode: 'online',
  date: '',
  time: '10:00',
  name: '',
  phone: '',
  email: '',
  note: '',
  refCode: ''
};

export function generateRefCode() {
  return 'RYY-' + Math.floor(10000 + Math.random() * 90000);
}
