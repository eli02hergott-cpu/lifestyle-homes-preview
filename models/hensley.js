const plan = {
  name: 'Hensley',
  file: 'hensley.glb',
  sheet: '../img/2025-02-hensley-floor-plans-1911.webp',
  description: "The two-car plan includes the optional bonus room and third bath. The main floor has 1,954 sq ft and the finished upper level adds 373 sq ft. Furniture and finishes are illustrative.",
  floors: [
    { name:'Main floor', center:[28.4,1.8,-28.25], width:57,depth:57,
      labels:[['Dining',6,44],['Kitchen',6,30],['Great room',22,34],['Primary suite',49,40],
        ['Bedroom 2',6,7],['Bedroom 3',26,12],['Foyer',16,17],['Garage',45,13],
        ['Bath 2',5,21],['Bath',37,42],['Closet',37,33],['Laundry',52,27],['Rear porch',22,51]] },
    { name:'Bonus level', center:[39.7,11.9,-16.6],width:24,depth:32,
      labels:[['Bonus room',44,14],['Bath 3',43.5,27.6],['Landing',35,22.6]] }
  ],
  furnish(levels) {
    const {group,bed,table,lounge,plant,sofa,box,drum}=Interiors;
    const lower=levels[0].furniture,upper=levels[1].furniture;
    // X runs left to right on the sheet, positive plan depth runs toward the rear.
    const at=(x,d,a=0)=>group(lower,x,0,-d,a);
    bed(at(52.4,40.8,-90),6.3,0x758782);
    bed(at(4.56,7.82,90),4.5,0xab7c60);
    bed(at(28.5,12.3,-90),5,0x62798a);
    table(at(6.3,44));
    lounge(at(22.3,34.2,180));
    plant(at(30.1,42.3));plant(at(1.9,47.9));plant(at(44.7,48.5));
    const patio=at(23,50.2);
    sofa(group(patio,5.4,0,0,-90),5.8,0x88998d);
    sofa(group(patio,-5.4,0,0,90),5.8,0x88998d);
    drum(patio,0x997157,0,.74,0,1.68,1.45);
    plant(at(14.4,54.4));plant(at(30.9,54.4));
    for(let d of [31.7,34.4,37.1]){
      drum(lower,0x544a40,11.8,1.2,-d,.13,2.4);
      drum(lower,0xad7a52,11.8,2.4,-d,.72,.21);
    }
    bed(group(upper,43.5,10.1,-8.8,90),5,0x738485);
    box(upper,0x966644,48.65,1.35+10.1,-17.4,1.85,2.7,5.1,.06);
    plant(group(upper,40.8,10.1,-15.4));
  },
  finish(levels) {
    // The original cutaway sealed Bath 3. Rebuild the cut at the matching
    // stair and closet returns, with a 2 ft 4 in bathroom door and attic access.
    const {box}=Interiors, upper=levels[1];
    const slab=(a,b,c,d,color)=>box(upper.floors,color,(a+c)/2,9.9,-(b+d)/2,c-a,.4,d-b);
    slab(39.04,2.57,50.38,13.91,0xe3d5c3);
    slab(32.65,13.57,50.38,20.91,0xe3d5c3);
    slab(33.55,20.91,50.38,24.91,0xe3d5c3);
    slab(38.73,24.91,48.4,30.74,0xcac8bf);
    function wall(a,b,c,d){
      box(upper.walls,0xf1ede1,(a+c)/2,12.08,-(b+d)/2,c-a,3.96,d-b);
      box(upper.walls,0x303737,(a+c)/2,14.08,-(b+d)/2,c-a,.04,d-b);
    }
    [
      [28.78,24.41,35.38,24.91],[38.04,24.41,45.04,24.91],[47.37,24.41,50.38,24.91],
      [38.73,24.91,39.06,30.74],[39.06,30.4,48.4,30.74],[48.07,24.91,48.4,30.4],
      [50.04,2.57,50.38,24.41],[46.21,2.57,50.04,2.9],[39.04,2.57,43.21,2.9],
      [39.04,2.9,39.38,13.91],[32.65,13.57,39.04,13.91],[32.65,13.91,32.99,20.57],
      [29.81,20.57,35.29,20.91],[34.96,19.32,35.29,20.57],[34.96,13.91,35.29,15.32]
    ].forEach(args=>wall(...args));
    box(upper.openings,0x9ebbc4,44.71,13.06,-2.74,3,1.94,.12);
    box(upper.openings,0xf5f3ef,44.71,11.07,-2.74,3,1.94,.33);
    box(upper.openings,0x946948,45.15,12.1,-26.04,.14,4,2.26);
    // Last five exposed risers, registered to the treads in the main-floor mesh.
    for(let i=0;i<5;i++)box(upper.fixtures,0xb48b63,29.79+i*.836,6.90+i*.57,-22.62,.84,.61,3.45);
  }
};
