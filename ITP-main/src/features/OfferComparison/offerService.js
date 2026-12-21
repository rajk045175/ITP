// src/features/OfferComparison/offerService.js
import { loadFeatureData, saveFeatureData, makeId } from '../../utils/featureStorage';

const NAMESPACE = 'offerComparison';

export const WORK_MODES = ['Work from Office', 'Hybrid', 'Remote'];

export function loadOffers(registerNumber) {
  return loadFeatureData(NAMESPACE, registerNumber, []);
}

export function saveOffers(registerNumber, offers) {
  return saveFeatureData(NAMESPACE, registerNumber, offers);
}

export function createEmptyOffer() {
  return {
    id: makeId('offer'),
    company: '',
    role: '',
    ctc: '',
    inHand: '',
    location: '',
    workMode: WORK_MODES[0],
    bondDuration: '',
    serviceAgreement: '',
    benefits: '',
    joiningDate: '',
    workingHours: '',
    growthOpportunities: '',
    createdAt: new Date().toISOString(),
  };
}

export function addOffer(registerNumber, offer) {
  const next = [offer, ...loadOffers(registerNumber)];
  saveOffers(registerNumber, next);
  return next;
}

export function updateOffer(registerNumber, id, patch) {
  const next = loadOffers(registerNumber).map((o) => (o.id === id ? { ...o, ...patch } : o));
  saveOffers(registerNumber, next);
  return next;
}

export function deleteOffer(registerNumber, id) {
  const next = loadOffers(registerNumber).filter((o) => o.id !== id);
  saveOffers(registerNumber, next);
  return next;
}

function parseNumeric(value) {
  const n = parseFloat(String(value).replace(/[^0-9.]/g, ''));
  return Number.isFinite(n) ? n : null;
}

/**
 * Builds a neutral, factual comparison summary — highest/lowest CTC, bond
 * duration, etc. Deliberately does NOT pick a "best" offer; it only
 * surfaces the raw differences so the student can decide.
 */
export function buildComparisonSummary(offers) {
  if (offers.length < 2) return null;

  const ctcValues = offers.map((o) => ({ id: o.id, company: o.company, value: parseNumeric(o.ctc) }));
  const inHandValues = offers.map((o) => ({ id: o.id, company: o.company, value: parseNumeric(o.inHand) }));
  const bondValues = offers.map((o) => ({ id: o.id, company: o.company, value: parseNumeric(o.bondDuration) }));

  function highestOf(values) {
    const valid = values.filter((v) => v.value !== null);
    if (!valid.length) return null;
    return valid.reduce((a, b) => (b.value > a.value ? b : a));
  }
  function lowestOf(values) {
    const valid = values.filter((v) => v.value !== null);
    if (!valid.length) return null;
    return valid.reduce((a, b) => (b.value < a.value ? b : a));
  }

  return {
    highestCtc: highestOf(ctcValues),
    highestInHand: highestOf(inHandValues),
    lowestBond: lowestOf(bondValues),
    highestBond: highestOf(bondValues),
    remoteOptions: offers.filter((o) => o.workMode === 'Remote').map((o) => o.company),
  };
}

/**
 * Neutral pros/cons for a single offer, derived only from the fields the
 * student entered — this is decision SUPPORT, not a decision.
 */
export function buildDecisionNotes(offer) {
  const notes = { advantages: [], disadvantages: [] };
  const ctc = parseNumeric(offer.ctc);
  const bond = parseNumeric(offer.bondDuration);

  if (offer.workMode === 'Remote') notes.advantages.push('Remote work offers flexibility and no relocation cost.');
  if (offer.workMode === 'Work from Office') notes.disadvantages.push('On-site role may require relocation or commute.');
  if (bond !== null && bond > 12) notes.disadvantages.push(`Bond duration of ${offer.bondDuration} is relatively long — check the exit terms.`);
  if (bond !== null && bond <= 12) notes.advantages.push('Shorter bond period gives more flexibility to switch later.');
  if (offer.growthOpportunities?.trim()) notes.advantages.push(`Stated growth path: ${offer.growthOpportunities}`);
  if (!offer.benefits?.trim()) notes.disadvantages.push('No benefits listed yet — confirm health insurance, PF, etc. with HR.');
  if (ctc !== null && ctc < 4) notes.disadvantages.push('CTC is on the lower side compared to typical campus offers — verify in-hand breakup.');

  if (notes.advantages.length === 0) notes.advantages.push('Add more offer details to see tailored advantages.');
  if (notes.disadvantages.length === 0) notes.disadvantages.push('No obvious concerns detected from the details provided.');

  return notes;
}
