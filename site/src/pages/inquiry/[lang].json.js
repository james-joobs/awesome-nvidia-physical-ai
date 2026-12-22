// The draft's text for this site, one file per language (see src/lib/inquiry-text.mjs).
import en from '../../data/inquiry/inquiry-en.json';
import ko from '../../data/inquiry/inquiry-ko.json';
import { inquiryText } from '../../lib/inquiry-text.mjs';

const texts = { en, ko };
export const getStaticPaths = () => Object.keys(texts).map((lang) => ({ params: { lang } }));
export const GET = ({ params: { lang } }) => new Response(JSON.stringify(inquiryText(lang, texts[lang])), { headers: { 'Content-Type': 'application/json' } });
