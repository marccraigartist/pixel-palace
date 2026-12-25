// Perspective software renderer for WebGL-disabled browsers. Uses the same
// animated skin, cameras, metres, projection matrices and competition clocks.
export function softwareRenderer(T,canvas,photo){
  const ctx=canvas.getContext('2d',{alpha:false,willReadFrequently:true})
  const {min,max,round,floor,abs,sqrt}=Math
  let W=1,H=1,scale=1,pixels,zbuf,shadow,F,view,mat,kind,line,iso,cam,im
  const grain=new Int16Array(256*256)
  for(let i=0;i<grain.length;i++)grain[i]=round((Math.random()+Math.random()-1)*26)
  const projection=new T.Matrix4(),zone=new T.Frustum(),scratch=new T.Sphere(),scratchV=new T.Vector3()
  const arr=new Float32Array(16000*9)
  const r={software:true,shadowMap:{enabled:false},renderLists:{dispose(){}},setPixelRatio(p){scale=p},setSize(w,h){
    const k=min(scale,Math.sqrt(1250000/(w*h)))
    W=canvas.width=round(w*k);H=canvas.height=round(h*k);zbuf=new Float32Array(W*H);shadow=new Uint8Array(W*H)
  },render(scene,camera){
    if(scene.userData.paint){scene.userData.paint(ctx,W,H);return}
    cam=camera;scene.updateMatrixWorld();camera.updateMatrixWorld()
    F=H*.5*camera.projectionMatrix.elements[5];view=camera.matrixWorldInverse.elements
    projection.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse)
    zone.setFromProjectionMatrix(projection)
    kind=scene.userData.kind;line=kind==='sprint'?100:kind==='hurdles'?110:kind==='jump'?36:30
    iso=line<100
    if(scene.userData.backplate){
      scene.userData.backplate(ctx,W,H)
      im=ctx.getImageData(0,0,W,H);pixels=new Uint32Array(im.data.buffer)
    }else ground(scene.userData.gravy)
    const objects=[],part=[]
    scene.traverseVisible(o=>{
      if(o.isPoints){if(!o.material.isShaderMaterial)part.push(o);return}
      if(!o.isMesh||o.material.isShaderMaterial||o.material.map||o.material.isMeshBasicMaterial)return
      if(!o.isSkinnedMesh&&!o.castShadow)return
      if(o.isSkinnedMesh){
        scratch.center.setFromMatrixPosition(o.matrixWorld);scratch.center.y+=.85;scratch.radius=1.39
        if(!zone.intersectsSphere(scratch)||scratch.center.distanceTo(camera.position)>27)return
      }else if(!zone.intersectsObject(o))return
      objects.push(o)
    })
    zbuf.fill(0);shadow.fill(0)
    for(const o of objects)mesh(o)
    if(!scene.userData.backplate)for(let i=0;i<pixels.length;i++)if(shadow[i]&&!zbuf[i]){
      let p=pixels[i]
      pixels[i]=0xff000000|((p&255)*.55|0)|(((p>>8&255)*.56|0)<<8)|(((p>>16&255)*.68|0)<<16)
    }
    ctx.putImageData(im,0,0)
    for(const o of part){
      const xyz=o.geometry.attributes.position
      ctx.fillStyle='#ffe7b8'
      for(let i=0;i<xyz.count;i++){
        scratchV.fromBufferAttribute(xyz,i);if(scratchV.y<=0)continue
        scratchV.project(camera);const s=H*.004*(1+i%3/3)
        ctx.fillRect((scratchV.x+1)*W/2,(1-scratchV.y)*H/2,s,s)
      }
    }
  }}
  const palette=[0x334bbb,0x374ec3,0x377944,0x448349,0x559cce,0xeeeff6,0x2b2525,0x8acedc,0x73522b,0x5e4125,0x194aff,0x173571,0x2559a0]
  function ground(gravy){
    let c=cam.matrixWorld.elements
    const cx=c[12],cy=c[13],cz=c[14],horizon=H*.5-F*c[9]/c[5]
    const far=iso?36:32,bottom=round(horizon+F*cy/far),height=round(max(H*.64,F*.59)),width=round(height*2.842)
    let top=bottom-height*.928
    const sky=ctx.createLinearGradient(0,0,0,H)
    sky.addColorStop(0,'#347dca');sky.addColorStop(1,'#e4edf7')
    ctx.fillStyle=sky;ctx.fillRect(0,0,W,H)
    if(photo.naturalWidth){
      if(!r.softPhoto){
        const plate=document.createElement('canvas');plate.width=photo.naturalWidth;plate.height=photo.naturalHeight
        const g=plate.getContext('2d');g.filter='blur(1.8px) saturate(88%)';g.drawImage(photo,0,0)
        g.fillStyle='rgba(19,33,51,0.18)';g.fillRect(0,0,plate.width,plate.height);r.softPhoto=plate
      }
      const shift=round((-cx*F/64+Math.atan2(c[8],c[10])*F*.79-width*.2)%(width*2))
      for(let x=shift-2*width,i=0;x<W;x+=width,i++){ctx.save();ctx.translate(x+(i%2?width:0),round(top));ctx.scale(i%2?-1:1,1);ctx.drawImage(r.softPhoto,0,0,width,height);ctx.restore()}
    }
    im=ctx.getImageData(0,0,W,H);pixels=new Uint32Array(im.data.buffer)
    for(let j=max(0,bottom);j<H;j++){
      const v=(H*.5-j)/F,dist=cy/(c[9]-v*c[5]),step=dist/F
      if(dist<=0)continue
      let dx=c[0]*step,dz=c[2]*step,x=cx+(v*c[4]-c[8])*dist-W*.5*dx,z=cz+(v*c[6]-c[10])*dist-W*.5*dz
      for(let i=0,p=j*W;i<W;i++,x+=dx,z+=dz,p++){
        let col=((x*.164|0)&1)+2
        if(!iso){
          let offset=z+4.27
          if(offset>=-.035&&offset<=9.795){
            let idx=floor(offset/1.22),t=offset-idx*1.22
            col=idx&1
            if(t<.024||t>1.196||abs(x)<.037||abs(x-line)<.04)col=5
            else if(t<.22&&abs((x+5)%10)<.08)col=7
          }
        }else if(line===36){
          if(x>36.08&&x<38&&abs(z)<1.48){
            pixels[p]=gravy[((x-36.08)*256/1.92|0)+256*((1.48-z)*256/2.96|0)]
            continue
          }else if(abs(z)<.87&&x<38){
            col=abs(abs(z)-.61)<.026||x>35.8&&x<36?5:x>36&&x<36.11?6:0
          }else if(x>=38&&x<=48&&abs(z)<1.57)col=abs(z)>1.49||x<38.09||x>47.9?5:4
          if(z< -1.59&&z> -1.83&&x>38&&x<48)col=(x*10%1<.2)?5:8
        }else{
          if(abs(z)<2.23&&x<30)col=abs(abs(z)-2)<.03||x>29.88?5:1
          if(x>30){
            if(abs(abs(z)-(x-22)*.258)<.052)col=5
            if(x>=69&&abs(z)<(x-22)*.258&&((x+z*z/(2*x))%10)<.12)col=5
          }
        }
        const n=grain[(((x*143)&255)<<8)|((z*131)&255)]*(col===4?1.23:col===5?.25:col>1?1:.65)|0
        pixels[p]=0xff000000|(palette[col]+n*65793)
      }
    }
    ctx.putImageData(im,0,0)
    // Advertising boards on the far edge of the straight and painted numbers.
    const proj=(x,y,z)=>{scratchV.set(x,y,z).project(cam);return [(scratchV.x+1)*W*.5,(1-scratchV.y)*H*.5,scratchV.z]}
    const boardZ=iso?line===30?-20:-9:-7
    if(cy<8)for(let i=-9;i<=30;i++){
      const x=8*i,p=proj(x,0,boardZ),q=proj(x+7.985,0,boardZ),s=proj(x,.81,boardZ),t=proj(x+7.985,.81,boardZ)
      if(p[2]>1||q[2]>1||q[0]<0||p[0]>W)continue
      ctx.beginPath();ctx.moveTo(p[0],p[1]);ctx.lineTo(q[0],q[1]);ctx.lineTo(t[0],t[1]);ctx.lineTo(s[0],s[1]);ctx.closePath();ctx.fillStyle=i%3?'#0a0f1a':'#ffc348';ctx.fill()
      const k=proj(x+4,.38,boardZ)
      if(k[2]>1||k[0]<-W*.15||k[0]>W*1.15||q[0]-p[0]>W*1.3)continue
      ctx.save();ctx.clip();ctx.translate(k[0],k[1]);ctx.rotate(Math.atan2(q[1]-p[1],q[0]-p[0]))
      ctx.font='italic 900 '+max(9,round((p[1]+q[1]-s[1]-t[1])*.34))+'px Barlow'
      const width=q[0]-p[0],h=(p[1]+q[1]-s[1]-t[1])*.5
      ctx.fillStyle=i%3?'white':'#0d1521';ctx.textBaseline='middle';ctx.textAlign='center'
      ctx.fillText(i%3?'KERNOW    PASTY CLUB':'MIND THE CRIMP',i%3?width*.07:0,0,width*(i%3?.74:.9))
      if(i%3&&width>100){
        const x=-width*.396
        ctx.fillStyle='#020305';ctx.fillRect(x-width*.06,-h*.35,width*.12,h*.7)
        ctx.fillStyle='white';ctx.fillRect(x-width*.06,-h*.065,width*.12,h*.13)
        ctx.fillRect(x-width*.006,-h*.35,width*.012,h*.7)
      }
      ctx.restore()
    }
    if(!iso)for(const x of [-1.65,line+1])for(let i=0;i<8;i++){
      let z=(i-3)*1.22,p=proj(x,0,z),a=proj(x,0,z+.9),b=proj(x-.93,0,z)
      if(p[2]>1||p[0]<-H*.25||p[0]>W+H*.25)continue
      ctx.save();ctx.transform((a[0]-p[0])/92,(a[1]-p[1])/92,(b[0]-p[0])/92,(b[1]-p[1])/92,p[0],p[1]);ctx.fillStyle='#fff9f2';ctx.textAlign='center';ctx.textBaseline='middle';ctx.font='bold 122px Arial';ctx.fillText(i+1,0,0);ctx.restore()
    }
    if(line===30||line===36){
      for(let x=line===30?70:38;x<=(line===30?130:47);x+=line===30?10:1){
        let p=proj(x,0,line===30?-4.9:-1.68),q=proj(x,.3,line===30?-4.9:-1.68)
        if(p[2]>1||p[0]<0||p[0]>W)continue
        const l=abs(q[1]-p[1])
        ctx.fillStyle='#12316b';ctx.fillRect(p[0]-l*.78,p[1]-l,l*1.56,l)
        ctx.fillStyle='white';ctx.font='700 '+max(10,round(l*.87))+'px Barlow';ctx.textBaseline='middle';ctx.textAlign='center';ctx.fillText(x-line,p[0],p[1]-l*.48)
      }
    }
    im=ctx.getImageData(0,0,W,H);pixels=new Uint32Array(im.data.buffer)
  }
  // Two-weight skinning with a projected silhouette shadow and per-vertex lighting.
  function mesh(o){
    const g=o.geometry,skin=o.isSkinnedMesh,attrs=g.attributes
    let xyz=attrs.position.array,norm=attrs.normal.array,cols=attrs.color?.array,base=o.material.color,w=o.matrixWorld.elements,ind=g.index?.array
    if(skin){o.skeleton.update();w=o.skeleton.boneMatrices}
    let bone=attrs.skinIndex?.array,weight=attrs.skinWeight?.array
    const count=attrs.position.count, pastry=!!o.userData.baked||!!o.userData.bubble
    for(let i=0,j=0,l=0;i<count;i++,j+=3,l+=9){
      const x=xyz[j],y=xyz[j+1],z=xyz[j+2],nx=norm[j],ny=norm[j+1],nz=norm[j+2]
      let X=0,Y=0,Z=0,a=0,b=0,d=0
      for(let it=0;it<(skin&&weight[i*4+1]>0?2:1);it++){
        let off=skin?bone[i*4+it]*16:0,f=skin?weight[i*4+it]:1
        X+=(w[off]*x+w[off+4]*y+w[off+8]*z+w[off+12])*f
        Y+=(w[off+1]*x+w[off+5]*y+w[off+9]*z+w[off+13])*f
        Z+=(w[off+2]*x+w[off+6]*y+w[off+10]*z+w[off+14])*f
        a+=(w[off]*nx+w[off+4]*ny+w[off+8]*nz)*f
        b+=(w[off+1]*nx+w[off+5]*ny+w[off+9]*nz)*f
        d+=(w[off+2]*nx+w[off+6]*ny+w[off+10]*nz)*f
      }
      let inv=-1/(view[2]*X+view[6]*Y+view[10]*Z+view[14])
      arr[l]=W*.5+(view[0]*X+view[4]*Y+view[8]*Z+view[12])*inv*F
      arr[l+1]=H*.5-(view[1]*X+view[5]*Y+view[9]*Z+view[13])*inv*F
      arr[l+2]=inv
      if(pastry){let k=1/sqrt(.00001+a*a+b*b+d*d);a*=k;b*=k;d*=k}
      let key=max(-.7*a+.65*b-.31*d,0),fill=max(.66*a+.25*b+.7*d,0)
      const light=pastry?.68+.11*b+key*.74+fill*.41:.30+.13*b+key*1.55+fill*.61,gloss=max(0,-.6*a+.64*b+.47*d)**12*76+max(0,.50*a+.77*b+.38*d)**18*29
      arr[l+3]=min(255,256*sqrt((cols?cols[j]:base.r)*light)+gloss+key*12)
      arr[l+4]=min(255,250*sqrt((cols?cols[j+1]:base.g)*light)+gloss*.91+key*7)
      arr[l+5]=min(255,249*sqrt((cols?cols[j+2]:base.b)*(light-.19*key))+gloss*.78+6)
      X+=Y*1.14;Z+=Y*.66
      inv=-1/(view[2]*X+view[10]*Z+view[14])
      arr[l+6]=W*.5+(view[0]*X+view[8]*Z+view[12])*inv*F
      arr[l+7]=H*.5-(view[1]*X+view[9]*Z+view[13])*inv*F
      arr[l+8]=inv
    }
    bakedSurface=!!o.userData.baked&&!!cols
    const len=ind?ind.length:count
    for(let j=0;j<len;j+=3){
      let a=(ind?ind[j]:j)*9,b=(ind?ind[j+1]:j+1)*9,c=(ind?ind[j+2]:j+2)*9
      tri(a,b,c,false);tri(a+6,b+6,c+6,true)
    }
  }
  let bakedSurface=false
  function tri(a,b,c,flat){
    let v=arr
    const aZ=v[a+2],bZ=v[b+2],cZ=v[c+2]
    if(aZ<=0||bZ<=0||cZ<=0||aZ>5||bZ>5||cZ>5)return
    let x=v[a],y=v[a+1],bx=v[b],by=v[b+1],cx=v[c],cy=v[c+1]
    let area=(bx-x)*(cy-y)-(by-y)*(cx-x)
    if(area>=-.012)return
    const x0=max(0,Math.ceil(min(x,bx,cx))),x1=min(W-1,floor(max(x,bx,cx))),y0=max(0,Math.ceil(min(y,by,cy))),y1=min(H-1,floor(max(y,by,cy)))
    if(x0>x1||y0>y1)return
    let du=(cy-y)/area,dv=(y-by)/area,u=(x0-x)*du-(y0-y)*(cx-x)/area,vv=(x0-x)*dv+(y0-y)*(bx-x)/area
    for(let j=y0;j<=y1;j++,u-=(cx-x)/area,vv+=(bx-x)/area){
      let p=j*W+x0,U=u,V=vv
      for(let i=x0;i<=x1;i++,p++,U+=du,V+=dv){
        if(U<-.00005||V<-.00005||U+V>1.00005)continue
        if(flat){shadow[p]=1;continue}
        const A=1-U-V,z=A*aZ+U*bZ+V*cZ
        if(z<=zbuf[p])continue
        zbuf[p]=z
        const k=bakedSurface?.92+grain[((j&255)<<8)|(i&255)]*.008:1
        pixels[p]=0xff000000|(min(255,k*(A*v[a+3]+U*v[b+3]+V*v[c+3]))|0)|(min(255,k*(A*v[a+4]+U*v[b+4]+V*v[c+4]))<<8)|(min(255,k*(A*v[a+5]+U*v[b+5]+V*v[c+5]))<<16)
      }
    }
  }
  return r
}
