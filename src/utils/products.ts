import {getEmDashCollection} from 'emdash';
import catalogMetadata from '../../public/data/catalog-metadata.json';
export interface Product{slug:string;title:string;maker:string;method:string;output?:number;wood?:number;room?:number;tank?:number;watts?:number;source:string;focus:string;note:string;checked:string;excerpt:string;generation?:string;areaBasis?:string;verification?:string;amazonSearch?:string;amazonStatus?:string}
export async function getProducts():Promise<Product[]>{
 const result:Product[]=[];let cursor:string|undefined;const seen=new Set<string>();
 do{const page=await getEmDashCollection('posts',{limit:100,cursor});for(const entry of page.entries){const meta=(catalogMetadata as Record<string,Partial<Product>>)[entry.id]??{};result.push({...entry.data,slug:entry.id,...meta} as unknown as Product);}cursor=page.nextCursor??undefined;if(cursor){if(seen.has(cursor))throw new Error('Repeated catalog cursor');seen.add(cursor);}}while(cursor);
 for(const p of result)for(const key of ['output','wood','room','tank','watts'] as const){const value=p[key];if(typeof value==='number'&&Number.isFinite(value))p[key]=Number(value.toFixed(3));}
 return result;
}
export const amazonUrl=(p:Product)=>p.amazonSearch??'https://www.amazon.co.jp/s?'+new URLSearchParams({k:p.maker+' '+p.title+' 加湿器'});
export const areaValue=(p:Product,structure:string)=>p.areaBasis==='manufacturer'?undefined:structure==='wood'?p.wood:p.room;
export const normal=(s:string)=>s.normalize('NFKC').toLowerCase().replace(/[\sー−‐-]/g,'');
const aliases:Record<string,string>={'アイリスオーヤマ':'アイリス iris ohyama','象印':'ぞうじるし zojirushi','ダイニチ':'だいにち dainichi','パナソニック':'ぱなそにっく panasonic','シャープ':'しゃーぷ sharp','山善':'やまぜん yamazen','コイズミ':'小泉 koizumi','ドウシシャ':'doshisha','スリーアップ':'threeup three-up','BALMUDA':'バルミューダ ばるみゅーだ','BRUNO':'ブルーノ ぶるーの','Levoit':'レボイト れぼいと','RHYTHM':'リズム りずむ','Stadler Form':'スタドラフォーム','Venta':'ベンタ べんた'};
export const matchesQuery=(p:Product,query:string)=>{const haystack=normal(['加湿器 加湿機 humidifier',p.title,p.maker,p.method,p.focus,aliases[p.maker]??''].join(' '));return query.normalize('NFKC').trim().split(/[\s、,]+/).filter(Boolean).every(term=>haystack.includes(normal(term)));};
export const specCount=(p:Product)=>[p.output,p.wood,p.room,p.tank,p.watts].filter(v=>v!=null).length;
export const fmt=(n:number|undefined,unit:string)=>n==null?'未確認':n+unit;
