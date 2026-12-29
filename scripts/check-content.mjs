// Runs before every build and lists what is still missing in src/content/site.ts. It never stops the build.
try {
  const { site } = await import('../src/content/site.ts');
  const missing = [
    ...Object.entries(site.links)
      .filter(([, v]) => !v)
      .map(([k]) => `links.${k}`),
    ...['resume', 'email'].filter((k) => !site[k]),
    ...site.projects.filter((p) => !p.result).map((p) => `the result of ${p.name}`),
  ];
  if (missing.length) console.log(`\nStill empty in src/content/site.ts:\n${missing.map((m) => `  - ${m}`).join('\n')}\n`);
} catch {
  // an older Node cannot read the file; the build does not need this
}
