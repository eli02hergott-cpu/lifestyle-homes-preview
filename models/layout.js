// Trace coordinates are in the source drawing's plane. Scale is pixels per foot.
// The origin stays at the upper left, so every segment can be checked against the sheet.
function tracedPlan(name,sheet,description,drawings){
  const {box,group,drum,bed,table,lounge,plant,sofa,rug}=Interiors;
  const walls=0xf5f1e8, oak=0xa07b58,top=0x303b3b,metal=0x919b9b;
  const finishes={wood:0xcaa783,carpet:0xd6c9b6,tile:0xd2d4d0,concrete:0xb7b3aa,deck:0xb19980};
  function floorFinish(mesh,kind){
    const repeat={wood:12,deck:8,carpet:6,tile:6}[kind];
    if(!repeat)return;
    // Use the same texture origin across adjoining rectangles and angled bays.
    const geometry=mesh.geometry=mesh.geometry.clone();
    const {position,uv}=geometry.attributes;
    for(let j=0;j<position.count;j++){
      uv.setXY(j,(mesh.position.x+position.getX(j))/repeat,(mesh.position.z+position.getZ(j))/repeat);
    }
    if(kind==='wood'){
      mesh.material=mesh.material.clone();
      mesh.material.map=oakTexture;
      mesh.material.color.set(0xffffff);
    }else Interiors.finish(mesh,kind);
  }
  function trace(level,d){
    const u=1/d.scale, thickness=d.thickness||.39;
    const p=(a,b,c,e,y,h,color,parent=level.fixtures,r=0)=>{
      return box(parent,color,(a+c)*u/2,y+h/2,(b+e)*u/2,Math.abs(c-a)*u,h,Math.abs(e-b)*u,r);
    };
    // A path alternates solid wall spans and clear openings.
    function run(vertical,row){
      let [fixed,...parts]=row;
      for(let i=0;i<parts.length;i+=2){
        let a=parts[i],b=parts[i+1],t=thickness*d.scale/2;
        const coords=vertical?[fixed-t,a-t,fixed+t,b+t]:[a-t,fixed-t,b+t,fixed+t];
        p(...coords,0,3.96,walls,level.walls);
        p(...coords,3.96,.04,top,level.walls);
      }
    }
    for(const row of d.h)run(false,row);
    for(const row of d.v)run(true,row);
    for(const [a,b,c,e] of d.diagonals||[]){
      const g=group(level.walls,(a+c)*u/2,0,(b+e)*u/2,-Math.atan2(e-b,c-a)*180/Math.PI);
      box(g,walls,0,1.98,0,Math.hypot(c-a,e-b)*u,3.96,thickness);
      box(g,top,0,3.98,0,Math.hypot(c-a,e-b)*u,.04,thickness);
    }
    for(const [x,z] of d.posts||[])box(level.walls,walls,x*u,2,z*u,.68,4,.68);
    for(const [a,b,c,e,kind] of d.openings){
      const length=Math.hypot(c-a,e-b)*u;
      const g=group(level.openings,(a+c)*u/2,0,(b+e)*u/2,-Math.atan2(e-b,c-a)*180/Math.PI);
      if(kind==='pocket'){box(g,walls,0,2,0,length,4,.16)}else if(kind==='garage'){
        for(let j=0;j<4;j++)box(g,0xe4dfd6,0,j+.5,0,length,.97,.18);
      }else if(kind==='door'){
        box(g,0x795134,0,2,0,length,4,.2);
        drum(g,0xc39952,length*.35,3.05,.16,.12,.18);
      }else{
        box(g,walls,0,1,0,length,2,thickness);
        box(g,0xb5d0d6,0,3,0,length,2,.09);
        box(g,0xf9faf8,0,2,0,length,.13,.6);
        const n=Math.ceil(length/3.2);
        for(let j=0;j<=n;j++)box(g,top,length*(j/n-.5),3,0,.1,2,.22);
      }
    }
    for(const [i,[kind,a,b,c,e]] of d.finishes.entries()){
      const y=-.015+i*.001;
      const m=p(a,b,c,e,y-.37,.37,finishes[kind],level.floors);
      floorFinish(m,kind);
    }
    // Beveled bays and non-rectangular porches follow the same drawing coordinates.
    for(const [kind,...points] of d.polygons||[]){
      const counter=kind==='counter';
      const shape=new THREE.Shape();
      for(let i=0;i<points.length;i+=2)shape[i?'lineTo':'moveTo'](points[i]*u,-points[i+1]*u);
      const slab=new THREE.ExtrudeGeometry(shape,{depth:.37,bevelEnabled:false});
      slab.rotateX(-Math.PI/2);
      const color=new THREE.Color(counter?0xd9d0bf:finishes[kind]).convertSRGBToLinear();
      const material=new THREE.MeshStandardMaterial({color});
      const floor=new THREE.Mesh(slab,material);
      floorFinish(floor,kind);
      floor.receiveShadow=true;
      if(counter){
        floor.scale.y=2.88/.37;
        const cap=new THREE.Mesh(slab,new THREE.MeshStandardMaterial({color:new THREE.Color(0xf4f1eb).convertSRGBToLinear()}));
        cap.position.y=2.88;cap.scale.y=.15/.37;
        level.fixtures.add(floor,cap);
      }else{
        floor.position.y=-.389;
        level.floors.add(floor);
      }
    }
    for(const [kind,a,b,c,e,rot=0] of d.fixtures){
      const x=(a+c)*u/2,z=(b+e)*u/2,w=(c-a)*u,l=(e-b)*u;
      const g=group(level.fixtures,x,0,z,rot);
      const vertical=l>w;
      if(['counter','vanity','island'].includes(kind)){
        box(g,kind==='island'?0x4b635f:0xd9d0bf,0,1.44,0,w,2.88,l);
        Interiors.finish(box(g,0xf8f4ee,0,2.955,0,w+2*u,.15,l+2*u,.045),'stone');
        const run=Math.max(w,l),panels=Math.max(1,Math.round(run/2.1));
        const cabinet=group(g,0,0,0,vertical?90:0);
        const depth=Math.min(w,l)/2;
        for(let i=0;i<panels;i++){
          const offset=(i+.5-panels/2)*run/panels;
          for(const side of [-1,1]){
            box(cabinet,kind==='island'?0x526b65:0xe6dfd3,offset,1.55,side*(depth+.025),run/panels-.05,2.38,.05);
            box(cabinet,0xb0915a,offset,2.36,side*(depth+.088),.48,.06,.08);
          }
        }
        if(kind==='vanity'){
          const n=Math.max(w,l)>5.2?2:1;
          for(let i=0;i<n;i++){
            const q=(i+.5)/n-.5;
            drum(g,metal,q*(vertical?0:w),3.052,q*(vertical?l:0),.68,.04);
            drum(g,0xe3eeea,q*(vertical?0:w),3.08,q*(vertical?l:0),.57,.04);
          }
        }
      }else if(kind==='sink'&&rot){
        box(g,metal,0,3.06,0,w,.055,l);
        box(g,0xd5e1df,0,3.11,0,w-.25,.045,l-.25);
      }else if(kind==='sink'){
        p(a,b,c,e,3.035,.055,metal);
        p(a+2,b+2,c-2,e-2,3.09,.03,0xd5e1df);
        const tap=group(g,0,0,0,vertical?90:0);
        const edge=Math.min(w,l)*.43;
        drum(tap,metal,0,3.44,-edge,.062,.78);
        box(tap,metal,0,3.8,-edge*.52,.11,.11,edge+.06,.05);
        drum(tap,metal,0,3.13,0,.12,.035);
      }else if(kind==='range'){
        p(a,b,c,e,3.03,.07,0x30363a);
        for(let i of [-.24,.24])for(let j of [-.24,.24])drum(g,metal,i*w,3.116,j*l,.35,.03);
      }else if(kind==='tub'||kind==='shower'){
        p(a,b,c,e,0,kind==='tub'?1.6:.28,0xf8f7ee,level.fixtures,.12);
        p(a+3,b+3,c-3,e-3,kind==='tub'?1.6:.28,.045,0xbad1ce,level.fixtures,.02);
        if(kind==='tub'){
          drum(g,metal,0,1.66,vertical?l*.32:0,.095,.035);
        }
        if(kind==='shower'){
          const glass=p(a,b,c,e,.33,3.55,0xadd7da);
          glass.material=glass.material.clone();glass.material.transparent=true;glass.material.opacity=.28;
          drum(g,metal,0,.36,0,.13,.05);
        }
      }else if(kind==='wc'){
        box(g,0xfaf9f5,0,1.21,-.9,1.58,2.42,.53,.12);
        drum(g,0xfaf9f5,0,.78,.2,.69,1.56).scale.z=.91;
        drum(g,0xb9d3d6,0,1.57,.2,.44,.035).scale.z=.63;
      }else if(kind==='steps'||kind==='down'){
        const count=Math.max(3,Math.round(Math.max(w,l)/.85));
        if(kind==='down'){
          for(const side of [-1,1]){
            box(g,walls,vertical?side*(w/2+.16):0,-2.2,vertical?0:side*(l/2+.16),vertical?.32:w,4.4,vertical?l:.32);
          }
        }
        for(let i=0;i<count;i++){
          const height=(i+1)*Math.min(.55,4.3/count);
          const t=(i+.5)/count-.5;
          const y=kind==='down' ? height-4.4 : height;
          const rise=kind==='down' ? .32 : height;
          box(g,i%2?oak:0xb38c65,vertical?0:w*t,y-rise/2,vertical?l*t:0,vertical?w:w/count-.018,rise,vertical?l/count-.018:l);
        }
      }else if(kind==='fridge'||kind==='washer'){
        p(a,b,c,e,0,kind==='fridge'?4.35:3.1,metal,level.fixtures,.08);
        if(kind==='washer')drum(g,0x384344,0,3.11,0,.78,.04);
      }else if(kind==='hearth'){
        p(a,b,c,e,0,3.45,0x9c8776);p(a-2,b-2,c+2,e+2,3.45,.23,oak);
      }
    }
  }
  let oakTexture;
  return {
    name,sheet,description,
    floors:drawings.map(d=>{
      const [a,b,c,e]=d.bounds,s=d.scale;
      return {name:d.name,center:[(a+c)/2/s,1.8,(b+e)/2/s],width:(c-a)/s,depth:(e-b)/s,labels:d.labels.map(([text,x,y])=>[text,x/s,-y/s])};
    }),
    finish(levels){oakTexture=oakFloorTexture();drawings.forEach((d,i)=>trace(levels[i],d))},
    furnish(levels){
      drawings.forEach((d,i)=>{
        for(const [type,x,z,rot=0,sz=5,color] of d.furniture){
          const g=group(levels[i].furniture,x/d.scale,0,z/d.scale,rot);
          if(type==='bed')bed(g,sz,color);
          if(type==='sofa')sofa(g,sz,color);
          if(type==='dining')table(g,sz);
          if(type==='lounge')lounge(g);
          if(type==='plant')plant(g);
          if(type==='stool'){drum(g,top,0,1.15,0,.12,2.3);drum(g,oak,0,2.4,0,.68,.23)}
          if(type==='desk'){
            box(g,oak,0,2.45,0,sz,.2,2.25);
            for(let side of [-1,1])box(g,oak,side*(sz/2-.25),1.2,0,.25,2.4,2);
            box(g,top,0,3.25,-.4,2.2,1.25,.2);
            sofa(group(g,0,0,2.25,180),2.3,0x738880);
          }
        }
      });
    }
  };
}
