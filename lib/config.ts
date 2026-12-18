// Siteye özgü ayarlar. Kişisel bilgi (ad, e-posta) buraya yazılmaz.

export const SITE = {
  name: "Final Hazırlık",
  tagline: "Konunu seç, kendini dene, kâğıda dök.",
  url: "https://finalhazirlik.vercel.app",
};

/**
 * Geri bildirim: GitHub Issues sayfası. Repo herkese açıksa öğrenciler buradan
 * hata bildirebilir ya da öneri yazabilir. Repo gizliyse null yap; düğmeler gizlenir.
 */
export const FEEDBACK = {
  issuesUrl: "https://github.com/trs-1342/finalhazirlik/issues/new" as string | null,
};

export function feedbackLink(title: string, body: string): string | null {
  if (!FEEDBACK.issuesUrl) return null;
  const p = new URLSearchParams({ title, body });
  return `${FEEDBACK.issuesUrl}?${p.toString()}`;
}
