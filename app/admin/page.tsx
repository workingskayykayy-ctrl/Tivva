"use client";
import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { getSupabaseBrowserClient } from "../../lib/supabase";
import { ArrowLeft, ExternalLink, RefreshCw, ShieldCheck, CheckCircle2, XCircle, Clock3, Copy } from "lucide-react";

type Submission = { id:string; user_id:string; submission_type:"link_suggestion"|"licensed_content"; title:string; source_url:string; description:string; rights_confirmed:boolean; status:"pending"|"approved"|"rejected"; created_at:string; review_note:string };

export default function AdminTrendsPage() {
 const [userId,setUserId]=useState(""); const [isAdmin,setIsAdmin]=useState(false); const [checking,setChecking]=useState(true);
 const [loading,setLoading]=useState(false); const [items,setItems]=useState<Submission[]>([]);
 const [filter,setFilter]=useState<"pending"|"approved"|"rejected"|"all">("pending"); const [message,setMessage]=useState(""); const [busyId,setBusyId]=useState("");
 const load=useCallback(async()=>{
  const db=getSupabaseBrowserClient(); if(!db){setMessage("Tivva connection is unavailable.");return;}
  setLoading(true);setMessage("");let q=db.from("trend_submissions").select("id,user_id,submission_type,title,source_url,description,rights_confirmed,status,created_at,review_note").order("created_at",{ascending:false}).limit(200);
  if(filter!=="all")q=q.eq("status",filter);const {data,error}=await q;setLoading(false);if(error){setMessage(error.message);return;}setItems((data??[]) as Submission[]);
 },[filter]);
 useEffect(()=>{let active=true;(async()=>{const db=getSupabaseBrowserClient();if(!db){if(active){setMessage("Tivva connection is unavailable.");setChecking(false);}return;}
  const {data:{user},error}=await db.auth.getUser();if(!active)return;if(error||!user){setMessage("Please sign in on Tivva first, then open this page again.");setChecking(false);return;}
  setUserId(user.id);const {data, error:roleError}=await db.from("admin_users").select("user_id").eq("user_id",user.id).maybeSingle();if(!active)return;
  if(roleError)setMessage(roleError.message);setIsAdmin(Boolean(data&&!roleError));setChecking(false);
 })();return()=>{active=false;};},[]);
 useEffect(()=>{if(isAdmin)void load();},[isAdmin,load]);
 const review=async(item:Submission,status:"approved"|"rejected")=>{const db=getSupabaseBrowserClient();if(!db)return;setBusyId(item.id);setMessage("");
  const {data:{user}}=await db.auth.getUser();if(!user){setBusyId("");setMessage("Session expired. Sign in again.");return;}
  const {error}=await db.from("trend_submissions").update({status,reviewed_by:user.id,reviewed_at:new Date().toISOString(),review_note:status==="approved"?"Approved for the next publishing step. Verify rights before featuring.":"Rejected by Tivva admin."}).eq("id",item.id);
  setBusyId("");if(error){setMessage(error.message);return;}setItems(old=>old.filter(x=>x.id!==item.id));setMessage(status==="approved"?"Approved for the next publishing step.":"Submission rejected.");
 };
 if(checking)return <main className="admin-trends-shell"><div className="admin-trends-card">Checking secure admin access…</div></main>;
 if(!isAdmin)return <main className="admin-trends-shell"><div className="admin-trends-card"><div className="admin-trends-brand"><b>t.</b> TIVVA ADMIN</div><ShieldCheck size={34}/><h1>Admin access required</h1><p>This page is private. Sign in to your Tivva account, then add its account ID to the admin list in Supabase.</p>{userId?<><label>Your Tivva account ID</label><code className="admin-user-id">{userId}</code><button className="admin-trends-secondary" onClick={()=>{void navigator.clipboard?.writeText(userId);setMessage("Account ID copied.");}}><Copy size={15}/> Copy account ID</button></>:<p>Please sign in on the main Tivva website first.</p>}{message&&<p>{message}</p>}<Link className="admin-trends-back" href="/"><ArrowLeft size={15}/> Back to Tivva</Link></div></main>;
 return <main className="admin-trends-shell"><div className="admin-trends-wrap"><header className="admin-trends-header"><div><div className="admin-trends-brand"><b>t.</b> TIVVA ADMIN</div><h1>Trend review.</h1><p>Review submissions before they are considered for featuring.</p></div><Link className="admin-trends-back" href="/"><ArrowLeft size={15}/> Back to Tivva</Link></header>
 <div className="admin-trends-toolbar"><div className="admin-trends-filters">{(["pending","approved","rejected","all"] as const).map(v=><button key={v} className={filter===v?"active":""} onClick={()=>setFilter(v)}>{v[0].toUpperCase()+v.slice(1)}</button>)}</div><button className="admin-trends-secondary" onClick={()=>void load()} disabled={loading}><RefreshCw size={15}/> {loading?"Refreshing…":"Refresh"}</button></div>
 {message&&<p className="admin-trends-message" role="status">{message}</p>}{loading?<div className="admin-trends-empty">Loading submissions…</div>:items.length===0?<div className="admin-trends-empty"><Clock3 size={28}/><strong>No {filter==="all"?"":filter+" "}submissions</strong><span>New suggestions will appear here.</span></div>:<div className="admin-trends-list">{items.map(item=><article className="admin-trend-item" key={item.id}><div className="admin-trend-item-top"><span>{item.submission_type==="link_suggestion"?"LINK SUGGESTION · DISCOVERY ONLY":"CONTENT SUBMISSION · RIGHTS CONFIRMED"}</span><small>{item.status}</small></div><h2>{item.title}</h2>{item.description&&<p>{item.description}</p>}<a className="admin-trend-source" href={item.source_url} target="_blank" rel="noopener noreferrer">Open original source <ExternalLink size={14}/></a><div className="admin-trend-meta">Submitted {new Date(item.created_at).toLocaleString()} · Submitter {item.user_id.slice(0,8)}…</div><p className="admin-trend-rights">{item.submission_type==="link_suggestion"?"Discovery link only. Approval does not grant rights to download, re-upload, host or monetize the source media.":"Uploader confirmed ownership or permission. Verify the scope of rights before publishing or monetizing."}</p>{filter==="pending"&&<div className="admin-trend-actions"><button className="approve" disabled={busyId===item.id} onClick={()=>void review(item,"approved")}><CheckCircle2 size={16}/> Approve</button><button className="reject" disabled={busyId===item.id} onClick={()=>void review(item,"rejected")}><XCircle size={16}/> Reject</button></div>}</article>)}</div>}</div></main>;
}