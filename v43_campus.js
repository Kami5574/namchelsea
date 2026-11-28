/* Campus route, modular fixtures and spatial index for render chunks. */
window.V43Campus = (() => {
  const sectorSize = 50;
  const routes = [
    { id: 'ring', points: [[-102,-116],[-102,109],[102,109],[102,-116],[-102,-116]], width: 3.6 },
    { id: 'north', points: [[17.5,68],[17.5,109]], width: 2.45 },
    { id: 'south', points: [[-2,-116],[-2,-109],[-7,-106],[-7,-87],[-2,-84],[-2,-60]], width: 2.65 },
    { id: 'west', points: [[-102,-63],[-90,-63],[-82,-63]], width: 2.6 },
    { id: 'east', points: [[102,95],[90,95],[85,95]], width: 2.6 }
  ];
  const palettes = {
    ochre:'#b39364', cream:'#e4ce9d', teal:'#406465', steel:'#41535f',
    green:'#5d744f', dark:'#394f3e', wood:'#896b51', rust:'#975341', glass:'#86a6a8', paper:'#eee0b8'
  };
  const boards = [
    [-5,-25,'SẢNH PHỤ PHÍA NAM','Lõi trường ↔ hành chính · thư viện','south'],
    [-46,-30,'SÂN NỘI BỘ CÁNH TÂY','Phòng thí nghiệm · lớp học cánh Tây','west'],
    [-26,65,'QUẢNG TRƯỜNG BẮC','Nhà thể chất · CLB nhiếp ảnh','north'],
    [19.25,69,'LỐI DẠO BỜ HỒ','Vành đai trường qua bờ Tây hồ','north'],
    [-99,-60,'DÃY THỰC HÀNH TÂY','Y tế · xưởng điện · âm thanh · kho','west'],
    [99,92,'DÃY THỰC HÀNH ĐÔNG','Ký túc · phòng mẫu · khí tượng','east'],
    [-5.35,-114,'VÀNH ĐAI TRƯỜNG','Dãy thực hành Tây và Đông','south'],
    [20.5,105,'CỔNG NỘI BỘ PHÍA BẮC','Bờ hồ · đường vòng về cổng Nam','north']
  ];
  const fixtures = [
    ['bench',-5,-27],['bin',-7,-26],['planter',2,-25],['board',3,-30],
    ['rack',-46,-55],['bench',-46,-27],['bin',-36,-29],['equipment',-44,-34],
    ['bench',-24,67],['bin',-23,66],['planter',-28,64.5],['equipment',-38,65],
    ['bench',18.8,103],['bin',20,104],['planter',23,107],['board',19.9,90],
    ['bench',13,-28],['bin',15,-31],['planter',7.8,-32],['rack',19,-57],
    ['planter',-96,108],['planter',96,108],['bench',-6,-116],['bin',3,-116]
  ];
  const badgeText = {
    south: 'An để quên điện thoại trong lớp 11A2 ở tầng 1. Theo biển Sảnh chính để trở lại lớp; kho giao ca tại Cổng Nam giữ các hồ sơ phụ.',
    west: 'Hồ sơ thư viện ghi lại thứ tự tài liệu. Tìm cầu chì dự phòng cạnh tủ hóa chất trước khi thử bảng điện phòng lab.',
    north: 'Khán đài giữ nhật ký kiểm kê dẫn tới kho dụng cụ. Qua lối bờ hồ để vòng ra dãy thực hành mà không đi xuyên khu dân cư.',
    east: 'Lịch bảo trì trong văn phòng hành chính ghi thứ tự cô lập ba camera. Kho hồ sơ nối các biên bản của dãy thực hành.'
  };
  const sectors = new Map();
  const renderCells = new Map();
  const footprints = [];
  const routeNodes = [];
  const floorMeshes = [];
  const evidenceOwners = new Map();
  const probe = new THREE.Raycaster(new THREE.Vector3(), new THREE.Vector3(0,-1,0), 0, .75);
  const gridKey = (x,z) => x + ':' + z;
  const sectorFor = (x,z) => [Math.floor((x+125)/sectorSize),Math.floor((z+125)/sectorSize)];
  const dimensions = {
    bench:[1.85,.55], bin:[.44,.44], planter:[.82,.82], board:[1.16,.28],
    rack:[1.85,.86], equipment:[.94,.56]
  };

  function footprintClear(x,z,width,depth,y) {
    const boxes = CollisionGridV32.queryAABB(x-width/2-.12,x+width/2+.12,z-depth/2-.12,z+depth/2+.12,[]);
    return !boxes.some(b => !b.group.startsWith('Col_Floor') && b.minY < y+1.5 && b.maxY > y+.11 &&
      b.maxX > x-width/2-.14 && b.minX < x+width/2+.14 &&
      b.maxZ > z-depth/2-.14 && b.minZ < z+depth/2+.14);
  }

  function floorAt(x,z) {
    probe.ray.origin.set(x,.37,z);
    const hit = probe.intersectObjects(floorMeshes,false).find(h => h.face?.normal.y > .8 && h.point.y >= -.12);
    return hit ? hit.point.y : null;
  }

  function registerSector(x,z) {
    const [sx,sz] = sectorFor(x,z);
    const key = gridKey(sx,sz);
    if (sectors.has(key)) return sectors.get(key);
    const left = sx*sectorSize-125, near = sz*sectorSize-125;
    const group = new THREE.Group();
    const id = 'v43_campus_' + sx + '_' + sz;
    group.name = id;
    group.visible = false;
    scene.add(group);
    const chunk = {
      id, group, path:'V43/Lối đi trong trường', cx:left+sectorSize/2, cy:1, cz:near+sectorSize/2,
      floorY:0, isExterior:true, isStaircase:false, extraProps:[], state:'UNLOADED',
      loaded:false, opLock:false, lastToggleTime:0, lastLoadMs:0, loadCount:0, unloadCount:0, errorCount:0,
      boundingBox:new THREE.Box3(), triCount:0, vertCount:0
    };
    const sector = {chunk, batch: new V37BuildTools.Batch(), paving:[]};
    sectors.set(key,sector);
    const stream = WorldChunkStreamer;
    stream.chunks[id] = chunk;
    stream.chunkOrder.push(id);
    stream.CHUNK_NEIGHBORS[id] = [];
    return sector;
  }

  function box(sector,name,w,h,d,x,y,z) {
    const mat = V37BuildTools.materials.get('v43_' + name,palettes[name],.87,.025);
    sector.batch.addBox(name,mat,w,h,d,x,y,z);
    sector.chunk.boundingBox.expandByPoint(new THREE.Vector3(x-w/2,y-h/2,z-d/2));
    sector.chunk.boundingBox.expandByPoint(new THREE.Vector3(x+w/2,y+h/2,z+d/2));
  }

  function fixture(kind,x,z,title) {
    const [w,d] = dimensions[kind];
    const clearance = title ? .7 : 1.15;
    const anchors = [[0,0],[0,-.65],[0,.65],[-.6,0],[.6,0],[-1,0],[1,0],[0,-1.1],[0,1.1]];
    const pickups = [...EVIDENCE_DB.map(e=>e.pos),...WORLD_PICKUP_ITEMS_DB.map(e=>e.pos)];
    for (const [dx,dz] of anchors) {
      const px=x+dx, pz=z+dz;
      if (pickups.some(p=>Math.hypot(p.x-px,p.z-pz)<1.3+Math.max(w,d)/2)) continue;
      if (routes.some(r => r.points.slice(1).some((b,i) => pointSegmentDistance(px,pz,r.points[i],b)<r.width/2+clearance))) continue;
      if (V40World.buildings.some(b => b.walkway.slice(1).some((p,i) => pointSegmentDistance(px,pz,b.walkway[i],p)<1.1+clearance))) continue;
      const height = floorAt(px,pz);
      if (height === null || !footprintClear(px,pz,w,d,height)) continue;
      const cornerHeights = [-1,1].flatMap(sx=>[-1,1].map(sz=>floorAt(px+sx*w*.45,pz+sz*d*.45)));
      if (cornerHeights.some(h=>h===null||Math.abs(h-height)>.07)) continue;
      const sector=registerSector(px,pz);
      const add=(m,sw,h,sd,ox,base,oz)=>box(sector,m,sw,h,sd,px+ox,height+base+h/2,pz+oz);
      let h;
      switch(kind) {
        case 'bench':
          h=.81;
          for(const x0 of [-.67,.67]) {
            add('steel',.14,.42,.42,x0,0,0);
            add('steel',.07,.48,.07,x0,.32,-.21);
          }
          add('wood',w,.08,.49,0,.39,0);
          add('wood',w,.3,.08,0,.51,-.21);
          break;
        case 'bin':
          h=.72;
          add('teal',w,.66,d,0,0,0);
          add('steel',w,.06,d,0,.66,0);
          add('cream',.18,.105,.025,0,.43,d/2);
          break;
        case 'planter':
          h=.97;
          add('ochre',w,.35,d,0,0,0);
          add('cream',w,.055,d,0,.35,0);
          add('dark',.22,.36,.22,0,.37,0);
          add('green',.62,.29,.61,0,.68,0);
          break;
        case 'rack':
          h=.72;
          add('steel',w,.07,d,0,0,0);
          for(const x0 of [-.7,-.35,0,.35,.7]) {
            add('steel',.055,.68,.055,x0,0,.29);
            add('teal',.055,.055,.62,x0,.61,0);
          }
          break;
        case 'equipment':
          h=.85;
          add('rust',w,.72,d,0,0,0);
          add('steel',w,.13,d,0,.72,0);
          add('cream',.25,.06,.03,0,.57,d/2);
          break;
        default:
          h=1.86;
          for(const x0 of [-.48,.48]) add('steel',.085,1.77,.12,x0,0,0);
          add('wood',w,.71,.10,0,1.15,0);
          if (!title) for(const x0 of [-.36,0,.34]) add('paper',.22,.3,.015,x0,1.34,.06);
          break;
      }
      V34Upgrade.regCol(px,height+h/2,pz,w,h,d,'Col_V43_CampusFixture');
      footprints.push({kind,x:px,z:pz,y:height,w,d});
      if (title) addBoard(sector.chunk,px,height,pz,title);
      return true;
    }
    return false;
  }

  function addBoard(chunk,x,y,z,info) {
    const [, ,title,subtitle,stage] = info;
    V34Upgrade.addSignboard(chunk.group,title,[subtitle],x,y+1.5,z+.072,0,'#213a3b','#ead29e',1.1,.58);
    const canReach = p => Math.abs(p.y-y)<1.2 && Math.hypot(p.x-x,p.z-z)<=1.65 &&
      hasInteractionLineOfSight(x,y+1.45,z+.08,'EXPLORATION_POI',null);
    V34Upgrade.interactables.push({id:'v43_board_'+title,x,y,z,radius:1.65,label:'Đọc biển · '+title,canReach,onUse:()=>{
      if(V40Runtime.canSimulate()&&canReach(GameState.player))showToastSubtitle(title,badgeText[stage],EMBEDDED_IMAGES.an_normal);
    }});
  }

  function pointSegmentDistance(x,z,a,b) {
    const dx=b[0]-a[0], dz=b[1]-a[1];
    const t=Math.max(0,Math.min(1,((x-a[0])*dx+(z-a[1])*dz)/(dx*dx+dz*dz)));
    return Math.hypot(x-a[0]-dx*t,z-a[1]-dz*t);
  }

  function addPaving(x,z,x2,z2,nx,nz,y) {
    const sector = registerSector((x+x2)/2,(z+z2)/2);
    sector.paving.push(x+nx,y,z+nz,x-nx,y,z-nz,x2+nx,y,z2+nz,x2-nx,y,z2-nz);
    const bounds=sector.chunk.boundingBox;
    bounds.expandByPoint(new THREE.Vector3(Math.min(x,x2)-Math.abs(nx),-.12,Math.min(z,z2)-Math.abs(nz)));
    bounds.expandByPoint(new THREE.Vector3(Math.max(x,x2)+Math.abs(nx),y,Math.max(z,z2)+Math.abs(nz)));
  }

  function buildPaths() {
    for (const room of V38World.rooms) routes.push({
      id:room.id, width:1.9,points:[[Math.sign(room.x)*102,room.z+6],[room.x,room.z+6],[room.x,room.z+4.25]]
    });
    for (const route of routes) for(let i=1;i<route.points.length;i++) {
      const [ax,az] = route.points[i-1], [bx,bz] = route.points[i];
      const length = Math.hypot(bx-ax,bz-az), parts = Math.ceil(length/4);
      const nx=(bz-az)*route.width/(2*length), nz=-(bx-ax)*route.width/(2*length);
      for(let j=0;j<parts;j++) {
        const t=j/parts, end=(j+1)/parts;
        const x=ax+(bx-ax)*t, z=az+(bz-az)*t;
        const x2=ax+(bx-ax)*end, z2=az+(bz-az)*end;
        // Outer grass is below grade. Inner paths are flush with the existing paving.
        const y = route.id==='ring' || route.id.startsWith('v38_room_') ? .018 : .047;
        addPaving(x,z,x2,z2,nx,nz,y);
        routeNodes.push({x,y:0,z});
      }
      routeNodes.push({x:bx,y:0,z:bz});
    }
    for(const [x,z] of routes[0].points.slice(0,-1)) addPaving(x,z-1.8,x,z+1.8,1.8,0,.020);
  }

  function buildSectors() {
    const paving = V37BuildTools.materials.get('v43_paving','#a9a58d',.98,0);
    for (const sector of sectors.values()) {
      sector.batch.buildIntoGroup(sector.chunk.group);
      if (sector.paving.length) {
        const geo = new THREE.BufferGeometry();
        const triangles = [], positions=[];
        for(let j=0;j<sector.paving.length;j+=12) {
          const quad=sector.paving.slice(j,j+12);
          const i=positions.length/3;
          positions.push(...quad,...quad.map((v,k)=>k%3===1?-.12:v));
          triangles.push(i,i+1,i+2,i+1,i+3,i+2);
          for (const [a,b] of [[0,2],[2,3],[3,1],[1,0]]) {
            triangles.push(i+a,i+b,i+a+4,i+b,i+b+4,i+a+4);
          }
        }
        geo.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));
        geo.setIndex(triangles);
        geo.computeVertexNormals();
        const mesh = new THREE.Mesh(geo,paving);
        mesh.name = 'CampusPaving';
        mesh.receiveShadow = true;
        sector.chunk.group.add(mesh);
      }
      sector.chunk.boundingBox.expandByScalar(.4);
    }
    WorldChunkStreamer.totalChunkCount = WorldChunkStreamer.chunkOrder.length;
  }

  function eachSector(x,z,d,fn) {
    const min=sectorFor(x-d,z-d), max=sectorFor(x+d,z+d);
    for(let sx=min[0];sx<=max[0];sx++) for(let sz=min[1];sz<=max[1];sz++) fn(gridKey(sx,sz));
  }

  function indexChunks() {
    for (const id of WorldChunkStreamer.chunkOrder) {
      const c=WorldChunkStreamer.chunks[id], bb=c.boundingBox;
      const min=sectorFor(bb?.min.x??c.cx,bb?.min.z??c.cz), max=sectorFor(bb?.max.x??c.cx,bb?.max.z??c.cz);
      for(let x=min[0];x<=max[0];x++) for(let z=min[1];z<=max[1];z++) {
        const key=gridKey(x,z);
        if(!renderCells.has(key))renderCells.set(key,[]);
        renderCells.get(key).push(id);
      }
    }
  }

  function nearbyChunkIds(x,z,d,tx=x,tz=z) {
    const ids = new Set();
    const collect = key => { for (const id of renderCells.get(key)||[]) ids.add(id); };
    eachSector(x,z,d,collect);
    if (tx!==x||tz!==z) eachSector(tx,tz,d,collect);
    return ids;
  }

  function distanceToChunk(c,x,z) {
    const b=c.boundingBox;
    if(!b) return Math.hypot(c.cx-x,c.cz-z);
    return Math.hypot(Math.max(b.min.x-x,x-b.max.x,0),Math.max(b.min.z-z,z-b.max.z,0));
  }

  function trackEvidence(id,point,surface) {
    const stream = WorldChunkStreamer;
    for (let group=surface?.parent;group;group=group.parent) {
      if (stream.chunks[group.name]?.group===group) {
        evidenceOwners.set(id,group.name);
        return;
      }
    }
    const y=point.y>=6?7.2:point.y>=2.5?3.6:0;
    evidenceOwners.set(id,stream.getChunkIdAt(point.x,y,point.z));
  }

  function syncEvidence(chunkId) {
    for (const [id,owner] of evidenceOwners) {
      if (chunkId && owner!==chunkId) continue;
      evidenceMeshes[id].group.visible = !GameState.collected[id] && !!WorldChunkStreamer.chunks[owner]?.loaded;
    }
  }

  function steer(actor,target,speed,dt,radius=.35) {
    const desired = Math.atan2(target.x-actor.x,target.z-actor.z);
    const length = Math.min(Math.hypot(target.x-actor.x,target.z-actor.z),speed*dt);
    if (length<.005) return {...actor,angle:actor.yaw,blocked:false,moved:0};
    const ahead = Math.max(length,Math.min(.68,Math.hypot(target.x-actor.x,target.z-actor.z)));
    function probeAngle(angle,distance) {
      const x = actor.x+Math.sin(angle)*distance, z = actor.z+Math.cos(angle)*distance;
      return {x,z,y:getFloorElevation(x,actor.y,z)};
    }
    const straightClear = V42Campus.directWalk(actor,probeAngle(desired,ahead));
    const angles = straightClear ? [0] : [.50,-.50,.93,-.93,1.32,-1.32];
    let chosen=null, bestScore=-Infinity;
    for (const offset of angles) {
      const angle = desired+offset, near=probeAngle(angle,length);
      const next = V41Campus.playerStep(actor.x,actor.y,actor.z,near.x,near.z,radius,false);
      const moved = Math.hypot(next.x-actor.x,next.z-actor.z);
      if(moved<length*.33) continue;
      const clear = straightClear || V42Campus.directWalk(actor,probeAngle(angle,ahead));
      const score = (clear?2:0)+Math.cos(offset)+
        (offset && Math.sign(offset)===actor._avoidSide ? .20 : 0)+moved/length;
      if(score>bestScore){bestScore=score;chosen={...next,angle,moved,side:Math.sign(offset)};}
    }
    if (chosen?.side) actor._avoidSide = chosen.side;
    if (straightClear) actor._avoidSide = 0;
    return chosen ? {...chosen,blocked:!straightClear} :
      {x:actor.x,y:actor.y,z:actor.z,angle:actor.yaw,blocked:true,moved:0};
  }

  function init() {
    scene.updateMatrixWorld(true);
    scene.traverse(o=>{
      if (o.isMesh && /^(World\/|V34Batch_|Batched_|V37Batch_)/.test(o.name)) floorMeshes.push(o);
    });
    buildPaths();
    for (const b of boards) fixture('board',b[0],b[1],b);
    for (const [type,x,z] of fixtures) fixture(type,x,z);
    for (const r of V38World.rooms) {
      fixture('bench',r.x-2.5,r.z+5.8);
      fixture('bin',r.x+2.75,r.z+5.85);
      fixture('planter',r.x+2.5,r.z+7.05);
    }
    floorMeshes.length=0;
    buildSectors();
    indexChunks();
  }

  function journal() {
    return '<section class="p-3 rounded-xl bg-slate-900"><strong>Đường nội bộ trường</strong><p>Từ sân chính qua cổng phụ Nam đến thư viện và hành chính. Vành đai nối tám phòng thực hành. Lối Bắc ở bờ Tây hồ nối về quảng trường, sân thể chất và CLB nhiếp ảnh. Hai cổng tắt Tây/Đông mở theo tiến trình hồ sơ.</p></section>';
  }

  return {init,journal,routes,routeNodes,footprints,nearbyChunkIds,distanceToChunk,trackEvidence,syncEvidence,steer};
})();
