// Who runs this site, for the footer. All of it comes from data/company.json; a part that is null is left out.
import company from '../data/company.json' with { type: 'json' };

const labels = {
  en: { about: 'About the operator', ceo: 'CEO', registration: 'Business registration no.', home: 'About Falcon Eyes' },
  ko: { about: '운영사 정보', ceo: '대표', registration: '사업자등록번호', home: '회사 소개' },
};

/** @returns {{ about: string, home: string, name: string, facts: string[], email: string, policies: [string, string][] }} */
export function companyFacts(locale, data = company) {
  const t = labels[locale];
  const own = data[locale];
  const line = (label, value) => (value ? `${label}${locale === 'ko' ? ' ' : ': '}${value}` : '');
  return {
    about: t.about, home: t.home, name: own.name, email: data.email, policies: own.policies,
    facts: [line(t.ceo, own.ceo), line(t.registration, data.registration), own.address].filter(Boolean),
  };
}

export const privacyUrl = (locale) => company[locale].policies[0][1];
