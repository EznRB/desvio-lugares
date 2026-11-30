import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {places} from '../src/data/places.ts';
import {searchDocument} from '../src/semantic.ts';

test('published semantic vectors match every current catalog document',()=>{
  const documents=places.filter(place=>place.city!=='São Paulo').map(place=>({id:place.id,text:searchDocument(place)}));
  const index=JSON.parse(readFileSync(new URL('../public/ai/index.json',import.meta.url),'utf8'));
  assert.equal(index.fingerprint,createHash('sha256').update(JSON.stringify(documents)).digest('hex'));
  assert.deepEqual(index.documents.map((item:{id:string})=>item.id),documents.map(item=>item.id));
  assert.equal(index.dimension,384);
  for(const item of index.documents){
    assert.equal(item.vector.length,384);
    assert.ok(item.vector.every(Number.isFinite));
    const norm=Math.sqrt(item.vector.reduce((sum:number,value:number)=>sum+value*value,0));
    assert.ok(Math.abs(norm-1)<0.001);
  }
});
