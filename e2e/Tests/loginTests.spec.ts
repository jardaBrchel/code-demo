import { test, expect } from '@playwright/test';
import { connectDb, disconnectDb, db } from '../utils/db';

test.beforeEach(async () => {
  await connectDb();
});


test('has title', async ({ page }) => {
  await page.goto('/');

const button = await page.locator('ion-butto');
await expect(button).toHaveText("Let's star");
});

