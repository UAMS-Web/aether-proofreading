import assert from 'node:assert/strict'
import test from 'node:test'
import { chromium } from 'playwright'

test('only the opted-in Bard field requests the local checker, and text stays in the browser', { timeout: 120000 }, async () => {
    const entry = new URL(process.env.PROOFREADING_TEST_ENTRY)
    assert.ok(['localhost', '127.0.0.1', '[::1]'].includes(entry.hostname), 'Use a disposable local host')
    const checkUamsControls = process.env.PROOFREADING_TEST_UAMS === '1'
    const browser = await chromium.launch({ channel: process.env.PROOFREADING_TEST_CHANNEL })
    const context = await browser.newContext()
    try {
        const page = await context.newPage()
        page.setDefaultTimeout(15_000)
        await page.goto(new URL('/cp/auth/login', entry).href)
        await page.locator('input[type=email], input[name=email]').first().fill(process.env.PROOFREADING_TEST_EMAIL)
        await page.locator('input[type=password]').fill(process.env.PROOFREADING_TEST_PASSWORD)
        await page.locator('button[type=submit]').first().click()
        await page.waitForURL(url => !url.pathname.includes('login'))
        const isHarperAsset = url => /\/harper[_-]/.test(url.pathname)
        const harperAssetRequests = []
        page.on('request', request => {
            const url = new URL(request.url())
            if (isHarperAsset(url)) harperAssetRequests.push(url.pathname)
        })
        const response = await page.goto(entry.href)
        assert.equal(response.status(), 200)
        if (checkUamsControls) {
            const policy = response.headers()['content-security-policy-report-only']
            assert.ok(policy?.split(';').some(directive => /^worker-src 'self'(?: |$)/.test(directive.trim())))
        }

        const fields = page.locator('.tiptap[contenteditable=true]')
        await fields.nth(1).waitFor()
        assert.equal(await fields.count(), 2)
        const panel = page.locator('section.aether-proofreading')
        assert.equal(await panel.count(), 1)

        const requests = []
        await context.route('**/*', route => {
            const request = route.request()
            const url = new URL(request.url())
            requests.push({ url, body: request.postData(), method: request.method() })
            if (url.origin !== entry.origin) return route.abort()
            return route.continue()
        })

        await fields.nth(1).fill('The unchecked sentinel is is green.')
        // Wait beyond the debounce to make a mistaken opt-in visible.
        await page.waitForTimeout(800)
        assert.equal(await panel.innerText(), 'broken on purpose')
        assert.deepEqual(harperAssetRequests, [])

        await fields.first().fill('The checked sentinel is is green.')
        await panel.locator('li').filter({ hasText: 'is is' }).first().waitFor()
        const assets = requests.filter(({ url }) => isHarperAsset(url))
        assert.ok(assets.some(({ url }) => url.pathname.endsWith('.wasm')))
        assert.ok(assets.every(({ url, method }) => method === 'GET' && url.pathname.startsWith('/vendor/aether-proofreading/')))
        await fields.first().fill('The grass is green.')
        await panel.getByText('Proofreading found no suggestions.').waitFor()
        assert.ok(requests.every(({ url, body }) => url.origin === entry.origin && !/sentinel/i.test(url.href + (body ?? ''))))
        assert.equal(await fields.first().innerText(), 'The grass is green.')

        if (checkUamsControls) {
            const snooze = page.getByRole('button', { name: 'Snooze', exact: true })
            if (await snooze.isVisible()) await snooze.click()
            await fields.first().click()
            await page.getByRole('button', { name: 'Attributes', exact: true }).first().click()
            const idField = page.locator('.portal-targets input:visible')
            assert.equal(await idField.count(), 1)
            await idField.fill('proofreading-format-check')
            await page.getByRole('button', { name: 'Apply', exact: true }).click()
            await fields.first().locator('p[id="proofreading-format-check"]').waitFor()
            assert.equal(await fields.first().innerText(), 'The grass is green.')
            await panel.getByText('Proofreading found no suggestions.').waitFor()
        }
    } finally {
        await context.close()
        await browser.close()
    }
})
