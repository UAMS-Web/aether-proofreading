import { afterEach, describe, expect, it, vi } from 'vitest'
import { proofreadingExtension } from '../resources/js/proofreading.js'

describe('Bard proofreading opt-in', () => {
    it.each([{}, { aether_proofreading: false }, { aether_proofreading: 'false' }])('leaves an unselected Bard field alone', config => {
        expect(proofreadingExtension({ bard: { config } })).toEqual([])
    })

    it('leaves read-only content alone even when proofreading is enabled', () => {
        expect(proofreadingExtension({ bard: { config: { aether_proofreading: true }, readOnly: true } })).toEqual([])
    })

    it('adds a view plugin through the editor instance supplied by Bard', () => {
        const create = vi.fn(config => config)
        class Plugin {
            constructor(options) { this.options = options }
        }
        const extension = proofreadingExtension({
            bard: { config: { aether_proofreading: true } },
            tiptap: { core: { Extension: { create } }, pm: { state: { Plugin } } },
        })
        expect(extension.name).toBe('aetherProofreading')
        expect(extension.addProseMirrorPlugins()[0].options.view).toBeTypeOf('function')
    })
})

describe('the shared proofreading worker', () => {
    afterEach(() => {
        vi.unstubAllGlobals()
        vi.resetModules()
    })

    it('routes out-of-order answers back to the right field', async () => {
        const posted = []
        let instance
        vi.stubGlobal('Worker', class {
            constructor() { instance = this }
            postMessage(data) { posted.push(data) }
        })
        const { checkText } = await import('../resources/js/worker-client.js')
        const first = checkText('first field')
        const second = checkText('second field')
        expect(posted).toHaveLength(2)
        instance.onmessage({ data: { id: posted[1].id, findings: ['second finding'] } })
        instance.onmessage({ data: { id: posted[0].id, findings: ['first finding'] } })
        await expect(first).resolves.toEqual(['first finding'])
        await expect(second).resolves.toEqual(['second finding'])
    })
    it('keeps a replacement worker alive when the old worker reports another error', async () => {
        const instances = []
        vi.stubGlobal('Worker', class {
            constructor() { instances.push(this) }
            postMessage(data) { this.request = data }
            terminate() { this.stopped = true }
        })
        const { checkText } = await import('../resources/js/worker-client.js')
        const failed = checkText('before failure')
        instances[0].onerror()
        await expect(failed).rejects.toThrow('worker stopped')

        const retried = checkText('after failure')
        instances[0].onmessageerror()
        expect(instances[1].stopped).toBeUndefined()
        instances[1].onmessage({ data: { id: instances[1].request.id, findings: [] } })
        await expect(retried).resolves.toEqual([])
    })

})
