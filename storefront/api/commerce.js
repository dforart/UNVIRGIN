'use strict';
// Intentionally sandbox-only. Never accept credentials, prices, or locations from clients.
const BASE='https://connect.squareupsandbox.com/v2';
const VERSION='2026-11-18';
const token=()=>process.env.SQUARE_SANDBOX_ACCESS_TOKEN;
const location=()=>process.env.SQUARE_SANDBOX_LOCATION_ID;
const ids=()=>[...new Set((process.env.SQUARE_SANDBOX_ITEM_IDS||'').split(',').map(s=>s.trim()).filter(s=>/^[A-Za-z0-9_-]{1,192}$/.test(s)))].slice(0,100);
const configured=()=>Boolean(token()&&location()&&ids().length);
const enabled=()=>configured()&&process.env.SQUARE_SANDBOX_CHECKOUT_ENABLED==='true'&&process.env.VERCEL_ENV==='preview';
const err=(status,message)=>Object.assign(new Error(message),{status});
async function square(path,body){
 const response=await fetch(BASE+path,{method:body?'POST':'GET',headers:{Authorization:'Bearer '+token(),'Square-Version':VERSION,'Content-Type':'application/json'},body:body?JSON.stringify(body):undefined,signal:AbortSignal.timeout(12000)});
 const result=await response.json();
 if(!response.ok||result.errors?.length)throw err(502,'Square Sandbox is unavailable. Try again later.');
 return result;
}
const present=o=>!o.is_deleted&&(o.present_at_all_locations===true?!o.absent_at_location_ids?.includes(location()):o.present_at_location_ids?.includes(location()));
const safeImage=url=>{try{let u=new URL(url);return u.protocol==='https:'?u.href:null}catch{return null}};
async function getCatalog(){
 const data=await square('/catalog/batch-retrieve',{object_ids:ids(),include_related_objects:true});
 const images=new Map((data.related_objects||[]).filter(o=>o.type==='IMAGE').map(o=>[o.id,safeImage(o.image_data?.url)]));
 const products=[];
 for(const obj of data.objects||[]){
  if(obj.type!=='ITEM'||!ids().includes(obj.id)||!present(obj)||obj.item_data?.is_archived)continue;
  const item=obj.item_data||{};
  const variants=(item.variations||[]).filter(v=>present(v)&&v.item_variation_data?.sellable!==false).map(v=>{
   const d=v.item_variation_data||{},override=(d.location_overrides||[]).find(o=>o.location_id===location());
   const m=override?.price_money||d.price_money;
   return {id:v.id,label:String(d.name||'Standard').slice(0,100),price:m?.amount,currency:m?.currency};
  }).filter(v=>Number.isSafeInteger(v.price)&&v.price>0&&v.currency==='USD');
  if(variants.length)products.push({id:obj.id,name:String(item.name||'Item').slice(0,180),image:(item.image_ids||[]).map(i=>images.get(i)).find(Boolean)||null,variants});
 }
 const variantIds=products.flatMap(p=>p.variants.map(v=>v.id));
 const counts=new Map();
 for(let offset=0;offset<variantIds.length;offset+=500){
  let cursor;let pages=0;
  do{const data=await square('/inventory/counts/batch-retrieve',{catalog_object_ids:variantIds.slice(offset,offset+500),location_ids:[location()],states:['IN_STOCK'],...(cursor?{cursor}:{})});
   for(const c of data.counts||[]){if(c.location_id===location()&&c.state==='IN_STOCK'&&!counts.has(c.catalog_object_id)){const q=Number(c.quantity);if(Number.isFinite(q))counts.set(c.catalog_object_id,Math.max(0,Math.floor(q)))}}
   cursor=data.cursor;if(++pages>20&&cursor)throw err(502,'Inventory query exceeded its limit.');
  }while(cursor);
 }
 return products.map(p=>({...p,variants:p.variants.map(v=>({...v,stock:counts.get(v.id)||0}))}));
}
function parseCart(body){
 if(!body||typeof body!=='object'||!Array.isArray(body.items)||body.items.length<1||body.items.length>30||typeof body.requestId!=='string'||!/^[A-Za-z0-9-]{20,80}$/.test(body.requestId))throw err(400,'Invalid bag or checkout request.');
 const items=new Map();
 for(const v of body.items){if(!v||typeof v.variantId!=='string'||!/^[A-Za-z0-9_-]{1,192}$/.test(v.variantId)||!Number.isInteger(v.quantity)||v.quantity<1||v.quantity>20)throw err(400,'Invalid item or quantity.');const q=(items.get(v.variantId)||0)+v.quantity;if(q>20)throw err(400,'Quantity limit exceeded.');items.set(v.variantId,q)}
 if([...items.values()].reduce((a,b)=>a+b,0)>40)throw err(400,'Bag quantity limit exceeded.');
 return items;
}
module.exports=async function handler(req,res){
 res.setHeader('Cache-Control','no-store');res.setHeader('X-Content-Type-Options','nosniff');
 try{
  if(req.method==='GET'){
   if(!configured())return res.status(200).json({mode:'demo',checkoutEnabled:false,products:[]});
   const products=await getCatalog();
   return res.status(200).json({mode:'sandbox',checkoutEnabled:enabled(),products});
  }
  if(req.method!=='POST'){res.setHeader('Allow','GET, POST');return res.status(405).json({error:'Method not allowed.'})}
  if(!enabled())return res.status(503).json({error:'Sandbox checkout is not enabled.'});
  if(!String(req.headers['content-type']||'').startsWith('application/json'))throw err(415,'JSON required.');
  if(req.headers['sec-fetch-site']&&req.headers['sec-fetch-site']!=='same-origin')throw err(403,'Same-origin requests only.');
  let body=req.body;if(typeof body==='string'){if(body.length>15000)throw err(413,'Bag too large.');try{body=JSON.parse(body)}catch{throw err(400,'Invalid JSON.')}} 
  const items=parseCart(body);const catalog=await getCatalog();const variants=new Map(catalog.flatMap(p=>p.variants.map(v=>[v.id,v])));
  const line_items=[];
  for(const [id,qty] of items){const v=variants.get(id);if(!v||v.stock<qty)throw err(409,'An item is no longer available in the requested quantity. Refresh the shop.');line_items.push({catalog_object_id:id,quantity:String(qty)})}
  const result=await square('/online-checkout/payment-links',{idempotency_key:body.requestId,order:{location_id:location(),line_items},checkout_options:{ask_for_shipping_address:true}});
  const url=new URL(result.payment_link?.url||'');const allowed=['square.link','square.site','squareup.com','squareupsandbox.com'];
  if(url.protocol!=='https:'||!allowed.some(h=>url.hostname===h||url.hostname.endsWith('.'+h)))throw err(502,'Invalid Square checkout link.');
  return res.status(200).json({mode:'sandbox',url:url.href});
 }catch(e){return res.status(e.status||502).json({error:e.status?e.message:'Commerce service unavailable.'})}
};
