import {useEffect} from 'react';
import {useMap} from 'react-leaflet';
export type DensityPoint={latitude:number;longitude:number;count:number};
export default function DensityLayer({points}:{points:DensityPoint[]}){
 const map=useMap();
 useEffect(()=>{
  const canvas=document.createElement('canvas');canvas.style.cssText='position:absolute;inset:0;pointer-events:none;z-index:450';canvas.setAttribute('aria-hidden','true');map.getContainer().appendChild(canvas);
  const draw=()=>{const size=map.getSize();canvas.width=size.x;canvas.height=size.y;const ctx=canvas.getContext('2d');if(!ctx)return;const max=Math.max(1,...points.map(p=>p.count));
   for(const p of points){const xy=map.latLngToContainerPoint([p.latitude,p.longitude]),r=35+30*p.count/max;const gradient=ctx.createRadialGradient(xy.x,xy.y,0,xy.x,xy.y,r);gradient.addColorStop(0,`rgba(220,38,38,${0.25+0.55*p.count/max})`);gradient.addColorStop(0.45,'rgba(245,158,11,0.3)');gradient.addColorStop(1,'rgba(245,158,11,0)');ctx.fillStyle=gradient;ctx.fillRect(xy.x-r,xy.y-r,2*r,2*r);}
  };draw();map.on('move zoom resize',draw);return()=>{map.off('move zoom resize',draw);canvas.remove();};
 },[map,points]);return null;
}
