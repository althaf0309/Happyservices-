/** "AC Service" -> "AC service", "Refrigerator Repair" -> "refrigerator repair" (mid-sentence form). */
export function servicePhrase(name: string): string {
  return name
    .split(' ')
    .map((word) => (word.length > 1 && word === word.toUpperCase() ? word : word.toLowerCase()))
    .join(' ');
}

/** Sentence-start form: "AC service", "Refrigerator repair". */
export function serviceLabel(name: string): string {
  const phrase = servicePhrase(name);
  return phrase.charAt(0).toUpperCase() + phrase.slice(1);
}

/** The appliance/trade noun: "AC Service" -> "AC", "Washing Machine Repair" -> "washing machine". */
export function serviceNoun(name: string): string {
  const stripped = name.replace(/\s+(Service|Services|Repair|Installation)$/i, '');
  return servicePhrase(stripped);
}

/** ["a", "b", "c"] -> "a, b and c". */
export function listJoin(items: string[]): string {
  return items.length < 2 ? (items[0] ?? '') : `${items.slice(0, -1).join(', ')} and ${items[items.length - 1]}`;
}

const APPLIANCES: [slug: string, noun: string][] = [
  ['ac-service', 'AC'],
  ['refrigerator-repair', 'fridge'],
  ['washing-machine-repair', 'washing machine'],
];
const TRADES: [slug: string, noun: string][] = [
  ['plumbing', 'plumbing'],
  ['electrical', 'electrical'],
];

/** What a district offers, in words: "AC, fridge and washing machine repair, plumbing and electrical work and more". */
export function servicesSummary(offered: string[]): string {
  const appliances = APPLIANCES.filter(([slug]) => offered.includes(slug)).map(([, noun]) => noun);
  const trades = TRADES.filter(([slug]) => offered.includes(slug)).map(([, noun]) => noun);
  const parts = [
    appliances.length ? `${listJoin(appliances)} repair` : '',
    trades.length ? `${listJoin(trades)} work` : '',
  ].filter(Boolean);
  const more = offered.length > appliances.length + trades.length;
  const text = parts.join(', ') || 'Home and appliance services';
  return more ? `${text} and more` : text;
}

/** Short tag line for a town in a district: "AC · Fridge · Washing machine · Home services". */
export function serviceTags(offered: string[]): string {
  const appliances = APPLIANCES.filter(([slug]) => offered.includes(slug)).map(([, noun]) => noun.charAt(0).toUpperCase() + noun.slice(1));
  const hasOthers = offered.length > appliances.length;
  return [...appliances, ...(hasOthers ? ['Home services'] : [])].join(' · ');
}

/** Trim to `max` characters without cutting a word or a sentence in half. */
export function clampDescription(text: string, max = 160): string {
  if (text.length <= max) return text;
  const cut = text.slice(0, max);
  const sentence = cut.lastIndexOf('. ');
  if (sentence > max * 0.6) return cut.slice(0, sentence + 1);
  return `${cut.slice(0, cut.lastIndexOf(' ')).replace(/[,;:—-]+$/, '')}…`;
}

/** Page heading for a place: "Home & Appliance Services" where home services are offered, else "Appliance Repair". */
export function servicesHeading(offered: string[]): string {
  const appliancesOnly = offered.length > 0 && offered.every((slug) => APPLIANCES.some(([a]) => a === slug));
  return appliancesOnly ? 'Appliance Repair' : 'Home & Appliance Services';
}
