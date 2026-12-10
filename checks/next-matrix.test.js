import test from 'node:test';
import assert from 'node:assert/strict';
import {PRODUCTS,PRODUCT_MATRIX} from '../site/product-picker/next/data.js';
test('New Figma matrix has nine occupied cells and three two-product carousels',()=>{
 assert.equal(PRODUCT_MATRIX.length,3);
 assert.deepEqual(PRODUCT_MATRIX.flat().map(cell=>cell.length),[2,1,1,1,2,1,1,2,1]);
 const ids=PRODUCT_MATRIX.flat(2);
 assert.equal(new Set(ids).size,12);
 assert.deepEqual(ids.slice().sort(),Object.keys(PRODUCTS).sort());
 for(const id of ids){const p=PRODUCTS[id];assert.equal(p.id,id);assert.ok(p.name&&p.terms&&p.description);assert.match(p.image,/^\.\/assets\/.+\.png$/);}
});
test('Axes follow the physical Figma grid, including the mislabeled top-right group',()=>{
 assert.deepEqual(PRODUCT_MATRIX,[
  [['stocks','gold'],['currency'],['floating']],
  [['cfa'],['savingsPromo','government'],['alwaysPlus']],
  [['deposit'],['corporate','savingsBase'],['daily']]
 ]);
});
test('New rates and actions use the provided matrix, not the previous travel/TOPS catalog',()=>{
 assert.equal(PRODUCTS.stocks.terms,'до 30,2% годовых');
 assert.equal(PRODUCTS.savingsPromo.terms,'15,1% годовых');
 assert.equal(PRODUCTS.savingsBase.terms,'до 12.7% годовых');
 assert.equal(PRODUCTS.daily.terms,'12% годовых');
 assert.equal(PRODUCTS.cfa.action,'К покупке');
 const funds=['stocks','gold','currency','floating','government','alwaysPlus','corporate'];
 for(const id of funds){assert.equal(PRODUCTS[id].action,'Открыть инвестиционный счет');assert.equal(PRODUCTS[id].actionTone,'dark');}
 for(const id of ['savingsPromo','deposit','savingsBase','daily']){assert.equal(PRODUCTS[id].action,'К открытию');assert.notEqual(PRODUCTS[id].actionTone,'dark');}
 assert.ok(!PRODUCTS.travel&&!PRODUCTS.tops);
});
