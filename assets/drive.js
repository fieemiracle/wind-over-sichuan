function createSUV(){
  const root=new THREE.Group(), TAU=Math.PI*2, halfpi=Math.PI*.5, V=THREE.Vector3;
  const ivory=0xf6eedb, pearl=0xe0dccf, black=0x15191c, graphite=0x2c3339, iron=0x43484b, steel=0x919b9d, ink=0x0e1114;
  const paint=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.57,metalness:.085});
  const brake=new THREE.MeshBasicMaterial({color:0xf5261a});
  const sheen=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.25,metalness:.06,emissive:0x080e13});
  const lamp=new THREE.MeshBasicMaterial({vertexColors:true});
  // Batch the whole shell into one buffer per finish.
  class Batch{
    constructor(){this.p=[];this.n=[];this.c=[];this.i=[]}
    add(g,col,x=0,y=0,z=0,rx=0,ry=0,rz=0){
      if(rx||ry||rz)g.applyMatrix4(new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(rx,ry,rz)));
      let c=new THREE.Color(col),a=g.attributes.position,b=g.attributes.normal,base=this.p.length/3;
      for(let i=0;i<a.count;i++){
        this.p.push(a.getX(i)+x,a.getY(i)+y,a.getZ(i)+z);this.n.push(b.getX(i),b.getY(i),b.getZ(i));this.c.push(c.r,c.g,c.b)
      }
      if(g.index){for(let i of g.index.array)this.i.push(base+i)}
      else for(let k=0;k<a.count;k++)this.i.push(base+k)
    }
    box(col,x,y,z,w,h,d,r=0,rx=0,ry=0,rz=0){
      let k=r?3:1,g=new THREE.BoxGeometry(w,h,d,k,k,k);
      if(r){
        let a=g.attributes.position,n=g.attributes.normal,p=new V(),m=new V();
        r=Math.min(w*.499,h*.499,d*.499,r);
        for(let i=0;i<a.count;i++){
          p.fromBufferAttribute(a,i);
          m.set(Math.abs(p.x)>.35*w?Math.sign(p.x):0,Math.abs(p.y)>.35*h?Math.sign(p.y):0,Math.abs(p.z)>.35*d?Math.sign(p.z):0).normalize();
          p.set(Math.sign(p.x)*(w/2-r),Math.sign(p.y)*(h/2-r),Math.sign(p.z)*(d/2-r)).addScaledVector(m,r);
          a.setXYZ(i,p.x,p.y,p.z);n.setXYZ(i,m.x,m.y,m.z)
        }
      }
      this.add(g,col,x,y,z,rx,ry,rz)
    }
    face(col,P,dir){
      let n=new V().crossVectors(new V().subVectors(new V(...P[1]),new V(...P[0])),new V().subVectors(new V(...P[2]),new V(...P[0]))).normalize();
      let flip=n.dot(new V(...dir))<0,b=this.p.length/3;
      if(flip)n.negate();
      for(let j=0;j<P.length;j++){
        this.p.push(...P[j]);this.n.push(n.x,n.y,n.z);let c=new THREE.Color(Array.isArray(col)?col[j]:col);this.c.push(c.r,c.g,c.b)
      }
      for(let j=1;j<P.length-1;j++)this.i.push(b,b+j+(flip?1:0),b+j+(flip?0:1))
    }
    mesh(mat){
      let g=new THREE.BufferGeometry();
      g.setAttribute('position',new THREE.Float32BufferAttribute(this.p,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(this.n,3));g.setAttribute('color',new THREE.Float32BufferAttribute(this.c,3));g.setIndex(this.i);
      return new THREE.Mesh(g,mat)
    }
  }
  const shell=new Batch(),glass=new Batch(),led=new Batch(),stop=new Batch(),rim=new Batch(),B=(...a)=>shell.box(...a);
  function loft(c,rows){
    let previous;
    for(const [y,w,f,b,r] of rows){
      const p=[];
      for(let j=0;j<4;j++){
        let cx=(j===0||j===3)?w-r:r-w,cz=j<2?b-r:f+r;
        for(let k=0;k<=5;k++){
          let a=(j+k/5)*halfpi;p.push([cx+Math.cos(a)*r,y,cz+Math.sin(a)*r])
        }
      }
      if(previous){
        for(let j=0;j<p.length;j++){
          let k=(j+1)%p.length;
          shell.face(c,[previous[j],p[j],p[k],previous[k]],[p[k][0],0,p[k][2]-(f+b)*.5])
        }
      }else shell.face(c,p,[0,-1,0]);
      previous=p
    }
    shell.face(c,previous,[0,1,0])
  }
  // Continuous lower panels with actual cutouts for wheel wells.
  const arches=[-1.372,1.466],sides=[-1,1];
  const flank=new THREE.Shape();
  flank.moveTo(-2.11,.38);
  for(let z of arches){
    flank.lineTo(z-.458,.38);flank.absarc(z,.402,.458,Math.PI,0,true);flank.lineTo(z+.458,z>0?.464:.38)
  }
  flank.lineTo(2.114,.464);flank.lineTo(2.114,.912);flank.lineTo(-2.11,.912);flank.closePath();
  const ext=(shape,depth,bev)=>new THREE.ExtrudeGeometry(shape,{depth,curveSegments:10,bevelThickness:bev,bevelSize:bev,bevelSegments:1,bevelEnabled:true}).translate(0,0,-depth/2);
  shell.add(ext(flank,1.805,.012),ivory,0,0,0,0,-halfpi);
  B(ink,0,.487,0,1.39,.392,4.21,.045);
  B(black,0,.346,0,1.66,.146,1.79,.04);
  loft(ivory,[[.891,.915,-2.126,2.127,.15],[.949,.931,-2.158,2.16,.145],[1.075,.924,-2.144,2.164,.144],[1.136,.894,-2.089,2.123,.124]]);
  loft(black,[[1.13,.895,-1.173,2.125,.126],[1.735,.819,-.596,2.012,.117],[1.776,.79,-.537,1.986,.119]]);
  loft(graphite,[[1.736,.829,-.618,2.028,.143],[1.793,.805,-.595,2.012,.156],[1.82,.74,-.498,1.946,.138]]);
  // Windshield and backlight, with cool sky graded across the glass.
  const tint=[0x16232b,0x16232b,0x577384,0x577384];
  glass.face(tint,[[-.751,1.175,-1.136],[.751,1.175,-1.136],[.694,1.695,-.64],[-.694,1.695,-.64]],[0,0,-1]);
  let back=(x,y,d=0)=>[x,y,2.128-(y-1.13)*.18678+d];
  glass.face(tint,[back(-.72,1.19),back(.72,1.19),back(.672,1.677),back(-.672,1.677)],[0,0,1]);
  for(let i=0;i<7;i++){
    let y=1.23+i*.063; B(0x32414a,0,y,back(0,y,.001)[2],1.328,.003,.002)
  }
  B(black,.29,1.254,2.121,.481,.026,.028,.009,.0,0,-.135);
  B(black,.494,1.23,2.117,.094,.038,.046,.012);
  B(black,0,1.741,2.02,1.57,.075,.215,.03);
  stop.box(0xffffff,0,1.733,2.13,.577,.025,.011);
  for(let s of sides){
    let side=(y,z,d=0)=>[s*(.898-.12562*(y-1.13)+d),y,z];
    for(let [a,b,c,d] of [[-1.005,.073,.073,-.543],[.158,1.031,1.031,.158],[1.125,1.918,1.828,1.125]]){
      glass.face(tint,[side(1.18,a),side(1.18,b),side(1.681,c),side(1.681,d)],[s,0,0])
    }
    B(iron,.896*s,1.142,.466,.022,.033,2.99,.007);
    B(black,.93*s,.953,.454,.005,.013,2.705);
    // Thick black wheel arch mouldings with a slim edge highlight.
    for(let z of arches){
      const trim=new THREE.Shape();
      trim.moveTo(-.527,.38);trim.absarc(0,.402,.527,Math.PI,0,true);trim.lineTo(.527,.38);
      trim.lineTo(.446,.38);trim.absarc(0,.402,.446,0,Math.PI,false);trim.lineTo(-.446,.38);trim.closePath();
      shell.add(ext(trim,.092,.009),graphite,s*.938,0,z,0,-halfpi);
      B(black,.836*s,.289,z+.465,.289,.36,.043,.013,-.115);
      for(let t of [.314,.942,1.55,2.199,2.827]){
        B(iron,.996*s,.402+.49*Math.sin(t),z+.49*Math.cos(t),.009,.025,.025)
      }
    }
    B(graphite,s*.918,.446,.047,.085,.151,1.85,.022);
    B(black,s*.921,.347,.047,.188,.07,1.974,.026);
    B(steel,s*1.009,.357,.047,.022,.026,1.829);
    for(let z of [-.862,.113,1.082]){
      let low=(z>1?.828:z<-.8?.548:.507);
      B(iron,.915*s,(low+.891)*.5,z,.005,.891-low,.011);
      B(iron,.930*s,.991,z,.008,.181,.011);
    }
    for(let z of [-.079,.887]){
      B(graphite,s*.929,1.021,z,.041,.063,.209,.018);
      B(pearl,s*.957,1.025,z,.044,.034,.189,.014)
    }
    B(black,.966*s,1.184,-.949,.217,.061,.086,.021,0,0,s*.16);
    B(graphite,1.064*s,1.235,-.961,.231,.138,.147,.051);
    B(ivory,1.064*s,1.271,-.978,.233,.081,.122,.034);
    B(steel,1.069*s,1.231,-.884,.174,.082,.012,.005);
    B(black,s*.798,.516,2.042,.263,.152,.211,.034);
    B(black,s*.801,.474,-1.998,.263,.159,.298,.034)
  }
  // Tailgate with recessed spare, hinges, tail-light surrounds and tow points.
  B(pearl,0,.868,2.159,1.219,.51,.026,.012);
  B(ivory,0,.872,2.176,1.186,.486,.022,.01);
  B(black,0,.527,2.112,1.885,.191,.298,.055);
  B(black,0,.463,2.112,1.333,.251,.298,.072);
  B(graphite,0,.599,2.11,1.775,.056,.276,.016);
  B(steel,0,.351,2.129,1.22,.154,.263,.046);
  B(black,0,.497,2.261,.659,.203,.044,.019);
  B(iron,0,.617,2.267,.52,.023,.055,.009);
  for(let s of sides){
    let x=s*.754;
    B(ink,x,.885,2.158,.202,.442,.082,.04);
    B(0x7c140f,x,.898,2.19,.164,.385,.032,.015);
    B(0x420e0c,x,.899,2.204,.103,.268,.014);
    for(let y of [.764,1.019]) {
      stop.box(0xffffff,x,y,2.214,.151,.039,.018,.008);
      stop.box(0xffffff,x,y+.052,2.214,.151,.019,.018,.006);
    }
    stop.box(0xffffff,x+s*.064,.909,2.212,.024,.273,.021,.009);
    led.box(0xe1d7c6,x,.884,2.214,.105,.027,.013);
    B(0xa92617,x,.517,2.261,.197,.049,.019,.009);
    B(black,s*.479,.367,2.26,.176,.088,.057,.017);
    B(0xc64722,s*.479,.324,2.29,.113,.056,.042,.018);
  }
  for(let y of [.735,1.063])B(iron,-.586,y,2.193,.102,.048,.039,.012);
  B(black,.531,1.021,2.199,.143,.065,.049,.02);
  B(black,0,1.117,2.215,.428,.424,.215,.054);
  // Nose, inset round lamps and protective front bumper.
  B(black,0,.506,-2.097,1.873,.276,.308,.074);
  B(steel,0,.401,-2.129,1.259,.176,.26,.037);
  B(graphite,0,.835,-2.146,1.72,.392,.123,.059);
  B(ink,0,.837,-2.201,1.019,.322,.027,.013);
  for(let x=-.455;x<=.46;x+=.09)B(iron,x,.841,-2.222,.028,.251,.028,.007);
  B(ivory,0,1.135,-1.594,1.315,.045,.853,.022);
  for(let s of sides){
    shell.add(new THREE.CylinderGeometry(.144,.144,.045,28),ink,.681*s,.844,-2.208,halfpi);
    led.add(new THREE.TorusGeometry(.108,.014,6,28),0xf7f3d7,.681*s,.844,-2.234,0,Math.PI);
    B(steel,.681*s,.844,-2.24,.145,.049,.012);
    B(black,.7*s,.494,-2.249,.212,.09,.035,.014);
    led.box(0xffcb7d,.7*s,.494,-2.27,.141,.041,.016)
  }
  // Expedition rack, strapped waterproof duffel and olive tool case.
  for(let s of sides){
    for(let z of [-.318,.548,1.574])B(black,s*.647,1.831,z,.093,.106,.145,.022);
    B(graphite,s*.674,1.905,.64,.048,.067,2.18,.018);
    B(black,s*.674,2.001,.79,.045,.035,1.82,.011);
    for(let z of [-.091,.644,1.653])B(black,s*.674,1.954,z,.039,.107,.042,.008);
  }
  for(let i=0;i<8;i++)B(black,0,1.899,-.391+.293*i,1.343,.048,.068,.009);
  B(0x646648,-.318,2.023,1.037,.546,.204,1.177,.061);
  B(0x383c30,-.318,2.068,1.037,.55,.025,1.182,.012);
  B(0x77785a,-.318,2.098,1.037,.546,.065,1.18,.031);
  for(let x of [-.494,-.144]){
    B(0x464e3f,x,2.032,1.035,.044,.211,1.213,.013);
    B(steel,x,2.051,1.644,.06,.068,.02,.005)
  }
  B(0xc36125,.31,2.041,.981,.549,.254,1.258,.122);
  B(0xe87c2c,.304,2.038,.96,.542,.267,1.042,.118);
  for(let z of [.572,1.379]){
    B(0x352d28,.3,2.048,z,.584,.262,.066,.032);
    B(steel,.306,2.18,z,.103,.016,.082,.006)
  }
  B(black,.313,2.022,1.607,.183,.046,.029,.011);
  B(iron,0,1.941,1.721,1.368,.066,.041,.015);
  // Tyres: curved sidewalls, staggered shoulders, machined spokes and lug nuts.
  const section=[[.211,-.137],[.254,-.143],[.283,-.15],[.345,-.144],[.378,-.12],[.393,-.089],[.393,.089],[.378,.12],[.345,.144],[.283,.15],[.254,.143],[.211,.137]];
  rim.add(new THREE.LatheGeometry(section.map(([r,x])=>new THREE.Vector2(r,x)),40),0x222528,0,0,0,0,0,-halfpi);
  const disk=(x,r,h,c,n=36)=>rim.add(new THREE.CylinderGeometry(r,r,h,n),c,x,0,0,0,0,-halfpi);
  disk(0,.234,.263,black);disk(.133,.204,.012,iron);disk(.14,.173,.009,black);
  for(let [r,d,c,x] of [[.224,.012,steel,.143],[.204,.011,iron,.141],[.261,.005,graphite,.148],[.345,.006,graphite,.143]]){
    rim.add(new THREE.TorusGeometry(r,d,5,36),c,x,0,0,0,halfpi)
  }
  for(let j=0;j<32;j++){
    let a=j*TAU/32;
    rim.box(0x1d2022,0,.392*Math.cos(a),.392*Math.sin(a),.235,.021,.056,0,a,(j%2?1:-1)*.104);
    for(let s of sides){
      let b=a+s*.036;
      rim.box(0x25272a,s*.116,.376*Math.cos(b),.376*Math.sin(b),.057,.036,.055,0,b)
    }
  }
  disk(.149,.085,.042,graphite,12);disk(.174,.038,.009,steel,12);
  for(let j=0;j<6;j++){
    let a=j*TAU/6,cy=Math.cos(a),cz=Math.sin(a);
    rim.box(0x697276,.15,.138*cy,.138*cz,.026,.158,.062,0,a);
    rim.box(graphite,.165,.145*cy,.145*cz,.008,.127,.022,0,a);
    rim.box(steel,.176,.061*cy,.061*cz,.014,.018,.018,0,a)
  }
  const wheel=rim.mesh(paint),wheels=[];
  for(let s of sides)for(let z of arches){
    let pivot=new THREE.Group(),w=wheel.clone();
    pivot.position.set(s*.844,.402,z);pivot.add(w);root.add(pivot);wheels.push({pivot,w,s,z})
  }
  wheel.rotation.y=-halfpi;wheel.position.set(.004,1.142,2.271);root.add(wheel);
  root.add(shell.mesh(paint),glass.mesh(sheen),led.mesh(lamp),stop.mesh(brake));
  root.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true}});
  function texture(w,h,draw){
    let c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'));
    let t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return t
  }
  const plate=texture(480,144,c=>{
    c.fillStyle='#1551ad';c.fillRect(0,0,480,144);
    c.strokeStyle='#fffbec';c.lineWidth=6;c.strokeRect(8,8,464,128);
    c.font='bold 107px "PingFang SC","Microsoft Yahei",sans-serif';c.fillStyle='#fff';c.textAlign='center';c.textBaseline='middle';c.fillText('川A·318',240,77,435)
  });
  const tag=new THREE.Mesh(new THREE.PlaneGeometry(.566,.17),new THREE.MeshBasicMaterial({map:plate}));tag.position.set(0,.496,2.287);root.add(tag);
  const ao=texture(256,512,c=>{
    function oval(x,y,rx,ry,a){
      c.save();c.translate(x,y);c.scale(rx,ry);
      let g=c.createRadialGradient(0,0,0,0,0,1);
      g.addColorStop(0,'rgba(0,0,0,'+a+')');g.addColorStop(.57,'rgba(0,0,0,'+(a*.78)+')');g.addColorStop(1,'rgba(0,0,0,0)');
      c.fillStyle=g;c.fillRect(-1,-1,2,2);c.restore()
    }
    oval(128,256,125,255,.76);
    for(let z of arches){
      oval(128,256+80*z,113,126,.55);
      for(let s of sides)oval(128+s*67.52,256+80*z,26,38,.93)
    }
  });
  const shadow=new THREE.Mesh(new THREE.PlaneGeometry(3.2,6.4),new THREE.MeshBasicMaterial({map:ao,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1}));
  shadow.position.y=.028;shadow.rotation.x=-halfpi;root.add(shadow);root.userData.shadow=shadow;
  let angle=0;
  root.userData.drive=(speed=0,steer=0,braking=false,dt=0)=>{
    angle=(angle-speed*dt/.402)%TAU;
    for(let {pivot,w,s,z} of wheels){
      pivot.rotation.y=(s<0?Math.PI:0)-(z<0?steer*.43:0);
      w.rotation.x=s*angle
    }
    brake.color.setHex(braking?0xff3920:0xb61d16);
    if(braking)brake.color.multiplyScalar(1.85)
  };
  root.userData.drive();
  return root
}

// Generated locally, in the user's first sound gesture. All pitches below are MIDI.
function createAudioTrip() {
  let ctx, master, play, enabled = false, sleep;
  const random = Math.random, hz = n => 440 * 2 ** ((n - 69) / 12);
  const limit = x => Math.max(0, Math.min(1, x));
  const doc = typeof document === 'undefined' ? null : document;

  function init() {
    const Ctx = globalThis.AudioContext || globalThis.webkitAudioContext;
    if (!Ctx) return false;
    ctx = new Ctx({ latencyHint: 'playback' });
    const sr = ctx.sampleRate;
    function level(to, value = 1) {
      const node = ctx.createGain();
      node.gain.value = value;
      node.connect(to);
      return node;
    }
    function filter(to, type, frequency, q = 0.707) {
      const node = ctx.createBiquadFilter();
      node.type = type;
      node.frequency.value = frequency;
      node.Q.value = q;
      node.connect(to);
      return node;
    }
    function pan(to, x) {
      if (!ctx.createStereoPanner) return to;
      const node = ctx.createStereoPanner();
      node.pan.value = x;
      node.connect(to);
      return node;
    }
    function wave(amps) {
      return ctx.createPeriodicWave(new Float32Array(amps.length + 1), new Float32Array([0, ...amps]));
    }
    function oscillator(to, freq, shape, t, stop) {
      const node = ctx.createOscillator();
      node.frequency.value = freq;
      if (shape) node.setPeriodicWave(shape);
      node.connect(to);
      node.start(t);
      if (stop) node.stop(stop);
      return node;
    }
    function envelope(to, t, peak, attack, hold, decay) {
      const g = level(to, 0);
      g.gain.setValueAtTime(0, t);
      g.gain.linearRampToValueAtTime(peak, t + attack);
      g.gain.linearRampToValueAtTime(peak * 0.83, t + attack + hold);
      g.gain.exponentialRampToValueAtTime(0.00001, t + attack + hold + decay);
      return g;
    }
    master = level(ctx.destination, 0);
    const mix = filter(master, 'highpass', 23);
    const outdoors = filter(mix, 'lowpass', 11500);
    const music = level(mix);
    const nature = level(outdoors);
    // A diffuse hillside reflection for instruments and distant wildlife.
    const ir = ctx.createBuffer(2, Math.round(sr * 2.65), sr);
    for (let ch = 0; ch < 2; ch++) {
      const a = ir.getChannelData(ch);
      const start = Math.floor((0.042 + ch * 0.008) * sr);
      for (let i = start; i < a.length; i++) {
        const s = (i - start) / sr;
        a[i] = (2 * random() - 1) * Math.min(1, 17 * s) * Math.exp(-2.5 * s) * 0.015 * Math.sqrt(44100 / sr);
      }
    }
    const echo = ctx.createConvolver();
    echo.normalize = false;
    echo.buffer = ir;
    echo.connect(mix);
    const send = filter(echo, 'lowpass', 4500);
    music.connect(level(send, 0.45));
    nature.connect(level(send, 0.62));

    // Independent offsets in one shared noise buffer keep the stereo layers decorrelated.
    const noise = ctx.createBuffer(1, Math.round(sr * 5.83), sr);
    const data = noise.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = random() * 2 - 1;
    function noiseSource(to, t, stop) {
      const source = ctx.createBufferSource();
      source.buffer = noise;
      source.loop = true;
      source.playbackRate.value = 0.86 + random() * 0.25;
      source.connect(to);
      source.start(t, random() * 4);
      if (stop) source.stop(stop);
    }
    function wash(to, freq, q, x) {
      const g = level(pan(to, x), 0);
      const f = filter(g, 'bandpass', freq, q);
      noiseSource(f, 0);
      return { volume: g.gain, freq: f.frequency };
    }
    const airL = wash(outdoors, 300, 0.82, -0.78);
    const airR = wash(outdoors, 360, 0.83, 0.78);
    const stream = wash(outdoors, 1260, 0.65, -0.38);
    const tyres = wash(outdoors, 225, 0.58, 0.12);
    const grit = wash(outdoors, 1750, 0.91, -0.09);
    const body = wash(mix, 96, 1.3, 0);
    const motor = level(filter(mix, 'lowpass', 515), 0);
    const motorTone = wave([1, 0.54, -0.31, 0.21, 0.1, -0.09, 0.04, 0.018]);
    const engine = oscillator(motor, 26, motorTone, 0);

    // D major pentatonic. Eight two-bar phrases, with room for the landscape.
    const beat = 60 / 72;
    const chords = [[50,57,66],[47,54,62],[45,52,59],[50,57,64],
                    [47,54,62],[50,57,66],[45,52,62],[50,57,62]];
    const strings = wave([1, 0.32, 0.17, 0.075, 0.04, 0.022, 0.016]);
    const reed = wave([1, 0.24, 0.065, 0.043, 0.015]);
    const calls = [
      [[4,69,1.35],[5.5,71,0.45],[6,74,2.3]],
      [[1,71,1.1],[2.5,69,0.45],[3,66,2.35]],
      [],
      [[0.5,64,0.75],[1.5,66,0.5],[2,69,2.4],[5,64,1.3]],
      [],
      [[2.5,66,1.2],[4,69,0.8],[5,74,1.4],[6.5,76,1.15]],
      [[0,74,1.45],[2,71,0.9],[3,69,2.7]],
      []
    ];
    // A short pick attack and separately decaying string partials, tuned around D4.
    const pick = ctx.createBuffer(1, Math.round(sr * 3.8), sr);
    const p = pick.getChannelData(0);
    for (let i = 0; i < p.length; i++) {
      const s = i / sr, phase = 2 * Math.PI * hz(62) * s;
      p[i] = Math.min(1, s * 180) * (
        0.52 * Math.sin(phase) * Math.exp(-2.05 * s) +
        0.24 * Math.sin(phase * 2.002) * Math.exp(-3.4 * s) +
        0.14 * Math.sin(phase * 3.008) * Math.exp(-5 * s) +
        0.08 * Math.sin(phase * 5.021) * Math.exp(-8 * s) +
        0.05 * data[i] * Math.exp(-105 * s));
    }
    function pluck(t, n, strength) {
      const node = ctx.createBufferSource();
      node.buffer = pick;
      node.playbackRate.value = hz(n) / hz(62);
      node.connect(level(pan(music, -0.38 + 0.36 * random()), strength));
      node.start(t);
    }
    function flute(t, n, d) {
      const freq = hz(n), end = t + d + 0.6;
      const out = pan(music, 0.24);
      const g = envelope(out, t, 0.055, 0.14, d - 0.23, 0.66);
      const voice = oscillator(g, freq, reed, t, end);
      voice.frequency.setValueAtTime(freq * 0.984, t);
      voice.frequency.exponentialRampToValueAtTime(freq, t + 0.12);
      const vibrato = level(voice.frequency, 0);
      vibrato.gain.setValueAtTime(0, t + 0.12);
      vibrato.gain.linearRampToValueAtTime(freq * 0.0038, t + 0.56);
      oscillator(vibrato, 4.6 + random() * 0.6, null, t, end);
      const breath = envelope(out, t, 0.019, 0.09, d - 0.2, 0.45);
      noiseSource(filter(breath, 'bandpass', freq * 3.6, 2.6), t, end);
    }
    function phrase(t, index) {
      const i = index % chords.length, chord = chords[i];
      for (const note of chord) {
        for (const side of [-1, 1]) {
          const start = t + random() * 0.23;
          const g = envelope(pan(music, side * 0.68), start, 0.023, 1.65, 5.2, 4.05);
          oscillator(g, hz(note) * (1 + side * 0.0022), strings, start, start + 11);
        }
      }
      const [low, mid, high] = chord;
      const notes = (index % 3 === 0)
        ? [[0, mid], [0.75, low + 12], [1.5, high], [3, mid + 12], [6, low + 12]]
        : [[0, low + 12], [1.5, high], [3.5, mid + 12], [5, mid], [6.5, high]];
      for (const [offset, n] of notes) {
        pluck(t + offset * beat + 0.038 * random(), n, (offset ? 0.076 : 0.105) + random() * 0.012);
      }
      for (const [offset, n, duration] of calls[i]) flute(t + offset * beat, n, duration * beat);
    }
    function birds(t) {
      const pos = pan(nature, random() * 1.5 - 0.75);
      const pitch = 1730 + 380 * random();
      for (let i = 0; i < 3; i++) {
        const start = t + i * 0.235 + 0.04 * random();
        const g = envelope(pos, start, 0.012 - i * 0.002, 0.032, 0.043, 0.115);
        const f = oscillator(g, pitch, null, start, start + 0.2).frequency;
        f.setValueAtTime(pitch * (1.03 + i * 0.07), start);
        f.exponentialRampToValueAtTime(pitch * (1.36 - i * 0.06), start + 0.06);
        f.exponentialRampToValueAtTime(pitch * 0.87, start + 0.168);
      }
    }
    function bells(t) {
      const pos = pan(nature, random() * 1.6 - 0.8);
      for (const offset of [0, 0.46 + random() * 0.42]) {
        const start = t + offset, base = offset ? 438 : 442;
        for (const [ratio, strength, decay] of [[1,0.032,2.6],[1.47,0.013,1.45],[2.54,0.008,1.16],[3.7,0.005,0.68]]) {
          const g = envelope(pos, start, strength * (offset ? 0.64 : 1), 0.005, 0.017, decay);
          oscillator(g, base * ratio, null, start, start + decay + 0.03);
        }
      }
    }

    let nextPhrase = 0, bar = 0, wildlife = 1.3, lastStage = -1;
    let previous = -1, lastSpeed = 0, gear = 0;
    play = (speed, stage, inside) => {
      const t = ctx.currentTime;
      if (t - previous < 0.045 && stage === lastStage) return;
      const v = Math.min(70, Math.abs(speed) || 0);
      const load = limit((v - lastSpeed) / (4 * Math.max(0.04, t - previous)));
      lastSpeed = v;
      previous = t;
      if (nextPhrase < t + 0.25) {
        nextPhrase = Math.max(t + 0.05, nextPhrase);
        phrase(nextPhrase, bar++);
        nextPhrase += 8 * beat;
      }
      if (stage !== lastStage) wildlife = t + 1.4;
      lastStage = stage;
      if (t > wildlife) {
        if (stage === 0 || (stage === 1 && random() < 0.24)) birds(t + 0.04);
        else if (stage === 1) bells(t + 0.04);
        wildlife = t + 9 + 10 * random();
      }
      const smooth = (param, target, tau = 0.32) => param.setTargetAtTime(target, t, tau);
      const moving = limit(v / 24);
      const breeze = 0.53 + 0.27 * Math.sin(0.46 * t) + 0.2 * Math.sin(1.06 * t + 0.7);
      const gust = 0.052 + 0.087 * moving + (stage === 2 ? 0.096 : 0.035);
      smooth(airL.volume, gust * (0.51 + 0.6 * breeze));
      smooth(airR.volume, gust * (0.72 + 0.33 * Math.sin(0.59 * t)));
      smooth(airL.freq, 235 + 174 * breeze + 160 * moving);
      smooth(airR.freq, 284 + 92 * breeze + 190 * moving);
      smooth(stream.volume, stage === 0 ? 0.048 + 0.017 * breeze : 0, 1.5);
      smooth(tyres.volume, 0.19 * Math.sqrt(moving), 0.18);
      smooth(tyres.freq, 195 + 130 * moving);
      smooth(grit.volume, moving * (0.058 + 0.009 * Math.sin(4.2 * t)), 0.09);
      smooth(outdoors.frequency, inside ? 1290 : 11500, 0.16);
      smooth(nature.gain, inside ? 0.48 : 1);
      smooth(body.volume, 0.13 + 0.19 * moving + 0.13 * load, 0.16);
      const shifts = [5.8, 10.8, 17, 24, 34];
      while (gear < shifts.length && v > shifts[gear]) gear++;
      while (gear && v < shifts[gear - 1] * 0.79) gear--;
      const rev = 26 + Math.min(79, v * [8.2, 4.6, 3.05, 2.2, 1.67, 1.25][gear]);
      smooth(engine.frequency, rev + load * 6 + 0.32 * Math.sin(t * 8.1), 0.145);
      smooth(motor.gain, (0.046 + 0.039 * moving + 0.062 * load) * (inside ? 1.17 : 1), 0.16);
    };
    if (doc) doc.addEventListener('visibilitychange', sync);
    return true;
  }
  function sync() {
    clearTimeout(sleep);
    if (!ctx) return;
    const audible = enabled && !(doc && doc.hidden);
    if (audible) ctx.resume().catch(() => {});
    master.gain.setTargetAtTime(audible ? 0.95 : 0, ctx.currentTime, audible ? 0.11 : 0.034);
    if (!audible) sleep = setTimeout(() => ctx.suspend().catch(() => {}), 275);
  }
  return {
    enable(on) {
      if (on && !ctx && !init()) return false;
      enabled = !!on;
      sync();
      return enabled;
    },
    update(speedMps = 0, stageIndex = 0, timeSeconds = 0, inside = false) {
      if (enabled && !(doc && doc.hidden)) play(speedMps, stageIndex, inside);
    }
  };
}

// Roadside landmarks. Each prototype is baked into a single faceted mesh.
function createScenery() {
  const T = THREE, tau = 2 * Math.PI, { sin, cos } = Math;
  const paint = new T.MeshLambertMaterial({vertexColors:true, side:T.DoubleSide});
  const palette = new Map();
  const stone=0x948271, cream=0xf8eed9, ink=0x302630, wine=0x972e25, 
        cedar=0x693624, gold=0xf2ad37, jade=0x347d7d, snow=0xfffdf0;
  const lungta = [0x2164dc,0xfffbed,0xe43c2b,0x149068,0xffc719];
  let pos=[], rgb=[], cy=1, sy=0, seed=971;
  function rand() { seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296; }
  function turn(angle=0){cy=cos(angle);sy=sin(angle);}
  function mesh(name) {
    const g = new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
    g.setAttribute('color',new T.Float32BufferAttribute(rgb,3));
    g.computeVertexNormals();
    g.computeBoundingSphere();
    const m=new T.Mesh(g,paint);m.name=name;m.castShadow=m.receiveShadow=true;
    pos=[];rgb=[];turn();
    return m;
  }
  function tri(a,b,c,color,k=1) {
    if (!palette.has(color)) palette.set(color,new T.Color(color));
    const {r,g,b:blue}=palette.get(color);
    for(const p of [a,b,c]){
      const [x,y,z]=p;
      pos.push(cy*x+sy*z,y,cy*z-sy*x);
      rgb.push(r*k,g*k,blue*k);
    }
  }
  function quad(a,b,c,d,color,k=1) {tri(a,b,c,color,k);tri(c,d,a,color,k);}
  function block(x,y,z,w,h,d,c,s=1) {
    const l=x-w/2,r=x+w/2,b=y-h/2,t=y+h/2,f=z+d/2,m=z-d/2,L=x-w*s/2,R=x+w*s/2,F=z+d*s/2,M=z-d*s/2;
    const a=[l,b,f],e=[r,b,f],i=[r,b,m],o=[l,b,m],A=[L,t,F],E=[R,t,F],I=[R,t,M],O=[L,t,M];
    quad(a,e,E,A,c);quad(e,i,I,E,c);quad(i,o,O,I,c);quad(o,a,A,O,c);
    quad(A,E,I,O,c);quad(o,i,e,a,c,.84);
  }
  function panel(x,y,z,w,h,c,k=1,s=1) {
    const a=w/2,b=h/2;
    quad([x-a,y-b,z],[x+a,y-b,z],[x+a*s,y+b,z],[x-a*s,y+b,z],c,k);
  }
  function offset(a,b,d){return [a[0]+d*b[0],a[1]+d*b[1],a[2]+d*b[2]];}
  function dir([x,y,z]){const l=Math.hypot(x,y,z);return [x/l,y/l,z/l];}
  function rod(a,b,r,t,c,n=7){
    const [x,y,z]=dir(offset(b,a,-1));
    const [u,v,w]=Math.abs(z)>.9?dir([0,z,-y]):dir([y,-x,0]);
    const i=y*w-z*v,j=z*u-x*w,l=x*v-y*u;
    const rings=[];
    for(let h=0;h<n;h++){
      const p=cos(h*tau/n),q=sin(h*tau/n);
      const vec=[u*p+i*q,v*p+j*q,w*p+l*q];
      rings.push([offset(a,vec,r),offset(b,vec,t)]);
    }
    for(let h=0;h<n;h++){
      const [A,B]=rings[h],[C,D]=rings[(h+1)%n];
      tri(a,C,A,c);
      tri(A,C,D,c);
      if(t>0){tri(D,B,A,c);tri(b,B,D,c);}
    }
  }
  function pole(x,y,z,r,h,c,n=7){rod([x,y,z],[x,y+h,z],r,r,c,n);}
  function line(path,radii,c,n=7){
    for(let j=0;j<path.length-1;j++)
      rod(path[j],path[j+1],radii[j],radii[j+1],Array.isArray(c)?c[j]:c,n);
  }

  function buildFarm() {
    // Stone foundation, whitewashed walls and deep painted eaves.
    block(0,.12,0,12.55,1.25,8.96,0x5d5248);
    block(0,1.76,0,12.16,2.95,8.55,0x594e49);
    block(0,4.81,0,12,3.3,8.4,cream);
    function ledge(y,h,w,d,c){block(0,y,0,12+w,h,8.4+d,c);}
    ledge(3.2,.25,.44,.45,ink);
    ledge(3.38,.12,.53,.55,cedar);
    ledge(5.97,.53,.14,.14,wine);
    ledge(6.23,.12,.31,.32,ink);
    ledge(6.32,.1,.53,.53,gold);
    ledge(6.48,.23,.9,.9,cedar);
    ledge(6.63,.1,1.06,1.06,0x3c3031);
    ledge(6.8,.27,.35,.35,0x994330);
    ledge(6.96,.1,.56,.56,stone);
    const blocks=[0x827064,0x877972,0x76685b,0x958675,0x77645a,0x79665e,0x917769];
    for(let j=0;j<4;j++) {
      turn(j*tau/4);
      const d=j%2?6:4.2,w=j%2?8.4:12;
      // Broken joints in the masonry.
      for(let row=0;row<8;row++){
        const end=w/2+(row===0?.27:.06),z=d+(row===0?.29:.084);
        for(let left=-end;left<end-.025;){
          let right=Math.min(end,left+(left===-end&&row%2?.46:.72)+rand()*.76);
          if(end-right<.25)right=end;
          const inset=rand()*.15,bot=.06+.373*row,top=bot+.348;
          quad([left,bot,z],[right-.027,bot,z],[right-.04,top,z],[left+inset,top,z],blocks[Math.floor(rand()*blocks.length)]);
          left=right;
        }
      }
      // Painted beam ends and a row of white circles on the red frieze.
      for(let x=-w/2+.34;x<w/2;x+=.74){
        block(x,6.37,d+.28,.23,.19,.24,0xac5632);
        panel(x,5.99,d+.078,.136,.13,cream);
        panel(x,5.99,d+.084,.064,.06,wine);
      }
      function windowAt(x,base,large) {
        const z=d+(large?.03:.11), w=large?1.69:1.24, h=large?1.6:1.31,y=base+h/2;
        panel(x,y,z,w+.53,h+.3,ink,1,.88);
        panel(x,y,z+.016,w+.15,h+.13,0x9d4629,1,.96);
        panel(x,y,z+.026,w-.09,h-.08,0x24363b);
        panel(x,y+h*.29,z+.036,w-.16,h*.29,0x547079);
        panel(x,y+h*.115,z+.05,w,.085,0xd28548);
        panel(x,y-h*.08,z+.052,w,.065,cedar);
        for(const s of [-1,1]){
          panel(x+s*w*.169,y,z+.056,.064,h,0xca814d);
          panel(x+s*w*.46,y,z+.047,.068,h,0xc18247);
        }
        block(x,base+h+.075,z+.08,w+.53,.17,.32,cedar);
        panel(x,base+h+.075,z+.245,w+.42,.058,gold);
        block(x,base+h+.202,z+.09,w+.62,.1,.43,0x562725);
        block(x,base-.08,z+.045,w+.27,.13,.24,wine);
        if(large) for(const s of [-1,0,1])panel(x+s*w*.34,base+h+.075,z+.252,.14,.12,jade);
      }
      for(const x of (j%2?[-2.23,0,2.23]:[-4.44,-1.48,1.48,4.44])){
        windowAt(x,3.77,true);
        if(j!==0||Math.abs(x)>2) windowAt(x,1.11,false);
      }
      for(const s of [-1,1]) {
        panel(s*(w/2-.19),4.58,d+.017,.37,2.25,0x9f4032);
        panel(s*(w/2-.19),4.6,d+.022,.16,2.12,0xe0a858);
      }
    }
    turn();
    // Split timber doors, stone stoop, carved porch and upstairs balcony.
    block(0,1.69,4.36,2.57,2.85,.29,ink);
    block(0,1.59,4.53,2.05,2.41,.095,0x7f3921);
    for(const s of [-1,1]){
      for(let i=0;i<5;i++)panel(s*(.11+i*.194),1.56,4.596,.025,2.3,cedar);
      panel(s*.4,1.52,4.604,.78,.14,ink);
      rod([s*.22,1.46,4.61],[s*.22,1.46,4.69],.087,.07,gold);
      block(s*1.15,1.59,4.56,.2,2.45,.21,0xac6232);
      block(s*1.15,2.96,4.59,.38,.23,.27,gold);
      block(s*2.37,1.72,5.38,.23,3.13,.23,cedar);
      block(s*2.37,2.99,5.38,.63,.25,.43,wine);
      block(s*2.37,.32,5.38,.41,.69,.41,stone);
    }
    for(let j=0;j<3;j++) block(0,.084+j*.16,5.61-j*.32,3.44-j*.15,.17,1.54-j*.13,stone);
    block(0,3.28,4.98,6.11,.28,1.79,cedar);
    block(0,3.45,4.98,6.22,.08,1.88,0x8e5229);
    for(const s of [-1,1]){
      block(s*2.82,3.97,5.02,.15,1.02,1.74,wine);
      block(s*2.82,4.47,5.02,.2,.14,1.85,cedar);
    }
    for(let j=-9;j<=9;j++)block(j*.31,3.89,5.78,.12,.87,.122,0x874320);
    block(0,3.64,5.78,5.86,.18,.17,wine);
    block(0,4.3,5.78,5.86,.15,.19,0xb85435);
    block(0,4.43,5.78,6,.11,.22,0x532f24);
    // Roof room, chimney and flag poles.
    block(-2.6,7.49,-1.81,4.9,1.64,3.4,cream);
    block(-2.6,8.14,-1.81,5.02,.38,3.51,wine);
    block(-2.6,8.39,-1.81,5.41,.19,3.89,ink);
    for(const x of [-4,-2.6,-1.2]){
      panel(x,7.48,-.08,1.07,.79,ink,1,.85);
      panel(x,7.45,-.06,.78,.55,0x395158);
      panel(x,7.48,-.04,.08,.69,0xae6232);
    }
    block(3.2,7.56,-2.23,.76,1.82,.76,0xb9aa90);
    block(3.2,8.48,-2.23,.94,.17,.94,ink);
    for(const s of [-1,1]) {
      block(s*5.63,7.13,3.83,.73,.55,.7,cream);
      pole(s*5.63,7.32,3.83,.043,2.31,cedar,5);
      for(let j=0;j<5;j++){
        const y=9.54-j*.32, x=s*5.63;
        quad([x,y-.31,3.83],[x+.55,y-.47,3.76],[x+.55,y-.17,3.76],[x,y,3.83],lungta[j]);
      }
    }
    return mesh('Kham farmhouse');
  }

  function buildStupa(){
    function step(y,w,h,c,s=1){block(0,y+h*.5,0,w,h,w,c,s);}
    step(-.5,3.66,.78,stone);
    step(.28,3.51,.22,snow);
    step(.5,3.36,.22,snow,.91);
    step(.72,3.1,.7,snow);
    for(let k=0;k<4;k++){
      turn(k*tau/4);
      for(let x=-1.12;x<1.13;x+=.56){
        panel(x,1.07,1.564,.42,.59,wine);
        panel(x,1.03,1.578,.31,.44,cedar);
        panel(x,1.056,1.592,.23,.32,gold);
        panel(x,1.06,1.61,.24,.047,cream);
      }
    }
    turn();
    step(1.42,3.35,.13,cedar);
    step(1.55,3.24,.19,wine);
    step(1.74,3.36,.12,gold);
    for(let i=0;i<4;i++)step(1.86+i*.18,3.22-i*.32,.18,snow,.95);
    step(2.58,1.98,.11,wine);
    step(2.69,2,.09,gold);
    function drum(y,h,r,t,c,n=16){rod([0,y,0],[0,y+h,0],r,t,c,n);}
    drum(2.78,.23,.87,1.03,snow);
    drum(3.01,.65,1.03,1.08,snow);
    drum(3.66,.33,1.08,.94,snow);
    drum(3.99,.27,.94,.58,snow);
    for(let i=0;i<4;i++){
      turn(i*tau/4);
      const niche=(z,w,h,col)=>{
        panel(0,3.33,z,w,h,col);
        tri([-w/2,3.33+h/2,z],[w/2,3.33+h/2,z],[0,3.33+h/2+w*.45,z],col);
      };
      niche(1.09,.71,.79,gold);
      niche(1.105,.55,.65,wine);
      niche(1.12,.39,.5,ink);
      panel(0,3.32,1.13,.23,.28,gold,1,.44);
      rod([0,3.54,1.12],[0,3.54,1.15],.083,.076,gold,8);
      block(0,2.98,1.088,.79,.09,.22,0xffc851);
    }
    turn();
    step(4.26,1.14,.18,wine);
    step(4.44,1.36,.09,gold);
    step(4.53,1.16,.18,cream);
    step(4.71,1.27,.09,cedar);
    drum(4.8,1.4,.5,.146,0xb46528,12);
    for(let k=0;k<13;k++){
      const r=.555-.028*k;
      drum(4.8+.107*k,.057,r,r*.92,0xffc04b,12);
    }
    drum(6.2,.16,.2,.565,0xb75a20);
    drum(6.36,.095,.57,.55,gold);
    drum(6.455,.17,.55,.11,0xe99426);
    drum(6.625,.19,.089,.082,gold,8);
    drum(6.815,.153,.09,.155,0xffd767,8);
    drum(6.968,.24,.155,0,gold,8);
    return mesh('White chorten');
  }

  function buildYak() {
    const coat=0x2d2626, belly=0x211e21, mane=0x392c28, hoof=0x1b191b, bone=0xe1ceb1;
    // Body cross sections, each defined by its upper and lower contours and half breadth.
    function loft(parts,shade,n=10) {
      let prev;
      for(const [x,top,bot,width] of parts){
        const section=[];
        for(let k=0;k<n;k++)section.push([x,(top+bot+(top-bot)*cos(k*tau/n))/2,width*sin(k*tau/n)]);
        if(prev)for(let k=0;k<n;k++){
          const j=(k+1)%n;
          quad(prev[k],prev[j],section[j],section[k],shade,.85+rand()*.22+.17*cos(k*tau/n));
        }
        prev=section;
      }
    }
    const spine=[[-1.05,1.11,.87,.065],[-.88,1.32,.58,.325],[-.56,1.41,.5,.426],[-.18,1.37,.49,.414],[.2,1.51,.44,.414],[.47,1.59,.47,.38],[.68,1.48,.45,.325],[.82,1.25,.57,.29],[1,.92,.47,.21]];
    loft(spine,coat);
    loft([[.69,1.28,.51,.23],[.86,1.14,.46,.29],[1.07,.94,.35,.24],[1.27,.67,.22,.17],[1.42,.43,.2,.13]],mane);
    loft([[1.29,.55,.23,.185],[1.45,.41,.19,.151],[1.51,.34,.21,.105],[1.55,.31,.27,.025]],0x544347,8);
    for(const s of [-1,1]){
      for(let j=0;j<spine.length-1;j++){
        const [x,y,b,w]=spine[j],[X,Y,B,W]=spine[j+1];
        for(let k=0;k<4;k++){
          const t=k/4,p=x+(X-x)*t,q=w+(W-w)*t,z=s*q;
          const a=[p-.055,.889+(y-1.4)*.5,z*.99],d=[p+.08,.98+(y-1.4)*.6,z];
          const f=[p+.1,.56,z*1.065],e=[p-.069,.62,z*1.07];
          quad(a,d,f,e,k%3===0?mane:coat,.68+rand()*.44);
          tri(e,f,[p-.07,.125+rand()*.26,s*(q+.04+rand()*.055)],k%2?belly:coat);
        }
      }
      for(const x of [-.708,.51]){
        const z=s*.227, dx=s*(x<0?-.099:.089),u=x+dx;
        line([[x,.76,z],[u,.382,z],[u-.02,.117,z],[u+.027,.003,z]],[.129,.087,.059,.078],[coat,belly,hoof],5);
      }
      // Cream horns curl up to dark tips, broad ears, rust-coloured collar and bell.
      line([[1,.875,s*.16],[1.02,.96,s*.39],[1.014,1.134,s*.55],[1.12,1.374,s*.56],[1.2,1.46,s*.47]],
        [.081,.062,.048,.024,0],[0xb8a388,bone,bone,ink],6);
      tri([1.03,.803,s*.202],[.763,.786,s*.455],[.853,.954,s*.179],coat);
      tri([1.03,.803,s*.212],[.794,.811,s*.447],[.889,.917,s*.207],0x865949);
      rod([1.2,.572,s*.164],[1.2,.58,s*.215],.052,.038,hoof,5);
      rod([1.212,.612,s*.197],[1.212,.611,s*.216],.014,.012,bone,4);
      line([[.87,1.06,s*.18],[.819,.703,s*.337],[.828,.44,s*.16],[.836,.411,0]],[.038,.042,.043,.033],wine,5);
    }
    rod([.837,.412,0],[.837,.275,0],.037,.089,gold,7);
    for(let i=0;i<7;i++){
      const z=.044*(i-3);
      tri([.965,.925,z-.063],[1.157,.791,z+.083],[1.257,.57+rand()*.15,z],belly);
      tri([.91,.52,z-.063],[1.157,.411,z+.063],[.942,.132+rand()*.16,z],mane);
    }
    line([[-.925,1.193,0],[-1.124,1.03,.04],[-1.167,.543,.03],[-1.275,.282,.086],[-1.32,.134,.113]],[.093,.12,.108,.169,0],belly,7);
    return mesh('Grazing yak');
  }

  function buildLungta(){
    for(const s of [-1,1]){
      const x=4.5*s;
      pole(x,-.58,0,.069,4.75,cedar);
      pole(x,4.04,0,.087,.159,gold);
      for(let k=0;k<3;k++)pole(x,3.61+.14*k,0,.081,.094,lungta[4-k]);
      for(let j=0;j<3;j++)rod([x,.21*j-.12,0],[x,.21*j+.12,0],.52-.12*j,.41-.12*j,stone,6);
    }
    // Two drooping ropes, alternating panels of fabric and uneven wind-blown hems.
    for(let j=0;j<2;j++){
      const n=j?16:19, w=9/n;
      function knot(t) {
        return [(t-.5)*9,3.979-j*.84-(.7+.17*j)*4*t*(1-t)+j*.38*(.5-t),sin(t*Math.PI)*(.057+j*.255)];
      }
      for(let k=0;k<n;k++){
        const a=knot(k/n),b=knot((k+1)/n),c=lungta[(k+j*2)%5];
        const h=w*(1.09+rand()*.18),fx=-.07-rand()*.057, fz=.093+rand()*.14;
        const cloth=(u,v)=>[a[0]+w*(.023+u*.933)+fx*v*v,
          a[1]+(b[1]-a[1])*u-h*v+.029*v*sin(k*.963+u*4.7),
          a[2]+(b[2]-a[2])*u+fz*v*v+.03*v*sin(u*9.9+k*3.121)];
        quad(a,b,offset(b,[0,-1,0],.021),offset(a,[0,-1,0],.021),ink);
        for(let p=0;p<3;p++)for(let q=0;q<2;q++){
          const u=p/3,v=q*.5;
          quad(cloth(u,v+.5),cloth(u+1/3,v+.5),cloth(u+1/3,v),cloth(u,v),c,.92+.12*rand());
        }
      }
    }
    return mesh('Wind horse flags');
  }

  function buildTent(){
    const canvas=0xf9e9c9, navy=0x304461, ochre=0xd29a44;
    block(0,.53,0,6.08,1.75,4.72,canvas,.896);
    block(0,.07,0,6.11,.29,4.76,navy,.979);
    block(0,1.33,0,5.61,.17,4.33,navy);
    block(0,1.42,0,5.69,.069,4.4,ochre);
    for(const s of [-1,1]) {
      for(let j=-3;j<3;j++){
        const x=j*.96,X=x+.96,z=2.24*s;
        const roof=(u,v)=>[u*(1-.3*v),1.454+v*1.375-.135*sin(Math.PI*v)*cos(u*.5454),z*(1-v)];
        for(let t=0;t<3;t++){
          const a=t/3,b=a+1/3;
          quad(roof(x,a),roof(X,a),roof(X,b),roof(x,b),canvas,.94+.1*rand());
        }
        tri(roof(x,0),roof(X,0),[(x+X)*.5,1.174,z],navy);
      }
      for(const v of [-1,1]){
        const a=[2.88*s,1.454,2.24*v], b=[2.016*s,2.829,0], c=[2.88*s,1.454,0];
        tri(a,b,c,0xf1dfbd);
        rod(a,b,.039,.044,navy,4);
        rod([3.009*s,.21,2.32*v],a,.073,.067,navy,4);
        const peg=[3.99*s,.19,3.15*v];
        rod(a,peg,.021,.018,cedar,4);
        pole(peg[0],-.18,peg[2],.037,.46,stone,4);
      }
    }
    rod([-2.104,2.812,0],[2.104,2.812,0],.078,.078,navy,5);
    // Front entry and patterned valance.
    panel(0,1,2.4,1.84,2,navy,1,.88);
    panel(0,.943,2.41,1.54,1.87,ink,1,.92);
    for(const s of [-1,1]){
      rod([s*.942,-.1,2.42],[s*.816,2.18,2.42],.047,.049,cedar,5);
      tri([s*.68,1.865,2.435],[s*.87,.07,2.435],[s*.235,1.865,2.435],canvas);
      quad([s*.962,2.131,2.49],[s*.274,2.182,2.32],[s*.442,2.014,1.083],[s*.851,2.04,1.065],canvas);
      tri([s*.81,1.46,2.229],[s*.851,2.04,1.065],[s*.962,2.131,2.49],canvas);
    }
    quad([-.995,2.095,2.52],[.995,2.095,2.52],[.882,2.068,1.06],[-.882,2.068,1.06],canvas);
    block(0,2,2.495,2.11,.222,.103,navy);
    for(let i=-3;i<=3;i++){
      const x=i*.28;
      quad([x-.085,2,2.56],[x,1.935,2.56],[x+.085,2,2.56],[x,2.065,2.56],ochre);
    }
    pole(-1.1,2.14,-.53,.106,1.47,0x685c53);
    pole(-1.1,3.59,-.53,.149,.053,ink);
    return mesh('Canvas tent');
  }

  function sign(place,english=''){
    const blue=0x1256b0, steel=0xa6b0b4;
    for(const s of [-1,1]){
      const x=s*1.32;
      pole(x,-.68,-.152,.079,4.128,steel,8);
      block(x,.018,-.152,.401,.39,.39,stone);
    }
    for(const h of [2,3.244])block(0,h,-.065,4.06,.103,.082,steel);
    block(0,2.63,0,4.2,1.86,.105,blue);
    const base=mesh('Road sign • '+place);
    const canvas=document.createElement('canvas');canvas.width=1120;canvas.height=496;
    const ctx=canvas.getContext('2d');
    ctx.fillStyle='#1059b3';ctx.fillRect(0,0,1120,496);
    ctx.lineWidth=11;ctx.strokeStyle='#fbfdfb';
    ctx.beginPath();
    if(ctx.roundRect)ctx.roundRect(20,20,1080,456,29);
    else ctx.rect(20,20,1080,456);
    ctx.stroke();
    ctx.fillStyle='#fffefa';
    ctx.textAlign='center';ctx.textBaseline='middle';
    ctx.font='600 205px "PingFang SC","Noto Sans CJK SC","Microsoft YaHei",sans-serif';
    ctx.fillText(String(place),560,english?185:255,966);
    if(english){
      ctx.font='600 95px "Helvetica Neue",Arial,sans-serif';
      ctx.fillText(String(english),560,368,970);
    }
    const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
    const text=new T.Mesh(new T.PlaneGeometry(4.2,1.86),new T.MeshBasicMaterial({map,toneMapped:false}));
    text.position.set(0,2.63,.08);base.add(text);
    return base;
  }
  return {house:buildFarm(),stupa:buildStupa(),yak:buildYak(),flags:buildLungta(),tent:buildTent(),sign};
}

const T=THREE, pi=Math.PI, tau=pi*2, {sin,cos,abs,sqrt,pow,exp,min,max,floor}=Math;
let seed=9876;
function rnd(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
const sat=x=>max(0,min(1,x)),mix=(a,b,t)=>a+(b-a)*t,smooth=t=>t*t*(3-2*t),step=(a,b,t)=>smooth(sat((t-a)/(b-a))),col=c=>new T.Color(c),v3=(x=0,y=0,z=0)=>new T.Vector3(x,y,z);
const randN=Float32Array.from({length:65536},rnd);
function noise(x,y,mask=255){
 let a=floor(x),b=floor(y),i=smooth(x-a),j=smooth(y-b),q=(b&mask)<<8,r=((b+1)&mask)<<8,m=a&mask,n=(a+1)&mask;
 return mix(mix(randN[q+m],randN[q+n],i),mix(randN[r+m],randN[r+n],i),j)
}
const roadX=s=>-12*cos(s*.025)-7*cos(s*.041+.3)+23*sin(s*.011-.6)+7*sin(s*.063)*step(450,650,s)*step(1200,840,s)+13*cos(s*.046)*step(1800,2150,s)*step(2780,2530,s),
angle=s=>Math.atan((roadX(s+.4)-roadX(s-.4))/.8),
width=s=>1/cos(angle(s)),
base=s=>mix(1.7*cos(s/80)-1.5*cos(s/38)+.59*sin(s/24)+step(560,1160,s)*41+step(1780,2580,s)*47+step(2480,2690,s)*-7,81,step(2520,2690,s)),
pitch=s=>Math.atan((base(s+.5)-base(s-.5))/width(s)),
river=s=>mix(-23-4*cos(s*.049)-5*sin(s*.022),-24.5-sin(s*.031)*1.3,step(2430,2670,s)),riverWidth=s=>8+sin(s*.055)*2+step(2470,2700,s)*63,
waterLvl=s=>base(s)-1.25,
isWater=s=>1-step(685,735,s)+step(2450,2515,s);
function ground(s,x,w=width(s),b=base(s)){
 let l=abs(x),edge=l-4.55*w;
 if(edge<=0)return b-.068;
 let a=roadX(s)+x, n=noise(a*.037,s*.038), v=noise(a*.014,s*.013),big=noise(a*.004+11,s*.005+2);
 let grass=step(800,1100,s)*step(2060,1810,s);
 let h=(n-.53)*.87+(v-.47)*3.9+(noise(a*.15,s*.16)-.5)*.24+.12+step(0,100,edge)*8*(big-.38);
 let shoulder=step(10,40,edge)*step(845,545,s)*1.5;
 let rise=step(0,220,edge)*(1.0-grass*.6);
 h=h*step(.2,14,edge)+step(9,75,edge)*((noise(a*.1,s*.13)-.5)*1.45+(noise(a*.23,s*.27)-.5)*.56)+shoulder+(big*.62+v*.23+noise(a*.06,s*.051)*.065+noise(a*.22,s*.169)*.025-.145)*rise*min(167,67+edge*.40)*(.57+.36*step(320,676,s)*step(1290,905,s)+.36*step(1440,2040,s)*step(2590,2390,s));
 if(x<0){
  let R=riverWidth(s),dist=abs(x-(river(s)-R+8))-R+1.3*(n-.5);
  let water=isWater(s);
  let farBank=step(-35,-98,x);
  h=mix(h,min(h,1.2+max(0,dist)*.29+step(15,130,dist)*88),step(2380,2500,s)*farBank);
  h=mix(h,-2.4+.56*n,(1-step(-1.9,3+farBank*9,dist))*water);
 }
 return b-.068+h*step(0,4,edge);
}
function canvas(w,h=w){let c=document.createElement('canvas');c.width=w;c.height=h;return c}
function tex(c,repeating=true){let t=new T.CanvasTexture(c);if(repeating)t.wrapS=t.wrapT=T.RepeatWrapping;return t}
function noiseMap(){
 const N=512,c=canvas(N),ctx=c.getContext('2d'),d=ctx.createImageData(N,N);
 for(let y=0,k=0;y<N;y++)for(let x=0;x<N;x++,k+=4){
 let f=0;for(let sc=4;sc<=256;sc*=2)f+=noise(sc*x/N,sc*y/N,sc-1)*pow(4/sc,.65);
 d.data[k]=f*99;d.data[k+1]=rnd()*255;d.data[k+2]=noise(x/16,y/16,31)*255;d.data[k+3]=255
 }ctx.putImageData(d,0,0);let t=tex(c);t.anisotropy=4;return t;
}
const landscape=new T.Scene(),camera=new T.PerspectiveCamera(55,1,.1,2100);
const renderer=new T.WebGLRenderer({antialias:true,canvas:document.getElementById('view'),powerPreference:'high-performance',alpha:false});
renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFShadowMap;
const world=landscape,hemi=new T.HemisphereLight(0xfff8ed,0xd3c0ac,1.79),sun=new T.DirectionalLight(0xffe0ad,2.82);
landscape.add(hemi,sun,sun.target);sun.castShadow=true;
Object.assign(sun.shadow.camera,{near:8,far:210,left:-46,right:46,bottom:-42,top:42});sun.shadow.camera.updateProjectionMatrix();
sun.shadow.normalBias=.036;sun.shadow.bias=-.00018;sun.shadow.mapSize.set(2048,2048);
landscape.fog=new T.FogExp2(0xc1d2dc,.00211);
const un={uTime:{value:0},uGold:{value:0},waterPic:{value:null},uRes:{value:new T.Vector2(1,1)},reflected:{value:0},uAt:{value:0},noiseMap:{value:noiseMap()},peaks:{value:null}};
const mountainGLSL=` float curve(float a){
   float u=abs(a);
   float center=1.14;
   float side=clamp((u-center)/(3.14159-center),0.,1.);
   return .5+.5*sign(a)*(u<center?u/center:1.-side*(1.+.69*(1.-side)));
 }
 vec3 sceneryAt(vec3 p){
   float yaw=atan(p.x,-p.z);
   float h=asin(clamp(p.y,-1.,1.));
   float travel=smoothstep(705.,888.,uAt);
   float yawTravel=-.048+.036*cos(uAt*.0026);
   float a=yaw+mix(.111,yawTravel,travel)-.057*sin(uAt*.00213);
   a=atan(sin(a),cos(a));
   float u=curve(a);
   float scale=mix(.658,.564,travel)+.039*smoothstep(1640.,2800.,uAt);
   float v=h/scale+mix(.165,.213,travel);
   float x=clamp(u,.0006,.9994);
   v+=.092*smoothstep(1.14,1.51,abs(a));
   vec2 uv=vec2(x,clamp(v-.093*smoothstep(.9,1.14,v),.002,.994));
   vec3 farMountain=mix(texture2D(day,uv).rgb,texture2D(dusk,uv).rgb,uGold);
   vec3 sky=mix(texture2D(valley,uv).rgb,farMountain,travel);
   vec3 zenith=mix(vec3(.047,.234,.447),vec3(.039,.079,.169),uGold);
   sky=mix(sky,zenith,smoothstep(.91,1.092,v));
   float glow=max(0.,dot(p,normalize(vec3(-.92,.36-.18*uGold,-.63))));
   sky+=vec3(.94,.74,.45)*pow(glow,22.)*(.18+.116*uGold);
   sky+=pow(glow,126.)*vec3(.76,.56,.32)*.83;
   sky=mix(sky,vec3(dot(sky,vec3(.299,.587,.114))),.123+.078*uGold);
   sky=mix(sky,mix(vec3(.414,.532,.62),vec3(.35,.306,.353),uGold),.36*(1.-smoothstep(.065,.35,v)));
   sky+=vec3(.025,.029,.028)*(1.-smoothstep(.32,.7,v));
   return sky;
 }
`;
function blendFoothills(s){
 Object.assign(s.uniforms,un);
 s.vertexShader='varying vec3 fogAt;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nfogAt=position;');
 s.fragmentShader='varying vec3 fogAt;uniform sampler2D valley,day,dusk;uniform float uAt;\n'+mountainGLSL.replaceAll('uGold','distantGold')+s.fragmentShader;
 s.uniforms.distantGold=un.uGold;s.fragmentShader='uniform float distantGold;\n'+s.fragmentShader;
 s.fragmentShader=s.fragmentShader.replace('#include <fog_fragment>',`
 #ifdef USE_FOG
  float fogRange=length(fogAt-cameraPosition);
  gl_FragColor.rgb=mix(gl_FragColor.rgb,fogColor,.53*smoothstep(49.,401.,fogRange));
  if(fogRange>185.){
   vec3 hcolor=sceneryAt(normalize(fogAt-cameraPosition));
   gl_FragColor.rgb=mix(gl_FragColor.rgb,hcolor,smoothstep(185.,553.,fogRange));
  }
 #endif`);
}
function skyScene(){
 let mat=new T.ShaderMaterial({side:T.BackSide,uniforms:un,depthWrite:false,depthTest:false,
 vertexShader:`varying vec3 d;
 void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);gl_Position.z=gl_Position.w*.9999;}`,
 fragmentShader:`varying vec3 d;
 uniform sampler2D valley,day,dusk,noiseMap;
 uniform float uGold,uAt,uTime;
 ${mountainGLSL}
 void main(){vec3 sky=sceneryAt(normalize(d));
  gl_FragColor=vec4(sky,1.);
 }`});
 let sky=new T.Mesh(new T.SphereGeometry(1450,96,48),mat);sky.renderOrder=-100;sky.frustumCulled=false;world.add(sky);return sky
}
const skyDome=skyScene();
async function sceneryMaps(){
 let loader=new T.TextureLoader();
 const maps={
   asphalt:'./assets/asphalt.webp',roadnorm:'./assets/roadnorm.jpg',grass:'./assets/grass.webp',gravel:'./assets/gravel.webp',stone:'./assets/stone.webp',
   day:'./assets/day.webp',dusk:'./assets/dusk.webp',valley:'./assets/valley.webp'
 };
 await Promise.all(Object.entries(maps).map(async ([key,uri])=>{
    let t=await loader.loadAsync(uri);
    if(!['day','valley','dusk'].includes(key)){t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=key==='asphalt'?12:6}
    else{t.anisotropy=2}
    un[key]={value:t}
 }));
}
function surface(mode){
 let m=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide});
 m.onBeforeCompile=s=>{
 Object.assign(s.uniforms,un);
 s.vertexShader='varying vec3 worldP; varying vec2 pave;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nworldP=position;pave=uv;');
 s.fragmentShader='varying vec3 worldP; varying vec2 pave; uniform sampler2D ambientMap,noiseMap,grass,stone,gravel,asphalt,roadnorm; uniform float uTime,uGold,reflected;uniform vec2 uRes;uniform sampler2D waterPic;\n'+s.fragmentShader;
 let code={
 land:`vec2 q=worldP.xz;
 vec3 n=texture2D(noiseMap,q*.0325).rgb;
 vec3 k=texture2D(noiseMap,q*.149).rgb;
 float coverage=texture2D(noiseMap,q*.003).r;
 vec3 tGrass=texture2D(grass,q*.289).rgb;
 vec3 debris=texture2D(gravel,q*.22).rgb;
 vec3 macro=texture2D(stone,q*.0139).rgb;
 vec3 fines=texture2D(stone,q.yx*.036).rgb;
 float micro=clamp((tGrass.r-.642)*3.15+.98,.25,1.5);
 float veg=clamp(1.+(macro.r-.33)*3.2+(macro.g-.26)*1.17+(fines.r-.31)*1.41,.29,1.62);
 vec3 tone=mix(vec3(.53,.64,.631),vec3(1.3,1.08,.82),smoothstep(.24,.76,coverage));
 diffuseColor.rgb*=tone*micro*(.22+.69*n.r+.45*k.r+.29*n.b)*veg;
 float roughnessFactorLocal=clamp(.52+(debris.g-.275)*3.+(fines.r-.31),.128,1.35);
 vec3 shale=vec3(.234,.208,.183)*roughnessFactorLocal;
 float shoulder=(1.-smoothstep(4.78,6.4,abs(pave.x)+1.9*(n.r-.5)+.34*(k.b-.5)));
 float rockFac=smoothstep(.68,.83,macro.r+fines.b*.63+n.r*.48);
 diffuseColor.rgb=mix(diffuseColor.rgb,shale,max(shoulder,rockFac*.83));
 float occl=texture2D(ambientMap,vec2(.5+q.x/512.,1.-(420.-q.y)/4096.)).r;
 diffuseColor.rgb*=.94+.21*smoothstep(.19,.73,k.r);
 diffuseColor.rgb*=.12+.88*occl;
 float cloudShade=smoothstep(.25,.64,texture2D(noiseMap,q*.00212+vec2(uTime*.00058,.4)).r);
 diffuseColor.rgb*=.70+.43*cloudShade;
 
 `,
 road:`vec2 p=pave;
 vec3 n=texture2D(noiseMap,p*vec2(.093,.041)).rgb;
 vec3 a=texture2D(noiseMap,p*vec2(.24,.167)).rgb;
 vec2 tarUV=mat2(.994,.112,-.112,.994)*p*.236+vec2(n.r*.067,0.);
 vec3 normalTar=texture2D(roadnorm,tarUV).rgb;
 vec3 wear=texture2D(asphalt,tarUV).rgb;
 vec3 patina=texture2D(asphalt,p.yx*vec2(.327,.289)).rgb;
 wear=mix(wear,patina,.22+.68*smoothstep(.36,.62,n.r));
 
 vec3 grit=texture2D(gravel,p*.29).rgb;
 float tire=(1.-smoothstep(.045,.474,abs(abs(abs(p.x)-1.98)-.87+(n.r-.5)*.23)));
 float r=abs(p.x);
 float ynoise=texture2D(noiseMap,p*vec2(.23,.009)).r;
 float aa=clamp(fwidth(p.x),.002,.167);
 float edge=texture2D(noiseMap,p*.33).r;
 float wearAmount=clamp(.75+wear.g*.55+.24*(n.r-.5)+.29*(a.r-.5)-.15*tire+.39*(ynoise-.47),.39,1.52);
 float grain=clamp(wear.g*wear.g*6.42+.13+(.535-normalTar.r)*.65,.15,2.78);
 vec3 tar=vec3(.068,.076,.087)*grain*wearAmount;
 float fracture=smoothstep(.37,.395,edge+n.r*.024)*(1.-smoothstep(.395,.411,edge+n.r*.024));
 tar*=1.-.23*fracture*(1.-smoothstep(.39,.65,n.r));
 vec3 loose=vec3(.207,.192,.181)*clamp(.51+(grit.g-.211)*3.4,.24,1.59);
 tar=mix(tar,loose,smoothstep(4.05,4.51,r+.4*(edge-.5)+.07*(a.b-.5)));
 float paintGrain=smoothstep(.071,.32,wear.r+(n.r-.53)*.26);
 float fade=clamp(.71+.28*grain-.48*step(.624,a.b)*smoothstep(.42,.75,n.r),.36,1.);
 float white=1.-smoothstep(.069-aa,.069+aa,abs(r-3.935)+.019*(a.g-.43));
 float yellow=1.-smoothstep(.072-aa,.072+aa,r+.015*(a.g-.43));
 float weather=fade*(.26+.74*paintGrain);
 tar=mix(tar,vec3(.72,.705,.607),white*weather);
 tar=mix(tar,vec3(.931,.51,.051),yellow*weather);
 vec3 toEye=normalize(cameraPosition-worldP);
 float sheen=pow(1.-clamp(dot(toEye,vec3(0.,1.,0.)),0.,1.),6.);
 tar+=sheen*(.021+.019*(1.-uGold))*mix(vec3(.76,.9,1.),vec3(.99,.67,.52),uGold)*(.37+wear.g*2.1);
 diffuseColor.rgb=tar;
 `,
 water:`vec2 p=worldP.xz*vec2(.057,.169);
 float n=texture2D(noiseMap,p+vec2(.014,.01)*uTime).r;
 float w=texture2D(noiseMap,p*2.85-vec2(.009,.012)*uTime).r;
 float f=texture2D(noiseMap,p*vec2(1.2,2.)+vec2(-.037,.061)*uTime).b;
 vec3 r=mix(vec3(.019,.103,.113),vec3(.148,.319,.347),smoothstep(.21,.75,n*.63+.37*w));
 r=mix(r,vec3(.197,.107,.109),uGold*.86);
 vec2 reflUV=gl_FragCoord.xy/uRes;
 reflUV.y=1.-reflUV.y;
 reflUV+=vec2(n-.51,w-.5)*vec2(.011,.044)+(f-.49)*vec2(.002,.007);
 vec3 lakeColor=texture2D(waterPic,clamp(reflUV,.01,.99)).rgb;
 vec3 refTint=mix(vec3(.58,.84,.94),vec3(.91,.93,.96),uGold);
 r=mix(r,lakeColor*refTint,reflected*(.53+.31*uGold));
 diffuseColor.rgb=r+smoothstep(.644,.753,n*.52+.36*w+.12*f)*vec3(.67,.69,.72)*(1.-.88*uGold);
 `}[mode];
 s.fragmentShader=s.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\n'+code);
 if(mode==='land')blendFoothills(s);
 };
 m.customProgramCacheKey=()=>mode;return m
}
const landMat=surface('land'),roadMat=surface('road'),waterMat=surface('water');
function geo(p,c,idx,uv){
 let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));
 if(c.length)g.setAttribute('color',new T.Float32BufferAttribute(c,3));
 if(uv)g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
 if(idx)g.setIndex(idx);g.computeVertexNormals();return g;
}
function strip(group,A,B,stepS,xx,mat){
 let p=[],c=[],idx=[],uv=[],l=xx.length,white=col(0xffffff),dry=col(0xb28a54),high=col(0x535c40),low=col(0xb19762),stone=col(0x847967),grass=col(0x949646);
 for(let j=0;j<=(B-A)/stepS;j++){
  let s=A+j*stepS,b=base(s),x0=roadX(s),w=width(s);
  for(let i=0;i<l;i++){
   let k=j*l+i,u=xx[i],x=u*w,y=b,paint=white;
   if(mat===landMat){
    x=u+Math.sign(u)*4.55*(w-1);y=ground(s,x,w,b);
    let n=noise((x+x0)*.014,s*.015),v=noise((x+x0)*.13,s*.11),d=abs(x);
    paint=dry.clone().lerp(low,.39).lerp(grass,step(690,1030,s)*step(2480,1770,s)*.9);
    paint.lerp(high,step(19,160,d)*.72+step(.43,.81,n)*.25).lerp(stone,step(40,139,y-b)*.58);
    paint.lerp(stone,max(step(-.21,-1.3,y-b)*isWater(s),step(6,4.5,d/w)));
    paint.multiplyScalar(.665+.37*v+.31*n);
   }else if(mat===waterMat){
    let R=riverWidth(s);x=river(s)-R+8+u*(R-.42);y=waterLvl(s);
   }else y-=.047*(u*u/21);
   p.push(x0+x,y,-s);c.push(paint.r,paint.g,paint.b);uv.push(u,s);
   if(i&&j)idx.push(k-l-1,k-l,k,k-l-1,k,k-1)
  }
 }
 let obj=new T.Mesh(geo(p,c,idx,uv),mat);obj.receiveShadow=true;group.add(obj);
}

// A local atlas of six branching clusters, two barks and four single-sided conifer sprays.
// Each trunk, fork and branch fan is built in world space, with varying spread and exposure.
const treesMat=new T.MeshBasicMaterial({alphaTest:.325,side:T.DoubleSide,vertexColors:true,alphaToCoverage:true});
const forestReady=new T.TextureLoader().loadAsync('./assets/forest.webp').then(map=>{
 map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;treesMat.map=map;treesMat.needsUpdate=true
});
// Keep the placement stream in step with the former runtime texture generator.
for(let i=0;i<1039860;i++)rnd();
treesMat.onBeforeCompile=s=>{
 s.uniforms.uGold=un.uGold;
 s.uniforms.uTime=un.uTime;
 s.fragmentShader='uniform float uGold;\n'+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
 diffuseColor.rgb=min(diffuseColor.rgb,vec3(1.12));
 diffuseColor.rgb=mix(diffuseColor.rgb,vec3(dot(diffuseColor.rgb,vec3(.26,.61,.13))),.135);
 diffuseColor.rgb*=mix(vec3(.82,.779,.742),vec3(.64,.456,.471),uGold);
 
 `);
 s.vertexShader='uniform float uTime;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
 if(uv.y>.5 && (uv.y>.75||uv.x<.5)){
   float wind=sin(uTime*1.63+.102*position.x-.126*position.z);
   float t=fract(uv.y*4.);
   transformed.x+=t*(.043*wind+.020*sin(uTime*2.74+position.y));
   transformed.z+=t*.032*sin(2.2*uTime+.52*position.y+.39*position.z);
 }
 `)
};
const treePipeline=treesMat.onBeforeCompile;
treesMat.onBeforeCompile=s=>{treePipeline(s);blendFoothills(s)};
const template={
 tree(p,c,uv,idx,X,y,z,h,type){
  const R=rnd(),a=rnd()*tau,B=rnd();
  let seed=((R*1e9)^((B+.056)*1e8))>>>0;
  function rand(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
  let pine=type>=2,d=abs(X-roadX(-z)),near=d<24,mid=d<65;
  let w=(.145+R*.135)*(pine?1.26:.94);
  let brightness=(pine?.74:.94)*(.77+.44*B);
  const r=pine?.82+rand()*.26:1.12+rand()*.18;
  const g=pine?.93+rand()*.12:type===1?1.02+rand()*.35:.79+rand()*.34;
  const b=pine?.82+rand()*.29:.69+rand()*.73;
  const lx=(rand()-.5)*(pine?.056:.127),lz=(rand()-.5)*(pine?.056:.11);
  const bend=(rand()-.5)*.036;
  function point(x,Y,q,u,v,l,wood=false){
   p.push(X+h*(x+lx*Y+bend*Y*(1-Y)),y+h*Y,z+h*(q+lz*Y));
   uv.push(u,v);if(wood)c.push(l,l*.965,l*.933);else c.push(r*l,g*l,b*l);
  }
  function face(i){idx.push(i,i+1,i+2,i,i+2,i+3)}
  const radius=(pine?.0108:.0119)+rand()*.0066;
  function stem(X0,Y0,Z0,X1,Y1,Z1,r0,r1,n,isBark,v0=.504,v1=.745){
   let U=isBark?.752:.502;
   const i=p.length/3;
   for(let k=0;k<=n;k++){
    let ang=tau*k/n+a,dx=cos(ang),dz=sin(ang),u=U+.238*k/n;
    let l=.43+.94*max(0,-dx*.9-dz*.44);
    point(X0+dx*r0,Y0,Z0+dz*r0,u,v0,l*(isBark?.65:1.19),true);
    point(X1+dx*r1,Y1,Z1+dz*r1,u,v1,l*(isBark?1:1.55),true);
    let j=i+k*2;
    if(k<n)idx.push(j,j+1,j+2,j+1,j+3,j+2)
   }
  }
  let fork=.175+rand()*.21;
  let sides=near?7:mid?5:3;
  if(near){
    stem(0,-.026,0,0,.112,0,radius*1.44,radius,sides,pine,.504,.581);
    stem(0,.112,0,0,fork,0,radius,radius*.85,sides,pine,.581,.744);
    stem(0,fork,0,0,.938,0,radius*.85,radius*.126,5,true)
  }else stem(0,-.03,0,0,.926,0,radius*1.13,radius*.15,sides,pine);
  if(pine){
   let n=near?8:mid?7:6;
   for(let k=0;k<n;k++){
     let ang=a+(k+rand()*.36)*tau/n,dx=cos(ang),dz=sin(ang);
     let rad=w*(.65+rand()*.72),i=p.length/3;
     let u=.25*floor(rand()*4)+.002,U=u+.246;
     let y0=rand()*.26-.052,y1=k===0?1.01:1.006-rand()*.18;
     let l=brightness*(.75+rand()*.39-.27*dx-.19*dz);
     const twist=(rand()-.5)*.72;
     point(-dx*.046*rad,y0,-dz*.046*rad,u,.003,l*.4);
     point(dx*rad,y0+.142*(rand()-.5),dz*rad,U,.003,l*.9);
     point((dx+dz*twist)*rad,y1,(dz-dx*twist)*rad,U,.497,l*1.62);
     point(-dx*.046*rad,y1,-dz*.046*rad,u,.497,l*1.09);
     face(i)
   }
   return
  }
  const count=near?26:mid?19:14;
  let low=fork*.94;
  for(let k=0;k<count;k++){
    // spiral arrangement gives different silhouettes from opposite directions.
    let t=k/(count-1),ang=a+k*2.399963+rand()*.38,dx=cos(ang),dz=sin(ang);
    let outer=(.48+.52*pow(sin(pi*t),.63))*(.65+rand()*.53);
    let rad=w*outer, div=.44+rand()*.31;
    let base=low+t*(.809-low)+(rand()-.5)*.066;
    let top=min(1.034,base+(.194+rand()*.175)*(.88+.35*outer));
    let length=rad*div;
    let endX=dx*length*.67,endZ=dz*length*.67;
    let Y0=base+.046;
    if(near||k%3===0)stem(0,base-.032,0,endX,Y0+.017,endZ,.0041,.0014,3,true);
    else {endX=endZ=0;Y0=base}
    let pitch=ang+1.5708+(rand()-.5)*1.83;
    let ax=cos(pitch),az=sin(pitch),s=rad*(.65+rand()*.31);
    let X1=dx*length,Z1=dz*length;
    let cell=floor(rand()*6),u=(cell%4)*.25+.002,v=.752-floor(cell/4)*.25;
    let light=brightness*(.74+rand()*.42-.25*dx-.15*dz+.21*t);
    let i=p.length/3,tip=.043*(rand()-.5);
    point(endX-ax*s,Y0,endZ-az*s,u,v,.54*light);
    point(endX+ax*s,Y0,endZ+az*s,u+.246,v,.57*light);
    point(X1+ax*s,top+tip,Z1+az*s,u+.246,v+.246,1.24*light);
    point(X1-ax*s,top-tip,Z1-az*s,u,v+.246,1.11*light);
    face(i)
  }
 }
};

// Ground contact and long, low-contrast shadows are stored in a world-space light map.
const shadeAtlas=canvas(1024,8192),shade=shadeAtlas.getContext('2d');
shade.fillStyle='white';shade.fillRect(0,0,1024,8192);
shade.translate(512,840);shade.scale(2,2);
const aoStamp=canvas(96),stamp=aoStamp.getContext('2d');
let radialShade=stamp.createRadialGradient(48,48,0,48,48,48);
radialShade.addColorStop(0,'#0a090b');radialShade.addColorStop(.31,'#0b0b11e3');radialShade.addColorStop(.8,'#11111a35');radialShade.addColorStop(1,'#0000');
stamp.fillStyle=radialShade;stamp.fillRect(0,0,96,96);
function castShade(x,s,w,d,a,k){
 shade.save();shade.translate(x,s);shade.rotate(a);shade.globalAlpha=k;shade.drawImage(aoStamp,-w,-d,w*2,d*2);shade.restore()
}
function treeShadow(x,s,h,type){
 let shadowL=h*(.81+.41*step(2050,2550,s));
 castShade(x,s,h*.26,h*.23,0,.63);
 castShade(x+.83*shadowL,s-.43*shadowL,h*.26,h*.64,1.07,.32);
}
function createThatch(){
 let img=canvas(1024,256),p=img.getContext('2d');
 let xseed=6381;
 const R=()=>((xseed=Math.imul(xseed,1664525)+1013904223>>>0)/4294967296);
 for(let i=0;i<4;i++){
  const mid=i*256+128;
  for(let j=0;j<210;j++){
   let x=(R()-.5)*127,dx=(R()-.5)*103+x*.35,h=(.23+.71*R())*224*(1-.69*abs(dx)/95);
   let l=.48+R()*.51;
   let g=p.createLinearGradient(0,250,0,250-h);g.addColorStop(0,'rgb(39,34,20)');g.addColorStop(.54,'rgb('+[168*l,148*l,96*l].join(',')+')');g.addColorStop(1,'rgb('+[273*l,243*l,181*l].join(',')+')');
   p.beginPath();p.moveTo(mid+x,256);p.quadraticCurveTo(mid+x+dx*.32,256-h*.8,mid+x+dx,256-h);
   p.quadraticCurveTo(mid+x+dx*.38,256-h*.8,mid+x+2.4+R()*2,256);p.fillStyle=g;p.fill();
   if(j%15===0){p.beginPath();p.ellipse(mid+x+dx,253-h,1.8,10,dx/55,0,tau);p.fill()}
  }
 }
 let map=tex(img,false);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
 let mat=new T.MeshLambertMaterial({map,vertexColors:true,alphaTest:.35,side:T.DoubleSide,alphaToCoverage:true});
 mat.onBeforeCompile=s=>{
  s.uniforms.uTime=un.uTime;
  s.vertexShader='uniform float uTime;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
   transformed.x+=uv.y*.069*sin(position.z*.76+position.x*.811+2.94*uTime);
  `);
  s.fragmentShader=s.fragmentShader.replace('#include <normal_fragment_begin>','#include <normal_fragment_begin>\n normal=normalize(mat3(viewMatrix)*vec3(0.,1.,0.));')
 };return mat
}
const thatchMat=createThatch();
function groundCover(A,group){
 let p=[],c=[],uv=[],ix=[],seed=A+751;
 const r=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 for(let j=0;j<1740;j++){
  let s=A+r()*100,sd=j%2?1:-1,d=sd*(4.84*width(s)+pow(r(),1.65)*24),x=roadX(s)+d,y=ground(s,d);
  if(isWater(s)>.2&&y<waterLvl(s)&&d<0)continue;
  let n=noise(x*.153,s*.115),h=.086+r()*.175+.46*(n*n);
  let rot=r()*pi,w=.21+h*.79;
  if(j%2===0&&n<.39)continue;
  castShade(x,s,w*.914,w*.745,rot,.39);
  let u0=floor(r()*4)*.25;
  let tint=(.82+r()*.86)*(1.12-.23*n),pasture=step(600,1030,s)*step(1950,1700,s);
  for(let q=0;q<2;q++){
   let k=p.length/3,dx=w*cos(rot),dz=w*sin(rot);
   p.push(x-dx,y-.079,-s-dz,x+dx,y-.079,-s+dz,x+dx,y+h,-s+dz,x-dx,y+h,-s-dz);
   uv.push(u0+.001,0,u0+.249,0,u0+.249,1,u0+.001,1);
   for(let b of [.63,.63,1.28,1.28]){let v=b*tint;c.push(v*(1.06-pasture*.36),v*.805,v*.52)}
   ix.push(k,k+1,k+2,k+2,k+3,k);
   rot+=pi/2
  }
 }
 const m=new T.Mesh(geo(p,c,ix,uv),thatchMat);m.receiveShadow=true;m.userData.near=true;group.add(m)
}

// A single indexed mesh per road block. All offsets are measured from the
// paved centre line; Z in a local post frame points back towards the driver.
function roadFurniture(A,B,group){
 const runs=[
   [24,64,-1],[252,316,-1],[428,502,-1],[551,606,-1],[608,655,1],
   [695,741,1],[738,800,-1],[803,858,1],[931,985,-1],
   [1876,1944,1],[1950,2025,-1],[2100,2154,-1],
   [2156,2223,1],[2220,2294,-1],[2318,2373,1],
   [2431,2492,1],[2499,2560,-1],[2720,2751,-1]
 ];
 const turns=[[756,-1],[768,-1],[780,-1],[819,1],[832,1],[845,1],
              [1976,-1],[1991,-1],[2006,-1],[2172,1],[2187,1],[2202,1],
              [2246,-1],[2260,-1],[2274,-1]];
 const xyz=[],rgb=[],uv=[],indices=[],palette=new Map();
 if(!roadFurniture.material){
   const m=new T.MeshPhongMaterial({vertexColors:true,side:T.DoubleSide,
                                  flatShading:true,specular:0x909496,shininess:43});
   if(typeof un!=='undefined'&&un.noiseMap){
     m.onBeforeCompile=shader=>{
       shader.uniforms.zincMap=un.noiseMap;
       shader.vertexShader='varying vec3 barrierP; varying vec2 finishCode;\n'+shader.vertexShader
         .replace('#include <begin_vertex>','#include <begin_vertex>\nbarrierP=position;finishCode=uv;');
       shader.fragmentShader='varying vec3 barrierP; varying vec2 finishCode; uniform sampler2D zincMap;\n'+shader.fragmentShader
         .replace('#include <color_fragment>',`#include <color_fragment>
           float zinc=1.-step(.4,abs(finishCode.x-1.));
           float lens=step(1.9,finishCode.x);
           vec2 qZ=vec2(barrierP.z+.61*barrierP.x,barrierP.y+.23*barrierP.x);
           vec3 broadZ=texture2D(zincMap,qZ*vec2(.26,.57)).rgb;
           vec3 fineZ=texture2D(zincMap,qZ*vec2(1.27,1.58)).rgb;
           float mottling=.71+broadZ.r*.33+fineZ.b*.13+fineZ.g*.14;
           vec3 stain=mix(vec3(.29,.224,.14),vec3(1.),smoothstep(-.1,.23,finishCode.y+.17*(broadZ.r-.5)));
           diffuseColor.rgb*=mix(stain*mottling,vec3(1.),lens*.54);
           diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.18,.155,.112),
             smoothstep(.66,.83,fineZ.b*.61+broadZ.r*.39)*(1.-max(lens,zinc))*.55);
           totalEmissiveRadiance+=diffuseColor.rgb*lens*.39;
         `)
         .replace('#include <specularmap_fragment>',`#include <specularmap_fragment>
           specularStrength*=.011+zinc*(.20+.42*fineZ.r)+lens*.095;
         `);
     };
     m.customProgramCacheKey=()=> 'road-zinc';
   }
   roadFurniture.material=m
 }
 const station=(s,side,radius,yaw=angle(s))=>{
   const x=roadX(s)+side*radius*width(s),h=base(s),c=Math.cos(yaw),f=Math.sin(yaw);
   return (u,y,v)=>[x+c*u-f*v,h+y,-s+f*u+c*v,y]
 };
 function face(points,color,kind=1,light=1){
   const k=xyz.length/3;
   if(!palette.has(color))palette.set(color,new T.Color(color));
   const c=palette.get(color);
   for(let p of points){
     xyz.push(p[0],p[1],p[2]);rgb.push(c.r*light,c.g*light,c.b*light);uv.push(kind,p[3]);
   }
   for(let j=2;j<points.length;j++)indices.push(k,k+j-1,k+j)
 }
 function block(at,x,y,z,w,h,d,paint,kind=1){
   const row=v=>[at(x-w/2,y-h/2,v),at(x+w/2,y-h/2,v),at(x+w/2,y+h/2,v),at(x-w/2,y+h/2,v)];
   const front=row(z+d/2),back=row(z-d/2);
   face(front,paint,kind);face(back.slice().reverse(),paint,kind,.88);
   for(let k=0;k<4;k++){
     const j=(k+1)%4;
     face([front[k],back[k],back[j],front[j]],paint,kind,k===0?.45:1)
   }
 }
 function panel(at,l,r,b,t,z,tint,kind){
   face([at(l,b,z),at(r,b,z),at(r,t,z),at(l,t,z)],tint,kind)
 }
 function post(s,side){
   const at=station(s,side,4.61),light=.92+.068*Math.sin(8.43*s+side);
   const section=(y,r)=>{
     const a=r-.016;
     return [[-a,r],[a,r],[r,a],[r,-a],[a,-r],[-a,-r],[-r,-a],[-r,a]].map(([x,z])=>at(x,y,z))
   };
   const profile=[[-.21,.103],[.12,.091,0x9e9885],[.355,.085,0xe3ded0],[.536,.081,0xaf3122],
                  [.585,.08,0xf2eee3],[.746,.076,0xba3a26],[.788,.073,0xf7f2e6],[.801,.057,0xe1dacb]];
   let prev=section(...profile[0]);
   for(let j=1;j<profile.length;j++){
     const [y,w,c]=profile[j],row=section(y,w);
     for(let k=0;k<8;k++){
       const n=(k+1)%8;
       face([prev[k],prev[n],row[n],row[k]],c,0,light)
     }
     prev=row
   }
   face(prev,0xe3decf,0);
   panel(at,-.055,.055,.615,.72,.081,0x412d22,0);
   panel(at,-.046,.046,.624,.711,.084,side<0?0xffc04a:0xffeff2,2)
 }
 function chevron(s,side){
   const at=station(s,side,5.06,angle(s-9)+side*.15);
   block(at,0,.80,-.064,.073,2.06,.072,0x939b9d);
   block(at,0,1.50,0,.712,.922,.047,0x79838b);
   panel(at,-.353,.353,1.041,1.959,.025,0xf4b522,2);
   panel(at,-.329,.329,1.065,1.935,.027,0x171816,0);
   panel(at,-.307,.307,1.086,1.914,.029,0xf2ad14,2);
   const corner=(x,y)=>at(-side*x,1.50+y,.033);
   for(let d of [-1,1]){
     face([corner(-.237,.407*d),corner(.010,.407*d),corner(.269,0),corner(.023,0)],0x141715,0)
   }
   for(let y of [1.12,1.88])panel(at,-.012,.012,y-.012,y+.012,.036,0x939387,1)
 }
 // Folded W-section. Its two narrow crowns reflect the sky, the recessed
 // middle is darker and holds the fasteners. End sections roll away from traffic.
 function rail(lo,hi,side){
   const from=Math.max(A,lo),to=Math.min(B,hi);
   if(from>=to)return;
   const section=[
    [.40,.061],[.410,.012,0x5c6366],[.431,.004,0x88959a],[.466,-.045,0x88949a],
    [.478,-.053,0xb1bcbf],[.495,-.053,0xbcc7c8],[.546,.014,0xbac6ca],
    [.558,.019,0x79848b],[.583,.019,0x768189],[.595,.013,0x707c80],
    [.642,-.053,0x8a959b],[.658,-.053,0xbac2c2],[.67,-.046,0xcad4d5],
    [.716,.013,0xadbabf],[.727,.063,0xd4dcda]];
   const row=s=>{
     const inset=Math.max(0,1-Math.min(s-lo,hi-s));
     const bias=.21*inset*inset;
     const w=width(s),h=base(s);
     const bx=roadX(s)+side*(4.56+bias)*w;
     return section.map(([y,x])=>[bx+x*side*w,h+y,-s,y])
   };
   let prev=row(from);
   for(let s=from+1;s<=to;s++){
     let next=row(s);
     const k=.965+.035*Math.sin(Math.floor((s-lo-1)*.25)*529.56);
     for(let j=1;j<section.length;j++){
       face([prev[j-1],prev[j],next[j],next[j-1]],section[j][2],1,k)
     }
     prev=next
   }
   let idx=0;
   for(let s=lo+1;s<=hi-1;s+=4,idx++){
     if(s<A||s>=B)continue;
     const at=station(s,side,4.56);
     block(at,side*.162,.236,0,.122,.958,.134,0x848f96);
     block(at,side*.079,.563,0,.088,.165,.132,0x555f62);
     block(at,side*.162,.722,0,.136,.025,.143,0x89969c);
     // A capped bolt with a dark washer in the valley of the corrugation.
     for(let [x,r,c] of [[.002,.026,0x525b5d],[-.008,.017,0xc2cbcf]]){
       const ring=[];
       for(let i=0;i<6;i++){
         const a=i*Math.PI/3;
         ring.push(at(side*x,.571+r*Math.cos(a),r*Math.sin(a)))
       }
       face(ring,c)
     }
     if(idx%2===0){
       const loc=station(s,side,4.62,angle(s)+side*.38);
       block(loc,0,.764,0,.086,.171,.047,0x393c3c,0);
       panel(loc,-.038,.038,.737,.842,.025,0xe7e5d8,1);
       panel(loc,-.031,.031,.745,.834,.027,idx%4===0?0xf15a22:0xffc636,2)
     }
   }
   for(let s of [lo,hi]){
     if(s<A||s>=B)continue;
     const end=station(s,side,4.77),z=s===lo?.052:-.052;
     block(end,side*.020,.566,0,.232,.328,.096,0x929da3);
     panel(end,-.093,.131,.408,.723,z,0x292a25,0);
     for(let j=0;j<2;j++){
       const y=.411+.152*j;
       face([end(-.093,y,z*1.05),end(.13,y+.086,z*1.05),
             end(.13,y+.154,z*1.05),end(-.093,y+.068,z*1.05)],0xf0a022,2)
     }
   }
 }
 for(let r of runs)rail(...r);
 for(let [s,d] of turns)if(s>=A&&s<B)chevron(s,d);
 for(let s=18+24*Math.ceil((A-18)/24);s<B;s+=24){
   for(let side of [-1,1]){
     if((s===18&&side<0)||runs.some(([a,b,d])=>d===side&&s>=a-5&&s<=b+5))continue;
     if(side>0&&[36,482,1024,1480,2065,2620].some(k=>Math.abs(k-s)<4))continue;
     post(s,side)
   }
 }
 if(!indices.length)return;
 const g=new T.BufferGeometry();
 g.setAttribute('position',new T.Float32BufferAttribute(xyz,3));
 g.setAttribute('color',new T.Float32BufferAttribute(rgb,3));
 g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
 g.setIndex(indices);g.computeVertexNormals();
 const rails=new T.Mesh(g,roadFurniture.material);
 rails.name='Roadside markers and galvanized rail';
 rails.castShadow=rails.receiveShadow=true;group.add(rails)
}

const grassMat=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}),solidMat=new T.MeshLambertMaterial({vertexColors:true,flatShading:true});
const props=createScenery(),rockG=new T.DodecahedronGeometry(1,1),boxG=new T.BoxGeometry(1,1,1).toNonIndexed();
props.flags.material=props.flags.material.clone();
props.flags.material.onBeforeCompile=s=>{
 s.uniforms.uTime=un.uTime;
 s.vertexShader='uniform float uTime;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
 float breeze=sin(5.8*position.x-4.4*uTime+.7*sin(2.3*uTime));
 float cloth=smoothstep(1.5,2.2,position.y)*(1.-smoothstep(4.23,4.43,abs(position.x)));
 transformed.z+=cloth*(.117*breeze+.067*sin(9.*position.y+position.x*5.1-6.7*uTime));
 transformed.y+=cloth*.054*breeze;`)
};
let trips=[[0,'新都桥','XINDUQIAO','十里秋色'],[1000,'塔公草原','TAGONG','风吹牧场'],[2030,'雅拉雪山','YALA','日照金山']];
let finish=2980;
const signs=[[36,'新都桥','XINDUQIAO'],[482,'河谷','VALLEY'],[1024,'塔公草原','TAGONG'],[1480,'牧场','PASTURE'],[2065,'雅拉雪山','YALA'],[2620,'观景台','VIEWPOINT']];
let items=[
 ['flags',22,-8.9,.28,1.04],['stupa',74,-9,.31,.83],['house',115,27,-.46,1],['house',144,39,-.55,.9],['flags',99,15,-.5],
 ['house',184,20,-.54,1.04],['house',204,25,-.3,.94],['house',328,-53,.3,1.2],['house',363,-53,.54,1.12],
 ['flags',410,12,-.35],['stupa',438,12,-.6,1.3],['house',571,16,-1.22,.86],['house',599,22,-1.1,.96],['flags',688,-8.5,.32],
 ['flags',815,8,-1.1],['stupa',848,14,-.3],['flags',937,-11,.66],
 ['flags',1043,-11,.84,1.3],['tent',1064,20,-.5,1.42],['tent',1084,25,-.66,1.1],['tent',1210,-27,.79,1.06],
 ['house',1348,36,-.71,1.14],['house',1404,25,-.25,.87],['stupa',1395,9,-.9,1.22],['flags',1382,10,-.94],
 ['tent',1510,29,-.5,1.38],['tent',1527,36,-.39],['tent',1625,-23,.89,1.12],['tent',1646,-27,.53],['flags',1775,14,-.9,1.3],
 ['stupa',1833,-16,.16,1.42],['stupa',1844,-17,.2,1],['flags',1863,-11,.7],
 ['flags',2048,-12,.14,1.3],['stupa',2093,10,-.33],['flags',2104,9,-.97],['house',2304,-19,1.32],
 ['flags',2413,9,-1.2],['tent',2513,19,-.38,1.21],['stupa',2734,13,-.51,1.05],['flags',2760,-7.6,1.1],
 ['flags',2895,-9,1.32,1.1],['flags',2905,-9,1.3,1.1],['flags',2915,-9,1.34,1.1],
 ['flags',3003,-10.1,1.4,1.12],['flags',3017,13,-.3,1.49],['stupa',3025,13,-.6,1.24],['flags',3050,10,-.3,1.04]];
for(let k=0;k<11;k++){
 let s=[245,1040,1130,1218,1310,1500,1632,1744,1890,2145,2803][k],side=[1,1,-1,1,-1,1,1,-1,1,-1,1][k];
 for(let i=0;i<10;i++)items.push(['yak',s+60*rnd(),side*(7.6+rnd()*26),rnd()*tau,.8+rnd()*.52])
}
const blocks=[];
function populate(A){
 let B=A+100,group=new T.Group();group.userData.at=A;blocks.push(group);world.add(group);
 let edges=[0,4.54,4.87,5.45,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,22,24,26,28,30,32,34,36,38,40,43,46,50,55,60,65,70,75,82,89,96,105,115,125,135,145,158,172,190,210,235,260,290,320,355,391,430,470,510,565,640,730,860,1100];
 strip(group,A,B,2,edges.slice(1).reverse().map(x=>-x).concat(edges),landMat);
 strip(group,A,B,1,[-4.59,-4,-2,0,2,4,4.59],roadMat);
 if(A<740||B>2450)strip(group,max(A,-300),min(B,740+(A>=2450?4000:0)),2,[-1,0,1],waterMat);
 let treePos=[],treeCol=[],treeTex=[],treeI=[],gpos=[],gcol=[],opos=[],ocol=[];
 function add(g,m,cast=true,near=false){let o=new T.Mesh(g,m);o.castShadow=cast;o.receiveShadow=true;o.userData.near=near;group.add(o);return o}
 function solid(g,x,y,z,w,h,d,r,color){
  let C=col(color),attr=g.attributes.position;
  for(let i=0;i<attr.count;i++){
    let a=attr.getX(i)*w,b=attr.getY(i)*h,e=attr.getZ(i)*d;
    opos.push(x+a*cos(r)+e*sin(r),y+b,z+e*cos(r)-a*sin(r));ocol.push(C.r,C.g,C.b)
  }
 }
 roadFurniture(A,B,group);
 for(let i=0;i<42;i++){
  let s=A+rnd()*100,d=river(s)+riverWidth(s)-step(2420,2640,s)*63+rnd()*2-1;
  if(isWater(s)<.99)continue;
  let scale=.13+rnd()*.75;
  solid(rockG,roadX(s)+d,ground(s,d)+.19,-s,scale,scale*(.47+rnd()*.52),scale*.78,rnd()*4,0x877e74)
 }
 for(let i=0;i<39;i++){
  let s=A+100*rnd(),sd=rnd()<.55?1:-1,d=(5.65+pow(rnd(),2)*31)*sd*width(s),h=ground(s,d);
  let scale=(.07+pow(rnd(),2.9)*(A>=2000?1.93:.96))*min(1,(abs(d)-4.9)/3);
  if(h<waterLvl(s)-.4)continue;
  solid(rockG,roadX(s)+d,h,-s,scale,scale*(.32+rnd()*.52),scale*.74,rnd()*4,[0x837669,0x948778,0x756959][floor(rnd()*3)])
 }
 function place(model,s,d,rot=0,scale=1,type=''){
  if(s<A||s>=B)return;
  let x=d*width(s),y=ground(s,x),o=model.clone();
  if(type==='house'||type==='tent'||type==='stupa'){
   let rad=(type==='house'?6.25:type==='tent'?3.1:1.87)*scale;
   solid(boxG,roadX(s)+x,y-1.75,-s,rad*2,3.63,type==='house'?9.48*scale:rad*2,rot,0x7c6b52);
   y+=.035
  }
  let r=({yak:1.78,stupa:3.05,house:10.91,tent:5.74})[type];
  if(r){
   castShade(roadX(s)+x,s,r*scale,r*.77*scale,rot,.88);
   castShade(roadX(s)+x+r*.63,s-r*.41,r*scale,r*1.21*scale,1.1,.45)
  }
  o.position.set(roadX(s)+x,y-.045,-s);o.rotation.y=rot;o.scale.setScalar(scale);
  o.traverse(m=>{if(m.isMesh){m.castShadow=true;m.receiveShadow=true}});
  if(type==='flags'){
   const r=rot;let arr=o.geometry.attributes.position;
   let clone=o.geometry.clone(),out=clone.attributes.position;
   for(let i=0;i<arr.count;i++){
    let xx=arr.getX(i),yy=arr.getY(i),sx=xx*scale;
    let ds=s+sin(r)*sx,dx=roadX(s)+x+cos(r)*sx-roadX(ds);
    let dy=(ground(ds,dx)-y)/scale;
    out.setY(i,yy+dy*(1-step(.31,3.35,yy)));
   }
   o.geometry=clone
  }
  if(type==='yak')o.userData.near=true;
  group.add(o)
 }
 for(let a of items)place(props[a[0]],a[1],a[2],a[3],a[4],a[0]);
 for(let [s,cn,en] of signs)if(s>=A&&s<B)place(props.sign(cn,en),s,7.13,-angle(s)-.19);
 let level=A<680?.73:A<=900?1:A<1900?.02:A<2500?.52:.06;
 function plant(s,d,h,type){
  let b=base(s),x=d,y=ground(s,x);
  if((s>1&&s<34&&abs(d)<13)||(s<1030&&s>983&&abs(d)<39)||y<b-1.45&&x<0&&isWater(s)>.2||abs(d)<5.35*width(s))return;
  if(signs.some(q=>d>0&&d<12&&s>q[0]-13&&s<q[0]+5))return;
  if(items.some(q=>q[0]!=='yak'&&abs(q[1]-s)<8&&abs(q[2]-d)<8))return;
  treeShadow(roadX(s)+x,s,h,type);
  template.tree(treePos,treeCol,treeTex,treeI,roadX(s)+x,y-.34,-s,h,type)
 }
 for(let i=0;i<15*level;i++){
  let s=A+rnd()*100;
  plant(s,(5.82+rnd()*8)*(i%2?1:-1)*width(s),6+rnd()*7.8,A<660?floor(rnd()*2):2)
 }
 for(let i=0;i<18*level+.6;i++){
  let s=A+rnd()*100,x=(15+rnd()*129)*(i%2?1:-1);
  for(let j=0;j<21;j++){
   let d=x+(rnd()-.5)*24;
   plant(s+(rnd()-.5)*42,d,5+rnd()*10,abs(d)<46&&A<645?floor(rnd()*2):2+floor(rnd()*2))
  }
 }
 if(A===0)for(let s of [7,13,52,65,80])plant(s,6.3*width(s),10+rnd()*4,1);
 if(A===0)for(let s of [9,12])template.tree(treePos,treeCol,treeTex,treeI,roadX(s)-11.4,ground(s,-11.4)-.13,-s,8+rnd()*3.5,s%2);
 let grass=step(800,1040,A)*step(2370,1820,A);
 for(let i=0;i<2950;i++){
  let s=A+rnd()*100,sg=i%2===0?-1:1,d=sg*(4.73*width(s)+pow(rnd(),1.9)*25),y=ground(s,d)-.065,X=roadX(s)+d;
  let cl=col(i%14===1?0xdfbd79:0xb28b51).lerp(col(0x939146),grass*.8).multiplyScalar(.57+rnd()*.88);
  let size=(.152+rnd()*.29)*min(1,abs(d)-4.2);
  for(let k=0;k<4;k++){
   let x=X+(rnd()-.5)*.88,h=size*(.45+rnd()*.62),a=.006+rnd()*.011,z=-s+rnd()*.54;
   gpos.push(x-a,y,z,x+a,y,z+.039,x+(rnd()-.55)*.38,y+h,z+.03);
   for(let b of [.55,.55,1.51])gcol.push(cl.r*b,cl.g*b,cl.b*b)
  }
 }
 add(geo(treePos,treeCol,treeI,treeTex),treesMat);
 groundCover(A,group);
 add(geo(opos,ocol),solidMat);
}
function filterWorld(s){
 for(let b of blocks){
  let d=b.userData.at+50-s;
  b.visible=d>-380&&d<823;
  if(b.visible)for(let c of b.children)if(c.userData.near)c.visible=abs(d)<170;
 }
}
const flying=new T.Group(),ripple=new T.WebGLRenderTarget(640,384,{minFilter:T.LinearFilter,magFilter:T.LinearFilter}),lakeEye=new T.PerspectiveCamera();
un.waterPic.value=ripple.texture;
const mplane=new T.Plane(),plane4=new T.Vector4(),qClip=new T.Vector4();
function mirrorLake(s){
 un.reflected.value=1-step(600,699,s)+step(2610,2720,s);
 if(!un.reflected.value)return;
 let water=s<800?waterLvl(s+9):79.75;
 lakeEye.copy(camera);lakeEye.position.y=2*water-camera.position.y;
 lakeEye.rotation.set(-camera.rotation.x,camera.rotation.y,-camera.rotation.z,'YXZ');
 lakeEye.updateMatrixWorld();
 mplane.setComponents(0,1,0,-water).applyMatrix4(lakeEye.matrixWorldInverse);
 plane4.set(mplane.normal.x,mplane.normal.y,mplane.normal.z,mplane.constant);
 let m=lakeEye.projectionMatrix.elements;
 qClip.set((Math.sign(plane4.x)+m[8])/m[0],(Math.sign(plane4.y)+m[9])/m[5],-1,(1+m[10])/m[14]);
 plane4.multiplyScalar(2/plane4.dot(qClip));
 m[2]=plane4.x;m[6]=plane4.y;m[10]=plane4.z+1;m[14]=plane4.w;
 let carOn=car.visible;car.visible=false;
 skyDome.position.copy(lakeEye.position);
 renderer.shadowMap.autoUpdate=false;
 for(let block of blocks)for(let o of block.children)if(o.material===waterMat)o.visible=false;
 renderer.setRenderTarget(ripple);renderer.render(world,lakeEye);renderer.setRenderTarget(null);
 for(let block of blocks)for(let o of block.children)if(o.material===waterMat)o.visible=true;
 renderer.shadowMap.autoUpdate=true;car.visible=carOn;skyDome.position.copy(camera.position);
 un.uRes.value.set(renderer.domElement.width,renderer.domElement.height)
}
const leaves=new T.InstancedMesh(new T.OctahedronGeometry(1),new T.MeshBasicMaterial({color:0xffbd3c,side:T.DoubleSide}),200);
leaves.frustumCulled=false;world.add(leaves);
const transform=new T.Object3D(),flocks=[115,512,856,1228,1484,1825,2292,2735,3090].map((z,i)=>{
 const g=new T.BufferGeometry(),a=new T.Float32BufferAttribute(new Float32Array(6*18),3);
 g.setAttribute('position',a);
 const bird=new T.Mesh(g,new T.MeshBasicMaterial({color:0x2b3133,side:T.DoubleSide}));
 bird.frustumCulled=false;flying.add(bird);return {z,i,a,bird}
});
world.add(flying);
function wind(s,time){
 leaves.visible=s<745;
 if(leaves.visible){
 let n=0;
 for(let i=0;i<200;i++){
  let p=i*3.9-10;if(p-s>82||p-s< -28)continue;
  let k=i*217.308,phase=(time*.184+k)%1,Y=base(p)+8.3*(1-phase),X=roadX(p)+sin(k)*8+4*phase+.69*sin(k+time*2.25);
  let scale=(.042+.025*cos(k*.54))*step(.0,.11,phase)*step(1,.89,phase);
  transform.position.set(X,Y,-p+sin(time*.84+k)*2);
  transform.rotation.set(k+time*3,k+time*3.11,k+sin(time*1.6)*2.1);
  transform.scale.set(scale*.83,scale*1.21,scale*.17);transform.updateMatrix();
  leaves.setMatrixAt(n++,transform.matrix);
 }
 leaves.count=n;leaves.instanceMatrix.needsUpdate=true
 }
 for(let {z,i,a,bird} of flocks){
   bird.visible=z-s<295&&z-s>-90;
   if(!bird.visible)continue;
   let t=time*.084+i*2.119,dir=i%2?1:-1;
   bird.position.set(roadX(z)+dir*62*sin(t),base(z)+19+sin(t*1.27)*6,-z-21*cos(t));
   bird.rotation.y=dir*t*.18;
   for(let j=0;j<6;j++){
    let x=j*4.5-11,y=sin(j*32.1)*2+sin(t*3+j),d=abs(j-2)*4;
    let flap=sin(time*5+j*.885)*.45+.21;
    for(let k=0;k<2;k++){
      let idx=j*6+k*3;
      a.setXYZ(idx,x,y,d);a.setXYZ(idx+1,x+(k===1?1:-1)*1.04,y+flap,d+.22);a.setXYZ(idx+2,x,y-.039,d+.43)
    }
   }
   a.needsUpdate=true
 }
}

// Material variation in local coordinates prevents weathering from sliding when the car moves.
function distressed(material,kind){
 const previous=material.onBeforeCompile;
 material.onBeforeCompile=function (s,renderer){
  previous.call(this,s,renderer);
  s.uniforms.weatherMap=un.noiseMap;
  s.uniforms.grainMap=un.gravel;
  s.uniforms.moment=un.uTime;
  s.vertexShader='varying vec3 localP; uniform float moment;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
   localP=position;
   ${kind==='yak'?`
   float grazes=smoothstep(.768,1.31,position.x);
   float phase=moment*1.24+modelMatrix[3].z*17.8;
   transformed.y+=grazes*(.099+.108*sin(phase)+.142*smoothstep(.91,.997,sin(.37*phase)));
   transformed.z+=grazes*(.066*sin(phase*.64));`:''}
  `);
  s.fragmentShader='varying vec3 localP; uniform sampler2D weatherMap,grainMap;\n'+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
  vec2 localUV=vec2(localP.x+.311*localP.y+.61*localP.z,localP.y+.216*localP.z);
  vec3 wth=texture2D(weatherMap,localUV*.379).rgb;
  vec3 fleck=texture2D(grainMap,localUV*.413).rgb;
  ${kind==='rock'?`
    diffuseColor.rgb*=clamp(.31+.42*wth.r+2.91*(fleck.r-.12)+.23*(wth.b-.5),.28,1.78);
    diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.112,.088,.055),.15*smoothstep(.51,.69,wth.r));`:kind==='flags'?`
    float fold=sin(localP.x*48.+1.81*sin(localP.y*2.49+localP.z*9.));
    diffuseColor.rgb*=.83+.146*fold+.35*(wth.g-.5)+.41*(fleck.g-.24);
    diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.74,.66,.53),.056+.04*wth.r);`:kind==='yak'?`
    diffuseColor.rgb*=.41+.93*wth.b+.57*wth.g;`:`
    diffuseColor.rgb*=.78+.4*wth.r+.19*(wth.g-.5)+.42*(fleck.g-.24);
    diffuseColor.rgb*=.74+.26*smoothstep(-.09,1.2,localP.y);`}
  `);
 };
 material.customProgramCacheKey=()=>kind;
}
distressed(solidMat,'rock');
distressed(props.house.material,'wall');
props.yak.material=props.yak.material.clone();
distressed(props.yak.material,'yak');
distressed(props.flags.material,'flags');
const stoneVertex=rockG.attributes.position;
for(let i=0;i<stoneVertex.count;i++){
 let x=stoneVertex.getX(i),y=stoneVertex.getY(i),z=stoneVertex.getZ(i);
 let dent=.85+.29*noise(x*3+y*1.5,z*3+x);
 stoneVertex.setXYZ(i,x*dent+.14*y,y*dent,z*dent+.09*x)
}
rockG.computeVertexNormals();
function carGlass(){
 car.traverse(o=>{
  if(o.material?.roughness===.25){
   o.material.onBeforeCompile=s=>{
    Object.assign(s.uniforms,un);
    s.fragmentShader='uniform sampler2D valley,day,dusk;uniform float uAt,uGold;\n'+mountainGLSL+s.fragmentShader;
    s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>',`
      vec3 refRay=inverseTransformDirection(reflect(-normalize(vViewPosition),normal),viewMatrix);
      vec3 reflectionShade=sceneryAt(refRay);
      float skyWeight=.064+.17*smoothstep(-.39,.23,refRay.y);
      outgoingLight=outgoingLight*.38+pow(reflectionShade,vec3(2.2))*skyWeight;
      #include <opaque_fragment>`)
   }
  }
 })
}

const car=createSUV();world.add(car);carGlass();
let pos=0,speed=0,steer=0,lane=1.98,cam=0,viewYaw=0,viewPitch=0,travelTime=0,cruise=false,mode='menu',stage=0,acc=0,brake=false,age=0;
let ax=0,ay=0,climb=0;
const keys=new Set(),sound=createAudioTrip();
function resize(){
 let w=innerWidth,h=innerHeight;
 renderer.setPixelRatio(min(devicePixelRatio||1,1.65,sqrt(2720000/(w*h))));
 renderer.setSize(w,h,false);camera.aspect=w/h;camera.near=.22;camera.updateProjectionMatrix()
}
resize();window.addEventListener('resize',resize);
function render(dt=0){
 let s=pos,h=angle(s),l=lane,w=width(s),p=pitch(s),gold=step(1760,2660,s);
 stage=s<trips[1][0]?0:s<trips[2][0]?1:2;
 un.uAt.value=s;un.uTime.value=age;un.uGold.value=gold;
 let x=roadX(s)+l*w,y=base(s)-.047*l*l/21+.006;
 let intro=mode==='menu',a=climb;
 let bump=(sin(s*1.36)*.005+sin(s*.749)*.007+.012*sin(s*.29))*speed*.051;
 let compression=cam===1&&!intro?.004*acc+.012*steer:0;
 let roll=cam===1&&!intro?.18*(angle(s+4)-angle(s-3))*speed*.04:0;
 car.position.set(x,y+bump,-s);
 car.rotation.set(p,-h-steer*.115,-steer*.034,'YXZ');
 car.userData.drive(speed,steer,brake,dt);
 let heading=h*.65+angle(s+7)*.35;
 let aspect=camera.aspect, portrait=aspect<.95;
 let tilt=.069;
 let fov=55+speed*.118,dist=8.73;
 let yaw=heading+viewYaw;
 let height=3.21;
 if(intro){
   yaw=heading-.265+sin(age*.067)*.043;
   dist=portrait?10.6:8.04;
   height=portrait?3.39:2.89;
   tilt=portrait?.129:.061;
   fov=portrait?73:56
 }
 if(mode==='end'){
  yaw=.074+viewYaw;tilt=.038;dist=portrait?12.3:9.9;fov=portrait?71:57
 }
 if(cam===1&&!intro){
   dist=portrait?-1.38:-1.01;height=portrait?1.69:1.63;tilt=.024;fov=59.4+speed*.094;
 }else if(cam===2&&!intro){
   dist=19.84;height=10.87;tilt=.158;fov=60;
 }else if(cam===3&&!intro){
   dist=0;height=1.45;tilt=.015;fov=63;
 }
 let offset=intro?(portrait?-1.31:-2.35):mode==='end'?(portrait?0:-2.7):cam===1?-.41:0;
 camera.position.set(x-sin(yaw)*dist+offset*cos(yaw),y+height-p*dist+bump*.57,-s+cos(yaw)*dist+offset*sin(yaw));
 camera.rotation.set(p*.82-tilt+viewPitch+compression*.32,-yaw-(cam===1?steer*.052:0),(intro?0:steer*.009+roll),'YXZ');
 camera.fov=fov+(portrait&&!intro?13:0);camera.updateProjectionMatrix();
 car.visible=intro||cam!==3;
 skyDome.position.copy(camera.position);
 let tx=roadX(s+20);sun.target.position.set(tx,y,-s-20);sun.position.set(tx-72,y+49-gold*25,-s-57);
 sun.color.set(0xffe8c4).lerp(col(0xff9352),gold);
 sun.intensity=3.28-gold*.39;hemi.intensity=1.66-.18*gold;
 hemi.color.set(0xc2dfff).lerp(col(0xbcaed7),gold);
 world.fog.color.set(0x8398af).lerp(col(0x9f818b),gold);
 filterWorld(s);
 wind(s,age);
 mirrorLake(s);
 renderer.render(world,camera);
}
async function boot(){
 await Promise.all([sceneryMaps(),forestReady]);
 for(let a=-400;a<3900;a+=100){
  populate(a);
  if(a%600===0)await new Promise(r=>setTimeout(r,0))
 }
 un.ambientMap={value:tex(shadeAtlas,false)};
 render(0);
 window.ready=true;start()
}
boot().catch(err=>{console.error(err.message,err.stack);window.problem=true;document.getElementById("loading").textContent="场景载入失败，请在 Chrome 中重新打开"})

// Fixed optical surfaces are rasterized only when the drawing buffer changes size.
function cockpit(){
 const d=document.getElementById('dash'), w=renderer.domElement.width, h=renderer.domElement.height;
 if(w!==d.width||h!==d.height){d.width=w;d.height=h}
 let b=cockpit.layers;
 if(!b||b.w!==w||b.h!==h)b=cockpit.layers=makeCabin(w,h);
 b.paint(d.getContext('2d'));
}
function makeCabin(w,h){
 const {PI,abs,min,max,pow,cos,sin,sqrt,atan2}=Math;
 const tau=PI*2, portrait=w/h<.92, s=min(h/810,w/715);
 const surface=(width,height)=>{const c=document.createElement('canvas');c.width=Math.ceil(width);c.height=Math.ceil(height);return c};
 let ctx,seed=7947;
 const rng=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
 const gradient=(g,...stops)=>{for(let i=0;i<stops.length;i+=2)g.addColorStop(stops[i],stops[i+1]);return g};
 const linear=(a,b,c,d,...stops)=>gradient(ctx.createLinearGradient(a,b,c,d),...stops);
 const radial=(a,b,c,...stops)=>gradient(ctx.createRadialGradient(a,b,0,a,b,c),...stops);
 const path=(d,fill,stroke,width=1)=>{const p=new Path2D(d);if(fill){ctx.fillStyle=fill;ctx.fill(p)}if(stroke){ctx.lineWidth=width;ctx.strokeStyle=stroke;ctx.stroke(p)}};
 const circle=(x,y,r,fill,stroke,width=1)=>{ctx.beginPath();ctx.arc(x,y,r,0,tau);if(fill){ctx.fillStyle=fill;ctx.fill()}if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=width;ctx.stroke()}};
 const rect=(x,y,width,height,fill)=>{ctx.fillStyle=fill;ctx.fillRect(x,y,width,height)};
 const txt=(value,x,y,size,color='#f1f8fb',weight=500)=>{ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle=color;ctx.font=weight+' '+size+'px "Helvetica Neue","Arial",sans-serif';ctx.fillText(value,x,y)};
 const finish=(layer,amount)=>{
  const data=ctx.getImageData(0,0,layer.width,layer.height),buf=data.data;
  for(let k=0;k<buf.length;k+=4){
    if(buf[k+3]<245)continue;
    let x=(rng()+rng()-1)*amount*(.36+min(.93,buf[k]/91));
    buf[k]+=x;buf[k+1]+=x;buf[k+2]+=x
  }
  ctx.save();ctx.resetTransform();ctx.putImageData(data,0,0);ctx.restore()
 };
 // Frit, rubber seals and curved interior A-pillars in windscreen perspective.
 const shield=surface(w,h);ctx=shield.getContext('2d');
 const t=min(w/1350,h/780);
 rect(0,0,w,h,linear(0,0,0,h,0,'#12283568',.076,'#1a3b4d22',.23,'#61899900',.63,'#e1edee00',.835,'#bfcacb1d',1,'#03060c11'));
 const shaft=linear(.18*w,.29*h,.41*w,.05*h,0,'#ffefce00',.32,'#ffefce09',.34,'#ffefce04',.62,'#fff8de15',.63,'#fff9db08',.73,'#fff6dd0c',1,'#ffefce00');
 rect(0,0,w,h,shaft);
 rect(0,0,w,h,radial(.13*w,.15*h,.4*w,0,'#ffe3ad17',1,'#ffe2ae00'));
 // A trace of fine roadside dust and the ends of a pair of curved wipe arcs.
 for(let k=0;k<515;k++){
  const x=w*rng(),y=h*rng();
  if(x>w*.24&&x<w*.78&&y<h*.62&&y>.18*h)continue;
  ctx.globalAlpha=.032+.105*pow(rng(),3);
  circle(x,y,t*(.28+1.16*rng()),k%4?'#fff4df':'#392714');
 }
 ctx.globalAlpha=1;
 for(let side of [-1,1]){
   const left=side===-1;
   ctx.save();ctx.translate(left?0:w,0);ctx.scale(left?1:-1,1);
   const v=h-120*s, x=left?.123*w:.064*w, dx=left?.052*w:.029*w;
   ctx.transform(1,0,(dx-x)/v,1,x,0);
   const q=min(h/810,w/1200);ctx.scale(q,q);
   const H=v/q;
   const cap=(a,b,f)=>rect(a,0,b-a,H+55,f);
   cap(-231,0,'#0a0e10');
   cap(-223,-8,linear(-121,0,-7,0,0,'#101115',.29,'#252425',.736,'#504d46',.85,'#3a3938',.94,'#242425',.982,'#645d4f',1,'#131515'));
   cap(-115,-17,linear(-104,0,-15,0,0,'#151618',.07,'#383532',.27,'#5b554c',.82,'#847d70',1,'#9e9281'));
   cap(-116,-8,linear(0,0,0,H,0,'#080d12c9',.26,'#251b1511',.75,'#17191d30',.925,'#1014199c',1,'#080a0df3'));
   cap(-18,-14,'#100d0d69');cap(-13,-11,'#fff1c040');cap(-4,-2,'#364042');
   for(let j=0;j<5;j++){
    for(let yy=2;yy<H+14;yy+=4.3)circle(1.6+3.15*j,yy+(j%2)*2.15,1.94-.35*j,'#14181a')
   }
   path('M 0 '+(H-103)+' Q 1 '+(H-16)+' 87 '+H+' H -15 V '+(H-103)+' Z','#080c11');
   ctx.restore()
 }
 finish(shield,12);
 // The narrow amber side light brightens as the sun gets lower.
 const fascia=surface(w+min(w,h)*1.8,Math.ceil(475*s));ctx=fascia.getContext('2d');
 const L=fascia.width/(2*s),Y=226;
 ctx.translate(fascia.width/2,Y*s);ctx.scale(s,s);
 const yTop=-126;
 rect(-L,yTop,L*2,431,linear(0,yTop,0,40,0,'#0d1114',.037,'#464849',.075,'#6b6d6c',.187,'#585c5f',.289,'#404549',.355,'#2f353a',.395,'#191c1e',.448,'#121519',.482,'#080a0e',.492,'#656464',.511,'#131619',.55,'#1c2226',.81,'#15191c',1,'#101417'));
 // Windscreen cowl and wiper blades just over the leading edge.
 for(let side of [-1,1]){
  ctx.save();ctx.scale(side,1);
  path('M 37 -124 Q 298 -136 607 -126 L 610 -123 L 143 -121 Z','#191b1f');
  path('M 168 -128 L 213 -136 L 288 -137 L 322 -132 L 292 -130 L 197 -126 Z','#1f2429');
  path('M 213 -136 L 288 -137 L 322 -132',null,'#626364',1.1);
  path('M 40 -125 Q 292 -137 606 -125',null,'#807f79',.65);
  // Recessed demister grille, individual louvres.
  ctx.save();ctx.translate(285,-111);ctx.transform(1,0,.74,1,0,0);
  path('M 0 0 h 239 l 7 9 H -13 Z','#15191c','#747672',.7);
  for(let j=0;j<3;j++)rect(-j*3,2+j*2.18,239+5*j,.74,'#454b50');
  for(let i=0;i<238;i+=12)rect(i+1,0,1,8,'#595d5b');
  ctx.restore();
  // Soft stitched roll along the top of the dashboard.
  const seam='M 262 -84 Q 473 -88 1200 -93';
  path(seam,null,'#181e22',2.5);
  ctx.translate(0,1.6);path(seam,null,'#92908a',.85);
  ctx.setLineDash([4.2,3.6]);ctx.translate(0,3.2);path(seam,null,'#bcac90',.95);ctx.setLineDash([]);
  // Piano black surround with brushed nickel and copper edge highlights.
  rect(242,-40,L,38,linear(0,-39,0,-9,0,'#080a0d',.17,'#43474b',.23,'#9d9381',.28,'#dfc291',.34,'#817360',.52,'#403e39',.83,'#332f2a',1,'#1f2020'));
  const tx=side===1?386:420;
  ctx.translate(tx,-63);
  path('M 19 0 H 210 Q 225 0 226 18 L 232 97 L -8 97 L 4 13 Q 6 0 19 0',linear(0,0,204,70,0,'#c9c5b6',.21,'#4d5051',.53,'#868886',.67,'#e3d7c1',1,'#48484a'),'#090b0e',4);
  path('M 19 4 H 209 Q 220 4 221 17 L 226 98 H -3 L 9 16 Q 10 4 19 4','#050608');
  for(let i=0;i<7;i++){
   let y=9+i*12;
   rect(13-i*1.33,y,204+1.68*i,7,linear(0,y,0,y+7,0,'#474e53',.19,'#34393e',.85,'#14191c',1,'#0c0f11'))
  }
  for(let col of [38,111,183])rect(col,7,2,92,'#06090da6');
  path('M 90 30 H 133 L 131 44 H 88 Z',linear(0,30,0,44,0,'#b2b1a8',.18,'#52585d',.71,'#1b2023',1,'#0e1114'),'#030407',1);
  ctx.restore()
 }
 rect(-L,-119,2*L,160,linear(-586,0,421,-124,0,'#ecbf7132',.27,'#efd09414',.45,'#05070831',.74,'#05080955',1,'#c7d2dc0d'));
 // Moulded leather binnacle shell.
 const rim='M -352 11 C -296 -34 -286 -128 -214 -150 C -119 -185 113 -185 214 -150 C 287 -125 295 -26 352 11';
 path(rim+' V 260 H -352 Z',linear(0,-176,0,0,0,'#70726f',.045,'#4e5557',.17,'#2b3237',.41,'#22282d',.72,'#1a1f24',1,'#13161b'),'#1a2024',1.2);
 ctx.save();ctx.translate(0,7);path(rim,null,'#12161a',2.4);ctx.translate(0,1.5);path(rim,null,'#717574',.82);
 ctx.translate(0,3.4);ctx.setLineDash([5,3.5]);path(rim,null,'#bdac90',.99);ctx.restore();
 const outer='M -304 69 L -236 -92 Q -222 -136 -165 -139 Q 0 -160 165 -139 Q 222 -136 236 -92 L 304 69 L-304 69 Z';
 path(outer,linear(-264,-32,275,-92,0,'#1c1f26',.165,'#b8b7ac',.252,'#646b6e',.414,'#232931',.622,'#697074',.77,'#d2c8af',1,'#343944'),'#0d1217',4);
 ctx.save();ctx.scale(.978,.971);path(outer,linear(0,-149,0,17,0,'#10151b',.26,'#03060a',.7,'#04060b',1,'#151a20'));ctx.restore();
 rect(-198,-1,396,65,'#0d1016');
 // Twin analog gauges, engraved curved scales and radial metal bezels.
 const gx=131, gy=-58;
 for(let j of [-1,1]){
  ctx.save();ctx.translate(gx*j,gy);
  circle(0,0,77,'#010307','#484e51',1.5);
  circle(0,0,75,linear(-70,-55,68,46,0,'#373e47',.105,'#d2cbba',.28,'#5e6266',.565,'#232b31',.72,'#969b96',1,'#21252b'));
  circle(0,0,72.5,radial(0,3,73,0,'#26303b',.55,'#11171e',.75,'#0d131a',.89,'#202931',.91,'#131b25',1,'#080b0f'));
  circle(0,0,65,null,'#4c6979',1.15);
  circle(0,0,63,null,'#89b4c098',.6);
  for(let i=0;i<=40;i++){
   let a=-2.285+i*(4.57/40),x=sin(a),y=-cos(a),major=i%5===0,color=j<0&&i>=30?'#ff684a':major?'#f5fbfb':'#9daeb9';
   ctx.save();ctx.rotate(a);rect(major?-1.04:-.6,-68,major?2.08:1.2,major?10:5,color);ctx.restore();
   if(major)txt(j===1?i*4:i/5,x*48,y*48,10.8,color,500)
  }
  txt(j<0?'×1000':'km/h',0,28,9,'#b7c7cf',500);
  ctx.restore()
 }
 // Central digital display.
 path('M-49 -110 Q0 -116 49 -110 L48 53 H-48Z','#080d14','#26343e',.75);
 rect(-36,-91,72,1,linear(-36,0,36,0,0,'#48626f00',.48,'#7e9dad',1,'#566e7c00'));
 txt('km/h',0,-38,10.8,'#c9d8df');
 rect(-35,-28,70,.86,'#33404b');
 finish(fascia,10);
 // Shaded toroidal rim. Pixel normals model the rough leather and broad skylight.
 const wr=348,wy=147,outerRadius=375,thick=26,wrTop=-377;
 const wheel=surface(2*(outerRadius+2)*s,Math.ceil(490*s));ctx=wheel.getContext('2d');
 const pixels=ctx.createImageData(wheel.width,wheel.height),p=pixels.data;
 const sat1=x=>max(0,min(1,x));
 for(let y=0,k=0;y<wheel.height;y++)for(let x=0;x<wheel.width;x++,k+=4){
  const X=(x-wheel.width*.5)/s, Y=y/s+wrTop, r=sqrt(X*X+Y*Y), dist=r-wr;
  if(abs(dist)>thick+.5)continue;
  const u=max(-1,min(1,dist/thick)),v=sqrt(1-u*u);
  const grain=(rng()+rng()-1)*.15;
  const nx=X/r*u+grain,ny=Y/r*u+grain,nz=v+grain;
  const diffuse=max(0,-.36*nx-.79*ny+.26*nz);
  const gloss=pow(sat1(-.18*nx-.53*ny+.828*nz),16);
  const edge=pow(sat1(-.64*nx-.74*ny+.13*nz),12);
  const light=10.5+diffuse*36+gloss*14+grain*29;
  const gleam=edge*(.94-.47*X/r);
  p[k]=light+gleam*90;p[k+1]=light*1.058+gleam*71;p[k+2]=light*1.115+gleam*52;
  p[k+3]=255*sat1((thick-abs(dist))*s+.5)
 }
 ctx.putImageData(pixels,0,0);
 // Cord with brass spacers, glazed turquoise and a small hand-tied rust tassel.
 const charm=surface(70*t,186*t);ctx=charm.getContext('2d');
 ctx.scale(t,t);ctx.translate(35,0);
 path('M-2 0 Q 2 34 -1 91 M2 0 Q -1 43 1 91',null,'#351d16',2.25);
 path('M-2.3 0 L-.75 89',null,'#b74e27',.75);
 function bead(y,r,light,dark){
  circle(0,y,r,radial(-r*.38,y-r*.54,r*1.42,0,'#fffadb',.16,light,.74,dark,1,'#180e09'),'#1f1715',.6)
 }
 bead(66,4,'#c37850','#491f11');
 bead(75,5,'#cd8c48','#6b2512');
 bead(82,2.4,'#ffdb83','#644519');
 bead(93,9,'#62b3ab','#154849');
 bead(104,2.6,'#ffce76','#755320');
 bead(110,4.6,'#bf713c','#541e10');
 path('M0 111 Q-6 116 -4 123 L-8 161 Q0 166 8 161 L4 123 Q 6 116 0 111',linear(-8,0,8,0,0,'#681d0e',.32,'#bc4321',.64,'#821e11',1,'#3e120c'));
 for(let i=0;i<27;i++){
  const x=(rng()-.5)*11;
  path('M'+x*.55+' 120 Q '+x+' 149 '+(x*1.55+rng()*2-1)+' '+(160+rng()*7),null,i%3?'#521208a3':'#eb7b3366',.75)
 }
 for(let i=0;i<4;i++)rect(-5,118+i*1.25,10,1,linear(-5,0,6,0,0,'#563822',.26,'#dba253',.65,'#a86c2c',1,'#302115'));
 function needle(j,ratio){
  ctx.save();ctx.translate(j*gx,gy);ctx.rotate(-2.285+4.57*ratio);
  ctx.shadowColor='#ff562eb8';ctx.shadowBlur=5*s;
  path('M-2.2 10 L-.67 -62 L.67 -62 L2.2 10 Z','#f64829');
  ctx.shadowBlur=0;
  path('M-1.12 7 L0 -61 L.14 7 Z','#ffd588');
  circle(0,0,11,linear(-6,-7,7,7,0,'#a7aea9',.25,'#3d444a',.56,'#232a2f',1,'#10151d'));
  circle(0,0,8.8,'#12171d','#080c11',1.2);
  ctx.restore()
 }
 function paint(c){
  ctx=c;
  const v=paused?0:speed,sv=Math.round(v*3.6), turn=(angle(pos+6)-angle(pos-2))*.125;
  const motion=v>0?min(1,v*.12):0;
  const rot=steer*.748+max(-.74,min(.74,turn*23))*motion;
  const dx=-sin(viewYaw)*min(w*.59,h*.55),dy=max(-32*s,sin(viewPitch)*h*.72);
  const bx=motion*(.26*sin(pos*1.51)+.51*sin(pos*.33));
  const by=motion*(.21*sin(pos*1.73)+.29*cos(pos*.8));
  ctx.clearRect(0,0,w,h);
  ctx.save();ctx.translate(dx*.72,0);ctx.scale(1,1+dy/(h-120*s));ctx.drawImage(shield,0,0);ctx.restore();
  const baseX=w*.5+dx+bx*s,baseY=h+dy+by*s;
  ctx.save();ctx.translate(baseX,baseY);
  ctx.drawImage(fascia,-fascia.width*.5,-Y*s);
  const gold=step(1760,2660,pos);
  const falloff=(1.-step(600,850,pos)+step(1750,2060,pos)*step(2480,2320,pos))*.34;
  const glint=noise(pos*.24,3.14);
  const beam=linear(-w*.52,0,w*.4,0,0,'rgba(255,184,104,'+(.05+.11*gold)+')',.33,'rgba(255,203,130,0)',1,'rgba(27,20,46,.19)');
  rect(-w,(-126)*s,2*w,290*s,beam);
  const shade=linear(0,-101*s,0,10*s,0,'rgba(14,20,37,'+(.41*gold+falloff*glint)+')',1,'rgba(30,24,38,'+(.21*gold+falloff*glint)+')');
  rect(-w,-126*s,2*w,290*s,shade);
  ctx.scale(s,s);
  needle(-1,(.82+v*.072+.68*((v*.16)%1)*motion+.035*sin(age*7.2))/8);
  needle(1,sv/160);
  ctx.shadowColor='#8fdbff68';ctx.shadowBlur=6*s;
  txt(sv,0,-65,39,'#f8fdff',500);
  ctx.shadowBlur=0;
  txt(paused?'P':cruise?'D   AUTO':'D',0,-102,11,paused?'#ffb47c':cruise?'#78f4c5':'#eff5f6',600);
  txt((total*.001).toFixed(1)+' km',0,-15,10,'#b3c6d6');
  path('M-222 -55 Q-200 -140 -131 -132 L200 -121 Q128 -91 50 -81 Q-93 -72 -222 -55',linear(-120,-135,-94,-55,0,'#b4c5df14',1,'#bdd3e001'));
  ctx.restore();
  ctx.save();ctx.translate(baseX+bx*s,baseY+(wy+by)*s);
  ctx.drawImage(wheel,-wheel.width/2,wrTop*s);
  ctx.scale(s,s);ctx.rotate(rot);
  // Direction marker in two-tone vegetable-tanned leather, inset edge seam.
  const strip=linear(-6,0,6,0,0,'#745138',.26,'#b88851',.81,'#a9733c',1,'#4d3421');
  path('M-6 -374 L6 -374 L5 -322 L-5 -322Z',strip,'#171613',1.1);
  rect(-5,-373,10,50,linear(0,-373,0,-323,0,'#fff2d594',.21,'#ffe2a12b',.67,'#18151280',1,'#080705db'));
  ctx.setLineDash([5.6,3.25]);
  circle(0,0,327.1,null,'#050607',2.2);
  circle(0,0,326.4,null,'#b18b65',1.1);ctx.setLineDash([]);
  for(let a of [-.796,.796]){
    ctx.save();ctx.rotate(a);
    path('M0 -374 Q11 -351 0 -322',null,'#050608',3.3);
    ctx.translate(1.55,0);path('M0 -373 Q11 -351 0 -323',null,'#7e827f8a',1.12);ctx.restore()
  }
  ctx.restore();
  if(!portrait){
   ctx.save();ctx.translate(w*.804+dx*.66,-6*t);
   ctx.rotate(.066*rot+.005*sin(age*1.7)+motion*(.015*sin(age*3.23)+.008*sin(age*4.85)));
   ctx.drawImage(charm,-charm.width*.5,0);ctx.restore()
  }
 }
 return {w,h,paint}
}

const $=id=>document.getElementById(id);
const icons={
 steer:'<circle cx="12" cy="12" r="9.8"/><circle cx="12" cy="12" r="2"/><path d="M3 9q9-3 18 0M3 12q8 1 7 9m11-9q-8 1-7 9"/>',
 play:'<path fill="currentColor" d="M6 3.7 20 12 6 20.3Z"/>',
 pause:'<path stroke-width="3.5" d="M8 5v14m8-14v14"/>',
 full:'<path d="M9 4H4v5m11-5h5v5m-5 11h5v-5m-16 0v5h5"/>',
 view:'<rect x="2.5" y="5" width="19" height="14" rx="3"/><path d="m16.5 12 3-3 3 3m-15 0-3 3-3-3"/><circle cx="12" cy="12" r="3"/>',
 camera:'<path d="M4 7h3l2-3h6l2 3h3c1.1 0 2 1 2 2v9a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V9a2 2 0 0 1 2-2Z"/><circle cx="12" cy="13" r="4"/>',
 sound:'<path d="M2.5 10v4m4-8v12m4-14v16m4-12v8m4-10v12m4-8v4" stroke-width="1.9"/>',
 silent:'<path d="M3 9h4l5-5v16l-5-5H3zM16 9l6 6m-6 0 6-6"/>',
 save:'<path d="M4 15v5h16v-5M12 3v12m-5-5 5 5 5-5"/>',
 close:'<path d="m6 6 12 12M6 18 18 6"/>',
 map:'<path d="m3 5 6-2 6 3 6-2v15l-6 2-6-3-6 2Zm6-2v15m6-12v15"/>',
 left:'<path d="m15 5-7 7 7 7"/>',right:'<path d="m9 5 7 7-7 7"/>',
 again:'<path d="M4 6v6h6M5 10a8 8 0 1 1 1.2 8"/>'
};
const icon=n=>'<svg aria-hidden="true" viewBox="0 0 24 24">'+icons[n]+'</svg>';
document.querySelectorAll('[data-ico]').forEach(b=>{b.insertAdjacentHTML('afterbegin',icon(b.dataset.ico));if(b.title)b.setAttribute('aria-label',b.title)});
let audible=true,paused=false,modal='',lastFrame=0,lastPaint=-1,toastTimer,fadeTimer,drag=null,carAngle=0,total=0,photos=0,freeWait=0,currentMessage=0,dirty=true,previousStage=-1;
const views=['跟车视角','驾驶座','空中跟拍','纯风景'];
const scenes=[
 [165,'河对岸，金黄的树影正在水里晃。'],[534,'过了这排藏居，路就要往山上爬了。'],[832,'林子快到头了，前面是草原。'],[1092,'留意路边，牦牛在低头吃草。'],[1580,'白帐篷后面，雪山又露出来了。'],[2120,'太阳偏西，山脊开始变暖。'],[2530,'往左看，湖面已经染上了晚霞。'],[2854,'最后一个弯，看看山尖。']
];
function toast(msg,t=2500){
 clearTimeout(toastTimer);$('toast').textContent=msg;$('toast').style.opacity=msg?1:0;
 if(msg&&t)toastTimer=setTimeout(()=>{$('toast').style.opacity=0},t)
}
function updateSound(){
 $('sound').innerHTML=icon(audible?'sound':'silent')+'<span>'+(audible?'声音开':'声音关')+'</span>';
 $('sound').setAttribute('aria-pressed',audible);$('sound').setAttribute('aria-label',audible?'关闭声音':'开启声音')
}
function toggleSound(){audible=sound.enable(!audible);updateSound()}
function updateAuto(){
 $('auto').innerHTML=icon(cruise?'steer':'play')+(cruise?'接管驾驶':'自动巡游');
 $('auto').classList.toggle('on',cruise);$('auto').setAttribute('aria-pressed',cruise);
 let txt=cruise?'正在自动巡游　·　按方向键接管　　C 换视角　　X 拍照':'↑ 加速　↓ 刹车　← → 转向　　C 换视角　　X 拍照';
 $('hint').textContent=txt;$('hint').style.opacity=1;
 clearTimeout(fadeTimer);fadeTimer=setTimeout(()=>$('hint').style.opacity=0,6500)
}
function setState(){
 document.body.className=mode+(cam===1?' cockpit':'');
 $('intro').hidden=mode!=='menu';$('playing').hidden=mode!=='play';$('ending').hidden=mode!=='end';
 $('locale').hidden=mode==='menu';$('brand').hidden=mode!=='menu';$('travelHint').hidden=mode!=='menu';$('pause').hidden=mode!=='play';
 $('pause').innerHTML=icon(paused?'play':'pause');
 dirty=true
}
function hud(){
 if(mode==='menu')return;
 if(previousStage!==stage){
  $('place').textContent=trips[stage][1];$('timePlace').textContent=trips[stage][2]+'　/　0'+(stage+1);
  if(previousStage>=0&&mode==='play')toast(trips[stage][1]+'　·　'+trips[stage][3],3850);
  previousStage=stage;
 }
 $('speed').textContent=paused?'0':Math.round(speed*3.6);
 $('bars').firstChild.style.width=sat((paused?0:speed)/29)*100+'%';
 $('mini').textContent=(cruise?'自动巡游':'手动驾驶')+'　·　'+(total/1000).toFixed(1)+' km';
 $('distance').style.width=$('pointer').style.left=pos/finish*100+'%'
}
function resetView(){viewYaw=0;viewPitch=0;freeWait=0;dirty=true}
function clearKeys(){keys.clear();document.querySelectorAll('.pressed').forEach(e=>e.classList.remove('pressed'))}
function go(isAuto,s=0){
 userMotion();
 clearKeys();resetView();closePanel();previousStage=-1;mode='play';cruise=isAuto;paused=brake=false;
 pos=s;lane=1.98;steer=0;speed=0;carAngle=0;cam=1;
 if(!s){travelTime=0;total=0;photos=0}
 currentMessage=scenes.findIndex(c=>c[0]>s);
 if(currentMessage<0)currentMessage=scenes.length;
 setState();updateAuto();render();hud();
 toast(isAuto?(matchMedia('(pointer:coarse)').matches?'已开启巡游，滑动屏幕看四周':'拖动画面看四周　·　按 C 切换视角'):'按住 ↑ 或 W 加速　·　C 切换视角',3300);
 if(matchMedia('(pointer:coarse)').matches&&!cruise)toast('按住油门出发，左右转向');
 if(audible)audible=sound.enable(true);updateSound()
}
function finishTrip(){
 mode='end';paused=false;speed=0;steer=0;brake=true;clearKeys();resetView();cam=0;
 $('last').textContent='抵达雅拉雪山观景台。'+(total>100?'这一程，开了 '+(total/1000).toFixed(2)+' 公里。':'');
 setState();toast('');render()
}
function mainMenu(){
 clearKeys();resetView();closePanel();mode='menu';cam=pos=steer=speed=0;lane=1.98;paused=false;setState();toast('');render()
}
function autopilot(){
 if(mode==='menu')return go(true);
 if(mode!=='play'||modal)return;
 if(paused)pauseGame();cruise=!cruise;updateAuto();
 clearKeys();toast(cruise?'自动巡游已开启':'已接管驾驶')
}
function pauseGame(){
 if(mode!=='play'||modal)return;
 paused=!paused;clearKeys();setState();toast(paused?'已停车　·　拖动画面看风景':'继续出发',paused?0:1600)
}
function changeCam(){
 if(mode!=='play'||modal)return;
 cam=(cam+1)%4;resetView();setState();toast(views[cam],1600)
}
async function fullscreen(){
 try{
  if(document.fullscreenElement)await document.exitFullscreen();
  else if(document.documentElement.requestFullscreen)await document.documentElement.requestFullscreen();
  else if(document.documentElement.webkitRequestFullscreen)document.documentElement.webkitRequestFullscreen();
  else toast('当前浏览器不支持全屏')
 }catch{toast('请在浏览器窗口中开启全屏')}
}
function panel(type){
 modal=type;clearKeys();$('panel').hidden=false;$('photoPanel').hidden=type!=='photoPanel';$('guide').hidden=type!=='guide';
 $('hud').inert=true;$(type).querySelector('.close').focus({preventScroll:true})
}
function closePanel(){
 modal='';$('panel').hidden=true;$('hud').inert=false;dirty=true
}
function downloadPhoto(){
 if(mode==='menu'||modal)return;
 render();
 let input=renderer.domElement,w=input.width,h=input.height;
 let out=canvas(w,h+Math.round(w*.10)),ctx=out.getContext('2d');
 ctx.drawImage(input,0,0);
 if(cam===1&&mode==='play'){cockpit();ctx.drawImage($('dash'),0,0)}
 ctx.fillStyle='#fcf8eb';ctx.fillRect(0,h,w,out.height-h);
 ctx.textBaseline='middle';ctx.fillStyle='#213c38';ctx.textAlign='left';
 ctx.font='600 '+Math.floor(w*.035)+'px "Songti SC","Noto Serif SC",serif';
 ctx.fillText('风过川西',.035*w,h+.051*w);
 ctx.font='600 '+Math.floor(w*.017)+'px "PingFang SC",sans-serif';
 ctx.fillStyle='#b74c2d';ctx.fillText(trips[stage][1]+'  /  '+(mode==='end'?'观景台':trips[stage][3]),.218*w,h+.052*w);
 ctx.textAlign='right';ctx.fillStyle='#586259';ctx.font='500 '+Math.floor(w*.013)+'px "Avenir Next",sans-serif';
 ctx.fillText('WESTERN SICHUAN     ·     '+trips[stage][2]+'     /     0'+(stage+1),.965*w,h+.052*w);
 let url=out.toDataURL('image/jpeg',.965);$('save').href=url;$('shot').src=url;
 $('save').download='风过川西-'+trips[stage][1]+'-'+String(++photos).padStart(2,'0')+'.jpg';
 $('flash').animate([{opacity:.96},{opacity:0}],{duration:410});panel('photoPanel')
}
function keyDrive(key){
 if(mode==='menu'&&key==='ArrowUp')go(false);
 if(mode!=='play'||modal)return;
 if(paused)pauseGame();
 if(cruise){cruise=false;updateAuto();toast('已接管驾驶',1300)}
 if(cam!==0||freeWait>0)freeWait=0;
 keys.add(key)
}
const aliases={KeyW:'ArrowUp',KeyS:'ArrowDown',KeyA:'ArrowLeft',KeyD:'ArrowRight'};
window.addEventListener('keydown',e=>{
 if(!window.ready||e.altKey||e.metaKey||e.ctrlKey)return;
 let key=aliases[e.code]||e.code;
 if(key==='Escape'){if(modal)closePanel();else if(mode==='play')panel('guide');return}
 if(modal)return;
 if(key.startsWith('Arrow')){e.preventDefault();if(!e.repeat)keyDrive(key);return}
 if(key==='Space'){e.preventDefault();if(!e.repeat)mode==='menu'?go(true):pauseGame();return}
 if(!e.repeat)({KeyP:autopilot,KeyC:changeCam,KeyF:fullscreen,KeyM:toggleSound,KeyX:downloadPhoto,KeyR:resetView,KeyH:()=>mode!=='menu'&&panel('guide')})[key]?.()
});
window.addEventListener('keyup',e=>keys.delete(aliases[e.code]||e.code));
window.addEventListener('blur',()=>{clearKeys();drag=null});
document.addEventListener('visibilitychange',()=>{lastFrame=0;clearKeys();if(document.hidden&&!paused&&mode==='play'&&!modal)pauseGame()});
window.addEventListener('resize',()=>dirty=true);
for(let b of document.querySelectorAll('[data-key]')){
 let key=b.dataset.key;
 b.onpointerdown=e=>{e.preventDefault();b.setPointerCapture(e.pointerId);keyDrive(key);b.classList.add('pressed')};
 b.onpointercancel=b.onlostpointercapture=b.onpointerup=()=>{keys.delete(key);b.classList.remove('pressed')};
 b.oncontextmenu=e=>e.preventDefault()
}
$('view').onpointerdown=e=>{
 if(mode==='menu'||modal)return;
 $('view').setPointerCapture(e.pointerId);drag=[e.clientX,e.clientY,viewYaw,viewPitch,e.pointerId]
};
$('view').onpointermove=e=>{
 if(!drag||e.pointerId!==drag[4])return;
 let dx=(e.clientX-drag[0])/innerWidth,dy=(e.clientY-drag[1])/innerHeight;
 viewYaw=drag[2]-dx*3.65;
 if(cam===1)viewYaw=max(-1.12,min(1.12,viewYaw));
 viewPitch=max(-.28,min(.29,drag[3]+dy*.97));dirty=true;
};
$('view').onpointerup=$('view').onpointercancel=$('view').onlostpointercapture=()=>{drag=null;freeWait=2.1};
$('view').ondblclick=resetView;
$('manual').onclick=()=>go(false);$('watch').onclick=()=>go(true);$('restart').onclick=mainMenu;
$('auto').onclick=autopilot;$('pause').onclick=pauseGame;$('sound').onclick=toggleSound;
$('photo').onclick=$('finalPic').onclick=downloadPhoto;$('angleBtn').onclick=changeCam;$('full').onclick=fullscreen;
$('locale').onclick=()=>panel('guide');$('home').onclick=mainMenu;
$('panel').onclick=e=>{if(e.target===$('panel')||e.target.closest('.close'))closePanel()};
for(let [index,[s,name,en,title]] of trips.entries()){
 let b=document.createElement('button');b.className='way';
 b.innerHTML='<small>0'+(index+1)+'</small><span>'+name+'</span><em>'+title+'</em>';
 b.onclick=()=>go(cruise,s);$('ways').appendChild(b)
}
function tick(dt){
 let left=Number(keys.has('ArrowLeft')),right=Number(keys.has('ArrowRight'));
 let wheel=right-left,throttle=keys.has('ArrowUp'),slow=keys.has('ArrowDown');
 let curv=(angle(pos+4)-angle(pos-2))/6;
 if(cruise){
   let desired=min(19.8-min(1,abs(curv)*52)*5.6,sqrt(max(1,(finish-pos)*5.2))+1);
   acc=max(-3.3,min(3.65,(desired-speed)*1.26));brake=acc< -1.2;
 }else{
   acc=throttle?5.1-.084*speed:-(.71+speed*.019);
   if(abs(lane)>3.07)acc-=3.6;
   if(slow)acc=-9.45;brake=slow
 }
 steer=mix(steer,wheel,1-exp(-dt*6.8));
 speed=min(29,max(0,speed+acc*dt));
 let dist=dt*speed;
 let drift=cruise?0:steer*min(.33,4.2/max(1,speed));
 carAngle=mix(carAngle,drift,1-exp(-dt*7.8));
 lane+=dist*sin(carAngle);
 if(cruise)lane=mix(lane,1.98,1-exp(-dt*1.6));
 else if(abs(lane)>3.15&&dist>0)lane=mix(lane,3.12*Math.sign(lane),1-exp(-dt*2.1));
 lane=max(-3.36,min(3.36,lane));total+=dist;
 pos+=dist*cos(carAngle)/width(pos);
 if(pos>=finish){pos=finish;finishTrip();return}
 if(currentMessage<scenes.length&&pos>=scenes[currentMessage][0]){
  let msg=scenes[currentMessage++][1];if(cruise&&cam!==1)toast(msg,2700)
 }
 travelTime+=dt;
 if(!drag&&speed>0){
   freeWait-=dt;
   if(freeWait<=0){
    viewYaw=Math.atan2(sin(viewYaw),cos(viewYaw))*exp(-dt*3.0);viewPitch*=exp(-dt*3.0);
   }
 }
}
function loop(t){
 requestAnimationFrame(loop);
 if(document.hidden)return;
 let clear=mode==='play'&&!modal&&!paused&&speed>1.5&&t-lastInteraction>3800;
 if(clear!==document.body.classList.contains('clearView'))document.body.classList.toggle('clearView',clear);
 let active=mode==='play'&&!paused&&!modal;
 let idle=!active&&(mode!=='menu'||modal);
 if(!dirty&&t-lastPaint<(idle?105:mode==='menu'?46:13))return;
 let dt=lastFrame?min(.095,(t-lastFrame)*.001):.016;
 lastFrame=t;lastPaint=t;
 if(!modal){age+=dt;if(active)tick(dt)}
 if(!modal||dirty){
  render(active?dt:0);if(cam===1&&mode==='play')cockpit();
  hud();dirty=false
 }
 sound.update(active?speed:0,stage,age,cam===1)
}
function start(){
 setState();updateSound();
 $('load').style.opacity=0;setTimeout(()=>$('load').hidden=true,550);
 requestAnimationFrame(loop)
}
let lastInteraction=performance.now();
function userMotion(){
 lastInteraction=performance.now();
 document.body.classList.remove('clearView')
}
window.addEventListener('pointermove',userMotion,{passive:true});
window.addEventListener('pointerdown',userMotion,{passive:true});
window.addEventListener('keydown',e=>{if(!e.repeat&&!e.code.startsWith('Arrow')&&!['KeyW','KeyA','KeyS','KeyD'].includes(e.code))userMotion()});
window.addEventListener('focusin',e=>{if(e.target.matches(':focus-visible'))userMotion()});
