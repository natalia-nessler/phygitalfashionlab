import type { PersonKey } from '../content/people';

// Keep the short filter IDs for old bookmarks and the project cards.
export const specialists = [
  {
    id: 'natalia',
    slug: 'natalia-nessler',
    en: { name: 'Natalia Nessler', intro: 'Selected projects by Natalia Nessler', empty: '' },
    ru: { name: 'Наталья Несслер', intro: 'Проекты Натальи Несслер', empty: '' },
  },
  {
    id: 'polina',
    slug: 'polina-kosareva',
    en: {
      name: 'Polina Kosareva', intro: 'Selected projects by Polina Kosareva',
      empty: 'Polina Kosareva’s first case study is coming soon.',
    },
    ru: {
      name: 'Полина Косарева', intro: 'Проекты Полины Косаревой',
      empty: 'Здесь скоро появится первый проект Полины Косаревой.',
    },
  },
] as const satisfies readonly { id: PersonKey; slug: string; en: ProfileCopy; ru: ProfileCopy }[];

type ProfileCopy = { name: string; intro: string; empty: string };
export type Specialist = typeof specialists[number];

export function specialistPaths() {
  return specialists.map(specialist => ({
    params: { slug: specialist.slug }, props: { specialist },
  }));
}
