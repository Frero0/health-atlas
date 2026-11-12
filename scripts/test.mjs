import { spawnSync } from "node:child_process";
const commands = [
  ["node", ["node_modules/vitest/vitest.mjs", "run"]],
  [
    "python3",
    ["-m", "unittest", "discover", "-s", "scripts", "-p", "test_*.py"],
  ],
];
if (process.argv.includes("--all")) {
  commands.unshift(
    ["node", ["node_modules/typescript/bin/tsc", "--noEmit"]],
    ["node", ["node_modules/eslint/bin/eslint.js", "."]],
  );
  commands.push(["node", ["node_modules/vite/bin/vite.js", "build"]]);
}
if (process.argv.includes("--browser"))
  commands.push([
    "node",
    [
      "scripts/browser-check.mjs",
      ...process.argv.slice(2).filter((arg) => arg.startsWith("--url=")),
    ],
  ]);
for (const [cmd, args] of commands) {
  const result = spawnSync(cmd, args, { stdio: "inherit", env: process.env });
  if (result.status !== 0) process.exit(result.status || 1);
}
