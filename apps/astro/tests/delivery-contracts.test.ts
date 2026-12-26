import { describe, expect, test } from 'bun:test';
import { read } from './contract-source';

describe('cache headers', () => {
  test('every data-backed locale page sets a CDN cache header on every branch', async () => {
    const glob = new Bun.Glob('[[]locale[]]/**/*.{astro,ts}');
    const missing: string[] = [];
    const beforeCatch: string[] = [];
    const badValue: string[] = [];
    const uncoveredBranch: string[] = [];

    // Extract the second argument of a call by balancing parens, so a ternary or a
    // multi-line call is read whole rather than sampled by a fixed-width slice.
    const secondArg = (source: string, from: number) => {
      let depth = 0;
      let cursor = source.indexOf('(', from);
      const argsStart = cursor + 1;
      do {
        if (source[cursor] === '(') depth++;
        else if (source[cursor] === ')') depth--;
        cursor++;
      } while (depth > 0 && cursor < source.length);
      const args = source.slice(argsStart, cursor - 1);
      return args.slice(args.indexOf(',') + 1).trim();
    };

    let scanned = 0;
    for await (const file of glob.scan({ cwd: 'apps/astro/src/pages' })) {
      const source = await read(`apps/astro/src/pages/${file}`);
      if (file.includes('namecard')) continue;
      if (!/CDN-Cache-Control|Astro\.response|new Response/.test(source)) continue;
      scanned++;

      // Endpoints declare headers as an object literal rather than via headers.set().
      const sets = [
        ...source.matchAll(/headers\.set\(\s*'CDN-Cache-Control'/g),
        ...source.matchAll(/'CDN-Cache-Control'\s*:/g)
      ].sort((a, b) => a.index! - b.index!);
      if (sets.length === 0) {
        missing.push(file);
        continue;
      }

      const firstCatch = source.indexOf('} catch');
      if (firstCatch !== -1 && sets[0].index! < firstCatch) beforeCatch.push(file);

      // Every string literal passed as the value, including both arms of a ternary, must
      // be a real cache directive. A bare identifier is a computed value and is allowed.
      const values = sets.map((set) =>
        set[0].includes('headers.set')
          ? secondArg(source, set.index!)
          : source
              .slice(set.index! + set[0].length)
              .split('\n')
              .slice(0, 4)
              .join('\n')
      );
      for (const value of values) {
        for (const literal of [...value.matchAll(/'([^']*)'/g)].map((m) => m[1])) {
          if (!/^(public|private|no-store|no-cache)/.test(literal)) {
            badValue.push(`${file}: ${literal}`);
          }
        }
      }

      // A page that can degrade must be able to emit an uncacheable header, otherwise the
      // failure gets cached. Satisfied by a `no-store` literal or a computed value.
      const canDegrade = /Astro\.response\.status\s*=|Unavailable/.test(source);
      // Legitimate shapes: an explicit `no-store`, a ternary that picks a shorter TTL on
      // failure, or a computed value carrying status and directive together.
      // The DEGRADED arm specifically, not the mere presence of a ternary: both arms of
      // `cmsUnavailable ? 'public, max-age=3600' : 'public, ...'` start with `public`, which
      // caches a truncated 503 at the edge for an hour.
      const maxAge = (arm: string) => Number(arm.match(/max-age=(\d+)/)?.[1] ?? Infinity);
      const hasDegradedPath = values.some((value) => {
        const ternary = value.match(/\?([^:]+):(.+)$/);
        if (ternary) {
          const [, degraded, healthy] = ternary;
          // The degraded arm must actually be weaker. Both arms starting with `public,
          // max-age=3600` satisfies "there is a ternary" while caching a truncated 503 at
          // the edge for an hour.
          return /no-store|no-cache/.test(degraded) || maxAge(degraded) < maxAge(healthy);
        }
        return value.includes('no-store') || /^[A-Za-z_$][\w$.]*$/.test(value);
      });
      if (canDegrade && !hasDegradedPath) {
        uncoveredBranch.push(`${file}: can degrade but every value is unconditionally cacheable`);
      }
    }

    // Pin the exact corpus size: a mutation that drops a file out of the scan set must
    // fail on the count, not slip under a `greaterThan` floor with one file of margin.
    expect(scanned).toBe(19);
    expect(missing).toEqual([]);
    expect(beforeCatch).toEqual([]);
    expect(badValue).toEqual([]);
    expect(uncoveredBranch).toEqual([]);
  });

  test('the outline asset proxy is cacheable', async () => {
    const source = await read('apps/astro/src/pages/api/outline-asset.ts');
    // `toContain('CDN-Cache-Control')` would also pass for `no-store` or a comment.
    expect(source).toMatch(/CDN-Cache-Control',\s*'public, max-age=\d+/);
    expect(source).toContain('upstreamResponse.ok');
  });
});

describe('client islands stay free of the i18n corpus', () => {
  test('client scripts never import the locale data', async () => {
    const glob = new Bun.Glob('**/*.{ts,tsx}');
    const offenders: string[] = [];
    let scanned = 0;
    for await (const file of glob.scan({ cwd: 'apps/astro/src/scripts' })) {
      scanned++;
      const source = await read(`apps/astro/src/scripts/${file}`);
      if (/^import\s+(?!type\b)[^;]*?from\s+'[^']*i18n(\/(?!path')[^']*)?'/m.test(source))
        offenders.push(file);
    }
    expect(scanned).toBeGreaterThan(5);
    expect(offenders).toEqual([]);
  });
});

describe('the guardrails reach CI', () => {
  test('the lint script that CI runs carries a warning ceiling', async () => {
    const app = JSON.parse(await read('apps/astro/package.json'));
    const ceiling = app.scripts.lint.match(/--max-warnings=(\d+)/);
    expect(ceiling).not.toBeNull();
    expect(Number(ceiling![1])).toBeLessThanOrEqual(50);

    const root = JSON.parse(await read('package.json'));
    expect(root.scripts.check).toContain('bun run --cwd apps/astro lint');
  });

  test('the gate type-checks', async () => {
    // `tsc` skips .astro files and the image build skips `astro check`, so the gate runs both.
    const root = JSON.parse(await read('package.json'));
    expect(root.scripts.check).toContain('bun run --cwd apps/astro compile');

    const app = JSON.parse(await read('apps/astro/package.json'));
    expect(app.scripts.compile).toMatch(/tsc[^&]*--noEmit/);
    expect(app.scripts.compile).toMatch(/astro check/);
  });

  test('the gate covers libs', async () => {
    const root = JSON.parse(await read('package.json'));
    expect(root.scripts.check).toMatch(/check:libs/);
    expect(root.scripts['check:libs']).toMatch(/libs\/\*\*/);
  });

  test('ci runs both the check and the test suite', async () => {
    const ci = await read('.github/workflows/ci.yml');
    expect(ci).toContain('bun run check');
    expect(ci).toMatch(/run:\s*bun test/);
    expect(ci).toMatch(/^ {2}workflow_call:/m);
  });

  test('nothing deploys past a red gate', async () => {
    // Images are built while the checks run, so they may only carry the commit's own tag.
    // The deploy runs under `always()`, so a gate missing from its `needs` reads as "skipped"
    // rather than "failure" and lets it through.
    const deploy = await read('.github/workflows/deploy.yml');

    expect(deploy).toMatch(/^ {2}verify:/m);
    const verify = deploy.slice(deploy.indexOf('  verify:'), deploy.indexOf('  detect-changes:'));
    expect(verify).toContain('uses: ./.github/workflows/ci.yml');

    const builds = deploy.slice(
      deploy.indexOf('  build-push-frontend:'),
      deploy.indexOf('  Deploy:')
    );
    const tags = [...builds.matchAll(/tags: (.+)/g)].map((match) => match[1]);
    expect(tags).toHaveLength(2);
    for (const tag of tags) expect(tag).toEndWith(':${{ github.sha }}');
    expect(builds).not.toContain('ssh-action');

    const deployJob = deploy.slice(deploy.indexOf('  Deploy:'));
    const deployNeeds = deployJob.slice(0, deployJob.indexOf('runs-on:'));
    expect(deployNeeds).toContain('verify');

    // Membership in `needs` is only half of it: under `always()` a failed dependency still
    // lets the job run unless the condition says otherwise. Both clauses are load-bearing.
    const deployIf = deployJob.match(/if:.*/)?.[0] ?? '';
    expect(deployIf).toContain("!contains(needs.*.result, 'failure')");
    expect(deployIf).toContain("!contains(needs.*.result, 'cancelled')");

    // A gate that cannot fail is not a gate.
    const checks = verify + (await read('.github/workflows/ci.yml'));
    expect(checks).not.toMatch(/\|\|\s*true/);
    expect(checks).not.toContain('continue-on-error');
  });
});
