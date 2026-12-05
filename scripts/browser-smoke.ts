import assert from "node:assert/strict";
import { chromium } from "playwright";

const baseUrl = process.env.BASE_URL ?? "http://127.0.0.1:4051";
const executablePath = process.env.CHROME_EXECUTABLE ?? "/usr/bin/google-chrome";
const runTag = Date.now().toString().slice(-5);
const systemName = `Smoke Atlas System ${runTag}`;
const activityName = `Smoke Atlas activity ${runTag}`;
const requestLabel = `DEMO-SUBJECT-SMOKE-${runTag}`;
const piaName = `Smoke Atlas PIA ${runTag}`;
const vendorName = `Smoke Atlas vendor ${runTag}`;
const consentCategoryName = `Smoke research ${runTag}`;

async function main() {
  const browser = await chromium.launch({
    headless: true,
    executablePath,
    args: ["--no-sandbox", "--disable-dev-shm-usage"],
  });
  const page = await browser.newPage({ viewport: { width: 1440, height: 1000 } });
  const pageErrors: string[] = [];
  page.on("pageerror", (error) => pageErrors.push(error.message));

  try {
    const response = await page.goto(baseUrl, { waitUntil: "networkidle" });
    assert.equal(response?.status(), 200, "dashboard should respond with HTTP 200");
    await page.getByRole("heading", { name: "Good morning, Alex" }).waitFor();

    await page.getByRole("button", { name: "Data inventory" }).click();
    await page.getByRole("heading", { name: "Data inventory" }).waitFor();
    assert.ok(await page.getByText("Northstar CRM").count(), "inventory contains seeded systems");
    const search = page.getByRole("textbox", { name: "Search this view" });
    await search.fill("Northstar CRM");
    await page.locator("tbody tr").filter({ hasText: "Northstar CRM" }).waitFor();
    assert.equal(await page.locator("tbody tr").count(), 1, "global search filters inventory rows");
    await search.fill("");

    await page.getByRole("button", { name: /Add system/ }).click();
    let modal = page.locator(".modal");
    await modal.locator('input[name="name"]').fill(systemName);
    await modal.locator('input[name="owner"]').fill("Demo QA");
    await modal.locator('input[name="businessUnit"]').fill("Quality");
    await modal.locator('input[name="region"]').fill("Demo region");
    await modal.locator('input[name="dataCategories"]').fill("Synthetic signals");
    await modal.locator('input[name="purpose"]').fill("Browser smoke fixture");
    await modal.locator('select[name="legalBasis"]').selectOption("Consent");
    await modal.getByRole("button", { name: "Add record" }).click();
    await page.getByText(systemName, { exact: true }).waitFor();
    let systemRow = page.locator("tr").filter({ hasText: systemName });
    await systemRow.getByRole("button", { name: `Edit ${systemName}` }).click();
    modal = page.locator(".modal");
    await modal.locator('input[name="owner"]').fill("Demo QA Updated");
    await modal.getByRole("button", { name: "Save changes" }).click();
    systemRow = page.locator("tr").filter({ hasText: systemName });
    await systemRow.getByText("Demo QA Updated").waitFor();

    await page.getByRole("button", { name: "Processing activities" }).click();
    await page.getByRole("heading", { name: "Processing activities" }).waitFor();
    await page.getByRole("button", { name: /Add activity/ }).click();
    modal = page.locator(".modal");
    await modal.locator('input[name="name"]').fill(activityName);
    await modal.locator('input[name="owner"]').fill("Demo QA");
    await modal.locator('input[name="system"]').fill(systemName);
    await modal.locator('input[name="retention"]').fill("Demo period");
    await modal.locator('input[name="dataCategories"]').fill("Synthetic signals");
    await modal.locator('input[name="purpose"]').fill("Browser smoke fixture");
    await modal.locator('select[name="legalBasis"]').selectOption("Consent");
    await modal.locator('input[name="transfer"]').fill("Local demo only");
    await modal.getByRole("button", { name: "Add record" }).click();
    await page.getByText(activityName, { exact: true }).waitFor();
    const activityRow = page.locator("tr").filter({ hasText: activityName });
    await activityRow.getByRole("button", { name: `Edit ${activityName}` }).click();
    modal = page.locator(".modal");
    await modal.locator('input[name="purpose"]').fill("Updated smoke-test purpose");
    await modal.getByRole("button", { name: "Save changes" }).click();
    await page.locator("tr").filter({ hasText: activityName }).getByText("Updated smoke-test purpose").waitFor();

    await page.getByRole("button", { name: /Privacy requests/ }).click();
    await page.getByRole("heading", { name: "Privacy requests" }).waitFor();
    await page.getByRole("button", { name: "Log demo request" }).click();
    modal = page.locator(".modal");
    await modal.locator('select[name="type"]').selectOption("Delete");
    await modal.locator('input[name="subjectLabel"]').fill(requestLabel);
    await modal.getByRole("button", { name: "Log demo request" }).click();
    let requestRow = page.locator("tr").filter({ hasText: requestLabel });
    await requestRow.waitFor();
    await requestRow.getByRole("button", { name: "Process" }).click();
    modal = page.locator(".modal");
    for (let index = 0; index < 4; index += 1) {
      await modal.locator(".checklist-row").nth(index).click();
    }
    await modal.locator(".status-field select").selectOption("Completed");
    await modal.getByRole("button", { name: "Save progress" }).click();
    requestRow = page.locator("tr").filter({ hasText: requestLabel });
    await requestRow.getByText("Completed").waitFor();

    await page.getByRole("button", { name: "Assessments" }).click();
    await page.getByRole("heading", { name: "Assessments" }).waitFor();
    await page.getByRole("button", { name: "New PIA" }).click();
    modal = page.locator(".modal");
    await modal.locator('input[name="name"]').fill(piaName);
    await modal.locator('input[name="owner"]').fill("Demo QA");
    await modal.locator('textarea[name="description"]').fill("Fictional PIA browser fixture.");
    await modal.getByRole("button", { name: "Create assessment" }).click();
    let piaCard = page.locator(".assessment-card").filter({ hasText: piaName });
    await piaCard.waitFor();
    await piaCard.getByRole("button", { name: "Edit review" }).click();
    modal = page.locator(".modal");
    await modal.locator('select[name="status"]').selectOption("In review");
    await modal.locator('textarea[name="description"]').fill("Updated fictional PIA smoke fixture.");
    await modal.getByRole("button", { name: "Save assessment" }).click();
    piaCard = page.locator(".assessment-card").filter({ hasText: piaName });
    await piaCard.getByText("In review").waitFor();

    await page.getByRole("button", { name: "Vendor assessment" }).click();
    modal = page.locator(".modal");
    await modal.locator('input[name="name"]').fill(vendorName);
    await modal.locator('input[name="owner"]').fill("Demo QA");
    await modal.locator('textarea[name="description"]').fill("No real vendor is connected.");
    await modal.getByRole("button", { name: "Create assessment" }).click();
    let vendorCard = page.locator(".assessment-card").filter({ hasText: vendorName });
    await vendorCard.waitFor();
    await vendorCard.getByRole("button", { name: "Edit review" }).click();
    modal = page.locator(".modal");
    await modal.locator('select[name="risk"]').selectOption("Low");
    await modal.getByRole("button", { name: "Save assessment" }).click();
    vendorCard = page.locator(".assessment-card").filter({ hasText: vendorName });
    await vendorCard.getByText("Low risk").waitFor();

    await page.getByRole("button", { name: "Consent center" }).click();
    await page.getByRole("heading", { name: "Consent center", exact: true }).waitFor();
    await page.getByRole("button", { name: /^Analytics: (enabled|disabled)$/ }).click();
    await page.getByRole("button", { name: "Save preferences" }).click();
    await page.locator(".consent-history-row").first().getByText("Preferences saved").waitFor();
    await page.getByRole("button", { name: "Add category" }).click();
    modal = page.locator(".modal");
    await modal.locator('input[name="name"]').fill(consentCategoryName);
    await modal.locator('textarea[name="description"]').fill("Synthetic browser smoke category.");
    await modal.getByRole("button", { name: "Add category" }).click();
    await page.getByText(consentCategoryName, { exact: true }).waitFor();

    await page.getByRole("button", { name: "Policies" }).click();
    await page.getByRole("heading", { name: "Policies" }).waitFor();
    await page.getByRole("button", { name: "Acknowledge" }).first().click();
    await page.getByRole("button", { name: "Undo demo ack" }).waitFor();

    await page.getByRole("button", { name: "Audit history" }).click();
    await page.getByRole("heading", { name: "Audit history" }).waitFor();
    await page.getByText("Updated privacy request").first().waitFor();

    await page.getByRole("button", { name: "Overview" }).click();
    await page.getByRole("heading", { name: "Good morning, Alex" }).waitFor();
    await page.reload({ waitUntil: "networkidle" });
    await page.getByRole("heading", { name: "Good morning, Alex" }).waitFor();
    await page.getByRole("button", { name: "Data inventory" }).click();
    await page.locator("tr").filter({ hasText: systemName }).getByText("Demo QA Updated").waitFor();
    await page.getByRole("button", { name: /Privacy requests/ }).click();
    await page.locator("tr").filter({ hasText: requestLabel }).getByText("Completed").waitFor();
    await page.getByRole("button", { name: "Consent center" }).click();
    await page.getByText(consentCategoryName, { exact: true }).waitFor();
    await page.getByRole("button", { name: "Assessments" }).click();
    await page.locator(".assessment-card").filter({ hasText: piaName }).getByText("In review").waitFor();
    assert.deepEqual(pageErrors, [], "browser should not report uncaught page errors");
    console.log("Browser smoke passed: all views, inventory create/edit, DSAR checklist/status, PIA/vendor create/edit, consent configuration/history, policy acknowledgment, audit history, and reload persistence.");
  } finally {
    await browser.close();
  }
}

main().catch((error: unknown) => {
  console.error(error);
  process.exitCode = 1;
});
