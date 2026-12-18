"use client";

import { useMemo, useState } from "react";
import { COURSES, topicsOf } from "@/data/courses";
import { flatten } from "@/lib/blocks";
import { countEligible, createAttempt, defaultSettings, eligibleBlocks, newId, pickBlocks } from "@/lib/quiz";
import { useStore } from "@/lib/store";
import type { CourseId, Paper, TestSettings } from "@/lib/types";
import { Chip, Confirm, Segmented, Toggle } from "./ui";

const COUNT_OPTIONS = [5, 10, 15, 20, 30];
const TIME_OPTIONS = [
  { value: 0, label: "Süre yok" },
  { value: 15, label: "15 dk" },
  { value: 30, label: "30 dk" },
  { value: 60, label: "60 dk" },
  { value: 90, label: "90 dk" },
];

export function Setup() {
  const { state, dispatch } = useStore();
  const course = state.setupCourse as CourseId;
  const topics = topicsOf(course);
  const saved: TestSettings = state.lastSettings[course] ?? defaultSettings(course, topics.map((t) => t.id));
  // Ekranda seçili görünen sayı ile başlatılan sayı hep aynı olsun:
  // listede olmayan bir sayı (eski kayıttan) en yakın seçeneğe yuvarlanır.
  const s: TestSettings =
    saved.count === 999 || COUNT_OPTIONS.includes(saved.count)
      ? saved
      : { ...saved, count: COUNT_OPTIONS.reduce((a, b) => (Math.abs(b - saved.count) < Math.abs(a - saved.count) ? b : a)) };
  const [pending, setPending] = useState<null | "test" | "paper">(null);

  // Her değişiklik anında kaydedilir; sayfa yenilense de ayarlar kalır.
  const update = (patch: Partial<TestSettings>) => dispatch({ type: "saveSettings", course, settings: { ...s, ...patch } });

  const eligible = useMemo(() => countEligible(course, s), [course, s]);
  const perTopic = useMemo(() => {
    const m = new Map<string, number>();
    for (const t of topics) m.set(t.id, countEligible(course, { ...s, topics: [t.id] }));
    return m;
  }, [course, s, topics]);
  const effective = Math.min(s.count, eligible);
  const linkedCount = useMemo(
    () => eligibleBlocks(course, { ...s, includeLinked: true }).filter((b) => b.length > 1).length,
    [course, s],
  );

  const toggleTopic = (id: string) =>
    update({ topics: s.topics.includes(id) ? s.topics.filter((t) => t !== id) : [...s.topics, id] });

  const startTest = () => {
    const ids = flatten(pickBlocks(course, s));
    dispatch({ type: "start", attempt: createAttempt(course, s, ids) });
  };

  const makePaper = () => {
    const blocks = pickBlocks(course, s);
    const n = flatten(blocks).length;
    const paper: Paper = {
      id: newId(),
      course,
      title: `${COURSES[course].short} Final Deneme Sınavı`,
      durationText: course === "algoritma" ? `${Math.max(10, n * 3)} dakika` : "90 dakika",
      blocks,
      settings: s,
      showNameFields: true,
      showAnswerGrid: true,
      lines: {},
      createdAt: Date.now(),
    };
    dispatch({ type: "openPaper", paper });
  };

  const tryStart = () => (state.active ? setPending("test") : startTest());
  const tryPaper = () => (state.paper ? setPending("paper") : makePaper());

  return (
    <>
      <button className="link-btn" onClick={() => dispatch({ type: "go", view: "home" })}>
        ← Dersler
      </button>
      <h1>{COURSES[course].name}</h1>
      <p className="lead">Testini kendin kur. Seçimlerin otomatik saklanır.</p>

      <div className="stack">
        <section className="card">
          <div className="row between">
            <h3>Konular</h3>
            <div className="row">
              <button className="link-btn" onClick={() => update({ topics: topics.map((t) => t.id) })}>
                Hepsi
              </button>
              <button className="link-btn" onClick={() => update({ topics: [] })}>
                Hiçbiri
              </button>
            </div>
          </div>
          <div className="chips" style={{ marginTop: 8 }}>
            {topics.map((t) => (
              <Chip key={t.id} on={s.topics.includes(t.id)} onClick={() => toggleTopic(t.id)}>
                {t.label} <span className="count">{perTopic.get(t.id)}</span>
              </Chip>
            ))}
          </div>
        </section>

        <section className="card">
          <h3>Soru tipi</h3>
          <Toggle checked={s.includeMcq} onChange={(v) => update({ includeMcq: v })} title="Test" desc="Çoktan seçmeli, otomatik puanlanır." />
          <Toggle
            checked={s.includeOpen}
            onChange={(v) => update({ includeOpen: v })}
            title="Klasik"
            desc="Cevabını yazarsın, örnek cevapla karşılaştırıp kendini puanlarsın."
          />
          <Toggle
            checked={s.includeLinked}
            onChange={(v) => update({ includeLinked: v })}
            title="Bağlantılı sorular"
            desc={`Aynı koda, tabloya ya da grafa bağlı soru grupları; bazılarında bir cevap sonrakinin girdisi. Gruplar hep bütün ve sırayla gelir (${linkedCount} grup uygun).`}
          />
        </section>

        <section className="card">
          <div className="row between">
            <h3>Soru sayısı</h3>
            <span className="small muted">{eligible} uygun soru</span>
          </div>
          <Segmented
            label="Soru sayısı"
            value={s.count}
            onChange={(v) => update({ count: v })}
            options={[...COUNT_OPTIONS.map((n) => ({ value: n, label: String(n) })), { value: 999, label: "Hepsi" }]}
          />
          {s.count > eligible && eligible > 0 && s.count !== 999 && (
            <p className="small muted" style={{ marginBottom: 0 }}>
              Bu seçimle en fazla {eligible} soru var, o kadarı gelecek.
            </p>
          )}
        </section>

        <section className="card">
          <h3>Nasıl çözmek istersin?</h3>
          <Segmented
            label="Mod"
            value={s.mode}
            onChange={(v) => update({ mode: v })}
            options={[
              { value: "pratik", label: "Pratik" },
              { value: "sinav", label: "Sınav" },
            ]}
          />
          <p className="small muted">
            {s.mode === "pratik"
              ? "Her sorudan sonra doğru cevabı ve kısa çözümü görürsün."
              : "Cevapları sonunda görürsün; cevabını değiştirebilirsin, gerçek sınav gibi."}
          </p>
          <div className="label" style={{ marginTop: 8 }}>
            süre
          </div>
          <Segmented label="Süre" value={s.timeLimitMin} onChange={(v) => update({ timeLimitMin: v })} options={TIME_OPTIONS} />
          <Toggle checked={s.shuffleQuestions} onChange={(v) => update({ shuffleQuestions: v })} title="Soruları karıştır" desc="Bağlantılı grupların içi karışmaz." />
          <Toggle checked={s.shuffleOptions} onChange={(v) => update({ shuffleOptions: v })} title="Şıkları karıştır" desc="Cevap harfini ezberlemeyi önler." />
        </section>

        {eligible === 0 ? (
          <p className="notice">Bu seçimle hiç soru yok. En az bir konu ve bir soru tipi seç.</p>
        ) : (
          <div className="grid-2">
            <button className="btn primary block" onClick={tryStart}>
              {effective} soruyla teste başla
            </button>
            <button className="btn block" onClick={tryPaper}>
              Sınav kâğıdı hazırla (PDF)
            </button>
          </div>
        )}
      </div>

      <Confirm
        open={pending !== null}
        title={pending === "test" ? "Yarım kalan testin var" : "Düzenlediğin bir kâğıt var"}
        body={
          pending === "test"
            ? "Yeni test başlatırsan yarım kalan testteki cevaplar silinir."
            : "Yeni kâğıt hazırlarsan önceki kâğıt taslağı silinir."
        }
        confirmLabel={pending === "test" ? "Yeni testi başlat" : "Yeni kâğıt hazırla"}
        danger
        onCancel={() => setPending(null)}
        onConfirm={() => {
          const p = pending;
          setPending(null);
          if (p === "test") startTest();
          else makePaper();
        }}
      />
    </>
  );
}
