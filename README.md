# Aether Proofreading

Harper checks English spelling and grammar as an author types in a Bard field. Suggestions appear below the field. Authors keep control of the saved text.

## Requirements

PHP 8.4 or later and Statamic 6.43.2 or later.

## Installation

From your Statamic project, install the release with Composer:

```bash
composer require uams-web/aether-proofreading
```

For local development, [connect the checkout to a Statamic host](docs/DEVELOPMENT.md) and require its development version from that host:

```bash
composer require uams-web/aether-proofreading:@dev
```

## Enable a field

Add `aether_proofreading: true` to a Bard field in its blueprint. For example:

```yaml
-
  handle: introduction
  field:
    type: bard
    display: Introduction
    aether_proofreading: true
```

Proofreading is off by default. An enabled field loads the checker when it contains text. The dictionary and worker are served from the site's published add-on assets. The browser checks the text locally. Multiple enabled fields share the same worker. Authors correct findings by hand.

See the [wiki](https://github.com/UAMS-Web/aether-proofreading/wiki) for setup and troubleshooting.

## Development

Run `composer install`, then `npm ci`. Run `composer ci` and `npm run test:scripts` to check the package. The [submission checklist](docs/SUBMISSION.md) covers release and publication.
