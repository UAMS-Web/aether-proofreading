import { checkText } from './worker-client'

export function proofreadingExtension({ bard, tiptap }) {
    if (bard.config.aether_proofreading !== true || bard.readOnly) return []

    return tiptap.core.Extension.create({
        name: 'aetherProofreading',
        addProseMirrorPlugins() {
            return [new tiptap.pm.state.Plugin({ view: mountSuggestions })]
        },
    })
}

// The list sits outside the editable document. Suggestions never enter saved Bard content.
export function mountSuggestions(view) {
    const panel = document.createElement('section')
    panel.className = 'aether-proofreading'
    panel.setAttribute('aria-label', 'Proofreading')
    const status = document.createElement('p')
    status.setAttribute('role', 'status')
    const list = document.createElement('ul')
    panel.append(status, list)
    view.dom.after(panel)

    let timer
    let revision = 0

    function schedule(editor) {
        clearTimeout(timer)
        const request = ++revision
        list.replaceChildren()
        status.textContent = ''
        timer = setTimeout(async () => {
            const { doc } = editor.state
            const text = doc.textBetween(0, doc.content.size, '\n\n', ' ')
            if (!text.trim()) return
            try {
                const findings = await checkText(text)
                if (request !== revision) return
                status.textContent = findings.length
                    ? `Proofreading found ${findings.length} ${findings.length === 1 ? 'suggestion' : 'suggestions'}.`
                    : 'Proofreading found no suggestions.'
                for (const finding of findings) {
                    const item = document.createElement('li')
                    item.textContent = `“${finding.excerpt}” · ${finding.message}`
                    list.append(item)
                }
            } catch {
                if (request === revision) status.textContent = 'Proofreading is unavailable. You can keep editing.'
            }
        }, 500)
    }

    schedule(view)
    return {
        update(editor, previous) {
            if (!previous.doc.eq(editor.state.doc)) schedule(editor)
        },
        destroy() {
            clearTimeout(timer)
            revision++
            panel.remove()
        },
    }
}
