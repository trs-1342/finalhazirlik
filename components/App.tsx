"use client";

import { useEffect } from "react";
import { PrintProvider, usePrint } from "@/lib/print";
import { StoreProvider, useStore } from "@/lib/store";
import { Home } from "./Home";
import { PaperEditor } from "./PaperEditor";
import { PrintPaper } from "./PrintPaper";
import { Results } from "./Results";
import { Settings } from "./Settings";
import { Setup } from "./Setup";
import { TestRunner } from "./TestRunner";

export function App() {
  return (
    <StoreProvider>
      <PrintProvider>
        <Shell />
      </PrintProvider>
    </StoreProvider>
  );
}

function Shell() {
  const { state, dispatch, ready, recovered, dismissRecovered, lastSavedOk } = useStore();
  const { job } = usePrint();

  // Öğrencinin yazı boyutu tercihi bütün sayfaya uygulanır.
  useEffect(() => {
    document.documentElement.style.setProperty("--scale", String(state.prefs.fontScale));
  }, [state.prefs.fontScale]);

  // Ekran değişince başa kaydır.
  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, [state.view]);

  return (
    <>
      <div className="screen-only shell">
        <header className="topbar">
          <button className="brand" onClick={() => dispatch({ type: "go", view: "home" })} aria-label="Ana sayfa">
            <span className="brand-dot" /> Final Hazırlık
          </button>
          <div className="topbar-right">
            {ready && (
              <span className={`saved ${lastSavedOk ? "" : "err"}`} aria-live="polite">
                {lastSavedOk ? "Otomatik kaydediliyor" : "Kaydedilemedi"}
              </span>
            )}
            <button className="btn small ghost" onClick={() => dispatch({ type: "go", view: "settings" })}>
              Ayarlar
            </button>
          </div>
        </header>

        {recovered !== "none" && (
          <div className="notice" role="status" style={{ marginBottom: 12 }}>
            {recovered === "backup"
              ? "Son kayıt okunamadı, bir önceki sağlam kayıttan devam ediyorsun."
              : "Kayıt okunamadı, boş bir sayfayla açıldı. Bozuk kayıt silinmedi; Ayarlar'dan yedeğin varsa geri yükleyebilirsin."}{" "}
            <button className="link-btn" onClick={dismissRecovered}>
              Tamam
            </button>
          </div>
        )}

        {!ready ? (
          <div className="skeleton" aria-label="Yükleniyor" />
        ) : (
          <main>
            {state.view === "home" && <Home />}
            {state.view === "setup" && <Setup />}
            {state.view === "paper" && <PaperEditor />}
            {state.view === "test" && <TestRunner />}
            {state.view === "results" && <Results />}
            {state.view === "settings" && <Settings />}
          </main>
        )}
      </div>
      <div className="print-only">{job && <PrintPaper job={job} />}</div>
    </>
  );
}
