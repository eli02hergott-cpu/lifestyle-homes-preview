// Furniture dimensions are in feet. Local +Z points toward the foot of a bed
// or the front of a seat. Positions are independent of the structural layers.
const Interiors = (() => {
  const wood = 0x956746, pale = 0xe5d6bd, linen = 0xf6f1e5, ink = 0x324345;
  const materials = new Map(), geometry = new Map();
  // Procedural, repeatable surface maps. Reuse one texture per finish across floors.
  const maps=new Map();
  function surface(kind){
    if(maps.has(kind))return maps.get(kind);
    const canvas=document.createElement('canvas');
    const size=512;
    canvas.width=canvas.height=size;
    const ctx=canvas.getContext('2d');
    let state=63;
    const rand=()=>((state=Math.imul(state,1664525)+1013904223>>>0)/4294967296);
    ctx.fillStyle='#fff';ctx.fillRect(0,0,size,size);
    if(kind==='rug'){
      ctx.strokeStyle='#928779';ctx.lineWidth=4;
      for(const pad of [6,14,42])ctx.strokeRect(pad,pad,size-2*pad,size-2*pad);
      ctx.lineWidth=2;
      for(let i=0;i<4;i++){
        for(let x=28;x<500;x+=19){
          ctx.beginPath();ctx.moveTo(x-8,28);ctx.lineTo(x,18);ctx.lineTo(x+8,28);
          ctx.lineTo(x,38);ctx.closePath();ctx.stroke();
        }
        ctx.translate(size,0);ctx.rotate(Math.PI/2);
      }
      ctx.strokeStyle='#b9b1a5';
      for(let y=80;y<480;y+=88)for(let x=80;x<480;x+=88){
        ctx.beginPath();ctx.moveTo(x,y-28);ctx.lineTo(x+28,y);
        ctx.lineTo(x,y+28);ctx.lineTo(x-28,y);ctx.closePath();ctx.stroke();
      }
    }else if(kind==='tile'){
      for(let i=0;i<size;i+=128)for(let j=0;j<size;j+=128){
        ctx.fillStyle='rgba(80,66,54,'+rand()*.07+')';ctx.fillRect(i,j,128,128);
        ctx.strokeStyle='#aaa69e';ctx.lineWidth=2;ctx.strokeRect(i,j,128,128);
      }
    }else if(kind==='timber'||kind==='deck'){
      for(let y=0;y<size;y++){
        ctx.strokeStyle='rgba(73,46,21,'+(rand()*.23)+')';
        ctx.beginPath();ctx.moveTo(0,y);
        ctx.bezierCurveTo(140,y+rand()*9-5,290,y+rand()*9-5,size,y);
        ctx.stroke();
      }
      if(kind==='deck')for(let y=0;y<size;y+=32){
        ctx.fillStyle='#938474';ctx.fillRect(0,y,size,2);
      }
    }else if(kind==='stone'){
      for(let j=0;j<12;j++){
        let x=rand()*size;
        ctx.beginPath();ctx.moveTo(x,0);
        for(let y=0;y<=size;y+=8){
          x+=rand()*17-6;
          ctx.lineTo(x,y);
        }
        ctx.strokeStyle='#c4bbad60';ctx.lineWidth=rand()*2+.5;ctx.stroke();
      }
    }else if(kind==='linen'){
      ctx.fillStyle='#cfc3af70';
      for(let i=0;i<size;i+=4){ctx.fillRect(i,0,1,size);ctx.fillRect(0,i,size,1)}
    }
    const pixels=ctx.getImageData(0,0,size,size);
    const noise=kind==='carpet'?42:kind==='stone'?9:18;
    for(let i=0;i<pixels.data.length;i+=4){
      const d=rand()*noise;
      for(let k=0;k<3;k++)pixels.data[i+k]-=d;
    }
    ctx.putImageData(pixels,0,0);
    const texture=new THREE.CanvasTexture(canvas);
    texture.wrapS=texture.wrapT=THREE.RepeatWrapping;
    texture.encoding=THREE.sRGBEncoding;
    texture.anisotropy=4;
    maps.set(kind,texture);
    return texture;
  }
  function finish(m,kind){
    const key=kind+':'+m.material.uuid;
    if(!materials.has(key)){
      const material=m.material.clone();
      material.map=surface(kind);
      material.roughness=kind==='stone'?.32:kind==='timber'?.54:.88;
      materials.set(key,material);
    }
    m.material=materials.get(key);
    return m;
  }
  function mesh(parent, shape, color, x,y,z) {
    if (!materials.has(color)) materials.set(color,new THREE.MeshStandardMaterial({color:new THREE.Color(color).convertSRGBToLinear(), roughness:.84}));
    const m=new THREE.Mesh(shape,materials.get(color));
    m.position.set(x,y,z);
    m.castShadow=m.receiveShadow=true;
    parent.add(m);
    return color===wood?finish(m,"timber"):m;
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
    finish(box(p,color,0,.066,0,w-.46,.012,d-.46),'rug');
  }
  function bed(p,width=5,color=0x738981){
    rug(p,width+2.3,8.1,0xd2c5ac);
    box(p,wood,0,.66,0,width+.25,1,6.9,.09);
    box(p,wood,0,1.75,-3.45,width+.36,3.4,.25,.08);
    for(let i=0;i<5;i++){
      finish(box(p,0xc5ad92,(i-2)*width/5,2.55,-3.27,width/5-.03,1.55,.19,.085),'linen');
    }
    box(p,linen,0,1.35,0,width,.8,6.68,.24);
    box(p,0xe4ddce,0,1.77,.85,width+.1,.4,5.1,.16);
    finish(box(p,color,0,2,2.3,width+.17,.18,1.74,.07),'linen');
    for(let z of [1.57,1.69,2.91,3.03])box(p,0xe9d9bf,0,2.097,z,width+.06,.014,.04);
    box(p,color,0,1.6,3.36,width+.12,.86,.12,.05);
    box(p,linen,0,1.99,-1.4,width+.1,.24,.62,.1);
    for (let s of [-1,1]) {
      box(p,linen,s*width/4,2,-2.42,width*.46,.48,1.5,.23);
      box(p,color,s*width*.21,2.25,-1.88,width*.29,.5,1,.21);
      const x=s*(width/2+1.22);
      box(p,wood,x,1.03,-2.52,1.75,2,1.62,.07);
      box(p,0xb69762,x,1.49,-1.67,.55,.07,.09,.025);
      drum(p,0xbda26d,x,2.09,-2.52,.33,.1);
      drum(p,ink,x,2.32,-2.52,.1,.64);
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
      finish(box(p,c,x,1.54,.24,step-.04,.44,2.46,.13),'linen');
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
      const place=group(p,i*w*.33,2.64,s*(d/2-.65));
      drum(place,0xb69e76,0,0,0,.51,.028);
      drum(place,linen,0,.04,0,.44,.055);
      box(place,0x819589,0,.09,0,.28,.035,.64,.015).rotation.y=.18;
      drum(place,0xadc3c2,.52,.13,-s*.36,.115,.26);
      box(place,0xc7a870,-.57,.036,0,.048,.044,.68);
    }
    drum(p,0x73847b,0,2.83,0,.25,.46);
    for(let i=0;i<7;i++){
      const a=i*2.4;
      const stem=mesh(p,sphere,i%2?0x688355:0x425e47,.19*Math.sin(a),3.2,.19*Math.cos(a));
      stem.scale.set(.095,.31,.07);stem.rotation.order='YXZ';stem.rotation.y=a;stem.rotation.x=.85;
    }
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
    box(p,0x394b4b,-.35,1.55,.46,1.12,.12,.84).rotation.y=.22;
    box(p,pale,-.35,1.67,.46,1,.12,.72).rotation.y=.38;
    box(p,ink,-.29,1.74,.46,.44,.012,.38).rotation.y=.38;
    drum(p,0x597667,.63,1.68,.66,.23,.42);
  }
  return {group,box,bed,table,sofa,plant,lounge,rug,drum,finish,surface};
})();
