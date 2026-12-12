# Bacha.dev

Portfolio projektów do Screeps Arena. Strona powstaje w Astro i buduje się do statycznego katalogu `dist`.

```sh
npm install
npm run dev
npm run check
npm run build
```

Wyniki turnieju v8c znajdują się w `src/data/tournament.json`. Grafika areny w `public/images/arena.webp` odtwarza stan meczu na mapie Pain & Gain 638 z porównania eksportu MJS czempiona generacji 157.

Panel areny odtwarza fragment zapisanej partii `m638_bot_070_p2`, takty 57–301 co dwa takty. Nagranie pozycji jednostek i właścicieli flag jest w `public/replays/arena-638.json`.
