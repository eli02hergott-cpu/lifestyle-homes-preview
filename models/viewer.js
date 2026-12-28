'use strict';
const el=id=>document.getElementById(id);
const stage=el('stage');
const layerNames={furniture:'Furniture',labels:'Room names',walls:'Walls',openings:'Doors & windows',fixtures:'Fixtures & stairs',floors:'Floor finishes'};
const shown={};
const room=document.createElement('select');
room.id='room';
room.setAttribute('aria-label','Zoom to a room on this floor');
const navigation=document.createElement('div');
navigation.id='navigate';
const reset=document.createElement('button');
reset.textContent='Fit floor';
reset.id='fit';
navigation.append(room,reset);
stage.append(navigation);

function listRooms(){
  const labels=plan.floors[active].labels;
  room.replaceChildren(new Option('Find room…',''));
  const count=new Map();
  for(const [i,[name]] of labels.entries()){
    const n=(count.get(name)||0)+1;
    count.set(name,n);
    room.add(new Option(name+(n>1?' '+n:''),String(i)));
  }
}
function fitFloor(){
  room.value='';
  frame(direction);
}
reset.onclick=fitFloor;
room.onchange=()=>frame(direction);
function selectView(view){
  direction=view;
  document.querySelectorAll('.views button').forEach(b=>b.setAttribute('aria-pressed',b.id===view));
}
let active=0, direction='angle', pending=false;
const scene=new THREE.Scene();
const levels=plan.floors.map((f,i)=>{
  const root=new THREE.Group(); scene.add(root);
  const groups={root};
  for(const key of Object.keys(layerNames)){
    groups[key]=new THREE.Group();groups[key].name=key;
    root.add(groups[key]);
  }
  const button=document.createElement('button');
  button.textContent=f.name;
  button.onclick=()=>{active=i;listRooms();update();fitFloor()};
  el('levels').appendChild(button);
  return groups;
});
el('description').textContent=plan.description;
el('drawing').href=plan.sheet;
const camera=new THREE.OrthographicCamera(-40,40,40,-40,.1,1000);
let renderer, controls, light;
function request(){
  if(pending||!renderer)return;
  pending=true;
  requestAnimationFrame(()=>{
    pending=false;
    renderer.render(scene,camera);
    const chips=el('labels').children;
    if(!chips.length)return;
    // Read all sizes before moving any label to avoid a layout per room.
    const width=stage.clientWidth,height=stage.clientHeight;
    const sizes=Array.from(chips,chip=>({chip,w:chip.offsetWidth/2+2,h:chip.offsetHeight/2+2}));
    const occupied=[];
    for(const {chip,w,h} of sizes){
      const p=chip.point.clone().project(camera);
      const x=(p.x+1)*width/2,y=(1-p.y)*height/2;
      chip.style.left=x+'px';chip.style.top=y+'px';
      const collides=x<w||y<h||x>width-w||y>height-h||occupied.some(q=>Math.abs(q.x-x)<q.w+w&&Math.abs(q.y-y)<q.h+h);
      chip.style.visibility=collides?'hidden':'visible';
      if(!collides)occupied.push({x,y,w,h});
    }
  });
}
function update(){
  // Floors and layer visibility change shadow casters. Camera motion does not.
  renderer.shadowMap.needsUpdate=true;
  levels.forEach((level,i)=>{
    level.root.visible=i===active;
    el('levels').children[i].setAttribute('aria-pressed',i===active);
    for(const key of Object.keys(layerNames))level[key].visible=shown[key];
  });
  el('labels').replaceChildren();
  if(shown.labels)for(const [name,x,z] of plan.floors[active].labels){
    const chip=document.createElement('span');chip.textContent=name;
    chip.point=new THREE.Vector3(x,plan.floors[active].center[1],-z);
    el('labels').appendChild(chip);
  }
  request();
}
function frame(view) {
  direction=view;
  const floor=plan.floors[active], aspect=stage.clientWidth/stage.clientHeight;
  const vector={angle:[-.34,1,.62],top:[0,1,.000001],front:[0,.83,1],back:[0,.83,-1]}[view];
  const center=new THREE.Vector3(...floor.center);
  // Keep the sun and shadow map centered on the selected drawing, including
  // upper floors that sit far from the origin on multi-plan sheets.
  light.target.position.copy(center);
  light.position.copy(center).add(new THREE.Vector3(-32,78,26));
  const reach=Math.hypot(floor.width,floor.depth)/2+6;
  Object.assign(light.shadow.camera,{left:-reach,right:reach,top:reach,bottom:-reach});
  light.shadow.camera.updateProjectionMatrix();
  camera.position.copy(center).addScaledVector(new THREE.Vector3(...vector),100);
  controls.target.copy(center);
  camera.zoom=1;
  controls.update();
  camera.updateMatrixWorld(true);
  // Fit all corners of the cutaway in the stage, even in a narrow iframe.
  const bounds=new THREE.Box3();
  for(const x of [-1,1])for(const y of [-1,1])for(const z of [-1,1]){
    const point=center.clone().add(new THREE.Vector3(x*floor.width/2,y*2,z*floor.depth/2));
    bounds.expandByPoint(point.applyMatrix4(camera.matrixWorldInverse));
  }
  const extent=bounds.getSize(new THREE.Vector3());
  // Keep the drawing between the floor tabs and room picker on small screens.
  const compact=stage.clientWidth<680||stage.clientHeight<500;
  const inset=compact?Math.min(118,stage.clientHeight*.38):0;
  const h=Math.max(extent.y/(1-inset/stage.clientHeight),extent.x/aspect)*.55;
  camera.left=-h*aspect;camera.right=h*aspect;camera.top=h;camera.bottom=-h;
  camera.setViewOffset(stage.clientWidth,stage.clientHeight,0,0,stage.clientWidth,stage.clientHeight);
  if(room.value!==''){
    const [name,x,z]=floor.labels[Number(room.value)];
    const target=new THREE.Vector3(x,center.y,-z);
    camera.position.add(target.clone().sub(center));
    controls.target.copy(target);
    const span=/garage|basement|storage|porch/i.test(name)?34:
      /bath|closet|laundry|pantry|powder/i.test(name)?14:23;
    camera.zoom=THREE.MathUtils.clamp(2*h*Math.min(aspect,1-inset/stage.clientHeight)/span,1,controls.maxZoom);
    controls.update();
  }
  selectView(view);
  camera.updateProjectionMatrix();
  request();
}
function oakFloorTexture(){
  const c=document.createElement('canvas');c.width=c.height=512;
  const g=c.getContext('2d');
  for(let row=0;row<24;row++) for(let j=-1;j<=1;j++){
    const x=j*256+(row*83)%256,y=row*512/24;
    g.fillStyle=['#ddb88e','#d6af87','#deb995','#d4ac82','#e5c29d'][(row*7+j+1)%5];
    g.fillRect(x,y,257,23);g.strokeStyle='#8a654333';g.strokeRect(x,y,256,512/24);
    for(let k=1;k<21;k+=3){g.fillStyle='#7347260e';g.fillRect(x+20,k+y,150+40*Math.sin(k*row),1)}
  }
  const t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;t.wrapS=t.wrapT=THREE.RepeatWrapping;return t;
}
function loadModel(root){
  const texture=oakFloorTexture();
  for(const node of [...root.children]){
    const key=node.name.includes('walls')||node.name.includes('columns')?'walls':node.name.includes('openings')?'openings':node.name.includes('floors')?'floors':'fixtures';
    levels[node.name.startsWith('f2_')?1:0][key].add(node);
    node.traverse(m=>{
      if(!m.isMesh)return;
      m.castShadow=m.receiveShadow=true;
      m.material=m.material.clone();m.material.side=THREE.DoubleSide;
      if(m.material.name==='floor_wood'){
        const p=m.geometry.attributes.position,uv=[];
        for(let i=0;i<p.count;i++)uv.push(p.getX(i)/12,p.getZ(i)/12);
        m.geometry.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
        m.material.color.set(0xffffff);m.material.map=texture;
      }
    });
  }
}
async function start(){
  renderer=new THREE.WebGLRenderer({antialias:true,alpha:true});
  renderer.outputEncoding=THREE.sRGBEncoding;
  renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
  renderer.shadowMap.autoUpdate=false;
  renderer.domElement.addEventListener('webglcontextrestored',()=>{
    renderer.shadowMap.needsUpdate=true;
    request();
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio,2));
  stage.prepend(renderer.domElement);
  controls=new THREE.OrbitControls(camera,renderer.domElement);
  controls.maxPolarAngle=Math.PI*.47;controls.minZoom=.5;controls.maxZoom=8;
  controls.addEventListener('change',request);
  controls.addEventListener('start',()=>document.querySelectorAll('.views button').forEach(b=>b.setAttribute('aria-pressed',false)));
  scene.add(new THREE.HemisphereLight(0xfffbf3,0xe2dbd3,.57));
  light=new THREE.DirectionalLight(0xfff7ea,.57);

  light.castShadow=true;light.shadow.mapSize.set(2048,2048);
  Object.assign(light.shadow.camera,{left:-46,right:46,top:46,bottom:-46,near:.1,far:190});
  light.shadow.camera.updateProjectionMatrix();light.shadow.bias=-.00014;light.shadow.normalBias=.035;
  scene.add(light,light.target);
  if(plan.file)loadModel((await new THREE.GLTFLoader().loadAsync(plan.file)).scene);
  plan.finish(levels);plan.furnish(levels);
  for(const [key,name] of Object.entries(layerNames)){
    const label=document.createElement('label'),input=document.createElement('input');
    input.type='checkbox';input.id='show-'+key;
    input.checked=shown[key]=key!=='labels';
    input.onchange=()=>{shown[key]=input.checked;update()};
    label.append(input,name);el('layers').appendChild(label);
  }
  for(const button of document.querySelectorAll('.views button')){
    button.onclick=()=>frame(button.id);
  }
  for(const [id,factor] of [['in',1.25],['out',.8]])el(id).onclick=()=>{
    camera.zoom=THREE.MathUtils.clamp(camera.zoom*factor,.5,8);
    camera.updateProjectionMatrix();request();
  };
  function size(){
    renderer.setSize(stage.clientWidth,stage.clientHeight,false);frame(direction);
  }
  listRooms();
  new ResizeObserver(size).observe(stage);
  size();update();el('loading').remove();
}
start().catch(error=>{
  console.error(error);
  navigation.hidden=true;
  el('loading').textContent='3D unavailable. Open the original floor plan below.';
});
