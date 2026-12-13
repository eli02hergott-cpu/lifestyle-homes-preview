// Furniture dimensions are in feet. Local +Z points toward the foot of a bed
// or the front of a seat. Positions are independent of the structural layers.
const Interiors = (() => {
  const wood = 0x956746, pale = 0xe5d6bd, linen = 0xf6f1e5, ink = 0x324345;
  const materials = new Map(), geometry = new Map();
  function mesh(parent, shape, color, x,y,z) {
    if (!materials.has(color)) materials.set(color,new THREE.MeshStandardMaterial({color:new THREE.Color(color).convertSRGBToLinear(), roughness:.84}));
    const m=new THREE.Mesh(shape,materials.get(color));
    m.position.set(x,y,z);
    m.castShadow=m.receiveShadow=true;
    parent.add(m);
    return m;
  }
  function group(parent,x,y,z,angle=0) {
    const g=new THREE.Group();
    g.position.set(x,y,z);
    g.rotation.y=angle*Math.PI/180;
    parent.add(g);
    return g;
  }
  function box(p,c,x,y,z,w,h,d,r=0){
    const key=[w,h,d,r].join();
    if(!geometry.has(key)) geometry.set(key,r?new THREE.RoundedBoxGeometry(w,h,d,2,r):new THREE.BoxGeometry(w,h,d));
    return mesh(p,geometry.get(key),c,x,y,z);
  }
  const cylinder=new THREE.CylinderGeometry(1,1,1,32);
  function drum(p,c,x,y,z,r,h){
    const m=mesh(p,cylinder,c,x,y,z);m.scale.set(r,h,r);return m;
  }
  function rug(p,w,d,color){
    box(p,color,0,.027,0,w,.05,d);
    box(p,linen,0,.056,0,w-.34,.012,d-.34);
    box(p,color,0,.066,0,w-.46,.012,d-.46);
  }
  function bed(p,width=5,color=0x738981){
    rug(p,width+2.3,8.1,0xd2c5ac);
    box(p,wood,0,.66,0,width+.25,1,6.9,.09);
    box(p,wood,0,1.75,-3.45,width+.36,3.4,.25,.08);
    box(p,linen,0,1.35,0,width,.8,6.68,.24);
    box(p,0xe4ddce,0,1.77,.85,width+.1,.4,5.1,.16);
    box(p,color,0,2,2.3,width+.17,.18,1.74,.07);
    box(p,linen,0,1.99,-1.4,width+.1,.24,.62,.1);
    for (let s of [-1,1]) {
      box(p,linen,s*width/4,2,-2.42,width*.46,.48,1.5,.23);
      box(p,color,s*width*.21,2.25,-1.88,width*.29,.5,1,.21);
      const x=s*(width/2+1.22);
      box(p,wood,x,1.03,-2.52,1.75,2,1.62,.07);
      drum(p,ink,x,2.32,-2.52,.17,.64);
      drum(p,0xffefce,x,2.88,-2.52,.47,.65);
    }
  }
  function sofa(p,w=7.4,c=0xb2b5a5){
    box(p,ink,0,.4,0,w-.4,.55,2.66,.08);
    box(p,c,0,1,0,w,1,3,.18);
    box(p,c,0,1.9,-1.28,w,1.7,.55,.14);
    const seats=Math.max(1,Math.round(w/2.6));
    const step=(w-.96)/seats;
    for(let i=0;i<seats;i++){
      let x=(i+.5-seats/2)*step;
      box(p,c,x,1.54,.24,step-.04,.44,2.46,.13);
      box(p,c,x,2.24,-.86,step-.06,1.4,.64,.2).rotation.x=-.15;
    }
    for(let s of [-1,1]){
      box(p,c,s*(w/2-.24),1.62,0,.48,1.18,3,.13);
      if(w>4)box(p,s<0?0xa15f40:0xf9f0da,s*(w/2-1.25),2.28,-.26,1.24,1.2,.52,.24).rotation.z=.3*s;
    }
  }
  function table(p,w=5.2,d=3.1){
    for(const x of [-1,1])for(const z of [-1,1])box(p,wood,x*(w/2-.35),1.22,z*(d/2-.35),.2,2.44,.2);
    box(p,wood,0,2.5,0,w,.24,d,.1);
    for(const s of [-1,1])for(let i=-1;i<=1;i++){
      const chair=group(p,i*w*.33,0,s*(d/2+.69));
      box(chair,pale,0,1.4,0,1.48,.25,1.5,.11);
      box(chair,wood,0,2.23,s*.7,1.53,1.72,.16,.07);
      for(let x of [-.56,.56])for(let z of [-.55,.55])box(chair,wood,x,.71,z,.12,1.42,.12);
      drum(p,linen,i*w*.33,2.65,s*(d/2-.62),.43,.045);
    }
    drum(p,0x73847b,0,2.83,0,.25,.46);
  }
  const sphere=new THREE.SphereGeometry(1,10,8);
  function plant(p){
    drum(p,0xb57855,0,.73,0,.62,1.46);
    drum(p,0x544036,0,1.46,0,.56,.06);
    for(let i=0;i<12;i++){
      const a=i*2.4;
      const leaf=mesh(p,sphere,[0x365d44,0x637f50,0x849764][i%3],Math.sin(a)*.39,2.04+i*.046,Math.cos(a)*.39);
      leaf.scale.set(.29,.93,.13);leaf.rotation.order='YXZ';leaf.rotation.y=a;leaf.rotation.x=.99-i*.06;
    }
  }
  function lounge(p){
    rug(p,10,8.5,0xb9b29f);
    sofa(group(p,0,0,-3.25),8,0xb8c5bc);
    sofa(group(p,4.52,0,.9,-90),3.1,0xba7856);
    sofa(group(p,-4.52,0,.9,90),3.1,0xba7856);
    drum(p,ink,0,.72,.57,.93,1.32);
    drum(p,wood,0,1.4,.57,1.67,.17);
    box(p,pale,-.35,1.55,.46,1,.1,.72).rotation.y=.32;
    drum(p,0x597667,.63,1.68,.66,.23,.42);
  }
  return {group,box,bed,table,sofa,plant,lounge,rug,drum};
})();
