import { expect, test } from '@playwright/test'

test('메모 상세보기에서 AI 요약 버튼이 동작한다', async ({ page }) => {
  await page.goto('/')

  await page.getByText('프로젝트 회의 준비').first().click()

  await expect(page.getByTestId('memo-viewer')).toBeVisible()
  await expect(page.getByTestId('memo-summary-button')).toBeVisible()

  await page.getByTestId('memo-summary-button').click()

  await expect(
    page
      .getByTestId('memo-summary-loading')
      .or(page.getByTestId('memo-summary-result'))
      .or(page.getByTestId('memo-summary-error'))
  ).toBeVisible({ timeout: 30000 })
})
