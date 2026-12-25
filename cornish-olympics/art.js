// Photographs, scenery and isolated props. Decode only what the current sport needs.
const assets={
 archery:'pastry',curl:'rink',keep:'pitch',weight:'pitch',penalty:'pitch',tennis:'pitch',
 synchro:'underwater',polo:'pool',butter:'butterpool swimmer',canoe:'river teaspoon',rowing:'sea rowboat teaspoon',windsurf:'sea windsail',
 pommel:'hall',tramp:'hall',rings:'hall',boxing:'ring boxer filling',wrestle:'ring brute filling',fence:'hall fencer fork filling',
 tour:'harbour baker',bmx:'harbour trick',pursuit:'velo pursuitbike',dressage:'park prince rose',show:'park bay jumper',eventing:'park harbour prince tourist',
 bobswede:'chute bob',skeleton:'chute luge fork',pairs:'rink skaters',ski:'skijump skiier',hockey:'rink',biathlon:'alpine'
}
const images={}, pending={}
function load(name){
  if(!pending[name]){
    const img=new Image()
    images[name]=img
    pending[name]=new Promise((resolve,reject)=>{
      img.onload=resolve
      img.onerror=()=>{delete pending[name];reject(new Error('Missing artwork '+name))}
      img.src='media/'+name+'.webp'
    })
  }
  return pending[name]
}
function object(c,img,x,y,size,angle){
  const h=size*img.naturalHeight/img.naturalWidth
  c.save();c.translate(x,y);c.rotate(angle);c.drawImage(img,-size/2,-h/2,size,h);c.restore()
}
export const art={
  images,
  ready(id){
    const names=[...new Set(['pastry','bird',...(assets[id]||'sea').split(' ')])]
    // Release the previous venue's decoded art when moving on to a new one.
    for(const key of Object.keys(images))if(!names.includes(key)){
      delete images[key];delete pending[key]
    }
    return Promise.all(names.map(load))
  },
  bg(c,w,h,k){
    const src=images[k],ratio=src.naturalWidth/src.naturalHeight
    const horizon={sea:.386,rink:.445,pitch:.482,river:.46,pool:.44,butterpool:.44,underwater:.5,park:.56,harbour:.69,velo:.52,hall:.664,ring:.74,alpine:.46,chute:.48,skijump:.604}[k]||.43
    const line={sea:.32,rink:.36,pitch:.36,river:.32,pool:.32,butterpool:.32,underwater:.5,park:.57,harbour:.68,velo:.48,hall:.68,ring:.73,alpine:.32,chute:.32,skijump:.36}[k]||.38
    const H=Math.max(h*(1-line)/(1-horizon),h*line/horizon,w/ratio),W=H*ratio
    c.drawImage(src,(w-W)*(k==='sea'?.65:.5),h*line-horizon*H,W,H+1)
  },
  cut(c,name,x,y,w,angle=0){object(c,images[name],x,y,w,angle)},
  height(name,w){const im=images[name];return w*im.naturalHeight/im.naturalWidth},
  pasty(c,x,y,w,angle=0){object(c,images.pastry,x,y,w,angle)},
  gull(c,x,y,w,angle=0,flap=0){object(c,images.bird,x,y-.017*w*flap,w,angle+.048*flap)},
  shadow(c,x,y,rx,ry,a=.25){
    c.save();c.translate(x,y);c.scale(Math.max(.05,rx),Math.max(.05,ry))
    const g=c.createRadialGradient(0,0,0,0,0,1)
    g.addColorStop(0,'rgba(0,9,18,'+Math.min(.95,a*1.6)+')');g.addColorStop(.52,'rgba(0,7,21,'+a+')');g.addColorStop(1,'rgba(3,12,21,0)')
    c.fillStyle=g;c.fillRect(-1,-1,2,2);c.restore()
  }
}
