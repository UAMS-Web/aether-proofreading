# Aether Proofreading

Grammar and spell checking for Statamic Bard fields, run in the browser with [Harper](https://writewithharper.com/). The add-on is at the start of its life: this repository holds the set-up from the add-on template and no feature yet (`UAMS-Web/aether-proofreading#1`).

## Requirements

PHP 8.4 or later and Statamic 6.35 or later, matching `composer.json`.

## Installation

```bash
composer require uams-web/aether-proofreading
```

## Development

[`docs/DEVELOPMENT.md`](docs/DEVELOPMENT.md) covers developing against a host application, and [`docs/SUBMISSION.md`](docs/SUBMISSION.md) the Packagist and Marketplace checklist. `composer ci` runs the add-on's own gate.
