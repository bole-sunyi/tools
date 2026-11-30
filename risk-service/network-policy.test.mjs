import test from 'node:test';
import assert from 'node:assert/strict';
import {readerOrigin, privateIPv4} from '../risk-alert/network.mjs';
import {lanAddresses, networkPolicy, privatePeer} from './network-policy.mjs';

test('LAN visitors connect to the serving computer rather than their localhost', () => {
  assert.equal(readerOrigin('http://10.23.4.5:18787/app/'), 'http://10.23.4.5:18787');
  assert.equal(readerOrigin('http://192.168.1.10:18787/app/?v=4'), 'http://192.168.1.10:18787');
  assert.equal(readerOrigin('http://127.0.0.1:18787/app/'), 'http://127.0.0.1:18787');
  assert.equal(readerOrigin('https://bole-sunyi.github.io/tools/risk-alert/'), 'http://127.0.0.1:18787');
  assert.equal(readerOrigin('http://8.8.8.8:18787/app/'), 'http://127.0.0.1:18787');
});
test('only private IPv4 interfaces become sharing URLs', () => {
  const sample={utun1:[{family:'IPv4',address:'10.8.0.1',internal:false}],en1:[{family:'IPv4',address:'10.23.4.5',internal:false},{family:'IPv6',address:'fe80::1',internal:false}],lo0:[{family:'IPv4',address:'127.0.0.1',internal:true}],other:[{family:'IPv4',address:'8.8.8.8',internal:false}]};
  assert.deepEqual(lanAddresses(sample), ['10.23.4.5','10.8.0.1']);
  for(const value of ['10.1.2.3','192.168.1.1','172.16.0.1','172.31.255.255']) assert.ok(privateIPv4(value));
  for(const value of ['8.8.8.8','172.15.0.1','172.32.0.1','10.999.1.1','10.2.3.4.evil']) assert.equal(privateIPv4(value),false);
});
test('LAN origins are limited to actual serving interfaces and private peers', () => {
  const policy=networkPolicy(['10.23.4.5']);
  assert.ok(policy.hosts.has('10.23.4.5:18787'));
  assert.ok(policy.origins.has('http://10.23.4.5:18787'));
  assert.equal(policy.origins.has('http://10.23.4.6:18787'),false);
  assert.equal(policy.hosts.has('10.23.4.5.evil:18787'),false);
  assert.ok(privatePeer('::ffff:10.23.4.7'));assert.ok(privatePeer('127.0.0.1'));
  assert.equal(privatePeer('8.8.8.8'),false);
});
