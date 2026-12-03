import { isAuthorized, isReport, reportEmail, type ReportPayload } from './reportEmail';
import { stopName } from './stopNames';

const dish: ReportPayload = {
  id: 'r1',
  kind: 'dish',
  target: 'd1',
  at: '2026-12-02T10:00:00Z',
  reporterId: 'u-me',
  reporter: 'Maya',
  ternary: 'Sunday Swimmers',
  details: {
    name: 'Strawberry Smoothie',
    foods: ['Strawberries, frozen', 'Almond milk'],
    stop: 'iceland',
    sharedBy: 'Aiden',
    sharedById: 'u-aiden',
  },
};

describe('the report-email function', () => {
  it('only takes reports with the shared secret', () => {
    expect(isAuthorized('Bearer s3cret', 's3cret')).toBe(true);
    expect(isAuthorized('Bearer wrong!', 's3cret')).toBe(false);
    expect(isAuthorized(null, 's3cret')).toBe(false);
    expect(isAuthorized('Bearer ', '')).toBe(false);
  });

  it('knows a report from anything else', () => {
    expect(isReport(dish)).toBe(true);
    expect(isReport({ id: 'r1', kind: 'other', target: 'x' })).toBe(false);
    expect(isReport(null)).toBe(false);
  });

  it('says what was reported, by whom, and the ids to act on it', () => {
    const { subject, text } = reportEmail(dish, stopName);
    expect(subject).toBe('Tern report: a recipe');
    expect(text).toContain(
      'Maya reported a recipe “Strawberry Smoothie” in the ternary “Sunday Swimmers”.',
    );
    expect(text).toContain('Shared by: Aiden (u-aiden)');
    expect(text).toContain('At: Iceland');
    expect(text).toContain('Foods: Strawberries, frozen; Almond milk');
    expect(text).toContain('Report: r1 (target d1)');
  });

  it('still sends one when what was reported is gone', () => {
    const { subject, text } = reportEmail({
      ...dish,
      kind: 'member',
      reporter: null,
      details: null,
    });
    expect(subject).toBe('Tern report: a member name');
    expect(text).toContain('Someone reported a member name “left since”');
  });
});
