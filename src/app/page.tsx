"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowUpRight, Clock3, TrendingUp } from "lucide-react";
import { articles as sampleArticles } from "@/data/news";
import { collection, getDocs, query, where } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { useLanguage } from "@/lib/i18n";
type Story = { id:string; title?:string; titleEn?:string; titleHi?:string; excerpt?:string; excerptEn?:string; excerptHi?:string; category?:string; image?:string; imageUrl?:string; time?:string; author?:string; authorName?:string; type?:string; breaking?:boolean; videoUrl?:string };
export default function Home(){
 const {language,t}=useLanguage(); const [stories,setStories]=useState<Story[]>(sampleArticles as unknown as Story[]); const [breaking,setBreaking]=useState<Story[]>([]);
 useEffect(()=>{ if(!db)return; let active=true; getDocs(query(collection(db,"articles"),where("status","==","published"))).then(s=>{if(!active)return;const rows=s.docs.map(d=>({id:d.id,...d.data()} as Story)); if(rows.length){setStories(rows);setBreaking(rows.filter(x=>x.breaking).slice(0,5));}}).catch(()=>{}); return()=>{active=false}; },[]);
 const title=(s:Story)=>language==="hi"?(s.titleHi||s.titleEn||s.title||""):(s.titleEn||s.titleHi||s.title||"");
 const excerpt=(s:Story)=>language==="hi"?(s.excerptHi||s.excerptEn||s.excerpt||""):(s.excerptEn||s.excerptHi||s.excerpt||"");
 const lead=stories[0];
 return <div className="page-shell">
  <div className="breaking"><span className="breaking-label">{t.breaking}</span><span>{breaking.length?breaking.map(x=>title(x)).join("  •  "):"Latest updates, verified reporting and stories that matter."}</span><Link href="/search">All updates <ArrowUpRight size={14}/></Link></div>
  <section className="section-heading"><div><p className="eyebrow">{language==="hi"?"आज की सबसे बड़ी खबर":"THE BIG STORY"}</p><h1>{language==="hi"?"दुनिया की हर अहम खबर, आपके करीब।":"News that brings the world closer."}</h1></div><p className="section-note">{language==="hi"?<>सटीक रिपोर्टिंग। विविध विचार।<br/>हर जरूरी खबर पर साफ नजर।</>:<>Clear reporting. Diverse voices.<br/>A sharper view of what matters.</>}</p></section>
  {lead && <section className="lead-grid"><Link href={`/article/${lead.id}`} className="lead-image"><img src={lead.imageUrl||lead.image||"/images/india.svg"} alt="Lead story"/><span className="image-tag">{t.topStory}</span></Link><article className="lead-copy"><p className="category-label">{lead.category||"News"} <span>•</span> {lead.time||"Latest"}</p><Link href={`/article/${lead.id}`}><h2>{title(lead)}</h2></Link><p className="lead-excerpt">{excerpt(lead)}</p><div className="byline">By {lead.authorName||lead.author||"News Desk"} <span>·</span> 5 min read</div><Link className="read-link" href={`/article/${lead.id}`}>{t.readMore} <ArrowUpRight size={16}/></Link></article></section>}
  <div className="ad-slot"><span>ADVERTISEMENT</span><b>Your brand could be here</b><small>Responsible advertising supports independent journalism.</small></div>
  <section className="content-layout"><div className="stories-area"><div className="section-title-row"><div><p className="eyebrow">{language==="hi"?"ताजा अपडेट":"WHAT’S HAPPENING"}</p><h2>{t.latest}</h2></div><Link href="/search">View all <ArrowUpRight size={15}/></Link></div><div className="story-grid">{stories.slice(1).map((a,i)=><article className="story-card" key={a.id}><Link href={`/article/${a.id}`} className="story-thumb"><img src={a.imageUrl||a.image||"/images/india.svg"} alt=""/></Link><p className="category-label">{a.category||"News"} <span>•</span> {a.type==="video"?"Video":a.time||"Latest"}</p><h3><Link href={`/article/${a.id}`}>{title(a)}</Link></h3><p>{excerpt(a)}</p><small>By {a.authorName||a.author||"News Desk"}</small></article>)}</div></div><aside className="sidebar"><div className="sidebar-heading"><TrendingUp size={17}/><h3>{t.mostRead}</h3></div>{stories.slice(0,5).map((a,i)=><Link className="most-read" href={`/article/${a.id}`} key={a.id}><b>0{i+1}</b><span>{title(a)}<small><Clock3 size={12}/> {a.time||"Latest"}</small></span></Link>)}<div className="newsletter"><p className="eyebrow">THE DAILY BRIEF</p><h3>Make sense of the day.</h3><p>Get essential stories and perspectives in your inbox.</p><form onSubmit={e=>{e.preventDefault();alert("Newsletter subscription needs a mailing-list provider connection.")}}><input type="email" placeholder="Your email address" aria-label="Email address" required/><button type="submit">Sign me up</button></form></div></aside></section>
 </div>;
}
