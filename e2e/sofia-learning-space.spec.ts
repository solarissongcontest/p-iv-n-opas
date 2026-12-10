import { test, expect } from "@playwright/test";
import { expectNoHorizontalOverflow } from "./helpers";

test("Sofia's separate learning space supports review, practice and persistent exam drafts", async ({
  page,
}) => {
  // Real local profile session; only progress storage is mocked. No production records are accessed.
  let cloud = { attempts: [], drafts: [], reviewed: [] };
  await page.route("**/api/sofia-progress", async (route) => {
    if (route.request().method() === "POST") cloud = route.request().postDataJSON();
    await route.fulfill({ status: 200, json: { state: cloud } });
  });
  const nav = () =>
    page.getByRole("navigation", { name: /oppilasnavigaatio/i }).filter({ visible: true });
  await page.goto("/today");
  const code = process.env.SOFIA_DEVICE_SETUP_CODE;
  if (!code) throw new Error("SOFIA_DEVICE_SETUP_CODE must be configured for this local test");
  await page.getByLabel("Käyttäjänimi").fill("Sofia");
  await page.getByRole("button", { name: "Jatka", exact: true }).click();
  await page.getByLabel(/Laitteen käyttöönottoavain/).fill(code);
  await page.getByRole("button", { name: "Jatka", exact: true }).click();
  await expect(page.getByRole("heading", { name: "Hei, Sofia!" })).toBeVisible();
  await expect(page.locator(".student-app")).toBeVisible();
  await nav().getByRole("button", { name: "Kertaa", exact: true }).click();
  await expect(page.getByRole("heading", { name: "Kertaa", exact: true })).toBeVisible();
  await page.getByRole("button", { name: "Merkitse kerratuksi" }).first().click();
  await expect(page.getByRole("button", { name: "Kerrattu ✓" }).first()).toBeVisible();
  await nav().getByRole("button", { name: "Harjoittele", exact: true }).click();
  await page.getByRole("button", { name: "Aloita harjoittelu" }).click();
  await page.getByLabel("Kirjoita oikea muoto").fill("tarkoituksella väärä vastaus");
  await page.getByRole("button", { name: "Tarkista vastaus" }).click();
  await expect(page.getByText("Harjoitellaan vielä.", { exact: true })).toBeVisible();
  await expect(page.getByText("Mikä muuttui?", { exact: true })).toBeVisible();
  await expect(page.getByText("Miksi näin?", { exact: true })).toBeVisible();
  await expect(page.getByText("Muista seuraavalla kerralla", { exact: true })).toBeVisible();
  await expect(page.getByText("Vertaa omaa vastaustasi malliin")).toBeVisible();
  await page.getByRole("button", { name: "Yritä uudelleen", exact: true }).click();
  await expect(page.getByLabel("Kirjoita oikea muoto")).toBeEditable();
  await nav().getByRole("button", { name: "Kokeet", exact: true }).click();
  await page.getByRole("button", { name: "Aloita koe", exact: true }).click();
  await page.locator("#e1-0").fill("koulukirja");
  await page.reload();
  await expect(page.getByRole("heading", { name: "Hei, Sofia!" })).toBeVisible();
  await nav().getByRole("button", { name: "Kokeet", exact: true }).click();
  await page.getByRole("button", { name: "Jatka keskeneräistä koetta" }).click();
  await expect(page.locator("#e1-0")).toHaveValue("koulukirja");
  await expect(page.getByText("Miksi näin?", { exact: true })).toHaveCount(0);
  await page.locator(".student-exam-nav").getByRole("button", { name: "6", exact: true }).click();
  await page.getByRole("radio", { name: "Vanhemman äitiä", exact: true }).first().check();
  await page.locator(".student-exam-nav").getByRole("button", { name: "8", exact: true }).click();
  await page.locator("#e8-0").fill("Viime viikolla Emma matkusti perheensä kanssa Etelä suomeen.");
  await page.getByRole("button", { name: "Palauta koe", exact: true }).click();
  await page.getByRole("button", { name: "Palauta koe", exact: true }).last().click();
  await expect(page.getByText("Miksi näin?", { exact: true }).first()).toBeVisible();
  await page.locator(".student-exam-nav").getByRole("button", { name: "8", exact: true }).click();
  await expect(page.getByText("Korjattu malliteksti", { exact: true })).toBeVisible();
  await expect(page.getByText("Harjoituskokeen arvosana", { exact: true })).toBeVisible();
  await expect(page.getByText("Ei vielä läpi · Läpäisyraja 25/100 pistettä.")).toBeVisible();
  await expect(page.getByText("Vertaa omaa vastaustasi malliin", { exact: true })).toBeVisible();
  await expect(page.getByText("✗ 0/1 p. · Alueen yhdysmerkki")).toBeVisible();
  await page.getByRole("button", { name: "Harjoittele virheelliset kohdat uudelleen" }).click();
  await page
    .getByLabel("Korjaa: Etelä suomeen — kirjoita alueen nimi yhdysmerkillä.")
    .fill("Etelä-Suomeen");
  await page.getByRole("button", { name: "Tarkista katkelma" }).first().click();
  await expect(page.getByText("Oikein! Hyvin korjattu.")).toBeVisible();
  await expectNoHorizontalOverflow(page);
  await page.goto("/los");
  await expect(page.getByRole("heading", { name: "Hei, Sofia!" })).toBeVisible();
  await expect(page.locator(".student-app")).toBeVisible();
  await expectNoHorizontalOverflow(page);
});
