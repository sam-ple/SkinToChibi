// Inclusive bounds of all nonzero-alpha pixels in a composed RGBA image.
// Never discard faint shadows or antialiased edges. A blank image has no bounds.
export function alphaBounds(rgba,width,height){
  let left=width,top=height,right=-1,bottom=-1;
  for(let y=0;y<height;y++)for(let x=0;x<width;x++){
    if(rgba[(y*width+x)*4+3]===0)continue;
    if(x<left)left=x;if(x>right)right=x;
    if(y<top)top=y;if(y>bottom)bottom=y;
  }
  return right<0?null:{x:left,y:top,width:right-left+1,height:bottom-top+1};
}
export function trimTransparentCanvas(source,createCanvas=()=>document.createElement('canvas')){
  const {width,height}=source;
  const ctx=source.getContext('2d');
  const bounds=alphaBounds(ctx.getImageData(0,0,width,height).data,width,height);
  if(!bounds||(bounds.width===width&&bounds.height===height))return source;
  const out=createCanvas();out.width=bounds.width;out.height=bounds.height;
  const dst=out.getContext('2d');
  dst.drawImage(source,bounds.x,bounds.y,bounds.width,bounds.height,0,0,bounds.width,bounds.height);
  return out;
}
