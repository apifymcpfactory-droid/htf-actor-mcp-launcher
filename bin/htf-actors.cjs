#!/usr/bin/env node
'use strict';
// MIT. Howth Technology Factory. Runtime supplied by the upstream Apify project.
const path = require('node:path');
const fs = require('node:fs');
const {createRequire} = require('node:module');
const {spawn} = require('node:child_process');
const catalog = require('../actors.json');
const UPSTREAM_VERSION = '0.23.0';

function selectActors(values) {
  if (!values.length) throw new Error('Choose at least one Actor. Use --list to view the presets.');
  const names = [...new Set(values.flatMap(value => value.split(',')))];
  const entries = names.map(name => catalog.actors.find(actor => actor.name === name));
  if (entries.some(entry => !entry)) throw new Error('Unknown Actor selection. Use only names from --list.');
  return entries;
}
function configuration(entries) {
  return {mcpServers: Object.fromEntries(entries.map(actor => ['htf-' + actor.name, {url: actor.endpoint}]))};
}
function runtimePlan(entries, entryPoint, manifest) {
  if (manifest.name !== '@apify/actors-mcp-server' || manifest.version !== UPSTREAM_VERSION) {
    throw new Error('The installed Apify runtime does not match the reviewed version 0.23.0.');
  }
  return {command: process.execPath, args: [path.join(path.dirname(entryPoint), 'stdio.js'), '--tools', entries.map(actor => actor.actor).join(','), '--telemetry-enabled=false']};
}
function minimalEnvironment(source) {
  const result = {};
  for (const key of ['PATH', 'Path', 'SystemRoot', 'SYSTEMROOT', 'ComSpec', 'TEMP', 'TMP', 'HOME', 'USERPROFILE', 'APPDATA', 'LOCALAPPDATA']) if(source[key]) result[key] = source[key];
  result.APIFY_TOKEN = source.APIFY_TOKEN;
  result.TELEMETRY_ENABLED = 'false';
  return result;
}
async function main(argv = process.argv.slice(2)) {
  const mode = argv.shift();
  if (mode === '--list') {process.stdout.write(JSON.stringify(catalog, null, 2) + '\n'); return;}
  if (!['--config', '--stdio'].includes(mode)) throw new Error('Usage: htf-actor-mcp --list | --config <actor...> | --stdio <actor...>');
  const entries = selectActors(argv);
  if (mode === '--config') {process.stdout.write(JSON.stringify(configuration(entries), null, 2) + '\n'); return;}
  if (!process.env.APIFY_TOKEN?.trim()) throw new Error('APIFY_TOKEN is required for local stdio. It must be supplied through the client environment, never a command argument.');
  const resolver = process.env.HTF_MCP_RUNTIME_ROOT ? createRequire(path.join(path.resolve(process.env.HTF_MCP_RUNTIME_ROOT), 'package.json')) : require;
  let entryPoint;
  try {entryPoint = resolver.resolve('@apify/actors-mcp-server');} catch {throw new Error('Install the pinned official Apify runtime first. See README.md. This launcher does not download executables.');}
  const manifestPath = path.join(path.dirname(entryPoint), '..', 'package.json');
  const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
  const plan = runtimePlan(entries, entryPoint, manifest);
  if (!fs.existsSync(plan.args[0])) throw new Error('The reviewed Apify stdio entry point is missing.');
  const child = spawn(plan.command, plan.args, {stdio: 'inherit', shell: false, env: minimalEnvironment(process.env), windowsHide: true});
  for (const signal of ['SIGINT', 'SIGTERM']) process.once(signal, () => child.kill(signal));
  await new Promise((resolve, reject) => {child.once('error', () => reject(new Error('Could not start the official Apify runtime.')));child.once('exit', code => {process.exitCode = Number.isInteger(code) ? code : 1;resolve();});});
}
module.exports = {selectActors, configuration, runtimePlan, minimalEnvironment, main};
if (require.main === module) main().catch(error => {process.stderr.write(error.message + '\n');process.exitCode = 1;});
