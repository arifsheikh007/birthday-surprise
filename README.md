# A Little Birthday Magic

A mobile-friendly birthday surprise made with HTML, CSS, and vanilla JavaScript.

## Birthday flow

1. A pastel birthday welcome screen with a replay option.
2. A little wish moment.
3. The birthday person taps **Blow out candles**.
4. Once the flames are out, she can swipe a finger from the top of the cake to the bottom to cut it. A **Cut the cake** button is also available as an accessible fallback.
5. The birthday reveal appears, followed by an envelope.
6. Opening the envelope reveals the wrapped gift. The existing proposal scene, couple hug, and love letter remain in the same order and with the same message.
7. A single photo slot appears near the end.

## Personalize

Open the page and select **Personalize** to change the name, opening note, love-letter heading/message, signature, and the one photo. You can use an image URL or upload one image. A local upload is stored in this browser; use a hosted HTTPS image URL if the photo must appear for someone opening a shared link.

You can also edit `config.js` directly. The photo array intentionally contains exactly one item.

## Run locally

Keep these files together in one folder and open `index.html` in a modern browser:

- `index.html`
- `style.css`
- `script.js`
- `config.js`
- `anime-couple.webp`

No build tools or dependencies are required. The background birthday melody starts only after the visitor taps the music control.

## Mobile interaction

The cake uses Pointer Events, so the downward cut gesture works with a finger on touchscreens and with a mouse on desktop. The fallback button also lets keyboard users complete the step.
