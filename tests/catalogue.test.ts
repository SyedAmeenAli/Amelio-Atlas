import {describe,expect,it} from 'vitest';
import {ALIASES,canonical} from '../src/lib/nav';
import {EFFECTS_ALL} from '../src/pages/Effects';
import {metaFor,SELF_MOVING} from '../src/lib/effectMeta';
import {outlines,area} from '../src/lib/shapeOutline';
import {ratio,grade} from '../src/lib/colour';
describe('effects catalogue',()=>{
 it('has unique ids and unique names',()=>{
  expect(new Set(EFFECTS_ALL.map(d=>d.id)).size).toBe(EFFECTS_ALL.length);
  expect(new Set(EFFECTS_ALL.map(d=>d.name)).size).toBe(EFFECTS_ALL.length);
 });
 it('lists only real effects as self-moving',()=>{
  for(const n of SELF_MOVING)expect(EFFECTS_ALL.some(d=>d.name===n),n).toBe(true);
 });
 it('gives every effect a trigger, device and location',()=>{
  for(const d of EFFECTS_ALL){const m=metaFor(d);expect(m.trigger.length*m.device.length*m.location.length).toBeGreaterThan(0)}
 });
});
describe('routes',()=>{
 it('redirects removed pages and never to another alias',()=>{
  expect(canonical('/specs')).toBe('/explore');expect(canonical('/assistant')).toBe('/search');expect(canonical('/status')).toBe('/start');
  for(const to of Object.values(ALIASES))expect(canonical(to)).toBe(to);
 });
});
describe('pure helpers',()=>{
 it('traces one loop with a hole',()=>{
  const l=outlines([[true,true,true],[true,false,true],[true,true,true]]);
  expect(l).toHaveLength(1);expect(l[0].holes).toHaveLength(1);expect(Math.abs(area(l[0].outer))).toBe(9);
 });
 it('computes contrast',()=>{expect(ratio('#000000','#ffffff')).toBeCloseTo(21,1);expect(grade(4.6)).toBe('AA')});
});
