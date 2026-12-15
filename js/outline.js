// SkinToChibi: screen-space silhouette and visible body-part contours.
// Distances are in output pixels. A two-pass chamfer transform approximates
// Euclidean distance (horizontal/vertical = 1; diagonal = sqrt(2)).
export const OUTLINE_LIMITS=Object.freeze({outer:30,inner:10});

function distances(seeds, w, h) {
  const d = new Float32Array(w*h);
  for (let i=0;i<d.length;i++) d[i]=seeds[i]?0:1e6;
  const q=Math.SQRT2;
  for(let y=0;y<h;y++) for(let x=0;x<w;x++) {
    const i=y*w+x; let a=d[i]; if(a===0)continue;
    if(x) a=Math.min(a,d[i-1]+1);
    if(y){a=Math.min(a,d[i-w]+1);if(x)a=Math.min(a,d[i-w-1]+q);if(x+1<w)a=Math.min(a,d[i-w+1]+q);}
    d[i]=a;
  }
  for(let y=h-1;y>=0;y--) for(let x=w-1;x>=0;x--) {
    const i=y*w+x; let a=d[i]; if(a===0)continue;
    if(x+1<w)a=Math.min(a,d[i+1]+1);
    if(y+1<h){a=Math.min(a,d[i+w]+1);if(x)a=Math.min(a,d[i+w-1]+q);if(x+1<w)a=Math.min(a,d[i+w+1]+q);}
    d[i]=a;
  }
  return d;
}
const unit=v=>Math.max(0,Math.min(1,v));
const rgb=hex=>[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16));

// The ID mask comes from a depth-tested, non-MSAA WebGL pass, bottom-up.
// All geometry belonging to the same anatomical part shares its ID, including overlays.
export function decodePartIds(raw,w,h){
  const ids=new Uint8Array(w*h);
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
    const i=((h-1-y)*w+x)*4;
    ids[y*w+x]=raw[i+3]?Math.round(raw[i]/32):0;
  }
  return ids;
}
export function applyOutlines(data,w,h,ids,options){
  const outer=options.outerWidth*w/512,inner=options.innerWidth*w/512;
  const n=w*h;
  if(inner>0&&ids){
    const seeds=new Uint8Array(n);let any=false;
    // Only adjacent visible, distinct parts. No texture edges or hidden geometry.
    for(let y=0;y<h;y++)for(let x=0;x<w;x++){
      const i=y*w+x,a=ids[i]; if(!a)continue;
      if(x+1<w&&ids[i+1]&&a!==ids[i+1]){seeds[i]=seeds[i+1]=1;any=true;}
      if(y+1<h&&ids[i+w]&&a!==ids[i+w]){seeds[i]=seeds[i+w]=1;any=true;}
    }
    if(any){
      const d=distances(seeds,w,h), c=rgb(options.innerColor);
      for(let i=0;i<n;i++){
        if(!ids[i]||!data[i*4+3])continue;
        const a=unit(inner/2-d[i]);if(!a)continue;
        for(let k=0;k<3;k++)data[i*4+k]=data[i*4+k]*(1-a)+c[k]*a;
      }
    }
  }
  if(outer>0){
    const seeds=new Uint8Array(n);let any=false;
    for(let i=0;i<n;i++)if(data[i*4+3]>=128){seeds[i]=1;any=true;}
    if(!any)return;
    const d=distances(seeds,w,h),c=rgb(options.outerColor);
    for(let i=0;i<n;i++){
      const j=i*4,a=data[j+3]/255;if(a===1)continue;
      // Composite the silhouette behind the original antialiased character.
      const b=unit(outer+1-d[i])*(1-a),total=a+b;
      if(!b)continue;
      for(let k=0;k<3;k++)data[j+k]=(data[j+k]*a+c[k]*b)/total;
      data[j+3]=total*255;
    }
  }
}
