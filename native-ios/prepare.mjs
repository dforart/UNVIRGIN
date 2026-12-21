import {mkdir,readFile,writeFile} from 'node:fs/promises';
const base=new URL('./',import.meta.url),dist=new URL('www/',base);
await mkdir(dist,{recursive:true});
const html=await readFile(new URL('../storefront/index.html',base),'utf8');
// Native bundle intentionally stays in demo mode until a dedicated, authenticated native API and checkout flow are verified.
// Preserve the approved UI and existing external arcade links.
const nativeHtml=html.replace('loadCommerce();','/* Native sandbox API pending integration. */').replace(/<link rel="(?:manifest|apple-touch-icon)"[^>]*>/g,'');
await writeFile(new URL('index.html',dist),nativeHtml);
console.log('Bundled UNVIRGIN demo UI. Commerce stays in demo mode.');
