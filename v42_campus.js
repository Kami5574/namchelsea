/* Geometry-derived collision, support surfaces and navigation for the preserved campus. */
window.V42Campus = (() => {
  const cutFenceIds = new Set([168, 169, 172]);
  const cutFenceTags = new Set(['Col_Fence_SouthL', 'Col_Fence_SouthR', 'Col_Fence_East',
    'Col_RearGarden_Fence_West', 'Col_RearGarden_Fence_East', 'Col_RearGarden_Fence_North']);
  const packedSolids = [];
  const radius = 0.35;
  const candidateBoxes = [];
  const transientEdges = new Map();
  const changingEdges = new Map();
  const liveResults = new Map();
  const navCells = new Map();
  const navCellWidth = 6;
  const navCellKey = (x,z) => x + ',' + z;
  const edgeKey = (a, b) => a < b ? a + ':' + b : b + ':' + a;
  let lastSimulationTime = 0;

  function relocateBackdrop(positions) {
    // The V20 street facade was scenery outside the original wall at z=-22.
    // The larger campus expanded across it. Move the complete row past the new wall.
    for (let i = 53456; i < 54536; i++) positions[i * 3 + 2] -= 96;
  }

  function cutPackedTriangle(triangle, firstIndex) {
    return cutFenceIds.has(Math.floor(triangle / 12)) || (firstIndex >= 46816 && firstIndex < 46888);
  }

  function readPackedSolids(positions, indices, keptFaces) {
    for (let start = 0; start + 24 <= positions.length / 3; start += 4) {
      const triangle = start * 1.5;
      // The original exporter packs box faces in six groups of four vertices.
      // Other primitives and faces removed at passages are left to authored collision.
      let fullBox = true;
      for (let face = 0; face < 6 && fullBox; face++) {
        const offset = triangle + face * 6;
        const first = start + face * 4;
        fullBox = keptFaces[offset / 3] && keptFaces[offset / 3 + 1] &&
          indices[offset] === first && indices[offset + 1] === first + 1 &&
          indices[offset + 2] === first + 2 && indices[offset + 3] === first &&
          indices[offset + 4] === first + 2 && indices[offset + 5] === first + 3;
      }
      if (!fullBox) continue;
      const min = [Infinity, Infinity, Infinity], max = [-Infinity, -Infinity, -Infinity];
      for (let i = start * 3; i < (start + 24) * 3; i++) {
        const k = i % 3;
        min[k] = Math.min(min[k], positions[i]);
        max[k] = Math.max(max[k], positions[i]);
      }
      const [w, h, d] = max.map((v, k) => v - min[k]);
      if (h < .42 || Math.min(w, d) < .075 || (h < 1.2 && Math.min(w, d) < .34)) continue;
      const mid = min.map((v, k) => (v + max[k]) / 2);
      if (Math.abs(mid[2]) > 125) continue;
      // A true solid has six distinct planes and every corner of every face at the box bounds.
      const planes = new Set();
      for (let face = 0; face < 6; face++) {
        for (let axis = 0; axis < 3; axis++) {
          const values = [0, 1, 2, 3].map(i => positions[(start + face * 4 + i) * 3 + axis]);
          if (values.every(v => Math.abs(v - values[0]) < .001)) {
            const fillsFace = [0, 1, 2].filter(k => k !== axis).every(k => {
              const corners = [0, 1, 2, 3].map(i => positions[(start + face * 4 + i) * 3 + k]);
              return Math.abs(Math.min(...corners) - min[k]) < .001 &&
                Math.abs(Math.max(...corners) - max[k]) < .001 &&
                corners.every(v => Math.abs(v - min[k]) < .001 || Math.abs(v - max[k]) < .001);
            });
            if (!fillsFace) continue;
            if (Math.abs(values[0] - min[axis]) < .001) planes.add(axis * 2);
            if (Math.abs(values[0] - max[axis]) < .001) planes.add(axis * 2 + 1);
          }
        }
      }
      if (planes.size !== 6) continue;
      // Do not reintroduce legacy fence into a deliberately open connector.
      if ((Math.abs(mid[2] - 42) < .8 && w > 4) ||
          ((Math.abs(mid[0] + 24.8) < .8 || Math.abs(mid[0] - 25.3) < .8) && d > 4) ||
          DOORS_CONFIG.some(door => Math.abs(door.x - mid[0]) < .65 &&
            Math.abs(door.z - mid[2]) < .65 && Math.abs(door.y - mid[1]) < .8)) continue;
      packedSolids.push({
        group: 'Col_Wall_V42_Packed_' + start,
        minX: min[0], minY: min[1], minZ: min[2],
        maxX: max[0], maxY: max[1], maxZ: max[2]
      });
      start += 20;
    }
  }

  function bindArchitecture() {
    const { Batch, materials } = V37BuildTools;
    const batch = new Batch();
    const { mats } = materials;
    const group = new THREE.Group();
    group.name = 'CampusInternalFence';
    for (const b of COLLISION_BOXES.filter(b => cutFenceTags.has(b.group))) {
      const w = b.maxX - b.minX, d = b.maxZ - b.minZ, h = b.maxY - b.minY;
      const x = (b.minX + b.maxX) / 2, z = (b.minZ + b.maxZ) / 2;
      batch.addBox('wallOchre', mats.wallOchre, w, h - .08, d, x, b.minY + (h - .08) / 2, z);
      batch.addBox('trimCream', mats.trimCream, w, .08, d, x, b.maxY - .04, z);
    }
    batch.buildIntoGroup(group);
    scene.add(group);
    const covered = (b, c) => b.minX >= c.minX - .07 && b.maxX <= c.maxX + .07 &&
      b.minZ >= c.minZ - .07 && b.maxZ <= c.maxZ + .07 &&
      b.minY >= c.minY - .13 && b.maxY <= c.maxY + .13;
    let added = 0;
    for (const b of packedSolids) {
      if (!COLLISION_BOXES.some(c => covered(b, c))) {
        COLLISION_BOXES.push(b);
        added++;
      }
    }
    return added;
  }

  function snapMesh(mesh, point, surfaces, skip, evidenceId) {
    const bounds = new THREE.Box3();
    mesh.updateWorldMatrix(true, true);
    mesh.traverse(o => {
      if (!o.isMesh || o === skip) return;
      o.geometry.computeBoundingBox();
      bounds.union(o.geometry.boundingBox.clone().applyMatrix4(o.matrixWorld));
    });
    if (bounds.isEmpty()) return null;
    const ray = new THREE.Raycaster(new THREE.Vector3(point.x, point.y + .24, point.z),
      new THREE.Vector3(0, -1, 0), 0, .74);
    let hit = ray.intersectObjects(surfaces, false).find(h => h.face?.normal.y > .78);
    if (!hit) return null;
    // Use the footprint of the cargo, not just its origin. Keep the original
    // shelf/table and look for a nearby fully supported placement on it.
    const offsets = [-1,1].flatMap(sx=>[-1,1].map(sz=>[
      (sx<0?bounds.min.x:bounds.max.x)-point.x,
      (sz<0?bounds.min.z:bounds.max.z)-point.z
    ]));
    const neighbors = [[0,0],[.12,0],[-.12,0],[0,.12],[0,-.12],[.23,0],[-.23,0],[0,.23],[0,-.23]];
    const originalHeight = hit.point.y;
    for (const [dx,dz] of neighbors) {
      ray.ray.origin.set(point.x+dx,originalHeight+.14,point.z+dz);
      const center = ray.intersectObject(hit.object,false).find(h=>h.face?.normal.y>.78&&Math.abs(h.point.y-originalHeight)<.04);
      if (!center) continue;
      const supported = offsets.every(([ox,oz])=>{
        ray.ray.origin.set(point.x+dx+ox,originalHeight+.14,point.z+dz+oz);
        return ray.intersectObject(hit.object,false).some(h=>h.face?.normal.y>.78&&Math.abs(h.point.y-originalHeight)<.04);
      });
      if (!supported) continue;
      const boxes = CollisionGridV32.queryAABB(bounds.min.x+dx,bounds.max.x+dx,bounds.min.z+dz,bounds.max.z+dz,[]);
      if (boxes.some(b=>b.minY<originalHeight+.17&&b.maxY>originalHeight+.11&&
        b.maxX>bounds.min.x+dx&&b.minX<bounds.max.x+dx&&b.maxZ>bounds.min.z+dz&&b.minZ<bounds.max.z+dz)) continue;
      point.x += dx;
      point.z += dz;
      mesh.position.x += dx;
      mesh.position.z += dz;
      hit=center;
      break;
    }
    mesh.position.y += hit.point.y + .006 - bounds.min.y;
    point.y = mesh.position.y;
    if(evidenceId) V43Campus.trackEvidence(evidenceId,point,hit.object);
    return hit.point.y;
  }

  function snapLegacyItems() {
    const surfaces = [];
    scene.updateMatrixWorld(true);
    scene.traverse(o => {
      if (o.isMesh && /^(World\/|V34Batch_|Batched_|V37Batch_)/.test(o.name)) surfaces.push(o);
    });
    const v32Items = new Set(Object.values(V32Overhaul.evidenceMeshes));
    for (const group of Object.values(V32Overhaul.chunkGroups)) {
      group.traverse(o => {
        if (o.isMesh && o.geometry.type === 'BoxGeometry' && !v32Items.has(o)) surfaces.push(o);
      });
    }
    const results = {};
    for (const item of EVIDENCE_DB) {
      const {group, beacon} = evidenceMeshes[item.id];
      results[item.id] = snapMesh(group, item.pos, surfaces, beacon, item.id);
    }
    for (const item of WORLD_PICKUP_ITEMS_DB) {
      results[item.id] = snapMesh(TrapAndItemSystem.pickupMeshes[item.id], item.pos, surfaces);
    }
    for (const item of V32_EVIDENCE_ITEMS) {
      const mesh = V32Overhaul.evidenceMeshes[item.id];
      if (mesh) results[item.id] = snapMesh(mesh, item, surfaces);
      const interaction = V32Overhaul.interactables.find(p=>p.id==='ev_'+item.id);
      if (interaction) { interaction.x=item.x; interaction.z=item.z; }
    }
    return results;
  }

  function staticWalkable(a, b = a) {
    const d = Math.hypot(b.x - a.x, b.z - a.z);
    const count = Math.max(1, Math.ceil(d / .24));
    CollisionGridV32.queryAABB(Math.min(a.x, b.x) - radius, Math.max(a.x, b.x) + radius,
      Math.min(a.z, b.z) - radius, Math.max(a.z, b.z) + radius, candidateBoxes);
    let y = a.y;
    for (let i = 0; i <= count; i++) {
      const t = i / count;
      const x = a.x + (b.x - a.x) * t, z = a.z + (b.z - a.z) * t;
      const elevation = getFloorElevation(x, y, z);
      if (V41Campus.limitCoordinate(x, radius) !== x || V41Campus.limitCoordinate(z, radius) !== z ||
          V41Campus.inLakeBasin(x,elevation,z) ||
          Math.abs(elevation - y) > (i === 0 ? .15 : .33)) return false;
      y = elevation;
      for (const box of candidateBoxes) {
        if (!box.dynamicDoor && checkCircleBoxCollision3D(x, y, z, radius, 1.72, box)) return false;
      }
    }
    return Math.abs(y - b.y) < .16;
  }

  function regenerateNavigation() {
    const nodes = NAV_GRAPH_NODES;
    for (const n of nodes) {
      const elevation = getFloorElevation(n.x, n.y, n.z);
      if (Math.abs(elevation - n.y) < .7) n.y = elevation;
      n.v40Blocked = !staticWalkable(n);
    }
    for (const n of nodes) {
      n.neighbors = [...new Set(n.neighbors)].filter(id => {
        const next = nodes[id];
        return next && !n.v40Blocked && !next.v40Blocked && staticWalkable(n, next);
      });
    }

    // Stable authored IDs remain valid for scripted patrols and old saves.
    // A finer lattice covers intersections and the four room interiors.
    function add(x, y, z) {
      const point = {x, y, z};
      if (!staticWalkable(point)) return;
      if (nodes.some(n => !n.v40Blocked && Math.abs(n.y - y) < .25 && Math.hypot(n.x - x, n.z - z) < .65)) return;
      nodes.push({id: nodes.length, ...point, neighbors: []});
    }
    for (let x = -34; x <= 26; x += 1.8) {
      for (let z = -23; z <= 18; z += 1.8) {
        add(x, 0, z);
        if (z >= -6 && Math.abs(x) < 20.8) for (const y of [3.6, 7.2]) add(x, y, z);
      }
    }
    for (const b of V40World.buildings) {
      for (let x = -8; x <= 8; x += 1.5) for (let z = -9; z <= 9; z += 1.5) add(b.x + x, 0, b.z + z);
      for (const [x, z] of b.walkway) add(x, 0, z);
    }
    for (let x = -88; x <= 88; x += 4) for (let z = -78; z <= 98; z += 4) add(x, 0, z);
    for (const p of V43Campus.routeNodes) add(p.x,p.y,p.z);
    for (const n of nodes) {
      if (n.v40Blocked) continue;
      const cx = Math.floor(n.x / navCellWidth), cz = Math.floor(n.z / navCellWidth);
      for (let dx = -1; dx <= 1; dx++) for (let dz = -1; dz <= 1; dz++) {
        for (const m of navCells.get(navCellKey(cx + dx, cz + dz)) || []) {
          const distance = Math.hypot(n.x - m.x, n.z - m.z);
          if (distance > 5.95 || Math.abs(n.y - m.y) > .3 || n.neighbors.includes(m.id)) continue;
          if (!staticWalkable(m, n) || !staticWalkable(n, m)) continue;
          n.neighbors.push(m.id);
          m.neighbors.push(n.id);
        }
      }
      const k = navCellKey(cx, cz);
      if (!navCells.has(k)) navCells.set(k, []);
      navCells.get(k).push(n);
    }
    _bfsPathCache.clear();
  }

  function directWalk(a, b, maxDistance = 9) {
    const distance = Math.hypot(b.x - a.x, b.z - a.z);
    if (distance > maxDistance) return false;
    const count = Math.max(1, Math.ceil(distance / .27));
    let y = a.y;
    for (let i = 0; i <= count; i++) {
      const t = i / count;
      const x = a.x + (b.x - a.x) * t, z = a.z + (b.z - a.z) * t;
      if (V41Campus.inLakeBasin(x,y,z)) return false;
      const next = resolveCharacterCollision(x, z, radius, false, y);
      if (Math.hypot(next.x - x, next.z - z) > .005 ||
          Math.abs(next.y - y) > (i === 0 ? .16 : .38)) return false;
      y = next.y;
    }
    return Math.abs(y - b.y) < .17;
  }

  function stepToward(a, b) {
    if (directWalk(a, b)) return b;
    const closest = p => {
      const nearby=[];
      for(let x=Math.floor((p.x-10)/navCellWidth);x<=Math.floor((p.x+10)/navCellWidth);x++){
        for(let z=Math.floor((p.z-10)/navCellWidth);z<=Math.floor((p.z+10)/navCellWidth);z++){
          for(const n of navCells.get(navCellKey(x,z))||[]) nearby.push(n);
        }
      }
      return nearby.filter(n => n.neighbors.length &&
      Math.abs(n.y - p.y) < 1.3 && Math.abs(n.x - p.x) < 10 && Math.abs(n.z - p.z) < 10)
      .map(n => ({n, d: Math.hypot(n.x - p.x, n.z - p.z) + Math.abs(n.y - p.y) * 2}))
      .sort((l, r) => l.d - r.d).slice(0, 22).map(v => v.n);
    };
    function connect(candidates, reachable) {
      const links=[];
      for(const node of candidates) {
        if (reachable(node)) links.push(node);
        if (links.length===4) break;
      }
      return links;
    }
    const starts = connect(closest(a), n=>directWalk(a,n)).map(node=>({node,cost:navDistance(a,node)}));
    const nearestGoals = closest(b);
    const goals = connect(nearestGoals,n=>directWalk(n,b)).map(node=>({node,cost:navDistance(node,b)}));
    // A noise can originate in an obstacle. Approach the nearest reachable node in that case.
    if (!goals.length) {
      for(const node of nearestGoals.slice(0,4))goals.push({node,cost:navDistance(node,b)*3});
    }
    const path=findNavRoute(starts,goals);
    for(let i=Math.min(path.length-1,3);i>=0;i--) {
      const next=NAV_GRAPH_NODES[path[i]];
      if (Math.hypot(next.x-a.x,next.z-a.z)<=.10) continue;
      // Skip close waypoints on one clear corridor. Keep explicit steps across floors.
      if (i>1 && Math.abs(next.y-a.y)>.23) continue;
      if (i>0 && !directWalk(a,next,6.5)) continue;
      return i===0 ? next : {...next,edge:[path[i-1],next.id]};
    }
    return {...a, waiting:true};
  }

  function tick(dt) { lastSimulationTime += dt; }

  function forgetBlockedStep(step) {
    if (!step?.edge) return;
    transientEdges.set(edgeKey(...step.edge), lastSimulationTime + 3.5);
    _bfsPathCache.clear();
  }

  function edgeAllowed(a, b) {
    const key = edgeKey(a, b);
    const expires = transientEdges.get(key);
    if (expires > lastSimulationTime) return false;
    if (expires !== undefined) transientEdges.delete(key);
    if (!V39Systems.edgeAllowed(a, b)) return false;
    const from = NAV_GRAPH_NODES[a], to = NAV_GRAPH_NODES[b];
    let changes = changingEdges.get(key);
    if (changes === undefined) {
      const regions = [
        ...DOORS_CONFIG.map(d => [d.x, d.z, d.width / 2 + radius, d.width / 2 + radius]),
        ...HIDING_LOCKERS.map(l => [l.x, l.z, 1, 1]),
        ...V39Systems.gates.map(g => [g.x, g.z, .6, 2.5]),
        ...V40World.buildings.map(r => [r.x, r.z - 7, 1.7, .6]),
        [-110, -84, 1.8, .7], [-10, 80, .65, 2.4], [15, 80, .65, 2.4]
      ];
      changes = regions.some(([x, z, w, d]) =>
        Math.min(from.x, to.x) < x + w && Math.max(from.x, to.x) > x - w &&
        Math.min(from.z, to.z) < z + d && Math.max(from.z, to.z) > z - d);
      changingEdges.set(key, changes);
    }
    if (!changes) return true;
    const direction = a + ':' + b;
    const cached = liveResults.get(direction);
    if (cached && cached.until >= lastSimulationTime) return cached.clear;
    const clear = directWalk(from, to, Infinity);
    liveResults.set(direction, {clear, until:lastSimulationTime + .22});
    return clear;
  }

  function invalidateDoorPaths() {
    liveResults.clear();
    _bfsPathCache.clear();
  }

  function init() {
    const generated = bindArchitecture();
    CollisionGridV32.rebuildFrom(COLLISION_BOXES);
    _cachedStructuralBarriers = null;
    const items = snapLegacyItems();
    V43Campus.init();
    regenerateNavigation();
    return {generated, items};
  }

  return {cutPackedTriangle, relocateBackdrop, readPackedSolids, init, directWalk, staticWalkable,
    stepToward, tick, forgetBlockedStep, edgeAllowed, invalidateDoorPaths};
})();
