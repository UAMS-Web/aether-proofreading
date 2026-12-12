import { LocalLinter, SuggestionKind } from 'harper.js'
import { binary } from 'harper.js/binary'

const linter = new LocalLinter({ binary })

function describe(lint) {
    const suggestions = lint.suggestions()
    try {
        const first = suggestions[0]
        let change = ''
        if (first) {
            const replacement = first.get_replacement_text()
            switch (first.kind()) {
                case SuggestionKind.Replace: change = `Try “${replacement}”.`; break
                case SuggestionKind.InsertAfter: change = `Add “${replacement}” after it.`; break
                case SuggestionKind.Remove: change = 'Remove this text.'; break
            }
        }
        return { excerpt: lint.get_problem_text(), message: [lint.message(), change].filter(Boolean).join(' ') }
    } finally {
        for (const suggestion of suggestions) suggestion.free()
    }
}

self.onmessage = async ({ data: { id, text } }) => {
    try {
        const lints = await linter.lint(text, { language: 'plaintext' })
        try {
            const findings = lints.map(describe)
            self.postMessage({ id, findings })
        } finally {
            for (const lint of lints) lint.free()
        }
    } catch {
        self.postMessage({ id, error: true })
    }
}
