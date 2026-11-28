/* V37: local procedural district, reconciled streaming and checkpointed puzzles. */
window.V37Enhancement = (() => {
  const buildings = [
    {id:'v37_specimen',name:'PHÒNG LƯU MẪU',x:-18,z:-96,width:8,depth:7,accent:'steel',facing:1,chunk:'chunk_v37_specimen',subtitle:'Sổ nghiên cứu · Bắt đầu tại đây'},
    {id:'v37_greenhouse',name:'NHÀ KÍNH THỰC NGHIỆM',x:0,z:-96,width:9,depth:7,accent:'teal',facing:1,chunk:'chunk_v37_greenhouse',subtitle:'Bồn tưới · Cân đúng lượng nước'},
    {id:'v37_optics',name:'PHÒNG HIỆU CHUẨN',x:17,z:-96,width:8,depth:7,accent:'rust',facing:1,chunk:'chunk_v37_optics',subtitle:'Bộ lọc · Đọc mẫu phản quang'}
  ];
  const fresh = () => ({stage:0,a:0,b:0,mask:0});
  let state=fresh(), world, streamer, marker, objective, enabled=true, auto=true;
  let elapsed=0, sample=0, frames=0, slowWindows=0, ratio=null, lastLabel='';
  const names=['Đọc sổ tại Phòng lưu mẫu','Đong 4 lít tại Nhà kính','Chọn bộ lọc tại Phòng hiệu chuẩn'];
  const clues=['Sổ ghi: bình nhỏ 3L, bình lớn 5L. Mẫu cần đúng 4L trong bình lớn. Sau tưới, dùng đỏ + lam để đọc mẫu.',
    'Mẫu đã đủ nước. Mang đến Phòng hiệu chuẩn phía Đông. Bộ lọc đỏ + lam cho màu tím; loại bỏ lục.'];
  const api = {buildings,init,update,serialize:()=>({...state}),restore,journal,openStation,modelData:()=>buildings.map(b=>({building:b,layout:V35MapModels.describe(b)})),contextPaused:()=>true,requestLandscape,syncOrientationOverlay};
  const isMobileDevice=()=>window.V40Runtime ? V40Runtime.isMobile() : /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent||'');
  let orientationOverlay, orientationRequested=false;
  function isPortrait(){const w=window.visualViewport?.width||innerWidth,h=window.visualViewport?.height||innerHeight;return h>w;}
  function syncOrientationOverlay(){if(!orientationOverlay)return;const show=isMobileDevice()&&isPortrait()&&!GameState.inMainMenu;GameState.orientationBlocked=show;orientationOverlay.classList.toggle('is-visible',show);orientationOverlay.setAttribute('aria-hidden',String(!show));}
  async function requestLandscape(){
    if(!isMobileDevice())return;
    orientationRequested=true;
    try { if(!document.fullscreenElement&&document.documentElement.requestFullscreen) await document.documentElement.requestFullscreen({navigationUI:'hide'}); } catch(e) {}
    try { if(screen.orientation?.lock) await screen.orientation.lock('landscape'); } catch(e) {}
    syncOrientationOverlay();
  }
  function restore(saved) {
    state=fresh();
    if(saved && Number.isInteger(saved.stage) && saved.stage>=0 && saved.stage<=3) {
      state.stage=saved.stage;
      for(const [k,max] of [['a',3],['b',5],['mask',7]]) if(Number.isInteger(saved[k])&&saved[k]>=0&&saved[k]<=max) state[k]=saved[k];
    }
    refreshGuide();
  }
  function save(){SaveManager.saveCheckpoint();refreshGuide();}
  function panel(title,text,choices=[],feedback='') {
    if(window.resetAllTouchAndKeyInputs) resetAllTouchAndKeyInputs();
    GameState.inModal=true;
    document.getElementById('pz-badge').textContent='HẠT GIỐNG LÚC NỬA ĐÊM';
    document.getElementById('pz-title').textContent=title;
    document.getElementById('pz-desc').textContent=text;
    document.getElementById('pz-feedback').textContent=feedback;
    const body=document.getElementById('pz-body');body.replaceChildren();
    const grid=document.createElement('div');grid.className='v37-choices';
    choices.forEach(([id,label,action])=>{
      const btn=document.createElement('button');btn.id='v37-'+id;btn.type='button';btn.textContent=label;
      btn.onclick=action;grid.appendChild(btn);
    });body.appendChild(grid);
    const modal=document.getElementById('puzzle-modal');modal.classList.remove('hidden');modal.classList.add('flex');
  }
  function noise(index){const b=buildings[index];if(typeof notifyNamSoundEvent==='function')notifyNamSoundEvent(b.x,0,b.z,18,'V37_EXPERIMENT');}
  function openStation(index) {
    if(state.stage>index)return panel(buildings[index].name,index<2?clues[index]:'Mẫu đã lưu. Phần thưởng đã nhận.');
    if(state.stage<index)return panel(buildings[index].name,'Hãy hoàn thành bước trước: '+names[state.stage]);
    if(index===0) {state.stage=1;save();panel('Sổ nghiên cứu',clues[0]);return;}
    if(index===1) {
      const act=fn=>()=>{if(state.stage!==1)return;fn();save();openStation(1);};
      panel('Bồn tưới định lượng','Cần đúng 4L trong bình lớn 5L. Bình nhỏ 3L; có thể đổ đầy, xả hoặc rót tới khi bình nguồn cạn/bình đích đầy.',[
        ['fill-a','Đổ đầy bình 3L',act(()=>state.a=3)],['fill-b','Đổ đầy bình 5L',act(()=>state.b=5)],
        ['empty-a','Xả bình 3L',act(()=>state.a=0)],['empty-b','Xả bình 5L',act(()=>state.b=0)],
        ['pour-ab','Rót 3L → 5L',act(()=>{const t=Math.min(state.a,5-state.b);state.a-=t;state.b+=t;})],
        ['pour-ba','Rót 5L → 3L',act(()=>{const t=Math.min(state.b,3-state.a);state.b-=t;state.a+=t;})],
        ['water','Tưới mẫu',()=>{if(state.stage!==1)return;if(state.b===4){state.stage=2;save();panel('Mẫu đã hồi phục',clues[1]);}else{noise(1);panel('Sai lượng nước','Bồn cảnh báo gây tiếng động. Cần đúng 4L trong bình lớn.',[['back','Thử lại',()=>openStation(1)]]);}}]
      ],'Bình nhỏ: '+state.a+'/3L · Bình lớn: '+state.b+'/5L');
    } else {
      const controls=[['red','Đỏ',1],['green','Lục',2],['blue','Lam',4]].map(([id,label,bit])=>[
        id,label+' · '+((state.mask&bit)?'Bật':'Tắt'),()=>{if(state.stage!==2)return;state.mask^=bit;save();openStation(2);}
      ]);
      controls.push(['read','Đọc mẫu',()=>{
        if(state.stage!==2)return;
        if(state.mask!==5){noise(2);panel('Bộ lọc chưa đúng','Sổ ghi màu tím: đỏ + lam, không có lục.',[['back','Chỉnh bộ lọc',()=>openStation(2)]]);return;}
        state.stage=3;
        const inv=V34Upgrade.state.extraItems;inv.BATTERY_CELL=(inv.BATTERY_CELL||0)+1;inv.DECOY_CAN=(inv.DECOY_CAN||0)+1;
        V34Upgrade.state.everPickedExtra.BATTERY_CELL=true;V34Upgrade.state.everPickedExtra.DECOY_CAN=true;
        save();TrapAndItemSystem.syncHUD();V34Upgrade.renderInventoryGridV34();
        panel('Hồ sơ hạt giống đã hoàn tất','Bạn nhận 1 pin và 1 lon gây tiếng động. Có thể dùng chúng khi khám phá các khu cũ.');
      }]);
      panel('Bộ lọc phản quang','Chồng bộ lọc để tạo màu tím. Nhãn màu được viết bằng chữ để không phụ thuộc khả năng phân biệt màu.',controls);
    }
  }
  function journal(){return '<section class="p-3 rounded-xl bg-slate-900 border border-amber-500/50"><strong>Hạt giống lúc nửa đêm · '+state.stage+'/3</strong><p>'+ (names[state.stage]||'Đã hoàn thành, đã nhận pin và lon gây tiếng động.')+'</p><p>'+clues.slice(0,Math.min(state.stage,2)).join(' ')+'</p></section>';}
  function distanceToBox(ch,x,z) {
    const b=ch.boundingBox;
    return b?Math.hypot(Math.max(b.min.x-x,0,x-b.max.x),Math.max(b.min.z-z,0,z-b.max.z)):Math.hypot(ch.cx-x,ch.cz-z);
  }
  function fixStreaming(s) {
    const oldAt=s.getChunkIdAt.bind(s);
    s.getChunkIdAt=(x,y,z)=>z< -80&&x>=-26&&x<=22?(x< -9?buildings[0].chunk:x<9?buildings[1].chunk:buildings[2].chunk):oldAt(x,y,z);
    const oldDesired=s.computeDesiredChunks.bind(s);
    s.computeDesiredChunks=(x,y,z,vx=0,vz=0)=>{
      const set=oldDesired(x,y,z,vx,vz);
      const px=x+vx*s.lookaheadSeconds,pz=z+vz*s.lookaheadSeconds;
      for(const id of s.chunkOrder){const c=s.chunks[id];
        if((c.isExterior||Math.abs(c.floorY-(y||0))<=3.8)&&Math.min(distanceToBox(c,x,z),distanceToBox(c,px,pz))<s.loadRadius)set.add(id);
      }return set;
    };
    // Reconcile BEFORE processing; an old queued unload must not hide the new current chunk.
    s.update=(x,y,z,vx=0,vz=0)=>{
      if(!s.enabled)return;
      const now=performance.now(), desired=s.computeDesiredChunks(x,y,z,vx,vz);
      s.pendingQueue=[];
      const current=s.playerCurrentChunkId;
      if(s.chunks[current]&&!s.chunks[current].loaded)s.transitionChunk(s.chunks[current],true,'V37_PLAYER_PIN');
      for(const id of s.chunkOrder){const c=s.chunks[id];
        if(c.state==='QUEUED'&&!c.loaded)c.state='UNLOADED';
        if(desired.has(id)&&!c.loaded)s.pendingQueue.push({chunk:c,load:true,priority:1000-distanceToBox(c,x,z)});
        else if(!desired.has(id)&&c.loaded&&now-c.lastToggleTime>=s.minDwellTimeMs&&!s.isChunkVisibleInCamera(c))s.pendingQueue.push({chunk:c,load:false,priority:-100-distanceToBox(c,x,z)});
      }
      s.pendingQueue.sort((a,b)=>b.priority-a.priority);
      const start=performance.now();let ops=0;
      while(s.pendingQueue.length&&ops<s.maxQueueOpsPerFrame&&(ops===0||performance.now()-start<2)){
        const item=s.pendingQueue.shift();s.transitionChunk(item.chunk,item.load,'V37_RECONCILED');ops++;
      }
      s.activeChunkCount=s.chunkOrder.filter(id=>s.chunks[id].loaded).length;s.syncHUD();
    };
    const immediate=s.updateImmediateForPosition.bind(s);
    s.updateImmediateForPosition=(...args)=>{s.pendingQueue=[];return immediate(...args);};
  }
  function init(scene,s,tools) {
    world=scene;streamer=s;
    orientationOverlay=document.createElement('div');orientationOverlay.id='v37-orientation-overlay';orientationOverlay.setAttribute('aria-hidden','true');
    orientationOverlay.innerHTML='<div class="v37-orientation-card"><div class="v37-orientation-icon">📱↔️</div><div>Hãy xoay điện thoại sang ngang để chơi</div><small>Trò chơi đã tạm dừng. Xoay máy để tiếp tục; toàn màn hình là tùy chọn.</small><br><button type="button">Thử khóa màn hình ngang</button></div>';
    document.body.appendChild(orientationOverlay);
    orientationOverlay.querySelector('button').addEventListener('click',requestLandscape);
    window.addEventListener('resize',syncOrientationOverlay,{passive:true});window.addEventListener('orientationchange',syncOrientationOverlay,{passive:true});
    document.addEventListener('fullscreenchange',syncOrientationOverlay,{passive:true});
    const {Batch,materials:ml}=tools;
    const newIds=buildings.map(b=>b.chunk);
    for(const [i,b] of buildings.entries()) {
      const group=new THREE.Group();group.name=b.chunk;scene.add(group);
      const batch=new Batch();
      const get=(key,color)=>ml.get('v37_'+key,color,.86,.03);
      const box=(key,color,w,h,d,x,y,z)=>batch.addBox('v37_'+key,get(key,color),w,h,d,x,y,z);
      const west=i===0?-26:i===1?-9:9,east=i===0?-9:i===1?9:22;
      box('ground','#6a776b',east-west,.12,32,(west+east)/2,-.06,-96);
      box('path','#a4a394',east-west,.02,4,(west+east)/2,.012,-85);
      // Reuse the authored doorway/interior layout; batch static parts by material.
      for(const p of V35MapModels.describe(b).parts) {
        const [x,y,z]=p.at,[w,h,d]=p.size;box(p.material,V35MapModels.materials[p.material],w,h,d,b.x+x,y,b.z+z);
        if(p.collision)V34Upgrade.regCol(b.x+x,y,b.z+z,w,h,d,p.collision==='Roof'?'Col_FloorSlab_V37':'Col_V34_Wall_V37');
      }
      // Glass clerestory, slatted awning, specimen shelves/planters.
      for(let j=-2;j<=2;j++) {
        box('awning','#638d82',.10,.13,1.7,b.x+j*.6,2.95,b.z+4.2);
        box(i===1?'plant':'sample',i===1?'#588651':'#c5ac70',.32,.30,.32,b.x+j*.48,.99,b.z-2.8);
      }
      box('window','#698e98',b.width-1,.35,.08,b.x,2.7,b.z-3.65);
      V34Upgrade.addSignboard(group,b.name,[b.subtitle],b.x,2.60,b.z+3.72,0,'#18282d','#e3c47b',3.2,.68);
      if(i===1) {
        for(const dx of [-3.5,3.5]) {box('soil','#68513e',.8,.35,1.2,b.x+dx,.18,b.z+1.5);V34Upgrade.regCol(b.x+dx,.2,b.z+1.5,.8,.4,1.2,'Col_V34_Wall_Planter');}
      }
      if(i===0||i===2){const edge=i===0?-26:22;box('fence','#677f75',.25,1.2,32,edge,.6,-96);V34Upgrade.regCol(edge,.6,-96,.25,1.2,32,'Col_V34_Wall_V37Fence');}
      for(const [l,r] of [[west,Math.min(east,-5)],[Math.max(west,1),east]])if(r>l){box('fence','#677f75',r-l,1.2,.25,(l+r)/2,.6,-112);V34Upgrade.regCol((l+r)/2,.6,-112,r-l,1.2,.25,'Col_V34_Wall_V37Fence');}
      const stats=batch.buildIntoGroup(group);group.visible=false;
      s.chunks[b.chunk]={id:b.chunk,path:'V37/'+b.name,cx:b.x,cy:1.5,cz:-96,floorY:0,isExterior:true,isStaircase:false,group,extraProps:[],boundingBox:new THREE.Box3(new THREE.Vector3(west,-.5,-112),new THREE.Vector3(east,5,-80)),triCount:stats.triCount,vertCount:stats.vertCount,state:'UNLOADED',loaded:false,opLock:false,lastToggleTime:0,lastLoadMs:0,loadCount:0,unloadCount:0,errorCount:0};
      s.chunkOrder.push(b.chunk);s.CHUNK_NEIGHBORS[b.chunk]=['chunk_south_avenue_plaza',...newIds.filter(id=>id!==b.chunk)];
      const [ix,iz]=V35MapModels.describe(b).interaction;
      const canReach=p=>Math.abs(p.x-b.x)<b.width/2-.2&&Math.abs(p.z-b.z)<b.depth/2-.2&&Math.abs(p.y||0)<1;
      V34Upgrade.interactables.push({id:b.id,x:b.x+ix,y:0,z:b.z+iz,radius:1.5,label:names[i],canReach,onUse:()=>{
        const p=GameState.player;
        if(GameState.running&&!GameState.inModal&&canReach(p)&&Math.hypot(p.x-b.x-ix,p.z-b.z-iz)<=1.5)openStation(i);
      }});
    }
    s.totalChunkCount=s.chunkOrder.length;s.CHUNK_NEIGHBORS.chunk_south_avenue_plaza.push(...newIds);
    fixStreaming(s);
    // Connect the added district to the same A* graph used by Nam.
    if(typeof NAV_GRAPH_NODES!=='undefined') {
      const nearest=NAV_GRAPH_NODES.reduce((a,b)=>Math.hypot(a.x+2,a.z+76)<Math.hypot(b.x+2,b.z+76)?a:b);
      const points=[[-2,-78],[-2,-85],[-18,-85],[17,-85],...buildings.flatMap(b=>[[b.x,-91],[b.x,-94]])];
      const base=NAV_GRAPH_NODES.length;
      points.forEach(([x,z],i)=>NAV_GRAPH_NODES.push({id:base+i,x,y:0,z,neighbors:[]}));
      const link=(a,b)=>{for(const [from,to] of [[a,b],[b,a]])if(!NAV_GRAPH_NODES[from].neighbors.includes(to))NAV_GRAPH_NODES[from].neighbors.push(to);};
      link(nearest.id,base);link(base,base+1);link(base+1,base+2);link(base+1,base+3);
      for(let i=0;i<3;i++){link(base+(i===0?2:i===1?1:3),base+4+i*2);link(base+4+i*2,base+5+i*2);}
    }
    // Global low-cost fill; preserve original time-of-day key light and night cycle.
    scene.add(new THREE.HemisphereLight('#b9d6e4','#594737',.18));
    marker=new THREE.Mesh(new THREE.CylinderGeometry(.10,.10,4,6),new THREE.MeshBasicMaterial({color:'#e7c56d',transparent:true,opacity:.55,depthWrite:false}));
    scene.add(marker);
    objective=document.createElement('div');objective.id='v37-objective';document.getElementById('hud-container').appendChild(objective);
    const toolbar=document.getElementById('v31-preview-bar');
    const guide=document.createElement('button');guide.id='v37-route-btn';guide.textContent='Dẫn đường: Bật';guide.onclick=()=>{enabled=!enabled;guide.textContent='Dẫn đường: '+(enabled?'Bật':'Tắt');refreshGuide();};toolbar.appendChild(guide);
    const adaptive=document.createElement('button');adaptive.textContent='Tự giảm tải: Bật';adaptive.onclick=()=>{auto=!auto;adaptive.textContent='Tự giảm tải: '+(auto?'Bật':'Tắt');if(!auto){applyGraphicsPreset();ratio=null;}};toolbar.appendChild(adaptive);
    let beforeLoss=null;
    api.contextPaused=()=>beforeLoss?.paused??true;
    renderer.domElement.addEventListener('webglcontextlost',()=>{beforeLoss={paused:GameState.paused};if(window.resetAllTouchAndKeyInputs)resetAllTouchAndKeyInputs();},true);
    renderer.domElement.addEventListener('webglcontextrestored',()=>{
      GameState.paused=beforeLoss?.paused??true;
      scene.traverse(o=>{const mats=Array.isArray(o.material)?o.material:[o.material];for(const m of mats)if(m?.map?.isDataTexture)m.map.needsUpdate=true;});
      s.updateImmediateForPosition(GameState.player.x,GameState.player.y,GameState.player.z,0,0);
    });
    refreshGuide();s.updateImmediateForPosition(0,0,-12.6,0,0);syncOrientationOverlay();
  }
  function refreshGuide(){if(!objective||!marker)return;const b=buildings[state.stage];marker.visible=!!b&&enabled&&!GameState.inMainMenu;objective.textContent=enabled&&!GameState.inMainMenu&&b?names[state.stage]:'';if(b)marker.position.set(b.x,3.2,b.z+4.2);}
  function update(dt,now) {
    if(!world)return;
    syncOrientationOverlay();
    elapsed+=dt;sample+=dt;frames++;
    if(elapsed>.25){elapsed=0;const b=buildings[state.stage];const label=b&&enabled&&!GameState.inMainMenu&&!GameState.inModal?names[state.stage]+' · '+Math.round(Math.hypot(GameState.player.x-b.x,GameState.player.z-b.z))+'m':'';if(label!==lastLabel){objective.textContent=label;lastLabel=label;}marker.visible=!!label;}
    if(sample>=3){
      const fps=frames/sample;sample=0;frames=0;
      if(auto&&!document.hidden&&GameState.running&&!GameState.paused&&!GameState.inModal&&fps<26)slowWindows++;else slowWindows=0;
      if(slowWindows>=2){const cur=renderer.getPixelRatio();const next=Math.max(.65,cur*.85);if(next<cur-.01){renderer.setPixelRatio(next);renderer.setSize(innerWidth,innerHeight,false);ratio=next;}slowWindows=0;}
    }
  }
  return api;
})();
