"use client";
import Link from "next/link";
import { useState } from "react";
import { Search, Menu, Globe2 } from "lucide-react";
import { categories } from "@/data/news";
import { useLanguage, setLanguage } from "@/lib/i18n";
export default function Header() {
  const [menu, setMenu] = useState(false);
  const { language, t } = useLanguage();
  const changeLanguage = () => setLanguage(language === "en" ? "hi" : "en");
  return <header className="site-header"><div className="topline"><span>Independent journalism. Informed perspectives.</span><span>Lokpriya Samachar</span></div>
    <div className="brand-row"><Link href="/" className="brand"><img src="/logo.svg" alt="Lokpriya Samachar" /></Link><div className="header-actions"><Link className="icon-button" aria-label="Search" href="/search"><Search size={19}/></Link><button className="language-button" onClick={changeLanguage}><Globe2 size={16}/>{language.toUpperCase()}</button><Link className="subscribe-button" href="/premium">{t.subscribe}</Link></div></div>
    <nav className={`main-nav ${menu ? "nav-open" : ""}`}><button className="mobile-menu" onClick={() => setMenu(!menu)}><Menu size={19}/> Sections</button><Link href="/">{t.home}</Link>{categories.map(c=><Link key={c} href={`/category/${c.toLowerCase()}`}>{c}</Link>)}<Link href="/epaper">{t.epaper}</Link><Link href="/videos">{t.videos}</Link></nav>
  </header>;
}
