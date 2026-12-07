"use client";
import Link from "next/link";
import { useEffect,useMemo,useState } from "react";
import { articles as samples } from "@/data/news";
import { collection,getDocs,query,where } from "firebase/firestore";
import { db } from "@/lib/firebase";
type Story={id:string;title?:string;titleEn?:string;titleHi?:string;excerptEn?:string;excerptHi?:string;category?:string};
export default function SearchPage(){const [stories,setStories]=useState<Story[]>(samples as unknown as Story[]);const [term,setTerm]=useState("");useEffect(()=>{if(!db)return;getDocs(query(collection(db,"articles"),where("status","==","published"))).then(s=>{if(s.size)setStories(s.docs.map(d=>({id:d.id,...d.data()} as Story)))}).catch(()=>{});},[]);const filtered=useMemo(()=>stories.filter(a=>`${a.titleEn||a.titleHi||a.title||""} ${a.excerptEn||""} ${a.excerptHi||""} ${a.category||""}`.toLowerCase().includes(term.toLowerCase())),[stories,term]);return <div className="page-shell"><p className="eyebrow">DISCOVER</p><h1 className="page-title">Search the newsroom</h1><form className="search-form" onSubmit={e=>e.preventDefault()}><input value={term} onChange={e=>setTerm(e.target.value)} placeholder="Search stories, topics and authors"/><button type="submit">Search</button></form><h2 className="subhead">{term?`${filtered.length} results`:"Latest stories"}</h2>{filtered.map(a=><p className="search-result" key={a.id}><Link href={`/article/${a.id}`}>{a.titleEn||a.titleHi||a.title}</Link><small>{a.category}</small></p>)}{filtered.length===0&&<p>No matching stories found.</p>}</div>}
