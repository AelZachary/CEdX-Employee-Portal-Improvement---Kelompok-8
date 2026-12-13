import type { Booking, Facility, ScheduleEntry } from '../types';

export const USER_NAME = 'Abel El Zachary';
export const REQUESTER = `${USER_NAME} - 820260144`;
export const ROLE = 'Apprentice External Event & Venue Specialist';
export const APPROVER = 'General Affairs and Inventory Officer';
export const PROJECT = 'Universitas Ciputra Makassar';

const floorLabel = (floor: number) =>
  `${floor}${(['', 'st', 'nd', 'rd'][floor] || 'th')} Floor`;

const roomRows: Array<[
  string, string, string, number, string, string, string, number,
]> = [
  ['A106', 'Room A106 — MAN01106501 - Global Marketing Strategy', 'Laboratorium', 1, '36 workstations · Software & media production', '08:20 – 10:50', 'Smartboard & Audio', 36],
  ['A304', 'Room A304 — UNC00301008 - Agama', 'Classroom', 3, '24 seats · Executive discussions & thesis defense', '13:20 – 15:50', 'Dual Projector', 24],
  ['204', 'Room 204 — Entrepreneurship Studio', 'Collaboration & Studio', 2, '28 seats · Venture ideation & pitching', '08:30 – 11:00', 'Wireless Display', 28],
  ['505', 'Room 505 — Design Thinking Lab', 'Workshop & Studio', 5, '32 seats · Prototyping & group workshops', '10:30 – 13:00', 'Interactive Whiteboard', 32],
  ['A305', 'Room 305 — VR', 'Classroom', 3, '28 seats · Venture ideation & pitching', '08:30 – 11:00', 'Wireless Display', 28],
  ['A306', 'Room 306 — Agile', 'Classroom', 3, '32 seats · Prototyping & group workshops', '10:30 – 13:00', 'Interactive Whiteboard', 32],
  ['A307', 'Room A307 — Agile', 'Classroom', 3, '32 seats · Prototyping & group workshops', '10:30 – 13:00', 'Interactive Whiteboard', 32],
  ['A401', 'Room 401 — Cyber', 'Classroom', 4, '32 seats · Prototyping & group workshops', '10:30 – 13:00', 'Interactive Whiteboard', 100],
];

export const rooms: Facility[] = roomRows.map(
  ([id, name, type, floor, details, time, equipment, capacity]) => ({
    id,
    name,
    type,
    floor,
    capacity,
    time,
    equipment,
    kind: 'room',
    label: `${type} (${id})`,
    description: `${floorLabel(floor)}, UC Tower · ${details}`,
  }),
);

const assetRows: Array<[string, string, string, string, string, string]> = [
  ['projector', 'Epson Laser Projector & Wireless Mic Kit', 'AV & Presentation Equipment', 'ICT Asset Desk · Portable 4000-lumen projector + dual UHF microphones', '10:00 – 14:00', 'AV Kit'],
  ['car', 'UC Operational Car (8-Seater)', 'Campus Vehicles & Transport', 'General Affairs Fleet · Official campus trips & guest transport', '', 'Shuttle Transport'],
  ['camera', 'Sony Alpha Live-Streaming & Camera Rig', 'Media & Broadcast Gear', 'Studio & Media Desk · 4K mirrorless camera, tripod & capture card', '09:00 – 15:00', 'Broadcast Rig'],
  ['sound', 'Portable Event Sound System & Podium', 'Audio & Event Support', 'Campus Operations · Dual active speakers, mixer & lectern', '12:00 – 18:00', 'Event Audio'],
];

export const assets: Facility[] = assetRows.map(
  ([id, name, type, description, time, equipment]) => ({
    id,
    name,
    type,
    description,
    time,
    equipment,
    kind: 'asset',
    label: name,
  }),
);

export const facilities = [...rooms, ...assets];

const demoRows: Array<[
  string, string, string, string, string, string, string, number, string, string,
]> = [
  ['UCM-2612000767', 'A401', 'Classroom (A401) (Floor 4)', '2026-12-13', '07:30:00', '22:30:00', 'Christmas Lollypop 2026', 100, 'Other', REQUESTER],
  ['UCM-2612000035', 'A305', 'Classroom (A305) (Floor 3)', '2026-12-20', '10:00:00', '22:30:00', 'uasasadsasd', 29, 'UKM', REQUESTER],
  ['UCM-2611000950', 'A304', 'Classroom (A304) (Floor 3)', '2026-12-02', '17:30:00', '22:30:00', 'Penyewaan JSM', 50, 'Other', 'Denny Hogianto - 820260143'],
  ['UCM-2611000915', 'A202', 'Meeting Room (A202) (Floor 2)', '2026-12-01', '13:20:00', '15:50:00', 'TM Penyewaan Gereja YHS', 20, 'Other', 'Denny Hogianto - 820260143'],
  ['UCM-2611000822', 'A702', 'Auditorium (A702) (Floor 7)', '2026-12-05', '12:30:00', '15:00:00', 'Loading Out Al Madinah', 526, 'Other', 'Denny Hogianto - 820260143'],
  ['UCM-2611000672', 'A702', 'Auditorium (A702) (Floor 7)', '2026-11-28', '07:30:00', '22:30:00', 'Rencana Penyewaan Event Luar', 526, 'Other', 'Denny Hogianto - 820260143'],
  ['UCM-2611000554', 'A204C', 'Meeting Room (A204C) (Floor 2)', '2026-11-18', '15:00:00', '16:40:00', 'TM Penyewaan LATOA Production', 7, 'Other', 'Denny Hogianto - 820260143'],
  ['UCM-2611000498', 'A401', 'Classroom (A401) (Floor 4)', '2026-11-14', '08:20:00', '11:40:00', 'Workshop Entrepreneurship Cohort', 42, 'Class / Lecture', 'Denny Hogianto - 820260143'],
  ['UCM-2611000412', 'seminar', 'Executive Seminar Room (Floor 4)', '2026-11-10', '13:20:00', '15:50:00', 'Faculty Senate Review Meeting', 18, 'Meeting', 'Denny Hogianto - 820260143'],
];

const dayOf = (iso: string) =>
  new Intl.DateTimeFormat('en', { weekday: 'long', timeZone: 'UTC' }).format(
    new Date(`${iso}T00:00:00Z`),
  );

const pendingDemoNumbers = new Set(['UCM-2612000767']);

export const demoBookings: Booking[] = demoRows.map(
  ([no, id, item, date, start, end, need, participants, purpose, requester]) => ({
    no,
    id,
    item,
    date,
    endDate: date,
    day: dayOf(date),
    start,
    end,
    need,
    participants,
    purpose,
    requester,
    capacity: 0,
    equipment: '',
    created: '2026-12-12 08:34:32',
    status: pendingDemoNumbers.has(no) ? 'Pending' : 'Approved',
    demo: true,
  }),
);

export const sampleWeeks: Record<string, ScheduleEntry[]> = {
  '2026-12-06': [
    [0, 0, 2, 'MAN01106512 - Entrepreneurship'],
    [2, 0, 0, 'UNC00302027 - Menjadi Insan'],
    [3, 0, 1, 'MEM01302201 - Entrepreneurship'],
    [5, 0, 2, 'MAN01103701 - Channel'],
    [6, 0, 2, 'MAN01303602 - Budgeting'],
    [1, 1, 3, 'MAN01106504 - Business'],
    [2, 2, 4, 'UNC00301005 - Pancasila'],
    [0, 3, 5, 'Konsultasi / Diskusi'],
    [3, 3, 5, 'MEM01306201 - Global Business'],
    [5, 3, 4, 'UNC00301007 - Indonesia'],
    [6, 3, 5, 'MAN01303602 - Budgeting'],
    [5, 5, 6, 'UNC00301007 - Indonesia'],
    [0, 6, 8, 'MAN01307301 - Innovation'],
    [1, 7, 9, 'MAN01106505 - Digital Business'],
    [2, 7, 9, 'UNC00302027 - Menjadi Insan'],
    [3, 7, 9, 'MEM01303201 - Finance'],
    [5, 7, 9, 'UNC00301007 - Indonesia'],
    [6, 8, 10, 'MAN01103503 - Tax'],
    [0, 9, 11, 'MAN01307302 - Entrepreneurship'],
    [3, 10, 12, 'MEM01303203 - Current Issues'],
    [2, 13, 15, 'MEM01303202 - Operations'],
  ],
  '2026-12-13': [
    [2, 0, 7, 'Training'],
    [3, 0, 2, 'MAN01106511 - Entrepreneurship'],
    [4, 0, 12, 'Training'],
    [1, 1, 4, 'MAN01103101 - Economics'],
    [3, 4, 13, 'Training'],
    [5, 4, 6, 'UKM FDU Kristen 2026'],
    [1, 6, 9, 'MAN01103101 - Economics'],
    [2, 8, 8, ''],
    [2, 10, 12, 'UKM Theater 2026'],
    [1, 10, 13, 'Replacement UKM Theater'],
    [5, 10, 13, 'UKM FDU Katolik 2026'],
  ],
};
