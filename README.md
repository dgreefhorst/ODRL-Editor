# ODRL Editor — Nederlands profiel

Een visuele editor voor het **Nederlands profiel op ODRL** (Open Digital Rights Language). Met deze editor kun je ODRL-beleid maken, bekijken en bewerken in het Nederlands, met ondersteuning voor de Nederlandse afspraken en begrippen uit het ODRL Application Profile NL (`https://standaarden.overheid.nl/odrl-ap-nl/`).

## Wat is dit?

ODRL is de W3C-standaard voor het vastleggen van rechten en voorwaarden op data en content. Het Nederlandse profiel (`odrl-ap-nl`) vult ODRL aan met afspraken die passen bij de Nederlandse overheid, zoals specifieke kenmerken (left operands), operatoren en beleidsvormen voor het beheren van overheidsdata.

Deze editor is een webapplicatie die:

- ODRL-beleid (Turtle/RDF) visueel weergeeft en bewerkt;
- de Nederlandse terminologie en beleidsstructuren ondersteunt;
- de bijbehorende RDF-bron (Turtle) direct kan laten zien en aanpassen;
- validatie- en visualisatieregels toont voor het Nederlandse profiel.

## Functies

- **Beleid maken en bewerken** — regelseten, aanbiedingen, overeenkomsten en verzoeken aanmaken en wijzigen via een visuele interface.
- **Regels en voorwaarden** — toestemmingen, verboden en plichten met bijbehorende voorwaarden (constraints), inclusief logische voorwaarden.
- **Nederlands profiel** — ingebouwde labels en definities in het Nederlands en Engels, met ondersteuning voor het `apnl:`-vocabulaire.
- **Twee weergaven** — een visuele beleidsweergave en een bronweergave voor directe Turtle-bewerking.
- **Bestanden openen en downloaden** — een of meerdere Turtle-bestanden openen (ook via drag-and-drop), samenvoegen en het resultaat als Turtle-bestand downloaden.
- **Eigenschappeninspector** — per object de IRI, labels, definities en relaties bekijken en aanpassen.
- **Groepering en overzicht** — beleid en regels groeperen op dimensies, met statusoverzicht en versie-informatie.
- **Nederlands/Engels** — de interface is standaard in het Nederlands en kan naar Engels worden geschakeld.

## Gebruik

De editor draait volledig in de browser en heeft geen server of installatie nodig.

1. Open `editor/index.html` in een moderne browser (of `index.html` in de hoofdmap).
2. Klik op **Open bestand** of sleep een of meerdere `.ttl`-bestanden het venster in.
3. Bewerk het beleid via de visuele weergave of het tabblad **Bron**.
4. Klik op **Download** om het project als Turtle-bestand op te slaan.

Een voorbeeldgraaf met Nederlandse beleidsregels vind je in `editor/voorbeeld.ttl`.

## Projectstructuur

```
editor/
  index.html       Hoofdpagina van de editor
  styles.css       Vormgeving van de interface
  core.js          RDF-helpers, labels, visualisatieregels en statusberekening
  actions.js       Gebruikersacties en bewerkingslogica
  render.js        Weergave van beleid, regels en inspector
  n3.min.js        N3.js voor Turtle/RDF-verwerking in de browser
  voorbeeld.ttl    Voorbeeldbeleid voor het Nederlandse profiel
index.html         Enkele-bestandsversie van de editor
```

## Standaard en verwijzingen

- ODRL Information Model — <https://www.w3.org/TR/odrl-model/>
- ODRL Vocabulary & Expression — <https://www.w3.org/TR/odrl-vocab/>
- ODRL Application Profile NL — <https://standaarden.overheid.nl/odrl-ap-nl/>
