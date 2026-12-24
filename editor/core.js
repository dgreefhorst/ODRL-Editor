'use strict';

/* ==========================================================================
   ODRL editor — core: RDF-helpers, labels, visualisation-rule computations
   ========================================================================== */

const N3 = window.N3;
const DF = N3.DataFactory;
const nn = (iri) => DF.namedNode(iri);
const lit = (value, langOrDt) => {
  if (langOrDt && typeof langOrDt === 'string') return DF.literal(value, langOrDt);
  if (langOrDt) return DF.literal(value, langOrDt);
  return DF.literal(value);
};
const bn = () => DF.blankNode();
const quad = (s, p, o, g) => DF.quad(s, p, o, g || DF.defaultGraph());

const P_NS = {
  rdf: 'http://www.w3.org/1999/02/22-rdf-syntax-ns#',
  rdfs: 'http://www.w3.org/2000/01/rdf-schema#',
  skos: 'http://www.w3.org/2004/02/skos/core#',
  xsd: 'http://www.w3.org/2001/XMLSchema#',
  dct: 'http://purl.org/dc/terms/',
  dcat: 'http://www.w3.org/ns/dcat#',
  schema: 'https://schema.org/',
  prov: 'http://www.w3.org/ns/prov#',
  odrl: 'http://www.w3.org/ns/odrl/2/',
  dpv: 'https://w3id.org/dpv#',
  qb: 'http://purl.org/linked-data/cube#',
  sh: 'http://www.w3.org/ns/shacl#',
  dash: 'http://datashapes.org/dash#',
  owl: 'http://www.w3.org/2002/07/owl#',
  apnl: 'https://standaarden.overheid.nl/odrl-ap-nl/',
  eli: 'http://data.europa.eu/eli/ontology#',
  vcard: 'http://www.w3.org/2006/vcard/ns#',
  foaf: 'http://xmlns.com/foaf/0.1/',
  org: 'http://www.w3.org/ns/org#',
  locn: 'http://www.w3.org/ns/locn#'
};

const COMMON_PREFIXES = {
  odrl: P_NS.odrl, rdf: P_NS.rdf, rdfs: P_NS.rdfs, skos: P_NS.skos, xsd: P_NS.xsd,
  dct: P_NS.dct, dcat: P_NS.dcat, schema: P_NS.schema, prov: P_NS.prov, dpv: P_NS.dpv,
  qb: P_NS.qb, sh: P_NS.sh, dash: P_NS.dash, owl: P_NS.owl, apnl: P_NS.apnl,
  eli: P_NS.eli, vcard: P_NS.vcard, foaf: P_NS.foaf, org: P_NS.org, locn: P_NS.locn
};

/* Cached named nodes for predicates/types */
const NODE = {};
function n(prefix, local) {
  const key = prefix + ':' + local;
  if (!NODE[key]) NODE[key] = nn(P_NS[prefix] + local);
  return NODE[key];
}

const RDF_TYPE = n('rdf', 'type');
const RDF_VALUE = n('rdf', 'value');
const RDF_FIRST = n('rdf', 'first');
const RDF_REST = n('rdf', 'rest');
const RDF_NIL = n('rdf', 'nil');

const RDFS_LABEL = n('rdfs', 'label');
const RDFS_COMMENT = n('rdfs', 'comment');
const RDFS_SUBCLASS = n('rdfs', 'subClassOf');

const SKOS_PREF = n('skos', 'prefLabel');
const SKOS_ALT = n('skos', 'altLabel');
const SKOS_DEF = n('skos', 'definition');
const SKOS_CONCEPT = n('skos', 'Concept');

const DCT_TITLE = n('dct', 'title');
const DCT_DESC = n('dct', 'description');
const DCT_ISSUED = n('dct', 'issued');
const DCT_VALID = n('dct', 'valid');
const DCT_FORMAT = n('dct', 'format');
const DCT_IDENTIFIER = n('dct', 'identifier');
const DCT_SOURCE = n('dct', 'source');
const DCAT_DOWNLOAD = n('dcat', 'downloadURL');

const SCHEMA_VALID_FROM = n('schema', 'validFrom');
const SCHEMA_VALID_THROUGH = n('schema', 'validThrough');

const PROV_SPECIALIZATION = n('prov', 'specializationOf');
const PROV_REVISION = n('prov', 'wasRevisionOf');
const PROV_DERIVED = n('prov', 'wasDerivedFrom');
const PROV_ENTITY = n('prov', 'Entity');

const DPV_TECH = n('dpv', 'TechnicalMeasure');
const DPV_ORG = n('dpv', 'OrganisationalMeasure');

const QB_DIMENSION = n('qb', 'DimensionProperty');

const SH_NODE_SHAPE = n('sh', 'NodeShape');
const SH_TARGET_CLASS = n('sh', 'targetClass');
const SH_PROPERTY = n('sh', 'property');
const SH_PATH = n('sh', 'path');
const SH_NAME = n('sh', 'name');
const SH_ORDER = n('sh', 'order');
const SH_GROUP = n('sh', 'group');
const SH_PROPERTY_GROUP = n('sh', 'PropertyGroup');
const SH_DESCRIPTION = n('sh', 'description');
const SH_MIN_COUNT = n('sh', 'minCount');

const DASH_VIEWER = n('dash', 'viewer');
const DASH_PROPERTY_ROLE = n('dash', 'propertyRole');
const DASH_LABEL_ROLE = n('dash', 'LabelRole');
const DASH_DESCRIPTION_ROLE = n('dash', 'DescriptionRole');
const DASH_KEY_INFO_ROLE = n('dash', 'KeyInfoRole');
const DASH_LITERAL_VIEWER = n('dash', 'LiteralViewer');
const DASH_URI_VIEWER = n('dash', 'URIViewer');
const DASH_LABEL_VIEWER = n('dash', 'LabelViewer');
const DASH_LANG_STRING_VIEWER = n('dash', 'LangStringViewer');

const ODRL = {
  Policy: n('odrl', 'Policy'), Set: n('odrl', 'Set'), Offer: n('odrl', 'Offer'),
  Agreement: n('odrl', 'Agreement'), Request: n('odrl', 'Request'),
  Ticket: n('odrl', 'Ticket'), Assertion: n('odrl', 'Assertion'), Privacy: n('odrl', 'Privacy'),
  Permission: n('odrl', 'Permission'), Prohibition: n('odrl', 'Prohibition'), Duty: n('odrl', 'Duty'),
  Rule: n('odrl', 'Rule'), Constraint: n('odrl', 'Constraint'),
  LogicalConstraint: n('odrl', 'LogicalConstraint'),
  Asset: n('odrl', 'Asset'), AssetCollection: n('odrl', 'AssetCollection'),
  Party: n('odrl', 'Party'), PartyCollection: n('odrl', 'PartyCollection'),
  Action: n('odrl', 'Action'), LeftOperand: n('odrl', 'LeftOperand'),
  Operator: n('odrl', 'Operator'), Profile: n('odrl', 'Profile'),
  use: n('odrl', 'use'), read: n('odrl', 'read'), write: n('odrl', 'write'),
  distribute: n('odrl', 'distribute'), delete: n('odrl', 'delete'),
  inform: n('odrl', 'inform'), attribute: n('odrl', 'attribute'),
  uid: n('odrl', 'uid'), profile: n('odrl', 'profile'),
  target: n('odrl', 'target'), assigner: n('odrl', 'assigner'), assignee: n('odrl', 'assignee'),
  permission: n('odrl', 'permission'), prohibition: n('odrl', 'prohibition'),
  obligation: n('odrl', 'obligation'), duty: n('odrl', 'duty'),
  action: n('odrl', 'action'), constraint: n('odrl', 'constraint'),
  refinement: n('odrl', 'refinement'),
  leftOperand: n('odrl', 'leftOperand'), operator: n('odrl', 'operator'),
  rightOperand: n('odrl', 'rightOperand'),
  inheritFrom: n('odrl', 'inheritFrom'), source: n('odrl', 'source'), partOf: n('odrl', 'partOf'),
  and: n('odrl', 'and'), or: n('odrl', 'or'), xone: n('odrl', 'xone'),
  andSequence: n('odrl', 'andSequence'), hasPolicy: n('odrl', 'hasPolicy'),
  eq: n('odrl', 'eq'), neq: n('odrl', 'neq'), gt: n('odrl', 'gt'), gteq: n('odrl', 'gteq'),
  lt: n('odrl', 'lt'), lteq: n('odrl', 'lteq'), hasPart: n('odrl', 'hasPart'),
  isPartOf: n('odrl', 'isPartOf'), isA: n('odrl', 'isA'), isAllOf: n('odrl', 'isAllOf'),
  isAnyOf: n('odrl', 'isAnyOf'), isNoneOf: n('odrl', 'isNoneOf')
};

const XSD = {
  string: n('xsd', 'string'), integer: n('xsd', 'integer'), decimal: n('xsd', 'decimal'),
  boolean: n('xsd', 'boolean'), date: n('xsd', 'date'), dateTime: n('xsd', 'dateTime'),
  duration: n('xsd', 'duration'), anyURI: n('xsd', 'anyURI')
};

const POLICY_TYPES = [ODRL.Set, ODRL.Offer, ODRL.Agreement, ODRL.Request, ODRL.Ticket, ODRL.Assertion, ODRL.Privacy, ODRL.Policy];
const POLICY_TYPE_IRIS = new Set(POLICY_TYPES.map(t => t.value));
const RULE_TYPES = [ODRL.Permission, ODRL.Prohibition, ODRL.Duty];
const RULE_TYPE_IRIS = new Map([[ODRL.Permission.value, 'permission'], [ODRL.Prohibition.value, 'prohibition'], [ODRL.Duty.value, 'duty']]);
const RULE_LINK_PREDS = [ODRL.permission, ODRL.prohibition, ODRL.obligation, ODRL.duty];
const POLICY_LINK_FOR_TYPE = { permission: ODRL.permission, prohibition: ODRL.prohibition, duty: ODRL.obligation };
const LOGICAL_PREDS = [ODRL.and, ODRL.or, ODRL.xone, ODRL.andSequence];
const LOGICAL_LABEL = {
  [ODRL.and.value]: { nl: 'en', en: 'and' },
  [ODRL.or.value]: { nl: 'of', en: 'or' },
  [ODRL.xone.value]: { nl: 'exact één van', en: 'xone (exactly one)' },
  [ODRL.andSequence.value]: { nl: 'en dan', en: 'andSequence' }
};
const POLICY_LINK_MEANINGS = {
  'Agreement>Offer': { nl: 'aanvaardt het Aanbod', en: 'accepts the Offer' },
  'Agreement>Request': { nl: 'beantwoordt het Verzoek', en: 'responds to the Request' },
  'Request>Offer': { nl: 'vraagt om het Aanbod', en: 'requests the Offer' }
};

const ODRL_OPERATORS = [
  ['eq', 'is gelijk aan', 'equal to'], ['neq', 'is niet gelijk aan', 'not equal to'], ['gt', 'is groter dan', 'greater than'],
  ['gteq', 'is groter dan of gelijk aan', 'greater than or equal to'], ['lt', 'is kleiner dan', 'less than'], ['lteq', 'is kleiner dan of gelijk aan', 'less than or equal to'],
  ['hasPart', 'bevat', 'has part'], ['isPartOf', 'is onderdeel van', 'is part of'], ['isA', 'is een', 'is a'],
  ['isAllOf', 'is alle van', 'is all of'], ['isAnyOf', 'is een van', 'is any of'], ['isNoneOf', 'is geen van', 'is none of']
];
const ODRL_OPERATOR_IRIS = ODRL_OPERATORS.map(([local]) => n('odrl', local));
const ODRL_OPERATOR_SET = new Set(ODRL_OPERATOR_IRIS.map(t => t.value));

const ODRL_LEFT_OPERANDS = [
  'purpose', 'recipient', 'spatial', 'dateTime', 'timeInterval', 'elapsedTime', 'count',
  'meteredTime', 'deliveryChannel', 'fileFormat', 'language', 'industry', 'version',
  'percentage', 'event', 'media', 'system', 'device', 'product', 'payAmount',
  'absolutePosition', 'absoluteTemporalPosition', 'absoluteSpatialPosition',
  'relativePosition', 'relation', 'status', 'time', 'uid', 'reference'
].map(local => n('odrl', local));

const ODRL_ACTIONS = [
  'use', 'read', 'write', 'distribute', 'delete', 'modify', 'aggregate', 'inform', 'attribute',
  'review', 'anonymize', 'display', 'reproduce', 'extract', 'move', 'print', 'play', 'stream',
  'execute', 'install', 'uninstall', 'transfer', 'sell', 'give', 'acceptTracking', 'compensation',
  'waterMark', 'includeText', 'nextPolicy', 'textToSpeech', 'digitize'
].map(local => n('odrl', local));

/* ---------- Standaardlabelbundel: ODRL-kern, DPV, SHACL, PROV e.d. ---------- */

function bundleEntry(iri, nlLabel, enLabel, nlDef, enDef) {
  return { label: { nl: nlLabel, en: enLabel }, def: { nl: nlDef || '', en: enDef || '' } };
}

const BUNDLE = (() => {
  const b = {};
  const add = (iri, nlL, enL, nlD, enD) => { b[iri] = bundleEntry(iri, nlL, enL, nlD, enD); };
  const O = (local) => P_NS.odrl + local;

  add(O('Policy'), 'Beleid', 'Policy', 'De basisklasse van een ODRL-beleid.', 'The base class of an ODRL policy.');
  add(O('Set'), 'Regelset', 'Set', 'Een verzameling van ODRL-regels.', 'A set of ODRL rules.');
  add(O('Offer'), 'Aanbod', 'Offer', 'Een aanbod met voorwaarden voor een dataset of asset.', 'An offer with terms for a dataset or asset.');
  add(O('Agreement'), 'Overeenkomst', 'Agreement', 'Een overeengekomen beleid voor een dataset of asset.', 'An agreed policy for a dataset or asset.');
  add(O('Request'), 'Verzoek', 'Request', 'Een verzoek om een aanbod te aanvaarden.', 'A request to accept an offer.');
  add(O('Ticket'), 'Toegangskaart', 'Ticket', 'Een QR-achtige toegangskaart voor een asset.', 'A ticket granting access to an asset.');
  add(O('Assertion'), 'Verklaring', 'Assertion', 'Een verklaring van rechten over een asset.', 'An assertion of rights over an asset.');
  add(O('Privacy'), 'Privacybeleid', 'Privacy', 'Een beleid voor privacytracking.', 'A policy for privacy tracking.');
  add(O('Permission'), 'Toestemming', 'Permission', 'Een regel die een handeling toestaat.', 'A rule that permits an action.');
  add(O('Prohibition'), 'Verbod', 'Prohibition', 'Een regel die een handeling verbiedt.', 'A rule that prohibits an action.');
  add(O('Duty'), 'Plicht', 'Duty', 'Een regel die een plicht oplegt.', 'A rule that imposes a duty.');
  add(O('Rule'), 'Regel', 'Rule', 'De basisklasse voor toestemmingen, verboden en plichten.', 'The base class for permissions, prohibitions and duties.');
  add(O('Constraint'), 'Voorwaarde', 'Constraint', 'Een voorwaarde waaraan voldaan moet zijn voor een regel.', 'A condition that must hold for a rule.');
  add(O('LogicalConstraint'), 'Logische voorwaarde', 'Logical constraint', 'Een samengestelde voorwaarde van meerdere constraints.', 'A compound constraint of multiple constraints.');
  add(O('Asset'), 'Asset', 'Asset', 'De asset waarop een regel betrekking heeft.', 'The resource a rule applies to.');
  add(O('AssetCollection'), 'Assetcollectie', 'Asset collection', 'Een groep assets.', 'A collection of assets.');
  add(O('Party'), 'Partij', 'Party', 'Een actor in een beleid.', 'An actor in a policy.');
  add(O('PartyCollection'), 'Doelgroep', 'Party collection', 'Een groep partijen of doelgroep.', 'A collection of parties or target group.');
  add(O('Action'), 'Actie', 'Action', 'De handeling die een regel toestaat, verbiedt of verplicht.', 'The action a rule permits, prohibits or requires.');
  add(O('LeftOperand'), 'Linker operand', 'Left operand', 'De linker operand in een voorwaarde waaraan getoetst wordt.', 'The left operand in a constraint that is tested.');
  add(O('Operator'), 'Operator', 'Operator', 'De vergelijking in een voorwaarde.', 'The comparison operator in a constraint.');
  add(O('Profile'), 'ODRL-profiel', 'ODRL profile', 'Een profiel dat regels toevoegt aan ODRL.', 'A profile adding rules to ODRL.');
  add(O('use'), 'gebruiken', 'use', 'De asset gebruiken.', 'To use the asset.');
  add(O('read'), 'lezen', 'read', 'De asset inzien.', 'To read the asset.');
  add(O('write'), 'schrijven', 'write', 'Gegevens in de asset vastleggen.', 'To write data to the asset.');
  add(O('distribute'), 'verspreiden', 'distribute', 'De asset verder verspreiden.', 'To distribute the asset.');
  add(O('delete'), 'verwijderen', 'delete', 'De asset verwijderen.', 'To delete the asset.');
  add(O('modify'), 'wijzigen', 'modify', 'De asset aanpassen.', 'To modify the asset.');
  add(O('aggregate'), 'samenvoegen', 'aggregate', 'De asset samenvoegen met andere gegevens.', 'To aggregate the asset.');
  add(O('inform'), 'informeren', 'inform', 'Over het gebruik informeren.', 'To inform about use.');
  add(O('attribute'), 'vermelding geven', 'attribute', 'De bron vermelden.', 'To attribute the asset.');
  add(O('anonymize'), 'anonimiseren', 'anonymize', 'Gegevens anonimiseren.', 'To anonymize data.');
  add(O('display'), 'tonen', 'display', 'De asset weergeven.', 'To display the asset.');
  add(O('reproduce'), 'reproduceren', 'reproduce', 'De asset kopiëren.', 'To reproduce the asset.');
  add(O('extract'), 'extraheren', 'extract', 'Gegevens uit de asset halen.', 'To extract data from the asset.');

  add(O('purpose'), 'doel', 'purpose', 'Het doel waarvoor de handeling wordt uitgevoerd.', 'The purpose for which the action is exercised.');
  add(O('recipient'), 'ontvanger', 'recipient', 'De partij die het resultaat ontvangt.', 'The party receiving the result.');
  add(O('spatial'), 'geografisch gebied', 'spatial', 'Een benoemd geografisch gebied.', 'A named geospatial area.');
  add(O('dateTime'), 'datum en tijd', 'dateTime', 'Het moment waarop de handeling wordt uitgevoerd.', 'The date and time the action is exercised.');
  add(O('timeInterval'), 'terugkerend tijdinterval', 'time interval', 'Een terugkerend tijdvak tussen uitvoeringen.', 'A recurring interval before the next execution.');
  add(O('elapsedTime'), 'verstreken tijd', 'elapsed time', 'Een aaneengesloten verstreken tijdsduur.', 'A continuous elapsed time period.');
  add(O('count'), 'aantal', 'count', 'Het aantal keer dat de handeling wordt uitgevoerd.', 'The number of times the action is exercised.');
  add(O('meteredTime'), 'gemeten tijd', 'metered time', 'De opgetelde gemeten tijdsduur.', 'The accumulated metered time.');
  add(O('deliveryChannel'), 'kanaal', 'delivery channel', 'Het kanaal waarlangs wordt geleverd.', 'The delivery channel used.');
  add(O('fileFormat'), 'bestandsformaat', 'file format', 'Het formaat waarin de asset geleverd wordt.', 'The file format of the asset.');
  add(O('language'), 'taal', 'language', 'De taal die bij de asset hoort.', 'The natural language of the asset.');
  add(O('industry'), 'sector', 'industry', 'De sectorcontext waarbinnen de handeling valt.', 'The industry context of the action.');
  add(O('version'), 'versie', 'version', 'De versie van de asset.', 'The version of the asset.');
  add(O('percentage'), 'percentage', 'percentage', 'Een percentage van de asset.', 'A percentage of the asset.');
  add(O('event'), 'gebeurtenis', 'event', 'Een gebeurtenis waaraan de handeling gekoppeld is.', 'An event related to the action.');

  add(O('eq'), 'is gelijk aan', 'equals', 'Gelijkheid.', 'Equals.');
  add(O('neq'), 'is niet gelijk aan', 'not equal', 'Ongelijkheid.', 'Not equal.');
  add(O('gt'), 'is groter dan', 'greater than', 'Groter dan.', 'Greater than.');
  add(O('gteq'), 'is groter dan of gelijk aan', 'greater than or equal', 'Groter dan of gelijk aan.', 'Greater than or equal.');
  add(O('lt'), 'is kleiner dan', 'less than', 'Kleiner dan.', 'Less than.');
  add(O('lteq'), 'is kleiner dan of gelijk aan', 'less than or equal', 'Kleiner dan of gelijk aan.', 'Less than or equal.');
  add(O('hasPart'), 'bevat', 'has part', 'Bevat het opgegeven onderdeel.', 'Has the given part.');
  add(O('isPartOf'), 'is onderdeel van', 'is part of', 'Is onderdeel van het opgegeven geheel.', 'Is part of the given whole.');
  add(O('isA'), 'is een', 'is a', 'Is een exemplaar van de opgegeven klasse.', 'Is an instance of the given class.');
  add(O('isAllOf'), 'is alle van', 'is all of', 'Is alle opgegeven waarden.', 'Is all of the given values.');
  add(O('isAnyOf'), 'is een van', 'is any of', 'Is een van de opgegeven waarden.', 'Is any of the given values.');
  add(O('isNoneOf'), 'is geen van', 'is none of', 'Is geen van de opgegeven waarden.', 'Is none of the given values.');
  add(O('and'), 'en', 'and', 'Alle leden moeten gelden.', 'All members must hold.');
  add(O('or'), 'of', 'or', 'Ten minste één lid moet gelden.', 'At least one member must hold.');
  add(O('xone'), 'exact één van', 'exclusive or', 'Precies één lid moet gelden.', 'Exactly one member must hold.');
  add(O('andSequence'), 'en dan', 'and sequence', 'De leden gelden in volgorde.', 'The members hold in sequence.');

  add(P_NS.dpv + 'TechnicalMeasure', 'technische maatregel', 'technical measure', 'Een regel of voorwaarde die door techniek wordt geborgd.', 'A rule or condition secured technically.');
  add(P_NS.dpv + 'OrganisationalMeasure', 'organisatorische maatregel', 'organisational measure', 'Een regel of voorwaarde die organisatorisch is geborgd.', 'A rule or condition secured organisationally.');
  add(P_NS.qb + 'DimensionProperty', 'dimensie', 'dimension property', 'Een kenmerk waarop regels gegroepeerd worden.', 'A property rules can be grouped by.');
  add(P_NS.sh + 'NodeShape', 'vorm', 'node shape', 'Een SHACL-vorm voor validatie of presentatie.', 'A SHACL shape for validation or presentation.');
  add(P_NS.sh + 'PropertyGroup', 'veldgroep', 'property group', 'Een groep velden in een SHACL-vorm.', 'A group of fields in a SHACL shape.');
  add(P_NS.owl + 'Class', 'klasse', 'class', 'Een klasse in een ontologie.', 'A class in an ontology.');
  add(P_NS.skos + 'Concept', 'begrip', 'concept', 'Een begrip uit een begrippenlijst.', 'A concept from a controlled vocabulary.');
  add(P_NS.odrl + 'uid', 'identificatie', 'identifier', 'De identificatie van een policy of regel.', 'The identifier of a policy or rule.');
  add(P_NS.odrl + 'profile', 'profiel', 'profile', 'Het ODRL-profiel waaraan een policy voldoet.', 'The ODRL profile a policy conforms to.');
  add(P_NS.odrl + 'target', 'doelobject', 'target', 'Het object waarop een policy of regel betrekking heeft.', 'The asset a policy or rule applies to.');
  add(P_NS.odrl + 'assigner', 'aanbieder', 'assigner', 'De partij die het recht toekent.', 'The party granting the right.');
  add(P_NS.odrl + 'assignee', 'afnemer', 'assignee', 'De partij die het recht krijgt.', 'The party receiving the right.');
  add(P_NS.odrl + 'permission', 'toestemming', 'permission', 'Verwijzing naar een toestemmingsregel.', 'Reference to a permission rule.');
  add(P_NS.odrl + 'prohibition', 'verbod', 'prohibition', 'Verwijzing naar een verbodsregel.', 'Reference to a prohibition rule.');
  add(P_NS.odrl + 'obligation', 'verplichting', 'obligation', 'Verwijzing naar een plicht.', 'Reference to a duty.');
  add(P_NS.odrl + 'duty', 'voorwaardelijke plicht', 'duty', 'Plicht die hoort bij een toestemming.', 'Duty attached to a permission.');
  add(P_NS.odrl + 'action', 'actie', 'action', 'De handeling van een regel.', 'The action of a rule.');
  add(P_NS.odrl + 'constraint', 'voorwaarde', 'constraint', 'Een voorwaarde bij een regel.', 'A constraint on a rule.');
  add(P_NS.odrl + 'refinement', 'verfijning', 'refinement', 'Een verfijning van een actie of partij.', 'A refinement of an action or party.');
  add(P_NS.odrl + 'leftOperand', 'linker operand', 'left operand', 'De linker operand van een voorwaarde.', 'The left operand of a constraint.');
  add(P_NS.odrl + 'operator', 'operator', 'operator', 'De vergelijking van een voorwaarde.', 'The operator of a constraint.');
  add(P_NS.odrl + 'rightOperand', 'waarde', 'right operand', 'De waarde waarmee wordt vergeleken.', 'The right operand of a constraint.');
  add(P_NS.odrl + 'source', 'broncollectie', 'source', 'De bredere collectie waarvan een subset afkomstig is.', 'The broader collection a subset is refined from.');
  add(P_NS.odrl + 'partOf', 'onderdeel van', 'part of', 'Onderdeel van een grotere collectie.', 'Part of a larger collection.');
  add(P_NS.odrl + 'inheritFrom', 'erft van', 'inherit from', 'Erft regels van een bovenliggende regelset.', 'Inherits rules from a parent set.');
  add(P_NS.prov + 'Entity', 'entiteit', 'entity', 'Een identificerbare zaak of gebeurtenis.', 'An identifiable thing.');
  add(P_NS.prov + 'wasDerivedFrom', 'is afgeleid van', 'was derived from', 'Herkomstrelatie tussen twee zaken.', 'Provenance link to an earlier thing.');
  add(P_NS.dct + 'title', 'titel', 'title', 'De titel van een zaak.', 'Title of a thing.');
  add(P_NS.dct + 'description', 'beschrijving', 'description', 'Een omschrijving van een zaak.', 'Description of a thing.');
  add(P_NS.dct + 'issued', 'vastgesteld', 'issued', 'De datum van publicatie of vaststelling.', 'Date of publication.');
  add(P_NS.dct + 'format', 'formaat', 'format', 'Het formaat van een bestand of resource.', 'Format of a resource.');
  add(P_NS.dcat + 'downloadURL', 'downloadadres', 'download URL', 'De locatie waar een resource te downloaden is.', 'The download location of a resource.');
  add(P_NS.schema + 'validFrom', 'geldig vanaf', 'valid from', 'De datum waarop een versie gaat gelden.', 'Start of validity.');
  add(P_NS.schema + 'validThrough', 'geldig tot', 'valid through', 'De datum waarop een versie ophoudt te gelden.', 'End of validity.');
  add(P_NS.prov + 'specializationOf', 'versie van', 'specialization of', 'Verwijst naar de versieonafhankelijke identiteit.', 'Points at the version-independent identity.');
  add(P_NS.prov + 'wasRevisionOf', 'vervangt', 'was revision of', 'Verwijst naar de vorige versie.', 'Points at the previous version.');
  add(P_NS.odrl + 'hasPolicy', 'heeft beleid', 'has policy', 'Koppelt een asset of dataset aan een beleid.', 'Links an asset or dataset to a policy.');

  add(P_NS.rdf + 'type', 'type', 'type', 'Het type van een zaak.', 'The type of a thing.');
  add(P_NS.rdfs + 'label', 'label', 'label', 'Een leesbare naam.', 'A readable name.');
  add(P_NS.rdfs + 'comment', 'commentaar', 'comment', 'Een opmerking bij een zaak.', 'A comment on a thing.');
  add(P_NS.rdfs + 'subClassOf', 'subklasse van', 'subclass of', 'De bovenliggende klasse.', 'The superclass.');
  add(P_NS.skos + 'prefLabel', 'voorkeursterm', 'preferred label', 'De voorkeursnaam van een begrip.', 'The preferred name of a concept.');
  add(P_NS.skos + 'altLabel', 'alternatieve term', 'alternative label', 'Een alternatieve naam van een begrip.', 'An alternative name of a concept.');
  add(P_NS.skos + 'definition', 'definitie', 'definition', 'De omschrijving van een begrip.', 'The definition of a concept.');
  add(P_NS.dct + 'source', 'bron', 'source', 'De bron van een zaak of resource.', 'The source of a thing or resource.');
  add(P_NS.dct + 'identifier', 'identificatie', 'identifier', 'De identificatie van een zaak.', 'The identifier of a thing.');
  add(P_NS.dct + 'creator', 'auteur', 'creator', 'De maker van een zaak.', 'The creator of a thing.');
  add(P_NS.dct + 'publisher', 'uitgever', 'publisher', 'De uitgever van een zaak.', 'The publisher of a thing.');
  add(P_NS.dct + 'language', 'taal', 'language', 'De taal van een zaak.', 'The language of a thing.');
  add(P_NS.dct + 'subject', 'onderwerp', 'subject', 'Het onderwerp van een zaak.', 'The subject of a thing.');
  add(P_NS.dct + 'relation', 'relatie', 'relation', 'Een gerelateerde resource.', 'A related resource.');
  add(P_NS.dct + 'type', 'type', 'type', 'Het soort zaak.', 'The type of a thing.');
  add(P_NS.dct + 'created', 'aangemaakt', 'created', 'De datum van aanmaak.', 'Date of creation.');
  add(P_NS.dct + 'modified', 'gewijzigd', 'modified', 'De datum van de laatste wijziging.', 'Date of last modification.');
  add(P_NS.dct + 'rights', 'rechten', 'rights', 'Informatie over rechten.', 'Rights information.');
  add(P_NS.dct + 'license', 'licentie', 'license', 'De licentie van een resource.', 'The license of a resource.');
  add(P_NS.sh + 'path', 'pad', 'path', 'Het pad van een SHACL-eigenschap.', 'The path of a SHACL property.');
  add(P_NS.sh + 'name', 'naam', 'name', 'De naam van een SHACL-eigenschap.', 'The name of a SHACL property.');
  add(P_NS.sh + 'order', 'volgorde', 'order', 'De volgorde van een SHACL-eigenschap.', 'The order of a SHACL property.');
  add(P_NS.sh + 'targetClass', 'doelklasse', 'target class', 'De klasse waarop een vorm gericht is.', 'The class a shape targets.');
  add(P_NS.sh + 'property', 'eigenschap', 'property', 'Een eigenschap van een SHACL-vorm.', 'A property of a SHACL shape.');
  add(P_NS.sh + 'description', 'beschrijving', 'description', 'De beschrijving van een SHACL-vorm.', 'The description of a SHACL shape.');

  add(P_NS.skos + 'editorialNote', 'redactionele noot', 'editorial note', 'Een redactionele opmerking bij een begrip.', 'An editorial note on a concept.');
  add(P_NS.skos + 'changeNote', 'wijzigingsnoot', 'change note', 'Een opmerking over een wijziging.', 'A note about a change.');
  add(P_NS.skos + 'historyNote', 'historiënoot', 'history note', 'Een opmerking over de historie.', 'A note about history.');
  add(P_NS.skos + 'scopeNote', 'bereiknoot', 'scope note', 'Een opmerking over het bereik van een begrip.', 'A note about the scope of a concept.');
  add(P_NS.skos + 'example', 'voorbeeld', 'example', 'Een voorbeeld bij een begrip.', 'An example of a concept.');
  add(P_NS.skos + 'note', 'noot', 'note', 'Een algemene opmerking bij een begrip.', 'A general note on a concept.');
  add(P_NS.skos + 'hiddenLabel', 'verborgen term', 'hidden label', 'Een verborgen naam van een begrip.', 'A hidden name of a concept.');
  add(P_NS.skos + 'notation', 'notatie', 'notation', 'Een notatie van een begrip.', 'A notation of a concept.');
  add(P_NS.skos + 'broader', 'breder', 'broader', 'Een breder begrip.', 'A broader concept.');
  add(P_NS.skos + 'narrower', 'nauwer', 'narrower', 'Een nauwer begrip.', 'A narrower concept.');
  add(P_NS.skos + 'related', 'gerelateerd', 'related', 'Een gerelateerd begrip.', 'A related concept.');
  add(P_NS.skos + 'inScheme', 'in begrippenlijst', 'in scheme', 'De begrippenlijst waarin het begrip staat.', 'The scheme the concept belongs to.');
  add(P_NS.skos + 'exactMatch', 'exacte match', 'exact match', 'Een exact overeenkomend begrip.', 'An exact matching concept.');
  add(P_NS.skos + 'closeMatch', 'nauwe match', 'close match', 'Een nauw overeenkomend begrip.', 'A close matching concept.');
  add(P_NS.skos + 'broadMatch', 'brede match', 'broad match', 'Een breder overeenkomend begrip.', 'A broader matching concept.');
  add(P_NS.skos + 'narrowMatch', 'smalle match', 'narrow match', 'Een smaller overeenkomend begrip.', 'A narrower matching concept.');
  add(P_NS.skos + 'relatedMatch', 'gerelateerde match', 'related match', 'Een gerelateerd overeenkomend begrip.', 'A related matching concept.');

  add(P_NS.dct + 'valid', 'geldig', 'valid', 'De datum vanaf wanneer de zaak geldig is.', 'Date of validity.');
  add(P_NS.dct + 'available', 'beschikbaar', 'available', 'De datum vanaf wanneer de zaak beschikbaar is.', 'Date of availability.');
  add(P_NS.dct + 'conformsTo', 'conformeert aan', 'conforms to', 'De standaard waaraan voldaan wordt.', 'A standard the thing conforms to.');
  add(P_NS.dct + 'hasPart', 'bevat', 'has part', 'Bevat het opgegeven onderdeel.', 'Has the given part.');
  add(P_NS.dct + 'isPartOf', 'is onderdeel van', 'is part of', 'Is onderdeel van het opgegeven geheel.', 'Is part of the given whole.');
  add(P_NS.dct + 'references', 'verwijst naar', 'references', 'Verwijst naar een andere resource.', 'References another resource.');
  add(P_NS.dct + 'isReferencedBy', 'wordt verwezen door', 'is referenced by', 'Wordt verwezen door een andere resource.', 'Is referenced by another resource.');
  add(P_NS.dct + 'requires', 'vereist', 'requires', 'Vereist een andere resource.', 'Requires another resource.');
  add(P_NS.dct + 'isRequiredBy', 'wordt vereist door', 'is required by', 'Wordt vereist door een andere resource.', 'Is required by another resource.');
  add(P_NS.dct + 'replaces', 'vervangt', 'replaces', 'Vervangt een andere resource.', 'Replaces another resource.');
  add(P_NS.dct + 'isReplacedBy', 'wordt vervangen door', 'is replaced by', 'Wordt vervangen door een andere resource.', 'Is replaced by another resource.');
  add(P_NS.dct + 'hasVersion', 'heeft versie', 'has version', 'Heeft de opgegeven versie.', 'Has the given version.');
  add(P_NS.dct + 'isVersionOf', 'is versie van', 'is version of', 'Is een versie van de opgegeven resource.', 'Is a version of the given resource.');
  add(P_NS.dct + 'spatial', 'ruimte', 'spatial', 'De ruimtelijke dekking.', 'Spatial coverage.');
  add(P_NS.dct + 'temporal', 'tijd', 'temporal', 'De tijdelijke dekking.', 'Temporal coverage.');
  add(P_NS.dct + 'coverage', 'dekking', 'coverage', 'De dekking van de zaak.', 'The coverage of the thing.');
  add(P_NS.dct + 'audience', 'doelgroep', 'audience', 'De doelgroep van de zaak.', 'The audience of the thing.');
  add(P_NS.dct + 'provenance', 'herkomst', 'provenance', 'Informatie over de herkomst.', 'Provenance information.');
  add(P_NS.dct + 'rightsHolder', 'rechthebbende', 'rights holder', 'De houder van de rechten.', 'The rights holder.');
  add(P_NS.dct + 'tableOfContents', 'inhoudsopgave', 'table of contents', 'De inhoudsopgave van de zaak.', 'The table of contents.');
  add(P_NS.dct + 'date', 'datum', 'date', 'Een datum die bij de zaak hoort.', 'A date associated with the thing.');

  add(P_NS.dpv + 'hasLegalBasis', 'heeft rechtsgrond', 'has legal basis', 'De rechtsgrond voor de verwerking.', 'The legal basis for processing.');
  add(P_NS.dpv + 'hasPurpose', 'heeft doel', 'has purpose', 'Het doel van de verwerking.', 'The purpose of the processing.');
  add(P_NS.dpv + 'hasPersonalData', 'heeft persoonsgegevens', 'has personal data', 'De verwerkte persoonsgegevens.', 'The personal data processed.');
  add(P_NS.dpv + 'hasDataSubject', 'heeft betrokkene', 'has data subject', 'De betrokkene bij de verwerking.', 'The data subject.');
  add(P_NS.dpv + 'hasProcessing', 'heeft verwerking', 'has processing', 'De verwerkingsactiviteit.', 'The processing activity.');
  add(P_NS.dpv + 'hasRecipient', 'heeft ontvanger', 'has recipient', 'De ontvanger van de gegevens.', 'The recipient of the data.');
  add(P_NS.dpv + 'hasStorage', 'heeft opslag', 'has storage', 'De opslag van de gegevens.', 'The storage of the data.');
  add(P_NS.dpv + 'hasRisk', 'heeft risico', 'has risk', 'Een risico van de verwerking.', 'A risk of the processing.');
  add(P_NS.dpv + 'hasTechnicalMeasure', 'heeft technische maatregel', 'has technical measure', 'Een technische maatregel.', 'A technical measure.');
  add(P_NS.dpv + 'hasOrganisationalMeasure', 'heeft organisatorische maatregel', 'has organisational measure', 'Een organisatorische maatregel.', 'An organisational measure.');
  add(P_NS.dpv + 'hasDataSource', 'heeft databron', 'has data source', 'De bron van de gegevens.', 'The data source.');
  add(P_NS.dpv + 'hasConsent', 'heeft toestemming', 'has consent', 'Toestemming van de betrokkene.', 'Consent of the data subject.');
  add(P_NS.dpv + 'hasContract', 'heeft overeenkomst', 'has contract', 'Een overeenkomst als grondslag.', 'A contract as a basis.');
  add(P_NS.dpv + 'hasLocation', 'heeft locatie', 'has location', 'De locatie van de verwerking.', 'The location of the processing.');
  add(P_NS.dpv + 'hasDuration', 'heeft duur', 'has duration', 'De duur van de verwerking.', 'The duration of the processing.');
  add(P_NS.dpv + 'hasFrequency', 'heeft frequentie', 'has frequency', 'De frequentie van de verwerking.', 'The frequency of the processing.');

  add(P_NS.prov + 'hadPrimarySource', 'had als primaire bron', 'had primary source', 'De oorspronkelijke bron van een zaak.', 'The primary source of a thing.');
  add(P_NS.prov + 'wasAttributedTo', 'is toegeschreven aan', 'was attributed to', 'De partij aan wie een zaak wordt toegeschreven.', 'The party a thing is attributed to.');
  add(P_NS.prov + 'wasGeneratedBy', 'is gegenereerd door', 'was generated by', 'De activiteit die een zaak genereerde.', 'The activity that generated a thing.');
  add(P_NS.prov + 'used', 'gebruikte', 'used', 'Een zaak die door de activiteit is gebruikt.', 'A thing used by the activity.');
  add(P_NS.prov + 'wasInformedBy', 'is geïnformeerd door', 'was informed by', 'Een activiteit waarvan de informatie afkomstig is.', 'An activity that provided information.');
  add(P_NS.prov + 'startedAtTime', 'begon op', 'started at', 'Het starttijdstip van de activiteit.', 'The start time of the activity.');
  add(P_NS.prov + 'endedAtTime', 'eindigde op', 'ended at', 'Het eindtijdstip van de activiteit.', 'The end time of the activity.');
  add(P_NS.prov + 'generatedAtTime', 'gegenereerd op', 'generated at', 'Het moment waarop de zaak is gegenereerd.', 'The time a thing was generated.');
  add(P_NS.prov + 'wasAssociatedWith', 'is geassocieerd met', 'was associated with', 'Een partij betrokken bij de activiteit.', 'A party associated with the activity.');
  add(P_NS.prov + 'actedOnBehalfOf', 'handelde namens', 'acted on behalf of', 'De partij namens wie gehandeld werd.', 'The party an agent acted on behalf of.');
  add(P_NS.prov + 'alternateOf', 'alternatief voor', 'alternate of', 'Een alternatieve weergave van een zaak.', 'An alternate of a thing.');
  add(P_NS.prov + 'hadMember', 'had lid', 'had member', 'Een lid van de collectie.', 'A member of the collection.');
  return b;
})();

const BUNDLE_LEFT_OPERANDS = ODRL_LEFT_OPERANDS.concat([n('odrl', 'purpose')]);
const BUNDLE_OPERATORS = ODRL_OPERATORS.map(([local]) => n('odrl', local));
const BUNDLE_ACTIONS = ODRL_ACTIONS;

/* ---------- State ---------- */

const state = {
  store: new N3.Store(),
  prefixes: Object.assign({}, COMMON_PREFIXES),
  activePolicyIri: null,
  selectedIri: null,
  selectedConstraintOfRule: null,
  lang: 'nl',
  tab: 'policy',
  undo: [],
  redo: [],
  sourceText: '',
  sourceDirty: false,
  sourceError: null,
  parseError: null,
  graphVersion: 0,
  checksCache: null,
  toastTimer: null,
  loading: false,
  expanded: new Set(),
  sidebarExpanded: new Set(),
  groupingDims: new Set(),
  renderKeys: new Set(),
  rawOpen: new Set(),
  blankTurtleNode: null,
  blankTurtleText: '',
  blankTurtleError: null,
  objectQuery: '',
  issueCache: null,
  projectFiles: [],
  projectActive: false,
  projectPrefix: null,
  projectPrefixName: null,
  documentDirty: false,
  cleanSignature: '',
  newPolicyType: 'set',
  sidebarView: 'sets',
  readObjectIri: null,
  createDraft: null
};

const SIDEBAR_VIEWS = [
  { key: 'sets', label: { nl: 'Regelsets', en: 'Sets' }, createLabel: { nl: 'Nieuwe regelset', en: 'New set' }, countOne: { nl: 'regelset', en: 'set' }, countMany: { nl: 'regelsets', en: 'sets' }, creatable: true, policy: true, policyType: ODRL.Set },
  { key: 'offers', label: { nl: 'Aanbiedingen', en: 'Offers' }, createLabel: { nl: 'Nieuw aanbod', en: 'New offer' }, countOne: { nl: 'aanbod', en: 'offer' }, countMany: { nl: 'aanbiedingen', en: 'offers' }, creatable: true, policy: true, policyType: ODRL.Offer },
  { key: 'agreements', label: { nl: 'Overeenkomsten', en: 'Agreements' }, createLabel: { nl: 'Nieuwe overeenkomst', en: 'New agreement' }, countOne: { nl: 'overeenkomst', en: 'agreement' }, countMany: { nl: 'overeenkomsten', en: 'agreements' }, creatable: true, policy: true, policyType: ODRL.Agreement },
  { key: 'requests', label: { nl: 'Verzoeken', en: 'Requests' }, createLabel: { nl: 'Nieuw verzoek', en: 'New request' }, countOne: { nl: 'verzoek', en: 'request' }, countMany: { nl: 'verzoeken', en: 'requests' }, creatable: true, policy: true, policyType: ODRL.Request },
  { key: 'parties', label: { nl: 'Partijen', en: 'Parties' }, createLabel: { nl: 'Nieuwe partij', en: 'New party' }, creatable: true, defaultType: ODRL.Party, types: [ODRL.Party, ODRL.PartyCollection] },
  { key: 'assets', label: { nl: 'Assets', en: 'Assets' }, createLabel: { nl: 'Nieuwe asset', en: 'New asset' }, creatable: true, defaultType: ODRL.Asset, types: [ODRL.Asset, ODRL.AssetCollection] },
  { key: 'actions', label: { nl: 'Acties', en: 'Actions' }, createLabel: { nl: 'Nieuwe actie', en: 'New action' }, creatable: true, defaultType: ODRL.Action, types: [ODRL.Action] },
  { key: 'leftOperands', label: { nl: 'Linker operands', en: 'Left operands' }, createLabel: { nl: 'Nieuwe linker operand', en: 'New left operand' }, creatable: true, defaultType: ODRL.LeftOperand, types: [ODRL.LeftOperand] },
  { key: 'operators', label: { nl: 'Operatoren', en: 'Operators' }, createLabel: { nl: 'Nieuwe operator', en: 'New operator' }, creatable: true, defaultType: ODRL.Operator, types: [ODRL.Operator] },
  { key: 'profiles', label: { nl: 'Profielen', en: 'Profiles' }, createLabel: { nl: 'Nieuw profiel', en: 'New profile' }, creatable: true, defaultType: ODRL.Profile, types: [ODRL.Profile] },
  { key: 'concepts', label: { nl: 'Begrippen', en: 'Concepts' }, createLabel: { nl: 'Nieuw begrip', en: 'New concept' }, creatable: true, defaultType: SKOS_CONCEPT, types: [SKOS_CONCEPT] }
];

function sidebarCategory(key) {
  return SIDEBAR_VIEWS.find(c => c.key === key) || SIDEBAR_VIEWS[0];
}

function T(nl, en) { return state.lang === 'en' ? en : nl; }

const STATIC_I18N = {
  nl: {
    language_switch: 'Taal van de interface',
    redo_title: 'Opnieuw uitvoeren (Ctrl/Cmd+Shift+Z)', redo_aria: 'Opnieuw uitvoeren',
    open_file: 'Open bestand', open_file_title: 'Open een of meerdere Turtle-bestanden',
    download: 'Download', download_title: 'Download het project als Turtle-bestand',
    properties: 'Eigenschappen', toggle_properties: 'Toon of verberg eigenschappen',
    sidebar_aria: 'Project en beleid', new_project: 'Nieuw project', new_project_title: 'Maak een nieuw project',
    new_project_dialog_title: 'Nieuw project',
    new_project_dialog_text: 'Vul de prefixnaam en IRI-prefix in die standaard worden gebruikt voor nieuwe objecten in dit project.',
    new_project_prefix_label: 'IRI-prefix',
    new_project_prefix_help: 'Nieuwe objecten krijgen automatisch een IRI die met deze prefix begint.',
    new_project_prefix_placeholder: 'https://www.example.org/odrl/',
    new_project_prefix_name_label: 'Prefixnaam',
    new_project_prefix_name_help: 'Naam van de prefix in Turtle, zonder dubbele punt.',
    new_project_prefix_name_placeholder: 'ex',
    new_project_prefix_name_invalid: 'Vul een geldige prefixnaam in (zonder dubbele punt), bijvoorbeeld ex of organisatie.',
    new_project_prefix_name_reserved: 'Deze prefixnaam is al in gebruik voor een standaardvocabulaire.',
    new_project_prefix_invalid: 'Vul een geldige absolute IRI-prefix in, bijvoorbeeld https://www.example.org/odrl/.',
    create: 'Aanmaken', save: 'Opslaan',
    project_settings: 'Projectinstellingen', project_settings_title: 'Prefixnaam en IRI-prefix van het project wijzigen',
    project_settings_dialog_title: 'Projectinstellingen',
    project_settings_dialog_text: 'Wijzig de prefixnaam en IRI-prefix die standaard worden gebruikt voor nieuwe objecten in dit project.',
    policy_type_aria: 'Beleidssoort', create_policy: 'Nieuwe policy aanmaken',
    search_placeholder: 'Zoek op label of IRI…', search_aria: 'Zoek object op label of IRI',
    view_kind_aria: 'Soort objecten om te bekijken',
    view: 'Weergave', tab_policy: 'Beleid', tab_source: 'Bron', help: 'Help', help_title: 'Toon de help',
    resize_sidebar: 'Zijbalk breder of smaller maken',
    unsaved_title: 'Wijzigingen niet opgeslagen',
    save_continue: 'Opslaan en doorgaan', discard_continue: 'Doorgaan zonder opslaan', cancel: 'Annuleren'
  },
  en: {
    language_switch: 'Interface language',
    redo_title: 'Redo (Ctrl/Cmd+Shift+Z)', redo_aria: 'Redo',
    open_file: 'Open file', open_file_title: 'Open one or more Turtle files',
    download: 'Download', download_title: 'Download the project as a Turtle file',
    properties: 'Properties', toggle_properties: 'Show or hide Properties',
    sidebar_aria: 'Project and Policies', new_project: 'New project', new_project_title: 'Create a new project',
    new_project_dialog_title: 'New project',
    new_project_dialog_text: 'Enter the prefix name and IRI prefix that will be used by default for new objects in this project.',
    new_project_prefix_label: 'IRI prefix',
    new_project_prefix_help: 'New objects automatically get an IRI that starts with this prefix.',
    new_project_prefix_placeholder: 'https://www.example.org/odrl/',
    new_project_prefix_name_label: 'Prefix name',
    new_project_prefix_name_help: 'Name of the prefix in Turtle, without a colon.',
    new_project_prefix_name_placeholder: 'ex',
    new_project_prefix_name_invalid: 'Enter a valid prefix name (without a colon), for example ex or organisation.',
    new_project_prefix_name_reserved: 'This prefix name is already in use for a standard vocabulary.',
    new_project_prefix_invalid: 'Enter a valid absolute IRI prefix, for example https://www.example.org/odrl/.',
    create: 'Create', save: 'Save',
    project_settings: 'Project settings', project_settings_title: 'Change the project prefix name and IRI prefix',
    project_settings_dialog_title: 'Project settings',
    project_settings_dialog_text: 'Change the prefix name and IRI prefix used by default for new objects in this project.',
    policy_type_aria: 'Policy type', create_policy: 'New Policy',
    search_placeholder: 'Search by label or IRI…', search_aria: 'Search object by label or IRI',
    view_kind_aria: 'Type of objects to view',
    view: 'View', tab_policy: 'Policy', tab_source: 'Source', help: 'Help', help_title: 'Show help',
    resize_sidebar: 'Resize sidebar',
    unsaved_title: 'Unsaved changes',
    save_continue: 'Save and continue', discard_continue: 'Continue without saving', cancel: 'Cancel'
  }
};

function applyStaticTranslations() {
  if (typeof document === 'undefined') return;
  document.documentElement.lang = state.lang;
  const table = STATIC_I18N[state.lang === 'en' ? 'en' : 'nl'];
  document.querySelectorAll('[data-i18n]').forEach(el => {
    const v = table[el.dataset.i18n];
    if (v !== undefined) el.textContent = v;
  });
  document.querySelectorAll('[data-i18n-aria]').forEach(el => {
    const v = table[el.dataset.i18nAria];
    if (v !== undefined) el.setAttribute('aria-label', v);
  });
  document.querySelectorAll('[data-i18n-title]').forEach(el => {
    const v = table[el.dataset.i18nTitle];
    if (v !== undefined) el.setAttribute('title', v);
  });
  document.querySelectorAll('[data-i18n-placeholder]').forEach(el => {
    const v = table[el.dataset.i18nPlaceholder];
    if (v !== undefined) el.setAttribute('placeholder', v);
  });
}

const NEW_POLICY_TYPES = [
  { key: 'set', type: ODRL.Set, label: { nl: 'Regelset (Set)', en: 'Set' }, docName: { nl: 'Nieuwe regelset', en: 'New Set' }, title: { nl: 'Nieuw beleid', en: 'New Policy' } },
  { key: 'offer', type: ODRL.Offer, label: { nl: 'Aanbod (Offer)', en: 'Offer' }, docName: { nl: 'Nieuw aanbod', en: 'New Offer' }, title: { nl: 'Nieuw aanbod', en: 'New Offer' } },
  { key: 'agreement', type: ODRL.Agreement, label: { nl: 'Overeenkomst (Agreement)', en: 'Agreement' }, docName: { nl: 'Nieuwe overeenkomst', en: 'New Agreement' }, title: { nl: 'Nieuwe overeenkomst', en: 'New Agreement' } },
  { key: 'request', type: ODRL.Request, label: { nl: 'Verzoek (Request)', en: 'Request' }, docName: { nl: 'Nieuw verzoek', en: 'New Request' }, title: { nl: 'Nieuw verzoek', en: 'New Request' } }
];
function newPolicyTypeInfo(key) {
  const found = NEW_POLICY_TYPES.find(t => t.key === key) || NEW_POLICY_TYPES[0];
  const pick = (v) => (v && typeof v === 'object') ? T(v.nl, v.en) : v;
  return { ...found, label: pick(found.label), docName: pick(found.docName), title: pick(found.title) };
}

function touchGraph() {
  state.graphVersion += 1;
  state.checksCache = null;
  state.sourceDirty = false;
  state.sourceError = null;
  refreshDocumentDirty();
}

function computeGraphSignature() {
  const parts = state.store.getQuads().map(qd => termKey(qd.subject) + ' ' + qd.predicate.value + ' ' + termKey(qd.object));
  parts.sort();
  return parts.join('\n');
}
function refreshDocumentDirty() {
  state.documentDirty = computeGraphSignature() !== state.cleanSignature;
}
function markDocumentClean() {
  state.cleanSignature = computeGraphSignature();
  state.documentDirty = false;
}
function isDocumentDirty() {
  return !!state.documentDirty || !!state.sourceDirty;
}

/* ---------- Small utilities ---------- */

function esc(v) {
  return String(v == null ? '' : v).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
}
function escAttr(v) { return esc(v); }
function termKey(t) {
  if (!t) return '';
  if (t.termType === 'Literal') return 'l:' + t.value + '|' + (t.language || '') + '|' + (t.datatype ? t.datatype.value : '');
  if (t.termType === 'BlankNode') return 'b:' + t.value;
  return 'n:' + t.value;
}
function isNamed(t) { return !!t && t.termType === 'NamedNode'; }
function isBlank(t) { return !!t && t.termType === 'BlankNode'; }
function isLiteral(t) { return !!t && t.termType === 'Literal'; }
function isNodeTerm(t) { return isNamed(t) || isBlank(t); }
function selectKey(t) {
  if (!t) return '';
  if (isBlank(t)) return '_:' + t.value;
  if (isNamed(t)) return t.value;
  return '';
}
function termFromSelection(key) {
  if (!key) return null;
  if (String(key).startsWith('_:')) return DF.blankNode(String(key).slice(2));
  return nn(key);
}
function compactIri(iri, prefixes) {
  if (!iri) return '';
  const map = prefixes || state.prefixes;
  let best = null;
  for (const [prefix, ns] of Object.entries(map)) {
    if (ns && iri.startsWith(ns) && (!best || ns.length > best.ns.length)) best = { prefix, ns };
  }
  if (best) {
    const local = iri.slice(best.ns.length);
    if (local && !local.includes('/') && !local.includes('#')) return best.prefix + ':' + local;
  }
  return iri;
}
function resolveIri(str) {
  if (str == null) return null;
  let s = String(str).trim();
  if (!s) return null;
  if (s.startsWith('<') && s.endsWith('>')) s = s.slice(1, -1).trim();
  if (/^[a-zA-Z][a-zA-Z0-9+.-]*:\/\//.test(s) || /^urn:/i.test(s) || /^mailto:/i.test(s)) return s;
  const idx = s.indexOf(':');
  if (idx > 0) {
    const prefix = s.slice(0, idx);
    const local = s.slice(idx + 1);
    if (state.prefixes[prefix]) return state.prefixes[prefix] + local;
    // scheme-ish compact IRI such as odrl:read or ex:foo
    if (/^[A-Za-z][A-Za-z0-9_-]*$/.test(prefix)) return state.prefixes[prefix] || (prefix + ':' + local);
  }
  return s;
}
function projectIriBase() {
  return state.projectPrefix || state.prefixes.ex || 'https://voorbeeld.overheid.nl/odrl/';
}
function nsOf(iri) {
  if (!iri) return projectIriBase();
  const i = Math.max(iri.lastIndexOf('#'), iri.lastIndexOf('/'));
  return i >= 0 ? iri.slice(0, i + 1) : projectIriBase();
}
function projectPrefixFromQuads(quads) {
  for (const qd of quads || []) {
    if (qd.predicate.value !== RDF_TYPE.value) continue;
    if (!isNamed(qd.subject) || !isNamed(qd.object)) continue;
    if (!POLICY_TYPE_IRIS.has(qd.object.value)) continue;
    const i = Math.max(qd.subject.value.lastIndexOf('#'), qd.subject.value.lastIndexOf('/'));
    if (i < 0) continue;
    const ns = qd.subject.value.slice(0, i + 1);
    if (/^[a-zA-Z][a-zA-Z0-9+.-]*:/.test(ns)) return ns;
  }
  return null;
}
function prefixNameForNamespace(prefix, prefixes) {
  for (const [name, ns] of Object.entries(prefixes || {})) {
    if (ns === prefix) return name;
  }
  return null;
}
function assignProjectPrefixName(prefix, prefixes) {
  const existing = prefixNameForNamespace(prefix, prefixes);
  if (existing) return existing;
  let base = 'ex';
  if (prefixes[base] && prefixes[base] !== prefix) base = 'project';
  let candidate = base;
  let i = 2;
  while (prefixes[candidate] && prefixes[candidate] !== prefix) candidate = base + (i++);
  prefixes[candidate] = prefix;
  return candidate;
}
function nodeExists(iri) {
  const t = nn(iri);
  return q(t, null, null).length > 0 || q(null, null, t).length > 0;
}
function mintIri(baseIri, slug) {
  const ns = nsOf(baseIri);
  let i = 1;
  while (i < 100000) {
    const cand = ns + slug + '-' + i;
    if (!nodeExists(cand)) return nn(cand);
    i++;
  }
  return nn(ns + slug + '-' + Date.now());
}
function nextVersionIri(iri) {
  let base = iri;
  let num = 2;
  const m = /-v(\d+)$/.exec(iri);
  if (m) {
    base = iri.slice(0, m.index);
    num = parseInt(m[1], 10) + 1;
  }
  let cand = base + '-v' + num;
  while (nodeExists(cand)) {
    num += 1;
    cand = base + '-v' + num;
  }
  return cand;
}
function todayIso() {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return y + '-' + m + '-' + day;
}

/* ---------- Graph query helpers ---------- */

function q(s, p, o, g) {
  return state.store.getQuads(s || null, p || null, o || null, g || null);
}
function objects(s, p) {
  const out = [];
  const seen = new Set();
  for (const qd of state.store.getQuads(s, p, null, null)) {
    const k = termKey(qd.object);
    if (!seen.has(k)) { seen.add(k); out.push(qd.object); }
  }
  return out;
}
function objectFirst(s, p) {
  const qs = state.store.getQuads(s, p, null, null);
  return qs.length ? qs[0].object : null;
}
function subjects(p, o) {
  const out = [];
  const seen = new Set();
  for (const qd of state.store.getQuads(null, p, o, null)) {
    const k = termKey(qd.subject);
    if (!seen.has(k)) { seen.add(k); out.push(qd.subject); }
  }
  return out;
}
function hasQuad(s, p, o) { return state.store.getQuads(s, p, o, null).length > 0; }
function typesOf(s) { return objects(s, RDF_TYPE); }
function hasType(s, t) { return hasQuad(s, RDF_TYPE, t); }
function policyTypeOf(s) {
  const ts = typesOf(s);
  for (const t of ts) if (isNamed(t) && POLICY_TYPE_IRIS.has(t.value)) return t;
  return null;
}
function isPolicyNode(s) { return !!policyTypeOf(s); }
function ruleTypeOf(s) {
  const ts = typesOf(s);
  for (const t of ts) if (isNamed(t) && RULE_TYPE_IRIS.has(t.value)) return RULE_TYPE_IRIS.get(t.value);
  return null;
}
function isRuleNode(s) { return !!ruleTypeOf(s); }
function isConstraintNode(s) {
  return hasType(s, ODRL.Constraint) || hasType(s, ODRL.LogicalConstraint);
}
function isLogicalConstraint(s) {
  return hasType(s, ODRL.LogicalConstraint) || LOGICAL_PREDS.some(p => q(s, p, null).length > 0);
}
function getNamedNodes() {
  const map = new Map();
  for (const qd of state.store.getQuads()) {
    if (isNamed(qd.subject)) map.set(qd.subject.value, qd.subject);
    if (isNamed(qd.object)) map.set(qd.object.value, qd.object);
  }
  return [...map.values()];
}
function getRuleLinks(policy) {
  const out = [];
  const seen = new Set();
  for (const [pred, kind] of [[ODRL.permission, 'permission'], [ODRL.prohibition, 'prohibition'], [ODRL.obligation, 'duty'], [ODRL.duty, 'duty']]) {
    for (const o of objects(policy, pred)) {
      if (!isNodeTerm(o)) continue;
      const k = termKey(o);
      if (seen.has(k)) continue;
      seen.add(k);
      out.push({ rule: o, kind: ruleTypeOf(o) || kind, linkKind: kind });
    }
  }
  return out;
}
function policiesHavingRule(rule) {
  const ps = [];
  const seen = new Set();
  for (const p of RULE_LINK_PREDS) {
    for (const s of subjects(p, rule)) {
      if (isPolicyNode(s) && !seen.has(termKey(s))) { seen.add(termKey(s)); ps.push(s); }
    }
  }
  return ps;
}

/* ---------- Literals, labels, definitions ---------- */

const LABEL_BY_LANG_ORDER = [DCT_TITLE, SKOS_PREF, RDFS_LABEL];

function literalsFor(s, pred) {
  return q(s, pred, null).map(qd => qd.object).filter(isLiteral);
}
function pickLangLiteral(s, predOrder, lang) {
  const lits = [];
  for (const p of predOrder) {
    for (const l of literalsFor(s, p)) lits.push(l);
  }
  if (!lits.length) return null;
  const exact = lits.find(l => l.language && l.language.toLowerCase() === lang);
  if (exact) return { literal: exact, exact: true, untagged: false };
  const untagged = lits.find(l => !l.language);
  if (untagged) return { literal: untagged, exact: false, untagged: true };
  const other = lits.find(l => l.language && l.language.toLowerCase() !== lang);
  if (other) return { literal: other, exact: false, untagged: false };
  return null;
}
function bundleGet(iri) { return BUNDLE[iri] || null; }
function labelInfo(t, opts) {
  const o = opts || {};
  const lang = (o.lang || state.lang).toLowerCase();
  if (!t) return { text: '', source: 'none', literal: null, iri: null };
  if (isLiteral(t)) return { text: t.value, source: 'literal', literal: t, iri: null };
  if (isBlank(t)) {
    const predOrder = o.preferTitle ? [DCT_TITLE, SKOS_PREF, RDFS_LABEL] : [SKOS_PREF, RDFS_LABEL, DCT_TITLE];
    const data = pickLangLiteral(t, predOrder, lang);
    if (data) return { text: data.literal.value, source: 'data', literal: data.literal, iri: null, exact: data.exact };
    return { text: o.fallback || '', source: 'blank', literal: null, iri: null };
  }
  const iri = t.value;
  const predOrder = o.preferTitle ? [DCT_TITLE, SKOS_PREF, RDFS_LABEL] : [SKOS_PREF, RDFS_LABEL, DCT_TITLE];
  const data = pickLangLiteral(t, predOrder, lang);
  const be = bundleGet(iri);
  if (data && data.exact) return { text: data.literal.value, source: 'data', literal: data.literal, iri, exact: true };
  if (be && be.label[lang]) return { text: be.label[lang], source: 'bundle', literal: null, iri, exact: true };
  if (data && data.untagged) return { text: data.literal.value, source: 'data', literal: data.literal, iri, exact: false };
  if (be) {
    const anyBe = be.label[lang] || be.label.nl || be.label.en;
    if (data) return { text: data.literal.value, source: 'data', literal: data.literal, iri, exact: false };
    if (anyBe) return { text: anyBe, source: 'bundle', literal: null, iri, exact: false };
  }
  if (data) return { text: data.literal.value, source: 'data', literal: data.literal, iri, exact: false };
  return { text: compactIri(iri), source: 'none', literal: null, iri, exact: false };
}
function labelFor(t, opts) { return labelInfo(t, opts).text; }
function titleFor(t) { return labelInfo(t, { preferTitle: true }).text; }

function definitionInfo(t, opts) {
  const o = opts || {};
  const lang = (o.lang || state.lang).toLowerCase();
  if (!isNodeTerm(t)) return { text: '', source: 'none', literal: null, predicate: null };
  if (isBlank(t)) {
    const predOrder = o.preferDescription ? [DCT_DESC, SKOS_DEF, RDFS_COMMENT] : [SKOS_DEF, DCT_DESC, RDFS_COMMENT];
    const data = pickLangLiteral(t, predOrder, lang);
    if (data) return { text: data.literal.value, source: 'data', literal: data.literal, predicate: null };
    return { text: '', source: 'none', literal: null, predicate: null };
  }
  const iri = t.value;
  const predOrder = o.preferDescription ? [DCT_DESC, SKOS_DEF, RDFS_COMMENT] : [SKOS_DEF, DCT_DESC, RDFS_COMMENT];
  const data = pickLangLiteral(t, predOrder, lang);
  const be = bundleGet(iri);
  if (data && data.exact) return { text: data.literal.value, source: 'data', literal: data.literal, predicate: null };
  if (be && be.def[lang]) return { text: be.def[lang], source: 'bundle', literal: null, predicate: null };
  if (data && data.untagged) return { text: data.literal.value, source: 'data', literal: data.literal, predicate: null };
  if (be) {
    const anyBe = be.def[lang] || be.def.nl || be.def.en;
    if (data) return { text: data.literal.value, source: 'data', literal: data.literal, predicate: null };
    if (anyBe) return { text: anyBe, source: 'bundle', literal: null, predicate: null };
  }
  if (data) return { text: data.literal.value, source: 'data', literal: data.literal, predicate: null };
  return { text: '', source: 'none', literal: null, predicate: null };
}
function definitionFor(t, opts) { return definitionInfo(t, opts).text; }

function getLabelInData(t, lang) {
  if (!isNodeTerm(t)) return null;
  const predOrder = [SKOS_PREF, RDFS_LABEL, DCT_TITLE];
  const lits = [];
  for (const p of predOrder) for (const l of literalsFor(t, p)) lits.push(l);
  if (!lits.length) return null;
  const exact = lits.find(l => l.language && l.language.toLowerCase() === (lang || state.lang));
  return exact || lits.find(l => !l.language) || lits[0];
}
function getDefinitionInData(t, lang) {
  if (!isNodeTerm(t)) return null;
  const predOrder = [SKOS_DEF, DCT_DESC, RDFS_COMMENT];
  const lits = [];
  for (const p of predOrder) for (const l of literalsFor(t, p)) lits.push(l);
  if (!lits.length) return null;
  const exact = lits.find(l => l.language && l.language.toLowerCase() === (lang || state.lang));
  return exact || lits.find(l => !l.language) || lits[0];
}
function labelHasLangTag(t) {
  if (!isNamed(t)) return true;
  const lits = [];
  for (const p of [SKOS_PREF, RDFS_LABEL, DCT_TITLE]) for (const l of literalsFor(t, p)) lits.push(l);
  if (lits.length) return lits.some(l => l.language);
  const be = bundleGet(t.value);
  return !!(be && (be.label[state.lang] || be.label.nl || be.label.en));
}

/* ---------- Display helpers for values ---------- */

function formatDateValue(v) {
  if (!v) return '';
  const s = String(v);
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(s);
  if (!m) return s;
  return m[3] + '-' + m[2] + '-' + m[1];
}
function literalDisplay(l) {
  if (!isLiteral(l)) return '';
  const dt = l.datatype ? l.datatype.value : '';
  if (l.language) return l.value;
  if (dt === P_NS.xsd + 'boolean') return l.value === 'true' ? 'waar' : 'false' ? 'onwaar' : l.value;
  return l.value;
}
function listItems(term) {
  if (!term) return [];
  const out = [];
  let cur = term;
  let guard = 0;
  while (cur && !(isNamed(cur) && cur.value === P_NS.rdf + 'nil')) {
    const first = state.store.getQuads(cur, RDF_FIRST, null, null)[0];
    if (!first) break;
    out.push(first.object);
    const rest = state.store.getQuads(cur, RDF_REST, null, null)[0];
    if (!rest) break;
    cur = rest.object;
    if (++guard > 200) break;
  }
  return out;
}
function isRdfList(term) {
  return !!term && isBlank(term) && (q(term, RDF_FIRST, null).length > 0 || q(term, RDF_REST, null).length > 0);
}
function valueDisplayHtml(t, opts) {
  const o = opts || {};
  if (!t) return '<span class="form-empty-value">—</span>';
  if (isLiteral(t)) return esc(literalDisplay(t));
  if (isNamed(t)) {
    if (o.useLabel) {
      const li = labelInfo(t);
      const cls = 'term' + (!o.quiet && li.source === 'none' ? ' unlabeled' : '');
      return '<button type="button" class="' + cls + '" data-select="' + escAttr(t.value) + '" title="' + escAttr(t.value) + '">' + esc(li.text) + '</button>';
    }
    return esc(compactIri(t.value));
  }
  if (isRdfList(t)) return listItems(t).map(x => valueDisplayHtml(x, { useLabel: true, quiet: o.quiet })).join(', ');
  if (isBlank(t)) return '';
  return esc(String(t.value || ''));
}

/* ---------- Statusberekening en realisatie ---------- */

function markerOf(node) {
  if (hasType(node, DPV_TECH)) return 'technical';
  if (hasType(node, DPV_ORG)) return 'organisational';
  return null;
}
function isNamedConstraint(node) {
  return isNamed(node) && isConstraintNode(node);
}
function getActionInfo(rule) {
  const actionTerms = objects(rule, ODRL.action);
  let core = null;
  let wrapper = null;
  let refinements = [];
  for (const at of actionTerms) {
    if (isNamed(at)) {
      if (!core) core = at;
      const refs = objects(at, ODRL.refinement);
      if (refs.length) { wrapper = at; refinements = refinements.concat(refs); }
    } else if (isNodeTerm(at)) {
      const v = objectFirst(at, RDF_VALUE);
      if (v && isNamed(v) && !core) core = v;
      if (!wrapper) wrapper = at;
      refinements = refinements.concat(objects(at, ODRL.refinement));
    }
  }
  return { core, wrapper, refinements };
}
function getRuleAssignees(rule) { return objects(rule, ODRL.assignee); }
function getRuleTargets(rule) { return objects(rule, ODRL.target); }
function getRuleConditions(rule) {
  const map = new Map();
  const add = (term, source) => {
    if (!isNodeTerm(term)) return;
    if (!isConstraintNode(term) && !isLogicalConstraint(term)) return;
    const k = termKey(term);
    if (!map.has(k)) map.set(k, { term, sources: new Set() });
    map.get(k).sources.add(source);
  };
  for (const c of objects(rule, ODRL.constraint)) add(c, 'constraint');
  for (const c of objects(rule, ODRL.refinement)) add(c, 'refinement');
  const ai = getActionInfo(rule);
  for (const c of ai.refinements) add(c, 'action-refinement');
  for (const a of getRuleAssignees(rule)) {
    if (isNodeTerm(a)) for (const c of objects(a, ODRL.refinement)) add(c, 'party-refinement');
    if (isNodeTerm(a)) {
      for (const src of objects(a, ODRL.source)) {
        if (isNodeTerm(src)) for (const c of objects(src, ODRL.refinement)) add(c, 'party-refinement');
      }
    }
  }
  for (const t of getRuleTargets(rule)) {
    if (isNodeTerm(t)) for (const c of objects(t, ODRL.refinement)) add(c, 'asset-refinement');
  }
  return [...map.values()].map(x => x.term);
}
function getRuleNamedConditions(rule) {
  return getRuleConditions(rule).filter(isNamedConstraint);
}
function isRealisationTarget(t) {
  if (!isNamed(t)) return false;
  if (isNamedConstraint(t)) return true;
  const rt = ruleTypeOf(t);
  if (rt && hasQuad(t, ODRL.uid, null)) return true;
  if (rt === 'duty') return true;
  return false;
}
function realisationSourcesFor(target) {
  return subjects(PROV_DERIVED, target).filter(s => isNodeTerm(s));
}
function isRealizedTarget(target) {
  return realisationSourcesFor(target).length > 0;
}
function realisationTargetsFrom(source) {
  return objects(source, PROV_DERIVED).filter(isRealisationTarget);
}
function computeRuleStatus(rule) {
  const rt = ruleTypeOf(rule);
  if (!rt) return null;
  const hasUid = q(rule, ODRL.uid, null).length > 0;
  if (!hasUid) {
    return {
      status: 'na', label: T('Geen status', 'No status'), qlabel: T('Regel zonder odrl:uid is niet als realisatiedoel aanwijsbaar.', 'A Rule without odrl:uid cannot be identified as a realisation target.'),
      ruleRealized: false, counting: [], namedConditions: [], exempt: false, reason: 'no-uid', rule
    };
  }
  if (markerOf(rule)) {
    return {
      status: 'exempt', label: T('Geen status (gemarkeerd)', 'No status (marked)'), qlabel: T('Deze regel is als geheel gemarkeerd en telt niet mee in de status.', 'This Rule as a whole is marked and does not count towards the status.'),
      ruleRealized: isRealizedTarget(rule), counting: [], namedConditions: getRuleNamedConditions(rule),
      exempt: true, reason: 'rule-marker', rule, marker: markerOf(rule)
    };
  }
  const named = getRuleNamedConditions(rule);
  const counting = named.filter(c => !markerOf(c));
  const ruleRealized = isRealizedTarget(rule);
  const details = counting.map(c => ({ node: c, realized: isRealizedTarget(c) }));
  const allConditions = details.length === 0 ? true : details.every(d => d.realized);
  let status;
  if (details.length === 0) status = ruleRealized ? 'full' : 'none';
  else if (ruleRealized && allConditions) status = 'full';
  else if (ruleRealized || allConditions) status = 'partial';
  else status = 'none';
  const labelMap = { full: T('Volledig gerealiseerd', 'Fully realised'), partial: T('Deels gerealiseerd', 'Partially realised'), none: T('Niet gerealiseerd', 'Not realised') };
  return {
    status, label: labelMap[status], ruleRealized, counting, namedConditions: named, details,
    exempt: false, reason: 'normal', rule
  };
}
function conditionState(condition, rule) {
  if (!isNamed(condition)) return { state: 'exempt', reason: 'blank', marker: null, text: T('ongenoemd — niet aanwijsbaar', 'unnamed — cannot be identified') };
  const cm = markerOf(condition);
  if (cm) return { state: 'exempt', reason: 'condition-marker', marker: cm, text: cm === 'technical' ? T('technisch — telt niet mee', 'technical — does not count') : T('organisatorisch — telt niet mee', 'organisational — does not count') };
  if (rule && markerOf(rule)) return { state: 'exempt', reason: 'rule-marker', marker: markerOf(rule), text: T('regel gemarkeerd — telt niet mee', 'Rule marked — does not count') };
  const real = isRealizedTarget(condition);
  return { state: real ? 'realized' : 'unrealized', reason: 'normal', text: real ? T('gedekt', 'covered') : T('niet gedekt', 'not covered') };
}
function policyVersionInfo(policy) {
  const vf = objectFirst(policy, SCHEMA_VALID_FROM);
  const vt = objectFirst(policy, SCHEMA_VALID_THROUGH);
  const issued = objectFirst(policy, DCT_ISSUED);
  const from = vf && isLiteral(vf) ? vf.value.slice(0, 10) : null;
  const through = vt && isLiteral(vt) ? vt.value.slice(0, 10) : null;
  const today = todayIso();
  let status = null;
  if (from || through) {
    if (from && from > today) status = 'future';
    else if (through && today >= through) status = 'superseded';
    else status = 'current';
  } else if (hasQuad(policy, PROV_SPECIALIZATION, null)) {
    status = 'current';
  }
  return {
    from, through, issued: issued && isLiteral(issued) ? issued.value.slice(0, 10) : null,
    status, hasVersionData: !!(from || through || hasQuad(policy, PROV_SPECIALIZATION, null)),
    fromTyped: !vf || (isLiteral(vf) && (vf.datatype.value === XSD.date.value || vf.datatype.value === XSD.dateTime.value)),
    throughTyped: !vt || (isLiteral(vt) && (vt.datatype.value === XSD.date.value || vt.datatype.value === XSD.dateTime.value)),
    issuedTyped: !issued || (isLiteral(issued) && (issued.datatype.value === XSD.date.value || issued.datatype.value === XSD.dateTime.value))
  };
}
function versionStatusMeta(status) {
  switch (status) {
    case 'current': return { key: 'current', label: T('Huidig', 'Current'), cls: 'status-full', icon: 'check' };
    case 'future': return { key: 'future', label: T('Toekomstig', 'Future'), cls: 'type', icon: 'clock' };
    case 'superseded': return { key: 'superseded', label: T('Vervallen', 'Superseded'), cls: 'neutral', icon: 'minus' };
    case 'terminated': return { key: 'terminated', label: T('Beëindigd', 'Terminated'), cls: 'neutral', icon: 'minus' };
    default: return { key: 'none', label: T('Geen status', 'No status'), cls: 'neutral', icon: 'minus' };
  }
}
function ruleStatusMeta(status) {
  switch (status) {
    case 'full': return { label: T('Volledig gerealiseerd', 'Fully realised'), cls: 'status-full', icon: 'check' };
    case 'partial': return { label: T('Deels gerealiseerd', 'Partially realised'), cls: 'status-partial', icon: 'half' };
    case 'none': return { label: T('Niet gerealiseerd', 'Not realised'), cls: 'status-none', icon: 'x' };
    case 'exempt': return { label: T('Geen status (gemarkeerd)', 'No status (marked)'), cls: 'status-exempt', icon: 'minus' };
    default: return { label: T('Geen status', 'No status'), cls: 'status-exempt', icon: 'minus' };
  }
}
function typeLabel(key) {
  return key === 'permission' ? T('Toestemming', 'Permission') : key === 'prohibition' ? T('Verbod', 'Prohibition') : key === 'duty' ? T('Plicht', 'Duty') : T('Regel', 'Rule');
}
function policyTypeLabel(typeIri) {
  if (!typeIri) return T('Beleid', 'Policy');
  return mapPolicyTypeShort(typeIri.value) || labelFor(typeIri);
}
function mapPolicyTypeShort(iri) {
  const m = {
    [ODRL.Set.value]: T('Regelset', 'Set'), [ODRL.Offer.value]: T('Aanbod', 'Offer'),
    [ODRL.Agreement.value]: T('Overeenkomst', 'Agreement'), [ODRL.Request.value]: T('Verzoek', 'Request'),
    [ODRL.Ticket.value]: T('Kaart', 'Ticket'), [ODRL.Assertion.value]: T('Verklaring', 'Assertion'),
    [ODRL.Privacy.value]: T('Privacybeleid', 'Privacy'), [ODRL.Policy.value]: T('Beleid', 'Policy')
  };
  return m[iri] || null;
}
function policyLinkMeaning(fromIri, toIri) {
  const f = mapPolicyTypeShort(fromIri);
  const t = mapPolicyTypeShort(toIri);
  if (!f || !t) return null;
  let key = null;
  if (fromIri === ODRL.Agreement.value && toIri === ODRL.Offer.value) key = 'Agreement>Offer';
  else if (fromIri === ODRL.Agreement.value && toIri === ODRL.Request.value) key = 'Agreement>Request';
  else if (fromIri === ODRL.Request.value && toIri === ODRL.Offer.value) key = 'Request>Offer';
  const m = key ? POLICY_LINK_MEANINGS[key] : null;
  return m ? T(m.nl, m.en) : null;
}

/* ---------- Dimensies & grouping ---------- */

function getDimensions() {
  const dims = subjects(RDF_TYPE, QB_DIMENSION).filter(isNamed);
  return dims.map(d => {
    const orderObj = objectFirst(d, SH_ORDER);
    return { node: d, iri: d.value, label: labelFor(d), order: orderObj && isLiteral(orderObj) ? parseFloat(orderObj.value) : 999 };
  }).sort((a, b) => (a.order - b.order) || a.label.localeCompare(b.label, 'nl'));
}
function getSelectedGroupingDims() {
  const dims = getDimensions();
  if (!state.groupingDims || state.groupingDims.size === 0) return [];
  return dims.filter(d => state.groupingDims.has(d.iri));
}
function resetViewStateForGraph() {
  state.expanded = new Set();
  state.sidebarExpanded = new Set();
  state.renderKeys = new Set();
  state.rawOpen = new Set();
  state.readObjectIri = null;
  state.blankTurtleNode = null;
  state.blankTurtleText = '';
  state.blankTurtleError = null;
  state.objectQuery = '';
  state.groupingDims = new Set();
}

function collectAllExpandKeys() {
  const keys = new Set();
  const policyIri = state.activePolicyIri;
  if (!policyIri) return keys;
  keys.add('policy|' + policyIri + '|details');
  const links = getRuleLinks(nn(policyIri));
  for (const item of links) keys.add('rule|' + policyIri + '|' + termKey(item.rule));
  const dims = getSelectedGroupingDims();
  if (!dims.length) return keys;
  const walk = (ruleItems, idx, parentKey) => {
    if (idx >= dims.length) return;
    const dim = dims[idx];
    const groups = new Map();
    const outside = [];
    for (const item of ruleItems) {
      const dv = getDimensionValue(item.rule, dim.iri);
      if (dv.state === 'ok' && dv.value) {
        const k = termKey(dv.value);
        if (!groups.has(k)) groups.set(k, { value: dv.value, rules: [] });
        groups.get(k).rules.push(item);
      } else {
        outside.push(item);
      }
    }
    for (const g of groups.values()) {
      const key = 'grp|' + policyIri + '|' + dim.iri + '|' + termKey(g.value) + '|' + (parentKey || '');
      keys.add(key);
      walk(g.rules, idx + 1, key);
    }
    if (outside.length) {
      const key = 'grp|' + policyIri + '|' + dim.iri + '|__outside__|' + (parentKey || '');
      keys.add(key);
      walk(outside, idx + 1, key);
    }
  };
  walk(links, 0, 'root');
  return keys;
}
function getDimensionRefinements(rule, dimIri) {
  const ai = getActionInfo(rule);
  return ai.refinements.filter(c => objects(c, ODRL.leftOperand).some(lo => isNamed(lo) && lo.value === dimIri));
}
function getDimensionValue(rule, dimIri) {
  const refs = getDimensionRefinements(rule, dimIri);
  if (!refs.length) return { state: 'none', refs: [] };
  if (refs.length > 1) return { state: 'ambiguous', refs, node: refs[0], value: objectFirst(refs[0], ODRL.rightOperand) };
  const c = refs[0];
  const ro = objectFirst(c, ODRL.rightOperand);
  if (isRdfList(ro)) return { state: 'ambiguous', refs, node: c, value: ro };
  return { state: 'ok', refs, node: c, value: ro };
}
function getDimensionValueCandidates(dimIri) {
  const map = new Map();
  for (const qd of q(null, ODRL.leftOperand, nn(dimIri))) {
    for (const ro of q(qd.subject, ODRL.rightOperand, null)) {
      const o = ro.object;
      if (isNamed(o) || isLiteral(o)) map.set(termKey(o), o);
    }
  }
  // also concepts/values that appear as rightOperands with any other dimension values
  return [...map.values()];
}

/* ---------- Domeinvormen (SHACL) ---------- */

function getSuperClasses(classes) {
  const out = new Set(classes.map(c => c.value));
  const queue = [...classes];
  let guard = 0;
  while (queue.length && guard++ < 500) {
    const c = queue.shift();
    for (const sup of objects(c, RDFS_SUBCLASS)) {
      if (isNamed(sup) && !out.has(sup.value)) {
        out.add(sup.value);
        queue.push(sup);
      }
    }
  }
  return out;
}
function getShapeFormInfo(shape) {
  const propShapes = objects(shape, SH_PROPERTY).filter(isNodeTerm);
  let isForm = false;
  const fields = [];
  for (const ps of propShapes) {
    const hasPresentation = q(ps, SH_NAME, null).length > 0 || q(ps, DASH_VIEWER, null).length > 0 || q(ps, DASH_PROPERTY_ROLE, null).length > 0;
    if (hasPresentation) isForm = true;
    const path = objectFirst(ps, SH_PATH);
    const names = {};
    for (const l of literalsFor(ps, SH_NAME)) names[(l.language || '').toLowerCase()] = l.value;
    const orderObj = objectFirst(ps, SH_ORDER);
    const order = orderObj && isLiteral(orderObj) ? parseFloat(orderObj.value) : 999;
    const group = objectFirst(ps, SH_GROUP);
    let groupInfo = null;
    if (isNodeTerm(group)) {
      const go = objectFirst(group, SH_ORDER);
      const gl = {};
      for (const l of literalsFor(group, RDFS_LABEL).concat(literalsFor(group, SKOS_PREF)).concat(literalsFor(group, DCT_TITLE))) gl[(l.language || '').toLowerCase()] = l.value;
      groupInfo = { node: group, order: go && isLiteral(go) ? parseFloat(go.value) : 999, labels: gl };
    }
    const minCountObj = objectFirst(ps, SH_MIN_COUNT);
    const minCount = minCountObj && isLiteral(minCountObj) ? (parseInt(minCountObj.value, 10) || 0) : 0;
    fields.push({
      node: ps, path, names, order, group: groupInfo, minCount,
      viewer: objectFirst(ps, DASH_VIEWER),
      role: objectFirst(ps, DASH_PROPERTY_ROLE),
      classes: objects(ps, n('sh', 'class')).filter(isNamed),
      descriptions: Object.fromEntries(literalsFor(ps, SH_DESCRIPTION).map(l => [(l.language || '').toLowerCase(), l.value]))
    });
  }
  return { shape, isForm, fields, targetClasses: objects(shape, SH_TARGET_CLASS).filter(isNamed) };
}
function getFormShapes() {
  return subjects(RDF_TYPE, SH_NODE_SHAPE).filter(isNodeTerm).map(getShapeFormInfo);
}
function findFormShape(node, shapes) {
  const all = shapes || getFormShapes();
  const directTypes = typesOf(node).filter(isNamed);
  if (!directTypes.length) return null;
  const superCls = getSuperClasses(directTypes);
  const matches = all.filter(s => s.isForm && s.targetClasses.some(tc => superCls.has(tc.value)));
  return matches.length ? matches[0] : null;
}
function shortClassLabel(shape) {
  const tcs = shape.targetClasses.filter(isNamed);
  for (const tc of tcs) {
    const alts = literalsFor(tc, SKOS_ALT);
    const exact = alts.find(l => (l.language || '').toLowerCase() === state.lang);
    const any = exact || alts.find(l => !l.language) || alts[0];
    if (any) return { text: any.value, full: labelFor(tc) };
  }
  if (tcs.length) return { text: labelFor(tcs[0]), full: labelFor(tcs[0]) };
  return { text: 'Resource', full: 'Resource' };
}

/* ---------- Collectiehiërarchie ---------- */

function collectionChildren(node) {
  return subjects(ODRL.partOf, node).filter(isNodeTerm);
}
function isCollectionNode(node) {
  return hasType(node, ODRL.AssetCollection) || hasType(node, ODRL.PartyCollection) || collectionChildren(node).length > 0;
}

/* ---------- Beleidsoverzicht en versies ---------- */

function getAllPolicies() {
  const map = new Map();
  for (const t of POLICY_TYPES) {
    for (const s of subjects(RDF_TYPE, t)) if (isNamed(s)) map.set(s.value, s);
  }
  return [...map.values()];
}
function getPolicyStatusLabel(policy) {
  const vi = policyVersionInfo(policy);
  return vi.status;
}
function pickDefaultPolicy() {
  const policies = getAllPolicies();
  if (!policies.length) return null;
  const sets = policies.filter(p => hasType(p, ODRL.Set));
  const candidates = sets.length ? sets : policies;
  let best = null, bestScore = -1;
  for (const p of candidates) {
    const st = getPolicyStatusLabel(p);
    let score = 0;
    if (st === 'current') score += 10;
    if (st === 'future') score += 4;
    if (hasQuad(p, ODRL.permission, null) || hasQuad(p, ODRL.prohibition, null)) score += 3;
    if (!hasQuad(p, PROV_SPECIALIZATION, null)) score += 1;
    const nRules = getRuleLinks(p).length;
    score += Math.min(nRules, 5);
    if (score > bestScore) { bestScore = score; best = p; }
  }
  return best ? best.value : policies[0].value;
}
function getPolicyGroups() {
  const policies = getAllPolicies();
  const groups = new Map();
  for (const p of policies) {
    const identity = objectFirst(p, PROV_SPECIALIZATION);
    const key = isNamed(identity) ? identity.value : p.value;
    if (!groups.has(key)) {
      groups.set(key, { key, identity: isNamed(identity) ? identity : null, title: isNamed(identity) ? (labelFor(identity, { preferTitle: true })) : titleFor(p), versions: [] });
    }
    groups.get(key).versions.push(p);
  }
  const arr = [...groups.values()];
  for (const g of arr) {
    g.versions.sort((a, b) => {
      const fa = objectFirst(a, SCHEMA_VALID_FROM);
      const fb = objectFirst(b, SCHEMA_VALID_FROM);
      const ia = objectFirst(a, DCT_ISSUED);
      const ib = objectFirst(b, DCT_ISSUED);
      const sa = (fa && isLiteral(fa) ? fa.value : (ia && isLiteral(ia) ? ia.value : '')) + a.value;
      const sb = (fb && isLiteral(fb) ? fb.value : (ib && isLiteral(ib) ? ib.value : '')) + b.value;
      return sa.localeCompare(sb);
    });
    const anyCurrent = g.versions.some(v => getPolicyStatusLabel(v) === 'current');
    const anyFuture = g.versions.some(v => getPolicyStatusLabel(v) === 'future');
    g.status = anyCurrent ? 'current' : anyFuture ? 'future' : (g.versions.length ? 'terminated' : 'none');
  }
  arr.sort((a, b) => a.title.localeCompare(b.title, 'nl') || a.key.localeCompare(b.key));
  return arr;
}

/* ---------- Visuele kwaliteit per object (Visualisation Note) ---------- */

function issueItem(level, text) { return { level: level, text: text }; }
function dedupeIssues(list) {
  const seen = new Set();
  const out = [];
  for (const it of list || []) {
    const k = it.level + '|' + it.text;
    if (!seen.has(k)) { seen.add(k); out.push(it); }
  }
  return out;
}

function isVocabularyTermNode(node) {
  if (!isNamed(node)) return false;
  const termTypes = [
    ODRL.Action.value, ODRL.LeftOperand.value, ODRL.Operator.value,
    SKOS_CONCEPT.value, QB_DIMENSION.value, n('owl', 'Class').value,
    n('rdfs', 'Class').value, SH_NODE_SHAPE.value
  ];
  if (typesOf(node).some(t => isNamed(t) && termTypes.includes(t.value))) return true;
  for (const pred of [ODRL.action, ODRL.leftOperand, ODRL.operator, ODRL.rightOperand]) {
    for (const qd of q(null, pred, null)) {
      if (isNamed(qd.object) && qd.object.value === node.value) return true;
      if (pred === ODRL.rightOperand && isRdfList(qd.object)) {
        if (listItems(qd.object).some(it => isNamed(it) && it.value === node.value)) return true;
      }
    }
  }
  return false;
}

function checkTermReference(node, labelWord, issues) {
  if (!isNamed(node)) return;
  if (labelInfo(node).source === 'none') {
    issues.push(issueItem('warn', T(labelWord + ' ' + compactIri(node.value) + ' heeft geen label.', labelWord + ' ' + compactIri(node.value) + ' has no label.')));
  }
  if (isVocabularyTermNode(node) && !definitionInfo(node).text) {
    issues.push(issueItem('info', T(labelWord + ' ' + labelFor(node) + ' heeft geen korte definitie.', labelWord + ' ' + labelFor(node) + ' has no short definition.')));
  }
}
function checkValueLabel(node, issues) {
  if (!isNamed(node)) return;
  if (labelInfo(node).source === 'none') {
    issues.push(issueItem('warn', T('Waarde ' + compactIri(node.value) + ' heeft geen label.', 'Value ' + compactIri(node.value) + ' has no label.')));
  } else if (isVocabularyTermNode(node) && !definitionInfo(node).text) {
    issues.push(issueItem('info', T('Waarde ' + labelFor(node) + ' heeft geen korte definitie.', 'Value ' + labelFor(node) + ' has no short definition.')));
  }
}

function policyObjectIssues(policy) {
  const issues = [];
  const vi = policyVersionInfo(policy);
  if (hasQuad(policy, PROV_SPECIALIZATION, null)) {
    const identity = objectFirst(policy, PROV_SPECIALIZATION);
    if (!isNodeTerm(identity)) {
      issues.push(issueItem('warn', T('prov:specializationOf verwijst niet naar een identiteitsknoop.', 'prov:specializationOf does not point to a version identity node.')));
    } else if (labelInfo(identity, { preferTitle: true }).source === 'none') {
      issues.push(issueItem('warn', T('De versie-identiteit heeft geen dct:title.', 'The version identity has no dct:title.')));
    }
    if (!vi.from) issues.push(issueItem('warn', T('Deze versie heeft geen schema:validFrom.', 'This version has no schema:validFrom.')));
  }
  if (vi.issued && !vi.issuedTyped) issues.push(issueItem('warn', T('dct:issued is geen getypeerde xsd:date of xsd:dateTime.', 'dct:issued is not a typed xsd:date or xsd:dateTime.')));
  if (vi.from && !vi.fromTyped) issues.push(issueItem('warn', T('schema:validFrom is geen getypeerde datum.', 'schema:validFrom is not a typed date.')));
  if (vi.through && !vi.throughTyped) issues.push(issueItem('warn', T('schema:validThrough is geen getypeerde datum.', 'schema:validThrough is not a typed date.')));
  for (const prev of objects(policy, PROV_REVISION)) {
    if (isNodeTerm(prev) && !isPolicyNode(prev)) {
      issues.push(issueItem('warn', T('prov:wasRevisionOf verwijst naar iets dat geen getypeerde policy is.', 'prov:wasRevisionOf points to something that is not a typed Policy.')));
      break;
    }
  }
  const versions = subjects(PROV_SPECIALIZATION, policy).filter(isNodeTerm);
  if (versions.length) {
    for (const v of versions) {
      if (!isPolicyNode(v)) issues.push(issueItem('warn', T('Versie ' + labelFor(v) + ' is niet als policy getypeerd.', 'Version ' + labelFor(v) + ' is not typed as a Policy.')));
    }
  }
  return issues;
}

function dimensionObjectIssues(node) {
  const issues = [];
  const dims = getDimensions();
  if (dims.length > 1 && q(node, SH_ORDER, null).length === 0) {
    issues.push(issueItem('info', T('sh:order ontbreekt; de nestvolgorde van dimensies is niet expliciet vastgelegd.', 'sh:order is missing; the nesting order of dimensions is not explicit.')));
  }
  const allRules = getAllPolicies().flatMap(p => getRuleLinks(p)).map(x => x.rule);
  const uniqueRules = [...new Set(allRules.map(termKey))].map(k => allRules.find(r => termKey(r) === k));
  let ambiguous = 0, wrongOp = 0, multiVal = 0;
  const values = new Map();
  for (const r of uniqueRules) {
    const refs = getDimensionRefinements(r, node.value);
    if (refs.length > 1) ambiguous++;
    for (const c of refs) {
      const ops = objects(c, ODRL.operator);
      if (ops.length !== 1 || !isNamed(ops[0]) || ops[0].value !== ODRL.eq.value) wrongOp++;
      const ros = objects(c, ODRL.rightOperand);
      if (ros.length !== 1 || isRdfList(ros[0])) multiVal++;
      else values.set(termKey(ros[0]), ros[0]);
    }
  }
  if (ambiguous) issues.push(issueItem('warn', T(ambiguous + ' regel(s) hebben meer dan één refinement op deze dimensie.', ambiguous + ' Rule(s) have more than one refinement on this dimension.')));
  if (wrongOp) issues.push(issueItem('warn', T(wrongOp + ' refinement(s) op deze dimensie gebruiken niet odrl:eq.', wrongOp + ' refinement(s) on this dimension do not use odrl:eq.')));
  if (multiVal) issues.push(issueItem('warn', T(multiVal + ' refinement(s) op deze dimensie hebben niet precies één waarde.', multiVal + ' refinement(s) on this dimension do not have exactly one value.')));
  for (const v of values.values()) {
    if (isNamed(v) && labelInfo(v).source === 'none') {
      issues.push(issueItem('warn', T('Dimensiewaarde ' + compactIri(v.value) + ' heeft geen label.', 'Dimension value ' + compactIri(v.value) + ' has no label.')));
    }
  }
  return issues;
}

function ruleObjectIssues(rule) {
  const issues = [];
  const policies = policiesHavingRule(rule);
  if (policies.length > 1 && !isNamed(rule)) {
    issues.push(issueItem('warn', T('Deze regel wordt door meerdere policies gedeeld maar heeft geen eigen IRI.', 'This Rule is shared by multiple Policies but has no own IRI.')));
  }
  if (!hasQuad(rule, ODRL.uid, null)) {
    issues.push(issueItem('warn', T('Deze regel heeft geen odrl:uid en is niet als realisatiedoel aanwijsbaar.', 'This Rule has no odrl:uid and cannot be identified as a realisation target.')));
  }
  if (!q(rule, ODRL.action, null).length) {
    issues.push(issueItem('warn', T('De regel heeft geen odrl:action.', 'The Rule has no odrl:action.')));
  }
  const hasRuleTarget = q(rule, ODRL.target, null).length > 0;
  const hasPolicyTarget = policies.some(p => q(p, ODRL.target, null).length > 0);
  if (!hasRuleTarget && !hasPolicyTarget) {
    issues.push(issueItem('warn', T('De regel heeft geen odrl:target (en het beleid ook niet).', 'The Rule has no odrl:target (and neither does the Policy).')));
  }
  for (const c of getRuleConditions(rule)) {
    if (!isNamed(c)) {
      issues.push(issueItem('info', T('Een voorwaarde is een anonieme knoop; deze is niet aanwijsbaar in realisatie-links.', 'A Constraint is a blank node; it cannot be identified in realisation links.')));
    } else if (labelInfo(c).source === 'none') {
      issues.push(issueItem('warn', T('Voorwaarde ' + compactIri(c.value) + ' heeft geen label.', 'Constraint ' + compactIri(c.value) + ' has no label.')));
    }
  }
  for (const dim of getDimensions()) {
    const refs = getDimensionRefinements(rule, dim.iri);
    if (refs.length > 1) {
      issues.push(issueItem('warn', T('De regel heeft ' + refs.length + ' refinements op dimensie ' + dim.label + '; de groepering is niet ondubbelzinnig.', 'The Rule has ' + refs.length + ' refinements on dimension ' + dim.label + '; grouping is ambiguous.')));
    }
    for (const c of refs) {
      const ops = objects(c, ODRL.operator);
      if (ops.length !== 1 || !isNamed(ops[0]) || ops[0].value !== ODRL.eq.value) {
        issues.push(issueItem('warn', T('De refinement op dimensie ' + dim.label + ' gebruikt niet precies odrl:eq.', 'The refinement on dimension ' + dim.label + ' does not use exactly odrl:eq.')));
      }
      const ros = objects(c, ODRL.rightOperand);
      if (ros.length !== 1 || isRdfList(ros[0])) {
        issues.push(issueItem('warn', T('De refinement op dimensie ' + dim.label + ' heeft niet precies één rightOperand.', 'The refinement on dimension ' + dim.label + ' does not have exactly one rightOperand.')));
      }
    }
  }
  return issues;
}

function constraintObjectIssues(c) {
  const issues = [];
  if (isLogicalConstraint(c)) {
    const preds = LOGICAL_PREDS.filter(p => q(c, p, null).length > 0);
    if (preds.length !== 1) {
      issues.push(issueItem('warn', T('Een logische voorwaarde moet precies één van and, or, xone of andSequence gebruiken.', 'A logical Constraint must use exactly one of and, or, xone or andSequence.')));
    }
    return issues;
  }
  const lo = objectFirst(c, ODRL.leftOperand);
  const op = objectFirst(c, ODRL.operator);
  const ros = objects(c, ODRL.rightOperand);
  if (!lo) issues.push(issueItem('warn', T('De voorwaarde heeft geen leftOperand.', 'The Constraint has no leftOperand.')));
  else checkTermReference(lo, T('Linker operand', 'Left operand'), issues);
  if (!op) issues.push(issueItem('warn', T('De voorwaarde heeft geen operator.', 'The Constraint has no operator.')));
  else checkTermReference(op, T('Operator', 'Operator'), issues);
  if (!ros.length) issues.push(issueItem('warn', T('De voorwaarde heeft geen rightOperand.', 'The Constraint has no rightOperand.')));
  for (const ro of ros) {
    if (isNamed(ro)) checkValueLabel(ro, issues);
    else if (isRdfList(ro)) for (const it of listItems(ro)) if (isNamed(it)) checkValueLabel(it, issues);
  }
  return issues;
}

function collectionObjectIssues(node) {
  const issues = [];
  const seen = new Set();
  const checkLevel = (member) => {
    const ts = typesOf(member).filter(isNamed);
    const levels = ts.filter(t => t.value !== ODRL.Asset.value && t.value !== ODRL.AssetCollection.value &&
      t.value !== ODRL.Party.value && t.value !== ODRL.PartyCollection.value);
    if (!levels.length) {
      issues.push(issueItem('warn', T('Collectielid ' + labelFor(member) + ' heeft geen rdf:type voor zijn niveau.', 'Collection member ' + labelFor(member) + ' has no rdf:type for its level.')));
    }
    for (const l of levels) {
      if (labelInfo(l).source === 'none') issues.push(issueItem('warn', T('Niveauklasse ' + compactIri(l.value) + ' heeft geen label.', 'Level class ' + compactIri(l.value) + ' has no label.')));
    }
    if (isNamed(member) && labelInfo(member).source === 'none') {
      issues.push(issueItem('warn', T('Collectielid ' + compactIri(member.value) + ' heeft geen label.', 'Collection member ' + compactIri(member.value) + ' has no label.')));
    }
  };
  if (hasQuad(node, ODRL.partOf, null)) checkLevel(node);
  const walk = (parent) => {
    for (const ch of collectionChildren(parent)) {
      const k = termKey(ch);
      if (seen.has(k)) continue;
      seen.add(k);
      checkLevel(ch);
      walk(ch);
    }
  };
  walk(node);
  return issues;
}

function shaclRequiredIssues(node, shape) {
  const issues = [];
  if (!shape) return issues;
  for (const f of shape.fields) {
    if (!f.minCount || f.minCount <= 0) continue;
    if (!f.path || !isNamed(f.path)) continue;
    if (q(node, f.path, null).length === 0) {
      const name = f.names[state.lang] || f.names.nl || f.names.en || Object.values(f.names)[0] || labelFor(f.path);
      issues.push(issueItem('warn', T('Verplichte eigenschap ' + name + ' is niet ingevuld.', 'Required property ' + name + ' is not filled in.')));
    }
  }
  return issues;
}

function shapeObjectIssues(shape) {
  const issues = [];
  if (!shape.targetClasses.length) issues.push(issueItem('warn', T('De NodeShape heeft geen sh:targetClass.', 'The NodeShape has no sh:targetClass.')));
  if (!shape.fields.length) issues.push(issueItem('warn', T('De NodeShape heeft geen sh:property-velden.', 'The NodeShape has no sh:property fields.')));
  if (!shape.isForm) issues.push(issueItem('info', T('Geen presentatie-eigenschappen (sh:name, dash:viewer of dash:propertyRole); dit is geen form shape.', 'No presentation properties (sh:name, dash:viewer or dash:propertyRole); this is not a form shape.')));
  for (const f of shape.fields) {
    const pathLabel = f.path && isNamed(f.path) ? compactIri(f.path.value) : 'zonder pad';
    if (!Object.keys(f.names).length) issues.push(issueItem('warn', T('Formulierveld ' + pathLabel + ' heeft geen sh:name.', 'Form field ' + pathLabel + ' has no sh:name.')));
    if (f.order >= 999) issues.push(issueItem('warn', T('Formulierveld ' + pathLabel + ' heeft geen sh:order.', 'Form field ' + pathLabel + ' has no sh:order.')));
    if (f.group && !(f.group.labels.nl || f.group.labels.en || Object.keys(f.group.labels).length)) {
      issues.push(issueItem('warn', T('De sh:PropertyGroup bij veld ' + pathLabel + ' heeft geen label.', 'The sh:PropertyGroup for field ' + pathLabel + ' has no label.')));
    }
  }
  for (const tc of shape.targetClasses) {
    if (labelInfo(tc).source === 'none') issues.push(issueItem('warn', T('Doelklasse ' + compactIri(tc.value) + ' heeft geen label.', 'Target class ' + compactIri(tc.value) + ' has no label.')));
  }
  return issues;
}

function computeObjectIssues(node) {
  if (!isNodeTerm(node)) return [];
  const issues = [];
  if (isNamed(node)) {
    const li = labelInfo(node, { preferTitle: isPolicyNode(node) });
    if (li.source === 'none') {
      issues.push(issueItem('warn', T('Geen label gevonden. Voeg rdfs:label, skos:prefLabel of dct:title toe (liefst met taaltag).', 'No label found. Add rdfs:label, skos:prefLabel or dct:title (preferably with a language tag).')));
    } else if (li.source === 'data' && !labelHasLangTag(node)) {
      issues.push(issueItem('info', T('Het label heeft geen taaltag; voeg @nl of @en toe.', 'The label has no language tag; add @nl or @en.')));
    }
    if (isVocabularyTermNode(node) && !definitionInfo(node).text) {
      issues.push(issueItem('info', T('Geen korte definitie gevonden (skos:definition, dct:description of rdfs:comment).', 'No short definition found (skos:definition, dct:description or rdfs:comment).')));
    }
  }
  if (isPolicyNode(node) || hasType(node, ODRL.Policy)) issues.push(...policyObjectIssues(node));
  if (isRuleNode(node)) issues.push(...ruleObjectIssues(node));
  if (isConstraintNode(node) || isLogicalConstraint(node)) issues.push(...constraintObjectIssues(node));
  if (hasType(node, QB_DIMENSION)) issues.push(...dimensionObjectIssues(node));
  if (isCollectionNode(node)) issues.push(...collectionObjectIssues(node));
  if (hasType(node, SH_NODE_SHAPE)) {
    issues.push(...shapeObjectIssues(getShapeFormInfo(node)));
  } else {
    const shape = findFormShape(node);
    if (shape) {
      issues.push(...shaclRequiredIssues(node, shape));
      issues.push(...shapeObjectIssues(shape));
    }
  }
  if (isBlank(node) && q(node, SH_PATH, null).length > 0) {
    const path = objectFirst(node, SH_PATH);
    const pathLabel = path && isNamed(path) ? compactIri(path.value) : 'zonder pad';
    if (!q(node, SH_NAME, null).length) issues.push(issueItem('warn', T('Formulierveld ' + pathLabel + ' heeft geen sh:name.', 'Form field ' + pathLabel + ' has no sh:name.')));
    if (!q(node, SH_ORDER, null).length) issues.push(issueItem('warn', T('Formulierveld ' + pathLabel + ' heeft geen sh:order.', 'Form field ' + pathLabel + ' has no sh:order.')));
    const group = objectFirst(node, SH_GROUP);
    if (isNodeTerm(group) && !literalsFor(group, RDFS_LABEL).length && !literalsFor(group, SKOS_PREF).length) {
      issues.push(issueItem('warn', T('De sh:PropertyGroup bij veld ' + pathLabel + ' heeft geen label.', 'The sh:PropertyGroup for field ' + pathLabel + ' has no label.')));
    }
  }
  return dedupeIssues(issues);
}

function getObjectIssues(node) {
  if (!isNodeTerm(node)) return [];
  if (!state.issueCache || state.issueCache.version !== state.graphVersion) {
    state.issueCache = { version: state.graphVersion, map: new Map() };
  }
  const key = termKey(node);
  if (state.issueCache.map.has(key)) return state.issueCache.map.get(key);
  const list = computeObjectIssues(node);
  state.issueCache.map.set(key, list);
  return list;
}

/* ---------- Parsing & serialising ---------- */

function parseTurtle(text, options) {
  return new Promise((resolve, reject) => {
    try {
      const parser = new N3.Parser(options || undefined);
      const quads = [];
      let prefixes = {};
      parser.parse(text, (error, qd, pref) => {
        if (error) { reject(error); return; }
        if (qd) quads.push(qd);
        else { prefixes = pref || {}; resolve({ quads, prefixes }); }
      });
    } catch (e) { reject(e); }
  });
}
function serializeQuads(quads, options) {
  const o = options || {};
  return new Promise((resolve, reject) => {
    try {
      const prefixes = {};
      if (o.usePrefixes !== false) {
        for (const [p, ns] of Object.entries(state.prefixes)) {
          if (ns) prefixes[p] = ns;
        }
      }
      const writer = new N3.Writer({ prefixes });
      writer.addQuads(quads);
      writer.end((error, result) => {
        if (error) reject(error); else resolve(result);
      });
    } catch (e) { reject(e); }
  });
}
function serializeTurtle() {
  return serializeQuads(state.store.getQuads());
}
function blankNodeSubgraphQuads(node) {
  if (!isBlank(node)) return [];
  const blanks = new Set([node.value]);
  const out = new Map();
  const keyOf = (qd) => termKey(qd.subject) + '|' + qd.predicate.value + '|' + termKey(qd.object);
  let changed = true;
  let guard = 0;
  while (changed && guard++ < 100) {
    changed = false;
    for (const qd of state.store.getQuads()) {
      const sBlankIn = isBlank(qd.subject) && blanks.has(qd.subject.value);
      const oBlankIn = isNodeTerm(qd.object) && isBlank(qd.object) && blanks.has(qd.object.value);
      if (sBlankIn) {
        out.set(keyOf(qd), qd);
        if (isNodeTerm(qd.object) && isBlank(qd.object) && !blanks.has(qd.object.value)) {
          blanks.add(qd.object.value);
          changed = true;
        }
      } else if (oBlankIn) {
        out.set(keyOf(qd), qd);
        if (isBlank(qd.subject) && !blanks.has(qd.subject.value)) {
          blanks.add(qd.subject.value);
          changed = true;
        }
      }
    }
  }
  return [...out.values()];
}
function serializeBlankNodeSubgraph(node) {
  return serializeQuads(blankNodeSubgraphQuads(node), { usePrefixes: false });
}
function mergePrefixes(parsed) {
  const out = Object.assign({}, COMMON_PREFIXES);
  if (parsed) for (const [p, ns] of Object.entries(parsed)) if (ns) out[p] = ns;
  return out;
}
function applyParsedTurtle(parsed, text, fileName) {
  state.store = new N3.Store(parsed.quads);
  state.prefixes = mergePrefixes(parsed.prefixes);
  state.undo = [];
  state.redo = [];
  state.sourceText = text;
  state.parseError = null;
  state.sourceError = null;
  state.sourceDirty = false;
  state.sourceVersion = -1;
  state.graphVersion += 1;
  state.checksCache = null;
  state.tab = 'policy';
  resetViewStateForGraph();
  state.activePolicyIri = pickDefaultPolicy();
  state.selectedIri = state.activePolicyIri;
  state.projectFiles = fileName ? [fileName] : [];
  markDocumentClean();
  ensureSelections();
  return true;
}

function loadTurtle(text, sourceLabel, docName) {
  return parseTurtle(text).then(parsed => applyParsedTurtle(parsed, text, docName || sourceLabel || T('Bestand', 'File'))).catch(err => {
    state.parseError = (err && err.message) ? err.message : String(err);
    return false;
  });
}

/* ---------- Graph mutation primitives ---------- */

function addQuad(s, p, o) {
  if (!p) return;
  state.store.addQuad(quad(s, p, o));
}
function removeQuad(s, p, o) {
  for (const qd of state.store.getQuads(s, p, o, null)) state.store.removeQuad(qd);
}
function removeQuads(s, p, o) {
  const qs = state.store.getQuads(s || null, p || null, o || null, null);
  for (const qd of qs) state.store.removeQuad(qd);
}
function snapshotQuads() {
  return state.store.getQuads().map(qd => quad(qd.subject, qd.predicate, qd.object, qd.graph));
}
function ensureSelections() {
  const policies = getAllPolicies();
  if (!state.activePolicyIri || !policies.some(p => p.value === state.activePolicyIri)) {
    state.activePolicyIri = pickDefaultPolicy();
  }
  if (!state.selectedIri && state.activePolicyIri) state.selectedIri = state.activePolicyIri;
  if (state.selectedIri && !isKnownNodeValue(state.selectedIri)) {
    state.selectedIri = state.activePolicyIri;
  }
}
function isKnownNodeValue(key) {
  if (key == null) return false;
  if (String(key).startsWith('_:')) {
    const b = DF.blankNode(String(key).slice(2));
    return q(b, null, null).length > 0 || q(null, null, b).length > 0;
  }
  const t = nn(key);
  if (q(t, null, null).length > 0 || q(null, null, t).length > 0) return true;
  if (BUNDLE[key]) return true;
  if (String(key).startsWith(P_NS.odrl)) return true;
  return false;
}
function mutate(fn, opts) {
  const o = opts || {};
  const creating = !!state.createDraft;
  if (!creating) {
    const before = snapshotQuads();
    state.undo.push(before);
    if (state.undo.length > 60) state.undo.shift();
    state.redo = [];
  }
  fn();
  if (o.policy !== undefined) state.activePolicyIri = o.policy;
  if (o.select !== undefined) state.selectedIri = o.select;
  ensureSelections();
  touchGraph();
  renderAll();
  if (o.focusKey) restoreFocus(o.focusKey);
  if (o.toast) showToast(o.toast);
}
function undo() {
  if (state.createDraft) return;
  if (!state.undo.length) { showToast(T('Niets om ongedaan te maken.', 'Nothing to undo.')); return; }
  const current = snapshotQuads();
  const prev = state.undo.pop();
  state.redo.push(current);
  state.store = new N3.Store(prev);
  ensureSelections();
  touchGraph();
  state.sourceText = '';
  renderAll();
  showToast(T('Ongedaan gemaakt.', 'Undone.'));
}
function redo() {
  if (state.createDraft) return;
  if (!state.redo.length) { showToast(T('Niets om opnieuw uit te voeren.', 'Nothing to redo.')); return; }
  const current = snapshotQuads();
  const next = state.redo.pop();
  state.undo.push(current);
  state.store = new N3.Store(next);
  ensureSelections();
  touchGraph();
  state.sourceText = '';
  renderAll();
  showToast(T('Opnieuw uitgevoerd.', 'Redone.'));
}

function setLiteralLang(node, pred, lang, value) {
  const useLang = lang || '';
  for (const qd of state.store.getQuads(node, pred, null, null)) {
    if (isLiteral(qd.object) && ((qd.object.language || '') === useLang)) state.store.removeQuad(qd);
  }
  const v = value == null ? '' : String(value);
  if (v.trim() !== '') addQuad(node, pred, useLang ? lit(v, useLang) : lit(v));
}
function setLabelValue(node, lang, value, preferTitle) {
  const order = preferTitle ? [DCT_TITLE, SKOS_PREF, RDFS_LABEL] : [SKOS_PREF, RDFS_LABEL, DCT_TITLE];
  let pred = order.find(p => q(node, p, null).length > 0);
  if (!pred) pred = preferTitle ? DCT_TITLE : (isPolicyNode(node) ? DCT_TITLE : RDFS_LABEL);
  setLiteralLang(node, pred, lang, value);
}
function setDefinitionValue(node, lang, value, preferDescription) {
  const order = preferDescription ? [DCT_DESC, SKOS_DEF, RDFS_COMMENT] : [SKOS_DEF, DCT_DESC, RDFS_COMMENT];
  let pred = order.find(p => q(node, p, null).length > 0);
  if (!pred) pred = preferDescription ? DCT_DESC : SKOS_DEF;
  setLiteralLang(node, pred, lang, value);
}
function setDateLiteral(node, pred, value) {
  removeQuads(node, pred, null);
  if (value && String(value).trim()) addQuad(node, pred, lit(String(value).trim(), XSD.date));
}
function setSingleNode(node, pred, iriStr, datalistKind) {
  removeQuads(node, pred, null);
  const s = (iriStr || '').trim();
  if (!s) return;
  const iri = resolveIri(s);
  if (iri) addQuad(node, pred, nn(iri));
}
function cloneSubjectTo(src, dst, skipPreds) {
  const skip = new Set((skipPreds || []).map(p => p.value));
  for (const qd of state.store.getQuads(src, null, null, null)) {
    if (skip.has(qd.predicate.value)) continue;
    addQuad(dst, qd.predicate, qd.object);
  }
}
function replaceList(oldHead, items) {
  removeQuads(null, ODRL.rightOperand, oldHead);
  removeListQuads(oldHead);
  if (!items.length) return;
  let head = null, prev = null;
  for (const item of items) {
    const cell = bn();
    addQuad(cell, RDF_FIRST, item);
    if (prev) addQuad(prev, RDF_REST, cell); else head = cell;
    prev = cell;
  }
  if (prev) addQuad(prev, RDF_REST, RDF_NIL);
  return head;
}
function removeListQuads(head) {
  if (!head || !isBlank(head)) return;
  let cur = head;
  let guard = 0;
  while (cur && isBlank(cur) && guard++ < 500) {
    const rest = objectFirst(cur, RDF_REST);
    removeQuads(cur, null, null);
    cur = rest;
  }
}
function ensureActionWrapper(rule) {
  const aq = state.store.getQuads(rule, ODRL.action, null, null);
  let at = aq.length ? aq[0].object : null;
  if (at && isBlank(at)) return at;
  if (at && isNamed(at)) {
    const wrapper = bn();
    removeQuads(rule, ODRL.action, null);
    addQuad(rule, ODRL.action, wrapper);
    addQuad(wrapper, RDF_VALUE, at);
    return wrapper;
  }
  const wrapper = bn();
  addQuad(rule, ODRL.action, wrapper);
  addQuad(wrapper, RDF_VALUE, ODRL.use);
  return wrapper;
}
function setRuleAction(rule, iriStr) {
  const iri = resolveIri(iriStr || '');
  if (!iri) return;
  const actionTerm = nn(iri);
  const ai = getActionInfo(rule);
  if (ai.wrapper && isBlank(ai.wrapper)) {
    removeQuads(ai.wrapper, RDF_VALUE, null);
    addQuad(ai.wrapper, RDF_VALUE, actionTerm);
  } else {
    removeQuads(rule, ODRL.action, null);
    addQuad(rule, ODRL.action, actionTerm);
  }
}
function setRuleType(rule, newTypeKey) {
  const oldKey = ruleTypeOf(rule);
  const typeMap = { permission: ODRL.Permission, prohibition: ODRL.Prohibition, duty: ODRL.Duty };
  if (oldKey === newTypeKey) return;
  if (oldKey) removeQuad(rule, RDF_TYPE, typeMap[oldKey]);
  addQuad(rule, RDF_TYPE, typeMap[newTypeKey]);
  const oldPred = oldKey ? POLICY_LINK_FOR_TYPE[oldKey] : null;
  const newPred = POLICY_LINK_FOR_TYPE[newTypeKey];
  if (oldPred) {
    for (const qd of state.store.getQuads(null, oldPred, rule, null)) {
      if (isPolicyNode(qd.subject)) {
        state.store.removeQuad(qd);
        addQuad(qd.subject, newPred, rule);
      }
    }
  }
}
function setPolicyType(node, typeIri) {
  if (!isNodeTerm(node) || !typeIri) return;
  const target = nn(typeIri);
  if (!POLICY_TYPE_IRIS.has(target.value) || target.value === ODRL.Policy.value) return;
  for (const t of POLICY_TYPES) removeQuad(node, RDF_TYPE, t);
  addQuad(node, RDF_TYPE, target);
}
function toggleMarker(node, markerKind, on) {
  const target = markerKind === 'technical' ? DPV_TECH : DPV_ORG;
  const other = markerKind === 'technical' ? DPV_ORG : DPV_TECH;
  if (on) {
    removeQuad(node, RDF_TYPE, other);
    addQuad(node, RDF_TYPE, target);
  } else {
    removeQuad(node, RDF_TYPE, target);
  }
}
function createNewPolicy() {
  const base = projectIriBase();
  const iri = (() => {
    let i = 1;
    while (nodeExists(base + 'nieuw-beleid-' + i)) i++;
    return base + 'nieuw-beleid-' + i;
  })();
  const node = nn(iri);
  mutate(() => {
    addQuad(node, RDF_TYPE, ODRL.Set);
    addQuad(node, ODRL.uid, node);
    addQuad(node, DCT_TITLE, lit(T('Nieuw beleid', 'New Policy'), state.lang));
    addQuad(node, DCT_DESC, lit('', state.lang));
    addQuad(node, DCT_ISSUED, lit(todayIso(), XSD.date));
    addQuad(node, SCHEMA_VALID_FROM, lit(todayIso(), XSD.date));
  }, { policy: iri, select: iri, toast: T('Nieuwe regelset aangemaakt.', 'New Set created.') });
}
function firstOfTypes(typeList) {
  for (const t of typeList) {
    const s = subjects(RDF_TYPE, t).filter(isNamed);
    if (s.length) return s[0];
  }
  return null;
}
function addRule(kind) {
  const draftPolicy = state.createDraft && isPolicyNode(nn(state.createDraft.iri)) ? state.createDraft.iri : null;
  const active = draftPolicy || state.activePolicyIri;
  if (!active) { showToast(T('Open of maak eerst een beleid.', 'Open or create a Policy first.')); return; }
  const policy = nn(active);
  const typeMap = { permission: ODRL.Permission, prohibition: ODRL.Prohibition, duty: ODRL.Duty };
  const labelText = kind === 'permission' ? T('Nieuwe toestemming', 'New Permission') : kind === 'prohibition' ? T('Nieuw verbod', 'New Prohibition') : T('Nieuwe plicht', 'New Duty');
  const rule = mintIri(active, 'regel-' + (kind === 'permission' ? 'toegang' : kind === 'prohibition' ? 'verbod' : 'plicht'));
  // pick sensible defaults from existing policy rules or graph
  const existingLinks = getRuleLinks(policy).map(x => x.rule);
  let defAssignee = null, defTarget = null;
  for (const r of existingLinks) {
    if (!defAssignee) defAssignee = getRuleAssignees(r)[0] || null;
    if (!defTarget) defTarget = getRuleTargets(r)[0] || null;
  }
  if (!defAssignee) defAssignee = firstOfTypes([ODRL.PartyCollection, ODRL.Party]);
  if (!defTarget) defTarget = firstOfTypes([ODRL.AssetCollection, ODRL.Asset]);
  mutate(() => {
    addQuad(rule, RDF_TYPE, typeMap[kind]);
    addQuad(rule, ODRL.uid, rule);
    addQuad(rule, RDFS_LABEL, lit(labelText, state.lang));
    addQuad(rule, ODRL.action, ODRL.use);
    if (defAssignee) addQuad(rule, ODRL.assignee, defAssignee);
    if (defTarget) addQuad(rule, ODRL.target, defTarget);
    addQuad(policy, POLICY_LINK_FOR_TYPE[kind], rule);
  }, { select: draftPolicy ? draftPolicy : rule.value, toast: T(labelText + ' toegevoegd aan dit beleid.', labelText + ' added to this Policy.') });
}
function removeRuleFromPolicy(ruleIri) {
  const draftPolicy = state.createDraft && isPolicyNode(nn(state.createDraft.iri)) ? state.createDraft.iri : null;
  const active = draftPolicy || state.activePolicyIri;
  const policy = active ? nn(active) : null;
  if (!policy) return;
  const rule = nn(ruleIri);
  mutate(() => {
    for (const pred of RULE_LINK_PREDS) removeQuad(policy, pred, rule);
  }, { select: draftPolicy ? draftPolicy : active, toast: T('Regel losgekoppeld van dit beleid. Gebruik Ongedaan om terug te halen.', 'Rule unlinked from this Policy. Use Undo to restore.') });
}
function setDimensionValue(rule, dimIri, valueStr) {
  const dim = nn(dimIri);
  const wrapper = ensureActionWrapper(rule);
  const refs = objects(wrapper, ODRL.refinement).filter(c => objects(c, ODRL.leftOperand).some(lo => isNamed(lo) && lo.value === dimIri));
  if (!valueStr) {
    for (const c of refs) removeQuad(wrapper, ODRL.refinement, c);
    return;
  }
  const value = nn(resolveIri(valueStr));
  let c = refs[0];
  if (!c) {
    const dimLocal = compactIri(dimIri).split(':').pop() || 'dimensie';
    c = mintIri(rule.value, 'vw-' + dimLocal);
    addQuad(c, RDF_TYPE, ODRL.Constraint);
    addQuad(c, ODRL.leftOperand, dim);
    addQuad(c, ODRL.operator, ODRL.eq);
    addQuad(wrapper, ODRL.refinement, c);
  }
  removeQuads(c, ODRL.rightOperand, null);
  addQuad(c, ODRL.rightOperand, value);
}
function addConstraintToRule(rule) {
  const existingVals = [];
  for (const qd of q(null, ODRL.rightOperand, null)) if (isNamed(qd.object)) existingVals.push(qd.object);
  const guess = existingVals[0] || null;
  const c = mintIri(rule.value, 'vw');
  mutate(() => {
    addQuad(c, RDF_TYPE, ODRL.Constraint);
    addQuad(c, RDFS_LABEL, lit(T('Nieuwe voorwaarde', 'New Constraint'), state.lang));
    addQuad(c, ODRL.leftOperand, ODRL.purpose);
    addQuad(c, ODRL.operator, ODRL.eq);
    if (guess) addQuad(c, ODRL.rightOperand, guess); else addQuad(c, ODRL.rightOperand, lit(T('waarde', 'value')));
    addQuad(rule, ODRL.constraint, c);
  }, { select: c.value, toast: T('Voorwaarde toegevoegd.', 'Constraint added.') });
}
function removeConstraintFromRule(ruleIri, constraintKey) {
  const rule = termFromSelection(ruleIri);
  const c = termFromSelection(constraintKey);
  if (!rule || !c) return;
  const ai = getActionInfo(rule);
  mutate(() => {
    removeQuad(rule, ODRL.constraint, c);
    removeQuad(rule, ODRL.refinement, c);
    if (ai.wrapper) removeQuad(ai.wrapper, ODRL.refinement, c);
    for (const a of getRuleAssignees(rule)) {
      if (isNodeTerm(a)) removeQuad(a, ODRL.refinement, c);
      if (isNodeTerm(a)) for (const src of objects(a, ODRL.source)) if (isNodeTerm(src)) removeQuad(src, ODRL.refinement, c);
    }
    for (const t of getRuleTargets(rule)) if (isNodeTerm(t)) removeQuad(t, ODRL.refinement, c);
    // Clean up if no longer referenced
    const still = q(null, ODRL.constraint, c).length + q(null, ODRL.refinement, c).length;
    if (!still) removeAllQuadsOfTerm(c);
    cleanupUnreferencedBlanks();
  }, { select: selectKey(rule), toast: T('Voorwaarde verwijderd uit de regel.', 'Constraint removed from Rule.') });
}
function createNewVersion() {
  const active = state.activePolicyIri;
  if (!active) return;
  const oldP = nn(active);
  const newIri = nextVersionIri(active);
  const newP = nn(newIri);
  const today = todayIso();
  mutate(() => {
    let identity = objectFirst(oldP, PROV_SPECIALIZATION);
    if (!isNodeTerm(identity)) {
      const idIri = /-v\d+$/.test(oldP.value) ? oldP.value.replace(/-v\d+$/, '') : oldP.value + '-identiteit';
      identity = nn(idIri);
      addQuad(identity, RDF_TYPE, PROV_ENTITY);
      const tl = pickLangLiteral(oldP, [DCT_TITLE, SKOS_PREF, RDFS_LABEL], state.lang);
      if (tl) addQuad(identity, DCT_TITLE, tl.literal);
      addQuad(oldP, PROV_SPECIALIZATION, identity);
    }
    cloneSubjectTo(oldP, newP, [SCHEMA_VALID_FROM, SCHEMA_VALID_THROUGH, DCT_ISSUED, PROV_REVISION, PROV_SPECIALIZATION]);
    removeQuads(newP, ODRL.uid, null);
    addQuad(newP, ODRL.uid, newP);
    const versionMatch = /-v(\d+)$/.exec(newIri);
    const newVersionNum = versionMatch ? parseInt(versionMatch[1], 10) : 2;
    for (const qd of state.store.getQuads(newP, DCT_TITLE, null, null)) {
      if (!isLiteral(qd.object)) continue;
      let nextTitle = qd.object.value.replace(/versie\s+\d+/i, 'versie ' + newVersionNum).replace(/version\s+\d+/i, 'version ' + newVersionNum);
      if (nextTitle === qd.object.value) nextTitle = qd.object.value + (qd.object.language === 'en' ? ' — version ' + newVersionNum : ' — versie ' + newVersionNum);
      const nextLit = qd.object.language ? lit(nextTitle, qd.object.language) : lit(nextTitle);
      state.store.removeQuad(qd);
      addQuad(newP, DCT_TITLE, nextLit);
    }
    addQuad(newP, PROV_SPECIALIZATION, identity);
    addQuad(newP, PROV_REVISION, oldP);
    addQuad(newP, DCT_ISSUED, lit(today, XSD.date));
    addQuad(newP, SCHEMA_VALID_FROM, lit(today, XSD.date));
    // close previous version if it was open/current
    const oldThrough = objectFirst(oldP, SCHEMA_VALID_THROUGH);
    const oldFrom = objectFirst(oldP, SCHEMA_VALID_FROM);
    if (!oldThrough && (!oldFrom || !isLiteral(oldFrom) || oldFrom.value.slice(0, 10) <= today)) {
      removeQuads(oldP, SCHEMA_VALID_THROUGH, null);
      addQuad(oldP, SCHEMA_VALID_THROUGH, lit(today, XSD.date));
    }
  }, { policy: newIri, select: newIri, toast: T('Nieuwe versie aangemaakt: ', 'New version created: ') + compactIri(newIri) + '.' });
}

/* ---------- Generieke objectbewerkingen (verwijderen, hernoemen, RDF-waarden) ---------- */

function sameTerm(a, b) {
  if (!a || !b) return false;
  if (a.termType !== b.termType) return false;
  if (a.termType === 'Literal') {
    return a.value === b.value && (a.language || '') === (b.language || '') &&
      ((a.datatype && a.datatype.value) || '') === ((b.datatype && b.datatype.value) || '');
  }
  return a.value === b.value;
}

function cleanupUnreferencedBlanks() {
  let changed = true;
  let guard = 0;
  while (changed && guard++ < 200) {
    changed = false;
    const blanks = new Map();
    for (const qd of state.store.getQuads()) {
      if (isBlank(qd.subject)) blanks.set(qd.subject.value, qd.subject);
      if (isBlank(qd.object)) blanks.set(qd.object.value, qd.object);
    }
    for (const b of blanks.values()) {
      const incoming = state.store.getQuads(null, null, b, null).length;
      if (incoming === 0) {
        const outgoing = state.store.getQuads(b, null, null, null);
        if (outgoing.length) {
          for (const qd of outgoing) state.store.removeQuad(qd);
          changed = true;
        }
      }
    }
  }
}

function removeAllQuadsOfTerm(term) {
  if (!term) return;
  for (const qd of state.store.getQuads().slice()) {
    if (sameTerm(qd.subject, term) || sameTerm(qd.object, term)) state.store.removeQuad(qd);
  }
}

function deleteTermGraph(term) {
  if (!term) return;
  const wasPolicy = isPolicyNode(term);
  const wasRule = isRuleNode(term);
  const linkedRules = wasPolicy ? getRuleLinks(term).map(x => x.rule) : [];
  const affectedRules = wasPolicy ? linkedRules.slice() : (wasRule ? [term] : []);
  const constraintCandidates = new Set();
  for (const r of affectedRules) {
    for (const c of getRuleConditions(r)) if (isNamed(c)) constraintCandidates.add(c);
  }
  removeAllQuadsOfTerm(term);
  if (wasPolicy) {
    for (const r of linkedRules) {
      if (isNodeTerm(r) && policiesHavingRule(r).length === 0) {
        removeAllQuadsOfTerm(r);
      }
    }
  }
  cleanupUnreferencedBlanks();
  for (const c of constraintCandidates) {
    const refs = q(null, ODRL.constraint, c).length + q(null, ODRL.refinement, c).length;
    if (refs === 0) removeAllQuadsOfTerm(c);
  }
  cleanupUnreferencedBlanks();
}

function renameNodeGraph(oldIri, newIri) {
  if (!oldIri || !newIri || oldIri === newIri) return false;
  const oldN = nn(oldIri), newN = nn(newIri);
  const out = [];
  for (const qd of state.store.getQuads()) {
    let s = qd.subject;
    let o = qd.object;
    if (isNamed(s) && s.value === oldIri) s = newN;
    if (isNamed(o) && o.value === oldIri) o = newN;
    else if (isLiteral(o) && qd.predicate.value === ODRL.uid.value && o.value === oldIri) {
      o = o.language ? lit(newIri, o.language) : (o.datatype ? lit(newIri, nn(o.datatype.value)) : lit(newIri));
    }
    out.push(quad(s, qd.predicate, o, qd.graph));
  }
  state.store = new N3.Store(out);
  if (state.activePolicyIri === oldIri) state.activePolicyIri = newIri;
  if (state.selectedIri === oldIri) state.selectedIri = newIri;
  if (state.groupingDims && state.groupingDims.has(oldIri)) {
    state.groupingDims.delete(oldIri);
    state.groupingDims.add(newIri);
  }
  state.expanded = new Set();
  state.sidebarExpanded = new Set();
  state.renderKeys = new Set();
  state.rawOpen = new Set();
  return true;
}

function termSpecFromTerm(t) {
  if (isNamed(t)) return { type: 'iri', value: t.value, lang: '', dt: '' };
  if (isBlank(t)) return { type: 'blank', value: t.value, lang: '', dt: '' };
  if (isLiteral(t)) {
    if (t.language) return { type: 'lang', value: t.value, lang: t.language, dt: '' };
    const dt = t.datatype ? t.datatype.value : '';
    const known = {
      [XSD.string.value]: 'literal', [XSD.integer.value]: 'integer', [XSD.decimal.value]: 'decimal',
      [XSD.boolean.value]: 'boolean', [XSD.date.value]: 'date', [XSD.dateTime.value]: 'dateTime',
      [XSD.duration.value]: 'duration'
    };
    const type = known[dt] || (dt ? 'dt:' + dt : 'literal');
    return { type, value: t.value, lang: '', dt };
  }
  return { type: 'literal', value: '', lang: '', dt: '' };
}

function termFromLiteralSpec(type, value, lang, dt, oldBlank) {
  if (type === 'iri') {
    const iri = resolveIri(value);
    return iri ? nn(iri) : null;
  }
  if (type === 'blank') return oldBlank || null;
  if (type === 'lang') return lit(String(value), lang || state.lang);
  if (type === 'literal') return lit(String(value));
  if (type === 'integer') return lit(String(value), XSD.integer);
  if (type === 'decimal') return lit(String(value), XSD.decimal);
  if (type === 'boolean') return lit(String(value), XSD.boolean);
  if (type === 'date') return lit(String(value), XSD.date);
  if (type === 'dateTime') return lit(String(value), XSD.dateTime);
  if (type === 'duration') return lit(String(value), XSD.duration);
  if (typeof type === 'string' && type.startsWith('dt:')) return lit(String(value), nn(type.slice(3)));
  return lit(String(value));
}

function termFromSpec(type, value, lang, dt, blankId) {
  if (type === 'iri') return nn(value);
  if (type === 'blank') return DF.blankNode(blankId || value);
  if (lang) return DF.literal(value, lang);
  if (dt) return DF.literal(value, nn(dt));
  return DF.literal(value);
}

function findOutgoingQuad(node, predIri, oldType, oldValue, oldLang, oldDt) {
  const oldTerm = termFromSpec(oldType, oldValue, oldLang, oldDt);
  const list = state.store.getQuads(node, nn(predIri), null, null);
  return list.find(qd => sameTerm(qd.object, oldTerm)) || null;
}

/* ---------- Toasts & focus ---------- */

function showToast(text) {
  const el = document.getElementById('toast');
  if (!el) return;
  el.textContent = text;
  el.classList.add('show');
  if (state.toastTimer) clearTimeout(state.toastTimer);
  state.toastTimer = setTimeout(() => el.classList.remove('show'), 3600);
}
function restoreFocus(key) {
  if (!key) return;
  requestAnimationFrame(() => {
    const els = Array.from(document.querySelectorAll('[data-key]'));
    const el = els.find(x => x.dataset.key === key);
    if (el && typeof el.focus === 'function') el.focus();
  });
}
