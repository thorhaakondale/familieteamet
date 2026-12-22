# Familieteamet — familiens oppgavetavle

Statisk PWA (GitHub Pages) + Firebase Realtime Database for familiens haker.

- `index.html` — appen (ingen byggesteg)
- `data/oppgaver.json` — oppgavebanken (agentstyrt: Bjørn/Liv oppdaterer via GitHub API)
- `data/innstillinger.json` — ukemål-prosent, belønningstrappa, dagsplaner
- `manifest.webmanifest`, `sw.js`, `icon-*.png` — «Legg til på Hjem-skjerm»

Familiekoden ligger IKKE i repoet. Den gis i lenka én gang (`?k=KODE`) og huskes av enheten.

## Kjøkken (`kjokken/`)

Middager, oppskrifter og handleliste for iPaden på kjøkkenet. Viser det som ligger i Ukesmenyen; `kjokken/verktoy/speil.mjs` overfører menyen til `fam/<kode>/kjokken/`. Familiens kryss ligger i `kjokken/haker` (handlelista) og `kjokken/skap` (skapsjekken) og skrives bare av appen. `speil.mjs` legger svarene fra skapsjekken i `tilbake.json`, som skrives til Ukesmenyen med `db_write`. Versjon og cachenavn (`kj-v…`) bumpes i samme commit.

## Film og serier (`film/`)

Tips for jul, ferier og fredager. `sesong.js` bestemmer når raden vises på I dag, `tips.js` er grunnlista. Kjøringen «FAM Filmtips» legger nytt i `fam/<kode>/film/tips` og `film/tv`; familiens «Ferdig / Ikke for oss» ligger i `film/status` og skrives bare av siden. Barnevisning skjuler «Etter leggetid». `julefilm/` sender videre.
