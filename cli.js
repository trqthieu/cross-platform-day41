#!/usr/bin/env node

const os = require('os');
const { version, name, description } = require('./package.json');

// ANSI colors
const colors = {
  reset: '\x1b[0m',
  bright: '\x1b[1m',
  green: '\x1b[32m',
  blue: '\x1b[34m',
  cyan: '\x1b[36m',
};

console.log(`${colors.bright}${colors.blue}${name}${colors.reset} v${version}`);
console.log(`${description}\n`);

console.log(`${colors.cyan}System Information:${colors.reset}`);
console.log(`  Platform:     ${os.platform()}`);
console.log(`  Architecture: ${os.arch()}`);
console.log(`  Node:         ${process.version}`);
console.log(`  CPU:          ${os.cpus()[0].model}`);
console.log(`  Memory:       ${Math.round(os.totalmem() / 1024 / 1024 / 1024)}GB`);
console.log(`  Hostname:     ${os.hostname()}`);

console.log(`\n${colors.green}✅ CLI working correctly!${colors.reset}`);

// Parse command line arguments
const args = process.argv.slice(2);

if (args.includes('--help') || args.includes('-h')) {
  console.log(`\n${colors.bright}Usage:${colors.reset}`);
  console.log(`  mycli [options]\n`);
  console.log(`${colors.bright}Options:${colors.reset}`);
  console.log(`  -h, --help     Show this help message`);
  console.log(`  -v, --version  Show version number`);
  process.exit(0);
}

if (args.includes('--version') || args.includes('-v')) {
  console.log(`\nVersion: ${version}`);
  process.exit(0);
}
