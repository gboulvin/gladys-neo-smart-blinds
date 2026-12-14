# Neo Smart Blinds

Neo Smart Blinds motorized blinds and shutters: open, close, position

An external integration for [Gladys Assistant](https://gladysassistant.com), built with the official SDK [`@gladysassistant/integration-sdk`](https://github.com/GladysAssistant/integration-sdk-js) (`^0.16.1`), from the [official JavaScript template](https://github.com/GladysAssistant/integration-template-js).

Controls Neo Smart Blinds blinds locally through the Neo Smart Controller HTTP API (open, close, stop, position). Note: the protocol follows the Home Assistant integration and has not been tested against real hardware by the author.

## Install

From Gladys: **Integrations** → external integrations store → **Neo Smart Blinds** → **Install**.

User documentation: [English](docs/en.md) · [Français](docs/fr.md) · [Deutsch](docs/de.md) · [Español](docs/es.md).

## Develop

```bash
npm install
npm test
npm run lint
npm run format:check
```

Edit in the browser: https://github.dev/gboulvin/gladys-neo-smart-blinds · Open in a codespace: https://codespaces.new/gboulvin/gladys-neo-smart-blinds

The Docker image is published by the **Release** workflow as `ghcr.io/gboulvin/gladys-neo-smart-blinds:1.0.0`. SDK reference: [SDK README](https://github.com/GladysAssistant/integration-sdk-js#readme). Manifest and release process: [template README](https://github.com/GladysAssistant/integration-template-js#readme).

## License

[Apache-2.0](https://www.apache.org/licenses/LICENSE-2.0)
