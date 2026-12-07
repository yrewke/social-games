import type { Lang } from '../game/engine';

/** Built-in avatars: the twelve Chinese zodiac animals (Microsoft Fluent Emoji, MIT). */
export const ZODIAC = [
  { id: 'rat', en: 'Rat', ar: 'الفأر' },
  { id: 'ox', en: 'Ox', ar: 'الثور' },
  { id: 'tiger', en: 'Tiger', ar: 'النمر' },
  { id: 'rabbit', en: 'Rabbit', ar: 'الأرنب' },
  { id: 'dragon', en: 'Dragon', ar: 'التنين' },
  { id: 'snake', en: 'Snake', ar: 'الأفعى' },
  { id: 'horse', en: 'Horse', ar: 'الحصان' },
  { id: 'goat', en: 'Goat', ar: 'الماعز' },
  { id: 'monkey', en: 'Monkey', ar: 'القرد' },
  { id: 'rooster', en: 'Rooster', ar: 'الديك' },
  { id: 'dog', en: 'Dog', ar: 'الكلب' },
  { id: 'pig', en: 'Pig', ar: 'الخنزير' },
] as const;

/** Google profile photos only; any other URL is rejected here and by the rules. */
const GOOGLE_PHOTO = /^https:\/\/lh3\.googleusercontent\.com\/[A-Za-z0-9_=/.-]+$/;

export const isValidAvatar = (a: string | undefined): a is string =>
  !!a && (ZODIAC.some((z) => z.id === a) || (a.length <= 400 && GOOGLE_PHOTO.test(a)));

export const randomZodiac = () => ZODIAC[Math.floor(Math.random() * ZODIAC.length)].id;

export const avatarSrc = (a: string) => (a.startsWith('https://') ? a : `/avatars/${a}.webp`);

export const avatarLabel = (a: string, lang: Lang) => ZODIAC.find((z) => z.id === a)?.[lang] ?? '';
