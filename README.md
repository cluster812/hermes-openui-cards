# OpenUI cards for Hermes Desktop

Lets your agent answer with live cards, charts, tables and forms inside a Hermes Desktop chat, using
[OpenUI](https://www.openui.com). Buttons and forms send their result back to the chat as an ordinary,
visible message.

Everything is included: OpenUI itself, its styles, and the skill that teaches the agent the syntax.
There is nothing else to install and no API key.

## Install

```bash
hermes plugins install cluster812/hermes-openui-cards --enable
```

Then restart Hermes Desktop.

## Use

Ask for something visual:

> Compare these three laptops as cards.

> Show a trip planning form with dates and a budget slider.

Cards draw in Hermes Desktop only. Other clients show the card's code.

## What it does on your computer

- Makes no network requests of its own. A card can show an image from a web address the agent wrote,
  which loads when the card is drawn.
- Sends a chat message only when you click a button or submit a form. Text starting with `/` is placed
  in the message box for you to send.
- Opens `http`, `https` and `mailto` links in your default browser or mail app when clicked.
- Keeps half-filled forms in memory until the app closes. Stores nothing on disk.
- Reads code blocks in the chat to find cards. Hermes has no plugin hook for code blocks, so the plugin
  watches the chat's page elements and draws the card in place of its code. A Hermes update that
  changes the chat's structure can stop cards from drawing; the code is then shown instead.

## Build

`desktop/plugin.js` is generated from `src/`. To rebuild it, with Node 20.11 or newer:

```bash
npm install
npm run build
```

## Licence

MIT. The bundled packages and their licences are listed in `THIRD_PARTY_NOTICES.txt`.
