# Familieteamet — familiens oppgavetavle

Statisk PWA (GitHub Pages) + Firebase Realtime Database for familiens haker.

- `index.html` — appen (ingen byggesteg)
- `data/oppgaver.json` — oppgavebanken (agentstyrt: Bjørn/Liv oppdaterer via GitHub API)
- `data/innstillinger.json` — ukemål-prosent, belønningstrappa, dagsplaner
- `manifest.webmanifest`, `sw.js`, `icon-*.png` — «Legg til på Hjem-skjerm»

Familiekoden ligger IKKE i repoet. Den gis i lenka én gang (`?k=KODE`) og huskes av enheten.

## Kjøkken (`kjokken/`)

Middager, oppskrifter og handleliste for iPaden på kjøkkenet. Viser det som ligger i Ukesmenyen; `kjokken/verktoy/speil.mjs` overfører menyen til `fam/<kode>/kjokken/`. Familiens kryss ligger i `kjokken/haker` (handlelista) og `kjokken/skap` (skapsjekken) og skrives bare av appen. `speil.mjs` legger svarene fra skapsjekken i `tilbake.json`, som skrives til Ukesmenyen med `db_write`. Versjon og cachenavn (`kj-v…`) bumpes i samme commit.

## Julefilmer (`julefilm/`)

Film- og serietips for jula, åpnes fra raden «Julefilmer og serier» på I dag. Raden forsvinner av seg selv etter 3. januar 2027 (`jfk` i `index.html`). Barnevisning skjuler «Etter leggetid».
