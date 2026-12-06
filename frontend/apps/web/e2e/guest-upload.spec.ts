import path from "node:path";
import { expect, test } from "@playwright/test";

const RESUME_PDF = path.resolve(
  __dirname,
  "../../../../Real_Resumes/Resume.pdf",
);

test("guest uploads a resume PDF and lands in the workspace", async ({
  page,
}) => {
  await page.goto("/");
  await expect(page).toHaveURL(/\/$/);

  await page.locator('input[type="file"]').setInputFiles(RESUME_PDF);

  await expect(page).toHaveURL(/\/workspace$/, { timeout: 120_000 });

  await expect(
    page.getByRole("button", { name: "Resume.tex", exact: true }),
  ).toBeVisible();
  await expect(page.getByText("document.tex")).toHaveCount(0);
});
