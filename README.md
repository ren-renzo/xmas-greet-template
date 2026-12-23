# Christmas Greeting

A small React and TypeScript site that follows a cat delivering a gift, a password keypad, and a Christmas letter that ends with a hug and photos.

## Run locally

```sh
npm install
npm run dev
```

Use `npm run lint` to check the source, `npm run build` to create the production site, and `npm run preview` to check the production build locally.

## Edit the greeting

- `src/pages/landing/deliveryConfig.ts` contains the delivery copy and animation timing.
- `src/pages/password/PasswordPage.tsx` contains the four-digit code and keypad copy.
- Write the letter in `src/pages/greeting/letter.txt`. Leave a blank line between paragraphs. Single line breaks stay within a paragraph.
- `src/pages/greeting/letterConfig.ts` contains the greeting, ending copy, photos, and animation timing. When replacing a photo, update its import, description, and original dimensions.

Each page keeps its React component and styles together. `src/App.tsx` handles page transitions, `src/index.css` defines the shared fonts, colors, and garland, and `src/assets` holds the artwork and photos.
