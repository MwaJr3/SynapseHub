import { expect, test } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

const applications = [
  { name: 'portfolio', url: 'http://localhost:4173/' },
  { name: 'Vocal Separator', url: 'http://localhost:4174/' },
];

for (const application of applications) {
  test(`${application.name} scrollable regions are keyboard reachable`, async ({ page }) => {
    await page.goto(application.url, { waitUntil: 'domcontentloaded' });
    const results = await new AxeBuilder({ page })
      .withRules(['scrollable-region-focusable'])
      .analyze();

    expect(
      results.violations.map((violation) => ({
        id: violation.id,
        help: violation.help,
        elements: violation.nodes.map((node) => node.target),
      })),
    ).toEqual([]);
  });
}

test('Vocal Separator processing report JSON is keyboard scrollable', async ({ page }) => {
  const session = {
    token: 'browser-a11y-fixture-token',
    user: { id: 901, email: 'a11y-fixture@example.test', is_admin: false },
  };
  await page.addInitScript((value) => {
    localStorage.setItem('vocal-separator-session', JSON.stringify(value));
  }, session);

  const job = {
    id: 1,
    state: 'COMPLETED',
    progress: 100,
    message: 'Fixture processing complete',
    model: 'fixture-dsp',
    model_version: '1',
    config: {},
    created_at: '2026-12-04T08:00:00Z',
    finished_at: '2026-12-04T08:00:02Z',
    error: null,
    warnings: [],
    stages: [],
  };
  const project = {
    id: 1,
    title: 'Accessibility fixture',
    audio_files: [{
      id: 1,
      filename: 'accessibility-fixture.wav',
      meta: { format: 'WAV', sample_rate: 44100, channels: 2, duration: 120, size_bytes: 1024 },
      size_bytes: 1024,
      jobs: [job],
    }],
  };
  const results = {
    ...job,
    audio_file: {
      filename: 'accessibility-fixture.wav',
      meta: { format: 'WAV', sample_rate: 44100, channels: 2, duration: 120, size_bytes: 1024 },
    },
    stems: [],
    voices: [],
    report: {
      pipeline: 'fixture-dsp',
      input: { duration: 120, sample_rate: 44100, channels: 2 },
      detected_sources: ['vocals', 'instrumental'],
      processing_time: 2,
      separation: { model: 'fixture', engine: 'fixture-dsp', version: '1', profile: 'full' },
      reconstruction: { sample_aligned: true, residual_db_below_mix: -42 },
      fixture_trace: Array.from({ length: 100 }, (_, index) => ({
        stage: `stage-${index + 1}`,
        detail: 'Deterministic test metadata used to verify the report scroll container.',
      })),
    },
  };
  await page.route('**/api/**', async (route) => {
    const url = new URL(route.request().url());
    if (url.pathname === '/api/health') {
      return route.fulfill({ json: {
        status: 'healthy',
        pipeline: 'fixture-dsp',
        engines: { dsp: true, demucs: false, demucs_note: 'Not configured', crepe: false, crepe_note: 'Not configured', ffmpeg: false },
        retention_days: 7,
      } });
    }
    if (url.pathname === '/api/projects') return route.fulfill({ json: [{ id: 1, title: project.title, created_at: '2026-12-04T08:00:00Z', audio_files: 1, jobs: 1, stems: 0 }] });
    if (url.pathname === '/api/projects/1') return route.fulfill({ json: project });
    if (url.pathname === '/api/jobs/1/results') return route.fulfill({ json: results });
    if (url.pathname === '/api/jobs/1/pitch') return route.fulfill({ json: {} });
    if (url.pathname === '/api/jobs/1') return route.fulfill({ json: job });
    if (url.pathname === '/api/models') return route.fulfill({ json: [] });
    return route.fulfill({ json: {} });
  });

  await page.goto('http://localhost:4174/', { waitUntil: 'domcontentloaded' });
  const disclosure = page.getByText('View raw processing report', { exact: true });
  await expect(disclosure).toBeVisible({ timeout: 15_000 });
  await disclosure.click();

  const report = page.getByLabel('Raw processing report JSON', { exact: true });
  await expect(report).toBeVisible();
  await expect(report).toHaveAttribute('tabindex', '0');
  const dimensions = await report.evaluate((element) => ({
    client: element.clientHeight,
    scroll: element.scrollHeight,
  }));
  expect(dimensions.scroll).toBeGreaterThan(dimensions.client);

  await report.focus();
  await expect.poll(() => report.evaluate((element) => element === document.activeElement)).toBe(true);
  const before = await report.evaluate((element) => element.scrollTop);
  await page.keyboard.press('PageDown');
  await expect.poll(() => report.evaluate((element) => element.scrollTop)).toBeGreaterThan(before);

  const audit = await new AxeBuilder({ page })
    .withRules(['scrollable-region-focusable'])
    .analyze();
  expect(
    audit.violations.map((violation) => ({
      id: violation.id,
      targets: violation.nodes.map((node) => node.target),
    })),
  ).toEqual([]);
});
