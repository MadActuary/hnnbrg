# hnnbrg.dk – ny hjemmeside

En statisk side uden frameworks og uden build-trin. Alle filer kan lægges direkte op på det webhotel, der i dag hoster hnnbrg.dk.

## Sådan lægger du den online

1. Tag en backup af den nuværende side.
2. Upload **alt indhold i denne mappe** til webroden (samme sted som den nuværende `index.html`). Mappen `cv-kilde/` og denne README behøver ikke komme med.
3. Åbn https://hnnbrg.dk og prøv at hente CV'et.

Der bruges ingen eksterne tjenester: skrifttyperne ligger selv i `fonts/`, så siden henter ikke noget fra Google Fonts eller CDN'er. Derfor kræver siden heller ikke et cookie-banner.

## Struktur

| Fil / mappe | Indhold |
|---|---|
| `index.html` | Al tekst på dansk (standardsproget) |
| `js/main.js` | Engelske oversættelser (objektet `EN` øverst), sprogskift, scroll-effekter, tidslinjer og simulationen i toppen |
| `css/styles.css` | Design: farver og skrifttyper står som variabler øverst |
| `cv/` | Det korte CV som PDF (dansk og engelsk) |
| `images/` | Portræt, våbenskjold (favicon), delingsbillede `og.jpg` |
| `cv-kilde/build.js` | Genererer CV-PDF'erne og `og.jpg` |

## Rette tekst

* **Dansk tekst:** ret den direkte i `index.html`.
* **Engelsk tekst:** ret den tilsvarende nøgle i `EN` øverst i `js/main.js`. Nøglen er værdien af elementets `data-i18n`-attribut.
* **CV-PDF'en:** ret teksterne i `CONTENT` i `cv-kilde/build.js` og kør:

  ```bash
  npm i playwright && npx playwright install chromium   # kun første gang
  node cv-kilde/build.js
  ```

  Scriptet skriver en advarsel, hvis indholdet ikke længere kan være på én side.

## Funktioner

* Store tals lov øverst: når man bevæger markøren fra venstre mod højre, trækkes flere og flere tal fra en skjult fordeling (prikkerne), og den rosa linje viser det empiriske gennemsnit. Et klik stopper og viser det sande gennemsnit og fordelingens form; et klik mere starter forfra med en ny fordeling (normal, ligefordelt, eksponentiel, gamma eller tostrenget). Figuren har ingen tekst – kun en pulserende prik i venstre kant, hvor man starter. På mobil trækker man fingeren hen over figuren og trykker for at stoppe.
* Dansk og engelsk; valget huskes. Man kan linke direkte til den engelske version med `https://hnnbrg.dk/?lang=en`.
* Sticky header med aktiv sektion og læsefremskridt, menu på mobil.
* Profiltekst der lyser op ord for ord, når man scroller, og tidslinjer (erfaring og uddannelse) der tegnes, mens man scroller. Begge tidslinjer står med det nyeste først.
* Knap til at kopiere e-mailadressen.
* Lyst og mørkt tema følger brugerens systemindstilling.
* Animationer slås fra, hvis brugeren har valgt "reducer bevægelse".
* SEO: meta-beskrivelse, Open Graph-billede, schema.org/Person, `robots.txt` og `sitemap.xml`.

## Bevidst udeladt

Telefonnummer, fødselsdato og karaktergennemsnit står ikke på den offentlige side eller i det korte CV. I CV'et står der i stedet "Fuldt CV og referencer udleveres gerne".
