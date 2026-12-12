## Bard field setting

| Setting | Values | Default | Effect |
| --- | --- | --- | --- |
| `aether_proofreading` | `true` or `false` | `false` | Enables English spelling and grammar suggestions on an editable Bard field. |

```yaml
-
  handle: introduction
  field:
    type: bard
    display: Introduction
    aether_proofreading: true
```

## What the editor shows

- Suggestions appear below the field after a short pause in typing.
- “Proofreading found no suggestions.” means the check finished with no findings.
- “Proofreading is unavailable. You can keep editing.” means the checker could not finish.

The browser loads Harper's worker and WebAssembly from the site's published add-on assets when an enabled field contains text. Enabled fields on the page share one worker. Proofreading sends no field text to a server.
