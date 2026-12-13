import express from "express";
import { places } from "../server/data.js";
import { planRoutes } from "../server/planner.js";

const app = express();
app.use(express.json());
app.get("/api/health", (_req,res)=>res.json({status:"ok",service:"TransitMate API"}));
app.get("/api/places", (_req,res)=>res.json({places,dataType:"illustrative location directory"}));
app.post("/api/plan", (req,res)=>{
  try { res.json({routes:planRoutes(req.body?.from,req.body?.to),generatedAt:new Date().toISOString(),dataStatus:"estimated_sample_data"}); }
  catch(e){res.status(400).json({error:e.message});}
});
export default app;
