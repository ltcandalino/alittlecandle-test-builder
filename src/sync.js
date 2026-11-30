/* Cloud accounts and sync (Supabase). Active only when config.js provides a project URL and key. */
var CLOUD=(function(){
  "use strict";
  var cfg=window.ALCTB_CONFIG||{};
  var URL_=String(cfg.supabaseUrl||'').replace(/\/+$/,''),KEY=cfg.supabaseAnonKey||'';
  var enabled=!!(URL_&&KEY&&!/YOUR-PROJECT|PASTE/i.test(URL_+KEY));
  var SKEY='alctb-session';
  var session=null;
  try{session=JSON.parse(localStorage.getItem(SKEY)||'null');}catch(e){}
  function saveSession(s){session=s;try{if(s)localStorage.setItem(SKEY,JSON.stringify(s));else localStorage.removeItem(SKEY);}catch(e){}}
  function fromAuth(r){return {access:r.access_token,refresh:r.refresh_token,exp:Date.now()+(r.expires_in||3600)*1000,user:{id:r.user&&r.user.id,email:r.user&&r.user.email,admin:!!(r.user&&(r.user.admin||(r.user.app_metadata&&r.user.app_metadata.role==='admin')))}};}
  function errMsg(j,status){var m=j&&(j.error_description||j.msg||j.message||j.error);if(/invalid login/i.test(m||''))return 'That email and password don’t match an account.';if(/email not confirmed/i.test(m||''))return 'This account hasn’t been confirmed yet. Ask whoever set it up to confirm it.';return m||('The server answered '+status+'.');}
  function req(method,path,body,opts){
    opts=opts||{};
    var h={'apikey':KEY};
    if(opts.auth!==false&&session)h['Authorization']='Bearer '+session.access;
    if(body!=null&&!(body instanceof Blob))h['Content-Type']='application/json';
    if(opts.headers)Object.keys(opts.headers).forEach(function(k){h[k]=opts.headers[k];});
    return fetch(URL_+path,{method:method,headers:h,body:body==null?undefined:(body instanceof Blob?body:JSON.stringify(body))}).then(function(r){
      return r.text().then(function(t){var j=null;try{j=t?JSON.parse(t):null;}catch(e){}if(!r.ok){var e=new Error(errMsg(j,r.status));e.status=r.status;throw e;}return j;});
    });
  }
  function fresh(){
    if(!session)return Promise.reject(new Error('Not signed in.'));
    if(session.exp-Date.now()>90000)return Promise.resolve(session);
    return req('POST','/auth/v1/token?grant_type=refresh_token',{refresh_token:session.refresh},{auth:false}).then(function(r){saveSession(fromAuth(r));return session;},function(e){if(e.status===400||e.status===401){saveSession(null);if(api.onSignedOut)api.onSignedOut();}throw e;});
  }
  function call(method,path,body,opts){return fresh().then(function(){return req(method,path,body,opts);});}

  /* ---------- auth ---------- */
  function signIn(email,password){return req('POST','/auth/v1/token?grant_type=password',{email:email,password:password},{auth:false}).then(function(r){saveSession(fromAuth(r));return session.user;});}
  function signOut(){var s=session;saveSession(null);if(s)req('POST','/auth/v1/logout',{},{headers:{'Authorization':'Bearer '+s.access}}).catch(function(){});}
  function changePassword(pw){return call('PUT','/auth/v1/user',{password:pw});}
  function sendReset(email){return req('POST','/auth/v1/recover',{email:email},{auth:false});}
  function takeRecoveryFromUrl(){
    var h=location.hash||'';if(!/access_token=/.test(h))return false;
    var p={};h.replace(/^#/,'').split('&').forEach(function(kv){var i=kv.indexOf('=');if(i>0)p[decodeURIComponent(kv.slice(0,i))]=decodeURIComponent(kv.slice(i+1));});
    try{history.replaceState(null,'',location.pathname+location.search);}catch(e){location.hash='';}
    var s={access:p.access_token,refresh:p.refresh_token,exp:Date.now()+(+p.expires_in||3600)*1000,user:{id:null,email:''}};
    saveSession(s);
    return req('GET','/auth/v1/user').then(function(u){s.user={id:u.id,email:u.email,admin:!!(u.admin||(u.app_metadata&&u.app_metadata.role==='admin'))};saveSession(s);return p.type||'login';});
  }

  /* ---------- change detection ---------- */
  function fnv(str){var h=0x811c9dc5;for(var i=0;i<str.length;i++){h^=str.charCodeAt(i);h=Math.imul(h,0x01000193);}return (h>>>0).toString(36);}
  function canon(v){if(Array.isArray(v))return '['+v.map(canon).join(',')+']';if(v&&typeof v==='object')return '{'+Object.keys(v).sort().map(function(k){return JSON.stringify(k)+':'+canon(v[k]);}).join(',')+'}';return JSON.stringify(v===undefined?null:v);}
  function lite(html){return String(html||'').replace(/data:image\/[a-z+]+;base64,([A-Za-z0-9+\/=]{0,60})[A-Za-z0-9+\/=]*/g,function(m,a){return 'D'+m.length+a;});}
  function sigQ(q){
    var o={};Object.keys(q).sort().forEach(function(k){var v=q[k];if(k==='html'||k==='choices'||v===''||v==null||v===false)return;o[k]=v;});
    return fnv(canon(o)+'|'+lite(q.html)+'|'+(q.choices||[]).map(lite).join('¦'));
  }
  // a colleague's question as its owner stores it: without our course choices and the owner/permission marks we add
  var LOCAL_ONLY={owner:1,ownerName:1,canEdit:1,courses:1,course:1,visibility:1,ownerCourses:1};
  function ownerCopy(q){var o={};Object.keys(q).forEach(function(k){if(!LOCAL_ONLY[k])o[k]=q[k];});return o;}
  function sigC(q){return sigQ(ownerCopy(q));}
  // colleagues' questions (q.owner set) aren't ours to push; the courses we put them in travel in app_state as "use"
function foreign(q){return !!(q&&q.owner);}
  function useOf(st){if(!st.questions)return st.use||{};var u={};st.questions.forEach(function(q){if(foreign(q)&&q.courses&&q.courses.length)u[q.id]=q.courses.slice();});return u;}
  function statePart(st){return {course:st.course,courses:st.courses,courseTests:st.courseTests,settings:st.settings,selected:st.selected,savedTests:st.savedTests||[],fields:st.fields||[],use:useOf(st)};}
  function sigState(st){return fnv(canon(statePart(st)));}

  /* ---------- pictures ---------- */
  var uploaded={};
  function b64ToBlob(b64,type){var bin=atob(b64),u=new Uint8Array(bin.length);for(var i=0;i<bin.length;i++)u[i]=bin.charCodeAt(i);return new Blob([u],{type:type});}
  function hashBytes(u){
    if(window.crypto&&crypto.subtle)return crypto.subtle.digest('SHA-256',u).then(function(d){return Array.prototype.map.call(new Uint8Array(d),function(x){return ('0'+x.toString(16)).slice(-2);}).join('').slice(0,40);});
    return null;
  }
  function hashOf(b64){
    var bin=atob(b64),u=new Uint8Array(bin.length);for(var i=0;i<bin.length;i++)u[i]=bin.charCodeAt(i);
    return hashBytes(u)||Promise.resolve(fnv(b64)+fnv(b64.split('').reverse().join(''))+b64.length.toString(36));
  }
  var PUB='/storage/v1/object/public/images/',TYPES={png:'image/png',jpg:'image/jpeg',gif:'image/gif',webp:'image/webp',svg:'image/svg+xml'};
  function upload(path,blob,type){return call('POST','/storage/v1/object/images/'+path,blob,{headers:{'x-upsert':'true','Content-Type':type,'cache-control':'31536000'}}).then(function(){uploaded[path]=1;});}
  // pictures stored on another site (a bank file or backup saved there): their addresses, minus ones already found missing
  var OTHER=/src="([^"]*\/storage\/v1\/object\/public\/images\/[0-9a-f-]{36}\/([a-z0-9]{8,64})\.(png|jpg|gif|webp|svg))"/g,missing={};
  function otherPics(html){
    var m,out=[];OTHER.lastIndex=0;
    while((m=OTHER.exec(String(html||''))))if(m[1].indexOf(URL_+PUB)!==0&&!missing[m[1]])out.push({full:m[0],url:m[1],name:m[2],ext:m[3]});
    return out;
  }
  function hasOther(q){return [q.html,typeof q.answer==='string'?q.answer:''].concat(q.choices||[]).some(function(h){return otherPics(h).length;});}
  // copies a picture from another site into this one: from that site if it can be reached, else from this site if someone here has the same picture
  function copyPic(j){
    var path=session.user.id+'/'+j.name+'.'+j.ext,mine=URL_+PUB+path;
    if(uploaded[path])return Promise.resolve(mine);
    function get(u){return fetch(u).then(function(r){if(!r.ok)throw new Error(r.status);return r.arrayBuffer();}).then(function(b){
      // the name is the picture's own code: take only the picture it names
      var h=j.name.length===40&&hashBytes(new Uint8Array(b));
      return (h||Promise.resolve(j.name)).then(function(x){if(x!==j.name)throw new Error('different picture');return b;});
    });}
    return get(j.url).catch(function(){return get(mine);}).then(function(b){return upload(path,new Blob([b],{type:TYPES[j.ext]}),TYPES[j.ext]).then(function(){return mine;});},
      function(){missing[j.url]=1;return null;}); // ponytail: tried once per visit; the bank file with the pictures inside repairs it
  }
  // moves embedded pictures into online storage, copies pictures from other sites, and returns html that points at them
  function hostImages(html){
    if(!html||typeof html!=='string')return Promise.resolve(html);
    var re=/src="data:image\/(png|jpeg|jpg|gif|webp|svg\+xml);base64,([^"]+)"/g,m,jobs=[],out=html;
    while((m=re.exec(html)))jobs.push({full:m[0],ext:m[1]==='jpeg'?'jpg':m[1]==='svg+xml'?'svg':m[1],type:'image/'+(m[1]==='jpg'?'jpeg':m[1]),b64:m[2]});
    var p=jobs.reduce(function(p,j){return p.then(function(){
      return hashOf(j.b64).then(function(h){
        var path=session.user.id+'/'+h+'.'+j.ext,pub=URL_+PUB+path;
        return (uploaded[path]?Promise.resolve():upload(path,b64ToBlob(j.b64,j.type),j.type)).then(function(){out=out.split(j.full).join('src="'+pub+'"');});
      });
    });},Promise.resolve());
    return otherPics(html).reduce(function(p,j){return p.then(function(){
      return copyPic(j).then(function(u){if(u)out=out.split(j.full).join('src="'+u+'"');});
    });},p).then(function(){return out;});
  }
  // a question's pictures: question, choices and a written answer
  function hostQ(q){
    return hostImages(q.html).then(function(h){return Promise.all((q.choices||[]).map(hostImages)).then(function(ch){return hostImages(q.answer).then(function(a){
      var changed=h!==q.html||a!==q.answer||(q.choices&&ch.some(function(c,i){return c!==q.choices[i];}));
      if(changed){q.html=h;if(q.choices)q.choices=ch;q.answer=a;}
      return changed;
    });});});
  }

  /* ---------- sync ---------- */
  var meta=null,busy=false,again=false,timer=null,status='',hooks=null;
  function setStatus(s){status=s;if(hooks&&hooks.status)hooks.status(s);}
  function metaKey(){return 'meta:'+session.user.id;}
  function loadMeta(){return hooks.idbGet(metaKey()).then(function(m){meta=m||{synced:{},stateSig:null,lastPull:null};uploaded=meta.uploaded||{};});}
  function saveMeta(){meta.uploaded=uploaded;return hooks.idbPut(metaKey(),meta);}
  function pullAll(since){
    var rows=[],page=0,size=200;
    function next(){
      var q='/rest/v1/questions?select=id,data,deleted,updated_at&order=updated_at.asc,id.asc&shared='+(cfg.selfHosted?1:0)+'&limit='+size+'&offset='+(page*size)+(since?'&updated_at=gt.'+encodeURIComponent(since):'');
      return call('GET',q).then(function(r){rows=rows.concat(r||[]);if(r&&r.length===size){page++;return next();}return rows;});
    }
    return next();
  }
  // team banks shared with me (website only). When they change, questions may have become visible (or not): pull everything.
  function pullTeams(){
    if(!cfg.selfHosted)return Promise.resolve(false);
    return Promise.all([call('GET','/team/v1/banks'),call('GET','/team/v1/people')]).then(function(r){
      var st=hooks.getState(),banks=r[0]||[],sig=fnv(canon(banks.map(function(b){return [b.id,b.updated_at,b.role];})));
      st.teamBanks=banks;st.people=r[1]||{groups:[],people:[]};
      if(sig!==meta.teamSig){meta.teamSig=sig;meta.lastPull=null;}
      return true;
    });
  }
  function pull(){
    var st=hooks.getState(),changed=false,maxSeen=meta.lastPull||null,full=!meta.lastPull,seen={};
    meta.fsynced=meta.fsynced||{};
    return pullAll(meta.lastPull).then(function(rows){
      var byId={};st.questions.forEach(function(q,i){byId[q.id]=i;});
      rows.forEach(function(r){
        if(!maxSeen||r.updated_at>maxSeen)maxSeen=r.updated_at;
        var i=byId[r.id],local=i!=null?st.questions[i]:null,localSig=local?sigQ(local):null,synced=meta.synced[r.id];
        if(r.owner&&r.owner!==session.user.id){
          // ponytail: same id as one of ours (e.g. from a shared bank file) -> ours wins; Plan 3 step 3 links duplicates
          if(local&&!foreign(local))return;
          if(r.deleted){if(local){st.questions.splice(i,1);st.questions.forEach(function(q,k){byId[q.id]=k;});delete byId[r.id];st.selected=st.selected.filter(function(x){return x!==r.id;});changed=true;}delete meta.fsynced[r.id];return;}
          var fq=r.data;if(!fq||!fq.id)return;
          seen[r.id]=1;
          if(local&&local.canEdit&&meta.fsynced[r.id]!=null&&sigC(local)!==meta.fsynced[r.id])return; // my edit to it isn't sent yet
          fq.owner=r.owner;fq.ownerName=r.owner_email||'';fq.ownerCourses=(fq.courses||[]).slice(); // the courses the colleague put it in, for the Course filter
          fq.courses=local?(local.courses||[]).slice():((meta.use&&meta.use[r.id])||[]).slice();fq.course=fq.courses[0]||'';delete fq.visibility;
          if(r.can_edit)fq.canEdit=true;else delete fq.canEdit;
          meta.fsynced[r.id]=sigC(fq);
          if(local)st.questions[i]=fq;else{st.questions.push(fq);byId[fq.id]=st.questions.length-1;}
          changed=true;return;
        }
        if(local&&foreign(local)){st.questions.splice(i,1);st.questions.forEach(function(q,k){byId[q.id]=k;});local=null;localSig=null;i=null;} // now ours (e.g. the admin took over a removed account's questions)
        if(r.deleted){
          if(local&&localSig===synced){st.questions.splice(i,1);st.questions.forEach(function(q,k){byId[q.id]=k;});delete byId[r.id];st.selected=st.selected.filter(function(x){return x!==r.id;});changed=true;}
          delete meta.synced[r.id];return;
        }
        var data=r.data;if(!data||!data.id)return;
        if(!local&&synced!=null)return; // deleted here, not yet pushed
        if(!local){st.questions.push(data);byId[data.id]=st.questions.length-1;meta.synced[r.id]=sigQ(data);changed=true;}
        else if(localSig===synced||synced==null&&localSig===sigQ(data)){if(localSig!==sigQ(data)){st.questions[i]=data;changed=true;}meta.synced[r.id]=sigQ(data);}
      });
      // a full pull lists every colleague's question I may still see; the others were unshared
      if(full&&cfg.selfHosted){var before=st.questions.length;st.questions=st.questions.filter(function(q){if(foreign(q)&&!seen[q.id]){delete meta.fsynced[q.id];return false;}return true;});if(st.questions.length!==before){var ids={};st.questions.forEach(function(q){ids[q.id]=1;});st.selected=st.selected.filter(function(x){return ids[x];});changed=true;}}
      return call('GET','/rest/v1/app_state?select=data,updated_at');
    }).then(function(rows){
      var row=rows&&rows[0];
      if(row&&row.data&&row.data.courses){
        var remoteSig=sigState(row.data);
        var localUnchanged=meta.stateSig===null||sigState(st)===meta.stateSig;
        if(remoteSig!==meta.stateSig&&localUnchanged){var d=row.data;['course','courses','courseTests','settings','selected','savedTests','fields'].forEach(function(k){if(d[k]!==undefined)st[k]=d[k];});
          var use=d.use||{};meta.use=use;st.questions.forEach(function(q){if(foreign(q)){q.courses=(use[q.id]||[]).slice();q.course=q.courses[0]||'';}});
          meta.stateSig=sigState(st);changed=true;}
      }
      // look back two minutes so nothing saved at the same moment is missed
      if(maxSeen){var t=Date.parse(maxSeen);meta.lastPull=isNaN(t)?maxSeen:new Date(t-120000).toISOString();}
      return changed;
    });
  }
  function push(){
    var st=hooks.getState(),ups=[],dels=[],have={},uid=session.user.id;
    var fups=[];meta.fsynced=meta.fsynced||{};
    st.questions.forEach(function(q){if(foreign(q)){if(q.canEdit&&meta.fsynced[q.id]!=null&&sigC(q)!==meta.fsynced[q.id])fups.push(q);return;}have[q.id]=1;if(meta.synced[q.id]!==sigQ(q)||hasOther(q))ups.push(q);});
    Object.keys(meta.synced).forEach(function(id){if(!have[id])dels.push(id);});
    var tests=[];(st.savedTests||[]).forEach(function(t){(t.questions||[]).forEach(function(q){tests.push(q);});});
    var stateDirty=sigState(st)!==meta.stateSig||tests.some(hasOther);
    if(!ups.length&&!dels.length&&!stateDirty&&!fups.length)return Promise.resolve(false);
    var total=ups.length,done=0,localChanged=false;
    setStatus('Syncing…');
    var chain=Promise.resolve();
    for(var b=0;b<ups.length;b+=20)(function(batch){
      chain=chain.then(function(){
        return Promise.all(batch.map(function(q){
          return hostQ(q).then(function(ch){if(ch)localChanged=true;return q;});
        })).then(function(qs){
          qs=qs.filter(function(q){return meta.synced[q.id]!==sigQ(q);}); // a picture that couldn't be copied: nothing new to send
          if(!qs.length)return;
          // remember exactly what was sent: an edit made while this upload is running must still count as unsynced
          var sent=qs.map(function(q){return {sig:sigQ(q),data:JSON.parse(JSON.stringify(q))};});
          return call('POST','/rest/v1/questions?on_conflict=user_id,id',sent.map(function(x){return {user_id:uid,id:x.data.id,data:x.data,deleted:false,updated_at:new Date().toISOString()};}),{headers:{'Prefer':'resolution=merge-duplicates,return=minimal'}}).then(function(){
            sent.forEach(function(x){meta.synced[x.data.id]=x.sig;});done+=qs.length;if(total>20)setStatus('Syncing… '+done+' of '+total);return saveMeta();
          });
        });
      });
    })(ups.slice(b,b+20));
    // edits to colleagues' questions in team banks I'm an editor of, one at a time (a refusal only affects that one)
    fups.forEach(function(q){chain=chain.then(function(){
      return hostQ(q).then(function(ch){
        if(ch)localChanged=true;
        var sent=ownerCopy(q),sg=sigC(q);
        return call('POST','/rest/v1/questions',[{user_id:q.owner,id:q.id,data:sent}],{headers:{'Prefer':'return=minimal'}}).then(function(){meta.fsynced[q.id]=sg;return saveMeta();},function(e){
          if(e.status!==403&&e.status!==409)throw e;
          // no longer allowed (or deleted): drop my copy; the next full pull brings back the owner's version if I may still see it
          var cur=hooks.getState();cur.questions=cur.questions.filter(function(x){return x!==q;});delete meta.fsynced[q.id];meta.lastPull=null;localChanged=true;return saveMeta();
        });
      });
    });});
    if(dels.length)chain=chain.then(function(){
      return call('POST','/rest/v1/questions?on_conflict=user_id,id',dels.map(function(id){return {user_id:uid,id:id,data:{},deleted:true,updated_at:new Date().toISOString()};}),{headers:{'Prefer':'resolution=merge-duplicates,return=minimal'}}).then(function(){dels.forEach(function(id){delete meta.synced[id];});return saveMeta();});
    });
    // saved tests keep frozen copies of questions: move their pictures to online storage too (same files)
    if(stateDirty)chain=chain.then(function(){
      var qs=[];(hooks.getState().savedTests||[]).forEach(function(t){(t.questions||[]).forEach(function(q){qs.push(q);});});
      return qs.reduce(function(p,q){return p.then(function(){return hostQ(q).then(function(ch){if(ch)localChanged=true;});});},Promise.resolve());
    });
    if(stateDirty)chain=chain.then(function(){
      var now=new Date().toISOString(),cur=hooks.getState(),body=JSON.parse(JSON.stringify(statePart(cur))),sg=sigState(cur);
      if(sg===meta.stateSig)return;
      return call('POST','/rest/v1/app_state?on_conflict=user_id',[{user_id:uid,data:body,updated_at:now}],{headers:{'Prefer':'resolution=merge-duplicates,return=minimal'}}).then(function(){meta.stateSig=sg;return saveMeta();});
    });
    return chain.then(function(){return localChanged;});
  }
  function sync(){
    if(!enabled||!session||!meta)return Promise.resolve();
    if(busy){again=true;return Promise.resolve();}
    busy=true;setStatus('Syncing…');
    return pullTeams().then(pull).then(function(ch){if(ch)hooks.applied();return push();}).then(function(localCh){
      if(localCh)hooks.localChanged();
      busy=false;setStatus(navigator.onLine===false?'Offline':'Synced');
      if(again){again=false;return sync();}
    },function(e){
      busy=false;console.error(e);
      if(e.status===401||/Not signed in/.test(e.message)){setStatus('Signed out');return;}
      setStatus(navigator.onLine===false||e instanceof TypeError?'Offline — will sync later':'Sync problem — will retry');
      clearTimeout(timer);timer=setTimeout(sync,30000);
    });
  }
  function schedule(){if(!enabled||!session)return;clearTimeout(timer);if(!busy)setStatus('Changes waiting to sync');timer=setTimeout(sync,2500);}
  function start(h){
    hooks=h;
    return loadMeta().then(function(){
      window.addEventListener('focus',function(){schedule();});
      window.addEventListener('online',function(){schedule();});
      setInterval(function(){if(document.visibilityState!=='hidden')sync();},120000);
      return sync();
    });
  }
  var api={selfHosted:!!cfg.selfHosted,request:call,enabled:enabled,user:function(){return session&&session.user;},signIn:signIn,signOut:signOut,changePassword:changePassword,sendReset:sendReset,takeRecoveryFromUrl:takeRecoveryFromUrl,start:start,sync:sync,schedule:schedule,status:function(){return status;},onSignedOut:null,_sigQ:sigQ};
  return api;
})();
