module.exports=async(req,res)=>{try{const u=new URL(req.query.u);
 if(u.protocol!=="https:"||!/(^|\.)komiku\.(org|id)$/.test(u.hostname))return res.status(403).end();
 const r=await fetch(u,{headers:{Referer:"https://komiku.org/","User-Agent":"Mozilla/5.0"}});
 const t=r.headers.get("content-type")||"";if(!r.ok||!t.startsWith("image/"))return res.status(502).end();
 res.setHeader("Content-Type",t);res.setHeader("Cache-Control","public, max-age=86400, s-maxage=604800");
 res.send(Buffer.from(await r.arrayBuffer()));}catch(e){res.status(400).end()}};
