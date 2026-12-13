export const addDays = (iso: string, amount: number) => {
  const date = new Date(`${iso}T00:00:00Z`);
  date.setUTCDate(date.getUTCDate() + amount);
  return date.toISOString().slice(0, 10);
};

export const startOfWeek = (iso: string) =>
  addDays(iso, -new Date(`${iso}T00:00:00Z`).getUTCDay());

export const dayOf = (iso: string) =>
  new Intl.DateTimeFormat('en', { weekday: 'long', timeZone: 'UTC' }).format(
    new Date(`${iso}T00:00:00Z`),
  );

export const shortDay = (iso: string) =>
  new Intl.DateTimeFormat('en', { weekday: 'short', timeZone: 'UTC' }).format(
    new Date(`${iso}T00:00:00Z`),
  );

export const formatDate = (iso: string) =>
  new Intl.DateTimeFormat('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(new Date(`${iso}T00:00:00Z`));

export const todayWita = () =>
  new Intl.DateTimeFormat('en-CA', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    timeZone: 'Asia/Makassar',
  }).format(new Date());

export const currentDateTimeWita = () =>
  new Intl.DateTimeFormat('sv-SE', {
    dateStyle: 'short',
    timeStyle: 'medium',
    timeZone: 'Asia/Makassar',
  }).format(new Date());

export const timeSlots = Array.from({ length: 19 }, (_, index) => {
  const minutes = 450 + index * 50;
  return `${String(Math.floor(minutes / 60)).padStart(2, '0')}:${String(minutes % 60).padStart(2, '0')}:00`;
});

export const endTimeSlots = [...timeSlots, '23:20:00'];
export const displayTime = (time: string) => time.slice(0, 5);
