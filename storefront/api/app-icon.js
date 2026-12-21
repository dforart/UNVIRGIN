'use strict';
// Temporary monochrome UV monogram for private installation testing.
// Replace with the approved original brand icon before App Store submission.
const zlib=require('node:zlib');
function crc32(data){let c=0xffffffff;for(const b of data){c^=b;for(let i=0;i<8;i++)c=(c>>>1)^((c&1)?0xedb88320:0)}return (c^0xffffffff)>>>0}
function chunk(type,data){const t=Buffer.from(type),len=Buffer.alloc(4),crc=Buffer.alloc(4);len.writeUInt32BE(data.length);crc.writeUInt32BE(crc32(Buffer.concat([t,data])));return Buffer.concat([len,t,data,crc])}
function inside(x,y,poly){let v=false;for(let i=0,j=poly.length-1;i<poly.length;j=i++){const a=poly[i],b=poly[j];if((a[1]>y)!==(b[1]>y)&&x<(b[0]-a[0])*(y-a[1])/(b[1]-a[1])+a[0])v=!v}return v}
const shapes=[[[.17,.30],[.27,.30],[.27,.56],[.29,.61],[.34,.64],[.39,.61],[.41,.56],[.41,.30],[.51,.30],[.51,.57],[.48,.66],[.42,.72],[.34,.74],[.26,.72],[.20,.66],[.17,.57]],[[.49,.30],[.60,.30],[.69,.59],[.78,.30],[.89,.30],[.74,.74],[.64,.74]]];
function png(size){const raw=Buffer.alloc((size*3+1)*size);for(let y=0;y<size;y++)for(let x=0;x<size;x++){let coverage=0;for(const dy of [.25,.75])for(const dx of [.25,.75])if(shapes.some(p=>inside((x+dx)/size,(y+dy)/size,p)))coverage++;const v=Math.round(244*coverage/4),i=y*(size*3+1)+1+x*3;raw[i]=v;raw[i+1]=v;raw[i+2]=Math.round(239*coverage/4)}const h=Buffer.alloc(13);h.writeUInt32BE(size,0);h.writeUInt32BE(size,4);h[8]=8;h[9]=2;return Buffer.concat([Buffer.from([137,80,78,71,13,10,26,10]),chunk('IHDR',h),chunk('IDAT',zlib.deflateSync(raw)),chunk('IEND',Buffer.alloc(0))])}
const cache=new Map();
module.exports=(req,res)=>{if(req.method!=='GET'&&req.method!=='HEAD'){res.setHeader('Allow','GET, HEAD');return res.status(405).end()}const n=Number(req.query?.size);const size=[180,192,512].includes(n)?n:180;if(!cache.has(size))cache.set(size,png(size));res.setHeader('Content-Type','image/png');res.setHeader('Cache-Control','public, max-age=86400');res.setHeader('X-Content-Type-Options','nosniff');return res.status(200).end(req.method==='HEAD'?undefined:cache.get(size))};
