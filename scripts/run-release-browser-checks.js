'use strict';

const fs = require('node:fs');
const path = require('node:path');
const {spawnSync} = require('node:child_process');
const root = path.resolve(__dirname, '..');

function argumentsFor(group, exists = file => fs.existsSync(path.join(root, file))) {
  if (!group || !Array.isArray(group.files) || !group.files.length)
    throw new Error('Release group needs at least one file');
  if (new Set(group.files).size !== group.files.length ||
      group.files.some(file => typeof file !== 'string' || !/^tests\/browser\/[a-z0-9-]+\.spec\.js$/.test(file) || !exists(file)))
    throw new Error('Release group contains duplicate, invalid or missing files');
  const args = ['test', ...group.files];
  if (group.project !== undefined) {
    if (!['desktop', 'mobile'].includes(group.project)) throw new Error('Invalid release project');
    args.push('--project=' + group.project);
  }
  if (group.workers !== undefined) {
    if (!Number.isInteger(group.workers) || group.workers < 1 || group.workers > 8)
      throw new Error('Invalid release worker count');
    args.push('--workers=' + group.workers);
  }
  if (group.grep !== undefined) {
    if (typeof group.grep !== 'string' || !group.grep.trim()) throw new Error('Invalid release title filter');
    args.push('--grep', group.grep);
  }
  return args;
}

function main() {
  const groups = require('./release-browser-groups.json');
  if (!Array.isArray(groups) || !groups.length) throw new Error('Missing release groups');
  const selections = groups.map(group => argumentsFor(group));
  const cli = require.resolve('@playwright/test/cli');
  for (const [index, args] of selections.entries()) {
    console.log('Release browser group ' + (index + 1) + '/' + selections.length);
    const result = spawnSync(process.execPath, [cli, ...args], {cwd: root, stdio: 'inherit'});
    if (result.error) throw result.error;
    if (result.status !== 0) { process.exitCode = result.status || 1; return; }
  }
}

module.exports = {argumentsFor};
if (require.main === module) {
  try { main(); } catch (error) { console.error(error.message); process.exitCode = 1; }
}
