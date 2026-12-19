import { expect, type Locator, type Page, test } from '@playwright/test';
import { LONG_NAMES } from './long-names.ts';

const cityButton = (page: Page, city: string) => page.getByRole('button', { name: new RegExp(`^${city}`) });
const courts = (page: Page) => page.getByRole('list', { name: 'Quadras' }).getByRole('listitem');
const title = (page: Page, name: string) => page.getByRole('heading', { level: 1, name });
const tab = (page: Page, name: string) =>
  page.getByRole('navigation', { name: 'Navegação principal' }).getByRole('link', { name });

const chooseCity = async (page: Page, from: string, to: string) => {
  await cityButton(page, from).click();
  await page.getByRole('dialog', { name: 'Escolher cidade' }).getByRole('button', { name: to }).click();
  await expect(cityButton(page, to)).toBeVisible();
};

/** How many pixels the element, the page by default, scrolls sideways. */
const sidewaysScroll = (page: Page, element: Locator = page.locator('html')) =>
  element.evaluate(async (node) => {
    await document.fonts.ready;
    return node.scrollWidth - node.clientWidth;
  });

test('FND-02.13 sem rolagem horizontal em 360, 390 e 1280 px', async ({ page }, { project }) => {
  await page.goto('/');
  await expect(courts(page)).toHaveCount(5);
  expect(`${await page.evaluate(() => window.innerWidth)}px`).toBe(project.name);
  expect(await sidewaysScroll(page)).toBe(0);

  await cityButton(page, 'São Mateus do Sul').click();
  const sheet = page.getByRole('dialog', { name: 'Escolher cidade' });
  await expect(sheet.getByRole('listitem')).toHaveCount(10);
  expect(await sidewaysScroll(page)).toBe(0);
  expect(await sidewaysScroll(page, sheet)).toBe(0);
  expect(await sidewaysScroll(page, sheet.getByRole('list').locator('..'))).toBe(0);
  await sheet.getByRole('button', { name: 'Fechar' }).click();

  await chooseCity(page, 'São Mateus do Sul', 'Mallet');
  await expect(page.getByText('Ainda não há quadras cadastradas em Mallet.')).toBeVisible();
  expect(await sidewaysScroll(page)).toBe(0);

  await chooseCity(page, 'Mallet', LONG_NAMES.city);
  await expect(courts(page)).toHaveCount(LONG_NAMES.courts.length);
  expect(await sidewaysScroll(page)).toBe(0);

  for (const section of ['Início', 'Contratar', 'Ranking', 'Jogos', 'Perfil']) {
    await tab(page, section).click();
    await expect(title(page, section)).toBeVisible();
    expect(await sidewaysScroll(page), section).toBe(0);
  }

  await page.goto('/nao-existe');
  await expect(title(page, 'Página não encontrada')).toBeVisible();
  expect(await sidewaysScroll(page)).toBe(0);
});

test('FND-06.5 recarregar e voltar mostram a aba do endereço', async ({ page }) => {
  const expectTab = async (name: string, path: string) => {
    await expect(page).toHaveURL(path);
    await expect(title(page, name)).toBeVisible();
    await expect(page.locator('[aria-current="page"]')).toHaveText([name]);
  };

  await page.goto('/quadras');
  await tab(page, 'Ranking').click();
  await expectTab('Ranking', '/ranking');
  await tab(page, 'Jogos').click();
  await expectTab('Jogos', '/jogos');

  await page.reload();
  await expectTab('Jogos', '/jogos');

  await page.goBack();
  await expectTab('Ranking', '/ranking');
  await page.goBack();
  await expectTab('Quadras', '/quadras');
});

/** Where the text itself is drawn, which can be outside the element that holds it. */
const textBox = (text: Locator) =>
  text.evaluate(async (node) => {
    await document.fonts.ready;
    const range = document.createRange();
    range.selectNodeContents(node);
    return range.getBoundingClientRect().toJSON() as DOMRect;
  });

test('FND-08.3 nome de 80 caracteres não corta preço nem tipo', async ({ page }) => {
  await page.goto('/quadras');
  await chooseCity(page, 'São Mateus do Sul', LONG_NAMES.city);

  for (const { name, court_type } of LONG_NAMES.courts) {
    expect(name).toHaveLength(80);
    const card = page.getByRole('button', { name });
    const texts = [
      card.getByText(name, { exact: true }),
      card.getByText(court_type === 'futsal' ? 'Futsal' : 'Society', { exact: true }),
      card.getByText('R$ 12.345,00/h', { exact: true }),
    ];
    await card.evaluate((node) => node.scrollIntoView({ block: 'center' }));

    const cardBox = await card.evaluate((node) => node.getBoundingClientRect().toJSON() as DOMRect);
    const boxes: DOMRect[] = [];
    for (const text of texts) {
      // All of it on the screen, cut neither by the card nor by the window.
      await expect(text).toBeInViewport({ ratio: 1 });
      const box = await textBox(text);
      expect(box.left).toBeGreaterThanOrEqual(cardBox.left);
      expect(box.right).toBeLessThanOrEqual(cardBox.right);
      expect(box.top).toBeGreaterThanOrEqual(cardBox.top);
      expect(box.bottom).toBeLessThanOrEqual(cardBox.bottom);
      boxes.push(box);
    }

    const [nameBox, typeBox, priceBox] = boxes as [DOMRect, DOMRect, DOMRect];
    expect(nameBox.bottom).toBeLessThanOrEqual(Math.min(typeBox.top, priceBox.top));
    expect(typeBox.right <= priceBox.left || typeBox.bottom <= priceBox.top).toBe(true);
  }
});
