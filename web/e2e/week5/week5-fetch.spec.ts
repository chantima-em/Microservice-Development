import { expect, test } from '@playwright/test';

test('โหลดข้อมูลสินค้าจำลองสำเร็จเมื่อกดปุ่ม', async ({ page }) => {
    await page.goto('/week5');
    await page.getByRole('button', { name: 'โหลดข้อมูลจำลอง' }).click();

    const result = page.locator('#catalog-result');
    await expect(result).toContainText('สมุด');
    await expect(result).toContainText('12900 สตางค์');
    await expect(result).toContainText('ปากกา');
    await expect(result).toContainText('2500 สตางค์');
});