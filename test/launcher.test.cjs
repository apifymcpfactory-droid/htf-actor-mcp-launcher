'use strict';
const {test} = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const launcher = require('../bin/htf-actors.cjs');
test('only current approved Actor identifiers become remote configurations', () => {
  const entries = launcher.selectActors(['eu-vat-validator,tech-stack-detector', 'eu-vat-validator']);
  assert.equal(entries.length, 2);
  assert.equal(launcher.configuration(entries).mcpServers['htf-eu-vat-validator'].url, 'https://mcp.apify.com?tools=apifmcpfactory/eu-vat-validator');
  for (const value of ['--tools=actors', 'apify/web-scraper', 'eu-vat-validator;echo bad', '../private', '']) assert.throws(() => launcher.selectActors([value]), /Unknown Actor/);
  assert.throws(() => launcher.selectActors([]), /Choose/);
});
test('launcher delegates exact selections to the pinned stdio runtime without a shell', () => {
  const entries = launcher.selectActors(['eu-vat-validator']);
  const plan = launcher.runtimePlan(entries, path.resolve('runtime/dist/index.js'), {name:'@apify/actors-mcp-server',version:'0.23.0'});
  assert.deepEqual(plan.args.slice(1), ['--tools','apifmcpfactory/eu-vat-validator','--telemetry-enabled=false']);
  assert.equal(plan.command,process.execPath);
  assert.throws(()=>launcher.runtimePlan(entries,'runtime/dist/index.js',{name:'@apify/actors-mcp-server',version:'0.24.0'}), /reviewed version/);
});
test('only necessary environment values reach the upstream runtime', () => {
  const syntheticCredential = 'placeholder-for-offline-test';
  const env=launcher.minimalEnvironment({
    PATH: '/test/bin',
    APIFY_TOKEN: syntheticCredential,
    GITHUB_TOKEN: syntheticCredential,
    AWS_SECRET_ACCESS_KEY: syntheticCredential
  });
  assert.equal(env.APIFY_TOKEN, syntheticCredential);
  assert.equal(env.GITHUB_TOKEN,undefined);
  assert.equal(env.AWS_SECRET_ACCESS_KEY,undefined);
  assert.equal(env.TELEMETRY_ENABLED,'false');
});
