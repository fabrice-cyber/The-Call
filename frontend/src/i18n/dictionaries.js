import rw from './dictionaries/rw.json';
import en from './dictionaries/en.json';

const dictionaries = { rw, en };

export function getDictionary(locale) {
  return dictionaries[locale] ?? dictionaries.rw;
}
