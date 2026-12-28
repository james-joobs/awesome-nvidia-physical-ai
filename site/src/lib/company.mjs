// Who runs this site, for the footer. All of it comes from data/company.json; a fact without a value is left out.
import company from '../data/company.json' with { type: 'json' };

const labels = { en: { about: 'About the operator', home: 'About Falcon Eyes' }, ko: { about: '운영사 정보', home: '회사 소개' } };

export function companyFacts(locale, data = company) {
  const own = data[locale];
  return { ...labels[locale], ...own, facts: own.facts.filter(({ value }) => value) };
}

export const companyEmail = company.en.facts.find(({ id }) => id === 'email').value;
export const privacyUrl = (locale) => company[locale].links.find(({ emphasis }) => emphasis).href;
export const termsUrl = (locale) => company[locale].links.find(({ href }) => href.endsWith('/terms')).href;
