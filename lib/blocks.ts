// Bloklar: bağlantılı soruların hiçbir durumda bozulmamasının garantisi.
//
// Bir "blok" ya tek bir sorudur ya da bir grubun BÜTÜN soruları, bankadaki
// sırasıyla. Uygulamada soru listesi üzerinde yapılan her işlem (test
// oluşturma, kâğıtta taşıma/silme/değiştirme/ekleme, yanlışları tekrar)
// blok düzeyinde yapılır. Böylece bir grup yarım kalamaz, araya başka soru
// giremez, iç sırası değişemez.
//
// Ek güvence: kayıttan ya da yedek dosyasından gelen her liste
// normalizeIds() ile yeniden bloklara çevrilir; bozuk/eksik bir liste
// otomatik onarılır. scripts/check-combos.ts bütün bunları binlerce rastgele
// kombinasyonla dener.

import { getQuestion, questionsOf } from "../data/index.ts";

/** Bir sorunun ait olduğu bloğun id'leri (bankadaki sırayla). */
export function unitOf(id: string): string[] {
  const q = getQuestion(id);
  if (!q) return [];
  if (!q.groupId) return [q.id];
  return questionsOf(q.course)
    .filter((x) => x.groupId === q.groupId)
    .map((x) => x.id);
}

/**
 * Düz bir id listesini bloklara çevirir: bilinmeyen id'ler atılır, tekrarlar
 * çıkarılır, bir grubun tek bir sorusu bile geçse grubun tamamı, ilk geçtiği
 * yerde ve doğru sırayla yer alır.
 */
export function toBlocks(ids: readonly string[]): string[][] {
  const used = new Set<string>();
  const blocks: string[][] = [];
  for (const id of ids) {
    if (used.has(id)) continue;
    const unit = unitOf(id);
    if (!unit.length) continue;
    unit.forEach((u) => used.add(u));
    blocks.push(unit);
  }
  return blocks;
}

export function flatten(blocks: readonly string[][]): string[] {
  return blocks.flat();
}

export function normalizeIds(ids: readonly string[]): string[] {
  return flatten(toBlocks(ids));
}

/** Blok listesini onarır (kayıttan gelen veri için). */
export function normalizeBlocks(blocks: unknown): string[][] {
  if (!Array.isArray(blocks)) return [];
  const ids = blocks.flatMap((b) => (Array.isArray(b) ? b : [])).filter((x): x is string => typeof x === "string");
  return toBlocks(ids);
}

/**
 * Değişmezleri denetler; sorun yoksa boş dizi döner.
 * Testler ve geliştirme sırasında kullanılır.
 */
export function validateOrder(ids: readonly string[]): string[] {
  const errors: string[] = [];
  const seen = new Set<string>();
  for (const id of ids) {
    if (seen.has(id)) errors.push(`${id} iki kez var`);
    seen.add(id);
    if (!getQuestion(id)) errors.push(`${id} bankada yok`);
  }
  let i = 0;
  while (i < ids.length) {
    const unit = unitOf(ids[i]);
    if (unit.length > 1) {
      const slice = ids.slice(i, i + unit.length);
      if (slice.join() !== unit.join()) {
        errors.push(`${getQuestion(ids[i])?.groupId} grubu eksik, bölünmüş ya da sırası bozuk`);
      }
      i += unit.length;
    } else {
      i += 1;
    }
  }
  return errors;
}

// ---------------------------------------------------------------------------
// Kâğıt düzenleme işlemleri (hepsi yeni dizi döner, girdiyi değiştirmez)
// ---------------------------------------------------------------------------

export function moveBlock(blocks: string[][], from: number, to: number): string[][] {
  if (from < 0 || from >= blocks.length) return blocks;
  const t = Math.min(Math.max(0, to), blocks.length - 1);
  const next = [...blocks];
  const [b] = next.splice(from, 1);
  next.splice(t, 0, b);
  return next;
}

export function removeBlock(blocks: string[][], index: number): string[][] {
  return blocks.filter((_, i) => i !== index);
}

export function addBlock(blocks: string[][], questionId: string): string[][] {
  const unit = unitOf(questionId);
  if (!unit.length) return blocks;
  const inPaper = new Set(flatten(blocks));
  if (unit.some((id) => inPaper.has(id))) return blocks; // zaten var
  return [...blocks, unit];
}

/** Kâğıtta henüz olmayan, ayarlara uyan bloklar (soru ekle / değiştir havuzu). */
export function availableBlocks(blocks: string[][], eligible: string[][]): string[][] {
  const inPaper = new Set(flatten(blocks));
  return eligible.filter((u) => !u.some((id) => inPaper.has(id)));
}

/**
 * Bloğu, havuzdan benzer bir blokla değiştirir. Öncelik: aynı konu ve aynı
 * büyüklük, sonra aynı büyüklük, sonra herhangi biri. Havuz boşsa aynen döner.
 */
export function replaceBlock(
  blocks: string[][],
  index: number,
  pool: string[][],
  rand: () => number = Math.random,
): string[][] {
  const current = blocks[index];
  if (!current || !pool.length) return blocks;
  const topic = getQuestion(current[0])?.topic;
  const kind = getQuestion(current[0])?.kind;
  const score = (u: string[]) => {
    const q = getQuestion(u[0]);
    // Önce aynı büyüklük (soru sayısı değişmesin: grup yerine grup gelir),
    // sonra aynı konu, sonra aynı tür; büyüklük tutmazsa en yakını.
    const sizeGap = Math.abs(u.length - current.length);
    return (sizeGap === 0 ? 8 : -sizeGap) + (q?.topic === topic ? 2 : 0) + (q?.kind === kind ? 1 : 0);
  };
  const best = Math.max(...pool.map(score));
  const candidates = pool.filter((u) => score(u) === best);
  const pick = candidates[Math.floor(rand() * candidates.length)];
  const next = [...blocks];
  next[index] = pick;
  return next;
}

/** Soru numaraları: her bloğun ilk sorusunun kâğıttaki numarası (1'den). */
export function blockStartNumbers(blocks: string[][]): number[] {
  const out: number[] = [];
  let n = 1;
  for (const b of blocks) {
    out.push(n);
    n += b.length;
  }
  return out;
}

/** Her soru için grup içindeki konumu (yalnızca çok sorulu bloklar). */
export function groupPositions(ids: readonly string[]): Record<string, { index: number; size: number; firstNumber: number }> {
  const out: Record<string, { index: number; size: number; firstNumber: number }> = {};
  let n = 1;
  for (const block of toBlocks(ids)) {
    if (block.length > 1) block.forEach((id, i) => (out[id] = { index: i, size: block.length, firstNumber: n }));
    n += block.length;
  }
  return out;
}
