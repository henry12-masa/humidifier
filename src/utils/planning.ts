import type {Product} from './products';
export const bounded=(value:unknown,fallback:number,min:number,max:number)=>{const n=typeof value==='number'?value:Number(value);return value==null||value===''||!Number.isFinite(n)?fallback:Math.min(max,Math.max(min,n));};
export const electricity=(watts:number|undefined,hours:number,days:number,rate:number)=>watts==null||!Number.isFinite(watts)||watts<=0?undefined:watts/1000*hours*days*rate;
export const theoreticalHours=(p:Pick<Product,'tank'|'output'>)=>p.tank!=null&&p.output!=null&&p.tank>0&&p.output>0?p.tank*1000/p.output:undefined;
export const litresPerDay=(output:number|undefined,hours:number)=>output==null||output<=0?undefined:output*hours/1000;
export const displayNumber=(n:number|undefined,digits=1)=>n==null?'未確認':n.toLocaleString('ja-JP',{maximumFractionDigits:digits});
export interface MatchOptions{structure:string;room:number;method:string;minHours:number;maxWatts:number;priority:string}
export function matchProducts(products:Product[],options:MatchOptions){
 const roomKnown=products.filter(p=>p.areaBasis!=='manufacturer'&&(options.structure==='wood'?p.wood:p.room)!=null);
 const roomFit=roomKnown.filter(p=>(options.structure==='wood'?p.wood!:p.room!)>=options.room);
 const methodFit=roomFit.filter(p=>!options.method||p.method===options.method);
 const runtimeFit=methodFit.filter(p=>!options.minHours||(theoreticalHours(p)??-1)>=options.minHours);
 const powerFit=runtimeFit.filter(p=>!options.maxWatts||(p.watts!=null&&p.watts<=options.maxWatts));
 const result=[...powerFit];
 result.sort((a,b)=>options.priority==='power'?(a.watts??Infinity)-(b.watts??Infinity):options.priority==='runtime'?(theoreticalHours(b)??-1)-(theoreticalHours(a)??-1):(options.structure==='wood'?a.wood!-b.wood!:a.room!-b.room!));
 return {products:result,counts:[products.length,roomKnown.length,roomFit.length,methodFit.length,runtimeFit.length,powerFit.length]};
}
export const csvCell=(value:unknown)=>{let s=String(value??'');if(/^[=+@\-\t\r]/.test(s))s="'"+s;return '"'+s.replaceAll('"','""')+'"';};
export const csvText=(rows:unknown[][])=>'\uFEFF'+rows.map(row=>row.map(csvCell).join(',')).join('\r\n');
