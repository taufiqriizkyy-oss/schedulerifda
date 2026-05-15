import { useState, useEffect } from "react";

const HOURS = [9,10,11,12,13,14,15,16,17,18];
const DAYS  = ["Min","Sen","Sel","Rab","Kam","Jum","Sab"];
const MONTHS= ["Januari","Februari","Maret","April","Mei","Juni","Juli","Agustus","September","Oktober","November","Desember"];

const INITIAL_COLORS = {
  "Phoenix":  "#4A80D4",
  "Playfield":"#2E9E6A",
  "Freya":    "#D4845A",
  "Joy":      "#C45AA0",
  "Kanaka":   "#C9A227",
  "Sophia":   "#9B72CF",
};
const EXTRA_COLORS = ["#D45A5A","#5AB4D4","#8AB45A","#D45A8A","#5A8AD4","#D4AA5A"];

const fmt  = (h) => `${String(h).padStart(2,"0")}:00`;
const fmtR = (s,e) => `${fmt(s)} – ${fmt(e)}`;
const dKey = (y,m,d) => `${y}-${String(m).padStart(2,"0")}-${String(d).padStart(2,"0")}`;

function weekdayDates(year, month1, wd) {
  const out=[], d=new Date(year,month1-1,1);
  while(d.getMonth()===month1-1){if(d.getDay()===wd)out.push(d.getDate());d.setDate(d.getDate()+1);}
  return out;
}

function buildBookings() {
  const b={};
  const set=(y,m,day,hours,name)=>{
    const k=dKey(y,m,day);
    if(!b[k])b[k]={};
    hours.forEach(h=>{b[k][h]=name;});
  };
  [5,6,7].forEach(m=>[1,5].forEach(wd=>weekdayDates(2026,m,wd).forEach(d=>{
    set(2026,m,d,[10,11,12,13],"Phoenix");
    set(2026,m,d,[15,16,17,18],"Phoenix");
  })));
  [5,6].forEach(m=>[3,4,6].forEach(wd=>weekdayDates(2026,m,wd).forEach(d=>{
    set(2026,m,d,[14,15,16],"Playfield");
    set(2026,m,d,[17,18],"Playfield");
  })));
  [13,20].forEach(d=>set(2026,5,d,[14,15],"Freya"));
  set(2026,5,28,[16],"Joy");
  [19,22,26].forEach(d=>set(2026,5,d,[16,17],"Kanaka"));
  set(2026,6,10,[14,15],"Freya");
  [10,17,24].forEach(d=>set(2026,6,d,[16],"Joy"));
  [1,8].forEach(d=>set(2026,7,d,[16],"Joy"));
  [6,7,9,13,14,16].forEach(d=>set(2026,7,d,[11,12,13],"Sophia"));
  return b;
}

const INIT_BOOKINGS = buildBookings();

function groupHours(slots) {
  const groups=[];
  let i=0;
  while(i<HOURS.length){
    const h=HOURS[i], client=slots[h]||"";
    if(!client){groups.push({type:"free",hour:h});i++;}
    else{
      let j=i+1;
      while(j<HOURS.length&&(slots[HOURS[j]]||"")===client)j++;
      groups.push({type:"booked",client,hours:HOURS.slice(i,j),start:h,end:HOURS[j-1]+1});
      i=j;
    }
  }
  return groups;
}

function sessionType(client,hour){
  if(client==="Phoenix")  return hour<=13?"Private":"Reguler";
  if(client==="Playfield")return hour<=16?"Private":"Reguler";
  return null;
}

function loadFromStorage(key, fallback) {
  try {
    const val = localStorage.getItem(key);
    return val ? JSON.parse(val) : fallback;
  } catch(_) { return fallback; }
}

export default function App(){
  const now=new Date();
  const [year,setYear]=useState(2026);
  const [month,setMonth]=useState(4);
  const [bookings,setBookings]=useState(()=>loadFromStorage("rifda-bookings", INIT_BOOKINGS));
  const [colors,setColors]=useState(()=>loadFromStorage("rifda-colors", INITIAL_COLORS));
  const [selected,setSelected]=useState(null);
  const [inputs,setInputs]=useState({});

  useEffect(()=>{
    try { localStorage.setItem("rifda-bookings", JSON.stringify(bookings)); } catch(_){}
  },[bookings]);

  useEffect(()=>{
    try { localStorage.setItem("rifda-colors", JSON.stringify(colors)); } catch(_){}
  },[colors]);

  const firstDay=new Date(year,month,1).getDay();
  const daysInMonth=new Date(year,month+1,0).getDate();
  const prevM=()=>{if(month===0){setYear(y=>y-1);setMonth(11);}else setMonth(m=>m-1);setSelected(null);};
  const nextM=()=>{if(month===11){setYear(y=>y+1);setMonth(0);}else setMonth(m=>m+1);setSelected(null);};

  const getSlots =(k)=>bookings[k]||{};
  const bookedCnt=(k)=>Object.values(getSlots(k)).filter(Boolean).length;

  const bookSlot=(k,h)=>{
    const name=(inputs[h]||"").trim();if(!name)return;
    if(!colors[name]){const used=Object.values(colors);const c=EXTRA_COLORS.find(x=>!used.includes(x))||"#888888";setColors(p=>({...p,[name]:c}));}
    setBookings(p=>({...p,[k]:{...p[k],[h]:name}}));
    setInputs(p=>({...p,[h]:""}));
  };
  const clearGroup=(k,hours)=>{
    setBookings(p=>{const day={...(p[k]||{})};hours.forEach(h=>{day[h]="";});return{...p,[k]:day};});
  };

  const todayKey=dKey(now.getFullYear(),now.getMonth()+1,now.getDate());
  const pfx=`${year}-${String(month+1).padStart(2,"0")}`;
  const monthBooked=Object.entries(bookings).filter(([k])=>k.startsWith(pfx)).reduce((a,[,s])=>a+Object.values(s).filter(Boolean).length,0);
  const totalSlots=daysInMonth*HOURS.length;
  const cell="0E1812", cellSel="163020", cellTd="101C14";

  return(
    <div style={{minHeight:"100vh",background:"#0C1510",fontFamily:"'Outfit',sans-serif",color:"#D8E8DA"}}>
      <link href="https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,400;0,700;1,400&family=Outfit:wght@300;400;500;600;700&display=swap" rel="stylesheet"/>
      <style>{`*{box-sizing:border-box}::-webkit-scrollbar{width:4px}::-webkit-scrollbar-thumb{background:#1A3A22;border-radius:99px}input::placeholder{color:#1E4028}@keyframes fadeIn{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:translateY(0)}}@keyframes slideIn{from{opacity:0;transform:translateX(14px)}to{opacity:1;transform:translateX(0)}}`}</style>

      <div style={{background:"#0C1510",borderBottom:"1px solid #12251A",padding:"26px 32px 16px"}}>
        <div style={{maxWidth:1120,margin:"0 auto"}}>
          <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start",flexWrap:"wrap",gap:16}}>
            <div>
              <div style={{fontSize:11,letterSpacing:"0.2em",color:"#3AAA60",fontWeight:700,textTransform:"uppercase",marginBottom:5}}>Manajemen Jadwal</div>
              <h1 style={{fontFamily:"'Playfair Display',serif",fontSize:"clamp(20px,4vw,32px)",margin:0,color:"#D8E8DA",lineHeight:1.15}}>
                Rifda <span style={{color:"#3AAA60",fontStyle:"italic"}}>Training Schedule</span>
              </h1>
              <p style={{color:"#1E5A30",fontSize:12,margin:"5px 0 0"}}>
                Sesi 1 jam · 09:00–19:00 · <span style={{color:INITIAL_COLORS.Phoenix}}>Phoenix</span> Sen&Jum · <span style={{color:INITIAL_COLORS.Playfield}}>Playfield</span> Rab,Kam,Sab (Mei–Jun)
              </p>
            </div>
            <div style={{display:"flex",gap:24}}>
              {[{l:"Terisi",v:monthBooked,c:"#D4845A"},{l:"Kosong",v:totalSlots-monthBooked,c:"#3AAA60"}].map(s=>(
                <div key={s.l} style={{textAlign:"center"}}>
                  <div style={{fontFamily:"'Playfair Display',serif",fontSize:32,fontWeight:700,color:s.c,lineHeight:1}}>{s.v}</div>
                  <div style={{fontSize:10,color:"#1A6A38",letterSpacing:"0.1em",textTransform:"uppercase",marginTop:3}}>{s.l}</div>
                </div>
              ))}
            </div>
          </div>
          <div style={{display:"flex",alignItems:"center",gap:12,marginTop:16}}>
            <button onClick={prevM} style={{background:"#12251A",border:"none",color:"#3AAA60",width:32,height:32,borderRadius:8,cursor:"pointer",fontSize:18,display:"flex",alignItems:"center",justifyContent:"center"}}>‹</button>
            <span style={{fontFamily:"'Playfair Display',serif",fontSize:18,fontWeight:700,minWidth:200,textAlign:"center"}}>{MONTHS[month]} {year}</span>
            <button onClick={nextM} style={{background:"#12251A",border:"none",color:"#3AAA60",width:32,height:32,borderRadius:8,cursor:"pointer",fontSize:18,display:"flex",alignItems:"center",justifyContent:"center"}}>›</button>
            {[[4,"Mei"],[5,"Jun"],[6,"Jul"]].map(([m,l])=>(
              <button key={m} onClick={()=>{setYear(2026);setMonth(m);setSelected(null);}}
                style={{background:month===m&&year===2026?"#1A4A28":"transparent",border:"1px solid #1A3A24",color:month===m&&year===2026?"#90CCA0":"#3AAA60",padding:"4px 12px",borderRadius:8,cursor:"pointer",fontSize:12,fontWeight:600}}>
                {l}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div style={{background:"#0E1A12",borderBottom:"1px solid #12251A",padding:"9px 32px"}}>
        <div style={{maxWidth:1120,margin:"0 auto",display:"flex",gap:8,flexWrap:"wrap",alignItems:"center"}}>
          <span style={{fontSize:10,color:"#1A6A38",letterSpacing:"0.12em",textTransform:"uppercase",fontWeight:700,marginRight:2}}>Klien:</span>
          {Object.entries(colors).map(([name,color])=>(
            <div key={name} style={{display:"flex",alignItems:"center",gap:5,background:"#12251A",padding:"3px 11px",borderRadius:99,fontSize:12}}>
              <div style={{width:7,height:7,borderRadius:"50%",background:color,flexShrink:0}}/>
              <span style={{color:"#A0C8AA"}}>{name}</span>
            </div>
          ))}
        </div>
      </div>

      <div style={{maxWidth:1120,margin:"0 auto",padding:"18px 32px 48px",display:"grid",gridTemplateColumns:selected?"1fr 380px":"1fr",gap:18,alignItems:"start"}}>
        <div style={{animation:"fadeIn 0.3s ease"}}>
          <div style={{display:"grid",gridTemplateColumns:"repeat(7,1fr)",gap:3,marginBottom:3}}>
            {DAYS.map(d=><div key={d} style={{textAlign:"center",fontSize:10,fontWeight:700,letterSpacing:"0.1em",color:"#1A6A38",textTransform:"uppercase",padding:"6px 0"}}>{d}</div>)}
          </div>
          <div style={{display:"grid",gridTemplateColumns:"repeat(7,1fr)",gap:3}}>
            {Array(firstDay).fill(null).map((_,i)=><div key={`e${i}`}/>)}
            {Array(daysInMonth).fill(null).map((_,i)=>{
              const day=i+1, k=dKey(year,month+1,day);
              const cnt=bookedCnt(k), free=HOURS.length-cnt;
              const isTd=k===todayKey, isSel=k===selected;
              const past=new Date(year,month,day)<new Date(now.getFullYear(),now.getMonth(),now.getDate());
              const slots=getSlots(k);
              const clients=[...new Set(Object.values(slots).filter(Boolean))];
              const full=cnt===HOURS.length;
              return(
                <div key={k} onClick={()=>setSelected(isSel?null:k)}
                  style={{background:`#${isSel?cellSel:isTd?cellTd:cell}`,border:`2px solid ${isSel?"#3AAA60":isTd?"#1A5A28":"#12251A"}`,borderRadius:10,padding:"9px 7px 7px",cursor:"pointer",minHeight:92,opacity:past?0.4:1,transition:"all 0.15s"}}>
                  <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start",marginBottom:4}}>
                    <span style={{fontFamily:"'Playfair Display',serif",fontSize:14,fontWeight:700,color:isTd?"#3AAA60":isSel?"#90CCA0":"#9AC8A0"}}>{day}</span>
                    {cnt>0&&!full&&<span style={{fontSize:9,color:"#1A6A38",fontWeight:700}}>{free}×</span>}
                  </div>
                  <div style={{background:"#08100A",borderRadius:3,height:3,marginBottom:5,overflow:"hidden"}}>
                    <div style={{width:`${(cnt/HOURS.length)*100}%`,height:"100%",borderRadius:3,transition:"width 0.4s",background:full?"#C46B6B":cnt>0?"linear-gradient(90deg,#2A8A50,#3AAA60)":"transparent"}}/>
                  </div>
                  <div style={{display:"flex",flexWrap:"wrap",gap:2}}>
                    {clients.slice(0,6).map(c=><div key={c} title={c} style={{width:7,height:7,borderRadius:"50%",background:colors[c]||"#888",flexShrink:0}}/>)}
                    {clients.length>6&&<span style={{fontSize:9,color:"#1A6A38"}}>+{clients.length-6}</span>}
                  </div>
                  {cnt===0&&!past&&<div style={{fontSize:10,color:"#12351A",marginTop:3}}>Kosong</div>}
                  {full&&<div style={{fontSize:10,color:"#C46B6B",fontWeight:700,marginTop:3}}>Penuh</div>}
                </div>
              );
            })}
          </div>
        </div>

        {selected&&(()=>{
          const [sy,sm,sd]=selected.split("-").map(Number);
          const label=new Date(sy,sm-1,sd).toLocaleDateString("id-ID",{weekday:"long",day:"numeric",month:"long",year:"numeric"});
          const slots=getSlots(selected);
          const bcnt=Object.values(slots).filter(Boolean).length;
          const groups=groupHours(slots);
          return(
            <div style={{background:"#0E1812",borderRadius:14,border:"1px solid #12251A",overflow:"hidden",animation:"slideIn 0.25s ease",position:"sticky",top:18}}>
              <div style={{background:"#101E16",padding:"16px 20px 12px",borderBottom:"1px solid #12251A"}}>
                <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start"}}>
                  <div>
                    <div style={{fontSize:10,color:"#3AAA60",letterSpacing:"0.14em",textTransform:"uppercase",fontWeight:700,marginBottom:3}}>Detail Hari</div>
                    <div style={{fontFamily:"'Playfair Display',serif",fontSize:15,fontWeight:700,color:"#D8E8DA",lineHeight:1.3}}>{label}</div>
                  </div>
                  <button onClick={()=>setSelected(null)} style={{background:"#12251A",border:"none",color:"#3AAA60",width:27,height:27,borderRadius:7,cursor:"pointer",fontSize:14,display:"flex",alignItems:"center",justifyContent:"center",flexShrink:0}}>×</button>
                </div>
                <div style={{display:"flex",gap:14,marginTop:9}}>
                  <span style={{fontSize:12,color:"#D4845A"}}>● {bcnt} jam terisi</span>
                  <span style={{fontSize:12,color:"#3AAA60"}}>● {HOURS.length-bcnt} jam kosong</span>
                </div>
              </div>
              <div style={{padding:"10px 12px",maxHeight:"calc(100vh - 290px)",overflowY:"auto",display:"flex",flexDirection:"column",gap:4}}>
                {groups.map((g,gi)=>{
                  if(g.type==="booked"){
                    const color=colors[g.client]||"#888";
                    const stype=sessionType(g.client,g.start);
                    return(
                      <div key={gi} style={{background:`${color}14`,border:`1.5px solid ${color}30`,borderLeft:`3px solid ${color}`,borderRadius:9,padding:"10px 11px",display:"flex",alignItems:"center",gap:9}}>
                        <div style={{flex:1}}>
                          <div style={{display:"flex",alignItems:"center",gap:7,marginBottom:3,flexWrap:"wrap"}}>
                            <div style={{width:7,height:7,borderRadius:"50%",background:color,flexShrink:0}}/>
                            <span style={{fontSize:14,fontWeight:700,color:"#D8E8DA"}}>{g.client}</span>
                            {stype&&<span style={{fontSize:10,color:color,background:`${color}1A`,padding:"1px 8px",borderRadius:99,fontWeight:700}}>{stype}</span>}
                          </div>
                          <div style={{fontSize:11,color:"#2A7A48",marginLeft:14}}>{fmtR(g.start,g.end)} · {g.hours.length} jam</div>
                        </div>
                        <button onClick={()=>clearGroup(selected,g.hours)} style={{background:"transparent",border:"none",color:"#C46B6B",cursor:"pointer",fontSize:15,padding:"2px 4px",opacity:0.7,flexShrink:0}}>×</button>
                      </div>
                    );
                  }
                  const h=g.hour;
                  return(
                    <div key={gi} style={{background:"#09100C",border:"1.5px solid #12251A",borderRadius:9,padding:"7px 12px",display:"flex",alignItems:"center",gap:8}}>
                      <span style={{fontSize:11,color:"#1A6A38",fontWeight:700,minWidth:72,flexShrink:0}}>{fmtR(h,h+1)}</span>
                      <input value={inputs[h]||""} onChange={e=>setInputs(p=>({...p,[h]:e.target.value}))}
                        onKeyDown={e=>{if(e.key==="Enter")bookSlot(selected,h);}}
                        placeholder="+ nama klien"
                        style={{flex:1,background:"transparent",border:"none",color:"#60A870",fontSize:13,fontFamily:"'Outfit',sans-serif"}}/>
                      {(inputs[h]||"").trim()&&(
                        <button onClick={()=>bookSlot(selected,h)} style={{background:"#163828",border:"none",color:"#80CC90",padding:"4px 10px",borderRadius:7,cursor:"pointer",fontSize:11,fontWeight:700,fontFamily:"'Outfit',sans-serif",flexShrink:0}}>Book</button>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })()}
      </div>

      <div style={{textAlign:"center",padding:"12px",fontSize:11,color:"#102018",borderTop:"1px solid #0E1812",background:"#0C1510"}}>
        Rifda Training Schedule · Diperbarui {now.toLocaleDateString("id-ID",{day:"numeric",month:"long",year:"numeric"})}
      </div>
    </div>
  );
}
