// When an answer should offer an email to Falcon Eyes: the visitor asks about price, team
// training, consulting, a project or reaching someone. "Training a policy" and "cost function"
// are everyday words on this site, so single words are not enough.
const WANTED = [
  // Korean
  /견적|단가|수강료|컨설팅|외주|용역|팔콘\s?아이즈/,
  /(비용|가격|요금)(은|이|을|도|에|과|와|\s|$|\?)(?!\s?(함수|맵|지도|최소))/,
  /(교육|강의|워크숍|구축|프로젝트|도입|서비스|상담).{0,14}(얼마|예산|신청|맡기|맡길|의뢰|일정|받고\s?싶|받을\s?수|해\s?주|도와|도움)/,
  /(문의|상담|의뢰)(하|드리|할|를|을|는|은|\s|$|\?)|(연락처|담당자|전화번호|이메일\s?주소)/,
  /(우리|저희|당사|사내)\s?(회사|팀|공장|현장|직원).{0,24}(교육|구축|도입|프로젝트|도와|맡기)/,
  // English
  /\b(pricing|price|quotation|consult(ing|ant|ation)|falcon\s?eyes)\b/i,
  /\b(get|need|send|request)\b.{0,16}\bquote\b/i,
  /\bhow much\b.{0,40}\b(cost|charge|pay)\b|\bcosts?\b.{0,20}\b(training|course|workshop|project|deployment|service)s?\b/i,
  /\b(team|staff|employee|corporate|company|in-house|on-site|onsite)\b.{0,12}\btraining\b|\btraining\b.{0,24}\b(for|of) (my|our) (team|staff|company|engineers|employees)\b|\btrain (my|our) (team|staff|engineers|employees)\b/i,
  /\btrain(ing)?\b.{0,30}\b(engineers?|employees|staff|people|students)\b/i,
  /\b(hire|contract|outsource)\b.{0,24}\b(you|someone|team|engineer|project)\b|\bwork with (you|your team)\b/i,
  /\b(contact|email|call|reach|talk to|speak (to|with))\b.{0,16}\b(you|someone|somebody|sales|a person|a human|your team|the team)\b/i,
  /\b(my|our) (company|team|factory|business)\b.{0,40}\b(project|deploy|deployment|help|workshop)\b|\bhelp (my|our) (company|team|factory|business)\b/i,
];
export const wantsPerson = (question) => WANTED.some((pattern) => pattern.test(String(question ?? '')));

/** A conversation as it may go into an email: no code blocks, and no pasted logs inside a question. */
export function forEmail({ q, a }, leftOut) {
  const cut = (text) => String(text ?? '').replace(/(^|\n)\s*(`{3,}|~{3,})[\s\S]*?(\n\s*\2\s*(?=\n|$)|$)/g, `$1${leftOut}`);
  const question = cut(q).replace(/\s+/g, ' ').trim();
  return { q: question.length > 300 ? `${question.slice(0, 300).trim()}…` : question, a: cut(a).trim() };
}
