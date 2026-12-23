const {load}=require("cheerio");
const H={"User-Agent":"Mozilla/5.0 (Linux; Android 13; Mobile) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0 Mobile Safari/537.36","Referer":"https://komiku.org/","Accept":"text/html,application/xhtml+xml,*/*;q=0.8","Accept-Language":"id-ID,id;q=0.9,en;q=0.5"};
async function get(sub,path){const log=[];for(const d of ["komiku.org","komiku.id"]){const host=sub+d;try{const r=await fetch(`https://${host}${path}`,{headers:H,signal:AbortSignal.timeout(8000)});if(r.ok)return load(await r.text());log.push(`${host}: HTTP ${r.status} (${r.headers.get("server")||"?"})`)}catch(e){log.push(`${host}: ${e.cause?.code||e.message}`)}}throw Error("Komiku tidak bisa dihubungi | "+log.join(" | "))}
const slug=h=>(h||"").split("/manga/")[1]?.split(/[?#]/)[0].replace(/\/$/,"");
const src=i=>["data-src","data-lazy-src","src"].map(a=>i.attr(a)).find(u=>u&&!u.includes("lazy.jpg")&&!u.startsWith("data:"))||"";
const abs=u=>u.startsWith("//")?"https:"+u:u;
const num=s=>(String(s).match(/\d+([.,]\d+)?/)||[""])[0].replace(",",".");
function list($){return $("div.bge").map((_,e)=>{const b=$(e),id=slug(b.find('a[href*="/manga/"]').attr("href"));if(!id)return;
 return{id,title:b.find("div.kan h3").text().trim(),cover:abs(src(b.find("img").first())).split("?")[0],type:b.find("div.tpe1_inf b").text().trim().toLowerCase(),info:b.find("span.judul2").text().trim(),synopsis:b.find("div.kan p").text().trim(),latest:num(b.find("div.new1 a").last().text())}}).get()}
module.exports=async(req,res)=>{try{const q=req.query,e=encodeURIComponent;let out;
 if(q.do==="list")out=list(await get("api.",`/manga/page/${+q.page||1}/?orderby=${["meta_value_num","modified","date","rand"].includes(q.order)?q.order:"meta_value_num"}&genre=${e(q.genre||"")}&tipe=${e(q.tipe||"")}&status=${e(q.status||"")}`));
 else if(q.do==="search")out=list(await get("api.",`/?post_type=manga&s=${e(q.q||"")}`));
 else if(!/^[a-z0-9-]+$/i.test(q.id||""))return res.status(400).json({error:"id salah"});
 else if(q.do==="detail"){const $=await get("",`/manga/${q.id}/`),t={};
  $("table.inftable tr").each((_,r)=>{const d=$(r).find("td");t[d.eq(0).text().trim().toLowerCase()]=d.eq(1).text().trim()});
  const f=k=>Object.entries(t).find(([x])=>x.includes(k))?.[1]||"";
  out={id:q.id,title:f("judul komik")||$("#Judul h1").text().replace(/^Komik /,"").trim(),cover:abs(src($("div.ims img").first())).split("?")[0],type:f("jenis").toLowerCase(),author:f("pengarang"),status:/tamat|end|complete/i.test(f("status"))?"Tamat":"Berjalan",synopsis:$("p.desc").text().trim(),genres:$("ul.genre li a").map((_,a)=>$(a).text().trim()).get(),
   list:$("table#Daftar_Chapter tr").map((_,r)=>{const a=$(r).find("td.judulseries a");const s=(a.attr("href")||"").replace(/^https?:\/\/[^/]+/,"").replace(/^\/|\/$/g,"");if(!s)return;return{n:num(a.text()),s,date:$(r).find("td.tanggalseries").text().trim()}}).get()}}
 else{const $=await get("",`/${q.id}/`);out=$("#Baca_Komik img").map((_,i)=>abs(src($(i)))).get().filter(u=>u.startsWith("http"))}
 res.setHeader("Cache-Control","s-maxage=300, stale-while-revalidate=600");res.json(out);
}catch(e){res.status(502).json({error:e.message})}};
