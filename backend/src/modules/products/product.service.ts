import Product, { IProduct, UserInterest } from './product.model';
import Species from '../species/species.model';
import { speciesTags } from './product.events';

const BASE_TAGS = ['general'];

function score(p: IProduct, weights: Map<string, number>, context: string[]): number {
  let s = 0;
  for (const t of p.tags) {
    s += weights.get(t) ?? 0;
    if (context.includes(t)) s += 5;
  }
  return s;
}

export async function recommendForUser(userId: string, limit = 6) {
  const interest = await UserInterest.findOne({ userId }).lean();
  const weights = new Map<string, number>(Object.entries(interest?.tags ?? {}));
  const excluded = new Set((interest?.dismissed ?? []).map(String));

  const products = await Product.find({ active: true }).lean<IProduct[]>();
  return products
    .filter((p) => !excluded.has(String(p._id)))
    .map((p) => ({ p, s: score(p, weights, BASE_TAGS) }))
    .sort((a, b) => b.s - a.s)
    .slice(0, limit)
    .map(({ p }) => p);
}

export async function recommendForSpecies(speciesId: string, limit = 4) {
  const sp = await Species.findById(speciesId).lean();
  if (!sp) return null;
  const context = [...speciesTags(sp), ...BASE_TAGS];
  const products = await Product.find({ active: true, tags: { $in: context } }).lean<IProduct[]>();
  return products
    .map((p) => ({ p, s: score(p, new Map(), context) }))
    .sort((a, b) => b.s - a.s)
    .slice(0, limit)
    .map(({ p }) => p);
}
