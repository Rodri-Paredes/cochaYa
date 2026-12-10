import {useEffect} from 'react';
import {configureCategoryVisuals, getCategoryVisualVersion} from '../../lib/incidentMapVisuals';
export default function CategoryVisualCatalog() {
  useEffect(()=>{
    const controller=new AbortController(), version=getCategoryVisualVersion();
    fetch(`${import.meta.env.VITE_API_URL||'/api'}/catalogs/visuals`,{signal:controller.signal}).then(response=>{if(!response.ok)throw Error('Catálogo no disponible');return response.json();}).then(rows=>{if(!controller.signal.aborted&&getCategoryVisualVersion()===version)configureCategoryVisuals(rows);}).catch(()=>{/* Existing identities remain available offline. */});
    return()=>controller.abort();
  },[]);
  return null;
}
