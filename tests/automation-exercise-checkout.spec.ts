import { test, expect } from '@playwright/test';

test('add Blue Top to cart and reach signup at checkout', async ({ page }) => {
  // Block ad networks: vignette ads on this site intercept clicks
  await page.route(/googlesyndication|doubleclick|googleads|adservice/, route => route.abort());

  await page.goto('https://www.automationexercise.com/');

  const consentButton = page.getByRole('button', { name: 'Consent' });
  // isVisible() checks once without waiting, so it can run before the dialog renders.
  // Wait up to 5s for it instead.
  const consentShown = await consentButton
    .waitFor({ state: 'visible', timeout: 5000 })
    .then(() => true)
    .catch(() => false);

  if (consentShown) {
    await consentButton.click();
  } else {
    console.log('GDPR does not apply.');
  }

  await page.getByRole('link', { name: 'Products' }).click();
  const searchBar = page.getByPlaceholder('Search Product');
  // Assertions need () and await, otherwise they never run
  await expect(searchBar).toBeVisible();

  // Hovering shows an overlay that covers the original button; click the overlay's "Add to cart"
  const blueTopCard = page.locator('.product-image-wrapper')
    .filter({ has: page.locator('[data-product-id="1"]') });
  await blueTopCard.hover();
  await blueTopCard.locator('div.overlay-content a[data-product-id="1"]').click();

  const modalHeading = page.getByRole('heading', { name: 'Added!' });
  await expect(modalHeading).toBeVisible();

  // "Continue Shopping" is a button, not a link
  await page.getByRole('button', { name: 'Continue Shopping' }).click();
  await page.getByRole('link', { name: 'Cart' }).click();
  await page.getByText('Proceed To Checkout').click();
  // The checkout modal link reads "Register / Login"
  await page.getByRole('link', { name: 'Register / Login' }).click();

  const signupHeading = page.getByRole('heading', { name: 'New User Signup!' });
  await expect(signupHeading).toBeVisible();
});
