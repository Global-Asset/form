const express = require('express');
const cors = require('cors');
const fs = require('fs');
const path = require('path');
const app = express();
const PORT = process.env.PORT || 10000;
app.use(cors());
app.use(express.json({limit:'10mb'}));
app.use(express.urlencoded({extended:true}));
app.use(express.static(path.join(__dirname)));
function loadPages(){ try{ return JSON.parse(fs.readFileSync(path.join(__dirname,'pages.json'),'utf8')); }catch(e){ return {error:'pages.json not found'}; } }
app.get('/api/health',(req,res)=>res.json({ok:true,service:'marcelo-lois-form',time:new Date().toISOString()}));
app.get('/api/pages',(req,res)=>res.json(loadPages()));
app.post('/api/submit',(req,res)=>{
  const data=req.body||{};
  const missing=['fullName','email','phone','plan','amount'].filter(k=>!data[k]);
  if(missing.length) return res.status(400).json({ok:false,missing});
  const ref='ML-'+Math.random().toString(36).slice(2,8).toUpperCase();
  const record={ref,...data,createdAt:new Date().toISOString()};
  try{ const f=path.join(__dirname,'submissions.json'); const a=fs.existsSync(f)?JSON.parse(fs.readFileSync(f,'utf8')):[]; a.push(record); fs.writeFileSync(f,JSON.stringify(a,null,2)); }catch(e){ console.log(e.message); }
  return res.json({ok:true,ref,message:'Application received'});
});
app.get('*',(req,res)=>res.sendFile(path.join(__dirname,'index.html')));
app.listen(PORT,()=>console.log('Running on '+PORT));
