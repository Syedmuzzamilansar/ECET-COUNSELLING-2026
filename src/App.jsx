import { useState, useEffect, useMemo } from "react";

const MY_RANK = 2841;

const computeFeas = (rank) => {
  if (rank == null || isNaN(rank)) return "borderline";
  const margin = rank - MY_RANK;
  if (margin >= 500) return "safe";
  if (margin >= 0) return "borderline";
  return "reach";
};

const cutoffSortVal = (c) => {
  if (c.cutoffRank != null) return c.cutoffRank;
  if (c.cutoffEst) {
    const nums = c.cutoffEst.split(/[–-]/).map(n => parseFloat(n.replace(/[^\d.]/g,"")));
    if (nums.length === 2 && !isNaN(nums[0]) && !isNaN(nums[1])) return (nums[0]+nums[1])/2;
  }
  return 99999;
};

const STATIC_COLLEGES = [
  { id:1, name:"MJCET", fullName:"Muffakham Jah College of Engineering & Technology",
    loc:"Banjara Hills", dist:"6–8 km", distV:7,
    cutoffRank:4011, cutoffActual:true,
    annualFee:1.25, fee:5.05, high:45.78, avg:5.5, placed:70, naac:"Top 56 Private",
    note:"Minority institution · CSE-OC closing rank 4011 (TG ECET 2025, reference for 2026) — comfortable margin of +1170 for rank 2841 · ePASS reimbursement possible",
    rec:["Amazon","Broadcom","Genpact","Infosys","Oracle","TCS","Wipro","Deloitte"] },
  { id:2, name:"MGIT", fullName:"Mahatma Gandhi Institute of Technology",
    loc:"Gandipet", dist:"15–17 km", distV:16,
    cutoffRank:2319, cutoffActual:true,
    annualFee:1.32, fee:6.46, high:42.6, avg:6.5, placed:80, naac:"NIRF #228",
    note:"CSE-OC closing rank 2319 (TG ECET 2025, reference for 2026) — rank 2841 falls short by 522. Keep as Phase 2 / spot-round backup · 100% fee reimbursement for minorities/SC/ST",
    rec:["Amazon","Infosys","Wipro","L&T Infotech","Cognizant"] },
  { id:3, name:"CVR", fullName:"CVR College of Engineering",
    loc:"Ibrahimpatnam", dist:"25–28 km", distV:26,
    cutoffRank:null, cutoffActual:false, cutoffEst:"2500–3500",
    annualFee:1.15, fee:4.8, high:30.5, avg:6.0, placed:75, naac:"—",
    note:"No official CSE-OC closing rank data available for this college yet — figure based on prior-year estimates. Most affordable 4-yr fee on this list",
    rec:["Oracle","Amazon SDE","Adobe"] },
  { id:4, name:"SNIST", fullName:"Sreenidhi Institute of Science & Technology",
    loc:"Ghatkesar", dist:"28–30 km", distV:29,
    cutoffRank:4313, cutoffActual:true,
    annualFee:1.35, fee:5.5, high:40, avg:6.8, placed:85, naac:"NAAC Accredited",
    note:"CSE-OC closing rank 4313 (TG ECET 2025, reference for 2026) — strong margin of +1472 for rank 2841 · Highest placement % among the safe options",
    rec:["Cisco","Dell","Oracle","Amazon","Infosys","Wipro","Cognizant"] },
  { id:5, name:"CBIT", fullName:"Chaitanya Bharathi Institute of Technology",
    loc:"Gandipet", dist:"14–16 km", distV:15,
    cutoffRank:1217, cutoffActual:true,
    annualFee:1.83, fee:5.0, high:59.9, avg:7.0, placed:72, naac:"NAAC A++",
    note:"CSE-OC closing rank 1217 (TG ECET 2025, reference for 2026) — rank 2841 short by 1624. Aspirational target if rank improves in future rounds",
    rec:["Google","Amazon","Microsoft","JP Morgan","Oracle"] },
  { id:6, name:"Vasavi (VCE)", fullName:"Vasavi College of Engineering",
    loc:"Ibrahim Bagh", dist:"10–12 km", distV:11,
    cutoffRank:491, cutoffActual:true,
    annualFee:1.40, fee:5.85, high:47.5, avg:5.5, placed:76, naac:"NAAC A++",
    note:"CSE-OC closing rank 491 (TG ECET 2025, reference for 2026) — extremely competitive, far below rank 2841",
    rec:["Amazon","ServiceNow","Flipkart","Goldman Sachs","VISA"] },
  { id:7, name:"VNR VJIET", fullName:"Vignana Jyothi Inst. of Engg. & Tech.",
    loc:"Bachupally", dist:"22–25 km", distV:23,
    cutoffRank:644, cutoffActual:true,
    annualFee:1.31, fee:5.4, high:54, avg:8.12, placed:81, naac:"NAAC A++ (3.68)",
    note:"CSE-OC closing rank 644 (TG ECET 2025, reference for 2026) — out of reach for rank 2841, but top avg package in the list",
    rec:["Amazon","Uber","PayPal","Google","Oracle"] },
];

// Document checklist — same for every college
const DOCS = [
  "TC (Transfer Certificate)",
  "10th Class Marksheet",
  "Diploma Marksheets (All Semesters)",
  "Diploma Provisional Certificate",
  "Aadhar Card",
  "Income Certificate",
  "Caste Certificate",
  "Passport Size Photos (6)",
  "TG ECET Hall Ticket",
  "TG ECET Rank Card",
];

// Official TGECET-2026 First Phase schedule (Press Note dated 08-06-2026)
const FIRST_PHASE = [
  { id:1, label:"Online Filing of Basic Info, Processing Fee Payment & Help-Line Centre Slot Booking", start:"2026-06-15", end:"2026-06-18", icon:"📝" },
  { id:2, label:"Certificate Verification (for already Slot-Booked candidates)", start:"2026-06-17", end:"2026-06-19", icon:"📋" },
  { id:3, label:"Exercising Web Options (after Certificate Verification)", start:"2026-06-17", end:"2026-06-21", icon:"💻" },
  { id:4, label:"Freezing of Options", start:"2026-06-21", end:"2026-06-21", icon:"🔒" },
  { id:5, label:"Provisional Allotment of Seats — First Phase", start:"2026-06-24", end:"2026-06-24", icon:"🎯", note:"on or before" },
  { id:6, label:"Payment of Tuition Fee & Self-Reporting (through website)", start:"2026-06-24", end:"2026-06-27", icon:"🏫" },
];

const MONTHS = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
const fmtDate = iso => { const [y,m,d]=iso.split("-").map(Number); return `${d} ${MONTHS[m-1]} ${y}`; };
const rangeLabel = p => {
  if (p.start===p.end) return fmtDate(p.start) + (p.note?` (${p.note})`:"");
  const [y1,m1] = p.start.split("-").map(Number);
  const [y2,m2,d2] = p.end.split("-").map(Number);
  if (y1===y2 && m1===m2) return `${Number(p.start.split("-")[2])}–${d2} ${MONTHS[m1-1]} ${y1}`;
  return `${fmtDate(p.start)} – ${fmtDate(p.end)}`;
};
const getStatus = (p, now) => {
  const start = new Date(p.start+"T00:00:00");
  const end = new Date(p.end+"T23:59:59");
  if (now > end) return "done";
  if (now >= start) return "current";
  return "upcoming";
};

const F = {
  safe:       { lbl:"🟢 Safe",       bg:"#dcfce7", col:"#166534", bdr:"#86efac" },
  borderline: { lbl:"🟡 Borderline", bg:"#fef9c3", col:"#854d0e", bdr:"#fde047" },
  reach:      { lbl:"🔴 Reach",      bg:"#fee2e2", col:"#991b1b", bdr:"#fca5a5" },
};

const SORT_FN = {
  feas:     c => ({ safe:0, borderline:1, reach:2 }[c.feas]),
  distV:    c => c.distV,
  cutoff:   c => cutoffSortVal(c),
  annualFee:c => c.annualFee,
  fee:      c => c.fee,
  avg:      c => c.avg,
  high:     c => c.high,
  placed:   c => c.placed,
};

const blankCollegeForm = { name:"", loc:"", distV:"", cutoffRank:"", annualFee:"", fee:"", avg:"", high:"", placed:"", naac:"", note:"" };
const blankPhaseForm = { label:"", start:"", end:"", icon:"📌" };

export default function App() {
  const [tab, setTab] = useState("compare");
  const [sk, setSk]   = useState("feas");
  const [sd, setSd]   = useState("asc");
  const [sel, setSel] = useState(1);
  const [chk, setChk] = useState({});
  const [nts, setNts] = useState({});
  const [customColleges, setCustomColleges] = useState([]);
  const [cphases, setCphases] = useState([]);
  const [now, setNow] = useState(() => new Date());

  const [showAddCollege, setShowAddCollege] = useState(false);
  const [newC, setNewC] = useState(blankCollegeForm);
  const [showAddPhase, setShowAddPhase] = useState(false);
  const [newP, setNewP] = useState(blankPhaseForm);

  useEffect(() => {
    (async () => {
      try { const r = await window.storage.get("ecet26_c"); if(r) setChk(JSON.parse(r.value)); } catch {}
      try { const r = await window.storage.get("ecet26_n"); if(r) setNts(JSON.parse(r.value)); } catch {}
      try { const r = await window.storage.get("ecet26_custom_colleges"); if(r) setCustomColleges(JSON.parse(r.value)); } catch {}
      try { const r = await window.storage.get("ecet26_cphases"); if(r) setCphases(JSON.parse(r.value)); } catch {}
    })();
    // real-time tick — recompute phase status every minute
    const t = setInterval(()=>setNow(new Date()), 60000);
    return () => clearInterval(t);
  }, []);

  const sv = async (k,v) => { try { await window.storage.set(k, JSON.stringify(v)); } catch {} };

  const doSort = k => {
    if (sk===k) setSd(d=>d==="asc"?"desc":"asc");
    else { setSk(k); setSd("asc"); }
  };

  const colleges = useMemo(() =>
    [...STATIC_COLLEGES, ...customColleges].map(c => ({...c, feas: computeFeas(c.cutoffRank)})),
  [customColleges]);

  const sorted = [...colleges].sort((a,b) => {
    if (!SORT_FN[sk]) return 0;
    const [av,bv] = [SORT_FN[sk](a), SORT_FN[sk](b)];
    return sd==="asc" ? av-bv : bv-av;
  });

  // ── checklist (shared / global — same docs apply to every college) ──
  const toggleDoc = idx => {
    const n = {...chk, [idx]: !chk[idx]};
    setChk(n); sv("ecet26_c", n);
  };
  const docsDone = DOCS.filter((_,i)=>chk[i]).length;
  const docsPct = Math.round(docsDone/DOCS.length*100);

  // ── notes ──
  const updN = (cId,txt) => {
    const n = {...nts,[cId]:txt};
    setNts(n); sv("ecet26_n",n);
  };

  // ── timeline (First Phase, real-time status) ──
  const allPhases = useMemo(() => [
    ...FIRST_PHASE.map(p => ({...p, custom:false})),
    ...cphases.map(p => ({...p, custom:true})),
  ], [cphases]);

  const phasesWithStatus = allPhases.map(p => ({...p, status: getStatus(p, now)}));
  const phDone = phasesWithStatus.filter(p=>p.status==="done").length;

  const addPhase = () => {
    if (!newP.label.trim() || !newP.start) return;
    const id = Date.now();
    const item = {id, label:newP.label.trim(), start:newP.start, end:newP.end||newP.start, icon:newP.icon||"📌"};
    const nc = [...cphases, item];
    setCphases(nc); sv("ecet26_cphases", nc);
    setNewP(blankPhaseForm); setShowAddPhase(false);
  };

  const removePhase = id => {
    const nc = cphases.filter(p=>p.id!==id);
    setCphases(nc); sv("ecet26_cphases", nc);
  };

  // ── add / remove custom colleges ──
  const addCollege = () => {
    if (!newC.name.trim()) return;
    const id = Date.now();
    const rank = newC.cutoffRank.trim()!=="" ? parseInt(newC.cutoffRank,10) : null;
    const item = {
      id, name:newC.name.trim(), fullName:newC.name.trim(),
      loc:newC.loc.trim()||"—",
      dist: newC.distV.trim()!=="" ? `${newC.distV.trim()} km` : "—",
      distV: parseFloat(newC.distV)||999,
      cutoffRank: rank, cutoffActual: rank!=null,
      annualFee: parseFloat(newC.annualFee)||0,
      fee: parseFloat(newC.fee)||0,
      avg: parseFloat(newC.avg)||0,
      high: parseFloat(newC.high)||0,
      placed: parseFloat(newC.placed)||0,
      naac: newC.naac.trim()||"—",
      note: newC.note.trim()||"Custom-added college — verify all details independently before applying.",
      rec: [], custom:true,
    };
    const nc = [...customColleges, item];
    setCustomColleges(nc); sv("ecet26_custom_colleges", nc);
    setNewC(blankCollegeForm); setShowAddCollege(false);
    setSel(id);
  };

  const removeCollege = id => {
    const nc = customColleges.filter(c=>c.id!==id);
    setCustomColleges(nc); sv("ecet26_custom_colleges", nc);
    if (sel===id) setSel(STATIC_COLLEGES[0].id);
  };

  const ac  = colleges.find(c=>c.id===sel) || colleges[0];
  const acF = ac ? F[ac.feas] : F.safe;

  const safeCount = colleges.filter(c=>c.feas==="safe").length;
  const bordCount = colleges.filter(c=>c.feas==="borderline").length;
  const reachCount = colleges.filter(c=>c.feas==="reach").length;

  const hdr = (k,l) => (
    <th key={k||l} onClick={()=>k&&doSort(k)} style={{
      padding:"9px 10px",textAlign:"left",fontSize:"0.7rem",fontWeight:600,
      color:"#475569",cursor:k?"pointer":"default",whiteSpace:"nowrap",
      borderBottom:"2px solid #e2e8f0",background:"#f8fafc",userSelect:"none",
    }}>
      {l}
      {k && <span style={{color:sk===k?"#2563eb":"#cbd5e1",fontSize:"0.6rem",marginLeft:"3px"}}>
        {sk===k?(sd==="asc"?"▲":"▼"):"⇅"}
      </span>}
    </th>
  );

  const td = {padding:"10px 10px",fontSize:"0.79rem",color:"#334155",verticalAlign:"middle"};
  const inp = {padding:"7px 9px",border:"1px solid #e2e8f0",borderRadius:"7px",fontSize:"0.78rem",outline:"none",width:"100%",boxSizing:"border-box",fontFamily:"inherit"};
  const lblS = {fontSize:"0.65rem",color:"#64748b",fontWeight:600,display:"block",marginBottom:"3px"};

  return (
    <div style={{fontFamily:"system-ui,sans-serif",background:"#f1f5f9",minHeight:"100vh",paddingBottom:"28px"}}>

      {/* HEADER */}
      <div style={{background:"linear-gradient(135deg,#1e3a5f 0%,#2563eb 100%)",padding:"18px 14px 14px"}}>
        <h1 style={{margin:0,fontSize:"1.15rem",fontWeight:800,color:"white",letterSpacing:"-0.3px"}}>
          🎓 TG ECET 2026 — Admission Tracker
        </h1>
        <p style={{margin:"3px 0 8px",fontSize:"0.75rem",color:"rgba(255,255,255,0.75)"}}>
          CSE · OC · Rank <b style={{color:"white"}}>{MY_RANK}</b> · Hyderabad
        </p>
        <div style={{display:"flex",gap:"6px",flexWrap:"wrap",marginBottom:"8px"}}>
          <span style={{background:"rgba(255,255,255,0.18)",color:"white",borderRadius:"20px",padding:"2px 10px",fontSize:"0.7rem"}}>🟢 Safe: <b>{safeCount}</b></span>
          <span style={{background:"rgba(255,255,255,0.18)",color:"white",borderRadius:"20px",padding:"2px 10px",fontSize:"0.7rem"}}>🟡 Borderline: <b>{bordCount}</b></span>
          <span style={{background:"rgba(255,255,255,0.18)",color:"white",borderRadius:"20px",padding:"2px 10px",fontSize:"0.7rem"}}>🔴 Reach: <b>{reachCount}</b></span>
        </div>
        <div style={{background:"rgba(255,255,255,0.12)",borderRadius:"8px",padding:"6px 10px",fontSize:"0.68rem",color:"rgba(255,255,255,0.9)"}}>
          📰 Cutoffs reference TG ECET 2025 closing ranks (CSE-OC). Official TGECET-2026 First Phase counselling runs 15–27 Jun 2026 — see Timeline tab for live status.
        </div>
      </div>

      {/* TABS */}
      <div style={{background:"white",boxShadow:"0 2px 6px rgba(0,0,0,0.08)",display:"flex",position:"sticky",top:0,zIndex:10}}>
        {[["compare","📊 Compare"],["checklist","✅ Checklist"],["timeline","🗓 Timeline"],["notes","📝 Notes"]].map(([id,l])=>(
          <button key={id} onClick={()=>setTab(id)} style={{
            flex:1,padding:"11px 2px",border:"none",
            borderBottom:`3px solid ${tab===id?"#2563eb":"transparent"}`,
            background:"none",cursor:"pointer",
            color:tab===id?"#2563eb":"#64748b",
            fontWeight:tab===id?700:400,fontSize:"0.76rem",transition:"color 0.15s",
          }}>{l}</button>
        ))}
      </div>

      <div style={{padding:"14px 12px"}}>

        {/* ──── COMPARE ──── */}
        {tab==="compare" && (
          <div>
            <div style={{display:"flex",justifyContent:"flex-end",marginBottom:"8px"}}>
              <button onClick={()=>setShowAddCollege(s=>!s)} style={{
                padding:"7px 14px",borderRadius:"8px",border:"none",cursor:"pointer",
                background:showAddCollege?"#e2e8f0":"#2563eb",
                color:showAddCollege?"#475569":"white",
                fontSize:"0.78rem",fontWeight:700,
              }}>
                {showAddCollege ? "✕ Cancel" : "➕ Add College"}
              </button>
            </div>

            {showAddCollege && (
              <div style={{background:"white",borderRadius:"12px",padding:"14px",marginBottom:"10px",boxShadow:"0 1px 6px rgba(0,0,0,0.08)"}}>
                <h4 style={{margin:"0 0 10px",fontSize:"0.85rem",color:"#0f172a"}}>➕ Add a College (enter details once you have them)</h4>
                <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(120px,1fr))",gap:"8px",marginBottom:"8px"}}>
                  <div><label style={lblS}>College Name *</label><input style={inp} value={newC.name} onChange={e=>setNewC({...newC,name:e.target.value})} placeholder="e.g. JNTUH CEH"/></div>
                  <div><label style={lblS}>Location</label><input style={inp} value={newC.loc} onChange={e=>setNewC({...newC,loc:e.target.value})} placeholder="e.g. Kukatpally"/></div>
                  <div><label style={lblS}>Distance (km)</label><input style={inp} type="number" value={newC.distV} onChange={e=>setNewC({...newC,distV:e.target.value})} placeholder="e.g. 12"/></div>
                  <div><label style={lblS}>ECET Cutoff Rank (CSE-OC)</label><input style={inp} type="number" value={newC.cutoffRank} onChange={e=>setNewC({...newC,cutoffRank:e.target.value})} placeholder="e.g. 3500"/></div>
                  <div><label style={lblS}>Annual Fee (₹L)</label><input style={inp} type="number" step="0.01" value={newC.annualFee} onChange={e=>setNewC({...newC,annualFee:e.target.value})} placeholder="e.g. 1.30"/></div>
                  <div><label style={lblS}>Total 4-yr Fee (₹L)</label><input style={inp} type="number" step="0.01" value={newC.fee} onChange={e=>setNewC({...newC,fee:e.target.value})} placeholder="e.g. 5.20"/></div>
                  <div><label style={lblS}>Avg Package (₹L)</label><input style={inp} type="number" step="0.1" value={newC.avg} onChange={e=>setNewC({...newC,avg:e.target.value})} placeholder="e.g. 6.0"/></div>
                  <div><label style={lblS}>Highest Package (₹L)</label><input style={inp} type="number" step="0.1" value={newC.high} onChange={e=>setNewC({...newC,high:e.target.value})} placeholder="e.g. 35"/></div>
                  <div><label style={lblS}>Placement %</label><input style={inp} type="number" value={newC.placed} onChange={e=>setNewC({...newC,placed:e.target.value})} placeholder="e.g. 78"/></div>
                  <div><label style={lblS}>NAAC / Value Rating</label><input style={inp} value={newC.naac} onChange={e=>setNewC({...newC,naac:e.target.value})} placeholder="e.g. NAAC A+"/></div>
                </div>
                <div style={{marginBottom:"10px"}}>
                  <label style={lblS}>Notes (faculty quality, value, anything else)</label>
                  <textarea style={{...inp,minHeight:"50px",resize:"vertical"}} value={newC.note} onChange={e=>setNewC({...newC,note:e.target.value})} placeholder="Any extra info you found while researching..."/>
                </div>
                <button onClick={addCollege} disabled={!newC.name.trim()} style={{
                  padding:"8px 16px",borderRadius:"8px",border:"none",cursor:newC.name.trim()?"pointer":"not-allowed",
                  background:newC.name.trim()?"#16a34a":"#cbd5e1",color:"white",fontWeight:700,fontSize:"0.78rem",
                }}>✓ Add to Comparison</button>
              </div>
            )}

            <div style={{background:"white",borderRadius:"12px",overflow:"hidden",boxShadow:"0 1px 6px rgba(0,0,0,0.08)"}}>
              <div style={{overflowX:"auto"}}>
                <table style={{width:"100%",borderCollapse:"collapse",minWidth:"840px"}}>
                  <thead>
                    <tr>
                      {hdr(null,"College")}
                      {hdr("feas","Feasibility")}
                      {hdr("distV","📍 Dist.")}
                      {hdr("cutoff","ECET Cutoff (Rank)")}
                      {hdr("annualFee","💵 Annual Fee")}
                      {hdr("fee","💰 4yr Fee")}
                      {hdr("avg","📈 Avg Pkg")}
                      {hdr("high","🏆 Highest")}
                      {hdr("placed","🎯 Placed%")}
                      {hdr(null,"NAAC / Value")}
                    </tr>
                  </thead>
                  <tbody>
                    {sorted.map((c,i)=>{
                      const f=F[c.feas];
                      const margin = c.cutoffRank!=null ? c.cutoffRank - MY_RANK : null;
                      return (
                        <tr key={c.id} style={{background:i%2===0?"white":"#f9fafb",borderBottom:"1px solid #f1f5f9"}}>
                          <td style={td}>
                            <div style={{display:"flex",alignItems:"center",gap:"5px"}}>
                              <div>
                                <div style={{fontWeight:700,color:"#0f172a",fontSize:"0.87rem"}}>{c.name}</div>
                                <div style={{fontSize:"0.67rem",color:"#94a3b8",marginTop:"1px"}}>{c.loc}</div>
                              </div>
                              {c.custom && <button onClick={()=>removeCollege(c.id)} title="Remove" style={{border:"none",background:"#fee2e2",color:"#991b1b",borderRadius:"5px",width:"18px",height:"18px",fontSize:"0.6rem",cursor:"pointer",flexShrink:0}}>✕</button>}
                            </div>
                          </td>
                          <td style={td}>
                            <span style={{display:"inline-block",padding:"2px 8px",borderRadius:"20px",fontSize:"0.68rem",fontWeight:600,background:f.bg,color:f.col,border:`1px solid ${f.bdr}`}}>
                              {f.lbl}
                            </span>
                          </td>
                          <td style={td}>{c.dist}</td>
                          <td style={{...td,fontWeight:600}}>
                            {c.cutoffRank!=null ? (
                              <div>
                                <span>{c.cutoffRank}</span>
                                <span style={{display:"block",fontSize:"0.62rem",fontWeight:500,color:margin>=0?"#16a34a":"#dc2626"}}>
                                  {margin>=0 ? `margin +${margin}` : `short by ${Math.abs(margin)}`}
                                </span>
                              </div>
                            ) : c.cutoffEst ? (
                              <div>
                                <span>{c.cutoffEst}</span>
                                <span style={{display:"block",fontSize:"0.6rem",color:"#94a3b8"}}>(est.)</span>
                              </div>
                            ) : "—"}
                          </td>
                          <td style={{...td,fontWeight:700,color:"#0f172a"}}>{c.annualFee?`₹${c.annualFee}L`:"—"}</td>
                          <td style={{...td,fontWeight:700,color:"#0f172a"}}>{c.fee?`₹${c.fee}L`:"—"}</td>
                          <td style={{...td,fontWeight:700,color:"#16a34a"}}>{c.avg?`₹${c.avg}L`:"—"}</td>
                          <td style={{...td,fontWeight:700,color:"#2563eb"}}>{c.high?`₹${c.high}L`:"—"}</td>
                          <td style={td}>
                            {c.placed ? (
                              <div style={{display:"flex",alignItems:"center",gap:"5px"}}>
                                <div style={{background:"#e2e8f0",borderRadius:"10px",height:"5px",width:"44px",overflow:"hidden"}}>
                                  <div style={{background:c.placed>=80?"#16a34a":c.placed>=70?"#f59e0b":"#ef4444",height:"100%",width:`${Math.min(c.placed,100)}%`}} />
                                </div>
                                <span style={{fontSize:"0.75rem"}}>{c.placed}%</span>
                              </div>
                            ) : "—"}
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
                  ⚠️ Cutoffs marked with a rank are <b>TG ECET 2025 closing ranks (CSE-OC)</b>, used as a reference since 2026 allotment hasn't happened yet. "(est.)" cutoffs are based on broader prior-year data — verify on <b>tgecet.nic.in</b>. Click column headers to sort.
                </p>
                <div style={{display:"flex",flexWrap:"wrap",gap:"6px"}}>
                  {colleges.map(c=>{
                    const f=F[c.feas];
                    return (
                      <div key={c.id} style={{background:"white",borderRadius:"8px",padding:"8px 10px",border:"1px solid #e2e8f0",minWidth:"155px",flex:"1 1 155px"}}>
                        <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:"3px"}}>
                          <b style={{fontSize:"0.8rem",color:"#0f172a"}}>{c.name}</b>
                          <span style={{fontSize:"0.58rem",background:f.bg,color:f.col,padding:"1px 5px",borderRadius:"8px",border:`1px solid ${f.bdr}`}}>{f.lbl}</span>
                        </div>
                        <p style={{margin:"0 0 5px",fontSize:"0.65rem",color:"#64748b",lineHeight:1.4}}>{c.note}</p>
                        {c.rec.length>0 && (
                          <div style={{display:"flex",flexWrap:"wrap",gap:"3px"}}>
                            {c.rec.slice(0,4).map(r=>(
                              <span key={r} style={{background:"#eff6ff",color:"#1d4ed8",padding:"1px 5px",borderRadius:"8px",fontSize:"0.58rem"}}>{r}</span>
                            ))}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ──── CHECKLIST ──── */}
        {tab==="checklist" && (
          <div>
            <div style={{background:"#eff6ff",border:"1px solid #bfdbfe",borderRadius:"10px",padding:"10px 12px",marginBottom:"12px",fontSize:"0.72rem",color:"#1e40af"}}>
              📋 <b>Same document checklist applies to every college</b> — complete it once below. Pick a college just to view its feasibility &amp; info.
            </div>

            <div style={{display:"flex",gap:"6px",flexWrap:"wrap",marginBottom:"12px"}}>
              {colleges.map(c=>{
                const isAct=c.id===sel;
                return (
                  <button key={c.id} onClick={()=>setSel(c.id)} style={{
                    padding:"6px 11px",borderRadius:"8px",
                    border:`2px solid ${isAct?"#2563eb":"#e2e8f0"}`,
                    background:isAct?"#eff6ff":"white",cursor:"pointer",
                    fontSize:"0.75rem",fontWeight:isAct?700:400,
                    color:isAct?"#1d4ed8":"#475569",
                  }}>
                    {c.name}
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
                      <div style={{fontSize:"1.5rem",fontWeight:800,color:docsPct===100?"#16a34a":"#2563eb",lineHeight:1}}>{docsPct}%</div>
                      <div style={{fontSize:"0.66rem",color:"#94a3b8",marginTop:"2px"}}>{docsDone}/{DOCS.length} docs ready</div>
                    </div>
                  </div>
                </div>
                <div style={{height:"4px",background:"#f1f5f9"}}>
                  <div style={{height:"100%",background:docsPct===100?"#16a34a":"#2563eb",width:`${docsPct}%`,transition:"width 0.4s ease"}} />
                </div>
                <div style={{padding:"8px 10px 12px"}}>
                  {DOCS.map((doc,idx)=>{
                    const on=!!chk[idx];
                    return (
                      <div key={idx} onClick={()=>toggleDoc(idx)} style={{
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
                {docsPct===100 && (
                  <div style={{margin:"0 10px 12px",padding:"10px 14px",background:"#f0fdf4",borderRadius:"8px",fontSize:"0.78rem",color:"#166534",fontWeight:600,textAlign:"center"}}>
                    🎉 All documents ready — applies to every college on your list!
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {/* ──── TIMELINE ──── */}
        {tab==="timeline" && (
          <div style={{background:"white",borderRadius:"12px",padding:"18px",boxShadow:"0 1px 6px rgba(0,0,0,0.08)"}}>
            <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:"6px",flexWrap:"wrap",gap:"8px"}}>
              <h3 style={{margin:0,fontSize:"0.96rem",color:"#0f172a"}}>🗓 TGECET-2026 First Phase Schedule</h3>
              <span style={{fontSize:"0.74rem",background:"#eff6ff",color:"#1d4ed8",padding:"4px 10px",borderRadius:"20px",fontWeight:700}}>
                {phDone}/{phasesWithStatus.length} done
              </span>
            </div>
            <p style={{margin:"0 0 14px",fontSize:"0.68rem",color:"#94a3b8"}}>
              Per Press Note dated 08-06-2026, TCHE — status updates automatically in real time based on today's date.
            </p>

            <div style={{position:"relative"}}>
              <div style={{position:"absolute",left:"19px",top:"20px",bottom:"20px",width:"2px",background:"#e2e8f0",zIndex:0}} />
              {phasesWithStatus.map((ph,i)=>{
                const done = ph.status==="done";
                const current = ph.status==="current";
                return (
                  <div key={ph.id} style={{
                    display:"flex",gap:"14px",marginBottom:i<phasesWithStatus.length-1?"18px":0,
                    position:"relative",zIndex:1,
                  }}>
                    <div style={{
                      width:"40px",height:"40px",borderRadius:"50%",flexShrink:0,
                      border:`2px solid ${done?"#16a34a":current?"#2563eb":"#e2e8f0"}`,
                      background:done?"#16a34a":current?"#eff6ff":"white",
                      display:"flex",alignItems:"center",justifyContent:"center",
                      boxShadow: current ? "0 0 0 4px #dbeafe" : "0 0 0 4px white",
                      fontSize:"1rem",transition:"all 0.2s",
                    }}>
                      {done ? <span style={{color:"white",fontWeight:800,fontSize:"0.9rem"}}>✓</span> : ph.icon}
                    </div>
                    <div style={{paddingTop:"8px",flex:1,display:"flex",justifyContent:"space-between",alignItems:"flex-start"}}>
                      <div>
                        <div style={{
                          fontSize:"0.87rem",fontWeight:done||current?700:400,
                          color:done?"#16a34a":current?"#1d4ed8":"#0f172a",
                          textDecoration:done?"line-through":"none",transition:"color 0.2s",
                        }}>
                          {ph.label}
                          {current && <span style={{marginLeft:"7px",fontSize:"0.62rem",background:"#2563eb",color:"white",padding:"1px 7px",borderRadius:"20px",fontWeight:700,verticalAlign:"middle"}}>IN PROGRESS</span>}
                        </div>
                        <div style={{fontSize:"0.7rem",color:"#94a3b8",marginTop:"2px"}}>{rangeLabel(ph)}{ph.custom?" · custom":""}</div>
                      </div>
                      {ph.custom && <button onClick={()=>removePhase(ph.id)} title="Remove" style={{border:"none",background:"#fee2e2",color:"#991b1b",borderRadius:"5px",width:"20px",height:"20px",fontSize:"0.65rem",cursor:"pointer",flexShrink:0}}>✕</button>}
                    </div>
                  </div>
                );
              })}
            </div>

            <div style={{marginTop:"18px"}}>
              {!showAddPhase ? (
                <button onClick={()=>setShowAddPhase(true)} style={{
                  padding:"8px 14px",borderRadius:"8px",border:"1px dashed #93c5fd",
                  background:"#eff6ff",color:"#1d4ed8",cursor:"pointer",fontSize:"0.76rem",fontWeight:700,width:"100%",
                }}>＋ Add Event (e.g. Final Phase, once announced)</button>
              ) : (
                <div style={{border:"1px solid #e2e8f0",borderRadius:"10px",padding:"12px"}}>
                  <div style={{display:"grid",gridTemplateColumns:"2fr 1fr 1fr 0.6fr",gap:"8px",marginBottom:"8px"}}>
                    <div><label style={lblS}>Event / Step</label><input style={inp} value={newP.label} onChange={e=>setNewP({...newP,label:e.target.value})} placeholder="e.g. Final Phase Web Options"/></div>
                    <div><label style={lblS}>Start Date</label><input style={inp} type="date" value={newP.start} onChange={e=>setNewP({...newP,start:e.target.value})}/></div>
                    <div><label style={lblS}>End Date</label><input style={inp} type="date" value={newP.end} onChange={e=>setNewP({...newP,end:e.target.value})} placeholder="optional"/></div>
                    <div><label style={lblS}>Icon</label><input style={inp} value={newP.icon} onChange={e=>setNewP({...newP,icon:e.target.value})} placeholder="📌"/></div>
                  </div>
                  <div style={{display:"flex",gap:"8px"}}>
                    <button onClick={addPhase} disabled={!newP.label.trim()||!newP.start} style={{padding:"8px 16px",borderRadius:"8px",border:"none",cursor:(newP.label.trim()&&newP.start)?"pointer":"not-allowed",background:(newP.label.trim()&&newP.start)?"#16a34a":"#cbd5e1",color:"white",fontWeight:700,fontSize:"0.78rem"}}>✓ Add</button>
                    <button onClick={()=>{setShowAddPhase(false);setNewP(blankPhaseForm);}} style={{padding:"8px 16px",borderRadius:"8px",border:"1px solid #e2e8f0",cursor:"pointer",background:"white",color:"#475569",fontWeight:600,fontSize:"0.78rem"}}>Cancel</button>
                  </div>
                </div>
              )}
            </div>

            {phDone===phasesWithStatus.length && (
              <div style={{marginTop:"14px",padding:"10px 14px",borderRadius:"8px",fontSize:"0.76rem",background:"#f0fdf4",color:"#166534",fontWeight:700,textAlign:"center"}}>
                🎉 First Phase complete — Welcome to B.Tech, Ansar! Congratulations!
              </div>
            )}
          </div>
        )}

        {/* ──── NOTES ──── */}
        {tab==="notes" && (
          <div style={{display:"flex",flexDirection:"column",gap:"10px"}}>
            {colleges.map(c=>{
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
    </div>
  );
}
