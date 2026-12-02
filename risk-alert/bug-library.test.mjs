import test from 'node:test';
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {libraryFromWorkbook} from './bug-library.mjs';
import {validateLibrary} from './search.mjs';
import {excelText} from './extract.mjs';
const require=createRequire(import.meta.url), XLSX=require('./vendor/xlsx.full.min.js');
function workbook(rows,name='历史反馈') { const book=XLSX.utils.book_new();XLSX.utils.book_append_sheet(book,XLSX.utils.aoa_to_sheet(rows),name);return book; }

test('Excel library detects reordered columns and preserves actual source references',()=>{
 const book=workbook([['导出的Bug库'],[],['备注','状态','问题描述','日期'],['领取后核对到账','已解决','网店购买收奖失败','2026/11/30']]);
 const lib=libraryFromWorkbook(book,XLSX,'Bug汇总.xlsx');
 assert.equal(lib.records.length,1);assert.equal(lib.records[0].row,4);assert.equal(lib.records[0].issueRef,'C4');assert.equal(lib.records[0].notesRef,'A4');assert.equal(lib.records[0].notes,'领取后核对到账');assert.equal(lib.sourceUrl,null);assert.equal(lib.fileName,'Bug汇总.xlsx');assert.equal(validateLibrary(lib),lib);
});
test('merged issue and shared note retain source notes across rows',()=>{
 const book=workbook([['日期','BUG说明','状态',,,,,,'备注'],['','领取奖励失败','已解决',,,,,,'问题原因：断线'],['',null,'',,,,,,'规避方法：核对即时到账']], '系统');
 book.Sheets['系统']['!merges']=[{s:{r:1,c:1},e:{r:2,c:1}}];
 const lib=libraryFromWorkbook(book,XLSX,'反馈.xlsx');
 assert.equal(lib.records.length,1);assert.equal(lib.records[0].issueRef,'B2:B3');assert.match(lib.records[0].notes,/I2/);assert.match(lib.records[0].notes,/I3/);assert.match(lib.records[0].notes,/即时到账/);
});
test('multiple reason columns become quoted focus evidence without generating new claims',()=>{
 const lib=libraryFromWorkbook(workbook([['缺陷描述','原因分析','规避方法'],['礼包不到账','断线','查看逐项到账']]),XLSX,'反馈.csv');
 assert.match(lib.records[0].notes,/原因分析 · B2/);assert.match(lib.records[0].notes,/规避方法 · C2/);
});
test('wrong workbook fails closed; unrecognized extra sheets are disclosed',()=>{
 assert.throws(()=>libraryFromWorkbook(workbook([['功能','需求说明'],['网店','购买后领奖']]),XLSX,'需求.xlsx'),/未找到可用/);
 const book=workbook([['BUG说明'],['代币显示错误']]);XLSX.utils.book_append_sheet(book,XLSX.utils.aoa_to_sheet([['说明','这不是Bug列']]),'使用说明');
 const lib=libraryFromWorkbook(book,XLSX,'反馈.xlsx');assert.deepEqual(lib.skippedSheets,['使用说明']);assert.match(lib.warnings[0],/未找到备注/);
});
test('invalid external provenance is rejected even on uploaded-library JSON',()=>{
 const lib=libraryFromWorkbook(workbook([['BUG说明'],['原文问题']]),XLSX,'反馈.xlsx');
 assert.throws(()=>validateLibrary({...lib,sourceUrl:'https://unrelated.invalid'}));
});
test('larger libraries are not blocked by old row, cell, or text limits',()=>{
 const rows=[['BUG说明','备注','状态','策划','前端','后端','数值','测试']];
 for(let i=0;i<20001;i++) rows.push([`网店收奖问题${i}`,'核对即时到账','已解决','a','b','c','d','e']);
 const book=workbook(rows);
 const lib=libraryFromWorkbook(book,XLSX,'大型问题库.xlsx');
 assert.equal(lib.records.length,20001);assert.equal(lib.records.at(-1).row,20002);
 assert.equal(validateLibrary(lib),lib);
 const text=excelText(book,XLSX);assert.ok(text.length>100000);assert.match(text,/网店收奖问题20000/);
});
