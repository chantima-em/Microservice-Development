import { expect, test } from "@playwright/test";

test.describe("Week 6 resource list", () => {
  test("แสดงรายการทรัพยากรครบ 3 รายการเมื่อโหลดข้อมูลสำเร็จ", async ({ page }) => {
    await page.goto("/week6");
    await page.getByRole("button", { name: "โหลดรายการ", exact: true }).click();

    const items = page.getByRole("listitem");
    await expect(items).toHaveCount(3);
    await expect(page.getByText("USB-C Adapter")).toBeVisible();
    await expect(page.getByText("HDMI Cable")).toBeVisible();
    await expect(page.getByText("Legacy Charger")).toBeVisible();
  });

  test("แสดงข้อความเมื่อรายการว่าง", async ({ page }) => {
    await page.route("**/week6/resources.json", (route) =>
      route.fulfill({
        status: 200,
        contentType: "application/json",
        body: "[]",
      }),
    );

    await page.goto("/week6");
    await page.getByRole("button", { name: "โหลดรายการ", exact: true }).click();

    await expect(page.getByText("ไม่มีรายการใน mock", { exact: true })).toBeVisible();
    await expect(page.getByRole("listitem")).toHaveCount(0);
  });

  test("แสดง error เมื่อเกิด HTTP 404", async ({ page }) => {
    await page.route("**/week6/resources.json", (route) =>
      route.fulfill({
        status: 404,
        contentType: "text/plain",
        body: "Not Found",
      }),
    );

    await page.goto("/week6");
    await page.getByRole("button", { name: "โหลดรายการ", exact: true }).click();

    await expect(page.getByRole("alert")).toContainText("HTTP error: 404");
    await expect(page.getByRole("listitem")).toHaveCount(0);
  });

  test("แสดง error เมื่อเครือข่ายล้มเหลว", async ({ page }) => {
    await page.route("**/week6/resources.json", (route) => route.abort());

    await page.goto("/week6");
    await page.getByRole("button", { name: "โหลดรายการ", exact: true }).click();

    await expect(page.getByRole("alert")).toContainText(
      "ไม่สามารถเชื่อมต่อหรืออ่าน JSON ได้",
    );
    await expect(page.getByRole("listitem")).toHaveCount(0);
  });

  test("ปฏิเสธข้อมูลที่ผิดรูปแบบและไม่ส่งให้ child component", async ({ page }) => {
    await page.route("**/week6/resources.json", (route) =>
      route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify([
          { id: "A", code: "P01", name: "Bad Item", isActive: "yes" },
        ]),
      }),
    );

    await page.goto("/week6");
    await page.getByRole("button", { name: "โหลดรายการ", exact: true }).click();

    await expect(page.getByRole("alert")).toContainText(
      "ข้อมูล JSON ไม่ตรงตามรูปแบบ Resource",
    );
    await expect(page.getByText("Bad Item")).toHaveCount(0);
    await expect(page.getByRole("listitem")).toHaveCount(0);
  });
});
