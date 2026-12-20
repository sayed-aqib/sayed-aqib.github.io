# Sayed Aqib — Portfolio

[Public site](https://sayed-aqib.github.io/) · [Source](https://github.com/sayed-aqib/sayed-aqib.github.io)

This static GitHub Pages site has no build step. Open `index.html` in a browser for a local preview.

- `index.html` contains the chapters, projects, experience and contact links.
- `styles.css` handles layout, typography, motion preferences and print styles.
- `main.js` adds the skippable petal intro, motion preference, portrait reveal, scroll effects, chapter tracking, opt-in audio, project filters, journey controls and call request calendar.
- `assets/` contains the images, audio, SVGs, fonts and font licenses. Keep this directory beside the three site files when deploying.

## Updating the portfolio

Motion follows the system preference by default. **Enable motion** turns on effects for this site without changing device settings. **Motion on** turns them off. The browser remembers the selection in `localStorage` under `aqib-motion` when available. Clicking, scrolling or pressing a key skips the intro. Links to interior sections bypass it automatically.

The new AI-generated hero artwork is in `assets/warrior.webp`. Its two aligned 768 × 1024 portraits share a single transparent image. Keep the masked version on the left and the unmasked one on the right when replacing it. The SVG reveal and the glow use these dimensions.

Use the existing project categories `nlp`, `ml` and `data` for the filters. Include a GitHub link only when there is a public repository for the project.

Call requests open a prefilled email draft. The site uses India time and offers dates from the next day, excluding Sundays. The available times are listed in `setupBooking` in `main.js`. Each service link’s `data-book-purpose` must match its corresponding button’s `data-purpose`. Requests need confirmation by email. The site has no live calendar integration.

The Japanese font file contains only the characters used for the chapter artwork. Include any additional characters in the subset when changing the labels.

## Checks before publishing

- Try the menu with a keyboard and a phone. Check the home, work and contact links.
- Toggle motion in both directions, reload and check the preference. Scroll through the sword and dragon scenes, counters, fox illustrations and eye.
- Check that swiping scrolls, tapping reveals the portrait, and audio starts only after enabling sound.
- Filter the nine projects, expand a skills group and move through the four journey entries.
- Select a service, change the month and time, and check the recipient and details in the draft.
- Check that the content is readable with reduced motion enabled and JavaScript disabled.
