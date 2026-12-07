"use client";
import { useEffect, useState } from "react";
import { setLanguage, type Language } from "@/lib/i18n";
export default function LanguageGate() {
  const [open, setOpen] = useState(false);
  useEffect(() => { if (!localStorage.getItem("ls-language")) setOpen(true); }, []);
  function choose(lang: Language) { setLanguage(lang); setOpen(false); }
  if (!open) return null;
  return <div className="modal-backdrop"><section className="language-modal" role="dialog" aria-modal="true" aria-labelledby="lang-title"><div className="modal-mark">ल</div><p className="eyebrow">WELCOME / स्वागत है</p><h2 id="lang-title">Choose your reading language</h2><p className="muted">अपनी पसंदीदा भाषा चुनें</p><div className="language-options"><button onClick={() => choose("hi")}>हिन्दी <span>हिन्दी में पढ़ें →</span></button><button onClick={() => choose("en")}>English <span>Read in English →</span></button></div><small>You can change this preference later using the language button.</small></section></div>;
}
