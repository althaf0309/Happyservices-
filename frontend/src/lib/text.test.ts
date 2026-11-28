import { describe, expect, it } from 'vitest';
import { unavailableMessage } from './coverage';
import { clampDescription, listJoin, serviceTags, servicesHeading, servicesSummary } from './text';

const ALL = [
  'ac-service',
  'refrigerator-repair',
  'washing-machine-repair',
  'plumbing',
  'electrical',
  'cctv-installation',
  'tv-service',
];
const THRISSUR = ['ac-service', 'refrigerator-repair', 'washing-machine-repair'];

describe('district wording', () => {
  it('describes only what a district offers', () => {
    expect(servicesSummary(THRISSUR)).toBe('AC, fridge and washing machine repair');
    expect(servicesSummary(ALL)).toBe('AC, fridge and washing machine repair, plumbing and electrical work and more');
  });

  it('tags Thrissur towns without "Home services"', () => {
    expect(serviceTags(THRISSUR)).toBe('AC · Fridge · Washing machine');
    expect(serviceTags(ALL)).toBe('AC · Fridge · Washing machine · Home services');
  });

  it('uses "Appliance Repair" where only appliances are offered', () => {
    expect(servicesHeading(THRISSUR)).toBe('Appliance Repair');
    expect(servicesHeading(ALL)).toBe('Home & Appliance Services');
  });

  it('joins lists with "and"', () => {
    expect(listJoin(['Thrissur Town', 'Guruvayoor', 'Chalakudy'])).toBe('Thrissur Town, Guruvayoor and Chalakudy');
    expect(listJoin(['Kannur'])).toBe('Kannur');
  });
});

describe('clampDescription', () => {
  it('leaves short text alone', () => {
    expect(clampDescription('Short and sweet.')).toBe('Short and sweet.');
  });

  it('never cuts a word in half', () => {
    const text = 'AC, fridge and washing machine repair in Kannur Town, Thalassery, Mattanur and Panoor and a few more words to push it over';
    const out = clampDescription(text, 80);
    expect(out.length).toBeLessThanOrEqual(81);
    expect(text.startsWith(out.replace(/…$/, ''))).toBe(true);
    expect(out.endsWith('…')).toBe(true);
    expect(out).not.toMatch(/\s…$/);
  });

  it('prefers ending on a full sentence', () => {
    const text = `${'A'.repeat(120)}. Book by phone, WhatsApp or online today please.`;
    expect(clampDescription(text, 150)).toBe(`${'A'.repeat(120)}.`);
  });
});

describe('unavailableMessage', () => {
  const services = [
    { slug: 'ac-service', name: 'AC Service' },
    { slug: 'plumbing', name: 'Plumbing' },
  ];
  const districts = [
    { slug: 'thrissur', name: 'Thrissur', towns: [{ slug: 'guruvayoor', name: 'Guruvayoor' }], services: THRISSUR },
    { slug: 'kannur', name: 'Kannur', towns: [{ slug: 'thalassery', name: 'Thalassery' }], services: ALL },
  ];

  it('blocks a service the town’s district does not offer', () => {
    expect(unavailableMessage(services, districts, 'plumbing', 'guruvayoor')).toMatch(/^Plumbing isn't available in Thrissur/);
  });

  it('allows offered services, other areas and incomplete choices', () => {
    expect(unavailableMessage(services, districts, 'plumbing', 'thalassery')).toBeUndefined();
    expect(unavailableMessage(services, districts, 'ac-service', 'guruvayoor')).toBeUndefined();
    expect(unavailableMessage(services, districts, 'plumbing', 'other')).toBeUndefined();
    expect(unavailableMessage(services, districts, '', 'guruvayoor')).toBeUndefined();
  });
});
