/* Messy sheets, odd backups and mixed-up files. Everything in here is made up. */
const C=require('../app/core.js'),T='2026-12-26';
const S=()=>{const s={};C.merge(s,C.starter());return s};
const H='Date,Category,Expense Name,Type,Amount,Account,Notes\n',I='Date,Income Source,Amount,Account,Notes\n';
let bad=0,count=0;const t=(n,f)=>{count++;let r;try{r=f()}catch(e){r='CRASH '+e.message}if(r!==true){bad++;console.log('✗',n,'→',typeof r==='string'?r:JSON.stringify(r))}};
const imp=(txt,s=S())=>{const r=C.fromCsv(txt,s,1e12);if(!r.error)C.merge(s,r.recs);return{r,s,tx:C.list(s,'tx'),out:C.list(s,'tx').filter(x=>x.t==='out').reduce((n,x)=>n+x.amt,0),in:C.list(s,'tx').filter(x=>x.t==='in').reduce((n,x)=>n+x.amt,0)}};
const one=(txt,amt,date='2026-12-05',cnt=1)=>{const q=imp(txt);if(q.r.error)return q.r.error;const x=q.tx[0];return q.tx.length===cnt&&x&&x.amt===amt&&x.date===date||{n:q.tx.length,bad:q.r.bad,amt:x&&x.amt,date:x&&x.date}};
const row=(d,a)=>H+`${d},Food,Lunch,Variable,${a},Cash,rice\n`;
// delimiters and encodings
t('CRLF',()=>one(row('2026-12-05','100').replace(/\n/g,'\r\n'),10000));t('old Mac line ends',()=>one(row('2026-12-05','100').replace(/\n/g,'\r'),10000));t('BOM',()=>one('\uFEFF'+row('2026-12-05','100'),10000));
t('semicolons',()=>one(row('2026-12-05','100').replace(/,/g,';'),10000));t('tabs (pasted from Sheets)',()=>one(row('2026-12-05','100').replace(/,/g,'\t'),10000));
t('title rows first',()=>one('My Expenses,,,,\n,,,,\n'+row('2026-12-05','100'),10000));t('no last line end',()=>one(row('2026-12-05','100').trim(),10000));
// dates
for(const[d,w]of[['12/5/2026'],['12/05/2026'],['5 Dec 2026'],['Dec 5, 2026'],['December 5, 2026'],['05-Dec-2026'],['2026/12/05'],['12/5/26'],['Sat, Dec 5, 2026'],['Saturday, December 5, 2026'],['2026-12-05 14:22:00'],['12/5/2026 14:22'],['Dec 5 2026'],['12-05-2026'],['5-Dec-26'],['2026.12.05']])t('date '+d,()=>one(H+`"${d}",Food,Lunch,Variable,100,Cash,rice\n`,10000));
t('day-first file (25/12/2026 proves it)',()=>{const q=imp(row('05/12/2026','100')+'25/12/2026,Food,Lunch,Variable,50,Cash,x\n');return JSON.stringify(q.tx.map(x=>x.date).sort())==='["2026-12-05","2026-12-25"]'||{bad:q.r.bad,d:q.tx.map(x=>x.date)}});
t('impossible date',()=>{const q=imp(row('02/30/2026','100'));return q.tx.length===0&&q.r.bad===1||q.r});
// amounts
for(const[a,w]of[['"₱1,234.50"',123450],['"PHP 1,234.50"',123450],['"1,234.50 PHP"',123450],['P100',10000],['"₱ 100.00"',10000],['100.005',10001],['0.1',10],['19.99',1999],['1005.55',100555],['"1,234,567.89"',123456789],['100.00-',null],['"(100.00)"',null],['=100',null],['1e3',null]])if(w)t('amount '+a,()=>one(row('2026-12-05',a),w));
t('minus amounts count as spending or get reported',()=>{const q=imp(row('2026-12-05','-100'));return q.r.bad===1||q.out===10000||{bad:q.r.bad,out:q.out}});
t('too-big amount rejected',()=>{const q=imp(row('2026-12-05','99999999999999999999'));return q.tx.length===0&&q.r.bad===1||{n:q.tx.length,bad:q.r.bad,added:q.r.added}});
t('unreadable amount reported',()=>{const q=imp(row('2026-12-05','abc'));return q.r.bad===1||q.r});
// text
t('quotes, commas, line breaks in notes',()=>{const q=imp(H+'2026-12-05,Food,Lunch,Variable,100,Cash,"said ""hi"", then\nleft"\n');return q.tx[0].note==='said "hi", then left'||q.tx[0].note});
t('emoji and ñ',()=>{const q=imp(H+'2026-12-05,Food,Lunch,Variable,100,Cash,"Niño 🍜 ramen"\n');return q.tx[0].note==='Niño 🍜 ramen'});
t('same row twice is two purchases',()=>{const q=imp(H+'2026-12-05,Food,Lunch,Variable,100,Cash,rice\n'.repeat(2));return q.tx.length===2});
t('columns in another order',()=>one('Notes,Amount,Date,Account,Category,Expense Name\nrice,100,2026-12-05,Cash,Food,Lunch\n',10000));
t('headers with extra words',()=>one('Date ,Amount (PHP),Category,Description\n2026-12-05,100,Food,rice\n',10000));
// wallets
t('two wallets with non-Latin names stay apart',()=>{const q=imp(H+'2026-12-05,Food,Lunch,Variable,100,銀行,a\n2026-12-05,Food,Lunch,Variable,100,现金,b\n');const n=new Set(q.tx.map(x=>x.w)).size;return n===2||{wallets:n,names:C.list(q.s,'wallet').map(w=>w.name)}});
t('very long wallet name',()=>{const q=imp(H+`2026-12-05,Food,Lunch,Variable,100,${'long name '.repeat(9)},a\n`);return !!q.s[q.tx[0].w]||'expense points at a wallet that was never made'});
t('wallet called constructor',()=>{const q=imp(H+'2026-12-05,Food,Lunch,Variable,100,constructor,a\n');return typeof q.tx[0]?.w==='string'&&!!q.s[q.tx[0].w]||q.r});
t('wallet that was deleted earlier',()=>{const s=S();C.merge(s,[{id:'w_maya',u:5,del:1}]);const q=imp(H+'2026-12-05,Food,Lunch,Variable,100,Maya,a\n',s);const w=s[q.tx[0].w];return !!w&&!w.del||'expense points at a deleted wallet'});
// its own CSV back in
const full=()=>{const s=S();let u=1e12;const p=o=>C.merge(s,[{u:u++,k:'tx',...o}]);p({id:'t1',t:'out',date:'2026-12-01',amt:12000,cat:'Food',sub:'Lunch',note:'=weird, "note"',w:'w_cash',f:{With:'Sam'}});p({id:'t2',t:'in',date:'2026-12-01',amt:1000000,note:'allowance',w:'w_gcash'});p({id:'t3',t:'move',date:'2026-12-02',amt:50000,fee:1500,w:'w_gcash',w2:'w_cash',note:''});p({id:'t4',t:'adj',date:'2026-12-03',amt:30000,w:'w_cash',note:''});return s};
t('own CSV into an empty app: income stays income',()=>{const a=full(),q=imp(C.toCsv(a));return q.out===12000&&q.in===1000000||{out:q.out/100,in:q.in/100,should:{out:120,in:10000}}});
t('own CSV into the same app adds nothing',()=>{const a=full(),b=C.list(a,'tx').length;const r=C.fromCsv(C.toCsv(a),a,2e12);C.merge(a,r.recs||[]);return C.list(a,'tx').length===b||{before:b,after:C.list(a,'tx').length}});
t('note survives the CSV',()=>{const q=imp(C.toCsv(full())),x=q.tx.find(x=>x.amt===12000);return x&&x.note==='=weird, "note"'||x&&x.note});
// not sheets at all
for(const[n,b]of[['empty',''],['spaces','  \n\n'],['json','{"a":1}'],['html','<html><table>date,amount</table>'],['headers only',H]])t('junk: '+n,()=>{const q=imp(b);return !!q.r.error||q.tx.length===0});
t('xlsx picked by mistake says so',()=>{const q=C.fromCsv(Buffer.from(C.xlsx(C.sheets(full(),T))).toString('utf8'),S(),1);return /Excel/.test(q.error||'')||q.error});
t('cut off in a quote',()=>{const q=imp(H+'2026-12-05,Food,Lunch,Variable,100,Cash,"rice\n2026-12-06,Food,Lunch,Variable,50,Cash,x\n');return q.tx.length>=1||q.r});
// year file
t('20,000 rows',()=>{let x=H;for(let i=0;i<20000;i++)x+=`${C.addDays('2022-01-01',i%1800)},Food,Lunch,Variable,${1+i%500}.25,Cash,thing ${i}\n`;const q=imp(x);return q.tx.length===20000});
// backups
const R=(o,s=S())=>C.restore(typeof o==='string'?o:JSON.stringify(o),s),B=recs=>({app:'trackmemanny',kind:'backup',version:1,made:T,recs});
for(const[n,o]of[['null','null'],['array','[]'],['recs text',{app:'trackmemanny',recs:'x'}],['cut in half',C.backup(full(),T).slice(0,200)]])t('backup junk '+n,()=>!!R(o).error);
t('backup with BOM',()=>!R('\uFEFF'+C.backup(full(),T)).error||'refused a good backup');
for(const[n,r]of Object.entries({nulls:null,num:5,'no date':{id:'a',u:1,k:'tx',t:'out',amt:5},'feb 31':{id:'a',u:1,k:'tx',t:'out',amt:5,date:'2026-02-31'},'month 13':{id:'a',u:1,k:'tx',t:'out',amt:5,date:'2026-13-01'},'half centavo':{id:'a',u:1,k:'tx',t:'out',amt:5.5,date:T},proto:{id:'__proto__',u:1,k:'tx',t:'out',amt:5,date:T},'wrong t':{id:'a',u:1,k:'tx',t:'zzz',amt:5,date:T},'neg amount':{id:'a',u:1,k:'tx',t:'out',amt:-500,date:T},'w is object':{id:'a',u:1,k:'tx',t:'out',amt:5,date:T,w:{}},'pay no debt':{id:'a',u:1,k:'pay',amt:5},'budget no dates':{id:'a',u:1,k:'budget',amt:5},'bill every zzz':{id:'a',u:1,k:'bill',name:'x',next:'2020-01-01',auto:1,amt:5,every:'zzz'},'bill no name':{id:'a',u:1,k:'bill',next:T},'debt no date':{id:'a',u:1,k:'debt',amt:5,dir:'owe',who:'x'},'debt no amt':{id:'a',u:1,k:'debt',date:T,dir:'owe',who:'x'},'save no amt':{id:'a',u:1,k:'save',goal:'g',date:T},'cover null':{id:'a',u:1,k:'tx',t:'out',amt:5,date:T,cov:null},'set order odd':{id:'set_cats',u:9,k:'set',order:{'':5}}}))
 t('odd record: '+n,()=>{const s=full(),q=R(B([r]),s);if(q.error)return q.error;C.merge(s,q.recs);if(({}).amt!==undefined)return 'changed every object!';const kept=!!q.recs.length;
  for(const[f,g]of Object.entries({wallets:()=>C.wallets(s,T),safe:()=>C.safe(s,T),bills:()=>C.reminders(s,Date.parse(T)),auto:()=>C.autoPay(s,T),month:()=>C.billMonth(s,'2026-12',T),search:()=>C.search(s,'x lunch'),recap:()=>C.recap(s,'2026-12'),year:()=>C.year(s,'2026'),sheets:()=>C.xlsx(C.sheets(s,T)),csv:()=>C.toCsv(s),ranked:()=>C.ranked(s,T),debts:()=>C.debts(s),hub:()=>C.hubFeed(s,T,0),covered:()=>C.covered(s),pots:()=>C.pots(s)})){let v;try{v=g()}catch(e){return `kept, then ${f} crashes: ${e.message}`}if(/NaN/.test(JSON.stringify(v,(k,x)=>typeof x==='number'&&isNaN(x)?'NaN':x)||''))return `kept, then ${f} shows NaN`}
  return (n==='neg amount'||n==='wrong t'||n==='feb 31'||n==='month 13')&&kept?'accepted':true});
// piled onto each other
t('formats Excel saves',()=>{const e=s=>Buffer.concat([Buffer.from([255,254]),Buffer.from(s,'utf16le')]);return C.decode(e('Peña'))==='Peña'&&C.decode(Buffer.from('Se\xf1or','latin1'))==='Señor'&&C.decode(Buffer.from('Niño ₱','utf8'))==='Niño ₱'});
t('sheet, own CSV and backup in any order end up the same',()=>{const a=full();C.merge(a,C.fromCsv(row('2026-11-05','75'),a,1e12+50).recs);C.merge(a,[{id:'p1',u:1e12+60,k:'tx',t:'out',date:T,amt:500,cat:'Food',sub:'',note:'x',photo:'p_abc',w:'w_cash'}]);const F=[s=>C.merge(s,C.fromCsv(row('2026-11-05','75'),s,3e12).recs),s=>C.merge(s,C.fromCsv(C.toCsv(a),s,3e12).recs),s=>C.merge(s,C.restore(C.backup(a,T),s).recs)];
  const sums=[[0,1,2],[2,1,0],[1,2,0],[1,0,2],[2,0,1],[0,2,1]].map(o=>{const s=S();for(const i of[...o,...o])F[i](s);const l=C.list(s,'tx');return [l.length,l.reduce((n,x)=>n+x.amt,0),(s.p1||{}).photo,JSON.stringify(C.balances(s,T))].join()});return new Set(sums).size===1&&sums[0].includes('p_abc')||sums});
t('possible doubles are pointed out',()=>{const s=full();return C.fromCsv(H+'2026-12-01,Food,Lunch,Variable,120,Cash,from the sheet\n',s,1).twins===1});
t('remembered answers change when records do',()=>{const s=C.fast(full()),a=C.recap(s,'2026-12').out;C.merge(s,[{id:'new',u:2e12,k:'tx',t:'out',date:T,amt:700}]);const b=C.recap(s,'2026-12').out;s.new2={id:'new2',u:2e12,k:'tx',t:'out',date:T,amt:1};C.touch(s);return b===a+700&&C.recap(s,'2026-12').out===b+1});
t('a list can be sorted without changing the next one',()=>{const s=C.fast(full()),a=C.list(s,'tx').map(x=>x.id).join();C.list(s,'tx').reverse();return C.list(s,'tx').map(x=>x.id).join()===a});
t('two devices with a wrong clock rarely land on the same time',()=>{let n=0;for(let i=0;i<20000;i++)if(C.stamp(5e12,1)===C.stamp(5e12,1))n++;return n<60||n});
console.log(bad?bad+' of '+count+' WRONG':count+' file checks passed');process.exit(bad?1:0);
