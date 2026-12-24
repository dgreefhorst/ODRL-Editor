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
TERMEN.md          ODRL-termen, Nederlandse vertaling en meervoudsvorm
```

## Beperkingen

De editor is een visuele hulp en geen volledige ODRL-validator, -reasoner of -evaluator. De belangrijkste beperkingen:

- **Algemene werking:** alles draait client-side op één Turtle-graaf in het geheugen. Er is geen server, database of automatische opslag; opslaan gaat via downloaden als Turtle. Alleen Turtle wordt gelezen en geschreven (geen JSON-LD- of XML-serialisatie). Ongedaan maken bewaart maximaal 60 stappen (als quad-diffs); bij zeer grote grafen kan de volledige herweergave van het scherm traag worden, al zijn herhaalde berekeningen en validaties per graafversie gecacht.
- **Validatie en inferentie:** de waarschuwingen dekken de belangrijkste MUST/MUST-NOT-regels uit het ODRL Information Model en de herkenning van de ODRL-vocabulaire, maar vormen geen volledige ODRL Validator of SHACL-engine. SHACL-vormen worden gebruikt voor formulierweergave en `sh:minCount`-meldingen, niet voor volledige SHACL-validatie. Er is geen algemene OWL/SKOS-reasoner: `rdfs:subClassOf`/`rdfs:subPropertyOf` worden waar nodig gevolgd voor typen, rollen en relaties, maar niet als volledige ontologie afgeleid.
- **Actiehiërarchie en conflicten:** conflicten tussen een Permission en een Prohibition worden gedetecteerd binnen hetzelfde beleid (inclusief geërfde regels via `odrl:inheritFrom` en gedeelde beleidsregels via compacte beleidseigenschappen). Daarbij worden `odrl:includedIn` (ingebouwde ODRL Common-acties plus `odrl:includedIn`-triples in de graaf), `odrl:implies`, dezelfde acties en overlappende doel-assets (inclusief collectieleden via `odrl:partOf` en impliciete targets via `odrl:hasPolicy`) vergeleken. Conflicten tussen verschillende beleidsobjecten zonder `inheritFrom`, conflicten op basis van constraints (datum, telling, partijen, refinements) en de volledige ODRL-conflictstrategie-uitvoering worden niet berekend; de gevonden conflicten en de ingestelde `odrl:conflict`-strategie (`perm`, `prohibit`, `invalid`, standaard `invalid`) worden wel als waarschuwing gemeld, maar de graaf wordt niet aangepast.
- **Overerving en compacte beleidseigenschappen:** `odrl:inheritFrom` wordt gebruikt voor effectieve regels, gedeelde acties/targets/partijen, voorwaarden en conflictbepaling. Regels die alleen via overerving binnenkomen worden niet als bewerkbare rijen in het kind-beleid getoond; bewerk ze in het bovenliggende beleid. Compacte beleidseigenschappen (`odrl:action`, `odrl:relation`-subeigenschappen, `odrl:function`-subeigenschappen) worden zoveel mogelijk als effectief voor de regels meegenomen, maar niet elke ODRL-eigenschap is op beleidsniveau speciaal vormgegeven.
- **Nederlands profiel:** de profielwaarschuwing is gebaseerd op de ODRL-vocabulaire en de `apnl:`-namespace. Er wordt geen live profiel- of SHACL-bestand van `standaarden.overheid.nl` geladen; eigen termen buiten `odrl:`/`apnl:` worden als niet-profielterm gemeld.
- **Realisation-status:** de status van regels/beleid is een heuristiek op basis van `prov:wasDerivedFrom`, `odrl:uid` en validatiedatums, niet een volledige ODRL Evaluator (er worden geen constraints uitgevoerd of partijen/getuigenissen geëvalueerd).

### Blank nodes

Blank nodes (anonieme knopen zonder IRI) worden op de volgende manieren ondersteund:

- **Ondersteund:** anonieme constraints en logische voorwaarden (inclusief inline Turtle-bewerking vanuit de voorwaardenlijst van een regel), actie-wrappers met `rdf:value` en `odrl:refinement` (met een knop in de regel-inspector om de anonieme actie-wrapper te openen en inline te bewerken), RDF-lijsten voor `odrl:rightOperand` en logische operanden, SHACL-eigenschapsvormen en -groepen voor domeinformulieren, collectie-refinements, en anonieme objecten met een `rdfs:label`/`skos:prefLabel` (deze krijgen een klikbare naam in verwijzingen). Elk anoniem object kan in het wijzigingsscherm onder "Turtle-bron" als inline Turtle worden getoond en bewerkt; de editor vervangt daarbij de hele bereikbare anonieme subgraaf (inclusief inkomende verwijzingen vanuit benoemde knopen) en herparseert die met een nieuw blank-node-prefix. Bij het openen van meerdere bestanden krijgt elk bestand een eigen blank-node-prefix om botsingen te voorkomen.
- **Niet ondersteund / beperkingen:** een anonieme knoop zonder label wordt bewust nergens met een verzonnen naam getoond (hij blijft dan leeg in verwijzingen/weergaven). Anonieme knopen zijn geen kandidaten in keuzelijsten en kunnen niet via "Verwijzing toevoegen" of het aanmaakformulier worden aangemaakt of gekozen: alleen bestaande anonieme knopen uit de geladen graaf zijn bereikbaar, en nieuwe anonieme structuren ontstaan alleen impliciet (constraint, actie-wrapper, RDF-lijst). Er is geen aparte formuliereditor voor willekeurige anonieme structuren of generieke RDF-lijsten/SHACL-constructies: die moeten via inline Turtle of het tabblad **Bron** worden bewerkt. Anonieme beleidsobjecten worden niet in de linkerzijbalk getoond (alleen benoemde beleidsobjecten), en anonieme knopen kunnen niet extern worden aangeroepen of via `odrl:uid`/realisatielinks worden geïdentificeerd. Bij het herparsen of inline bewerken kunnen blank-node-identificaties veranderen; de selectie van het bewerkte anonieme object wordt daarom losgelaten. Zeer diep geneste of cyclische anonieme grafen worden alleen via inline Turtle/Source ondersteund (de traversal kent een beveiligingsgrens).

## Standaard en verwijzingen

- ODRL Information Model — <https://www.w3.org/TR/odrl-model/>
- ODRL Vocabulary & Expression — <https://www.w3.org/TR/odrl-vocab/>
- ODRL Application Profile NL — <https://standaarden.overheid.nl/odrl-ap-nl/>

De volledige lijst van ODRL-termen met de Nederlandse termen zoals gebruikt in de Editor en hun meervoudsvorm staat in [`TERMEN.md`](./TERMEN.md).
