import { test, expect } from '@playwright/test';

const BASE = 'https://www.saucedemo.com/';

test.describe('Sauce Demo - Generated from MCP TestCases', () => {
  test('TC02 - shows error when username is empty', async ({ page }) => {
    await page.goto(BASE);
    await expect(page.locator('#user-name')).toBeVisible();
    await expect(page.locator('#password')).toBeVisible();
    await page.fill('#user-name', '');
    await page.fill('#password', 'secret_sauce');
    await page.click('#login-button');
    await expect(page.locator('[data-test="error"]')).toContainText('Epic sadface: Username is required');
  });

  test('TC03 - shows error when password is empty', async ({ page }) => {
    await page.goto(BASE);
    await expect(page.locator('#user-name')).toBeVisible();
    await expect(page.locator('#password')).toBeVisible();
    await page.fill('#user-name', 'standard_user');
    await page.fill('#password', '');
    await page.click('#login-button');
    await expect(page.locator('[data-test="error"]')).toContainText('Epic sadface: Password is required');
  });

  test('TC04 - shows error for invalid credentials', async ({ page }) => {
    await page.goto(BASE);
    await expect(page.locator('#user-name')).toBeVisible();
    await expect(page.locator('#password')).toBeVisible();
    await page.fill('#user-name', 'invalid_user');
    await page.fill('#password', 'invalid_pass');
    await page.click('#login-button');
    await expect(page.locator('[data-test="error"]')).toContainText('Epic sadface: Username and password do not match any user in this service');
  });

  test('TC05 - end-to-end purchase flow', async ({ page }) => {
    await page.goto(BASE);
    await page.fill('#user-name', 'standard_user');
    await page.fill('#password', 'secret_sauce');
    await page.click('#login-button');
    await expect(page).toHaveURL(/inventory.html/);
    await expect(page.locator('.inventory_list')).toBeVisible();

    await page.click('button#add-to-cart-sauce-labs-backpack');
    await page.click('button#add-to-cart-sauce-labs-bike-light');
    await page.click('.shopping_cart_link');

    await expect(page.locator('.cart_item')).toHaveCount(2);
    await page.click('#checkout');

    await expect(page).toHaveURL(/checkout-step-one.html/);
    await page.fill('#first-name', 'John');
    await page.fill('#last-name', 'Doe');
    await page.fill('#postal-code', '12345');
    await page.click('#continue');

    await expect(page).toHaveURL(/checkout-step-two.html/);
    const itemPrices = await page.$$eval('.inventory_item_price', els => els.map(e => parseFloat(e.textContent?.replace('$','')||'0')));
    const itemTotal = itemPrices.reduce((s, v) => s + v, 0);
    const displayedItemTotalText = await page.locator('.summary_subtotal_label').textContent();
    const displayedItemTotal = parseFloat((displayedItemTotalText || '').replace('Item total: $',''));
    expect(displayedItemTotal).toBeCloseTo(itemTotal, 2);

    const taxText = await page.locator('.summary_tax_label').textContent();
    const tax = parseFloat((taxText || '').replace('Tax: $',''));
    const displayedTotalText = await page.locator('.summary_total_label').textContent();
    const displayedTotal = parseFloat((displayedTotalText || '').replace('Total: $',''));
    expect(displayedTotal).toBeCloseTo(displayedItemTotal + tax, 2);

    await page.click('#finish');
    await expect(page.locator('.complete-header')).toContainText('THANK YOU FOR YOUR ORDER');
  });
});
