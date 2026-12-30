(function(){
  const DB=window.__DB; DB.run_summary=[{run_id:'r0',moving_s:3500,moving_m:10000,gap_s_km:320,prof:{t:Array.from({length:376},(_,i)=>i*12),hr:Array.from({length:376},(_,i)=>130+20*Math.sin(i/25)),alt:Array.from({length:376},(_,i)=>230+40*Math.sin(i/58)),sp:Array.from({length:376},(_,i)=>i>160&&i<190?0.1:2.9),lat:Array.from({length:376},(_,i)=>48.07+i*2e-5),lon:Array.from({length:376},(_,i)=>16.29+Math.sin(i/40)*1e-3)}}];DB.run_routes=[{run_id:'r3',route_name:null}];DB.run_best5k=[['r5',1387,159],['r40',1496,155],['r80',1520,147],['r120',1540,146],['r160',1510,147],['r200',1480,148],['r240',1560,146],['r300',1475,149]].map(([id,sec,hr])=>({run_id:id,sec,avg_hr:hr,alt_range:15}));const  CAP=1000; window.__calls=[];
  let session=null;
  function qb(table){
    const q={table,cols:null,filters:[],ord:null,rng:null};
    const b={
      select(c){q.cols=c;return b},
      limit(n){return b},
      in(k,vs){q.filters.push(r=>vs.includes(r[k]));return b},
      eq(k,v){q.filters.push(r=>r[k]===v);return b},
      gte(k,v){q.filters.push(r=>r[k]>=v);return b},
      lt(k,v){q.filters.push(r=>r[k]<v);return b},
      order(k,o){q.ord=[k,!(o&&o.ascending===false)];return b},
      range(a,z){q.rng=[a,z];return b},
      upsert(row){const t=DB[table]=DB[table]||[];const k=row.run_id?'run_id':'id';const i=t.findIndex(x=>x[k]===row[k]);if(i>=0)t[i]={...t[i],...row};else t.push(row);window.__ups=row;return Promise.resolve({data:null,error:null})},
      insert(row){(DB[table]=DB[table]||[]).push({id:'p'+Math.random(),...row});window.__ins=row;return Promise.resolve({data:null,error:null})},
      update(row){window.__upd2=row;const r=Promise.resolve({data:null,error:null});return {eq(){return r},in(){return r}}},
      then(res,rej){
        return new Promise(r=>setTimeout(()=>{
          if(!session) return r({data:[],error:null}); // RLS: ohne Login leer
          let rows=(DB[table]||[]).slice().filter(x=>q.filters.every(f=>f(x)));
          if(q.ord){const[k,asc]=q.ord;rows.sort((a,c)=>(a[k]<c[k]?-1:a[k]>c[k]?1:0)*(asc?1:-1))}
          const a=q.rng?q.rng[0]:0, z=q.rng?Math.min(q.rng[1],a+CAP-1):CAP-1;
          const out=rows.slice(a,z+1); window.__calls.push({table,returned:out.length,total:rows.length});
          r({data:out,error:null});
        },5)).then(res,rej);
      }
    };return b;
  }
  window.supabase={createClient(){return{
    from:qb,
    async rpc(name,args){window.__rpc=window.__rpc||[];window.__rpc.push([name,args]);if(name==='refresh_run_summaries')return{data:0,error:null};if(name==='refresh_best5k')return{data:0,error:null};if(name==='refresh_route_sigs')return{data:0,error:null};if(name==='similar_runs')return{data:args.p_run==='r0'?[{run_id:'r3'},{run_id:'r5'},{run_id:'r9'}]:[],error:null};if(name==='name_route'){window.__named=args;return{data:3,error:null}}return{data:[{week:'2026-12-28',easy_s:2444,mid_s:1048,hard_s:0},{week:'2026-12-21',easy_s:10722,mid_s:7021,hard_s:1143},{week:'2026-12-14',easy_s:13349,mid_s:3718,hard_s:1059}],error:null}},
    auth:{
      async signInWithPassword({email,password}){
        if(email==='test@example.invalid'&&password==='richtig'){session={user:{email}};return{data:{session},error:null}}
        return{data:null,error:{message:'Invalid login credentials'}}},
      async getSession(){return{data:{session}}},
      async resetPasswordForEmail(em,o){window.__reset=[em,o];return{error:null}},
      async updateUser(a){window.__upd=a;return{error:null}},
      async signOut(){session=null;if(window.__cb)window.__cb('SIGNED_OUT')},
      onAuthStateChange(cb){window.__cb=cb;return{data:{subscription:{}}}}
    }}}};
})();
