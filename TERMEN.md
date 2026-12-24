# ODRL-termen en Nederlandse vertaling

Deze lijst bevat de originele termen uit de ODRL-specificatie (ODRL Information Model 2.2 en ODRL Vocabulary & Expression 2.2, aangevuld met de Creative Commons-actietermen) en de Nederlandse termen zoals de Editor ze gebruikt, inclusief de meervoudsvorm.

In de Nederlandse teksten wordt *policy* vertaald als **beleid**; het meervoud is **beleidsobjecten**. Voor werkwoordsmatige acties, operatoren, relatie-eigenschappen en niet-telbare begrippen is geen meervoudsvorm; dat is met `—` aangegeven.

## Klassen

| Originele term | Nederlandse term | Meervoud |
| --- | --- | --- |
| `odrl:Policy` | beleid | beleidsobjecten |
| `odrl:Set` | regelset | regelsets |
| `odrl:Offer` | aanbod | aanbiedingen |
| `odrl:Agreement` | overeenkomst | overeenkomsten |
| `odrl:Request` | verzoek | verzoeken |
| `odrl:Ticket` | toegangskaart | toegangskaarten |
| `odrl:Assertion` | verklaring | verklaringen |
| `odrl:Privacy` | privacybeleid | privacybeleidsobjecten |
| `odrl:Permission` | toestemming | toestemmingen |
| `odrl:Prohibition` | verbod | verboden |
| `odrl:Duty` | plicht | plichten |
| `odrl:Rule` | regel | regels |
| `odrl:Constraint` | voorwaarde | voorwaarden |
| `odrl:LogicalConstraint` | logische voorwaarde | logische voorwaarden |
| `odrl:Asset` | asset | assets |
| `odrl:AssetCollection` | assetcollectie | assetcollecties |
| `odrl:Party` | partij | partijen |
| `odrl:PartyCollection` | doelgroep | doelgroepen |
| `odrl:Action` | actie | acties |
| `odrl:LeftOperand` | linker operand | linker operanden |
| `odrl:RightOperand` | rechter operand | rechter operanden |
| `odrl:Operator` | operator | operatoren |
| `odrl:ConflictTerm` | conflictterm | conflicttermen |
| `odrl:Profile` | ODRL-profiel | ODRL-profielen |

## Overige termen

| Originele term | Soort | Nederlandse term | Meervoud |
| --- | --- | --- | --- |
| `odrl:uid` | Eigenschap en verouderde linker operand | identificatie | identificaties |
| `odrl:profile` | Eigenschap | profiel | profielen |
| `odrl:target` | Eigenschap (relatie-subtype) | doelobject | doelobjecten |
| `odrl:output` | Eigenschap (relatie-subtype) | uitvoer | uitvoerwaarden |
| `odrl:relation` | Eigenschap, relatie-subtype en verouderde linker operand | relatie | relaties |
| `odrl:assigner` | Eigenschap en partijrol | aanbieder | aanbieders |
| `odrl:assignee` | Eigenschap en partijrol | afnemer | afnemers |
| `odrl:function` | Eigenschap | functie | functies |
| `odrl:permission` | Eigenschap | toestemming | toestemmingen |
| `odrl:prohibition` | Eigenschap | verbod | verboden |
| `odrl:obligation` | Eigenschap | verplichting | verplichtingen |
| `odrl:duty` | Eigenschap | voorwaardelijke plicht | voorwaardelijke plichten |
| `odrl:action` | Eigenschap | actie | acties |
| `odrl:constraint` | Eigenschap | voorwaarde | voorwaarden |
| `odrl:refinement` | Eigenschap | verfijning | verfijningen |
| `odrl:leftOperand` | Eigenschap | linker operand | linker operanden |
| `odrl:operator` | Eigenschap | operator | operatoren |
| `odrl:rightOperand` | Eigenschap | rechter operand | rechter operanden |
| `odrl:rightOperandReference` | Eigenschap | verwijzing naar waarde | verwijzingen naar waarden |
| `odrl:dataType` | Eigenschap | datatype | datatypes |
| `odrl:unit` | Eigenschap | eenheid | eenheden |
| `odrl:status` | Eigenschap en verouderde linker operand | status | statussen |
| `odrl:source` | Eigenschap | broncollectie | broncollecties |
| `odrl:partOf` | Eigenschap | onderdeel van | — |
| `odrl:hasPolicy` | Eigenschap | heeft beleid | — |
| `odrl:inheritFrom` | Eigenschap | erft van | — |
| `odrl:conflict` | Eigenschap | conflictstrategie | conflictstrategieën |
| `odrl:assigneeOf` | Eigenschap | afnemer van | — |
| `odrl:assignerOf` | Eigenschap | aanbieder van | — |
| `odrl:includedIn` | Eigenschap (actie) | opgenomen in | — |
| `odrl:implies` | Eigenschap (actie) | impliceert | — |
| `odrl:failure` | Eigenschap | falen | — |
| `odrl:consequence` | Eigenschap | gevolg | gevolgen |
| `odrl:remedy` | Eigenschap | remedie | remedies |
| `odrl:operand` | Eigenschap (logische voorwaarde) | operand | operanden |
| `odrl:and` | Logische operator | en | — |
| `odrl:or` | Logische operator | of | — |
| `odrl:xone` | Logische operator | exact één van | — |
| `odrl:andSequence` | Logische operator | en dan | — |
| `odrl:time` | Verouderde linker operand | tijd | tijden |
| `odrl:reference` | Verouderde linker operand | referentie | referenties |
| `odrl:payeeParty` | Verouderde partijrol | betalingsontvanger | betalingsontvangers |
| `odrl:proximity` | Verouderde linker operand | nabijheid | — |
| `odrl:timedCount` | Verouderde linker operand | getelde tijd | getelde tijdsduren |
| `odrl:eq` | Operator | is gelijk aan | — |
| `odrl:neq` | Operator | is niet gelijk aan | — |
| `odrl:gt` | Operator | is groter dan | — |
| `odrl:gteq` | Operator | is groter dan of gelijk aan | — |
| `odrl:lt` | Operator | is kleiner dan | — |
| `odrl:lteq` | Operator | is kleiner dan of gelijk aan | — |
| `odrl:hasPart` | Operator | bevat | — |
| `odrl:isPartOf` | Operator | is onderdeel van | — |
| `odrl:isA` | Operator | is een | — |
| `odrl:isAllOf` | Operator | is alle van | — |
| `odrl:isAnyOf` | Operator | is een van | — |
| `odrl:isNoneOf` | Operator | is geen van | — |
| `odrl:attributedParty` | Partijrol | toegeschreven partij | toegeschreven partijen |
| `odrl:attributingParty` | Partijrol | toeschrijvende partij | toeschrijvende partijen |
| `odrl:compensatedParty` | Partijrol | gecompenseerde partij | gecompenseerde partijen |
| `odrl:compensatingParty` | Partijrol | compenserende partij | compenserende partijen |
| `odrl:consentedParty` | Partijrol | toestemming verkrijgende partij | toestemming verkrijgende partijen |
| `odrl:consentingParty` | Partijrol | toestemming gevende partij | toestemming gevende partijen |
| `odrl:contractedParty` | Partijrol | gecontracteerde partij | gecontracteerde partijen |
| `odrl:contractingParty` | Partijrol | contracterende partij | contracterende partijen |
| `odrl:informedParty` | Partijrol | geïnformeerde partij | geïnformeerde partijen |
| `odrl:informingParty` | Partijrol | informerende partij | informerende partijen |
| `odrl:trackedParty` | Partijrol | getrackte partij | getrackte partijen |
| `odrl:trackingParty` | Partijrol | trackende partij | trackende partijen |
| `odrl:absolutePosition` | Linker operand | absolute positie | absolute posities |
| `odrl:absoluteSize` | Linker operand | absolute afmeting | absolute afmetingen |
| `odrl:absoluteSpatialPosition` | Linker operand | absolute ruimtelijke positie | absolute ruimtelijke posities |
| `odrl:absoluteTemporalPosition` | Linker operand | absolute temporele positie | absolute temporele posities |
| `odrl:count` | Linker operand | aantal | aantallen |
| `odrl:dateTime` | Linker operand | datum en tijd | datums en tijden |
| `odrl:delayPeriod` | Linker operand | vertragingsperiode | vertragingsperioden |
| `odrl:deliveryChannel` | Linker operand | kanaal | kanalen |
| `odrl:device` | Linker operand | apparaat | apparaten |
| `odrl:elapsedTime` | Linker operand | verstreken tijd | verstreken tijdsduren |
| `odrl:event` | Linker operand | gebeurtenis | gebeurtenissen |
| `odrl:fileFormat` | Linker operand | bestandsformaat | bestandsformaten |
| `odrl:industry` | Linker operand | sector | sectoren |
| `odrl:language` | Linker operand | taal | talen |
| `odrl:media` | Linker operand | mediacontext | mediacontexten |
| `odrl:meteredTime` | Linker operand | gemeten tijd | gemeten tijdsduren |
| `odrl:payAmount` | Linker operand | betalingsbedrag | betalingsbedragen |
| `odrl:percentage` | Linker operand | percentage | percentages |
| `odrl:product` | Linker operand | product | producten |
| `odrl:purpose` | Linker operand | doel | doelen |
| `odrl:recipient` | Linker operand | ontvanger | ontvangers |
| `odrl:relativePosition` | Linker operand | relatieve positie | relatieve posities |
| `odrl:relativeSize` | Linker operand | relatieve afmeting | relatieve afmetingen |
| `odrl:relativeSpatialPosition` | Linker operand | relatieve ruimtelijke positie | relatieve ruimtelijke posities |
| `odrl:relativeTemporalPosition` | Linker operand | relatieve temporele positie | relatieve temporele posities |
| `odrl:resolution` | Linker operand | resolutie | resoluties |
| `odrl:spatial` | Linker operand | geografisch gebied | geografische gebieden |
| `odrl:spatialCoordinates` | Linker operand | ruimtelijke coördinaten | ruimtelijke coördinaten |
| `odrl:system` | Linker operand | systeem | systemen |
| `odrl:systemDevice` | Linker operand | systeemapparaat | systeemapparaten |
| `odrl:timeInterval` | Linker operand | terugkerend tijdinterval | terugkerende tijdintervallen |
| `odrl:unitOfCount` | Linker operand | tel-eenheid | tel-eenheden |
| `odrl:version` | Linker operand | versie | versies |
| `odrl:virtualLocation` | Linker operand | virtuele locatie | virtuele locaties |
| `odrl:perm` | Conflictterm | voorkeur voor toestemmingen | — |
| `odrl:prohibit` | Conflictterm | voorkeur voor verboden | — |
| `odrl:invalid` | Conflictterm | ongeldig beleid | — |
| `odrl:policyUsage` | Rechter operand | gebruik van de regel | — |
| `odrl:use` | Actie | gebruiken | — |
| `odrl:transfer` | Actie | eigendom overdragen | — |
| `odrl:acceptTracking` | Actie | tracking accepteren | — |
| `odrl:adHocShare` | Actie | delen op verzoek | — |
| `odrl:aggregate` | Actie | samenvoegen | — |
| `odrl:annotate` | Actie | annoteren | — |
| `odrl:anonymize` | Actie | anonimiseren | — |
| `odrl:append` | Actie | toevoegen | — |
| `odrl:appendTo` | Actie | toevoegen aan | — |
| `odrl:archive` | Actie | archiveren | — |
| `odrl:attachPolicy` | Actie | beleid koppelen | — |
| `odrl:attachSource` | Actie | bron koppelen | — |
| `odrl:attribute` | Actie | vermelding geven | — |
| `odrl:commercialize` | Actie | commercialiseren | — |
| `odrl:compensate` | Actie | compenseren | — |
| `odrl:concurrentUse` | Actie | gelijktijdig gebruik | — |
| `odrl:copy` | Actie | kopiëren | — |
| `odrl:delete` | Actie | verwijderen | — |
| `odrl:derive` | Actie | afleiden | — |
| `odrl:digitize` | Actie | digitaliseren | — |
| `odrl:display` | Actie | tonen | — |
| `odrl:distribute` | Actie | verspreiden | — |
| `odrl:ensureExclusivity` | Actie | exclusiviteit verzekeren | — |
| `odrl:execute` | Actie | uitvoeren | — |
| `odrl:export` | Actie | exporteren | — |
| `odrl:extract` | Actie | extraheren | — |
| `odrl:extractChar` | Actie | tekens extraheren | — |
| `odrl:extractPage` | Actie | pagina extraheren | — |
| `odrl:extractWord` | Actie | woorden extraheren | — |
| `odrl:give` | Actie | weggeven | — |
| `odrl:grantUse` | Actie | gebruik verlenen | — |
| `odrl:include` | Actie | opnemen | — |
| `odrl:index` | Actie | indexeren | — |
| `odrl:inform` | Actie | informeren | — |
| `odrl:install` | Actie | installeren | — |
| `odrl:lease` | Actie | verhuren | — |
| `odrl:lend` | Actie | uitlenen | — |
| `odrl:license` | Actie | licenseren | — |
| `odrl:modify` | Actie | wijzigen | — |
| `odrl:move` | Actie | verplaatsen | — |
| `odrl:nextPolicy` | Actie | volgende beleid | — |
| `odrl:obtainConsent` | Actie | toestemming verkrijgen | — |
| `odrl:pay` | Actie | betalen | — |
| `odrl:play` | Actie | afspelen | — |
| `odrl:present` | Actie | presenteren | — |
| `odrl:preview` | Actie | voorvertonen | — |
| `odrl:print` | Actie | afdrukken | — |
| `odrl:read` | Actie | lezen | — |
| `odrl:reproduce` | Actie | reproduceren | — |
| `odrl:review` | Actie | beoordelen | — |
| `odrl:reviewPolicy` | Actie | beleid beoordelen | — |
| `odrl:secondaryUse` | Actie | secundair gebruik | — |
| `odrl:sell` | Actie | verkopen | — |
| `odrl:share` | Actie | delen | — |
| `odrl:shareAlike` | Actie | gelijk delen (ODRL) | — |
| `odrl:stream` | Actie | streamen | — |
| `odrl:synchronize` | Actie | synchroniseren | — |
| `odrl:textToSpeech` | Actie | tekst naar spraak | — |
| `odrl:transform` | Actie | transformeren | — |
| `odrl:translate` | Actie | vertalen | — |
| `odrl:uninstall` | Actie | deïnstalleren | — |
| `odrl:watermark` | Actie | watermerk toevoegen | — |
| `odrl:write` | Actie | schrijven | — |
| `odrl:writeTo` | Actie | schrijven naar | — |
| `cc:Attribution` | CC-actie | naamsvermelding | naamsvermeldingen |
| `cc:CommericalUse` | CC-actie | commercieel gebruik | — |
| `cc:DerivativeWorks` | CC-actie | afgeleid werk | afgeleide werken |
| `cc:Distribution` | CC-actie | verspreiding | verspreidingen |
| `cc:Notice` | CC-actie | kennisgeving | kennisgevingen |
| `cc:Reproduction` | CC-actie | reproductie | reproducties |
| `cc:ShareAlike` | CC-actie | gelijk delen | — |
| `cc:Sharing` | CC-actie | delen | — |
| `cc:SourceCode` | CC-actie | broncode | broncodes |
| `skos:editorialNote` | SKOS-eigenschap | redactionele notitie | redactionele notities |

## Aanvullende interface-termen

| Interface-term | Meervoud | Betekenis |
| --- | --- | --- |
| uitdrukking | uitdrukkingen | Leesbare weergave van een ODRL-voorwaarde (`odrl:Constraint`) of logische voorwaarde (`odrl:LogicalConstraint`). |
