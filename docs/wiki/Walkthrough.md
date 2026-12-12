Follow [Installation (README)](https://github.com/UAMS-Web/aether-proofreading#installation) first. Use a test entry and a Bard field that you can edit.

1. In the entry's blueprint, add `aether_proofreading: true` to one Bard field. See [Reference](Reference.md) for an example.
2. Open the entry in the Control Panel and type `This is is a test.` in that field.
3. Wait for the suggestion list below the field. Harper should flag the repeated word.
4. Change the sentence to `This is a test.` The message below the field should say “Proofreading found no suggestions.”

Authors decide which suggestions to use and make corrections in the field.
