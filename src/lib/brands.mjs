// آیکن ساده شبکه‌ها (۲۴×۲۴، خط‌ی). افزودن مورد جدید: یک مسیر بنویسید و در social.yaml همان id را بگذارید.
const s = d => d;
export const brands = {
  telegram: s('<path d="M21 4 3 11l6 2 2 6 3-4 5 4z"/><path d="m9 13 12-9"/>'),
  instagram: s('<rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="1" fill="currentColor"/>'),
  whatsapp: s('<path d="M3 21l1.6-4.8A8.5 8.5 0 1 1 8 19.4z"/><path d="M9 9c0 3 3 6 6 6l1-2-2-1-1 1c-1-.5-2-1.5-2.500-2.500l1-1-1-2z"/>'),
  eitaa: s('<circle cx="12" cy="12" r="9"/><path d="M8 15c2-5 6-5 8 0M12 9v1"/>'),
  linkedin: s('<rect x="3" y="3" width="18" height="18" rx="3"/><path d="M8 11v6M8 7.500v.01M12 17v-6m0 3c0-2 1-3 3-3s2 1.500 2 3v3"/>'),
  youtube: s('<rect x="2.500" y="5" width="19" height="14" rx="4"/><path d="m10 9 5 3-5 3z" fill="currentColor"/>'),
  aparat: s('<circle cx="12" cy="12" r="9"/><path d="m10 8.500 5 3.500-5 3.500z" fill="currentColor"/>'),
  github: s('<path d="M9 19c-4 1-4-2-6-2m12 4v-3c0-1 .1-1.500-.5-2.500 3-.3 6-1.500 6-6.500a5 5 0 0 0-1.300-3.500 4.600 4.600 0 0 0-.1-3.500s-1.100-.3-3.600 1.400a12 12 0 0 0-6.500 0C6.500 2.500 5.400 2.800 5.400 2.800a4.600 4.600 0 0 0-.1 3.500A5 5 0 0 0 4 9.800c0 5 3 6.200 6 6.500-.6.600-.6 1.200-.5 2.500v3"/>'),
  x: s('<path d="M4 4l16 16M20 4 4 20"/>'),
};
