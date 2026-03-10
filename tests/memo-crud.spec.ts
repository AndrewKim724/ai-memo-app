import { expect, test } from '@playwright/test'

test.describe('메모 CRUD', () => {
  test('메모 목록을 Supabase에서 불러온다', async ({ page }) => {
    await page.goto('/')
    await expect(page.getByText('프로젝트 회의 준비')).toBeVisible()
    await expect(page.getByText('React 18 새로운 기능 학습')).toBeVisible()
  })

  test('새 메모를 생성한다', async ({ page }) => {
    await page.goto('/')

    await page.getByRole('button', { name: '새 메모' }).click()
    await expect(page.getByText('새 메모 작성')).toBeVisible()

    await page.getByLabel('제목 *').fill('Playwright 테스트 메모')
    await page.locator('.w-md-editor-text-input').fill('E2E 테스트용 메모 내용입니다.')

    await page.getByRole('button', { name: '저장하기' }).click()

    await expect(page.getByText('Playwright 테스트 메모')).toBeVisible({
      timeout: 10000,
    })
  })

  test('메모를 수정한다', async ({ page }) => {
    await page.goto('/')

    await expect(page.getByText('Playwright 테스트 메모')).toBeVisible({
      timeout: 10000,
    })

    const card = page.locator('[class*="bg-white"]', {
      hasText: 'Playwright 테스트 메모',
    })
    await card.getByRole('button', { name: '편집' }).click()

    await expect(page.getByText('메모 편집')).toBeVisible()

    await page.getByLabel('제목 *').clear()
    await page.getByLabel('제목 *').fill('수정된 테스트 메모')

    await page.getByRole('button', { name: '수정하기' }).click()

    await expect(page.getByText('수정된 테스트 메모')).toBeVisible({
      timeout: 10000,
    })
  })

  test('메모를 삭제한다', async ({ page }) => {
    await page.goto('/')

    await expect(page.getByText('수정된 테스트 메모')).toBeVisible({
      timeout: 10000,
    })

    const card = page.locator('[class*="bg-white"]', {
      hasText: '수정된 테스트 메모',
    })
    page.on('dialog', dialog => dialog.accept())
    await card.getByRole('button', { name: '삭제' }).click()

    await expect(page.getByText('수정된 테스트 메모')).not.toBeVisible({
      timeout: 10000,
    })
  })
})
