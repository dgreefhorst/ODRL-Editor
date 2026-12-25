# ODRL-termen en Nederlandse vertaling

Deze lijst bevat de originele termen uit de ODRL-specificatie (ODRL Information Model 2.2 en ODRL Vocabulary & Expression 2.2, aangevuld met de Creative Commons-actietermen) en de Nederlandse termen zoals de Editor ze gebruikt, inclusief de meervoudsvorm.

In de Nederlandse teksten wordt *policy* vertaald als **beleidsobject**; het meervoud is **beleidsobjecten**. Voor werkwoordsmatige acties, operatoren, relatie-eigenschappen en niet-telbare begrippen is geen meervoudsvorm; dat is met `—` aangegeven.

## Klassen

| Originele term (CURIE + Engels) | Nederlandse term | Meervoud |
| --- | --- | --- |
| `odrl:Policy` (Policy) | beleidsobject | beleidsobjecten |
| `odrl:Set` (Set) | regelset | regelsets |
| `odrl:Offer` (Offer) | aanbod | aanbiedingen |
| `odrl:Agreement` (Agreement) | overeenkomst | overeenkomsten |
| `odrl:Request` (Request) | verzoek | verzoeken |
| `odrl:Ticket` (Ticket) | toegangskaart | toegangskaarten |
| `odrl:Assertion` (Assertion) | verklaring | verklaringen |
| `odrl:Privacy` (Privacy) | privacybeleid | privacybeleidsobjecten |
| `odrl:Permission` (Permission) | toestemming | toestemmingen |
| `odrl:Prohibition` (Prohibition) | verbod | verboden |
| `odrl:Duty` (Duty) | plicht | plichten |
| `odrl:Rule` (Rule) | regel | regels |
| `odrl:Constraint` (Constraint) | voorwaarde | voorwaarden |
| `odrl:LogicalConstraint` (Logical constraint) | logische voorwaarde | logische voorwaarden |
| `odrl:Asset` (Asset) | asset | assets |
| `odrl:AssetCollection` (Asset collection) | assetcollectie | assetcollecties |
| `odrl:Party` (Party) | partij | partijen |
| `odrl:PartyCollection` (Party collection) | doelgroep | doelgroepen |
| `odrl:Action` (Action) | actie | acties |
| `odrl:LeftOperand` (Left operand) | linker operand | linker operanden |
| `odrl:RightOperand` (Right operand) | rechter operand | rechter operanden |
| `odrl:Operator` (Operator) | operator | operatoren |
| `odrl:ConflictTerm` (Conflict term) | conflictterm | conflicttermen |
| `odrl:Profile` (ODRL profile) | ODRL-profiel | ODRL-profielen |

## Overige termen

| Originele term (CURIE + Engels) | Soort | Nederlandse term | Meervoud |
| --- | --- | --- | --- |
| `odrl:uid` (identifier) | Eigenschap en verouderde linker operand | identificatie | identificaties |
| `odrl:profile` (profile) | Eigenschap | profiel | profielen |
| `odrl:target` (target) | Eigenschap (relatie-subtype) | doelobject | doelobjecten |
| `odrl:output` (output) | Eigenschap (relatie-subtype) | uitvoer | uitvoerwaarden |
| `odrl:relation` (relation) | Eigenschap, relatie-subtype en verouderde linker operand | relatie | relaties |
| `odrl:assigner` (assigner) | Eigenschap en partijrol | aanbieder | aanbieders |
| `odrl:assignee` (assignee) | Eigenschap en partijrol | afnemer | afnemers |
| `odrl:function` (function) | Eigenschap | functie | functies |
| `odrl:permission` (permission) | Eigenschap | toestemming | toestemmingen |
| `odrl:prohibition` (prohibition) | Eigenschap | verbod | verboden |
| `odrl:obligation` (obligation) | Eigenschap | verplichting | verplichtingen |
| `odrl:duty` (duty) | Eigenschap | voorwaardelijke plicht | voorwaardelijke plichten |
| `odrl:action` (action) | Eigenschap | actie | acties |
| `odrl:constraint` (constraint) | Eigenschap | voorwaarde | voorwaarden |
| `odrl:refinement` (refinement) | Eigenschap | verfijning | verfijningen |
| `odrl:leftOperand` (left operand) | Eigenschap | linker operand | linker operanden |
| `odrl:operator` (operator) | Eigenschap | operator | operatoren |
| `odrl:rightOperand` (right operand) | Eigenschap | rechter operand | rechter operanden |
| `odrl:rightOperandReference` (right operand reference) | Eigenschap | verwijzing naar waarde | verwijzingen naar waarden |
| `odrl:dataType` (data type) | Eigenschap | datatype | datatypes |
| `odrl:unit` (unit) | Eigenschap | eenheid | eenheden |
| `odrl:status` (status) | Eigenschap en verouderde linker operand | status | statussen |
| `odrl:source` (source) | Eigenschap | broncollectie | broncollecties |
| `odrl:partOf` (part of) | Eigenschap | onderdeel van | — |
| `odrl:hasPolicy` (has policy) | Eigenschap | heeft beleid | — |
| `odrl:inheritFrom` (inherit from) | Eigenschap | erft van | — |
| `odrl:conflict` (conflict strategy) | Eigenschap | conflictstrategie | conflictstrategieën |
| `odrl:assigneeOf` (assignee of) | Eigenschap | afnemer van | — |
| `odrl:assignerOf` (assigner of) | Eigenschap | aanbieder van | — |
| `odrl:includedIn` (included in) | Eigenschap (actie) | opgenomen in | — |
| `odrl:implies` (implies) | Eigenschap (actie) | impliceert | — |
| `odrl:failure` (failure) | Eigenschap | falen | — |
| `odrl:consequence` (consequence) | Eigenschap | gevolg | gevolgen |
| `odrl:remedy` (remedy) | Eigenschap | remedie | remedies |
| `odrl:operand` (operand) | Eigenschap (logische voorwaarde) | operand | operanden |
| `odrl:and` (and) | Logische operator | en | — |
| `odrl:or` (or) | Logische operator | of | — |
| `odrl:xone` (exclusive or) | Logische operator | exact één van | — |
| `odrl:andSequence` (and sequence) | Logische operator | en dan | — |
| `odrl:time` (time) | Verouderde linker operand | tijd | tijden |
| `odrl:reference` (reference) | Verouderde linker operand | referentie | referenties |
| `odrl:payeeParty` (payee party) | Verouderde partijrol | betalingsontvanger | betalingsontvangers |
| `odrl:proximity` (proximity) | Verouderde linker operand | nabijheid | — |
| `odrl:timedCount` (timed count) | Verouderde linker operand | getelde tijd | getelde tijdsduren |
| `odrl:eq` (equals) | Operator | is gelijk aan | — |
| `odrl:neq` (not equal) | Operator | is niet gelijk aan | — |
| `odrl:gt` (greater than) | Operator | is groter dan | — |
| `odrl:gteq` (greater than or equal) | Operator | is groter dan of gelijk aan | — |
| `odrl:lt` (less than) | Operator | is kleiner dan | — |
| `odrl:lteq` (less than or equal) | Operator | is kleiner dan of gelijk aan | — |
| `odrl:hasPart` (has part) | Operator | bevat | — |
| `odrl:isPartOf` (is part of) | Operator | is onderdeel van | — |
| `odrl:isA` (is a) | Operator | is een | — |
| `odrl:isAllOf` (is all of) | Operator | is alle van | — |
| `odrl:isAnyOf` (is any of) | Operator | is een van | — |
| `odrl:isNoneOf` (is none of) | Operator | is geen van | — |
| `odrl:attributedParty` (attributed party) | Partijrol | toegeschreven partij | toegeschreven partijen |
| `odrl:attributingParty` (attributing party) | Partijrol | toeschrijvende partij | toeschrijvende partijen |
| `odrl:compensatedParty` (compensated party) | Partijrol | gecompenseerde partij | gecompenseerde partijen |
| `odrl:compensatingParty` (compensating party) | Partijrol | compenserende partij | compenserende partijen |
| `odrl:consentedParty` (consented party) | Partijrol | toestemming verkrijgende partij | toestemming verkrijgende partijen |
| `odrl:consentingParty` (consenting party) | Partijrol | toestemming gevende partij | toestemming gevende partijen |
| `odrl:contractedParty` (contracted party) | Partijrol | gecontracteerde partij | gecontracteerde partijen |
| `odrl:contractingParty` (contracting party) | Partijrol | contracterende partij | contracterende partijen |
| `odrl:informedParty` (informed party) | Partijrol | geïnformeerde partij | geïnformeerde partijen |
| `odrl:informingParty` (informing party) | Partijrol | informerende partij | informerende partijen |
| `odrl:trackedParty` (tracked party) | Partijrol | getrackte partij | getrackte partijen |
| `odrl:trackingParty` (tracking party) | Partijrol | trackende partij | trackende partijen |
| `odrl:absolutePosition` (absolute position) | Linker operand | absolute positie | absolute posities |
| `odrl:absoluteSize` (absolute size) | Linker operand | absolute afmeting | absolute afmetingen |
| `odrl:absoluteSpatialPosition` (absolute spatial position) | Linker operand | absolute ruimtelijke positie | absolute ruimtelijke posities |
| `odrl:absoluteTemporalPosition` (absolute temporal position) | Linker operand | absolute temporele positie | absolute temporele posities |
| `odrl:count` (count) | Linker operand | aantal | aantallen |
| `odrl:dateTime` (dateTime) | Linker operand | datum en tijd | datums en tijden |
| `odrl:delayPeriod` (delay period) | Linker operand | vertragingsperiode | vertragingsperioden |
| `odrl:deliveryChannel` (delivery channel) | Linker operand | kanaal | kanalen |
| `odrl:device` (device) | Linker operand | apparaat | apparaten |
| `odrl:elapsedTime` (elapsed time) | Linker operand | verstreken tijd | verstreken tijdsduren |
| `odrl:event` (event) | Linker operand | gebeurtenis | gebeurtenissen |
| `odrl:fileFormat` (file format) | Linker operand | bestandsformaat | bestandsformaten |
| `odrl:industry` (industry) | Linker operand | sector | sectoren |
| `odrl:language` (language) | Linker operand | taal | talen |
| `odrl:media` (media) | Linker operand | mediacontext | mediacontexten |
| `odrl:meteredTime` (metered time) | Linker operand | gemeten tijd | gemeten tijdsduren |
| `odrl:payAmount` (payment amount) | Linker operand | betalingsbedrag | betalingsbedragen |
| `odrl:percentage` (percentage) | Linker operand | percentage | percentages |
| `odrl:product` (product) | Linker operand | product | producten |
| `odrl:purpose` (purpose) | Linker operand | doel | doelen |
| `odrl:recipient` (recipient) | Linker operand | ontvanger | ontvangers |
| `odrl:relativePosition` (relative position) | Linker operand | relatieve positie | relatieve posities |
| `odrl:relativeSize` (relative size) | Linker operand | relatieve afmeting | relatieve afmetingen |
| `odrl:relativeSpatialPosition` (relative spatial position) | Linker operand | relatieve ruimtelijke positie | relatieve ruimtelijke posities |
| `odrl:relativeTemporalPosition` (relative temporal position) | Linker operand | relatieve temporele positie | relatieve temporele posities |
| `odrl:resolution` (resolution) | Linker operand | resolutie | resoluties |
| `odrl:spatial` (spatial) | Linker operand | geografisch gebied | geografische gebieden |
| `odrl:spatialCoordinates` (geospatial coordinates) | Linker operand | ruimtelijke coördinaten | ruimtelijke coördinaten |
| `odrl:system` (system) | Linker operand | systeem | systemen |
| `odrl:systemDevice` (system device) | Linker operand | systeemapparaat | systeemapparaten |
| `odrl:timeInterval` (time interval) | Linker operand | terugkerend tijdinterval | terugkerende tijdintervallen |
| `odrl:unitOfCount` (unit of count) | Linker operand | tel-eenheid | tel-eenheden |
| `odrl:version` (version) | Linker operand | versie | versies |
| `odrl:virtualLocation` (virtual location) | Linker operand | virtuele locatie | virtuele locaties |
| `odrl:perm` (prefer permissions) | Conflictterm | voorkeur voor toestemmingen | — |
| `odrl:prohibit` (prefer prohibitions) | Conflictterm | voorkeur voor verboden | — |
| `odrl:invalid` (void policy) | Conflictterm | ongeldig beleid | — |
| `odrl:policyUsage` (policy rule usage) | Rechter operand | gebruik van de regel | — |
| `odrl:use` (use) | Actie | gebruiken | — |
| `odrl:transfer` (transfer ownership) | Actie | eigendom overdragen | — |
| `odrl:acceptTracking` (accept tracking) | Actie | tracking accepteren | — |
| `odrl:adHocShare` (ad hoc share) | Actie | delen op verzoek | — |
| `odrl:aggregate` (aggregate) | Actie | samenvoegen | — |
| `odrl:annotate` (annotate) | Actie | annoteren | — |
| `odrl:anonymize` (anonymize) | Actie | anonimiseren | — |
| `odrl:append` (append) | Actie | toevoegen | — |
| `odrl:appendTo` (append to) | Actie | toevoegen aan | — |
| `odrl:archive` (archive) | Actie | archiveren | — |
| `odrl:attachPolicy` (attach policy) | Actie | beleid koppelen | — |
| `odrl:attachSource` (attach source) | Actie | bron koppelen | — |
| `odrl:attribute` (attribute) | Actie | vermelding geven | — |
| `odrl:commercialize` (commercialize) | Actie | commercialiseren | — |
| `odrl:compensate` (compensate) | Actie | compenseren | — |
| `odrl:concurrentUse` (concurrent use) | Actie | gelijktijdig gebruik | — |
| `odrl:copy` (copy) | Actie | kopiëren | — |
| `odrl:delete` (delete) | Actie | verwijderen | — |
| `odrl:derive` (derive) | Actie | afleiden | — |
| `odrl:digitize` (digitize) | Actie | digitaliseren | — |
| `odrl:display` (display) | Actie | tonen | — |
| `odrl:distribute` (distribute) | Actie | verspreiden | — |
| `odrl:ensureExclusivity` (ensure exclusivity) | Actie | exclusiviteit verzekeren | — |
| `odrl:execute` (execute) | Actie | uitvoeren | — |
| `odrl:export` (export) | Actie | exporteren | — |
| `odrl:extract` (extract) | Actie | extraheren | — |
| `odrl:extractChar` (extract characters) | Actie | tekens extraheren | — |
| `odrl:extractPage` (extract page) | Actie | pagina extraheren | — |
| `odrl:extractWord` (extract words) | Actie | woorden extraheren | — |
| `odrl:give` (give) | Actie | weggeven | — |
| `odrl:grantUse` (grant use) | Actie | gebruik verlenen | — |
| `odrl:include` (include) | Actie | opnemen | — |
| `odrl:index` (index) | Actie | indexeren | — |
| `odrl:inform` (inform) | Actie | informeren | — |
| `odrl:install` (install) | Actie | installeren | — |
| `odrl:lease` (lease) | Actie | verhuren | — |
| `odrl:lend` (lend) | Actie | uitlenen | — |
| `odrl:license` (license) | Actie | licenseren | — |
| `odrl:modify` (modify) | Actie | wijzigen | — |
| `odrl:move` (move) | Actie | verplaatsen | — |
| `odrl:nextPolicy` (next policy) | Actie | volgende beleid | — |
| `odrl:obtainConsent` (obtain consent) | Actie | toestemming verkrijgen | — |
| `odrl:pay` (pay) | Actie | betalen | — |
| `odrl:play` (play) | Actie | afspelen | — |
| `odrl:present` (present) | Actie | presenteren | — |
| `odrl:preview` (preview) | Actie | voorvertonen | — |
| `odrl:print` (print) | Actie | afdrukken | — |
| `odrl:read` (read) | Actie | lezen | — |
| `odrl:reproduce` (reproduce) | Actie | reproduceren | — |
| `odrl:review` (review) | Actie | beoordelen | — |
| `odrl:reviewPolicy` (review policy) | Actie | beleid beoordelen | — |
| `odrl:secondaryUse` (secondary use) | Actie | secundair gebruik | — |
| `odrl:sell` (sell) | Actie | verkopen | — |
| `odrl:share` (share) | Actie | delen | — |
| `odrl:shareAlike` (share alike) | Actie | gelijk delen (ODRL) | — |
| `odrl:stream` (stream) | Actie | streamen | — |
| `odrl:synchronize` (synchronize) | Actie | synchroniseren | — |
| `odrl:textToSpeech` (text to speech) | Actie | tekst naar spraak | — |
| `odrl:transform` (transform) | Actie | transformeren | — |
| `odrl:translate` (translate) | Actie | vertalen | — |
| `odrl:uninstall` (uninstall) | Actie | deïnstalleren | — |
| `odrl:watermark` (watermark) | Actie | watermerk toevoegen | — |
| `odrl:write` (write) | Actie | schrijven | — |
| `odrl:writeTo` (write to) | Actie | schrijven naar | — |
| `cc:Attribution` (attribution) | CC-actie | naamsvermelding | naamsvermeldingen |
| `cc:CommericalUse` (commercial use) | CC-actie | commercieel gebruik | — |
| `cc:DerivativeWorks` (derivative works) | CC-actie | afgeleid werk | afgeleide werken |
| `cc:Distribution` (distribution) | CC-actie | verspreiding | verspreidingen |
| `cc:Notice` (notice) | CC-actie | kennisgeving | kennisgevingen |
| `cc:Reproduction` (reproduction) | CC-actie | reproductie | reproducties |
| `cc:ShareAlike` (share alike) | CC-actie | gelijk delen | — |
| `cc:Sharing` (sharing) | CC-actie | delen | — |
| `cc:SourceCode` (source code) | CC-actie | broncode | broncodes |
| `skos:editorialNote` (editorial note) | SKOS-eigenschap | redactionele notitie | redactionele notities |

## Aanvullende interface-termen

| Interface-term | Meervoud | Betekenis |
| --- | --- | --- |
| uitdrukking | uitdrukkingen | Leesbare weergave van een ODRL-voorwaarde (`odrl:Constraint`) of logische voorwaarde (`odrl:LogicalConstraint`). |
