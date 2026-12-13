import React, { useEffect, useMemo, useState } from "react";
import { MapContainer, TileLayer, Polyline, CircleMarker, Popup, useMap } from "react-leaflet";
import { ArrowLeftRight, ArrowUpRight, BusFront, CarFront, Clock3, MapPin, Navigation, Search, TrainFront, Wallet, History, Route, ShieldCheck, Info, ChevronDown, X, Footprints, Zap,
  Smartphone, QrCode, CheckCircle2, XCircle, CreditCard, ReceiptText } from "lucide-react";

const fallbackPlaces = [
  ["connaught","Connaught Place","Central Delhi",28.6315,77.2167],["rajiv","Rajiv Chowk","Central Delhi",28.6328,77.2197],
  ["newdelhi","New Delhi Railway Station","Central Delhi",28.6431,77.2197],["kashmere","Kashmere Gate","North Delhi",28.6675,77.2282],
  ["redfort","Red Fort","Old Delhi",28.6562,77.2410],["karol","Karol Bagh","Central Delhi",28.6514,77.1907],
  ["cp","India Gate","Central Delhi",28.6129,77.2295],["airport","IGI Airport Terminal 3","South West Delhi",28.5562,77.1000],
  ["aerocity","Aerocity","South West Delhi",28.5484,77.1207],["hauz","Hauz Khas","South Delhi",28.5494,77.2001],
  ["saket","Saket","South Delhi",28.5245,77.2066],["gurgaon","Gurugram Cyber City","Gurugram",28.4950,77.0890],
  ["iffco","IFFCO Chowk","Gurugram",28.4722,77.0720],["millennium","Millennium City Centre","Gurugram",28.4595,77.0726],
  ["noida","Noida Sector 18","Noida",28.5708,77.3261],["botanical","Botanical Garden","Noida",28.5647,77.3340],
  ["noida62","Noida Sector 62","Noida",28.6270,77.3720],["vaishali","Vaishali","Ghaziabad",28.6492,77.3390],
  ["anand","Anand Vihar ISBT","East Delhi",28.6469,77.3160],["ghaziabad","Ghaziabad Railway Station","Ghaziabad",28.6692,77.4340],
  ["faridabad","Badarpur Border","Faridabad corridor",28.4939,77.3030],["ballabhgarh","Ballabhgarh","Faridabad",28.3400,77.3250],
  ["bahadurgarh","Brigadier Hoshiar Singh","Bahadurgarh",28.6810,76.9200],["modinagar","Modinagar North","Ghaziabad",28.8320,77.5750]
].map(([id,name,area,lat,lng])=>({id,name,area,lat,lng}));

const iconFor = id => ({metro:<TrainFront size={18}/>,bus:<BusFront size={18}/>,rail:<TrainFront size={18}/>,cab:<CarFront size={18}/>,auto:<Zap size={18}/>}[id]);
const money = n => `₹${Number(n).toLocaleString("en-IN")}`;
const estimate = (from,to) => {
  const rad=n=>n*Math.PI/180, dLat=rad(to.lat-from.lat), dLng=rad(to.lng-from.lng);
  const a=Math.sin(dLat/2)**2+Math.cos(rad(from.lat))*Math.cos(rad(to.lat))*Math.sin(dLng/2)**2;
  const km=6371*2*Math.atan2(Math.sqrt(a),Math.sqrt(1-a));
  const cross=from.area!==to.area;
  const base=[
    {id:"metro",title:"Metro + interchange",mode:"Delhi Metro",minutes:Math.max(12,Math.round(km/.43+(cross?12:5))),fare:Math.max(10,Math.min(64,Math.ceil(km*2.1/10)*10)),changes:cross?1:0,note:"Best for predictable city travel",color:"#4f8cff"},
    {id:"bus",title:"City / intercity bus",mode:"DTC / Cluster / feeder bus",minutes:Math.max(15,Math.round(km/.29+8)),fare:Math.max(10,Math.round(km*1.15/5)*5),changes:cross?1:0,note:"Budget-friendly; traffic can affect timing",color:"#16a085"},
    {id:"rail",title:"Regional rail connection",mode:"Indian Railways / RRTS where connected",minutes:Math.max(18,Math.round(km/.52+15)),fare:Math.max(10,Math.round(km*1.45/5)*5),changes:1,note:"Longer NCR corridors; service availability varies",color:"#a78bfa"},
    {id:"cab",title:"Taxi / app cab",mode:"Road",minutes:Math.max(10,Math.round(km/.48+7)),fare:Math.round((45+km*18)/5)*5,changes:0,note:"Direct journey; surge and live traffic excluded",color:"#f59e0b"},
    {id:"auto",title:"Auto / e-rickshaw mix",mode:"Auto / e-rickshaw",minutes:Math.max(15,Math.round(km/.32+10)),fare:Math.round((30+km*13)/5)*5,changes:0,note:"Useful for short / feeder journeys",color:"#e879a8"}
  ];
  return base.map(r=>({...r,distanceKm:Math.round(km*10)/10,from,to,estimateLabel:"ESTIMATE · NOT LIVE",geometry:[[from.lat,from.lng],[from.lat+(to.lat-from.lat)*.32,from.lng+(to.lng-from.lng)*.32],[from.lat+(to.lat-from.lat)*.68,from.lng+(to.lng-from.lng)*.68],[to.lat,to.lng]],steps:[`Start at ${from.name}`,r.id==="metro"?"Use the nearest connected Metro corridor":r.id==="bus"?"Use a suitable bus corridor":r.id==="rail"?"Connect to a regional rail / RRTS service where available":r.id==="cab"?"Continue by road":"Continue by auto / e-rickshaw",`Reach ${to.name}`]})).sort((a,b)=>a.minutes-b.minutes);
};

function FitBounds({route}) {
  const map=useMap();
  useEffect(()=>{if(route?.geometry) map.fitBounds(route.geometry,{padding:[42,42]});},[route,map]);
  return null;
}

function RouteMap({route}) {
  const points=route?.geometry || [[28.6139,77.2090],[28.633,77.219]];
  return <MapContainer center={points[0]} zoom={12} scrollWheelZoom={true} className="map">
    <TileLayer attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors' url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"/>
    <Polyline positions={points} pathOptions={{color:route?.color || "#4f8cff",weight:5,opacity:.9,dashArray:"10 8"}}/>
    <CircleMarker center={points[0]} radius={8} pathOptions={{color:"#fff",weight:3,fillColor:"#16a085",fillOpacity:1}}><Popup>Origin: {route?.from?.name}</Popup></CircleMarker>
    <CircleMarker center={points[points.length-1]} radius={8} pathOptions={{color:"#fff",weight:3,fillColor:"#ef6b5b",fillOpacity:1}}><Popup>Destination: {route?.to?.name}</Popup></CircleMarker>
    <FitBounds route={route}/>
  </MapContainer>;
}

export default function App() {
  const [places,setPlaces]=useState(fallbackPlaces);
  const [from,setFrom]=useState("connaught");
  const [to,setTo]=useState("airport");
  const [routes,setRoutes]=useState([]);
  const [selected,setSelected]=useState("metro");
  const [busy,setBusy]=useState(false);
  const [error,setError]=useState("");
  const [tab,setTab]=useState("planner");
  const [history,setHistory]=useState(()=>JSON.parse(localStorage.getItem("tm-history")||"[]"));
  const [filter,setFilter]=useState("all");
  const [sort,setSort]=useState("fastest");
  const [paymentOpen,setPaymentOpen]=useState(false);
  const [paymentMethod,setPaymentMethod]=useState("upi");
  const [upiId,setUpiId]=useState("");
  const [paymentState,setPaymentState]=useState("idle");
  const [paymentRecord,setPaymentRecord]=useState(null);
  const [paymentHistory,setPaymentHistory]=useState(()=>JSON.parse(localStorage.getItem("tm-payments")||"[]"));

  useEffect(()=>{fetch("/api/places").then(r=>r.ok?r.json():null).then(d=>{if(d?.places?.length)setPlaces(d.places)}).catch(()=>{});},[]);
  const origin=places.find(p=>p.id===from), destination=places.find(p=>p.id===to);
  const current=routes.find(r=>r.id===selected)||routes[0];
  const shown=useMemo(()=>routes.filter(r=>filter==="all"||r.id===filter).sort((a,b)=>sort==="cheapest"?a.fare-b.fare:a.minutes-b.minutes),[routes,filter,sort]);

  async function search(e) {
    e?.preventDefault(); setError("");
    if(from===to){setError("Please choose two different locations.");return;}
    setBusy(true);
    try {
      let data;
      try {
        const res=await fetch("/api/plan",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({from,to})});
        if(!res.ok) throw new Error("API unavailable");
        data=await res.json();
      } catch { data={routes:estimate(origin,destination)}; }
      setRoutes(data.routes||[]);
      setSelected("metro");
      const item={from:origin.name,to:destination.name,fromId:from,toId:to,at:new Date().toISOString()};
      const next=[item,...history.filter(h=>h.fromId!==from||h.toId!==to)].slice(0,8);
      setHistory(next); localStorage.setItem("tm-history",JSON.stringify(next));
      setTab("planner");
    } catch(err){setError(err.message||"Could not plan this journey.");}
    finally{setBusy(false);}
  }
  function swap(){setFrom(to);setTo(from);}
  function openPayment(){
    if(!current) return;
    setPaymentState("idle"); setPaymentRecord(null); setPaymentOpen(true);
  }
  function closePayment(){setPaymentOpen(false);setPaymentState("idle");}
  function confirmDemoPayment(){
    if(paymentMethod==="upi" && !/^[\w.\-]{2,}@[\w]{2,}$/.test(upiId.trim())){setPaymentState("invalid");return;}
    setPaymentState("processing");
    window.setTimeout(()=>{
      const record={id:"TM"+Date.now().toString().slice(-8),from:origin?.name||"Selected origin",to:destination?.name||"Selected destination",mode:current?.title||"Transit",fare:current?.fare||0,method:paymentMethod==="upi"?"UPI ID":paymentMethod==="qr"?"Demo QR":"UPI app (demo)",status:"Successful (Demo)",at:new Date().toISOString()};
      setPaymentRecord(record); setPaymentState("success");
      const next=[record,...JSON.parse(localStorage.getItem("tm-payments")||"[]")].slice(0,20);
      setPaymentHistory(next); localStorage.setItem("tm-payments",JSON.stringify(next));
    },900);
  }
  function simulateFailure(){setPaymentState("failure");}
  function repeat(item){setFrom(item.fromId);setTo(item.toId);setTab("planner");}
  const locationsByArea=places.reduce((acc,p)=>{(acc[p.area]??=[]).push(p);return acc;},{});

  return <div className="app-shell">
    <header className="topbar">
      <a className="brand" href="#"><span className="brand-mark"><Route size={22}/></span><span>Transit<span className="brand-accent">Mate</span><small>DELHI NCR</small></span></a>
      <nav><button className={tab==="planner"?"nav-active":""} onClick={()=>setTab("planner")}>Plan a trip</button><button className={tab==="history"?"nav-active":""} onClick={()=>setTab("history")}><History size={16}/> Recent searches</button><button className={tab==="payments"?"nav-active":""} onClick={()=>setTab("payments")}><Wallet size={16}/> Payments</button></nav>
      <div className="top-status"><span className="status-dot"/> Sample-data mode</div>
    </header>

    <main>
      <section className="hero">
        <div className="hero-copy"><div className="eyebrow"><span/> SMARTER MOVEMENT ACROSS NCR</div><h1>Your city.<br/><em>Your route.</em> Your choice.</h1><p>Compare public transport options, journey times and indicative fares across Delhi NCR — all in one place.</p>
          <div className="hero-points"><span><ShieldCheck size={16}/> Transparent estimates</span><span><MapPin size={16}/> Map-based planning</span></div>
        </div>
        <div className="hero-art"><div className="orbit orbit-one"/><div className="orbit orbit-two"/><div className="hero-pin pin-a"><TrainFront/></div><div className="hero-pin pin-b"><BusFront/></div><div className="hero-pin pin-c"><MapPin/></div><div className="route-dash"/></div>
      </section>

      <section className="planner-card">
        <div className="section-head"><div><div className="eyebrow dark">PLAN YOUR JOURNEY</div><h2>Where do you want to go?</h2></div><span className="small-chip"><span className="pulse"/> Delhi NCR network</span></div>
        <form className="search-grid" onSubmit={search}>
          <label className="location-field"><span className="field-label">FROM</span><span className="field-icon green"><MapPin size={18}/></span><select value={from} onChange={e=>setFrom(e.target.value)}>{Object.entries(locationsByArea).map(([area,items])=><optgroup key={area} label={area}>{items.map(p=><option key={p.id} value={p.id}>{p.name}</option>)}</optgroup>)}</select></label>
          <button type="button" className="swap-btn" onClick={swap} aria-label="Swap origin and destination"><ArrowLeftRight size={19}/></button>
          <label className="location-field"><span className="field-label">TO</span><span className="field-icon red"><Navigation size={18}/></span><select value={to} onChange={e=>setTo(e.target.value)}>{Object.entries(locationsByArea).map(([area,items])=><optgroup key={area} label={area}>{items.map(p=><option key={p.id} value={p.id}>{p.name}</option>)}</optgroup>)}</select></label>
          <button className="search-btn" type="submit" disabled={busy}><Search size={18}/>{busy?"Finding routes…":"Find routes"}</button>
        </form>
        {error&&<div className="error">{error}</div>}
        <div className="quick-picks"><span>POPULAR:</span><button onClick={()=>{setFrom("connaught");setTo("airport")}}>CP → Airport</button><button onClick={()=>{setFrom("noida");setTo("gurgaon")}}>Noida → Gurugram</button><button onClick={()=>{setFrom("anand");setTo("ghaziabad")}}>Anand Vihar → Ghaziabad</button></div>
      </section>

      {tab==="payments" ? <section className="results-section"><div className="results-title"><div><div className="eyebrow dark">DEMO TRANSACTIONS</div><h2>Payment history</h2><p className="result-sub">Saved in this browser only. No real payments were made.</p></div><span className="estimate-pill">PROTOTYPE ONLY</span></div>{paymentHistory.length?<div className="payment-history-list">{paymentHistory.map(item=><div className="payment-history-item" key={item.id}><span className="payment-history-icon"><ReceiptText size={19}/></span><span className="payment-history-main"><b>{item.from} → {item.to}</b><small>{item.mode} · {item.method} · {new Date(item.at).toLocaleString()}</small><small className="demo-success-text">{item.status} · Ref: {item.id}</small></span><b>{money(item.fare)}</b></div>)}</div>:<div className="empty-state">No demo payments yet. Plan a trip and try the Pay Now button.</div>}</section> : tab==="history" ? <section className="results-section"><div className="results-title"><div><div className="eyebrow dark">YOUR ACTIVITY</div><h2>Recent searches</h2></div><button className="text-button" onClick={()=>{setHistory([]);localStorage.removeItem("tm-history")}}>Clear history</button></div>{history.length?<div className="history-list">{history.map((h,i)=><button className="history-item" key={h.at+i} onClick={()=>repeat(h)}><span className="history-icon"><History size={18}/></span><span><b>{h.from}</b><small>to {h.to}</small></span><ArrowUpRight size={18}/></button>)}</div>:<div className="empty-state">No searches yet. Plan a journey to see it here.</div>}</section> :
      routes.length>0 ? <section className="results-section">
        <div className="results-title"><div><div className="eyebrow dark">YOUR ROUTE OPTIONS</div><h2>{origin?.name} <span className="muted-arrow">→</span> {destination?.name}</h2><p className="result-sub">Compare options for this journey. All values below are indicative estimates.</p></div><div className="results-meta"><span><Clock3 size={15}/> Generated just now</span><span className="estimate-pill">ESTIMATED DATA</span></div></div>
        <div className="results-layout">
          <div className="route-column">
            <div className="filter-row"><div className="filter-tabs"><button className={filter==="all"?"active":""} onClick={()=>setFilter("all")}>All modes</button><button className={filter==="metro"?"active":""} onClick={()=>setFilter("metro")}>Metro</button><button className={filter==="bus"?"active":""} onClick={()=>setFilter("bus")}>Bus</button><button className={filter==="rail"?"active":""} onClick={()=>setFilter("rail")}>Rail</button><button className={filter==="cab"?"active":""} onClick={()=>setFilter("cab")}>Road</button></div><select className="sort-select" value={sort} onChange={e=>setSort(e.target.value)}><option value="fastest">Fastest first</option><option value="cheapest">Cheapest first</option></select></div>
            <div className="route-cards">{shown.map((r,i)=><button key={r.id} className={`route-card ${selected===r.id?"route-selected":""}`} onClick={()=>setSelected(r.id)}>
              <div className="route-card-top"><span className="mode-icon" style={{color:r.color,background:`${r.color}16`}}>{iconFor(r.id)}</span><span className="mode-name">{r.title}</span>{i===0&&sort==="fastest"&&<span className="best-tag">FASTEST</span>}{i===0&&sort==="cheapest"&&<span className="best-tag cheap">LOWEST FARE</span>}<span className="radio-dot"/></div>
              <div className="route-stats"><div><b>{r.minutes} <small>min</small></b><span>Journey time</span></div><div><b>{money(r.fare)}</b><span>Est. fare</span></div><div><b>{r.distanceKm} <small>km</small></b><span>Distance</span></div></div>
              <div className="route-card-bottom"><span>{r.mode}</span><span>{r.changes} interchange{r.changes===1?"":"s"}</span></div>
            </button>)}</div>
            <div className="estimate-note"><Info size={16}/><span>Fare and duration are modelled estimates, not official quotes or live arrival data. Confirm service, fare and timings with the operator before travelling.</span></div>
          </div>
          <div className="map-panel"><div className="map-heading"><div><b>Route overview</b><small>Illustrative corridor between selected locations</small></div><span className="map-live-tag">MAP VIEW</span></div><RouteMap route={current}/><div className="map-legend"><span><i className="origin-dot"/> Origin</span><span><i className="dest-dot"/> Destination</span><span><i className="line-dot"/> Indicative path</span></div></div>
        </div>
        {current&&<div className="detail-panel"><div className="detail-head"><div><div className="eyebrow dark">SELECTED OPTION</div><h3>{current.title}</h3></div><span className="estimate-pill">ESTIMATE · NOT LIVE</span></div><div className="journey-steps">{current.steps.map((s,i)=><div className="journey-step" key={i}><span className={`step-number ${i===0?"start":i===current.steps.length-1?"end":""}`}>{i+1}</span><span>{s}</span></div>)}</div><div className="detail-foot"><span>{current.note}</span><b>{money(current.fare)} estimated total</b></div><div className="detail-payment-row"><span><ShieldCheck size={15}/> Prototype checkout · No real money</span><button className="pay-now-btn" onClick={openPayment}><Wallet size={17}/> Pay {money(current.fare)} <span>→</span></button></div></div>}
      </section> : <section className="empty-prompt"><div className="empty-illustration"><Route size={32}/></div><h2>Ready when you are.</h2><p>Choose your starting point and destination above to compare available travel modes.</p></section>}

      {paymentOpen&&<div className="payment-overlay" role="dialog" aria-modal="true" aria-label="Demo payment checkout">
        <div className="payment-modal"><button className="payment-close" onClick={closePayment} aria-label="Close payment"><X size={20}/></button>
          {paymentState==="success"&&paymentRecord ? <div className="payment-result"><div className="payment-result-icon success"><CheckCircle2 size={38}/></div><div className="eyebrow dark">DEMO TRANSACTION COMPLETE</div><h2>Payment Successful!</h2><p>This is a simulated payment. No money was transferred.</p><div className="receipt-card"><div className="receipt-top"><b><ReceiptText size={17}/> TransitMate receipt</b><span className="demo-stamp">DEMO</span></div><div className="receipt-line"><span>Journey</span><b>{paymentRecord.from} → {paymentRecord.to}</b></div><div className="receipt-line"><span>Travel option</span><b>{paymentRecord.mode}</b></div><div className="receipt-line"><span>Payment method</span><b>{paymentRecord.method}</b></div><div className="receipt-line"><span>Reference ID</span><b>{paymentRecord.id}</b></div><div className="receipt-total"><span>Demo fare</span><b>{money(paymentRecord.fare)}</b></div></div><button className="pay-now-btn full" onClick={closePayment}>Done</button></div>
          : paymentState==="failure" ? <div className="payment-result"><div className="payment-result-icon failed"><XCircle size={38}/></div><h2>Payment not completed</h2><p>This is a simulated failure for demonstration. No money was transferred.</p><button className="pay-now-btn full" onClick={()=>setPaymentState("idle")}>Try again</button></div>
          : <><div className="payment-modal-heading"><div className="eyebrow dark">SECURE CHECKOUT · DEMO</div><h2>Complete your journey payment</h2><p>Choose a sample payment method below.</p></div><div className="payment-amount"><span>Estimated journey fare</span><b>{money(current?.fare||0)}</b><small>{origin?.name} → {destination?.name}</small></div><div className="payment-method-label">SELECT PAYMENT METHOD</div>
            <div className="payment-methods"><button className={`payment-method ${paymentMethod==="upi"?"chosen":""}`} onClick={()=>{setPaymentMethod("upi");setPaymentState("idle");}}><Smartphone size={20}/><span><b>UPI ID</b><small>Enter a sample UPI ID</small></span><i/></button><button className={`payment-method ${paymentMethod==="qr"?"chosen":""}`} onClick={()=>{setPaymentMethod("qr");setPaymentState("idle");}}><QrCode size={20}/><span><b>QR Code</b><small>Illustrative demo QR screen</small></span><i/></button><button className={`payment-method ${paymentMethod==="app"?"chosen":""}`} onClick={()=>{setPaymentMethod("app");setPaymentState("idle");}}><Wallet size={20}/><span><b>UPI App</b><small>Google Pay / PhonePe / Paytm (demo)</small></span><i/></button></div>
            {paymentMethod==="upi"&&<label className="upi-input-label">Sample UPI ID<input value={upiId} onChange={e=>{setUpiId(e.target.value);setPaymentState("idle");}} placeholder="example@upi"/><small>Use any demo ID such as achyut@upi</small></label>}
            {paymentMethod==="qr"&&<div className="demo-qr-panel"><div className="demo-qr-art"><QrCode size={88}/></div><b>DEMO QR · NOT SCANNABLE</b><small>This illustration does not initiate a UPI transaction.</small></div>}
            {paymentState==="invalid"&&<div className="payment-error">Enter a sample UPI ID in the format name@bank.</div>}
            {paymentState==="processing"?<div className="payment-processing"><span className="spinner"/> Simulating payment…</div>:<button className="pay-now-btn full" onClick={confirmDemoPayment}><CreditCard size={17}/> Confirm Demo Payment · {money(current?.fare||0)}</button>}
            <button className="simulate-failure" onClick={simulateFailure}>Simulate payment failure</button><div className="demo-disclaimer"><ShieldCheck size={15}/> DEMO ONLY — No bank, UPI network or payment gateway is connected. No money will be charged.</div></>}
        </div></div>}
      <section className="trust-strip"><div><ShieldCheck size={20}/><span><b>Honest by design</b><small>Estimated values are clearly labelled</small></span></div><div><MapPin size={20}/><span><b>OpenStreetMap</b><small>Community-powered map tiles</small></span></div><div><History size={20}/><span><b>Private history</b><small>Recent searches stay in your browser</small></span></div></section>
    </main>
    <footer><a className="brand footer-brand" href="#"><span className="brand-mark"><Route size={19}/></span><span>Transit<span className="brand-accent">Mate</span></span></a><span>Built for easier journeys across Delhi NCR.</span><span className="footer-note">Prototype · Sample estimates · Not an official transit service</span></footer>
  </div>;
}
