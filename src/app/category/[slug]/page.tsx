"use client";
import Link from "next/link";
import { useEffect,useState } from "react";
import { useParams } from "next/navigation";
import { articles as samples } from "@/data/news";
import { collection,getDocs,query,where } from "firebase/firestore";
import { db } from "@/lib/firebase";
type Story={id:string;title?:string;titleEn?:string;titleHi?:string;excerpt?:string;excerptEn?:string;excerptHi?:string;category:string;image?:string;imageUrl?:string};
export default function CategoryPage(){const {slug}=useParams<{slug:string}>();const title=slug.charAt(0).toUpperCase()+slug.slice(1);const [stories,setStories]=useState<Story[]>(samples as unknown as Story[]);useEffect(()=>{if(!db)return;getDocs(query(collection(db,"articles"),where("status","==","published"))).then(s=>{if(s.size)setStories(s.docs.map(d=>({id:d.id,...d.data()} as Story)))}).catch(()=>{});},[]);const list=stories.filter(a=>a.category?.toLowerCase().replace(/\s+/g,"-")===slug.toLowerCase()||a.category?.toLowerCase()===slug.toLowerCase()||(slug==="india"&&a.category==="National"));return <div className="page-shell"><p className="eyebrow">SECTION</p><h1 className="page-title">{title}</h1><p className="page-intro">Reporting, analysis and perspectives from the {title} desk.</p><div className="simple-list">{list.map(a=><article className="simple-story" key={a.id}><img src={a.imageUrl||a.image||"/images/india.svg"} alt=""/><div><p className="category-label">{a.category}</p><h2><Link href={`/article/${a.id}`}>{a.titleEn||a.titleHi||a.title}</Link></h2><p>{a.excerptEn||a.excerptHi||a.excerpt}</p></div></article>)}</div>{list.length===0&&<p>No published stories in this section yet.</p>}</div>}
