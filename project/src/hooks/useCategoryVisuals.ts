import {useSyncExternalStore} from 'react';
import {subscribeCategoryVisuals,getCategoryVisualVersion} from '../lib/incidentMapVisuals';
export function useCategoryVisualVersion(){return useSyncExternalStore(subscribeCategoryVisuals,getCategoryVisualVersion,getCategoryVisualVersion);}
