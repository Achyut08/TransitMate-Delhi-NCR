import express from "express";
import cors from "cors";
import { places } from "./data.js";
import { planRoutes } from "./planner.js";

const app = express();
app.use(cors());
app.use(express.json());
app.get("/api/health", (_req,res)=>res.json({status:"ok", service:"TransitMate API"}));
app.get("/api/places", (_req,res)=>res.json({places, dataType:"illustrative location directory"}));
app.post("/api/plan", (req,res)=>{
  try {
    const { from, to } = req.body || {};
    res.json({ routes:planRoutes(from,to), generatedAt:new Date().toISOString(), dataStatus:"estimated_sample_data" });
  } catch (error) {
    res.status(400).json({ error:error.message });
  }
});
const PORT = process.env.PORT || 5000;
app.listen(PORT, ()=>console.log(`TransitMate API running on http://localhost:${PORT}`));
