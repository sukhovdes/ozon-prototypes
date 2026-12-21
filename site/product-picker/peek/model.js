const clamp=value=>Math.max(0,Math.min(2,Number.isFinite(value)?value:1));
export function labelStrengths(row,col){
 row=clamp(row);col=clamp(col);
 return {top:Math.max(0,1-row),bottom:Math.max(0,row-1),left:Math.max(0,1-col),right:Math.max(0,col-1)};
}

export const GRID_START=3,GRID_STEP=86;
export const SNAP_RADIUS=22,RELEASE_RADIUS=32;
export function pointPosition(row,col){return {x:GRID_START+col*GRID_STEP,y:GRID_START+row*GRID_STEP};}
export function magneticPosition(x,y,latched=null){
 x=Math.max(GRID_START,Math.min(GRID_START+2*GRID_STEP,x));
 y=Math.max(GRID_START,Math.min(GRID_START+2*GRID_STEP,y));
 if(latched){
  const point=pointPosition(latched.row,latched.col);
  if(Math.hypot(x-point.x,y-point.y)<=RELEASE_RADIUS)return {...point,...latched,snapped:true};
 }
 const row=Math.round((y-GRID_START)/GRID_STEP),col=Math.round((x-GRID_START)/GRID_STEP);
 const point=pointPosition(row,col);
 const snapped=Math.hypot(x-point.x,y-point.y)<=SNAP_RADIUS;
 return {x:snapped?point.x:x,y:snapped?point.y:y,row,col,snapped};
}
