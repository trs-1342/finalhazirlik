"use client";

import { useRef, useState } from "react";
import { ALL_QUESTIONS } from "@/data/index";
import { feedbackLink } from "@/lib/config";
import { exportJson, importJson } from "@/lib/storage";
import { useStore } from "@/lib/store";
import type { AppState } from "@/lib/types";
import { Confirm, Segmented } from "./ui";

export function Settings() {
  const { state, dispatch, resetEverything } = useStore();
  const fileRef = useRef<HTMLInputElement>(null);
  const [pendingImport, setPendingImport] = useState<AppState | null>(null);
  const [message, setMessage] = useState("");
  const [askReset, setAskReset] = useState(false);
  const [askHistory, setAskHistory] = useState(false);
  const feedback = feedbackLink("Öneri / geri bildirim", "Ne düşünüyorsun? Neyi değiştirelim?\n\n");

  const download = () => {
    const blob = new Blob([exportJson(state)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `finalhazirlik-yedek-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setMessage("Yedek dosyası indirildi.");
  };

  const onFile = async (f: File | undefined) => {
    if (!f) return;
    try {
      setPendingImport(importJson(await f.text()));
      setMessage("");
    } catch (e) {
      setMessage((e as Error).message);
    }
    if (fileRef.current) fileRef.current.value = "";
  };

  return (
    <>
      <button className="link-btn" onClick={() => dispatch({ type: "go", view: "home" })}>
        ← Ana sayfa
      </button>
      <h1>Ayarlar</h1>

      <div className="stack">
        <section className="card stack">
          <h3>Görünüm</h3>
          <div>
            <div className="label">soruları göster</div>
            <Segmented
              label="Soru görünümü"
              value={state.prefs.layout}
              onChange={(v) => dispatch({ type: "setPrefs", patch: { layout: v } })}
              options={[
                { value: "tek", label: "Tek tek" },
                { value: "liste", label: "Alt alta" },
              ]}
            />
          </div>
          <div>
            <div className="label">yazı boyutu</div>
            <Segmented
              label="Yazı boyutu"
              value={state.prefs.fontScale}
              onChange={(v) => dispatch({ type: "setPrefs", patch: { fontScale: v } })}
              options={[
                { value: 0.9, label: "Küçük" },
                { value: 1, label: "Normal" },
                { value: 1.15, label: "Büyük" },
                { value: 1.3, label: "Çok büyük" },
              ]}
            />
          </div>
        </section>

        <section className="card stack">
          <h3>Kayıt ve yedek</h3>
          <p className="small muted" style={{ margin: 0 }}>
            Her şey bu tarayıcıda otomatik saklanır; internet kesilse ya da sayfa kapansa da kaldığın yerden devam edersin. Tarayıcı verilerini silersen
            kayıt da gider; başka cihaza geçmek ya da güvende olmak için yedek al.
          </p>
          <div className="grid-2">
            <button className="btn block" onClick={download}>
              Yedeği indir (.json)
            </button>
            <button className="btn block" onClick={() => fileRef.current?.click()}>
              Yedekten geri yükle
            </button>
          </div>
          <input ref={fileRef} type="file" accept="application/json,.json" hidden onChange={(e) => onFile(e.target.files?.[0])} />
          {message && <p className="notice">{message}</p>}
        </section>

        <section className="card stack">
          <h3>Silme</h3>
          <div className="grid-2">
            <button className="btn block" disabled={!state.history.length} onClick={() => setAskHistory(true)}>
              Test geçmişini temizle
            </button>
            <button className="btn danger block" onClick={() => setAskReset(true)}>
              Her şeyi sıfırla
            </button>
          </div>
        </section>

        <section className="card stack">
          <h3>Hakkında</h3>
          <p className="small muted" style={{ margin: 0 }}>
            {ALL_QUESTIONS.length} soru. Sorular ders notlarından hazırlanmış çalışma sorularıdır; hocanın gerçek sınavı değildir. Hesap gerekmez, hiçbir
            bilgin sunucuya gönderilmez.
          </p>
          {feedback && (
            <a className="btn block" href={feedback} target="_blank" rel="noreferrer">
              Öneri ya da hata bildir
            </a>
          )}
        </section>
      </div>

      <Confirm
        open={!!pendingImport}
        title="Yedek geri yüklensin mi?"
        body="Bu cihazdaki mevcut ilerlemenin yerine yedekteki gelir."
        confirmLabel="Geri yükle"
        onCancel={() => setPendingImport(null)}
        onConfirm={() => {
          if (pendingImport) dispatch({ type: "replace", state: { ...pendingImport, view: "home" } });
          setPendingImport(null);
        }}
      />
      <Confirm
        open={askHistory}
        title="Test geçmişi silinsin mi?"
        body="Son testlerin listesi temizlenir. Yarım kalan testin ve kâğıt taslağın kalır."
        confirmLabel="Geçmişi temizle"
        danger
        onCancel={() => setAskHistory(false)}
        onConfirm={() => {
          dispatch({ type: "clearHistory" });
          setAskHistory(false);
        }}
      />
      <Confirm
        open={askReset}
        title="Her şey sıfırlansın mı?"
        body="Yarım kalan test, kâğıt taslağı, ayarların ve geçmişin bu cihazdan silinir. Bu geri alınamaz; önce yedek almak isteyebilirsin."
        confirmLabel="Evet, sıfırla"
        danger
        onCancel={() => setAskReset(false)}
        onConfirm={() => {
          setAskReset(false);
          resetEverything();
        }}
      />
    </>
  );
}
