import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { askCopy } from '../src/lib/ask/copy.mjs';
import { forEmail, wantsPerson } from '../src/lib/ask/inquiry-wanted.mjs';
import { inquiryText } from '../src/lib/inquiry-text.mjs';

const read = (path) => readFileSync(new URL(path, import.meta.url), 'utf8');

test('an email is offered for price, training, consulting, projects and contact', () => {
  for (const q of [
    '교육 비용은 얼마인가요?', '팀 교육 일정이 궁금해요', '견적 받을 수 있나요', '컨설팅도 하나요?', '담당자 연락처 알려 주세요', '저희 공장에 도입하고 싶어요',
    '프로젝트를 맡기고 싶어요', '문의하고 싶어요', '가격이 어떻게 되나요?',
    'How much does the training cost?', 'Do you offer team training?', 'Can I get a quote?', 'What is your pricing?', 'Can I talk to someone?',
    'How do I contact you?', 'Can we hire your team?', 'Do you do consulting?', 'Can you help our company deploy this?',
  ]) assert.equal(wantsPerson(q), true, q);
});

test('ordinary learning questions stay free of it', () => {
  for (const q of [
    '정책 학습은 어떻게 하나요?', 'cuRobo의 비용 함수는 무엇인가요?', 'NuRec은 언제 쓰나요?', '학습 시간은 얼마나 걸리나요?', '이 프로젝트의 코드는 어디 있나요?',
    '기업들은 공장과 자동차에서 NVIDIA 피지컬 AI를 어떻게 쓰고 있나요?', '강화학습 교육 자료가 있나요?', 'NVIDIA GPU가 없어요. 어떤 실습을 돌려 보거나 결과를 확인할 수 있나요?',
    'How does training a policy work in Isaac Lab?', 'What is a cost function in cuRobo?', 'How much memory does GR00T need?', 'How long does training take?',
    'What happens at contact between the cube and the floor?', 'How are companies using NVIDIA Physical AI in factories and vehicles?', 'How does the project fit together?',
    'I want to train and replay Microduck. Where do I start?', 'Which contact model does Newton use?',
  ]) assert.equal(wantsPerson(q), false, q);
});

test('code blocks and pasted logs stay out of the email', () => {
  const out = forEmail({ q: `막혔어요\n\`\`\`\nTraceback…\n\`\`\`\n${'로그 '.repeat(200)}`, a: '먼저 실행하세요.\n\n```sh\npython run.py\n```\n\n결과를 보세요 [1].\n~~~\nls' }, '(생략)');
  assert.doesNotMatch(out.q + out.a, /Traceback|python run\.py|\bls\b/);
  assert.ok(out.q.length <= 301);
  assert.match(out.a, /먼저 실행하세요[\s\S]*\(생략\)[\s\S]*결과를 보세요/);
});

test('the copied text files still fit, and say the visitor came from here', () => {
  for (const locale of ['en', 'ko']) {
    const source = JSON.parse(read(`../src/data/inquiry/inquiry-${locale}.json`));
    const text = inquiryText(locale, source);
    assert.ok(text.format.greeting.startsWith(source.format.greeting));
    assert.match(text.format.greeting, /Awesome NVIDIA Physical AI/);
    assert.ok(text.topics.other.fields.length && text.copy && text.fallback);
  }
  assert.throws(() => inquiryText('ko', { format: {} }), /no "includeChat"/);
});

test('the module keeps the interface this site relies on', () => {
  const js = read('../public/inquiry/inquiry.js');
  for (const part of ['window.FalconInquiry', 'window.FalconChat', 'falcon:inquiry-ready', 'config.endpoint', 'config.text', 'config.css', 'config.to', 'iq-dialog']) assert.ok(js.includes(part), part);
  assert.doesNotMatch(js, /innerHTML|insertAdjacentHTML|localStorage|sessionStorage/);
  assert.ok(askCopy.ko.inquiryButton && askCopy.en.inquiryButton);
});

test('questions without an answer reach the draft as "unanswered"', () => {
  const chat = read('../src/lib/ask/chat.mjs');
  assert.match(chat, /unanswered: mode === 'tutor' \? undefined : open/);
  assert.match(read('../public/inquiry/inquiry.js'), /unanswered/);
  // The owner's real question must bring up the offer.
  assert.equal(wantsPerson('우리 회사 엔지니어 8명 대상으로 Isaac Lab 교육을 받을 수 있나요? 비용도 궁금해요'), true);
  assert.equal(wantsPerson('Can you train 8 of our engineers on Isaac Lab, and what would it cost?'), true);
  assert.equal(wantsPerson('젠슨 황은 피지컬 AI에 대해 뭐라고 했나요?'), false);
});
