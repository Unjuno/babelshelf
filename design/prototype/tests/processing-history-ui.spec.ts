import { expect, test } from '@playwright/test';

test('Processing history presents saved operation details and keeps its refresh and close actions', async ({ page }) => {
  await page.goto('/');
  await page.evaluate(async () => {
    const { KnowledgeStore } = await import('/src/knowledge-store.ts');
    const { finishActivity, startActivity } = await import('/src/harness-activity.ts');
    const store = new KnowledgeStore();
    try {
      const started = startActivity('pdf.read', { source: { name: 'review.pdf', bytes: 128 } });
      await store.recordProcessing(started);
      await store.recordProcessing(finishActivity(started, { output: { pagesRead: 2, reviewRequired: true } }));
    } finally {
      store.close();
    }
  });

  await page.getByRole('button', { name: 'Input', exact: true }).click();
  await page.getByRole('menuitem', { name: 'Settings', exact: true }).click();
  await page.getByRole('button', { name: 'Local files', exact: true }).click();
  await page.getByRole('button', { name: 'Processing history', exact: true }).click();

  const dialog = page.getByRole('dialog', { name: 'Processing history', exact: true });
  await expect(dialog.locator('details.activity-entry')).toHaveCount(1);
  await expect(dialog.locator('details.activity-entry > summary')).toHaveText('review.pdf · Done');
  await expect(dialog.locator('.activity-entry')).toContainText('Read PDF');
  await expect(dialog.locator('.activity-entry')).toContainText('Result · review required');
  await expect(dialog.locator('.activity-entry')).toContainText('pagesRead');

  await dialog.getByRole('button', { name: 'Refresh', exact: true }).click();
  await expect(dialog.locator('details.activity-entry')).toHaveCount(1);
  await dialog.getByRole('button', { name: 'Close', exact: true }).click();
  await expect(dialog).toHaveCount(0);
  await expect(page.getByRole('heading', { name: 'Local files', exact: true })).toBeVisible();
});
