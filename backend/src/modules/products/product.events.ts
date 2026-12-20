import { EventEmitter } from 'events';
import { Types } from 'mongoose';
import { UserInterest } from './product.model';
import Species from '../species/species.model';

export interface AppEvents {
  'identification.created': { userId: string; speciesId?: string; confidence: number };
  'favorite.added': { userId: string; speciesId: string };
  'product.clicked': { userId: string; productId: string };
  'product.dismissed': { userId: string; productId: string };
}

class TypedBus extends EventEmitter {
  emit<K extends keyof AppEvents>(event: K, payload: AppEvents[K]): boolean {
    return super.emit(event, payload);
  }
  on<K extends keyof AppEvents>(event: K, handler: (p: AppEvents[K]) => void | Promise<void>): this {
    return super.on(event, (p: AppEvents[K]) => {
      Promise.resolve(handler(p)).catch((err) => console.error(`[${event}]`, err));
    });
  }
}

export const bus = new TypedBus();

const MIN_CONFIDENCE = 0.7;

export function speciesTags(s: { family: string; genus: string; venomInfo: string }): string[] {
  const tags = [s.family.toLowerCase(), s.genus.toLowerCase()];
  if (/medically significant|dangerous|severe|neurotoxic|necrotic|venomous/i.test(s.venomInfo)) {
    tags.push('venomous');
  }
  return tags;
}

async function bump(userId: string, tags: string[], weight: number) {
  if (!tags.length) return;
  const inc: Record<string, number> = {};
  for (const t of tags) inc[`tags.${t}`] = weight;
  await UserInterest.updateOne({ userId }, { $inc: inc }, { upsert: true });
}

export function registerProductHandlers() {
  bus.on('identification.created', async ({ userId, speciesId, confidence }) => {
    if (!speciesId || confidence < MIN_CONFIDENCE) return;
    const s = await Species.findById(speciesId).lean();
    if (s) await bump(userId, speciesTags(s), 2);
  });

  bus.on('favorite.added', async ({ userId, speciesId }) => {
    const s = await Species.findById(speciesId).lean();
    if (s) await bump(userId, speciesTags(s), 3);
  });

  bus.on('product.clicked', async ({ userId, productId }) => {
    await UserInterest.updateOne(
      { userId },
      { $addToSet: { clicked: new Types.ObjectId(productId) } },
      { upsert: true }
    );
  });

  bus.on('product.dismissed', async ({ userId, productId }) => {
    await UserInterest.updateOne(
      { userId },
      { $addToSet: { dismissed: new Types.ObjectId(productId) } },
      { upsert: true }
    );
  });
}
