// Type-checks .astro + .ts via TypeScript 7.1 `tsc` and the @astrojs/ts-content-mapper.
// Diagnostics inside node_modules (astro's own .astro components pulled in by `astro:components`) are ignored,
// like `astro check` did: only project files fail the check.
const proc = Bun.spawn(["bunx", "tsc", "--noEmit", "--runExternalCode", "--pretty", "false"], {
  stdout: "pipe",
  stderr: "inherit",
})
const output = await new Response(proc.stdout).text()
await proc.exited

const kept: string[] = []
let keep = true
for (const line of output.split("\n")) {
  if (/^\S.*\(\d+,\d+\): (error|warning) TS\d+/.test(line)) keep = !line.startsWith("node_modules/")
  if (keep && line.trim() !== "") kept.push(line)
}
const errorCount = kept.filter((line) => line.includes(": error TS")).length
if (kept.length > 0) console.error(kept.join("\n"))
console.info(`astro check (tsc ${errorCount === 0 ? "ok" : "failed"}): ${errorCount} errors`)
process.exit(errorCount === 0 ? 0 : 1)
