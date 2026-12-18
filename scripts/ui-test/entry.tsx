import { createRoot, type Root } from "react-dom/client";
import { act } from "react";
import { App } from "@/components/App";
import { validateOrder, flatten } from "@/lib/blocks";
(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true;
let root: Root | null = null;
(window as any).__mount = async () => {
  const el = document.createElement("div");
  document.body.appendChild(el);
  await act(async () => { root = createRoot(el); root.render(<App />); });
};
(window as any).__act = act;
(window as any).__validate = (ids: string[]) => validateOrder(ids);
(window as any).__flatten = flatten;
