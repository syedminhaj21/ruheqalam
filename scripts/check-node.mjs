const [major, minor] = process.versions.node.split(".").map(Number);
const minMajor = 18;
const minMinor = 18;

const ok =
  major > minMajor || (major === minMajor && minor >= minMinor);

if (!ok) {
  console.error(
    `\nRuheqalam requires Node.js ${minMajor}.${minMinor} or newer.\n` +
      `Current: ${process.version} (${process.arch})\n` +
      `Executable: ${process.execPath}\n\n` +
      `npm is likely using an outdated Node install (e.g. C:\\Program Files (x86)\\nodejs).\n` +
      `Install Node 20+ LTS (64-bit) from https://nodejs.org and ensure it comes first on your PATH.\n`,
  );
  process.exit(1);
}
