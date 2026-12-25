// An egg-washed pasty, built around a D-shaped seam. Coordinates are metres.
const {PI,sin,cos,abs,pow,sqrt,min,max}=Math
const tau=2*PI
function bake(T,level,boots) {
  let p=[],rgb=[],tris=[],seed=1788
  const rand=()=> (seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296
  const colour=new T.Color()
  function v(x,y,z,c,gain=1) {
    p.push(x,y,z)
    colour.setHex(c)
    rgb.push(colour.r*gain,colour.g*gain,colour.b*gain)
  }
  function sheet(cols,rows,fn,reverse=false){
    const n=p.length/3,step=cols+1
    for(let j=0;j<=rows;j++)for(let i=0;i<=cols;i++){
      fn(i/cols,j/rows,i,j)
      if(!i||!j)continue
      let a=n+j*step+i,b=a-1,c=b-step,d=a-step
      if(reverse)tris.push(c,a,d,c,b,a)
      else tris.push(c,d,a,c,a,b)
    }
  }
  // The swollen pastry tapers away at the two pointed ends of the fold.
  const height=x=>.454*pow(max(0,1-4*x*x),.46)
  const floor=x=>.013+.048*pow(2*x,4)
  const surface=(x,w)=>.16*pow(max(.00001,1-4*x*x),.64)*pow(max(0,sin(PI*pow(w,.78))),.57)
  const detail=level===2,small=level===0
  for(const side of [1,-1]){
    sheet([9,23,52][level],[4,8,18][level],(u,t)=>{
      let x=.5*sin((u-.5)*PI),w=.5-.5*cos(t*PI)
      const y=floor(x)+height(x)*w
      const swell=1+.035*sin(x*49+w*7)*sin(x*16-w*13)+.013*cos(73*x-w*23)
      const z=side*surface(x,w)*swell
      const toast=.56*sin(x*15+w*6)+.22*cos(x*50-w*18)+rand()-.35+.18*sin(x*40+w*9)
      const c=w<.045?0x91421a:w>.9?0x974015:toast>1?0xb64c0d:toast>.66?0xe16a12:toast>.3?0xf69220:toast>-.21?0xffb443:0xffcd71
      v(x,y,z,c,.84+.22*rand())
    },side<0)
  }
  // Hand-crimped edge. Oblique folds catch the key light at different angles.
  const folds=17
  sheet([folds*2,folds*4,folds*8][level],[4,7,12][level],(u,vv)=>{
    const a=PI*u,x=-.5*cos(a),y=height(x)+floor(x)-.006
    const wave=u*folds*tau+2.55*sin(vv*tau)+.32*sin(a*7)
    const pinch=.5+.5*cos(wave)
    const thick=(.55+.45*pow(max(0,sin(a)),.3))*(.041+.026*pinch+.006*pow(pinch,4))
    const outward=cos(tau*vv)*thick
    v(x-cos(a)*outward,y+sin(a)*outward,1.22*sin(tau*vv)*thick,pinch<.22?0xb45316:pinch>.76?0xffce67:0xf49a28,.84+rand()*.23)
  },true)
  if(small){
    for(const side of [1,-1])for(let i=-1;i<=1;i++){
      sheet(2,2,(q,t,col)=>{
        const x=i*.145+(t-.5)*.071+.023*(2*q-1)*sin(t*PI),w=.32+.32*t
        v(x,floor(x)+w*height(x),side*(surface(x,w)+.025),col===1?0x441709:0xba570e)
      },side<0)
    }
  }else{
    // Slashes on both faces follow the convex surface, with a double lip and toasted interior.
    for(const side of [1,-1])for(let i=-1;i<=1;i++){
      sheet(6,detail?9:4,(q,t,col)=>{
        const span=.024*sqrt(max(0,1-(2*t-1)**2))
        const x=i*.145+(t-.5)*.071+span*(2*q-1),w=.32+.32*t
        const lip=[.006,.017,.013,.011,.013,.017,.006][col]
        v(x,floor(x)+w*height(x),side*(surface(x,w)+lip),
          [0xe68c29,0xffdd80,0x8a2b0b,0x421706,0x7b2f0c,0xffe590,0xd27524][col])
      },side<0)
    }
  }
  const edge=p.length/3
  if(boots){
    // Short, stripy socks and racing shoes. The hurdles have already entered themselves.
    const egg=(x,y,z,rx,ry,rz,c)=>{
      sheet(small?5:9,small?3:6,(u,w)=>{
        let a=(w-.5)*PI,b=tau*u
        v(x+rx*cos(a)*cos(b),y+ry*sin(a),z+rz*cos(a)*sin(b),c)
      },true)
    }
    for(const s of [1,-1]){
      const x=s*.233
      sheet(7,6,(t,h,j,k)=>{
        v(x+.051*cos(t*tau),-.225+h*.25,.053*sin(t*tau),k===3||k===5?0x1b2431:0xfaf5e8)
      },true)
      egg(x,-.213,.025,.101,.026,.156,0x151928)
      egg(x,-.19,.016,.093,.058,.149,0xf9f9ec)
      egg(x,-.173,.013,.092,.059,.146,0xf63720)
      if(!small)for(let l=0;l<3;l++)egg(x,-.12-l*.01,.065+l*.023,.05,.006,.01,0xffffff)
    }
  }
  const geom=new T.BufferGeometry()
  geom.setAttribute('position',new T.Float32BufferAttribute(p,3))
  geom.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
  // Project the egg wash onto the two curved faces, keeping the crimp and shoes modelled.
  const uv=[]
  for(let i=0;i<p.length;i+=3)uv.push(i/3<edge?.5+p[i]*.92:.005,i/3<edge?.04+p[i+1]*1.74:.005)
  geom.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  geom.setIndex(tris)
  geom.computeVertexNormals()
  geom.computeBoundingSphere()
  return geom
}
export function makeBakery(T,renderer){
  const geometries=new Map(),batch=[],m=new T.MeshStandardMaterial({roughness:.49,metalness:.015,vertexColors:true})
  if(renderer.crust && !renderer.software){
    m.map=new T.Texture(renderer.crust)
    m.map.colorSpace=T.SRGBColorSpace;m.map.needsUpdate=true
    m.map.anisotropy=4
    m.onBeforeCompile=shader=>{
      shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>','').replace('#include <color_fragment>',`
        #include <color_fragment>
        vec4 glaze = texture2D(map,vMapUv);
        float weight = smoothstep(.015,.055,vMapUv.y)*glaze.a;
        diffuseColor.rgb=mix(diffuseColor.rgb,glaze.rgb,weight*.75);
      `)
    }
    m.roughness=.39
  }
  m.addEventListener('dispose',()=>{
    for(const g of geometries.values())g.dispose()
    geometries.clear()
  })
  function dough(level,boots){
    const key=level+(boots?3:0)
    if(!geometries.has(key))geometries.set(key,bake(T,level,boots))
    return geometries.get(key)
  }
  function pastry(parent,scale=1,boots=false,detail=1){
    const n=new T.Mesh(dough(detail,boots),m)
    n.castShadow=true;n.receiveShadow=true;n.scale.setScalar(scale)
    n.userData.baked=true
    parent.add(n)
    if(boots)batch.push(n)
    return n
  }
  // An entire tray is made of a single shared geometry at each level of detail.
  function update(camera){
    for(const bun of batch){
      const d=bun.parent.position.distanceToSquared(camera.position)
      const level=d<(renderer.software?9:19)?2:d<(renderer.software?102:380)?1:0
      // Very distant competitors disappear into the grandstand panorama.
      bun.visible=!renderer.software||d<1160
      if(!bun.visible)continue
      bun.geometry=dough(level,true)
      bun.castShadow=renderer.software||d<350
    }
  }
  return {pastry,update}
}

// Swirls of fat and reflected light in the gravy. The two renderers sample
// the same tightly packed RGBA pixels, in metre space, across the moat.
export function gravyPool(){
  const rgba = new Uint32Array(256*256)
  for(let j=0;j<256;j++)for(let i=0;i<256;i++){
    const x=i/256,z=j/256,s=.72*sin(z*11+sin(x*12-z*16))+.5*cos(x*6+sin(z*16))
    const ripple=sin(x*39+3*s+1.1*cos(z*17))*.4+.35*cos(z*31+s+sin(x*49+z*33))+.22*cos(x*67+z*82+s)
    const gloss=pow(max(0,ripple+.15),8)*112
    const intensity=.89+.11*s+.23*ripple
    const r=min(255,134*intensity+gloss*1.36)|0,g=min(255,57*intensity+gloss*1.29)|0,b=min(255,20*intensity+gloss*1.14)|0
    rgba[256*j+i]=0xff000000|r|g<<8|b<<16
  }
  return rgba
}
