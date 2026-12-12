# Bacha.dev

Portfolio projektów do Screeps Arena. Strona powstaje w Astro i buduje się do statycznego katalogu `dist`.

```sh
npm install
npm run dev
npm run check
npm run build
```

Wyniki turnieju v8c znajdują się w `src/data/tournament.json`. Grafika areny w `public/images/arena.webp` odtwarza stan meczu na mapie Pain & Gain 638 z porównania eksportu MJS czempiona generacji 157.

Panel areny odtwarza fragment zapisanej partii `m638_bot_070_p2`, takty 57–301 co dwa takty. Plik `public/replays/arena-638-deltas.json` zapisuje drużynę każdej jednostki raz. Klatka zawiera nowych właścicieli flag (lub `null`, gdy pozostają bez zmian) i pary indeks–zmiana dla jednostek.

Zmiana `0` usuwa jednostkę. Wartości od `1` do `450` kodują przesunięcie w osiach X i Y od −7 do 7. Od `451` kodują pozycję bezwzględną na mapie o szerokości 100 pól. Po odjęciu początku zakresu najmłodszy bit w obu przypadkach oznacza widoczność kreski zdrowia. Dekoder jest w `src/scripts/arena-replay-data.ts`.
