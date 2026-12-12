## Nothing appears below the field

Check that the field is editable and its blueprint sets `aether_proofreading: true` as a YAML boolean. Add a sentence to run the check. Empty fields show no message.

## Proofreading is unavailable

Open the entry again and retry. If the problem continues, verify the add-on assets were published by running `php artisan vendor:publish --tag=aether-proofreading --force` from the Statamic project. Check the browser console for a failed worker or WebAssembly load.

## No suggestions appear for a sentence

Try the known repeated-word example in the [walkthrough](Walkthrough.md). Harper checks English and may leave some wording alone.
