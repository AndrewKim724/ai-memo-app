import { expect, test } from '@playwright/test'

const UNIQUE = Date.now().toString(36)
const MEMO_TITLE = `E2E 테스트 ${UNIQUE}`
const MEMO_TITLE_EDITED = `수정됨 ${UNIQUE}`

test.describe.serial('메모 CRUD', () => {
  test('메모 목록을 Supabase에서 불러온다', async ({ page }) => {
    await page.goto('/')
    await expect(page.getByText('프로젝트 회의 준비')).toBeVisible()
    await expect(page.getByText('React 18 새로운 기능 학습')).toBeVisible()
  })

  test('새 메모를 생성한다', async ({ page }) => {
    await page.goto('/')

    await page.getByRole('button', { name: '새 메모' }).click()
    await expect(page.getByText('새 메모 작성')).toBeVisible()

    await page.getByLabel('제목 *').fill(MEMO_TITLE)
    await page.locator('.w-md-editor-text-input').fill('E2E 테스트용 메모 내용입니다. 충분한 길이의 텍스트.')

    await page.getByRole('button', { name: '저장하기' }).click()

    await expect(page.getByText(MEMO_TITLE)).toBeVisible({
      timeout: 10000,
    })
  })

  test('메모를 수정한다', async ({ page }) => {
    await page.goto('/')

    await expect(page.getByText(MEMO_TITLE)).toBeVisible({ timeout: 10000 })

    const card = page.locator('[class*="bg-white"]', {
      hasText: MEMO_TITLE,
    })
    await card.getByRole('button', { name: '편집' }).click()

    await expect(page.getByText('메모 편집')).toBeVisible()

    await page.getByLabel('제목 *').clear()
    await page.getByLabel('제목 *').fill(MEMO_TITLE_EDITED)

    await page.getByRole('button', { name: '수정하기' }).click()

    await expect(page.getByText(MEMO_TITLE_EDITED)).toBeVisible({
      timeout: 10000,
    })
  })

  test('메모를 삭제한다', async ({ page }) => {
    await page.goto('/')

    await expect(page.getByText(MEMO_TITLE_EDITED)).toBeVisible({
      timeout: 10000,
    })

    const card = page.locator('[class*="bg-white"]', {
      hasText: MEMO_TITLE_EDITED,
    })
    page.on('dialog', dialog => dialog.accept())
    await card.getByRole('button', { name: '삭제' }).click()

    await expect(page.getByText(MEMO_TITLE_EDITED)).not.toBeVisible({
      timeout: 10000,
    })
  })
})
