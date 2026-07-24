# Osudové bingo

A tiny party bingo app in Czech. The name is a pun: "osudové" means fateful, but read as "o sudové" it means "about barrel beer". Friends get a random bingo card of life questions and race to complete a row.

## Play

Live at [https://osudove-bingo.web.app](https://osudove-bingo.web.app), or scan:

![QR](qr.png)

## How it works

- Enter a nickname, that is your account (no auth, no passwords).
- You get a unique random 4x4 card drawn from a shared pool of questions.
- Tap tiles to mark them. Complete any horizontal row and you have bingo.
- Everyone playing gets notified when someone wins. Multiple winners are fine.

## Development

```sh
npm install
npm run dev      # local dev server
npm run build    # production build to dist/
firebase deploy  # deploy rules + hosting
```

## Replacing the questions

Edit `src/questions.ts`, then:

```sh
npm run build
firebase deploy --only hosting
```
