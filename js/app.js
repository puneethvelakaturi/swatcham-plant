/* =======================================================================
   Swatcham Beverages — plant digital layout
   Floor plan traced (schematic) from the printed site layout, doc SBPL/PDM/Layout
   ======================================================================= */
const uid = p => p + '-' + Math.random().toString(36).slice(2,8);
const esc = s => String(s==null?'':s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

/* ---------- zones (viewBox 0 0 780 1240) ---------- */
const ZONES = [
  {id:'compressor',n:'Compressor Area',x:55,y:20,w:195,h:125,k:'utility'},
  {id:'cooling',n:'Cooling Tower',x:8,y:35,w:40,h:125,k:'utility'},
  {id:'store',n:'Store Area',x:285,y:15,w:62,h:46,k:'support'},
  {id:'cip',n:'CIP',x:378,y:28,w:38,h:40,k:'process'},
  {id:'psf',n:'PSF',x:430,y:38,w:80,h:78,k:'water'},
  {id:'acf',n:'ACF',x:528,y:22,w:62,h:94,k:'water'},
  {id:'blow',n:'Blow Moulding',x:203,y:145,w:88,h:66,k:'process'},
  {id:'microlab',n:'Micro Lab',x:295,y:133,w:56,h:32,k:'lab'},
  {id:'shelf',n:'Shelf Life Room',x:353,y:133,w:62,h:32,k:'lab'},
  {id:'chemlab',n:'Chemical Lab',x:295,y:172,w:86,h:32,k:'lab'},
  {id:'wtp',n:'Water Treatment / Batching Room',x:410,y:132,w:216,h:164,k:'water'},
  {id:'handwash',n:'Handwash',x:254,y:212,w:22,h:48,k:'support'},
  {id:'filler',n:'Filler Room',x:203,y:264,w:72,h:66,k:'process'},
  {id:'fg',n:'FG Storage Area',x:443,y:340,w:112,h:620,k:'storage'},
  {id:'magazine',n:'Magazine Floor for PM',x:563,y:330,w:60,h:486,k:'storage'},
  {id:'warehouse',n:'Warehouse',x:638,y:195,w:60,h:680,k:'storage'},
  {id:'office',n:'Office Room',x:224,y:955,w:56,h:92,k:'support'},
  {id:'panel',n:'Electric Panel',x:328,y:1030,w:82,h:20,k:'utility'},
  {id:'lp1',n:'Loading Point 1',x:464,y:1032,w:82,h:24,k:'logistics'},
  {id:'lp2',n:'Loading Point 2',x:610,y:852,w:20,h:56,k:'logistics'},
  {id:'entrance',n:'Entrance',x:583,y:1046,w:40,h:18,k:'logistics'},
  {id:'security',n:'Security Cabin',x:718,y:1052,w:58,h:26,k:'support'},
  {id:'maingate',n:'Main Gate',x:748,y:1090,w:28,h:56,k:'logistics'},
  {id:'parking',n:'Vehicle Parking',x:648,y:1142,w:32,h:58,k:'logistics'},
  {id:'rawwater',n:'Raw Water Tanks',x:702,y:1138,w:74,h:84,k:'water'},
  {id:'yard',n:'Yard',x:0,y:0,w:0,h:0,k:'logistics'}
];
const ZK = {utility:'#e3efe7',process:'#e6eefa',water:'#e2f0f7',lab:'#eceefa',storage:'#fbeadb',support:'#f1f3f5',logistics:'#eef2f4'};
const ZS = {utility:'var(--util)',process:'var(--line)',water:'var(--water)',lab:'var(--lab)',storage:'var(--store)',support:'var(--ink-3)',logistics:'var(--ink-2)'};
const zoneName = id => (ZONES.find(z=>z.id===id)||{n:'—'}).n;

/* ---------- seed process ---------- */
const SEED_STAGES = [
  ['s1','Raw water intake','Borewells & raw water storage'],
  ['s2','Water treatment','PSF · ACF · RO · UV'],
  ['s3','Batching & CIP','Mixing, FG tank, cleaning'],
  ['s4','Preform to bottle','Blow moulding & compressed air'],
  ['s5','Filling & capping','L1 120 BPM · L2 240 BPM'],
  ['s6','Primary date coding','Batch & date print on bottle'],
  ['s7','Light inspection','Foreign particle / fill level check'],
  ['s8','Labelling','Wrap & label application'],
  ['s9','Final light inspection','Last look before packing'],
  ['s10','Secondary date coding','Print on pack'],
  ['s11','Shrink wrapping','Bundle & blister wrap'],
  ['s12','Palletising','Stack & strap'],
  ['s13','Storage & dispatch','FG storage, warehouse, loading']
];
// tag, name, stage, zone, line, detail, status, x, y
const SEED_MACHINES = [
  ['BW-01','Borewell 1','s1','yard','Utility','Raw water source','Running',112,212],
  ['BW-03','Borewell 3','s1','yard','Utility','Raw water source','Running',252,1080],
  ['BW-05','Borewell 5','s1','yard','Utility','Raw water source','Running',645,200],
  ['RWT-01','Raw water tanks','s1','rawwater','Utility','Collection + forward tank','Running',740,1178],
  ['PSF-01','Pressure sand filter','s2','psf','Utility','Suspended solids removal','Running',470,78],
  ['ACF-01','Activated carbon filter','s2','acf','Utility','Chlorine / odour removal','Running',558,68],
  ['RO-01','RO plant','s2','wtp','Utility','Permeate to RO water tank','Running',516,232],
  ['UV-01','UV steriliser','s2','wtp','Utility','Post-treatment disinfection','Running',552,255],
  ['HWT-01','Hot water tank','s2','wtp','Utility','Sanitisation loop','Running',596,255],
  ['MT-01','Mixing tank','s3','wtp','Common','Batch preparation','Running',498,205],
  ['FGT-01','FG tank','s3','wtp','Common','Treated water hold tank','Running',438,165],
  ['CIP-01','CIP system','s3','cip','Common','Clean-in-place skid','Idle',396,48],
  ['AC-01','Air compressor 40 bar','s4','compressor','Common','High pressure for blowing','Running',110,80],
  ['AC-02','Air compressor 30 bar','s4','compressor','Common','Utility air','Running',172,80],
  ['BM-01','Blow moulding M/C 1','s4','blow','L1','Alwind Jet, 1200 bottles/hr','Running',222,170],
  ['BM-02','Blow moulding M/C 2','s4','blow','L2','Alwind Jet, 1200 bottles/hr','Running',264,170],
  ['FL-01','Filler L1','s5','filler','L1','Hilden rinser-filler-capper, 120 BPM','Running',222,296],
  ['FL-02','Filler L2','s5','filler','L2','Hilden rinser-filler-capper, 240 BPM','Running',256,296],
  ['DC-01','Primary date coder L1','s6','fg','L1','Bottle neck / shoulder print','Running',163,420],
  ['DC-02','Primary date coder L2','s6','fg','L2','Bottle neck / shoulder print','Running',324,412],
  ['LI-01','Light inspection station','s7','fg','L2','Manual backlit inspection','Running',330,477],
  ['LB-01','Labeller L1','s8','fg','L1','Hilden, 120 BPM','Running',195,660],
  ['LB-02','Labeller L2','s8','fg','L2','Hilden','Running',315,665],
  ['FLI-01','Final light inspection','s9','fg','L1','Manual backlit inspection','Running',322,745],
  ['SDC-01','Secondary date coder L2','s10','fg','L2','Print on shrink pack','Running',400,527],
  ['SDC-02','Secondary date coder L1','s10','fg','L1','Print on shrink pack','Running',394,812],
  ['SW-01','Shrink wrapper L2','s11','fg','L2','Bundle + blister wrap','Running',352,585],
  ['SW-02','Shrink wrapper L1','s11','fg','L1','Bundle wrap','Running',366,842],
  ['PL-01','Palletiser L2','s12','fg','L2','Stacking point','Running',388,497],
  ['PL-02','Palletiser L1','s12','fg','L1','Stacking point','Running',452,802],
  ['WH-01','Warehouse racking','s13','warehouse','Common','FG holding','Running',666,500],
  ['LP-01','Loading point 1','s13','lp1','Common','Dispatch bay','Running',504,1044],
  ['LP-02','Loading point 2','s13','lp2','Common','Dispatch bay','Running',619,878]
];
const DAYS = ['Mon','Tue','Wed','Thu','Fri','Sat','Sun'];
const SHIFTS = ['Morning','Evening','Night','General'];
const SEED_ROLES = [
  ['Line 1 Operator','L1','Runs blow moulding + filler on L1'],
  ['Line 2 Operator','L2','Runs blow moulding + filler on L2'],
  ['QC Inspector','Common','Light inspection, micro lab and chemical lab checks'],
  ['Maintenance Technician','Common','Breakdown and preventive maintenance across both lines'],
  ['Shift Supervisor','Common','Oversees the shift and signs off checklists']
];
const SEED_TASKS = [
  ['No camera on the L1 labeller','Label skew and missing labels are only caught at final inspection. Camera + reject logic needed.','Feature','P1','s8','Backlog'],
  ['Fill level rejects not recorded','Operators pull short-fill bottles by hand but nothing is logged, so we cannot trend it by shift.','Issue','P1','s7','Backlog'],
  ['Train new operators on CIP sequence','Walk the batch room using this layout: valve sequence, contact time, rinse verification.','Training','P2','s3','In progress'],
  ['Cover Loading Point 1 for dispatch proof','Camera facing the bay so pallet counts can be checked against the invoice.','Feature','P2','s13','Backlog']
];

/* ---------- state ---------- */
let state = null, placing = null, selected = null, saveTimer = null;

function seed(){
  return {
    stages: SEED_STAGES.map((s,i)=>({id:s[0],name:s[1],note:s[2],order:i})),
    machines: SEED_MACHINES.map(m=>({
      id:uid('m'),tag:m[0],name:m[1],stage:m[2],zone:m[3],line:m[4],detail:m[5],
      status:m[6],x:m[7],y:m[8],notes:''
    })),
    cameras: [],
    tasks: SEED_TASKS.map(t=>({
      id:uid('t'),title:t[0],detail:t[1],type:t[2],pri:t[3],stage:t[4],status:t[5],
      owner:'',created:new Date().toISOString().slice(0,10)
    })),
    roles: SEED_ROLES.map(r=>({id:uid('r'),name:r[0],line:r[1],note:r[2]})),
    assignments: [],
    pestFlags: {},
    rev: 1
  };
}
async function load(){
  try{
    const remote = await DB.loadAll();
    state = remote || seed();
    if(!remote) await DB.saveAll(state);          // first run: publish the seed
  }catch(e){
    console.error('Load failed', e);
    state = seed();
    setDot('err','Not connected');
  }
  if(!state.stages || !state.stages.length) state = seed();
  state.pestFlags = state.pestFlags || {};
  state.roles = state.roles || [];
  state.assignments = state.assignments || [];
}
function save(){
  setDot('pending','Saving');
  clearTimeout(saveTimer);
  saveTimer = setTimeout(async ()=>{
    try{ await DB.saveAll(state); setDot('', DB.mode==='supabase' ? 'Saved to database' : 'Saved on this device'); }
    catch(e){ console.error('Save failed', e); setDot('err','Not saved'); }
  }, 450);
}
function setDot(cls,txt){
  const d = document.getElementById('saveDot');
  d.className = 'savedot ' + cls;
  d.lastElementChild.textContent = txt;
}

/* ---------- helpers ---------- */
const stagesSorted = () => [...state.stages].sort((a,b)=>a.order-b.order);
const stageName = id => (state.stages.find(s=>s.id===id)||{name:'Unassigned'}).name;
const stageIndex = id => stagesSorted().findIndex(s=>s.id===id) + 1;
const machinesOf = sid => state.machines.filter(m=>m.stage===sid);
const camsOfMachine = mid => state.cameras.filter(c=>c.machine===mid);
const openTasks = () => state.tasks.filter(t=>t.status!=='Done');
const roleName = id => (state.roles.find(r=>r.id===id)||{name:'Unassigned role'}).name;
const assignmentsOf = (day,shift) => state.assignments.filter(a=>a.day===day && a.shift===shift);
function coverageGaps(){
  return stagesSorted().filter(s=>{
    const ms = machinesOf(s.id).map(m=>m.id);
    return !state.cameras.some(c => c.stage===s.id || ms.includes(c.machine));
  });
}

/* ---------- view routing ---------- */
let current = 'overview';
document.querySelectorAll('nav button').forEach(b=>{
  b.addEventListener('click',()=>{
    current = b.dataset.view; placing = null;
    document.querySelectorAll('nav button').forEach(x=>x.setAttribute('aria-selected', String(x===b)));
    render();
  });
});
function render(){
  const v = document.getElementById('view');
  v.innerHTML = ({overview:vOverview,floor:vFloor,process:vProcess,cameras:vCameras,pest:vPest,tasks:vTasks,workforce:vWorkforce})[current]();
  document.getElementById('revStamp').textContent = 'R' + String(state.rev||1).padStart(2,'0');
  if(current==='floor') wireFloor();
  if(current==='pest') wirePest();
  v.querySelectorAll('[data-act]').forEach(el=>el.addEventListener('click',onAct));
  v.querySelectorAll('[data-change]').forEach(el=>el.addEventListener('change',onChange));
}

/* =========================== OVERVIEW =========================== */
function vOverview(){
  const gaps = coverageGaps();
  const open = openTasks();
  const p01 = open.filter(t=>t.pri==='P0'||t.pri==='P1').length;
  const inst = state.cameras.filter(c=>c.status==='Installed').length;
  return `
  <div class="panel">
    <div class="stats">
      <div class="stat"><span class="k">Machines mapped</span><span class="v">${state.machines.length}</span></div>
      <div class="stat"><span class="k">Cameras</span><span class="v">${inst}<small> / ${state.cameras.length} incl. planned</small></span></div>
      <div class="stat"><span class="k">Process stages</span><span class="v">${state.stages.length}</span></div>
      <div class="stat"><span class="k">Open work</span><span class="v">${open.length}<small> · ${p01} urgent</small></span></div>
      <div class="stat"><span class="k">Stages without a camera</span><span class="v" style="color:${gaps.length?'var(--alarm)':'var(--util)'}">${gaps.length}</span></div>
    </div>
  </div>

  <div class="cols" style="margin-top:14px">
    <div class="mini">
      <h3>Camera coverage gaps</h3>
      ${gaps.length ? '<ul>'+gaps.map(s=>`<li><span class="tag" style="color:var(--alarm)">${String(stageIndex(s.id)).padStart(2,'0')}</span><span><strong>${esc(s.name)}</strong><br><span class="hint">${machinesOf(s.id).length} machine(s), no camera assigned</span></span></li>`).join('')+'</ul>'
        : '<div class="empty"><strong>Every stage is covered</strong>Nice. Keep the camera list updated as you install.</div>'}
    </div>
    <div class="mini">
      <h3>Next up</h3>
      ${open.length ? '<ul>'+open.slice().sort((a,b)=>a.pri.localeCompare(b.pri)).slice(0,7).map(t=>`<li><span class="pri ${t.pri}">${t.pri}</span><span><strong>${esc(t.title)}</strong><br><span class="hint">${esc(t.type)} · ${esc(t.stage?stageName(t.stage):'Plant-wide')} · ${esc(t.status)}</span></span></li>`).join('')+'</ul>'
        : '<div class="empty"><strong>Nothing open</strong>Add work from the To-do tab.</div>'}
    </div>
  </div>

  <div class="panel">
    <div class="panel-head"><h2>How to use this</h2></div>
    <div class="panel-body hint" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(230px,1fr));gap:14px">
      <div><strong style="font-family:var(--disp);text-transform:uppercase;font-size:15px;color:var(--ink)">Floor plan</strong><br>Drag any machine or camera pin to its real position. Use <em>Place on plan</em> to drop a new one exactly where it stands.</div>
      <div><strong style="font-family:var(--disp);text-transform:uppercase;font-size:15px;color:var(--ink)">Process line</strong><br>The stages run in order, borewell to dispatch. Add a machine into any stage, or insert a new stage between two.</div>
      <div><strong style="font-family:var(--disp);text-transform:uppercase;font-size:15px;color:var(--ink)">Cameras</strong><br>Attach each camera to a machine and write down what it is watching — that becomes the training brief.</div>
      <div><strong style="font-family:var(--disp);text-transform:uppercase;font-size:15px;color:var(--ink)">To-do</strong><br>Every issue or feature links back to a stage, so a gap on the plan turns into a piece of work.</div>
    </div>
  </div>`;
}

/* =========================== FLOOR PLAN =========================== */
function vFloor(){
  const zoneRects = ZONES.filter(z=>z.w>0).map(z=>{
    const fs = Math.max(9, Math.min(15, z.w/Math.max(6,z.n.length)*1.9));
    const vert = z.h > z.w*1.8;
    return `<g>
      <rect class="zoneRect" x="${z.x}" y="${z.y}" width="${z.w}" height="${z.h}" fill="${ZK[z.k]}"/>
      <text class="zoneLabel" font-size="${vert?Math.min(14,z.w*.42):fs}"
        x="${z.x+z.w/2}" y="${z.y+z.h/2}" text-anchor="middle" dominant-baseline="middle"
        ${vert?`transform="rotate(-90 ${z.x+z.w/2} ${z.y+z.h/2})"`:''}>${esc(z.n)}</text>
    </g>`;
  }).join('');

  const pins = state.machines.map(m=>{
    const c = m.line==='L1'?'var(--line)':m.line==='L2'?'var(--water)':'var(--util)';
    const down = m.status==='Down', planned = m.status==='Planned';
    return `<g class="pin" data-pin="machine" data-id="${m.id}" transform="translate(${m.x},${m.y})" tabindex="0">
      ${selected===m.id?'<circle class="selected-ring" r="15"/>':''}
      <rect x="-9" y="-9" width="18" height="18" rx="2" fill="${down?'var(--alarm)':planned?'#fff':c}" stroke="${down?'var(--alarm)':c}" stroke-width="${planned?1.6:1}" stroke-dasharray="${planned?'3 2':'0'}"/>
      <text x="0" y="3.4" text-anchor="middle" font-size="7.5" fill="${planned?c:'#fff'}">${esc(m.tag.split('-')[0]).slice(0,3)}</text>
      <text class="pinlabel" x="0" y="19" text-anchor="middle">${esc(m.tag)}</text>
    </g>`;
  }).join('');

  const cams = state.cameras.map(c=>{
    const d = (c.dir||0)-90, rad = d*Math.PI/180, sp = 34*Math.PI/180;
    const R = 40;
    const p1 = [Math.cos(rad-sp)*R, Math.sin(rad-sp)*R], p2 = [Math.cos(rad+sp)*R, Math.sin(rad+sp)*R];
    const planned = c.status!=='Installed';
    return `<g class="pin" data-pin="camera" data-id="${c.id}" transform="translate(${c.x},${c.y})" tabindex="0">
      ${selected===c.id?'<circle class="selected-ring" r="14"/>':''}
      <path d="M0 0 L${p1[0].toFixed(1)} ${p1[1].toFixed(1)} A${R} ${R} 0 0 1 ${p2[0].toFixed(1)} ${p2[1].toFixed(1)} Z"
        fill="var(--cam)" opacity="${planned?0.10:0.18}" stroke="var(--cam)" stroke-width=".6" stroke-dasharray="${planned?'3 2':'0'}"/>
      <circle r="7" fill="${planned?'#fff':'var(--cam)'}" stroke="var(--cam)" stroke-width="1.4" stroke-dasharray="${planned?'3 2':'0'}"/>
      <circle r="2.4" fill="${planned?'var(--cam)':'#fff'}"/>
      <text class="pinlabel" x="0" y="17" text-anchor="middle" fill="var(--cam)">${esc(c.tag)}</text>
    </g>`;
  }).join('');

  return `
  <div class="panel">
    <div class="panel-head">
      <h2>Floor plan</h2>
      <span class="hint">Drag a pin to move it. ${placing?'<strong style="color:var(--line)">Click the plan to drop the pin.</strong>':''}</span>
      <span class="spacer"></span>
      <button class="btn sm" data-act="addMachine">+ Machine</button>
      <button class="btn sm" data-act="addCamera">+ Camera</button>
    </div>
    <div class="legend">
      <span><i style="background:${ZK.water};border-color:var(--water)"></i>Water</span>
      <span><i style="background:${ZK.process};border-color:var(--line)"></i>Production</span>
      <span><i style="background:${ZK.utility};border-color:var(--util)"></i>Utility</span>
      <span><i style="background:${ZK.lab};border-color:var(--lab)"></i>Lab</span>
      <span><i style="background:${ZK.storage};border-color:var(--store)"></i>Storage</span>
      <span><i style="background:var(--cam);border-radius:50%"></i>Camera</span>
      <span><i style="background:var(--alarm)"></i>Machine down</span>
    </div>
    <div class="maplayout">
      <div class="mapwrap ${placing?'placing':''}" id="mapwrap">
        <svg id="map" viewBox="-14 -14 810 1268" preserveAspectRatio="xMidYMid meet">
          <rect x="-14" y="-14" width="810" height="1268" fill="#fdfefe"/>
          <rect x="0" y="0" width="780" height="1235" fill="#dfe9df" stroke="#7d8f99" stroke-width="1.5"/>
          <rect x="12" y="4" width="706" height="1056" fill="#e9f1e9" stroke="#6f8590" stroke-width="1.5"/>
          <circle cx="28" cy="55" r="15" fill="#bcd9ea" stroke="#5b8ba6"/>
          <circle cx="28" cy="112" r="15" fill="#bcd9ea" stroke="#5b8ba6"/>
          ${zoneRects}
          <path class="spine" d="M470 116 L470 132 M498 296 L390 296 L390 340 L300 340 L300 990 L470 990 L470 1044"
                stroke-dasharray="6 5" opacity=".35"/>
          <path class="spine" d="M222 330 L222 700 L300 760 L300 990 L470 1032" opacity=".18" stroke-width="9"/>
          <path class="spine" d="M256 330 L256 470 L330 500 L400 560 L400 940 L470 1032" opacity=".18" stroke-width="9" stroke="var(--water)"/>
          ${cams}
          ${pins}
        </svg>
      </div>
      <aside class="side" id="mapSide">${floorSide()}</aside>
    </div>
  </div>`;
}
function floorSide(){
  if(!selected){
    return `<div class="empty"><strong>Nothing selected</strong>Tap a pin to see what it is, or drag it to fix its position on the plan.</div>
    <h3 style="margin-top:14px">By stage</h3>
    ${stagesSorted().map(s=>`<div style="padding:6px 0;border-bottom:1px solid var(--rule-2)">
      <div class="tag" style="color:var(--ink-3)">${String(stageIndex(s.id)).padStart(2,'0')} · ${esc(s.name)}</div>
      <div style="display:flex;flex-wrap:wrap;gap:4px;margin-top:4px">
        ${machinesOf(s.id).map(m=>`<button class="chip" data-act="select" data-id="${m.id}">${esc(m.tag)}</button>`).join('')||'<span class="hint">—</span>'}
      </div></div>`).join('')}`;
  }
  const m = state.machines.find(x=>x.id===selected);
  if(m){
    const cs = camsOfMachine(m.id);
    return `<div style="border:1px solid var(--rule);padding:10px">
      <div class="tag" style="color:var(--line)">${esc(m.tag)} · ${esc(m.line)}</div>
      <div style="font-family:var(--disp);font-size:22px;font-weight:600;line-height:1.1;margin:2px 0 4px">${esc(m.name)}</div>
      <div class="hint">${esc(m.detail||'No detail yet')}</div>
      <div class="row" style="display:flex;gap:5px;flex-wrap:wrap;margin-top:8px">
        <span class="chip">${esc(m.status)}</span><span class="chip">${esc(zoneName(m.zone))}</span>
        <span class="chip line">Stage ${stageIndex(m.stage)} · ${esc(stageName(m.stage))}</span>
      </div>
      ${m.notes?`<p class="hint" style="margin:8px 0 0">${esc(m.notes)}</p>`:''}
      <h3 style="margin-top:12px">Cameras on this machine</h3>
      ${cs.length?cs.map(c=>`<button class="chip cam ${c.status!=='Installed'?'planned':''}" data-act="select" data-id="${c.id}">${esc(c.tag)} · ${esc(c.purpose||c.name)}</button>`).join(' '):'<div class="hint">None yet.</div>'}
      <div style="display:flex;gap:6px;margin-top:12px;flex-wrap:wrap">
        <button class="btn sm" data-act="editMachine" data-id="${m.id}">Edit</button>
        <button class="btn sm" data-act="place" data-kind="machine" data-id="${m.id}">Place on plan</button>
        <button class="btn sm" data-act="addCamera" data-machine="${m.id}">+ Camera here</button>
        <button class="btn sm" data-act="addTask" data-stage="${m.stage}">Raise issue</button>
      </div></div>`;
  }
  const c = state.cameras.find(x=>x.id===selected);
  if(!c) return '';
  return `<div style="border:1px solid var(--cam);padding:10px">
    <div class="tag" style="color:var(--cam)">${esc(c.tag)} · ${esc(c.status)}</div>
    <div style="font-family:var(--disp);font-size:22px;font-weight:600;line-height:1.1;margin:2px 0 4px">${esc(c.name)}</div>
    <div class="hint">${esc(c.purpose||'No inspection task written yet')}</div>
    <div style="display:flex;gap:5px;flex-wrap:wrap;margin-top:8px">
      <span class="chip">${esc(c.model||'Model TBD')}</span>
      <span class="chip">${esc(zoneName(c.zone))}</span>
      ${c.machine?`<span class="chip line">${esc((state.machines.find(m=>m.id===c.machine)||{}).tag||'')}</span>`:''}
      <span class="chip">Facing ${c.dir||0}°</span>
    </div>
    <div style="display:flex;gap:6px;margin-top:12px;flex-wrap:wrap">
      <button class="btn sm" data-act="editCamera" data-id="${c.id}">Edit</button>
      <button class="btn sm" data-act="place" data-kind="camera" data-id="${c.id}">Place on plan</button>
      <button class="btn sm" data-act="rotate" data-id="${c.id}">Rotate 45°</button>
    </div></div>`;
}
function wireFloor(){
  const svg = document.getElementById('map');
  const pt = svg.createSVGPoint();
  const toSvg = e => { pt.x=e.clientX; pt.y=e.clientY; return pt.matrixTransform(svg.getScreenCTM().inverse()); };

  svg.addEventListener('click', e=>{
    if(!placing) return;
    const p = toSvg(e);
    const arr = placing.kind==='machine'?state.machines:state.cameras;
    const o = arr.find(x=>x.id===placing.id);
    if(o){ o.x=Math.round(p.x); o.y=Math.round(p.y); selected=o.id; }
    placing=null; save(); render();
  });

  let drag=null;
  svg.querySelectorAll('.pin').forEach(g=>{
    g.addEventListener('pointerdown', e=>{
      if(placing) return;
      e.preventDefault(); g.setPointerCapture(e.pointerId);
      const kind=g.dataset.pin, id=g.dataset.id;
      const o=(kind==='machine'?state.machines:state.cameras).find(x=>x.id===id);
      const p=toSvg(e);
      drag={g,o,dx:p.x-o.x,dy:p.y-o.y,moved:false};
      g.classList.add('dragging');
    });
    g.addEventListener('pointermove', e=>{
      if(!drag||drag.g!==g) return;
      const p=toSvg(e);
      const nx=Math.max(-8,Math.min(788,Math.round(p.x-drag.dx)));
      const ny=Math.max(-8,Math.min(1240,Math.round(p.y-drag.dy)));
      if(Math.abs(nx-drag.o.x)>1||Math.abs(ny-drag.o.y)>1) drag.moved=true;
      drag.o.x=nx; drag.o.y=ny;
      g.setAttribute('transform',`translate(${nx},${ny})`);
    });
    const end = e=>{
      if(!drag||drag.g!==g) return;
      g.classList.remove('dragging');
      const moved=drag.moved, id=g.dataset.id; drag=null;
      if(moved){ save(); }
      selected=id;
      document.getElementById('mapSide').innerHTML=floorSide();
      wireSide();
      svg.querySelectorAll('.selected-ring').forEach(r=>r.remove());
      const gg=svg.querySelector(`[data-id="${id}"]`);
      if(gg){ const r=document.createElementNS('http://www.w3.org/2000/svg','circle');
        r.setAttribute('class','selected-ring'); r.setAttribute('r','15'); gg.insertBefore(r,gg.firstChild); }
    };
    g.addEventListener('pointerup', end);
    g.addEventListener('pointercancel', end);
    g.addEventListener('keydown', e=>{ if(e.key==='Enter'||e.key===' '){ e.preventDefault(); selected=g.dataset.id; render(); } });
  });
  wireSide();
}
function wireSide(){
  document.getElementById('mapSide').querySelectorAll('[data-act]').forEach(el=>el.addEventListener('click',onAct));
}

/* =========================== PROCESS LINE =========================== */
function vProcess(){
  const gaps = coverageGaps().map(s=>s.id);
  const body = stagesSorted().map((s,i,arr)=>{
    const ms = machinesOf(s.id);
    return `<div class="stage ${gaps.includes(s.id)?'gap':''}">
      <div class="stage-rail"><div class="stage-num">${String(i+1).padStart(2,'0')}</div></div>
      <div class="stage-body">
        <div class="stage-title">
          <h3>${esc(s.name)}</h3>
          <span class="meta">${esc(s.note||'')} ${gaps.includes(s.id)?'· no camera':''}</span>
          <span class="stage-actions">
            <button class="iconbtn" title="Move up" data-act="stageUp" data-id="${s.id}" ${i===0?'disabled':''}>&uarr;</button>
            <button class="iconbtn" title="Move down" data-act="stageDown" data-id="${s.id}" ${i===arr.length-1?'disabled':''}>&darr;</button>
            <button class="iconbtn" title="Rename stage" data-act="editStage" data-id="${s.id}">&#9998;</button>
            <button class="iconbtn" title="Insert stage after" data-act="addStage" data-after="${s.id}">+</button>
          </span>
        </div>
        <div class="mcards">
          ${ms.map(m=>mcard(m)).join('')}
          <button class="mcard" data-act="addMachine" data-stage="${s.id}"
            style="border-style:dashed;color:var(--ink-2);display:flex;align-items:center;justify-content:center;min-height:64px;font-family:var(--disp);font-size:16px;text-transform:uppercase;letter-spacing:.05em;background:var(--panel)">
            + Add machine
          </button>
        </div>
      </div></div>`;
  }).join('');
  return `<div class="panel">
    <div class="panel-head">
      <h2>Process line</h2>
      <span class="hint">Borewell to dispatch, in running order. Cameras clip onto the machine they watch.</span>
      <span class="spacer"></span>
      <button class="btn sm" data-act="addStage">+ Stage at end</button>
    </div>
    <div class="panel-body" style="padding-top:6px">${body}</div>
  </div>`;
}
function mcard(m){
  const cs = camsOfMachine(m.id);
  return `<div class="mcard st-${m.status.toLowerCase()}">
    <div class="t">
      <div>
        <div class="tag" style="color:var(--ink-3)">${esc(m.tag)}</div>
        <div class="nm">${esc(m.name)}</div>
      </div>
      <div class="acts">
        <button class="iconbtn" title="Edit" data-act="editMachine" data-id="${m.id}">&#9998;</button>
        <button class="iconbtn" title="Add camera" data-act="addCamera" data-machine="${m.id}">&#9673;</button>
      </div>
    </div>
    <div class="d">${esc(m.detail||'—')}</div>
    <div class="row">
      <span class="chip line">${esc(m.line)}</span>
      <span class="chip ${m.status==='Down'?'alarm':''}">${esc(m.status)}</span>
      ${cs.map(c=>`<button class="chip cam ${c.status!=='Installed'?'planned':''}" data-act="editCamera" data-id="${c.id}">&#9673; ${esc(c.tag)}</button>`).join('')}
      ${cs.length?'':'<span class="chip" style="border-style:dashed;color:var(--ink-3)">no camera</span>'}
    </div>
  </div>`;
}

/* =========================== CAMERAS =========================== */
function vCameras(){
  if(!state.cameras.length){
    return `<div class="panel">
      <div class="panel-head"><h2>Cameras</h2><span class="spacer"></span>
        <button class="btn sm" data-act="addCamera">+ Camera</button></div>
      <div class="empty" style="padding:44px 20px">
        <strong>No cameras logged yet</strong>
        Add the first one and say what it watches — fill level, cap seal, label placement, pallet count.
        Each camera can sit on a machine and show its field of view on the floor plan.
        <div style="margin-top:14px"><button class="btn solid" data-act="addCamera">Add a camera</button></div>
      </div></div>`;
  }
  const rows = state.cameras.map(c=>{
    const m = state.machines.find(x=>x.id===c.machine);
    return `<tr>
      <td><span class="tag" style="color:var(--cam)">${esc(c.tag)}</span><br><strong style="font-family:var(--disp);font-size:16px">${esc(c.name)}</strong></td>
      <td>${esc(c.model||'—')}</td>
      <td>${m?esc(m.tag+' · '+m.name):esc(zoneName(c.zone))}</td>
      <td>${esc(c.stage?stageName(c.stage):(m?stageName(m.stage):'—'))}</td>
      <td>${esc(c.purpose||'—')}</td>
      <td><span class="chip ${c.status==='Faulty'?'alarm':'cam'} ${c.status==='Planned'?'planned':''}">${esc(c.status)}</span></td>
      <td style="white-space:nowrap">
        <button class="iconbtn" title="Edit" data-act="editCamera" data-id="${c.id}">&#9998;</button>
        <button class="iconbtn" title="Show on plan" data-act="showOnPlan" data-id="${c.id}">&#9678;</button>
      </td></tr>`;
  }).join('');
  return `<div class="panel">
    <div class="panel-head"><h2>Cameras</h2>
      <span class="hint">${state.cameras.filter(c=>c.status==='Installed').length} installed · ${state.cameras.filter(c=>c.status==='Planned').length} planned</span>
      <span class="spacer"></span><button class="btn sm" data-act="addCamera">+ Camera</button></div>
    <div class="tablewrap"><table>
      <thead><tr><th>Camera</th><th>Model</th><th>Mounted on</th><th>Stage</th><th>What it watches</th><th>Status</th><th></th></tr></thead>
      <tbody>${rows}</tbody></table></div>
  </div>`;
}

/* =========================== TO-DO =========================== */
let taskFilter = 'open';
function vTasks(){
  const all = state.tasks;
  const list = all.filter(t => taskFilter==='all' ? true : taskFilter==='open' ? t.status!=='Done' : t.type===taskFilter);
  const order = {P0:0,P1:1,P2:2,P3:3};
  list.sort((a,b)=> (a.status==='Done')-(b.status==='Done') || order[a.pri]-order[b.pri]);
  const f = (k,l) => `<button class="btn sm" data-act="filter" data-f="${k}" aria-pressed="${taskFilter===k}">${l}</button>`;
  return `<div class="panel">
    <div class="panel-head">
      <h2>Issues &amp; features</h2>
      <div class="filters">${f('open','Open')}${f('all','All')}${f('Issue','Issues')}${f('Feature','Features')}${f('Training','Training')}${f('Maintenance','Maintenance')}</div>
      <span class="spacer"></span>
      <button class="btn sm" data-act="copyTasks">Copy as text</button>
      <button class="btn sm solid" data-act="addTask">+ Add</button>
    </div>
    ${list.length? list.map(t=>`
      <div class="task ${t.status==='Done'?'done':''}">
        <span class="pri ${t.pri}">${t.pri}</span>
        <div>
          <div class="tt">${esc(t.title)}</div>
          ${t.detail?`<div class="hint" style="margin-top:2px">${esc(t.detail)}</div>`:''}
          <div class="tmeta">
            <span class="chip">${esc(t.type)}</span>
            ${t.stage?`<span class="chip line">${String(stageIndex(t.stage)).padStart(2,'0')} ${esc(stageName(t.stage))}</span>`:''}
            ${t.owner?`<span class="chip">${esc(t.owner)}</span>`:''}
            <span class="tag" style="color:var(--ink-3)">${esc(t.created||'')}</span>
          </div>
        </div>
        <div style="display:flex;gap:6px;align-items:center">
          <select class="status" data-change="taskStatus" data-id="${t.id}">
            ${['Backlog','In progress','Blocked','Done'].map(s=>`<option ${t.status===s?'selected':''}>${s}</option>`).join('')}
          </select>
          <button class="iconbtn" title="Edit" data-act="editTask" data-id="${t.id}">&#9998;</button>
        </div>
      </div>`).join('')
      : `<div class="empty" style="padding:40px 20px"><strong>Nothing here</strong>Change the filter, or add the first item.</div>`}
  </div>`;
}

/* =========================== WORKFORCE =========================== */
function vWorkforce(){
  const roles = state.roles;
  const roleChips = roles.length
    ? roles.map(r=>`<button class="chip line" data-act="editRole" data-id="${r.id}">${esc(r.name)}${r.line?' · '+esc(r.line):''}</button>`).join(' ')
    : '<span class="hint">No roles yet — add one, then roster people onto shifts.</span>';

  const board = DAYS.map(day=>`
    <div class="shiftrow">
      <div class="shiftrow-day">${esc(day)}</div>
      <div class="shiftrow-cells">
        ${SHIFTS.map(shift=>{
          const items = assignmentsOf(day,shift);
          return `<div class="shiftcell">
            <div class="shiftcell-head"><span>${esc(shift)}</span>
              <button class="iconbtn" title="Add assignment" data-act="addAssignment" data-day="${day}" data-shift="${shift}">+</button>
            </div>
            ${items.length ? items.map(a=>`
              <button class="asgchip ${a.status==='Leave'?'leave':a.status==='Swapped'?'swap':''}" data-act="editAssignment" data-id="${a.id}">
                <strong>${esc(a.person||'Unassigned')}</strong>
                <span>${esc(roleName(a.role))}${a.line?' · '+esc(a.line):''}${a.status&&a.status!=='Confirmed'?' · '+esc(a.status):''}</span>
              </button>`).join('') : '<span class="hint" style="display:block;padding:4px 0">—</span>'}
          </div>`;
        }).join('')}
      </div>
    </div>`).join('');

  return `
  <div class="panel">
    <div class="panel-head">
      <h2>Workforce</h2>
      <span class="hint">Roles on the plant, and who covers them.</span>
      <span class="spacer"></span>
      <button class="btn sm" data-act="addRole">+ Role</button>
    </div>
    <div class="panel-body">
      <div style="display:flex;flex-wrap:wrap;gap:6px">${roleChips}</div>
    </div>
  </div>

  <div class="panel" style="margin-top:14px">
    <div class="panel-head">
      <h2>Shift roster</h2>
      <span class="hint">${state.assignments.length} assignment(s) on the board</span>
      <span class="spacer"></span>
      <button class="btn sm solid" data-act="addAssignment">+ Assignment</button>
    </div>
    <div class="panel-body" style="padding-top:6px">${board}</div>
  </div>`;
}

/* =========================== RODENT LAYOUT =========================== */
const PEST = {
  top:['RR10','RB13','RB14','RR16'],
  row2:['RR11','RB12','RB15','RR17'],
  left:['RR9','RR36','RB34','RR8','RR33','RB7','RR32','RR6','RB31','RB5','RB30'],
  right:['RR18','RB21','RB23','RR25','RR39','RB26'],
  inner:['RR20','RB22','RR38','RB24'],
  bottom:['RB4','RB29','RR3','RB28','RR2','RB40','RB1','RR27'],
  extra:['RB35','RB36','RB37']
};
function pestTag(id,x,y){
  const flagged = state.pestFlags[id];
  return `<g class="pestpt ${flagged?'flagged':''}" data-pest="${id}" tabindex="0" transform="translate(${x},${y})">
    <rect x="-15" y="-6" width="30" height="12" rx="1"/>
    <text x="0" y="3" text-anchor="middle">${id}</text></g>`;
}
function vPest(){
  const W=740,H=980;
  let g='';
  PEST.top.forEach((t,i)=> g+=pestTag(t, 40+i*(660/(PEST.top.length-1)), 30));
  PEST.row2.forEach((t,i)=> g+=pestTag(t, 60+i*(620/(PEST.row2.length-1)), 150));
  PEST.left.forEach((t,i)=> g+=pestTag(t, 42, 210+i*((H-300)/(PEST.left.length-1))));
  PEST.right.forEach((t,i)=> g+=pestTag(t, W-42, 210+i*((H-300)/(PEST.right.length-1))));
  PEST.inner.forEach((t,i)=> g+=pestTag(t, W-150, 240+i*((H-420)/(PEST.inner.length-1))));
  PEST.bottom.forEach((t,i)=> g+=pestTag(t, 70+i*((W-140)/(PEST.bottom.length-1)), H-32));
  PEST.extra.forEach((t,i)=> g+=pestTag(t, 250+i*90, 176));
  const flagged = Object.keys(state.pestFlags).filter(k=>state.pestFlags[k]);
  return `<div class="panel">
    <div class="panel-head"><h2>Rodent station layout</h2>
      <span class="hint">From the Pestmed drawing. Tap a station to flag it for follow-up during an audit.</span>
      <span class="spacer"></span>
      <span class="chip ${flagged.length?'alarm':''}">${flagged.length} flagged</span>
      ${flagged.length?'<button class="btn sm" data-act="pestToTask">Raise as one task</button>':''}
    </div>
    <div class="pestwrap"><svg viewBox="0 0 ${W} ${H}">
      <rect x="18" y="18" width="${W-36}" height="${H-36}" fill="#fff" stroke="var(--rule)"/>
      <path d="M60 200 H${W-60} V${H-60} H60 Z" fill="none" stroke="#c3ced5" stroke-width="1"/>
      <text x="${W/2}" y="90" text-anchor="middle" font-family="var(--disp)" font-size="20" fill="var(--alarm)" letter-spacing="1">TEMPERATURE AREA</text>
      <rect x="250" y="196" width="150" height="86" fill="#f4f7f9" stroke="#c3ced5"/>
      <text x="325" y="243" text-anchor="middle" font-family="var(--disp)" font-size="15" fill="var(--alarm)">STERILE AREA</text>
      <rect x="400" y="196" width="180" height="86" fill="#eaf3f7" stroke="#c3ced5"/>
      <text x="490" y="238" text-anchor="middle" font-family="var(--disp)" font-size="14" fill="var(--alarm)">WATER TREATMENT</text>
      <text x="490" y="256" text-anchor="middle" font-family="var(--disp)" font-size="14" fill="var(--alarm)">PLANT</text>
      <rect x="70" y="196" width="120" height="200" fill="#eef2f4" stroke="#c3ced5"/>
      <text x="130" y="300" text-anchor="middle" font-family="var(--disp)" font-size="15" fill="var(--alarm)">PET BOTTLE BLOWING</text>
      <text x="${W/2}" y="${H/2}" text-anchor="middle" font-family="var(--disp)" font-size="18" fill="var(--alarm)" letter-spacing="1">SWATCHAM BEVERAGES RODENT LAYOUT</text>
      <text x="${W/2-30}" y="${H-14}" text-anchor="middle" font-family="var(--disp)" font-size="13" fill="var(--alarm)">ENTRANCE</text>
      ${g}
    </svg></div>
  </div>`;
}
function wirePest(){
  document.querySelectorAll('[data-pest]').forEach(el=>{
    const go = ()=>{ const id=el.dataset.pest;
      state.pestFlags[id] = !state.pestFlags[id]; save(); render(); };
    el.addEventListener('click',go);
    el.addEventListener('keydown',e=>{ if(e.key==='Enter'||e.key===' '){e.preventDefault();go();} });
  });
}

/* =========================== ACTIONS =========================== */
function onChange(e){
  const el=e.currentTarget;
  if(el.dataset.change==='taskStatus'){
    const t=state.tasks.find(x=>x.id===el.dataset.id);
    t.status=el.value; save(); render();
  }
}
function onAct(e){
  const el=e.currentTarget, a=el.dataset.act, id=el.dataset.id;
  const acts={
    select(){ selected=id; if(current==='floor'){document.getElementById('mapSide').innerHTML=floorSide(); wireSide(); render();} },
    place(){ placing={kind:el.dataset.kind,id}; render(); },
    rotate(){ const c=state.cameras.find(x=>x.id===id); c.dir=((c.dir||0)+45)%360; save(); render(); },
    showOnPlan(){ selected=id; current='floor';
      document.querySelectorAll('nav button').forEach(x=>x.setAttribute('aria-selected',String(x.dataset.view==='floor'))); render(); },
    addMachine(){ machineForm(null, el.dataset.stage); },
    editMachine(){ machineForm(state.machines.find(x=>x.id===id)); },
    addCamera(){ cameraForm(null, el.dataset.machine); },
    editCamera(){ cameraForm(state.cameras.find(x=>x.id===id)); },
    addTask(){ taskForm(null, el.dataset.stage); },
    editTask(){ taskForm(state.tasks.find(x=>x.id===id)); },
    addStage(){ stageForm(null, el.dataset.after); },
    editStage(){ stageForm(state.stages.find(x=>x.id===id)); },
    stageUp(){ moveStage(id,-1); },
    stageDown(){ moveStage(id,1); },
    addRole(){ roleForm(null); },
    editRole(){ roleForm(state.roles.find(x=>x.id===id)); },
    addAssignment(){ assignmentForm(null, el.dataset.day, el.dataset.shift); },
    editAssignment(){ assignmentForm(state.assignments.find(x=>x.id===id)); },
    filter(){ taskFilter=el.dataset.f; render(); },
    copyTasks(){ copyTasks(el); },
    pestToTask(){
      const list=Object.keys(state.pestFlags).filter(k=>state.pestFlags[k]).join(', ');
      taskForm({id:null,title:'Check rodent stations: '+list,detail:'Flagged during walkthrough. Verify bait, damage and log entry.',
        type:'Maintenance',pri:'P2',stage:'',status:'Backlog',owner:'',created:today()});
    }
  };
  if(acts[a]) acts[a]();
}
function today(){ return new Date().toISOString().slice(0,10); }
function moveStage(id,d){
  const arr=stagesSorted(); const i=arr.findIndex(s=>s.id===id); const j=i+d;
  if(j<0||j>=arr.length) return;
  [arr[i].order,arr[j].order]=[arr[j].order,arr[i].order];
  save(); render();
}
function copyTasks(btn){
  const txt = state.tasks.filter(t=>t.status!=='Done')
    .map(t=>`[${t.pri}] ${t.title} — ${t.type}${t.stage?' · '+stageName(t.stage):''} · ${t.status}${t.detail?'\n    '+t.detail:''}`)
    .join('\n');
  const ta=document.createElement('textarea'); ta.value='SWATCHAM BEVERAGES — OPEN WORK\n\n'+txt;
  document.body.appendChild(ta); ta.select();
  try{ document.execCommand('copy'); btn.textContent='Copied'; setTimeout(()=>btn.textContent='Copy as text',1400);}catch(e){}
  ta.remove();
}

/* =========================== FORMS =========================== */
const dlg=document.getElementById('dlg');
document.getElementById('dlgX').onclick=()=>dlg.close();
document.getElementById('dlgCancel').onclick=()=>dlg.close();
function field(label,name,val,type='text',opts){
  if(type==='select') return `<div class="f"><label for="f_${name}">${label}</label><select id="f_${name}" name="${name}">${opts.map(o=>{
    const v=Array.isArray(o)?o[0]:o, t=Array.isArray(o)?o[1]:o;
    return `<option value="${esc(v)}" ${String(val)===String(v)?'selected':''}>${esc(t)}</option>`;}).join('')}</select></div>`;
  if(type==='textarea') return `<div class="f wide"><label for="f_${name}">${label}</label><textarea id="f_${name}" name="${name}">${esc(val||'')}</textarea></div>`;
  return `<div class="f"><label for="f_${name}">${label}</label><input id="f_${name}" name="${name}" type="${type}" value="${esc(val==null?'':val)}"></div>`;
}
function openForm(title, html, onSave, onDelete){
  document.getElementById('dlgTitle').textContent=title;
  document.getElementById('dlgBody').innerHTML=html;
  const del=document.getElementById('dlgDelete');
  del.hidden=!onDelete;
  del.onclick=()=>{ if(confirm('Delete this permanently?')){ if(onDelete()===false) return; dlg.close(); save(); render(); } };
  const commit=()=>{
    const data={}; document.getElementById('dlgBody').querySelectorAll('[name]').forEach(i=>data[i.name]=i.value.trim());
    if(onSave(data)===false) return;
    dlg.close(); state.rev=(state.rev||1)+1; save(); render();
  };
  document.getElementById('dlgSave').onclick=commit;
  document.getElementById('dlgBody').onkeydown=e=>{
    if(e.key==='Enter' && e.target.tagName!=='TEXTAREA'){ e.preventDefault(); commit(); }
  };
  dlg.showModal();
}
const zoneOpts = ()=>ZONES.map(z=>[z.id,z.n]);
const stageOpts = (blank)=> (blank?[['','— none —']]:[]).concat(stagesSorted().map(s=>[s.id, String(stageIndex(s.id)).padStart(2,'0')+' · '+s.name]));

function machineForm(m, stageId){
  const isNew=!m;
  m = m || {tag:'',name:'',stage:stageId||stagesSorted()[0].id,zone:'fg',line:'Common',detail:'',status:'Planned',notes:'',x:390,y:620};
  openForm(isNew?'Add machine':'Edit machine', `
    ${field('Tag','tag',m.tag)}
    ${field('Name','name',m.name)}
    ${field('Process stage','stage',m.stage,'select',stageOpts())}
    ${field('Line','line',m.line,'select',['L1','L2','Common','Utility'])}
    ${field('Area','zone',m.zone,'select',zoneOpts())}
    ${field('Status','status',m.status,'select',['Running','Idle','Down','Planned'])}
    ${field('Make / model / rate','detail',m.detail)}
    ${field('Plan X','x',m.x,'number')}
    ${field('Plan Y','y',m.y,'number')}
    ${field('Notes','notes',m.notes,'textarea')}`,
  d=>{
    if(!d.name){ alert('Give the machine a name.'); return false; }
    Object.assign(m,d,{x:+d.x||0,y:+d.y||0});
    if(!m.tag) m.tag = 'M-'+String(state.machines.length+1).padStart(2,'0');
    if(isNew){ m.id=uid('m'); state.machines.push(m); selected=m.id; }
  }, isNew?null:()=>{
    state.machines=state.machines.filter(x=>x.id!==m.id);
    state.cameras.forEach(c=>{ if(c.machine===m.id) c.machine=''; });
    if(selected===m.id) selected=null;
  });
}
function cameraForm(c, machineId){
  const isNew=!c;
  const host = machineId ? state.machines.find(m=>m.id===machineId) : null;
  c = c || {tag:'CAM-'+String(state.cameras.length+1).padStart(2,'0'),name:host?('Camera on '+host.name):'',model:'',
    machine:machineId||'',stage:host?host.stage:'',zone:host?host.zone:'fg',purpose:'',status:'Planned',dir:0,
    x:host?host.x+22:390,y:host?host.y:620,notes:''};
  openForm(isNew?'Add camera':'Edit camera', `
    ${field('Tag','tag',c.tag)}
    ${field('Name','name',c.name)}
    ${field('Model / lens','model',c.model)}
    ${field('Mounted on machine','machine',c.machine,'select',[['','— area camera —']].concat(state.machines.map(m=>[m.id,m.tag+' · '+m.name])))}
    ${field('Stage','stage',c.stage,'select',stageOpts(true))}
    ${field('Area','zone',c.zone,'select',zoneOpts())}
    ${field('Status','status',c.status,'select',['Installed','Planned','Faulty'])}
    ${field('Facing (deg)','dir',c.dir,'number')}
    ${field('Plan X','x',c.x,'number')}
    ${field('Plan Y','y',c.y,'number')}
    ${field('What it watches (inspection task)','purpose',c.purpose,'textarea')}`,
  d=>{
    if(!d.name){ alert('Give the camera a name.'); return false; }
    Object.assign(c,d,{x:+d.x||0,y:+d.y||0,dir:+d.dir||0});
    if(isNew){ c.id=uid('c'); state.cameras.push(c); selected=c.id; }
  }, isNew?null:()=>{ state.cameras=state.cameras.filter(x=>x.id!==c.id); if(selected===c.id) selected=null; });
}
function taskForm(t, stageId){
  const isNew=!t||!t.id;
  const base = t || {title:'',detail:'',type:'Issue',pri:'P2',stage:stageId||'',status:'Backlog',owner:'',created:today()};
  openForm(isNew?'Add to the list':'Edit item', `
    ${field('Title','title',base.title)}
    ${field('Type','type',base.type,'select',['Issue','Feature','Training','Maintenance'])}
    ${field('Priority','pri',base.pri,'select',[['P0','P0 · line down'],['P1','P1 · this week'],['P2','P2 · planned'],['P3','P3 · someday']])}
    ${field('Stage','stage',base.stage,'select',stageOpts(true))}
    ${field('Status','status',base.status,'select',['Backlog','In progress','Blocked','Done'])}
    ${field('Owner','owner',base.owner)}
    ${field('Detail','detail',base.detail,'textarea')}`,
  d=>{
    if(!d.title){ alert('Give the item a title.'); return false; }
    if(isNew){ state.tasks.unshift(Object.assign({},base,d,{id:uid('t'),created:today()})); }
    else Object.assign(base,d);
  }, isNew?null:()=>{ state.tasks=state.tasks.filter(x=>x.id!==base.id); });
}
function stageForm(s, afterId){
  const isNew=!s;
  s = s || {name:'',note:''};
  openForm(isNew?'Add stage':'Edit stage', `
    ${field('Stage name','name',s.name)}
    ${field('What happens here','note',s.note)}`,
  d=>{
    if(!d.name){ alert('Name the stage.'); return false; }
    Object.assign(s,d);
    if(isNew){
      s.id=uid('s');
      const arr=stagesSorted();
      const at = afterId ? arr.findIndex(x=>x.id===afterId)+1 : arr.length;
      arr.splice(at,0,s); arr.forEach((x,i)=>x.order=i);
      state.stages=arr;
    }
  }, isNew?null:()=>{
    if(machinesOf(s.id).length){ alert('Move the machines out of this stage first.'); return false; }
    state.stages=state.stages.filter(x=>x.id!==s.id);
    stagesSorted().forEach((x,i)=>x.order=i);
  });
}

function roleForm(r){
  const isNew=!r;
  r = r || {name:'',line:'Common',note:''};
  openForm(isNew?'Add role':'Edit role', `
    ${field('Role name','name',r.name)}
    ${field('Line','line',r.line,'select',['L1','L2','Common','Utility'])}
    ${field('What this role covers','note',r.note,'textarea')}`,
  d=>{
    if(!d.name){ alert('Name the role.'); return false; }
    Object.assign(r,d);
    if(isNew){ r.id=uid('r'); state.roles.push(r); }
  }, isNew?null:()=>{
    state.roles=state.roles.filter(x=>x.id!==r.id);
    state.assignments.forEach(a=>{ if(a.role===r.id) a.role=''; });
  });
}
function assignmentForm(a, day, shift){
  const isNew=!a;
  if(isNew && !state.roles.length){ alert('Add a role first, then roster someone onto it.'); return; }
  a = a || {person:'',role:state.roles[0].id,day:day||DAYS[0],shift:shift||SHIFTS[0],line:'Common',status:'Scheduled',notes:''};
  openForm(isNew?'Add assignment':'Edit assignment', `
    ${field('Person','person',a.person)}
    ${field('Role','role',a.role,'select',state.roles.map(r=>[r.id,r.name]))}
    ${field('Day','day',a.day,'select',DAYS)}
    ${field('Shift','shift',a.shift,'select',SHIFTS)}
    ${field('Line','line',a.line,'select',['L1','L2','Common','Utility'])}
    ${field('Status','status',a.status,'select',['Scheduled','Confirmed','Leave','Swapped'])}
    ${field('Notes','notes',a.notes,'textarea')}`,
  d=>{
    if(!d.person){ alert('Give the person\'s name.'); return false; }
    Object.assign(a,d);
    if(isNew){ a.id=uid('a'); state.assignments.push(a); }
  }, isNew?null:()=>{ state.assignments=state.assignments.filter(x=>x.id!==a.id); });
}

/* =========================== EXPORT / IMPORT =========================== */
document.getElementById('btnExport').onclick=()=>{
  const blob=new Blob([JSON.stringify(state,null,2)],{type:'application/json'});
  const a=document.createElement('a');
  a.href=URL.createObjectURL(blob);
  a.download='swatcham-plant-'+today()+'.json';
  a.click(); URL.revokeObjectURL(a.href);
};
document.getElementById('btnImport').onclick=()=>document.getElementById('fileIn').click();
document.getElementById('fileIn').onchange=e=>{
  const f=e.target.files[0]; if(!f) return;
  const r=new FileReader();
  r.onload=()=>{ try{ const d=JSON.parse(r.result);
      if(!d.stages||!d.machines) throw 0;
      state=d; state.pestFlags=state.pestFlags||{};
      state.roles=state.roles||[]; state.assignments=state.assignments||[];
      save(); render();
    }catch(err){ alert('That file is not a plant layout export.'); } };
  r.readAsText(f); e.target.value='';
};

/* =========================== BOOT =========================== */
async function boot(){
  await load();
  render();
  setDot('', DB.mode==='supabase' ? 'Connected to database' : 'Saved on this device');
}
window.boot = boot;
window.reloadFromDb = async ()=>{ await load(); render(); setDot('','Reloaded'); };
if(!window.DB_DEFERRED_BOOT) boot();
