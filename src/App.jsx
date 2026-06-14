import { useState, useEffect } from "react";
import { SpeedInsights } from "@vercel/speed-insights/react";

const MY_RANK = 2841;

const COLLEGES = [
  { id:1, name:"MJCET", fullName:"Muffakham Jah College of Engineering & Technology",
    loc:"Banjara Hills", dist:"6–8 km", distV:7, cutoff:"2800–3000",
    fee:5.05, high:45.78, avg:5.5, placed:70, naac:"Top 56 Private", feas:"safe",
    note:"Minority inst. · ePASS reimbursement possible · Closest option",
    rec:["Amazon","Broadcom","Genpact","Infosys","Oracle","TCS","Wipro","Deloitte"] },
  { id:2, name:"MGIT", fullName:"Mahatma Gandhi Institute of Technology",
    loc:"Gandipet", dist:"15–17 km", distV:16, cutoff:"2500–3000",
    fee:6.46, high:42.6, avg:6.5, placed:80, naac:"NIRF #228", feas:"safe",
    note:"100% fee reimbursement for minorities/SC/ST · 755 placed in 2025",
    rec:["Amazon","Infosys","Wipro","L&T Infotech","Cognizant"] },
  { id:3, name:"CVR", fullName:"CVR College of Engineering",
    loc:"Ibrahimpatnam", dist:"25–28 km", distV:26, cutoff:"2500–3500",
    fee:4.8, high:30.5, avg:6.0, placed:75, naac:"—", feas:"safe",
    note:"Most affordable · Oracle & Amazon SDE placements · Good alumni network",
    rec:["Oracle","Amazon SDE","Adobe"] },
  { id:4, name:"SNIST", fullName:"Sreenidhi Institute of Science & Technology",
    loc:"Ghatkesar", dist:"28–30 km", distV:29, cutoff:"3000–4500",
    fee:5.5, high:40, avg:6.8, placed:85, naac:"NAAC Accredited", feas:"borderline",
    note:"Strong CDC · Best placement % of reachable colleges · Apply early",
    rec:["Cisco","Dell","Oracle","Amazon","Infosys","Wipro","Cognizant"] },
  { id:5, name:"CBIT", fullName:"Chaitanya Bharathi Institute of Technology",
    loc:"Gandipet", dist:"14–16 km", distV:15, cutoff:"150–300",
    fee:5.0, high:59.9, avg:7.0, placed:72, naac:"NAAC A++", feas:"reach",
    note:"NIRF 151–200 · Highest packages · Cutoff likely exceeds rank 2841",
    rec:["Google","Amazon","Microsoft","JP Morgan","Oracle"] },
  { id:6, name:"Vasavi (VCE)", fullName:"Vasavi College of Engineering",
    loc:"Ibrahim Bagh", dist:"10–12 km", distV:11, cutoff:"150–350",
    fee:5.85, high:47.5, avg:5.5, placed:76, naac:"NAAC A++", feas:"reach",
    note:"97% CSE placed · Amazon, ServiceNow, Goldman Sachs · Cutoff exceeds rank",
    rec:["Amazon","ServiceNow","Flipkart","Goldman Sachs","VISA"] },
  { id:7, name:"VNR VJIET", fullName:"Vignana Jyothi Inst. of Engg. & Tech.",
    loc:"Bachupally", dist:"22–25 km", distV:23, cutoff:"150–250",
    fee:5.4, high:54, avg:8.12, placed:81, naac:"NAAC A++ (3.68)", feas:"reach",
    note:"Ranked 127th India, 6th Hyd · Best avg pkg · Cutoff far below rank",
    rec:["Amazon","Uber","PayPal","Google","Oracle"] },
];

const DOCS = [
  "TC (Transfer Certificate)","Allotment Order (Diploma)","Joining Letter",
  "10th Class Marksheet","Diploma Marksheets (All Semesters)","Diploma Provisional Certificate",
  "Aadhar Card","Income Certificate","Caste Certificate",
  "Passport Size Photos (6)","Migration Certificate","Conduct Certificate",
  "TG ECET Hall Ticket","TG ECET Rank Card",
];

const PHASES = [
  { id:1, label:"TG ECET Results Announced", date:"May 2026", icon:"📢" },
  { id:2, label:"Certificate Verification (Online)", date:"June 2026", icon:"📋" },
  { id:3, label:"Web Options – Fill College Choices", date:"June 2026", icon:"💻" },
  { id:4, label:"Phase 1 Allotment Released", date:"June 2026", icon:"🎯" },
  { id:5, label:"Report to Allotted College", date:"Jun–Jul 2026", icon:"🏫" },
  { id:6, label:"Phase 2 / Spot Admission (if needed)", date:"July 2026", icon:"🔄" },
  { id:7, label:"B.Tech 2nd Year Classes Begin", date:"Aug 2026", icon:"🎓" },
];

const F = {
  safe:       { lbl:"🟢 Safe",       bg:"#dcfce7", col:"#166534", bdr:"#86efac" },
  borderline: { lbl:"🟡 Borderline", bg:"#fef9c3", col:"#854d0e", bdr:"#fde047" },
  reach:      { lbl:"🔴 Reach",      bg:"#fee2e2", col:"#991b1b", bdr:"#fca5a5" },
};

const SORT_FN = {
  feas:   c => ({ safe:0, borderline:1, reach:2 }[c.feas]),
  distV:  c => c.distV,
  fee:    c => c.fee,
  avg:    c => c.avg,
  high:   c => c.high,
  placed: c => c.placed,
};

export default function App() {
  const [tab, setTab] = useState("compare");
  const [sk, setSk]   = useState("feas");
  const [sd, setSd]   = useState("asc");
  const [sel, setSel] = useState(1);
  const [chk, setChk] = useState({});
  const [phs, setPhs] = useState({});
  const [nts, setNts] = useState({});

  useEffect(() => {
    (async () => {
      for (const [k,s] of [["ecet26_c",setChk],["ecet26_p",setPhs],["ecet26_n",setNts]]) {
        try { const r = await window.storage.get(k); if(r) s(JSON.parse(r.value)); } catch {}
      }
    })();
  }, []);

  const sv = async (k,v) => { try { await window.storage.set(k, JSON.stringify(v)); } catch {} };

  const doSort = k => {
    if (sk===k) setSd(d=>d==="asc"?"desc":"asc");
    else { setSk(k); setSd("asc"); }
  };

  const sorted = [...COLLEGES].sort((a,b) => {
    if (!SORT_FN[sk]) return 0;
    const [av,bv] = [SORT_FN[sk](a), SORT_FN[sk](b)];
    return sd==="asc" ? av-bv : bv-av;
  });

  const toggleC = (cId,dIdx) => {
    const n = {...chk,[cId]:{...(chk[cId]||{}),[dIdx]:!(chk[cId]?.[dIdx])}};
    setChk(n); sv("ecet26_c",n);
  };
  const toggleP = pId => {
    const n = {...phs,[pId]:!phs[pId]};
    setPhs(n); sv("ecet26_p",n);
  };
  const updN = (cId,txt) => {
    const n = {...nts,[cId]:txt};
    setNts(n); sv("ecet26_n",n);
  };

  const prg = cId => {
    const done = DOCS.filter((_,i)=>chk[cId]?.[i]).length;
    return {done, tot:DOCS.length, pct:Math.round(done/DOCS.length*100)};
  };

  const ac     = COLLEGES.find(c=>c.id===sel);
  const acP    = ac ? prg(ac.id) : {done:0,tot:0,pct:0};
  const acF    = ac ? F[ac.feas] : F.safe;
  const phDone = PHASES.filter(p=>phs[p.id]).length;

  const hdr = (k,lbl) => (
    <th key={k||lbl} onClick={()=>k&&doSort(k)} style={{
      padding:"9px 10px",textAlign:"left",fontSize:"0.7rem",fontWeight:600,
      color:"#475569",cursor:k?"pointer":"default",whiteSpace:"nowrap",
      borderBottom:"2px solid #e2e8f0",background:"#f8fafc",userSelect:"none",
    }}>
      {lbl}
      {k && <span style={{color:sk===k?"#2563eb":"#cbd5e1",fontSize:"0.6rem",marginLeft:"3px"}}>
        {sk===k?(sd==="asc"?"▲":"▼"):"⇅"}
      </span>}
    </th>
  );

  const td = {padding:"10px 10px",fontSize:"0.79rem",color:"#334155",verticalAlign:"middle"};

  return (
    <div style={{fontFamily:"system-ui,sans-serif",background:"#f1f5f9",minHeight:"100vh",paddingBottom:"28px"}}>

      {/* HEADER */}
      <div style={{background:"linear-gradient(135deg,#1e3a5f 0%,#2563eb 100%)",padding:"18px 14px 14px"}}>
        <h1 style={{margin:0,fontSize:"1.15rem",fontWeight:800,color:"white",letterSpacing:"-0.3px"}}>
          🎓 TG ECET 2026 — Admission Tracker
        </h1>
        <p style={{margin:"3px 0 10px",fontSize:"0.75rem",color:"rgba(255,255,255,0.75)"}}>
          CSE · OC · Rank <b style={{color:"white"}}>{MY_RANK}</b> · Hyderabad
        </p>
        <div style={{display:"flex",gap:"6px",flexWrap:"wrap"}}>
          {[["🟢 Safe","3"],["🟡 Borderline","1"],["🔴 Reach","3"]].map(([l,c])=>(
            <span key={l} style={{background:"rgba(255,255,255,0.18)",color:"white",borderRadius:"20px",padding:"2px 10px",fontSize:"0.7rem"}}>
              {l}: <b>{c}</b>
            </span>
          ))}
        </div>
      </div>

      {/* TABS */}
      <div style={{background:"white",boxShadow:"0 2px 6px rgba(0,0,0,0.08)",display:"flex",position:"sticky",top:0,zIndex:10}}>
        {[["compare","📊 Compare"],["checklist","✅ Checklist"],["timeline","🗓 Timeline"],["notes","📝 Notes"]].map(([id,lbl])=>(
          <button key={id} onClick={()=>setTab(id)} style={{
            flex:1,padding:"11px 2px",border:"none",
            borderBottom:`3px solid ${tab===id?"#2563eb":"transparent"}`,
            background:"none",cursor:"pointer",
            color:tab===id?"#2563eb":"#64748b",
            fontWeight:tab===id?700:400,fontSize:"0.76rem",transition:"color 0.15s",
          }}>{lbl}</button>
        ))}
      </div>

      <div style={{padding:"14px 12px"}}>

        {/* ──── COMPARE ──── */}
        {tab==="compare" && (
          <div style={{background:"white",borderRadius:"12px",overflow:"hidden",boxShadow:"0 1px 6px rgba(0,0,0,0.08)"}}>
            <div style={{overflowX:"auto"}}>
              <table style={{width:"100%",borderCollapse:"collapse",minWidth:"680px"}}>
                <thead>
                  <tr>
                    {hdr(null,"College")}
                    {hdr("feas","Feasibility")}
                    {hdr("distV","📍 Dist.")}
                    {hdr(null,"ECET Cutoff")}
                    {hdr("fee","💰 4yr Fee")}
                    {hdr("avg","📈 Avg Pkg")}
                    {hdr("high","🏆 Highest")}
                    {hdr("placed","🎯 Placed%")}
                    {hdr(null,"NAAC")}
                  </tr>
                </thead>
                <tbody>
                  {sorted.map((c,i)=>{
                    const f=F[c.feas];
                    return (
                      <tr key={c.id} style={{background:i%2===0?"white":"#f9fafb",borderBottom:"1px solid #f1f5f9"}}>
                        <td style={td}>
                          <div style={{fontWeight:700,color:"#0f172a",fontSize:"0.87rem"}}>{c.name}</div>
                          <div style={{fontSize:"0.67rem",color:"#94a3b8",marginTop:"1px"}}>{c.loc}</div>
                        </td>
                        <td style={td}>
                          <span style={{display:"inline-block",padding:"2px 8px",borderRadius:"20px",fontSize:"0.68rem",fontWeight:600,background:f.bg,color:f.col,border:`1px solid ${f.bdr}`}}>
                            {f.lbl}
                          </span>
                        </td>
                        <td style={td}>{c.dist}</td>
                        <td style={{...td,fontWeight:600}}>{c.cutoff}</td>
                        <td style={{...td,fontWeight:700,color:"#0f172a"}}>₹{c.fee}L</td>
                        <td style={{...td,fontWeight:700,color:"#16a34a"}}>₹{c.avg}L</td>
                        <td style={{...td,fontWeight:700,color:"#2563eb"}}>₹{c.high}L</td>
                        <td style={td}>
                          <div style={{display:"flex",alignItems:"center",gap:"5px"}}>
                            <div style={{background:"#e2e8f0",borderRadius:"10px",height:"5px",width:"44px",overflow:"hidden"}}>
                              <div style={{background:c.placed>=80?"#16a34a":c.placed>=70?"#f59e0b":"#ef4444",height:"100%",width:`${c.placed}%`}} />
                            </div>
                            <span style={{fontSize:"0.75rem"}}>{c.placed}%</span>
                          </div>
                        </td>
                        <td style={{...td,fontSize:"0.67rem",color:"#7c3aed",fontWeight:500}}>{c.naac}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
            {/* College cards */}
            <div style={{padding:"12px",background:"#f8fafc",borderTop:"1px solid #e2e8f0"}}>
              <p style={{margin:"0 0 8px",fontSize:"0.67rem",color:"#64748b"}}>
                ⚠️ ECET cutoffs are estimates — verify on <b>tgecet.nic.in</b> after allotment. Click column headers to sort.
              </p>
              <div style={{display:"flex",flexWrap:"wrap",gap:"6px"}}>
                {COLLEGES.map(c=>{
                  const f=F[c.feas];
                  return (
                    <div key={c.id} style={{background:"white",borderRadius:"8px",padding:"8px 10px",border:"1px solid #e2e8f0",minWidth:"155px",flex:"1 1 155px"}}>
                      <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:"3px"}}>
                        <b style={{fontSize:"0.8rem",color:"#0f172a"}}>{c.name}</b>
                        <span style={{fontSize:"0.58rem",background:f.bg,color:f.col,padding:"1px 5px",borderRadius:"8px",border:`1px solid ${f.bdr}`}}>{f.lbl}</span>
                      </div>
                      <p style={{margin:"0 0 5px",fontSize:"0.65rem",color:"#64748b",lineHeight:1.4}}>{c.note}</p>
                      <div style={{display:"flex",flexWrap:"wrap",gap:"3px"}}>
                        {c.rec.slice(0,4).map(r=>(
                          <span key={r} style={{background:"#eff6ff",color:"#1d4ed8",padding:"1px 5px",borderRadius:"8px",fontSize:"0.58rem"}}>{r}</span>
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* ──── CHECKLIST ──── */}
        {tab==="checklist" && (
          <div>
            <div style={{display:"flex",gap:"6px",flexWrap:"wrap",marginBottom:"12px"}}>
              {COLLEGES.map(c=>{
                const {pct}=prg(c.id); const isAct=c.id===sel;
                return (
                  <button key={c.id} onClick={()=>setSel(c.id)} style={{
                    padding:"6px 11px",borderRadius:"8px",
                    border:`2px solid ${isAct?"#2563eb":"#e2e8f0"}`,
                    background:isAct?"#eff6ff":"white",cursor:"pointer",
                    fontSize:"0.75rem",fontWeight:isAct?700:400,
                    color:isAct?"#1d4ed8":"#475569",
                  }}>
                    {c.name} <span style={{fontSize:"0.65rem",color:pct===100?"#16a34a":"#94a3b8",marginLeft:"3px"}}>{pct}%</span>
                  </button>
                );
              })}
            </div>
            {ac && (
              <div style={{background:"white",borderRadius:"12px",overflow:"hidden",boxShadow:"0 1px 6px rgba(0,0,0,0.08)"}}>
                <div style={{padding:"14px",borderBottom:"1px solid #e2e8f0",background:`linear-gradient(to right,${acF.bg}66,white)`}}>
                  <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start"}}>
                    <div>
                      <h3 style={{margin:0,fontSize:"0.92rem",color:"#0f172a"}}>{ac.fullName}</h3>
                      <p style={{margin:"3px 0 0",fontSize:"0.7rem",color:"#64748b"}}>{ac.loc} · {ac.dist} · <span style={{color:acF.col,fontWeight:600}}>{acF.lbl}</span></p>
                    </div>
                    <div style={{textAlign:"right",flexShrink:0,marginLeft:"12px"}}>
                      <div style={{fontSize:"1.5rem",fontWeight:800,color:acP.pct===100?"#16a34a":"#2563eb",lineHeight:1}}>{acP.pct}%</div>
                      <div style={{fontSize:"0.66rem",color:"#94a3b8",marginTop:"2px"}}>{acP.done}/{acP.tot} docs ready</div>
                    </div>
                  </div>
                </div>
                <div style={{height:"4px",background:"#f1f5f9"}}>
                  <div style={{height:"100%",background:acP.pct===100?"#16a34a":"#2563eb",width:`${acP.pct}%`,transition:"width 0.4s ease"}} />
                </div>
                <div style={{padding:"8px 10px 12px"}}>
                  {DOCS.map((doc,idx)=>{
                    const on=!!(chk[ac.id]?.[idx]);
                    return (
                      <div key={idx} onClick={()=>toggleC(ac.id,idx)} style={{
                        display:"flex",alignItems:"center",gap:"10px",padding:"9px 8px",
                        borderRadius:"8px",cursor:"pointer",marginBottom:"2px",
                        background:on?"#f0fdf4":"transparent",transition:"background 0.15s",
                      }}>
                        <div style={{
                          width:"19px",height:"19px",borderRadius:"5px",flexShrink:0,
                          border:`2px solid ${on?"#16a34a":"#cbd5e1"}`,
                          background:on?"#16a34a":"white",
                          display:"flex",alignItems:"center",justifyContent:"center",
                          transition:"all 0.15s",
                        }}>
                          {on && <span style={{color:"white",fontSize:"10px",fontWeight:900,lineHeight:1}}>✓</span>}
                        </div>
                        <span style={{fontSize:"0.83rem",color:on?"#16a34a":"#334155",textDecoration:on?"line-through":"none"}}>
                          {doc}
                        </span>
                      </div>
                    );
                  })}
                </div>
                {acP.pct===100 && (
                  <div style={{margin:"0 10px 12px",padding:"10px 14px",background:"#f0fdf4",borderRadius:"8px",fontSize:"0.78rem",color:"#166534",fontWeight:600,textAlign:"center"}}>
                    🎉 All documents ready for {ac.name}!
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {/* ──── TIMELINE ──── */}
        {tab==="timeline" && (
          <div style={{background:"white",borderRadius:"12px",padding:"18px",boxShadow:"0 1px 6px rgba(0,0,0,0.08)"}}>
            <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:"20px"}}>
              <h3 style={{margin:0,fontSize:"0.96rem",color:"#0f172a"}}>🗓 TG ECET 2026 Counselling Phases</h3>
              <span style={{fontSize:"0.74rem",background:"#eff6ff",color:"#1d4ed8",padding:"4px 10px",borderRadius:"20px",fontWeight:700}}>
                {phDone}/{PHASES.length} done
              </span>
            </div>
            <div style={{position:"relative"}}>
              <div style={{position:"absolute",left:"19px",top:"20px",bottom:"20px",width:"2px",background:"#e2e8f0",zIndex:0}} />
              {PHASES.map((ph,i)=>{
                const done=!!phs[ph.id];
                return (
                  <div key={ph.id} onClick={()=>toggleP(ph.id)} style={{
                    display:"flex",gap:"14px",marginBottom:i<PHASES.length-1?"18px":0,
                    cursor:"pointer",position:"relative",zIndex:1,
                  }}>
                    <div style={{
                      width:"40px",height:"40px",borderRadius:"50%",flexShrink:0,
                      border:`2px solid ${done?"#16a34a":"#e2e8f0"}`,
                      background:done?"#16a34a":"white",
                      display:"flex",alignItems:"center",justifyContent:"center",
                      boxShadow:"0 0 0 4px white",fontSize:"1rem",transition:"all 0.2s",
                    }}>
                      {done ? <span style={{color:"white",fontWeight:800,fontSize:"0.9rem"}}>✓</span> : ph.icon}
                    </div>
                    <div style={{paddingTop:"8px"}}>
                      <div style={{fontSize:"0.87rem",fontWeight:done?600:400,color:done?"#16a34a":"#0f172a",transition:"color 0.2s"}}>{ph.label}</div>
                      <div style={{fontSize:"0.7rem",color:"#94a3b8",marginTop:"2px"}}>{ph.date}</div>
                    </div>
                  </div>
                );
              })}
            </div>
            <div style={{
              marginTop:"18px",padding:"10px 14px",borderRadius:"8px",fontSize:"0.76rem",
              background:phDone===PHASES.length?"#f0fdf4":"#eff6ff",
              color:phDone===PHASES.length?"#166534":"#1d4ed8",
              fontWeight:phDone===PHASES.length?700:400,
            }}>
              {phDone===PHASES.length
                ? "🎉 All phases complete — Welcome to B.Tech, Ansar! Congratulations!"
                : "ℹ️ Click each phase to mark it done · Check tgecet.nic.in for official dates"}
            </div>
          </div>
        )}

        {/* ──── NOTES ──── */}
        {tab==="notes" && (
          <div style={{display:"flex",flexDirection:"column",gap:"10px"}}>
            {COLLEGES.map(c=>{
              const f=F[c.feas];
              return (
                <div key={c.id} style={{background:"white",borderRadius:"12px",padding:"12px",boxShadow:"0 1px 6px rgba(0,0,0,0.08)"}}>
                  <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:"8px"}}>
                    <div>
                      <span style={{fontWeight:700,fontSize:"0.87rem",color:"#0f172a"}}>{c.name}</span>
                      <span style={{fontSize:"0.7rem",color:"#94a3b8",marginLeft:"7px"}}>{c.loc}</span>
                    </div>
                    <span style={{fontSize:"0.65rem",padding:"2px 8px",borderRadius:"20px",background:f.bg,color:f.col,border:`1px solid ${f.bdr}`,fontWeight:600}}>
                      {f.lbl}
                    </span>
                  </div>
                  <textarea
                    value={nts[c.id]||""}
                    onChange={e=>updN(c.id,e.target.value)}
                    placeholder={`Notes for ${c.name}… contact info, visit date, impressions, questions to ask`}
                    style={{
                      width:"100%",border:"1px solid #e2e8f0",borderRadius:"8px",padding:"9px",
                      fontSize:"0.81rem",resize:"vertical",minHeight:"64px",outline:"none",
                      boxSizing:"border-box",color:"#334155",fontFamily:"inherit",
                      lineHeight:"1.5",background:"#f8fafc",
                    }}
                    onFocus={e=>{e.target.style.borderColor="#93c5fd";e.target.style.background="white";}}
                    onBlur={e=>{e.target.style.borderColor="#e2e8f0";e.target.style.background="#f8fafc";}}
                  />
                </div>
              );
            })}
          </div>
        )}

      </div>
      <SpeedInsights />
    </div>
  );
}