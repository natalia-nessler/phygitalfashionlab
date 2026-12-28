import type { CaseCopy, Project } from './types';
import english from '../components/site/en.json';
import russian from '../components/site/ru.json';

function copy(lang: 'en' | 'ru'): CaseCopy {
  const { title, description } = (lang === 'ru' ? russian : english)['dog-avatars'];
  return {
    metaTitle: title,
    metaDescription: description,
    title: title.replace(' — Phygital Fashion Lab', ''),
    meta: lang === 'ru' ? 'Индивидуальные аватары' : 'Custom avatars',
    ogImage: '/site/assets/dog-avatars/collection.png',
    ogSize: { width: 1920, height: 1080 },
    blocks: [],
  };
}

export const dogAvatars: Project = {
  slug: 'clo3d-dog-avatars',
  year: 2025,
  published: '2026-12-28',
  provider: 'natalia',
  en: copy('en'),
  ru: copy('ru'),
};
