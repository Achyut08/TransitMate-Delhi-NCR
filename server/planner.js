import { places } from "./data.js";

const km = (a,b) => {
  const rad = n => n * Math.PI / 180;
  const dLat = rad(b.lat-a.lat), dLng = rad(b.lng-a.lng);
  const x = Math.sin(dLat/2)**2 + Math.cos(rad(a.lat))*Math.cos(rad(b.lat))*Math.sin(dLng/2)**2;
  return 6371 * 2 * Math.atan2(Math.sqrt(x), Math.sqrt(1-x));
};
const round = n => Math.round(n * 10) / 10;

export function planRoutes(fromId, toId) {
  const from = places.find(p => p.id === fromId);
  const to = places.find(p => p.id === toId);
  if (!from || !to || from.id === to.id) throw new Error("Choose two different valid locations.");
  const distance = km(from,to);
  const crossRegion = from.area !== to.area;
  const metroTime = Math.max(12, Math.round(distance / 0.43 + (crossRegion ? 12 : 5)));
  const busTime = Math.max(15, Math.round(distance / 0.29 + 8));
  const cabTime = Math.max(10, Math.round(distance / 0.48 + 7));
  const railTime = Math.max(18, Math.round(distance / 0.52 + 15));
  const walkTime = Math.round(distance / 0.075);
  const routes = [
    {
      id:"metro", title:"Metro + interchange", mode:"Delhi Metro", icon:"train",
      minutes:metroTime, fare:Math.max(10, Math.min(64, Math.ceil(distance*2.1/10)*10)),
      changes:crossRegion ? 1 : 0, note:"Best for predictable city travel",
      steps:[`Start at ${from.name}`, "Use the nearest connected Metro corridor", `Alight near ${to.name}`],
      color:"#4f8cff"
    },
    {
      id:"bus", title:"City / intercity bus", mode:"DTC / Cluster / feeder bus", icon:"bus",
      minutes:busTime, fare:Math.max(10, Math.round(distance*1.15/5)*5),
      changes:crossRegion ? 1 : 0, note:"Budget-friendly; traffic can affect timing",
      steps:[`Board near ${from.name}`, "Follow the relevant bus corridor", `Get down near ${to.name}`],
      color:"#16a085"
    },
    {
      id:"rail", title:"Regional rail connection", mode:"Indian Railways / RRTS where connected", icon:"train-front",
      minutes:railTime, fare:Math.max(10, Math.round(distance*1.45/5)*5),
      changes:1, note:"Useful for longer NCR corridors; availability varies",
      steps:[`Reach a suitable rail / RRTS interchange near ${from.name}`, "Take a regional service where available", `Last-mile connection to ${to.name}`],
      color:"#a78bfa"
    },
    {
      id:"cab", title:"Taxi / app cab", mode:"Road", icon:"car",
      minutes:cabTime, fare:Math.round((45 + distance*18)/5)*5,
      changes:0, note:"Direct journey; road traffic and surge not included",
      steps:[`Pickup at ${from.name}`, "Road journey", `Drop at ${to.name}`],
      color:"#f59e0b"
    },
    {
      id:"auto", title:"Auto / e-rickshaw mix", mode:"Auto / e-rickshaw", icon:"rickshaw",
      minutes:Math.max(15, Math.round(distance/0.32+10)),
      fare:Math.round((30 + distance*13)/5)*5, changes:0,
      note:"Short and feeder journeys; fare is indicative",
      steps:[`Pickup near ${from.name}`, "Road / feeder ride", `Drop near ${to.name}`],
      color:"#e879a8"
    }
  ];
  return routes.map(r => ({
    ...r, distanceKm:round(distance), from, to,
    estimateLabel:"ESTIMATE · NOT LIVE",
    geometry:[[from.lat,from.lng], [from.lat+(to.lat-from.lat)*0.32, from.lng+(to.lng-from.lng)*0.32], [from.lat+(to.lat-from.lat)*0.68, from.lng+(to.lng-from.lng)*0.68], [to.lat,to.lng]]
  })).sort((a,b)=>a.minutes-b.minutes);
}

export { places };
