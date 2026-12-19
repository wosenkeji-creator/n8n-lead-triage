// Node.js 20+ built-in test tools. No installation and no live services.
import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';
const load = name => readFileSync(new URL(name, import.meta.url), 'utf8');
const flow = JSON.parse(load('docs/workflow.json'));
const [start, data, route, note] = flow.nodes;
const code = route.parameters.jsCode;
const sample = Function(data.parameters.jsCode)().map(item => item.json);
const run = rows => Function('$input', code)({ all: () => rows.map(json => ({ json })) }).map(item => item.json);
const one = (days, request = 'demo', permission = true) => ({id:'Z', permission, request, days});
test('manual trigger, two code nodes and a note, no credentials or outbound calls', () => {
  assert.equal(flow.active, false);
  assert.deepEqual(flow.nodes.map(n => n.type.split('.').pop()), ['manualTrigger','code','code','stickyNote']);
  assert.equal(flow.connections[start.name].main[0][0].node, data.name);
  assert.equal(flow.connections[data.name].main[0][0].node, route.name);
  assert.ok(flow.nodes.every(n => !n.credentials));
  assert.doesNotMatch(JSON.stringify(flow), /https?:|require\(|fetch\(|httpRequest|webhook|process\.env/);
});
test('six input rows, five decisions in first appearance order', () => {
  assert.equal(sample.length, 6);
  assert.deepEqual(run(sample).map(r => [r.id, r.lane, r.count]), [
    ['A-01','PRIORITY',1], ['A-02','REVIEW',1], ['A-03','HOLD',2],
    ['A-04','CHECK',1], ['A-05','REVIEW',1]
  ]);
});
test('the preview embeds exactly the same function and examples', () => {
  const html = load('docs/index.html');
  assert.ok(html.includes(code.split('\n\nreturn triage')[0]));
  assert.ok(html.includes(JSON.stringify(sample)));
});
test('permission takes precedence, independent of input order', () => {
  for (const value of [false, 'true', 'yes', null, 1, undefined]) {
    const rows = [one(7), {...one(null),id:' z ',permission:value}];
    for (const batch of [rows, [...rows].reverse()]) {
      assert.deepEqual(run(batch).map(r=>r.lane), ['HOLD']);
    }
  }
});
test('day boundaries, invalid fields and exact booleans', () => {
  for (const day of [0, 14]) assert.equal(run([one(day)])[0].lane,'PRIORITY');
  for (const day of [15, 365]) assert.equal(run([one(day)])[0].lane,'REVIEW');
  for (const day of [-2, 366, null, undefined, NaN, 3.5, '1', false]) {
    assert.equal(run([one(2),one(day)])[0].lane,'CHECK');
  }
  assert.equal(run([one(7,'other')])[0].lane,'CHECK');
  assert.equal(run([one(1,'info')])[0].lane,'REVIEW');
});
test('no accidental merge of missing IDs or copying of other fields', () => {
  assert.deepEqual(run([]),[]);
  for (const id of ['', null, '  ', {}, '1/2', '=1+1']) assert.throws(() => run([{...one(2),id}]), /row 1/);
  assert.deepEqual(Object.keys(run([{...one(2),extra:'x'}])[0]), ['id','count','lane','reason']);
});
