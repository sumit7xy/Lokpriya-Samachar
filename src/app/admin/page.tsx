"use client";
import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { onAuthStateChanged, signInWithEmailAndPassword, signOut, type User } from "firebase/auth";
import { addDoc, collection, deleteDoc, doc, getDoc, getDocs, orderBy, query, serverTimestamp, updateDoc } from "firebase/firestore";
import { deleteObject, getDownloadURL, ref, uploadBytes } from "firebase/storage";
import { auth, db, storage, firebaseConfigured } from "@/lib/firebase";
import { FileText, LogOut, Newspaper, Video, ImagePlus, RefreshCw, Trash2, ExternalLink, ShieldCheck } from "lucide-react";

type Story = { id: string; titleEn?: string; titleHi?: string; excerptEn?: string; excerptHi?: string; bodyEn?: string; bodyHi?: string; category?: string; status?: string; type?: string; breaking?: boolean; imageUrl?: string; videoUrl?: string; authorId?: string };
type Paper = { id: string; title?: string; issueDate?: string; status?: string; url?: string };
const categories = ["India", "World", "Madhya Pradesh", "Business", "Technology", "Sports", "Entertainment", "Education"];
const fieldStyle: React.CSSProperties = { width: "100%", padding: "12px", border: "1px solid #d7dce2", borderRadius: 8, marginTop: 6, background: "white", color: "#18202b" };

export default function Admin() {
  const [user, setUser] = useState<User | null>(null);
  const [role, setRole] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [tab, setTab] = useState<"stories" | "epaper">("stories");
  const [stories, setStories] = useState<Story[]>([]);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [existingImageUrl, setExistingImageUrl] = useState("");
  const [papers, setPapers] = useState<Paper[]>([]);
  const [titleEn, setTitleEn] = useState("");
  const [titleHi, setTitleHi] = useState("");
  const [excerptEn, setExcerptEn] = useState("");
  const [excerptHi, setExcerptHi] = useState("");
  const [bodyEn, setBodyEn] = useState("");
  const [bodyHi, setBodyHi] = useState("");
  const [category, setCategory] = useState(categories[0]);
  const [kind, setKind] = useState<"article" | "video">("article");
  const [breaking, setBreaking] = useState(false);
  const [publish, setPublish] = useState(true);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [videoFile, setVideoFile] = useState<File | null>(null);
  const [videoUrl, setVideoUrl] = useState("");
  const [paperTitle, setPaperTitle] = useState("");
  const [paperDate, setPaperDate] = useState(new Date().toISOString().slice(0, 10));
  const [pdfFile, setPdfFile] = useState<File | null>(null);

  useEffect(() => {
    if (!auth || !db) { setLoading(false); return; }
    const stop = onAuthStateChanged(auth, async current => {
      setUser(current);
      if (current && db) {
        try { const profile = await getDoc(doc(db, "users", current.uid)); setRole(profile.exists() ? String(profile.data().role || "") : ""); }
        catch { setRole(""); }
      } else setRole("");
      setLoading(false);
    });
    return () => stop();
  }, []);

  async function refresh() {
    if (!db) return;
    setBusy(true); setError("");
    try {
      const [storySnap, paperSnap] = await Promise.all([
        getDocs(query(collection(db, "articles"), orderBy("createdAt", "desc"))),
        getDocs(query(collection(db, "epapers"), orderBy("issueDate", "desc")))
      ]);
      setStories(storySnap.docs.map(d => ({ id: d.id, ...d.data() } as Story)));
      setPapers(paperSnap.docs.map(d => ({ id: d.id, ...d.data() } as Paper)));
    } catch (e) { setError(e instanceof Error ? e.message : "Could not load newsroom data. Check Firestore rules."); }
    finally { setBusy(false); }
  }
  useEffect(() => { if (user && ["super_admin", "admin", "editor", "journalist", "reporter"].includes(role)) void refresh(); }, [user, role]);

  async function login(e: FormEvent) {
    e.preventDefault(); if (!auth) return;
    setBusy(true); setError("");
    try { await signInWithEmailAndPassword(auth, email.trim(), password); setNotice("Signed in. Checking your newsroom role…"); }
    catch (e) { setError(e instanceof Error ? e.message : "Sign in failed."); }
    finally { setBusy(false); }
  }

  async function upload(file: File, folder: string, maxBytes: number, allowed: RegExp) {
    if (!storage || !user) throw new Error("Firebase Storage is not configured or you are signed out.");
    if (!allowed.test(file.type)) throw new Error(`Unsupported file type: ${file.type || "unknown"}`);
    if (file.size >= maxBytes) throw new Error(`File is too large. Maximum allowed size is ${Math.round(maxBytes / 1024 / 1024)} MB.`);
    const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, "-");
    const fileRef = ref(storage, `${folder}/${user.uid}/${Date.now()}-${safeName}`);
    await uploadBytes(fileRef, file, { contentType: file.type });
    return getDownloadURL(fileRef);
  }

  async function saveStory(e: FormEvent) {
    e.preventDefault(); if (!db || !user) return;
    if (!titleEn.trim() && !titleHi.trim()) { setError("Enter a headline in at least one language."); return; }
    if (kind === "video" && !videoFile && !videoUrl.trim()) { setError("Select a video file or enter a video URL."); return; }
    setBusy(true); setError(""); setNotice("");
    try {
      const imageUrl = imageFile ? await upload(imageFile, "news/images", 15 * 1024 * 1024, /^image\//) : "";
      const uploadedVideoUrl = videoFile ? await upload(videoFile, "news/videos", 100 * 1024 * 1024, /^video\//) : videoUrl.trim();
      const storyData = {
        titleEn: titleEn.trim(), titleHi: titleHi.trim(), excerptEn: excerptEn.trim(), excerptHi: excerptHi.trim(),
        bodyEn: bodyEn.trim(), bodyHi: bodyHi.trim(), category, type: kind, imageUrl: imageUrl || existingImageUrl, videoUrl: uploadedVideoUrl || videoUrl.trim(),
        breaking, status: publish ? "published" : "draft", authorId: user.uid, authorName: user.displayName || user.email,
        updatedAt: serverTimestamp(), publishedAt: publish ? serverTimestamp() : null
      };
      if (editingId) await updateDoc(doc(db, "articles", editingId), storyData);
      else await addDoc(collection(db, "articles"), { ...storyData, createdAt: serverTimestamp() });
      setEditingId(null); setExistingImageUrl(""); setTitleEn(""); setTitleHi(""); setExcerptEn(""); setExcerptHi(""); setBodyEn(""); setBodyHi(""); setImageFile(null); setVideoFile(null); setVideoUrl(""); setBreaking(false); setNotice(editingId ? "Story updated successfully." : "Story saved successfully."); await refresh();
    } catch (e) { setError(e instanceof Error ? e.message : "Could not save story."); }
    finally { setBusy(false); }
  }

  async function savePaper(e: FormEvent) {
    e.preventDefault(); if (!db || !user || !pdfFile) { setError("Choose a PDF file first."); return; }
    setBusy(true); setError(""); setNotice("");
    try {
      const url = await upload(pdfFile, "epapers", 100 * 1024 * 1024, /^application\/pdf$/);
      await addDoc(collection(db, "epapers"), { title: paperTitle.trim() || "Daily edition", issueDate: paperDate, url, fileName: pdfFile.name, status: "published", uploadedBy: user.uid, createdAt: serverTimestamp() });
      setPaperTitle(""); setPdfFile(null); setNotice("E-paper uploaded and published."); await refresh();
    } catch (e) { setError(e instanceof Error ? e.message : "Could not upload e-paper."); }
    finally { setBusy(false); }
  }

  function editStory(s: Story) { setEditingId(s.id); setTitleEn(s.titleEn || ""); setTitleHi(s.titleHi || ""); setExcerptEn(s.excerptEn || ""); setExcerptHi(s.excerptHi || ""); setBodyEn(s.bodyEn || ""); setBodyHi(s.bodyHi || ""); setCategory(s.category || categories[0]); setKind(s.type === "video" ? "video" : "article"); setBreaking(Boolean(s.breaking)); setPublish(s.status === "published"); setExistingImageUrl(s.imageUrl || ""); setVideoUrl(s.videoUrl || ""); setImageFile(null); setVideoFile(null); window.scrollTo({top:0,behavior:"smooth"}); }
  async function removeStory(id: string) { if (!db || !window.confirm("Permanently delete this story and its uploaded media?")) return; try { const item = stories.find(x=>x.id===id); if(storage && item){ for(const url of [item.imageUrl,item.videoUrl]) if(url?.includes("firebasestorage.googleapis.com")){ try{await deleteObject(ref(storage,url));}catch{/* Metadata removal can proceed; clean orphaned media in Firebase Console if needed. */} } } await deleteDoc(doc(db, "articles", id)); await refresh(); setNotice("Story record deleted."); } catch (e) { setError(e instanceof Error ? e.message : "Delete failed."); } }
  async function changeStoryStatus(id: string, status: string) { if (!db) return; try { await updateDoc(doc(db, "articles", id), { status, updatedAt: serverTimestamp(), publishedAt: status === "published" ? serverTimestamp() : null }); await refresh(); } catch (e) { setError(e instanceof Error ? e.message : "Update failed."); } }
  async function removePaper(id: string) { if (!db || !window.confirm("Delete this e-paper edition and its uploaded PDF?")) return; try { const item=papers.find(x=>x.id===id); if(storage && item?.url){try{await deleteObject(ref(storage,item.url));}catch{/* Continue removing the edition record. */}} await deleteDoc(doc(db, "epapers", id)); await refresh(); setNotice("E-paper edition deleted."); } catch (e) { setError(e instanceof Error ? e.message : "Delete failed."); } }

  if (loading) return <div className="page-shell"><p>Loading newsroom…</p></div>;
  if (!firebaseConfigured) return <div className="page-shell narrow-page"><h1 className="page-title">Configure your newsroom</h1><p className="page-intro">Firebase credentials are missing. Copy <code>.env.example</code> to <code>.env.local</code>, fill in your Firebase Web App settings, then restart the development server.</p><Link className="read-link" href="/">Back to website</Link></div>;
  if (!user) return <div className="page-shell narrow-page"><div className="plan-card"><p className="eyebrow">EDITORIAL CONTROL ROOM</p><h1 className="page-title">Newsroom sign in</h1><p>Use an account created in Firebase Authentication and assigned an editorial role by your system administrator.</p><form onSubmit={login}><label>Email address<input style={fieldStyle} type="email" autoComplete="username" value={email} onChange={e=>setEmail(e.target.value)} required /></label><label style={{display:"block",marginTop:14}}>Password<input style={fieldStyle} type="password" autoComplete="current-password" value={password} onChange={e=>setPassword(e.target.value)} required /></label><button className="subscribe-button" disabled={busy} style={{marginTop:18,width:"100%"}}>{busy ? "Signing in…" : "Sign in securely"}</button></form>{error && <p role="alert" style={{color:"#b42318"}}>{error}</p>}<p className="setup-note">Public self-registration is disabled. Ask your super admin to create your account.</p></div></div>;
  if (!["super_admin", "admin", "editor", "journalist", "reporter"].includes(role)) return <div className="page-shell narrow-page"><h1>Access not granted</h1><p>Your account is signed in, but it does not have an editorial role. Contact the super administrator.</p><button className="subscribe-button" onClick={()=>auth && signOut(auth)}>Sign out</button></div>;

  return <div className="page-shell" style={{maxWidth:1180}}><div className="admin-top"><div><p className="eyebrow">LOKPRIYA SAMACHAR · NEWSROOM</p><h1>Editorial dashboard</h1><p>Signed in as {user.email} · Role: {role.replace("_", " ")}</p></div><div style={{display:"flex",gap:10,flexWrap:"wrap"}}><button className="language-button" onClick={()=>void refresh()} disabled={busy}><RefreshCw size={15}/> Refresh</button><button className="language-button" onClick={()=>auth && signOut(auth)}><LogOut size={15}/> Sign out</button></div></div>
    {error && <div role="alert" style={{background:"#fff0ef",color:"#9b1c1c",padding:12,borderRadius:8,margin:"16px 0"}}>{error}</div>}{notice && <div role="status" style={{background:"#ecfdf3",color:"#067647",padding:12,borderRadius:8,margin:"16px 0"}}>{notice}</div>}
    <div style={{display:"flex",gap:8,margin:"24px 0",flexWrap:"wrap"}}><button className="subscribe-button" onClick={()=>setTab("stories")}><FileText size={15}/> News & videos</button><button className="language-button" onClick={()=>setTab("epaper")}><Newspaper size={15}/> E-paper manager</button><Link className="language-button" href="/">View public website <ExternalLink size={14}/></Link></div>
    {tab === "stories" ? <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(300px,1fr))",gap:24,alignItems:"start"}}><section className="admin-panel"><h2>{editingId ? "Edit story" : "Publish a story or video"}</h2><form onSubmit={saveStory}>
      <label>Content type<select style={fieldStyle} value={kind} onChange={e=>setKind(e.target.value as "article"|"video")}><option value="article">News article</option><option value="video">Video news</option></select></label>
      <label style={{display:"block",marginTop:12}}>Category<select style={fieldStyle} value={category} onChange={e=>setCategory(e.target.value)}>{categories.map(c=><option key={c}>{c}</option>)}</select></label>
      <label style={{display:"block",marginTop:12}}>Headline (English)<input style={fieldStyle} value={titleEn} onChange={e=>setTitleEn(e.target.value)} /></label>
      <label style={{display:"block",marginTop:12}}>शीर्षक (हिन्दी)<input style={fieldStyle} value={titleHi} onChange={e=>setTitleHi(e.target.value)} /></label>
      <label style={{display:"block",marginTop:12}}>Short summary (English)<textarea style={fieldStyle} rows={2} value={excerptEn} onChange={e=>setExcerptEn(e.target.value)} /></label>
      <label style={{display:"block",marginTop:12}}>संक्षिप्त विवरण (हिन्दी)<textarea style={fieldStyle} rows={2} value={excerptHi} onChange={e=>setExcerptHi(e.target.value)} /></label>
      <label style={{display:"block",marginTop:12}}>Full article (English)<textarea style={fieldStyle} rows={5} value={bodyEn} onChange={e=>setBodyEn(e.target.value)} /></label>
      <label style={{display:"block",marginTop:12}}>पूरी खबर (हिन्दी)<textarea style={fieldStyle} rows={5} value={bodyHi} onChange={e=>setBodyHi(e.target.value)} /></label>
      <label style={{display:"block",marginTop:12}}>Cover image (max 15 MB)<input style={fieldStyle} type="file" accept="image/*" onChange={e=>setImageFile(e.target.files?.[0] || null)} /></label>
      {kind === "video" && <><label style={{display:"block",marginTop:12}}>Upload video (max 100 MB)<input style={fieldStyle} type="file" accept="video/*" onChange={e=>setVideoFile(e.target.files?.[0] || null)} /></label><label style={{display:"block",marginTop:12}}>Or video URL (YouTube/embed/direct URL)<input style={fieldStyle} type="url" placeholder="https://…" value={videoUrl} onChange={e=>setVideoUrl(e.target.value)} /></label></>}
      <label style={{display:"flex",gap:8,alignItems:"center",marginTop:14}}><input type="checkbox" checked={breaking} onChange={e=>setBreaking(e.target.checked)}/> Mark as breaking news</label>
      <label style={{display:"flex",gap:8,alignItems:"center",marginTop:10}}><input type="checkbox" checked={publish} onChange={e=>setPublish(e.target.checked)}/> Publish immediately (otherwise save draft)</label>
      <button className="subscribe-button" disabled={busy} style={{marginTop:18,width:"100%"}}>{busy ? "Saving…" : editingId ? "Update story" : "Save story"}</button>{editingId && <button type="button" className="language-button" style={{marginTop:8,width:"100%"}} onClick={()=>{setEditingId(null);setExistingImageUrl("");setTitleEn("");setTitleHi("");setExcerptEn("");setExcerptHi("");setBodyEn("");setBodyHi("");setImageFile(null);setVideoFile(null);setVideoUrl("");}}>Cancel edit</button>}
    </form></section><section className="admin-panel"><div className="panel-head"><h2>Published & draft stories</h2><span>{stories.length} records</span></div>{stories.map(s=><div key={s.id} className="activity-row" style={{alignItems:"center"}}><span style={{flex:1}}><b>{s.titleEn || s.titleHi || "Untitled story"}</b><small>{s.category} · {s.type || "article"} · {s.breaking ? "Breaking · " : ""}{s.status}</small></span><div style={{display:"flex",gap:5,flexWrap:"wrap"}}>{["super_admin","admin","editor"].includes(role) && <button className="language-button" onClick={()=>editStory(s)}>Edit</button>}{s.status !== "published" && ["super_admin","admin","editor"].includes(role) && <button className="language-button" onClick={()=>void changeStoryStatus(s.id,"published")}>Publish</button>}{s.status === "published" && ["super_admin","admin","editor"].includes(role) && <button className="language-button" onClick={()=>void changeStoryStatus(s.id,"draft")}>Unpublish</button>}{["super_admin","admin","editor"].includes(role) && <button className="language-button" aria-label="Delete story" onClick={()=>void removeStory(s.id)}><Trash2 size={14}/></button>}</div></div>)}{stories.length===0 && <p>No stories yet. Publish your first story using the form.</p>}</section></div> : <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(300px,1fr))",gap:24,alignItems:"start"}}><section className="admin-panel"><h2>Upload daily e-paper PDF</h2><form onSubmit={savePaper}><label>Edition title<input style={fieldStyle} value={paperTitle} onChange={e=>setPaperTitle(e.target.value)} placeholder="Indore Edition" /></label><label style={{display:"block",marginTop:12}}>Publication date<input style={fieldStyle} type="date" value={paperDate} onChange={e=>setPaperDate(e.target.value)} required /></label><label style={{display:"block",marginTop:12}}>PDF file (max 100 MB)<input style={fieldStyle} type="file" accept="application/pdf,.pdf" onChange={e=>setPdfFile(e.target.files?.[0] || null)} required /></label><button className="subscribe-button" disabled={busy || !pdfFile} style={{marginTop:18,width:"100%"}}>{busy ? "Uploading PDF…" : "Upload and publish edition"}</button></form></section><section className="admin-panel"><h2>Available editions</h2>{papers.map(p=><div key={p.id} className="activity-row"><span style={{flex:1}}><b>{p.title}</b><small>{p.issueDate} · {p.status}</small></span><a className="language-button" href={p.url} target="_blank" rel="noreferrer">Open PDF</a><button className="language-button" onClick={()=>void removePaper(p.id)} aria-label="Delete edition"><Trash2 size={14}/></button></div>)}{papers.length===0 && <p>No PDF editions uploaded yet.</p>}</section></div>}
    <p className="setup-note" style={{marginTop:24}}><ShieldCheck size={14}/> Uploads are restricted by Firebase Storage rules. Role assignment must be performed by a trusted administrator, never by public sign-up.</p>
  </div>;
}
