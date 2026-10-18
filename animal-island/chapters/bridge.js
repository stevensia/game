import {levels as old} from '../levels.js';
import {trace} from '../engine.js';
export const legacyMap=[2,6,9,10,11];
export const bridge=legacyMap.map((i,k)=>({...old[i],id:`bridge-${k+1}`,type:'bridge',legacy:i,instruction:old[i].clue}));
export const accepts=(l,v)=>trace(l,v).ok;
