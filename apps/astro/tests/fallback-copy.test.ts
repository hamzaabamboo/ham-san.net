import { expect, test } from 'bun:test';
import { useTranslations } from '../src/i18n/utils';

test('nullable CMS labels are localized in Japanese and Thai', () => {
  const ja = useTranslations('ja');
  const th = useTranslations('th');

  expect(ja('common.records-pending')).toBe('まだ載せていません');
  expect(th('hobbies.untitled')).toBe('ไม่มีชื่อ');
  expect(ja('home.operational-status')).not.toBe('operational-status');
  expect(th('contact.placeholder-message')).toEndWith('…');
});
