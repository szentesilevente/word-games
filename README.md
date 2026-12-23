# Five Letters és Word Weave

**Játék:** https://szentesilevente.github.io/word-games/ – a telefonon megnyitva a kezdőképernyőre telepíthető. Android (Chrome): menü → Telepítés. iPhone (Safari): Megosztás → Főképernyőhöz adás.

Offline, Wordle-szerű játék angol szavakkal, magyar jelentésekkel és angol–magyar szótárral.

- `docs/` – a kész, telepíthető játék (PWA), ezt szolgálja ki a GitHub Pages. A `source.zip` és a `LICENSE.txt` a GPL miatt van benne.
- `five-letters.html` – ugyanaz egyetlen fájlban (a build készíti, nincs a tárolóban).
- `src/answers.txt` – megfejtések, `szó:rövid jelentés`.
- `src/shorts.txt` – a tippelhető, de megfejtésként nem szereplő szavak rövid jelentése.
- `src/dictionary.tsv` – a szótár; a `tools/make_dictionary.py` állítja elő. Az answers/shorts módosítása után futtasd újra.
- `src/weave.txt` – a Word Weave témái és szavai; a `tools/make_weave.js` készít belőle táblákat (`weave.json`, `weave-words.txt`). Utána a szótárt is újra kell építeni.
- `src/weave.js`, `src/weave.css` – a Word Weave játék.
- `python3 tools/pack.py` – a build után elkészíti a forráscsomagot és a zipet.
- `src/backup.js` – mentés és visszatöltés kóddal, szerver nélkül.
- `node build.js` – összeállítja a `docs/` mappát és a `five-letters.html` fájlt.

## Licenc
A játék a GNU GPL 2. változata alatt terjeszthető, lásd `LICENSE.txt`.
Szótár: Vonyó Attila és Németh László angol–magyar szótára (1.0.0, 2003), forrás:
https://github.com/bAndie91/dict-vonyo-nemeth-qed (GPLv2). Módosítás (2026. december): ötbetűs szavakra és alapszavaikra
szűkítve, ismétlések törölve, rövid jelentések hozzáadva.
Szólista: an-array-of-english-words (MIT). Betűtípus: Gabarito (OFL-1.1).
A Wordle és a Strands a The New York Times játékai; ezek a játékok függetlenek tőlük.
