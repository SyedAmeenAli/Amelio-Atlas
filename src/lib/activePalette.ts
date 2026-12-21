// The "active palette" is chosen in the Colour lab and offered to the other tools. It is a convenience copy:
// each tool copies the colours it needs into its own project when you press Apply, so later changes to the active palette never silently alter saved work.
import {useEffect,useState} from 'react';
import {mix} from './palette';
export type Active={name:string;light:string[];dark:string[]};
export type ThemePal={name:string;bg:string;sf:string;ink:string;mu:string;ln:string;bd:string;ac:string;ok:string;bad:string};
const K='atlas.palette.active';
export const getActive=():Active|null=>{try{const a=JSON.parse(localStorage.getItem(K)||'null');return a&&Array.isArray(a.light)&&a.light.length>=10?a:null}catch{return null}};
export const setActive=(a:Active|null)=>{try{if(a)localStorage.setItem(K,JSON.stringify(a));else localStorage.removeItem(K);window.dispatchEvent(new Event('atlas-palette'))}catch{}};
export const useActive=():Active|null=>{const[a,setA]=useState<Active|null>(getActive());useEffect(()=>{const f=()=>setA(getActive());window.addEventListener('atlas-palette',f);window.addEventListener('storage',f);return()=>{window.removeEventListener('atlas-palette',f);window.removeEventListener('storage',f)}},[]);return a};
export const variant=(a:Active,mode:'light'|'dark')=>mode==='dark'?a.dark:a.light;
/** Roles used by the poster tool: background, ink, accent, alternate (surface). */
export const posterPal=(a:Active,mode:'light'|'dark'='light')=>{const p=variant(a,mode);return{bg:p[0],ink:p[2],acc:p[4],alt:p[1]}};
/** Colours for the UI and website builders' theme variables. */
export const themePal=(a:Active,mode:'light'|'dark'):ThemePal=>{const p=variant(a,mode);return{name:a.name,bg:p[0],sf:p[1],ink:p[2],mu:p[3],ln:p[9],bd:mix(p[9],p[2],.45),ac:p[4],ok:p[6],bad:p[8]}};
/** Extra theme changes to make when the mode is switched while a palette is applied. */
export const switchMode=(pal:ThemePal|undefined,m:'light'|'dark'):{mode:'light'|'dark';pal?:ThemePal;acc?:string}=>{const a=getActive();if(pal&&a&&a.name===pal.name){const t=themePal(a,m);return{mode:m,pal:t,acc:t.ac}}return{mode:m,pal:undefined}};
