import type { CaseCopy, Project } from './types';
import english from '../components/site/en.json';
import russian from '../components/site/ru.json';

function copy(lang: 'en' | 'ru'): CaseCopy {
  const ru = lang === 'ru';
  const { title, description } = (ru ? russian : english).jackets;
  const names = ru
    ? ['Жакет в клетку', 'Льняной жакет']
    : ['Checked jacket', 'Linen jacket'];
  return {
    metaTitle: title,
    metaDescription: description,
    title: title.replace(' — Phygital Fashion Lab', ''),
    meta: ru ? '3D-разработка лекал · Учебный проект' : '3D pattern development · Course project',
    ogImage: '/site/assets/cover-jackets.jpg',
    ogSize: { width: 1536, height: 1024 },
    blocks: [{
      kind: 'result',
      media: ['check', 'linen'].map((look, i) => ({
        kind: 'video' as const,
        src: `/site/assets/jackets/${look}-process${ru ? '-ru' : ''}.mp4`,
        poster: `/site/assets/jackets/${look}-muslin.webp`,
        ratio: 960 / 1428,
        label: ru ? `${names[i]} в CLO3D от референса до виртуальной примерки`
          : `Drafting the ${names[i].toLowerCase()} in CLO3D, from reference to digital fitting`,
      })),
    }],
  };
}

export const jackets: Project = {
  slug: '3d-pattern-drafting-jackets',
  year: 2026,
  published: '2026-12-26',
  provider: 'natalia',
  en: copy('en'),
  ru: copy('ru'),
};
