const [prefix, bundleID] = process.argv.slice(2);

if (!/^[A-Z0-9]{10}$/.test(prefix ?? "") || !/^[a-zA-Z0-9-]+(?:\.[a-zA-Z0-9-]+)+$/.test(bundleID ?? "")) {
  process.stderr.write("Usage: node ios/associated-domains.mjs <app-identifier-prefix> <bundle-id>\n");
  process.exitCode = 1;
} else {
  const paths = ["/bad/*/", "/bad/*", "/sv/bad/*/", "/sv/bad/*"];
  const details = [{ appIDs: [`${prefix}.${bundleID}`], components: paths.map(path => ({ "/": path })) }];
  process.stdout.write(JSON.stringify({ applinks: { details } }, null, 2) + "\n");
}
