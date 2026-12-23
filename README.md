# Five Letters és Word Weave

**Játék:** https://szentesilevente.github.io/word-games/ – a telefonon megnyitva a kezdőképernyőre telepíthető. Android (Chrome): menü → Telepítés. iPhone (Safari): Megosztás → Főképernyőhöz adás.

Offline szójátékok angol és német szavakkal, magyar jelentésekkel, az angolhoz teljes angol–magyar szótárral. A felület angol; a szavak nyelve a játékválasztó mellett állítható, és nyelvenként külön statisztika készül.

- `docs/` – a kész, telepíthető játék (PWA), ezt szolgálja ki a GitHub Pages. A `source.zip` és a `LICENSE.txt` a GPL miatt van benne.
- `five-letters.html` – ugyanaz egyetlen fájlban (a build készíti, nincs a tárolóban).
- `src/answers.txt` – megfejtések, `szó:rövid jelentés`.
- `src/shorts.txt` – a tippelhető, de megfejtésként nem szereplő szavak rövid jelentése.
- `src/dictionary.tsv` – a szótár; a `tools/make_dictionary.py` állítja elő. Az answers/shorts módosítása után futtasd újra.
- `src/weave.txt` – a Word Weave témái és szavai; a `tools/make_weave.js` készít belőle táblákat (`weave.json`, `weave-words.txt`). Utána a szótárt is újra kell építeni.
- `src/weave.js`, `src/weave.css` – a Word Weave játék.
- `src/de/` – a német szóanyag: `answers.txt` (megfejtések), `shorts.txt` (egyéb szavak, `|` után a rendhagyó alakok), `weave.txt` (témák), `not-forms.txt` (kizárt téves ragozások). Ezekből készül `tools/make_de.py`-jal a `dictionary.tsv` és az `allowed.txt`, `tools/make_weave.js … de` paranccsal a Word Weave.
- `python3 tools/pack.py` – a build után elkészíti a forráscsomagot és a zipet.
- `src/backup.js` – mentés és visszatöltés kóddal, szerver nélkül.
- `node build.js` – összeállítja a `docs/` mappát és a `five-letters.html` fájlt.

## Honnan valók a szavak?
| Anyag | Forrás | Licenc |
|---|---|---|
| Angol tippek | [an-array-of-english-words](https://github.com/words/an-array-of-english-words) | MIT |
| Angol–magyar teljes szócikkek | [Vonyó–Németh szótár](https://github.com/bAndie91/dict-vonyo-nemeth-qed) | GPLv2 |
| Német tippek | [german-wordlist](https://github.com/enz/german-wordlist), Markus Enzenberger, 1071d87 változat | CC0 |
| Angol és német megfejtések, témák, rövid jelentések | ehhez a játékhoz készült, MI segítségével | GPLv2 |

A német megfejtések kiválogatásához a wordfreq gyakorisági adatai, a ragozott alakok ellenőrzéséhez a simplemma program szolgált segítségül; ezek adatai nincsenek a játékban.

## Licenc
A játék a GNU GPL 2. változata alatt terjeszthető, lásd `LICENSE.txt`.
Szótár: Vonyó Attila és Németh László angol–magyar szótára (1.0.0, 2003), forrás:
https://github.com/bAndie91/dict-vonyo-nemeth-qed (GPLv2). Módosítás (2026. december): ötbetűs szavakra és alapszavaikra
szűkítve, ismétlések törölve, rövid jelentések hozzáadva.
Szólista: an-array-of-english-words (MIT). Betűtípus: Gabarito (OFL-1.1).
A Wordle és a Strands a The New York Times játékai; ezek a játékok függetlenek tőlük.
