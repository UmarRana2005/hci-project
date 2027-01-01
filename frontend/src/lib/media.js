const FEMALE_NAMES = ['zoya', 'farhana', 'ayesha', 'sana', 'fatima', 'maryam', 'hira', 'amna'];

export function avatarFor(name = '') {
  const first = name.trim().toLowerCase().split(/\s+/)[0];
  return FEMALE_NAMES.includes(first) ? '/images/girl_avatar.jpg' : '/images/boy_avatar.jpg';
}

const COURSE_IMAGES = [
  { match: 'database', src: '/images/database_system.jpg' },
  { match: 'discrete', src: '/images/discrete_math.jpg' },
  { match: 'technical', src: '/images/technical_writing.jpg' },
  { match: 'writing', src: '/images/technical_writing.jpg' },
  { match: 'web', src: '/images/web_programing.jpg' },
];

export function courseImageFor(title = '') {
  const lower = title.toLowerCase();
  const hit = COURSE_IMAGES.find((entry) => lower.includes(entry.match));
  return hit ? hit.src : '/images/web_programing.jpg';
}
