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
  locn: 'http://www.w3.org/ns/locn#',
  cc: 'https://creativecommons.org/ns#'
};

const COMMON_PREFIXES = {
  odrl: P_NS.odrl, rdf: P_NS.rdf, rdfs: P_NS.rdfs, skos: P_NS.skos, xsd: P_NS.xsd,
  dct: P_NS.dct, dcat: P_NS.dcat, schema: P_NS.schema, prov: P_NS.prov, dpv: P_NS.dpv,
  qb: P_NS.qb, sh: P_NS.sh, dash: P_NS.dash, owl: P_NS.owl, apnl: P_NS.apnl,
  eli: P_NS.eli, vcard: P_NS.vcard, foaf: P_NS.foaf, org: P_NS.org, locn: P_NS.locn,
  cc: P_NS.cc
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
const RDFS_SUBPROPERTY = n('rdfs', 'subPropertyOf');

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
  RightOperand: n('odrl', 'RightOperand'),
  Operator: n('odrl', 'Operator'), Profile: n('odrl', 'Profile'),
  use: n('odrl', 'use'), read: n('odrl', 'read'), write: n('odrl', 'write'),
  distribute: n('odrl', 'distribute'), delete: n('odrl', 'delete'),
  inform: n('odrl', 'inform'), attribute: n('odrl', 'attribute'),
  uid: n('odrl', 'uid'), profile: n('odrl', 'profile'),
  target: n('odrl', 'target'), output: n('odrl', 'output'),
  assigner: n('odrl', 'assigner'), assignee: n('odrl', 'assignee'), function: n('odrl', 'function'),
  assignerOf: n('odrl', 'assignerOf'), assigneeOf: n('odrl', 'assigneeOf'),
  permission: n('odrl', 'permission'), prohibition: n('odrl', 'prohibition'),
  obligation: n('odrl', 'obligation'), duty: n('odrl', 'duty'),
  action: n('odrl', 'action'), constraint: n('odrl', 'constraint'),
  refinement: n('odrl', 'refinement'),
  leftOperand: n('odrl', 'leftOperand'), operator: n('odrl', 'operator'),
  rightOperand: n('odrl', 'rightOperand'), rightOperandReference: n('odrl', 'rightOperandReference'),
  unit: n('odrl', 'unit'), dataType: n('odrl', 'dataType'), status: n('odrl', 'status'),
  inheritFrom: n('odrl', 'inheritFrom'), source: n('odrl', 'source'), partOf: n('odrl', 'partOf'),
  relation: n('odrl', 'relation'), failure: n('odrl', 'failure'),
  consequence: n('odrl', 'consequence'), remedy: n('odrl', 'remedy'),
  conflict: n('odrl', 'conflict'), ConflictTerm: n('odrl', 'ConflictTerm'),
  perm: n('odrl', 'perm'), prohibit: n('odrl', 'prohibit'), invalid: n('odrl', 'invalid'),
  includedIn: n('odrl', 'includedIn'), implies: n('odrl', 'implies'),
  policyUsage: n('odrl', 'policyUsage'),
  and: n('odrl', 'and'), or: n('odrl', 'or'), xone: n('odrl', 'xone'),
  operand: n('odrl', 'operand'),
  andSequence: n('odrl', 'andSequence'), hasPolicy: n('odrl', 'hasPolicy'),
  eq: n('odrl', 'eq'), neq: n('odrl', 'neq'), gt: n('odrl', 'gt'), gteq: n('odrl', 'gteq'),
  lt: n('odrl', 'lt'), lteq: n('odrl', 'lteq'), hasPart: n('odrl', 'hasPart'),
  isPartOf: n('odrl', 'isPartOf'), isA: n('odrl', 'isA'), isAllOf: n('odrl', 'isAllOf'),
  isAnyOf: n('odrl', 'isAnyOf'), isNoneOf: n('odrl', 'isNoneOf')
};

const ODRL_FUNCTION_ROLE_NAMES = [
  'assignee', 'assigner', 'attributedParty', 'attributingParty', 'compensatedParty', 'compensatingParty',
  'consentedParty', 'consentingParty', 'contractedParty', 'contractingParty',
  'informedParty', 'informingParty', 'trackedParty', 'trackingParty'
];
const ODRL_FUNCTION_ROLES = ODRL_FUNCTION_ROLE_NAMES.map(local => n('odrl', local));
const ODRL_FUNCTION_ROLE_SET = new Set(ODRL_FUNCTION_ROLES.map(t => t.value));
const ODRL_RELATION_BUILTINS = [ODRL.target, ODRL.output];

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
const ODRL_LEFT_OPERAND_NAMES = [
  'absolutePosition', 'absoluteSize', 'absoluteSpatialPosition', 'absoluteTemporalPosition', 'count',
  'dateTime', 'delayPeriod', 'deliveryChannel', 'device', 'elapsedTime', 'event', 'fileFormat',
  'industry', 'language', 'media', 'meteredTime', 'payAmount', 'percentage', 'product', 'purpose',
  'recipient', 'relativePosition', 'relativeSize', 'relativeSpatialPosition', 'relativeTemporalPosition',
  'resolution', 'spatial', 'spatialCoordinates', 'system', 'systemDevice', 'timeInterval',
  'unitOfCount', 'version', 'virtualLocation',
  'relation', 'reference', 'status', 'time', 'uid'
];
const ODRL_LEFT_OPERANDS = ODRL_LEFT_OPERAND_NAMES.map(local => n('odrl', local));
const ODRL_LEFT_OPERAND_SET = new Set(ODRL_LEFT_OPERANDS.map(t => t.value));

const ODRL_ACTION_NAMES = [
  'use', 'transfer', 'acceptTracking', 'adHocShare', 'aggregate', 'annotate', 'anonymize', 'append',
  'appendTo', 'archive', 'attachPolicy', 'attachSource', 'attribute', 'commercialize', 'compensate',
  'concurrentUse', 'copy', 'delete', 'derive', 'digitize', 'display', 'distribute', 'ensureExclusivity',
  'execute', 'export', 'extract', 'extractChar', 'extractPage', 'extractWord', 'give', 'grantUse',
  'include', 'index', 'inform', 'install', 'lease', 'lend', 'license', 'modify', 'move', 'nextPolicy',
  'obtainConsent', 'pay', 'play', 'present', 'preview', 'print', 'read', 'reproduce', 'review',
  'reviewPolicy', 'secondaryUse', 'sell', 'share', 'shareAlike', 'stream', 'synchronize',
  'textToSpeech', 'transform', 'translate', 'uninstall', 'watermark', 'write', 'writeTo'
];
const ODRL_ACTIONS = ODRL_ACTION_NAMES.map(local => n('odrl', local));
const CC_ACTION_NAMES = ['Attribution', 'CommericalUse', 'DerivativeWorks', 'Distribution', 'Notice', 'Reproduction', 'ShareAlike', 'Sharing', 'SourceCode'];
const CC_ACTIONS = CC_ACTION_NAMES.map(local => n('cc', local));
const ALL_ACTION_TERMS = ODRL_ACTIONS.concat(CC_ACTIONS);
const ODRL_ACTION_SET = new Set(ALL_ACTION_TERMS.map(t => t.value));
const ODRL_ACTION_PARENT_NAMES = [
  ['acceptTracking', 'use'], ['adHocShare', 'use'], ['aggregate', 'use'], ['annotate', 'use'], ['anonymize', 'use'],
  ['append', 'modify'], ['appendTo', 'modify'], ['archive', 'use'], ['attachPolicy', 'use'], ['attachSource', 'use'],
  ['attribute', 'use'], ['commercialize', 'use'], ['compensate', 'use'], ['concurrentUse', 'use'], ['copy', 'reproduce'],
  ['delete', 'use'], ['derive', 'use'], ['digitize', 'use'], ['display', 'play'], ['distribute', 'use'],
  ['ensureExclusivity', 'use'], ['execute', 'use'], ['export', 'transform'], ['extract', 'reproduce'],
  ['extractChar', 'extract'], ['extractPage', 'extract'], ['extractWord', 'extract'], ['give', 'transfer'],
  ['grantUse', 'use'], ['include', 'use'], ['index', 'use'], ['inform', 'use'], ['install', 'use'], ['lease', 'use'],
  ['lend', 'use'], ['license', 'use'], ['modify', 'use'], ['move', 'use'], ['nextPolicy', 'use'], ['obtainConsent', 'use'],
  ['pay', 'compensate'], ['play', 'use'], ['present', 'use'], ['preview', 'use'], ['print', 'use'], ['read', 'use'],
  ['reproduce', 'use'], ['review', 'use'], ['reviewPolicy', 'use'], ['secondaryUse', 'use'], ['sell', 'transfer'],
  ['share', 'use'], ['shareAlike', 'use'], ['stream', 'use'], ['synchronize', 'use'], ['textToSpeech', 'use'],
  ['transform', 'use'], ['translate', 'use'], ['uninstall', 'use'], ['watermark', 'use'], ['write', 'modify'], ['writeTo', 'modify']
];
const ODRL_ACTION_PARENTS = ODRL_ACTION_PARENT_NAMES.map(([child, parent]) => [n('odrl', child), n('odrl', parent)]);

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
  add(O('RightOperand'), 'Rechter operand', 'Right operand', 'De rechter operand in een voorwaarde waarmee wordt vergeleken.', 'The right operand in a constraint that is compared.');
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
  add(P_NS.odrl + 'uid', 'identificatie', 'identifier', 'De identificatie van een beleid of regel.', 'The identifier of a policy or rule.');
  add(P_NS.odrl + 'profile', 'profiel', 'profile', 'Het ODRL-profiel waaraan een beleid voldoet.', 'The ODRL profile a policy conforms to.');
  add(P_NS.odrl + 'target', 'doelobject', 'target', 'Het object waarop een beleid of regel betrekking heeft.', 'The asset a policy or rule applies to.');
  add(P_NS.odrl + 'relation', 'relatie', 'relation', 'De relatie tussen een regel of beleid en een asset.', 'The relation between a rule or policy and an asset.');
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
  add(P_NS.odrl + 'rightOperand', 'rechter operand', 'right operand', 'De waarde waarmee wordt vergeleken.', 'The right operand of a constraint.');
  add(P_NS.odrl + 'rightOperandReference', 'verwijzing naar waarde', 'right operand reference', 'Verwijzing (IRI) naar de waarde waarmee wordt vergeleken.', 'IRI reference to the value to compare with.');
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

  add(P_NS.skos + 'editorialNote', 'redactionele notitie', 'editorial note', 'Een redactionele opmerking bij een begrip.', 'An editorial note on a concept.');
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

  /* Aanvulling ODRL Vocabulary 2.2 (core en common) */
  add(O('ConflictTerm'), 'Conflictterm', 'Conflict term', 'Een strategie voor het omgaan met conflicten tussen regels.', 'A strategy for handling conflicts between rules.');
  add(O('function'), 'functie', 'function', 'De functionele rol van een partij bij een regel of beleid.', 'The functional role of a party in a rule or policy.');
  add(O('output'), 'uitvoer', 'output', 'De asset die als uitvoer van de handeling ontstaat.', 'The asset created as output of the action.');
  add(O('failure'), 'falen', 'failure', 'De relatie tussen een regel en de gevolgen bij niet-nakoming.', 'The violation relationship between rules.');
  add(O('consequence'), 'gevolg', 'consequence', 'Een plicht die volgt op het niet nakomen van een plicht.', 'A duty that follows from not fulfilling a duty.');
  add(O('remedy'), 'remedie', 'remedy', 'Een herstelplicht bij een overtreden verbod.', 'A remedy duty for an infringed prohibition.');
  add(O('operand'), 'operand', 'operand', 'De abstracte eigenschap voor een logische relatie.', 'The abstract property for a logical relationship.');
  add(O('unit'), 'eenheid', 'unit', 'De maateenheid van de rechter operand.', 'The unit of measure of the right operand.');
  add(O('dataType'), 'datatype', 'data type', 'Het datatype van de rechter operand.', 'The datatype of the right operand.');
  add(O('status'), 'status', 'status', 'Een waarde die uit de linker operand volgt voor de vergelijking.', 'A value generated from the left operand for the comparison.');
  add(O('conflict'), 'conflictstrategie', 'conflict strategy', 'De strategie voor conflicten in een beleid.', 'The conflict-resolution strategy for a policy.');
  add(O('assigneeOf'), 'afnemer van', 'assignee of', 'Het beleid waarvoor de partij de rol van afnemer vervult.', 'The policy for which the party undertakes the assignee role.');
  add(O('assignerOf'), 'aanbieder van', 'assigner of', 'Het beleid waarvoor de partij de rol van aanbieder vervult.', 'The policy for which the party undertakes the assigner role.');
  add(O('includedIn'), 'opgenomen in', 'included in', 'De bredere handeling waarvan deze handeling deel uitmaakt.', 'The encompassing action that includes this action.');
  add(O('implies'), 'impliceert', 'implies', 'Geeft aan dat een andere handeling niet verboden is.', 'Asserts that another action is not prohibited.');
  add(O('perm'), 'voorkeur voor toestemmingen', 'prefer permissions', 'Toestemmingen gaan voor verboden.', 'Permissions take precedence over prohibitions.');
  add(O('prohibit'), 'voorkeur voor verboden', 'prefer prohibitions', 'Verboden gaan voor toestemmingen.', 'Prohibitions take precedence over permissions.');
  add(O('invalid'), 'ongeldig beleid', 'void policy', 'Het beleid is ongeldig.', 'The policy is void.');
  add(O('policyUsage'), 'gebruik van de regel', 'policy rule usage', 'Het moment waarop de handeling van de regel is uitgevoerd.', 'The datetime the rule action was exercised.');

  add(O('attributedParty'), 'toegeschreven partij', 'attributed party', 'De partij aan wie wordt toegeschreven.', 'The party to be attributed.');
  add(O('attributingParty'), 'toeschrijvende partij', 'attributing party', 'De partij die de toeschrijving doet.', 'The party who undertakes the attribution.');
  add(O('compensatedParty'), 'gecompenseerde partij', 'compensated party', 'De partij die de compensatie ontvangt.', 'The party receiving the compensation.');
  add(O('compensatingParty'), 'compenserende partij', 'compensating party', 'De partij die de compensatie betaalt.', 'The party providing the compensation.');
  add(O('consentedParty'), 'toestemming verkrijgende partij', 'consented party', 'De partij die toestemming verkrijgt.', 'The party who obtains the consent.');
  add(O('consentingParty'), 'toestemming gevende partij', 'consenting party', 'De partij van wie toestemming wordt verkregen.', 'The party to obtain consent from.');
  add(O('contractedParty'), 'gecontracteerde partij', 'contracted party', 'De partij die wordt gecontracteerd.', 'The party who is being contracted.');
  add(O('contractingParty'), 'contracterende partij', 'contracting party', 'De partij die het contract aanbiedt.', 'The party who is offering the contract.');
  add(O('informedParty'), 'geïnformeerde partij', 'informed party', 'De partij die over alle gebruiken wordt geïnformeerd.', 'The party to be informed of all uses.');
  add(O('informingParty'), 'informerende partij', 'informing party', 'De partij die gebruiksgegevens verstrekt.', 'The party who provides the inform use data.');
  add(O('trackedParty'), 'getrackte partij', 'tracked party', 'De partij wiens gebruik wordt gevolgd.', 'The party whose usage is being tracked.');
  add(O('trackingParty'), 'trackende partij', 'tracking party', 'De partij die het gebruik volgt.', 'The party who is tracking usage.');

  add(O('absolutePosition'), 'absolute positie', 'absolute position', 'Een punt in ruimte of tijd met absolute coördinaten.', 'A point in space or time with absolute coordinates.');
  add(O('absoluteSpatialPosition'), 'absolute ruimtelijke positie', 'absolute spatial position', 'De absolute ruimtelijke posities van de asset.', 'The absolute spatial positions of the asset.');
  add(O('absoluteTemporalPosition'), 'absolute temporele positie', 'absolute temporal position', 'De absolute temporele posities in een mediastream.', 'The absolute temporal positions in a media stream.');
  add(O('absoluteSize'), 'absolute afmeting', 'absolute size', 'De afmetingen van de asset.', 'The dimensions of the asset.');
  add(O('relativePosition'), 'relatieve positie', 'relative position', 'Een punt in ruimte of tijd ten opzichte van de volledige maten.', 'A point in space or time relative to full measures.');
  add(O('relativeSpatialPosition'), 'relatieve ruimtelijke positie', 'relative spatial position', 'Relatieve ruimtelijke posities van de asset.', 'Relative spatial positions of the asset.');
  add(O('relativeTemporalPosition'), 'relatieve temporele positie', 'relative temporal position', 'Relatieve temporele posities van de asset.', 'Relative temporal positions of the asset.');
  add(O('relativeSize'), 'relatieve afmeting', 'relative size', 'Relatieve afmetingen van de asset.', 'Relative dimensions of the asset.');
  add(O('resolution'), 'resolutie', 'resolution', 'De resolutie van de weergave van de asset.', 'The resolution of the rendition of the asset.');
  add(O('spatialCoordinates'), 'ruimtelijke coördinaten', 'geospatial coordinates', 'De coördinaten van het geografische gebied.', 'Coordinates of the geospatial area.');
  add(O('systemDevice'), 'systeemapparaat', 'system device', 'Een geïdentificeerd systeem of apparaat voor de handeling.', 'An identified computing system or device.');
  add(O('delayPeriod'), 'vertragingsperiode', 'delay period', 'Een tijdvertraging voor de handeling.', 'A time delay period before exercising the action.');
  add(O('unitOfCount'), 'tel-eenheid', 'unit of count', 'De maateenheid voor het tellen van de uitvoeringen.', 'The unit of measure for counting executions.');
  add(O('virtualLocation'), 'virtuele locatie', 'virtual location', 'Een locatie in de IT-communicatieruimte.', 'An identified location in the IT communication space.');
  add(O('product'), 'product', 'product', 'De productcontext van de handeling.', 'The product context of the action.');
  add(O('media'), 'mediacontext', 'media', 'De mediacontext van de asset.', 'The media context of the asset.');
  add(O('system'), 'systeem', 'system', 'Het systeem waarmee de handeling wordt uitgevoerd.', 'The system used for the action.');
  add(O('device'), 'apparaat', 'device', 'Het apparaat waarmee de handeling wordt uitgevoerd.', 'The device used for the action.');
  add(O('payAmount'), 'betalingsbedrag', 'payment amount', 'Het bedrag van een financiële betaling.', 'The amount of a financial payment.');
  add(O('reference'), 'referentie', 'reference', 'Een referentie naar een ander begrip.', 'A reference to another concept.');
  add(O('time'), 'tijd', 'time', 'Een tijdstip voor de handeling.', 'A time for the action.');

  add(O('transfer'), 'eigendom overdragen', 'transfer ownership', 'De eigendom van de asset definitief overdragen.', 'Transfer ownership of the asset in perpetuity.');
  add(O('give'), 'weggeven', 'give', 'De asset kosteloos aan een derde geven en de kopie verwijderen.', 'Give the asset to a third party without compensation and delete the original.');
  add(O('sell'), 'verkopen', 'sell', 'De asset tegen betaling aan een derde verkopen en de kopie verwijderen.', 'Sell the asset to a third party with compensation and delete the original.');
  add(O('acceptTracking'), 'tracking accepteren', 'accept tracking', 'Accepteren dat het gebruik van de asset wordt gevolgd.', 'Accept that the use of the asset may be tracked.');
  add(O('adHocShare'), 'delen op verzoek', 'ad hoc share', 'De asset op verzoek delen.', 'Share the asset on an ad hoc basis.');
  add(O('annotate'), 'annoteren', 'annotate', 'Toelichting bij de asset toevoegen zonder de asset te wijzigen.', 'Add explanatory notes to the asset without modifying it.');
  add(O('append'), 'toevoegen', 'append', 'Gegevens aan de asset toevoegen.', 'Append data to the asset.');
  add(O('appendTo'), 'toevoegen aan', 'append to', 'De asset aan een andere asset toevoegen.', 'Append the asset to another asset.');
  add(O('archive'), 'archiveren', 'archive', 'De asset langdurig opslaan.', 'Store the asset in a non-transient form.');
  add(O('attachPolicy'), 'beleid koppelen', 'attach policy', 'Een beleid aan de asset koppelen.', 'Attach a policy to the asset.');
  add(O('attachSource'), 'bron koppelen', 'attach source', 'De broncode aan de asset koppelen.', 'Attach the source code to the asset.');
  add(O('commercialize'), 'commercialiseren', 'commercialize', 'De asset commercieel exploiteren.', 'Exploit the asset commercially.');
  add(O('compensate'), 'compenseren', 'compensate', 'Een vergoeding betalen voor het gebruik of de verkoop van de asset.', 'Compensate for using or selling the asset.');
  add(O('concurrentUse'), 'gelijktijdig gebruik', 'concurrent use', 'Meerdere kopieën van de asset gelijktijdig gebruiken.', 'Create multiple copies of the asset that are used concurrently.');
  add(O('copy'), 'kopiëren', 'copy', 'Een kopie van de asset maken.', 'Make a copy of the asset.');
  add(O('derive'), 'afleiden', 'derive', 'Een afgeleide asset maken en bewerken.', 'Create and edit a derivative asset.');
  add(O('digitize'), 'digitaliseren', 'digitize', 'Een digitale kopie van de asset maken.', 'Produce a digital copy of the asset.');
  add(O('ensureExclusivity'), 'exclusiviteit verzekeren', 'ensure exclusivity', 'Verzekeren dat de regel op de asset exclusief geldt.', 'Ensure that the rule on the asset is exclusive.');
  add(O('execute'), 'uitvoeren', 'execute', 'Het computerprogramma van de asset uitvoeren.', 'Run the computer program asset.');
  add(O('export'), 'exporteren', 'export', 'De asset naar een ander formaat of systeem exporteren.', 'Export the asset to another format or system.');
  add(O('extractChar'), 'tekens extraheren', 'extract characters', 'Tekens uit de asset extraheren.', 'Extract characters from the asset.');
  add(O('extractPage'), 'pagina extraheren', 'extract page', 'Een pagina uit de asset extraheren.', 'Extract a page from the asset.');
  add(O('extractWord'), 'woorden extraheren', 'extract words', 'Woorden uit de asset extraheren.', 'Extract words from the asset.');
  add(O('grantUse'), 'gebruik verlenen', 'grant use', 'Het gebruik van de asset aan derden toestaan.', 'Grant the use of the asset to third parties.');
  add(O('include'), 'opnemen', 'include', 'Andere gerelateerde assets in de asset opnemen.', 'Include other related assets in the asset.');
  add(O('index'), 'indexeren', 'index', 'De asset in een index opnemen.', 'Record the asset in an index.');
  add(O('install'), 'installeren', 'install', 'Het computerprogramma van de asset installeren.', 'Install the computer program asset.');
  add(O('lease'), 'verhuren', 'lease', 'De asset tijdelijk tegen betaling in gebruik geven.', 'Lease the asset.');
  add(O('lend'), 'uitlenen', 'lend', 'De asset tijdelijk kosteloos in gebruik geven.', 'Lend the asset.');
  add(O('license'), 'licenseren', 'license', 'Een licentie op de asset verlenen.', 'Grant a license to the asset.');
  add(O('move'), 'verplaatsen', 'move', 'De asset naar een andere locatie verplaatsen en de kopie verwijderen.', 'Move the asset to another location and delete the original.');
  add(O('nextPolicy'), 'volgende beleid', 'next policy', 'Het opgegeven beleid aan een derde voor gebruik verlenen.', 'Grant the specified policy to a third party for use.');
  add(O('obtainConsent'), 'toestemming verkrijgen', 'obtain consent', 'Verifieerbare toestemming verkrijgen voor de handeling.', 'Obtain verifiable consent to perform the action.');
  add(O('pay'), 'betalen', 'pay', 'Een betaling doen voor het gebruik van de asset.', 'Pay for using the asset.');
  add(O('play'), 'afspelen', 'play', 'De asset sequentieel en tijdelijk weergeven.', 'Create a sequential and transient rendition of the asset.');
  add(O('present'), 'presenteren', 'present', 'De asset in het openbaar uitvoeren.', 'Publicly perform the asset.');
  add(O('preview'), 'voorvertonen', 'preview', 'De asset vooraf bekijken.', 'Preview the asset.');
  add(O('print'), 'afdrukken', 'print', 'Een tastbare en blijvende weergave van de asset maken.', 'Create a tangible and permanent rendition of the asset.');
  add(O('review'), 'beoordelen', 'review', 'De asset beoordelen.', 'Review the asset.');
  add(O('reviewPolicy'), 'beleid beoordelen', 'review policy', 'Het toepasselijke beleid voor de asset beoordelen.', 'Review the policy applicable to the asset.');
  add(O('secondaryUse'), 'secundair gebruik', 'secondary use', 'De asset voor een ander doel hergebruiken.', 'Reuse the asset for another purpose.');
  add(O('share'), 'delen', 'share', 'De asset met anderen delen.', 'Share the asset.');
  add(O('shareAlike'), 'gelijk delen (ODRL)', 'share alike', 'Afgeleide werken onder dezelfde voorwaarden delen.', 'Share derivative works under the same terms.');
  add(O('stream'), 'streamen', 'stream', 'De asset in realtime leveren.', 'Deliver the asset in real time.');
  add(O('synchronize'), 'synchroniseren', 'synchronize', 'De asset in vaste tijdsverhouding met media gebruiken.', 'Use the asset in timed relations with media elements.');
  add(O('textToSpeech'), 'tekst naar spraak', 'text to speech', 'De tekst van de asset laten voorlezen.', 'Have a text asset read out loud.');
  add(O('transform'), 'transformeren', 'transform', 'De asset naar een ander formaat omzetten.', 'Convert the asset into a different format.');
  add(O('translate'), 'vertalen', 'translate', 'De taal van de asset vertalen.', 'Translate the asset into another natural language.');
  add(O('uninstall'), 'deïnstalleren', 'uninstall', 'Het computerprogramma van de asset verwijderen.', 'Uninstall the computer program asset.');
  add(O('watermark'), 'watermerk toevoegen', 'watermark', 'Een watermerk op de asset aanbrengen.', 'Apply a watermark to the asset.');
  add(O('writeTo'), 'schrijven naar', 'write to', 'Gegevens naar de asset schrijven.', 'Write to the asset.');

  add(P_NS.cc + 'Attribution', 'naamsvermelding', 'attribution', 'Vermelding van de rechthebbende of auteur.', 'Credit to the copyright holder or author.');
  add(P_NS.cc + 'CommericalUse', 'commercieel gebruik', 'commercial use', 'Gebruik voor commerciële doeleinden.', 'Use for commercial purposes.');
  add(P_NS.cc + 'DerivativeWorks', 'afgeleid werk', 'derivative works', 'Verspreiding van afgeleide werken.', 'Distribution of derivative works.');
  add(P_NS.cc + 'Distribution', 'verspreiding', 'distribution', 'Verspreiding, openbare vertoning en uitvoering.', 'Distribution, public display and performance.');
  add(P_NS.cc + 'Notice', 'kennisgeving', 'notice', 'Auteurs- en licentievermeldingen intact houden.', 'Keep copyright and license notices intact.');
  add(P_NS.cc + 'Reproduction', 'reproductie', 'reproduction', 'Meerdere kopieën maken.', 'Making multiple copies.');
  add(P_NS.cc + 'ShareAlike', 'gelijk delen', 'share alike', 'Afgeleide werken onder dezelfde voorwaarden licenseren.', 'Derivative works under the same or compatible terms.');
  add(P_NS.cc + 'Sharing', 'delen', 'sharing', 'Alleen niet-commerciële verspreiding toestaan.', 'Permit commercial derivatives, but only non-commercial distribution.');
  add(P_NS.cc + 'SourceCode', 'broncode', 'source code', 'Broncode leveren bij het uitoefenen van rechten.', 'Provide source code when exercising rights.');

  add(O('payeeParty'), 'betalingsontvanger', 'payee party', 'De partij die de betaling ontvangt.', 'The party receiving payment.');
  add(O('proximity'), 'nabijheid', 'proximity', 'De afstand tussen een apparaat en de asset.', 'The proximity of a device to the asset.');
  add(O('timedCount'), 'getelde tijd', 'timed count', 'Een aantal binnen een tijdsduur.', 'A count within a time period.');
  return b;
})();

const BUNDLE_LEFT_OPERANDS = ODRL_LEFT_OPERANDS;
const BUNDLE_OPERATORS = ODRL_OPERATORS.map(([local]) => n('odrl', local));
const BUNDLE_ACTIONS = ALL_ACTION_TERMS;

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
  blankTurtleScope: '',
  blankTurtleText: '',
  blankTurtleError: null,
  tooiOrganisaties: null,
  tooiLoadPromise: null,
  tooiError: null,
  tooiTargetNode: null,
  tooiType: '',
  tooiQuery: '',
  objectQuery: '',
  issueCache: null,
  projectFiles: [],
  projectFilesOpen: false,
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
  { key: 'leftOperands', label: { nl: 'Linker operanden', en: 'Left operands' }, createLabel: { nl: 'Nieuwe linker operand', en: 'New left operand' }, creatable: true, defaultType: ODRL.LeftOperand, types: [ODRL.LeftOperand] },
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
    policy_type_aria: 'Beleidssoort', create_policy: 'Nieuw beleid aanmaken',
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

function invalidateGraphCaches() {
  state._relationPreds = null;
  state._graphCaches = null;
  state.issueCache = null;
  state.checksCache = null;
  state._datalistCache = null;
}
function graphCacheMap(name) {
  if (!state._graphCaches || state._graphCaches.version !== state.graphVersion) {
    state._graphCaches = { version: state.graphVersion, maps: {} };
  }
  if (!state._graphCaches.maps[name]) state._graphCaches.maps[name] = new Map();
  return state._graphCaches.maps[name];
}
function touchGraph() {
  state.graphVersion += 1;
  invalidateGraphCaches();
  state.sourceDirty = false;
  state.sourceError = null;
  refreshDocumentDirty();
}
function mixHash(h, str) {
  let x = h >>> 0;
  for (let i = 0; i < str.length; i++) {
    x ^= str.charCodeAt(i);
    x = Math.imul(x, 16777619) >>> 0;
  }
  return x;
}
function termHashPart(h, t) {
  if (!t) return h;
  h = mixHash(h, t.termType === 'Literal' ? 'l' : t.termType === 'BlankNode' ? 'b' : 'n');
  h = mixHash(h, t.value || '');
  if (t.termType === 'Literal') {
    h = mixHash(h, t.language || '');
    h = mixHash(h, (t.datatype && t.datatype.value) || '');
  }
  return h;
}
function computeGraphSignature() {
  let sum = 0;
  let xor = 0x9e3779b9;
  let count = 0;
  for (const qd of state.store.getQuads()) {
    let h = 2166136261;
    h = termHashPart(h, qd.subject);
    h = mixHash(h, '|');
    h = mixHash(h, qd.predicate.value || '');
    h = mixHash(h, '|');
    h = termHashPart(h, qd.object);
    sum = (sum + h) >>> 0;
    xor = (xor ^ (Math.imul(h, 2654435761) >>> 0)) >>> 0;
    count++;
  }
  return sum.toString(36) + '.' + xor.toString(36) + '.' + count.toString(36);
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
function countResourcesInQuads(quads) {
  const seen = new Set();
  for (const qd of quads || []) {
    if (isNodeTerm(qd.subject)) seen.add(termKey(qd.subject));
  }
  return seen.size;
}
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
const ODRL_CLASS_PARENTS = [
  [ODRL.Set, ODRL.Policy], [ODRL.Offer, ODRL.Policy], [ODRL.Agreement, ODRL.Policy],
  [ODRL.Request, ODRL.Policy], [ODRL.Ticket, ODRL.Policy], [ODRL.Assertion, ODRL.Policy], [ODRL.Privacy, ODRL.Policy],
  [ODRL.Permission, ODRL.Rule], [ODRL.Prohibition, ODRL.Rule], [ODRL.Duty, ODRL.Rule],
  [ODRL.AssetCollection, ODRL.Asset], [ODRL.PartyCollection, ODRL.Party]
];
function typeClosure(types) {
  const list = (types || []).filter(Boolean);
  const key = list.map(t => t.value).sort().join('\u0001');
  const cache = graphCacheMap('typeClosure');
  if (cache.has(key)) return cache.get(key);
  const sup = getSuperClasses(list);
  let changed = true;
  while (changed) {
    changed = false;
    for (const [child, parent] of ODRL_CLASS_PARENTS) {
      if (sup.has(child.value) && !sup.has(parent.value)) { sup.add(parent.value); changed = true; }
    }
  }
  cache.set(key, sup);
  return sup;
}
function termIsA(term, classTerm) {
  if (!isNamed(term)) return false;
  return typeClosure(typesOf(term).filter(isNamed)).has(classTerm.value);
}
function isRuleInstance(s) {
  if (!isNodeTerm(s)) return false;
  if (ruleTypeOf(s)) return true;
  return typeClosure(typesOf(s).filter(isNamed)).has(ODRL.Rule.value);
}
function isInstanceOrKnown(term, classTerm, knownSet) {
  if (!isNodeTerm(term)) return false;
  if (isNamed(term) && knownSet && knownSet.has(term.value)) return true;
  return typeClosure(typesOf(term).filter(isNamed)).has(classTerm.value);
}
function isRightOperandValue(v) {
  if (isLiteral(v) || isNamed(v)) return true;
  if (isBlank(v)) return typeClosure(typesOf(v).filter(isNamed)).has(ODRL.RightOperand.value);
  return false;
}
function isActionValue(v, depth) {
  if (isNamed(v)) return isInstanceOrKnown(v, ODRL.Action, ODRL_ACTION_SET);
  if (isBlank(v)) {
    const vals = objects(v, RDF_VALUE);
    if (vals.length && (depth || 0) < 10) return vals.every(it => isActionValue(it, (depth || 0) + 1));
    return typeClosure(typesOf(v).filter(isNamed)).has(ODRL.Action.value);
  }
  return false;
}
function specificClassTypesOf(s, rootClass) {
  const out = new Set();
  for (const t of typesOf(s).filter(isNamed)) {
    if (t.value === rootClass.value) continue;
    if (typeClosure([t]).has(rootClass.value)) out.add(t.value);
  }
  return [...out];
}
const UID_CLASSES = [ODRL.Policy, ODRL.Rule, ODRL.Constraint, ODRL.LogicalConstraint, ODRL.Asset, ODRL.AssetCollection, ODRL.Party, ODRL.PartyCollection];
const NL_PROFILE_POLICY_TYPE_SET = new Set([ODRL.Policy, ODRL.Set, ODRL.Offer, ODRL.Agreement, ODRL.Request].map(t => t.value));
const NL_PROFILE_TERM_CLASSES = [ODRL.Action, ODRL.LeftOperand, ODRL.Operator, ODRL.Profile, ODRL.ConflictTerm, ODRL.RightOperand];
function isNlProfileTerm(term) {
  if (!isNamed(term)) return true;
  return term.value.startsWith(P_NS.apnl) || term.value.startsWith(P_NS.odrl);
}
function hasUidProperty(s) {
  if (!isNamed(s)) return false;
  if (hasQuad(s, ODRL.uid, null)) return true;
  const sup = typeClosure(typesOf(s).filter(isNamed));
  return UID_CLASSES.some(c => sup.has(c.value));
}
function getNamedNodes() {
  const cache = graphCacheMap('namedNodes');
  if (cache.has('list')) return cache.get('list');
  const map = new Map();
  for (const qd of state.store.getQuads()) {
    if (isNamed(qd.subject)) map.set(qd.subject.value, qd.subject);
    if (isNamed(qd.object)) map.set(qd.object.value, qd.object);
  }
  const list = [...map.values()];
  cache.set('list', list);
  return list;
}
function getRuleLinks(policy) {
  const cache = graphCacheMap('ruleLinks');
  const key = termKey(policy);
  if (cache.has(key)) return cache.get(key);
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
  cache.set(key, out);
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
function getRelationPredicates() {
  if (state._relationPreds && state._relationPreds.version === state.graphVersion) return state._relationPreds.list;
  const parents = new Map();
  for (const qd of q(null, RDFS_SUBPROPERTY, null)) {
    if (!isNamed(qd.subject) || !isNamed(qd.object)) continue;
    if (!parents.has(qd.subject.value)) parents.set(qd.subject.value, []);
    parents.get(qd.subject.value).push(qd.object.value);
  }
  const reachesRelation = (v, seen) => {
    if (v === ODRL.relation.value) return true;
    if (ODRL_RELATION_BUILTINS.some(t => t.value === v)) return true;
    if (seen.has(v)) return false;
    const next = new Set(seen);
    next.add(v);
    return (parents.get(v) || []).some(p => reachesRelation(p, next));
  };
  const map = new Map();
  const add = (t) => { if (isNamed(t) && !map.has(t.value)) map.set(t.value, t); };
  for (const t of ODRL_RELATION_BUILTINS) add(t);
  for (const qd of q(null, RDFS_SUBPROPERTY, null)) {
    if (isNamed(qd.subject) && reachesRelation(qd.subject.value, new Set())) add(qd.subject);
  }
  const list = [...map.values()];
  state._relationPreds = { version: state.graphVersion, list };
  return list;
}
function isRelationPredicate(pred) {
  if (!isNamed(pred)) return false;
  return getRelationPredicates().some(p => p.value === pred.value);
}
function getRelationEntries(node) {
  const out = [];
  for (const pred of getRelationPredicates()) {
    const values = objects(node, pred);
    if (values.length) out.push({ pred, values });
  }
  return out;
}
function getNodeRelationValues(node) {
  const out = [];
  for (const entry of getRelationEntries(node)) out.push(...entry.values);
  return out;
}
function getFunctionPredicates() {
  const cache = graphCacheMap('functionPreds');
  if (cache.has('list')) return cache.get('list');
  const parents = new Map();
  for (const qd of q(null, RDFS_SUBPROPERTY, null)) {
    if (!isNamed(qd.subject) || !isNamed(qd.object)) continue;
    if (!parents.has(qd.subject.value)) parents.set(qd.subject.value, []);
    parents.get(qd.subject.value).push(qd.object.value);
  }
  const reachesFunction = (v, seen) => {
    if (v === ODRL.function.value || ODRL_FUNCTION_ROLE_SET.has(v)) return true;
    if (seen.has(v)) return false;
    const next = new Set(seen);
    next.add(v);
    return (parents.get(v) || []).some(p => reachesFunction(p, next));
  };
  const map = new Map();
  const add = (t) => { if (isNamed(t) && !map.has(t.value)) map.set(t.value, t); };
  for (const t of ODRL_FUNCTION_ROLES) add(t);
  for (const qd of q(null, RDFS_SUBPROPERTY, null)) {
    if (isNamed(qd.subject) && reachesFunction(qd.subject.value, new Set())) add(qd.subject);
  }
  const list = [...map.values()];
  cache.set('list', list);
  return list;
}
function isFunctionPredicate(pred) {
  if (!isNamed(pred)) return false;
  if (pred.value === ODRL.function.value) return false;
  return getFunctionPredicates().some(p => p.value === pred.value);
}
function getFunctionEntries(node) {
  const out = [];
  for (const pred of getFunctionPredicates()) {
    const values = objects(node, pred);
    if (values.length) out.push({ pred, values });
  }
  return out;
}
function getNodeFunctionValues(node) {
  const out = [];
  for (const entry of getFunctionEntries(node)) out.push(...entry.values);
  return out;
}
function getPolicyInverseFunctionValues(policy, pred) {
  const inv = pred.value === ODRL.assigner.value ? ODRL.assignerOf
    : pred.value === ODRL.assignee.value ? ODRL.assigneeOf : null;
  if (!inv) return [];
  const out = [];
  const seen = new Set();
  for (const s of subjects(inv, policy)) {
    if (!isNodeTerm(s) || sameTerm(s, policy)) continue;
    const k = termKey(s);
    if (!seen.has(k)) { seen.add(k); out.push(s); }
  }
  return out;
}
function getPolicyRoleValues(policy, pred) {
  const out = [];
  const seen = new Set();
  const add = (t, inferred) => {
    if (!t || sameTerm(t, policy)) return;
    const k = termKey(t);
    if (seen.has(k)) return;
    seen.add(k);
    out.push({ term: t, inferred: !!inferred });
  };
  for (const t of objects(policy, pred)) add(t, false);
  for (const t of getPolicyInverseFunctionValues(policy, pred)) add(t, true);
  return out;
}
function getPolicyAllFunctionValues(policy) {
  const out = [];
  const seen = new Set();
  const add = (t) => {
    if (!isNodeTerm(t) || sameTerm(t, policy)) return;
    const k = termKey(t);
    if (!seen.has(k)) { seen.add(k); out.push(t); }
  };
  for (const t of getNodeFunctionValues(policy)) add(t);
  for (const t of getPolicyInverseFunctionValues(policy, ODRL.assigner)) add(t);
  for (const t of getPolicyInverseFunctionValues(policy, ODRL.assignee)) add(t);
  return out;
}
function getRuleEffectiveFunctions(rule, policy) {
  const entries = new Map();
  const seen = new Set();
  const add = (pred, term, origin) => {
    if (!isNodeTerm(term)) return;
    const k = pred.value + '|' + termKey(term);
    if (seen.has(k)) return;
    seen.add(k);
    if (!entries.has(pred.value)) entries.set(pred.value, { pred, values: [] });
    entries.get(pred.value).values.push({ term, origin: origin || 'rule' });
  };
  for (const entry of getFunctionEntries(rule)) {
    for (const v of entry.values) add(entry.pred, v, 'rule');
  }
  if (isNodeTerm(policy)) {
    for (const p of getPolicyAncestors(policy)) {
      const origin = p === policy ? 'policy' : 'inherited';
      for (const entry of getFunctionEntries(p)) {
        for (const v of entry.values) add(entry.pred, v, origin);
      }
      for (const pred of [ODRL.assigner, ODRL.assignee]) {
        for (const v of getPolicyInverseFunctionValues(p, pred)) {
          add(pred, v, pred.value === ODRL.assigner.value ? 'assignerOf' : 'assigneeOf');
        }
      }
    }
  }
  return [...entries.values()];
}
function getPolicyHasPolicyTargets(policy) {
  const out = [];
  const seen = new Set();
  for (const s of subjects(ODRL.hasPolicy, policy)) {
    if (!isNodeTerm(s) || sameTerm(s, policy)) continue;
    const k = termKey(s);
    if (!seen.has(k)) { seen.add(k); out.push(s); }
  }
  return out;
}
function getPolicyImpliedTargets(policy) {
  const out = [];
  const seen = new Set();
  const queue = [];
  for (const t of getPolicyHasPolicyTargets(policy)) {
    const k = termKey(t);
    if (!seen.has(k)) { seen.add(k); out.push(t); queue.push(t); }
  }
  let guard = 0;
  while (queue.length && guard++ < 500) {
    const cur = queue.shift();
    if (!isNamed(cur) || !isCollectionNode(cur)) continue;
    for (const ch of collectionChildren(cur)) {
      if (!isNodeTerm(ch)) continue;
      const k = termKey(ch);
      if (seen.has(k)) continue;
      seen.add(k); out.push(ch); queue.push(ch);
    }
  }
  return out;
}
function getAssetHasPolicyPolicies(asset) {
  const out = [];
  const seenA = new Set();
  const seenP = new Set();
  const queue = [asset];
  let guard = 0;
  while (queue.length && guard++ < 500) {
    const a = queue.shift();
    if (!isNodeTerm(a)) continue;
    const ak = termKey(a);
    if (seenA.has(ak)) continue;
    seenA.add(ak);
    for (const p of objects(a, ODRL.hasPolicy)) {
      if (!isNodeTerm(p)) continue;
      const pk = termKey(p);
      if (!seenP.has(pk)) { seenP.add(pk); out.push(p); }
    }
    for (const parent of subjects(ODRL.partOf, a)) if (isNodeTerm(parent)) queue.push(parent);
  }
  return out;
}
function getPolicyAncestors(policy) {
  const cache = graphCacheMap('policyAncestors');
  const key = termKey(policy);
  if (cache.has(key)) return cache.get(key);
  const out = [];
  const seen = new Set();
  const queue = [policy];
  let guard = 0;
  while (queue.length && guard++ < 500) {
    const cur = queue.shift();
    if (!isNodeTerm(cur)) continue;
    const ck = termKey(cur);
    if (seen.has(ck)) continue;
    seen.add(ck);
    out.push(cur);
    for (const parent of objects(cur, ODRL.inheritFrom)) if (isNodeTerm(parent)) queue.push(parent);
  }
  cache.set(key, out);
  return out;
}
function getPolicyRuleLinksWithInheritance(policy) {
  const cache = graphCacheMap('policyRuleLinksInherited');
  const key = termKey(policy);
  if (cache.has(key)) return cache.get(key);
  const out = [];
  const seen = new Set();
  for (const p of getPolicyAncestors(policy)) {
    for (const item of getRuleLinks(p)) {
      const rk = termKey(item.rule) + '|' + item.kind;
      if (seen.has(rk)) continue;
      seen.add(rk);
      out.push(item);
    }
  }
  cache.set(key, out);
  return out;
}
function getNodeActionTerms(node) {
  const out = [];
  const seen = new Set();
  const add = (t) => { if (isNamed(t) && !seen.has(t.value)) { seen.add(t.value); out.push(t); } };
  for (const a of objects(node, ODRL.action)) {
    if (isNamed(a)) add(a);
    else if (isNodeTerm(a)) {
      for (const v of objects(a, RDF_VALUE)) if (isNamed(v)) add(v);
    }
  }
  return out;
}
function getEffectiveRuleActionTerms(rule, policy) {
  const map = new Map();
  const add = (t, origin) => {
    if (!isNamed(t) || map.has(t.value)) return;
    map.set(t.value, { term: t, origin });
  };
  for (const t of getNodeActionTerms(rule)) add(t, 'rule');
  if (isNodeTerm(policy)) {
    for (const p of getPolicyAncestors(policy)) {
      for (const t of getNodeActionTerms(p)) add(t, p === policy ? 'policy' : 'inherited');
    }
  }
  return [...map.values()];
}
function getActionHierarchy() {
  const cache = graphCacheMap('actionHierarchy');
  if (cache.has('data')) return cache.get('data');
  const parents = new Map();
  const implies = new Map();
  const addParent = (c, p) => {
    if (!c || !p || c === p) return;
    if (!parents.has(c)) parents.set(c, new Set());
    parents.get(c).add(p);
  };
  for (const [child, parent] of ODRL_ACTION_PARENTS) addParent(child.value, parent.value);
  for (const ccTerm of CC_ACTIONS) addParent(ccTerm.value, ODRL.use.value);
  for (const qd of q(null, ODRL.includedIn, null)) {
    if (isNamed(qd.subject) && isNamed(qd.object)) addParent(qd.subject.value, qd.object.value);
  }
  const addImplies = (s, t) => {
    if (!s || !t || s === t) return;
    if (!implies.has(s)) implies.set(s, new Set());
    implies.get(s).add(t);
  };
  for (const qd of q(null, ODRL.implies, null)) {
    if (isNamed(qd.subject) && isNamed(qd.object)) addImplies(qd.subject.value, qd.object.value);
  }
  const data = { parents, implies };
  cache.set('data', data);
  return data;
}
function reachableAction(map, from, to) {
  if (from === to) return true;
  const seen = new Set([from]);
  const stack = [from];
  let guard = 0;
  while (stack.length && guard++ < 500) {
    const cur = stack.pop();
    const nexts = map.get(cur);
    if (!nexts) continue;
    for (const p of nexts) {
      if (p === to) return true;
      if (!seen.has(p)) { seen.add(p); stack.push(p); }
    }
  }
  return false;
}
function actionConflictRelation(permAction, prohibAction) {
  if (!isNamed(permAction) || !isNamed(prohibAction)) return null;
  const h = getActionHierarchy();
  if (permAction.value === prohibAction.value) return 'same';
  if (reachableAction(h.parents, permAction.value, prohibAction.value)) return 'permInProhib';
  if (reachableAction(h.parents, prohibAction.value, permAction.value)) return 'prohibInPerm';
  const seen = new Set([permAction.value]);
  const stack = [permAction.value];
  let guard = 0;
  while (stack.length && guard++ < 500) {
    const cur = stack.pop();
    const nexts = h.implies.get(cur);
    if (!nexts) continue;
    for (const implied of nexts) {
      if (implied === prohibAction.value || reachableAction(h.parents, implied, prohibAction.value)) return 'permImpliesProhib';
      if (!seen.has(implied)) { seen.add(implied); stack.push(implied); }
    }
  }
  return null;
}
function expandCollectionTargetTerms(terms) {
  const map = new Map();
  const queue = [];
  for (const t of terms) {
    if (!isNodeTerm(t)) continue;
    const k = termKey(t);
    if (!map.has(k)) { map.set(k, t); queue.push(t); }
  }
  let guard = 0;
  while (queue.length && guard++ < 500) {
    const cur = queue.shift();
    if (!isNodeTerm(cur) || !isCollectionNode(cur)) continue;
    for (const ch of collectionChildren(cur)) {
      if (!isNodeTerm(ch)) continue;
      const k = termKey(ch);
      if (map.has(k)) continue;
      map.set(k, ch); queue.push(ch);
    }
  }
  return [...map.values()];
}
function getEffectiveTargetTermsForRule(rule, policy) {
  const map = new Map();
  const add = (t) => { if (isNodeTerm(t)) { const k = termKey(t); if (!map.has(k)) map.set(k, t); } };
  const addNode = (node) => {
    for (const entry of getRelationEntries(node)) for (const v of entry.values) add(v);
  };
  addNode(rule);
  if (isNodeTerm(policy)) {
    for (const p of getPolicyAncestors(policy)) {
      addNode(p);
      for (const t of getPolicyImpliedTargets(p)) add(t);
    }
  }
  return expandCollectionTargetTerms([...map.values()]);
}
function normalizeConflictStrategyTerm(t) {
  if (isNamed(t)) {
    if (t.value === ODRL.perm.value) return 'perm';
    if (t.value === ODRL.prohibit.value) return 'prohibit';
    if (t.value === ODRL.invalid.value) return 'invalid';
    return null;
  }
  if (isLiteral(t)) {
    const v = String(t.value || '').trim().toLowerCase().replace(/^odrl:/, '');
    if (v === 'perm' || v === 'prohibit' || v === 'invalid') return v;
  }
  return null;
}
function getPolicyConflictStrategies(policy) {
  const out = new Set();
  for (const p of getPolicyAncestors(policy)) {
    for (const c of objects(p, ODRL.conflict)) {
      const s = normalizeConflictStrategyTerm(c);
      if (s) out.add(s);
    }
  }
  return out;
}
function ruleDisplayLabel(rule) {
  const lbl = labelFor(rule);
  if (lbl) return lbl;
  if (isNamed(rule)) return compactIri(rule.value);
  return T('regel', 'Rule');
}
function actionDisplayLabel(term) {
  const lbl = labelFor(term);
  const curi = compactIri(term.value);
  return lbl && lbl !== curi ? lbl + ' (' + curi + ')' : curi;
}
function computePolicyConflictFindings(policy) {
  const links = getPolicyRuleLinksWithInheritance(policy);
  const perms = links.filter(it => it.kind === 'permission');
  const prohs = links.filter(it => it.kind === 'prohibition');
  if (!perms.length || !prohs.length) return [];
  const info = new Map();
  const detail = (it) => {
    const key = termKey(it.rule) + '|' + it.kind;
    if (info.has(key)) return info.get(key);
    const actions = getEffectiveRuleActionTerms(it.rule, policy);
    const targetTerms = getEffectiveTargetTermsForRule(it.rule, policy);
    const d = { actions, targetKeys: new Set(targetTerms.map(termKey)) };
    info.set(key, d);
    return d;
  };
  const strategies = getPolicyConflictStrategies(policy);
  let strategyText;
  const voidPolicy = strategies.size === 0 || strategies.has('invalid') || (strategies.has('perm') && strategies.has('prohibit'));
  if (voidPolicy) {
    if (strategies.has('invalid')) strategyText = T('conflictstrategie invalid: het beleid is ongeldig.', 'conflict strategy invalid: the Policy is void.');
    else if (strategies.size > 1) strategyText = T('meerdere conflictstrategieën: het beleid is ongeldig.', 'multiple conflict strategies: the Policy is void.');
    else strategyText = T('geen conflictstrategie opgegeven: het beleid is ongeldig (standaard invalid).', 'no conflict strategy set: the Policy is void (default invalid).');
  } else if (strategies.has('perm')) {
    strategyText = T('conflictstrategie perm: de toestemming gaat voor.', 'conflict strategy perm: the Permission takes precedence.');
  } else {
    strategyText = T('conflictstrategie prohibit: het verbod gaat voor.', 'conflict strategy prohibit: the Prohibition takes precedence.');
  }
  const findings = [];
  for (const prm of perms) {
    const pd = detail(prm);
    if (!pd.targetKeys.size || !pd.actions.length) continue;
    for (const prb of prohs) {
      if (sameTerm(prm.rule, prb.rule)) continue;
      const qd = detail(prb);
      if (!qd.targetKeys.size || !qd.actions.length) continue;
      if (![...pd.targetKeys].some(k => qd.targetKeys.has(k))) continue;
      let rel = null, pa = null, pb = null;
      for (const a of pd.actions) {
        for (const b of qd.actions) {
          const r = actionConflictRelation(a.term, b.term);
          if (r) { rel = r; pa = a; pb = b; break; }
        }
        if (rel) break;
      }
      if (!rel) continue;
      const paCuri = compactIri(pa.term.value), pbCuri = compactIri(pb.term.value);
      let relText;
      if (rel === 'same') relText = T('dezelfde actie ' + paCuri, 'the same action ' + paCuri);
      else if (rel === 'permInProhib') relText = T('actie ' + paCuri + ' is opgenomen in ' + pbCuri, 'action ' + paCuri + ' is included in ' + pbCuri);
      else if (rel === 'prohibInPerm') relText = T('actie ' + pbCuri + ' is opgenomen in ' + paCuri, 'action ' + pbCuri + ' is included in ' + paCuri);
      else relText = T('actie ' + paCuri + ' impliceert ' + pbCuri, 'action ' + paCuri + ' implies ' + pbCuri);
      const text = T(
        'Conflict tussen toestemming "' + ruleDisplayLabel(prm.rule) + '" (actie ' + actionDisplayLabel(pa.term) + ') en verbod "' + ruleDisplayLabel(prb.rule) + '" (actie ' + actionDisplayLabel(pb.term) + '): ' + relText + '; ' + strategyText,
        'Conflict between Permission "' + ruleDisplayLabel(prm.rule) + '" (action ' + actionDisplayLabel(pa.term) + ') and Prohibition "' + ruleDisplayLabel(prb.rule) + '" (action ' + actionDisplayLabel(pb.term) + '): ' + relText + '; ' + strategyText
      );
      findings.push({ level: 'warn', text, rules: [termKey(prm.rule), termKey(prb.rule)] });
    }
  }
  return findings;
}
function policyConflictFindings(policy) {
  const cache = graphCacheMap('policyConflicts');
  const cacheKey = termKey(policy);
  if (cache.has(cacheKey)) return cache.get(cacheKey);
  const findings = computePolicyConflictFindings(policy);
  cache.set(cacheKey, findings);
  return findings;
}
function getRuleEffectiveTargets(rule, policy) {
  const out = [];
  const seen = new Set();
  const add = (t, origin) => {
    if (!isNodeTerm(t)) return;
    const k = termKey(t);
    if (seen.has(k)) return;
    seen.add(k);
    out.push({ term: t, implied: origin !== 'rule', origin: origin || 'rule' });
  };
  for (const t of getRuleTargets(rule)) add(t, 'rule');
  if (isNodeTerm(policy)) {
    for (const p of getPolicyAncestors(policy)) {
      const inherited = p !== policy;
      for (const t of objects(p, ODRL.target)) add(t, inherited ? 'inherited' : 'policy');
      for (const t of getPolicyHasPolicyTargets(p)) add(t, inherited ? 'inheritedHasPolicy' : 'hasPolicy');
    }
  }
  return out;
}
function getRuleAssignees(rule) { return objects(rule, ODRL.assignee); }
function getRuleTargets(rule) { return objects(rule, ODRL.target); }
function getRuleConditions(rule) {
  const cache = graphCacheMap('ruleConditions');
  const cacheKey = termKey(rule);
  if (cache.has(cacheKey)) return cache.get(cacheKey);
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
  for (const a of getNodeFunctionValues(rule)) {
    if (isNodeTerm(a)) for (const c of objects(a, ODRL.refinement)) add(c, 'party-refinement');
    if (isNodeTerm(a)) {
      for (const src of objects(a, ODRL.source)) {
        if (isNodeTerm(src)) for (const c of objects(src, ODRL.refinement)) add(c, 'party-refinement');
      }
    }
  }
  for (const t of getNodeRelationValues(rule)) {
    if (isNodeTerm(t)) for (const c of objects(t, ODRL.refinement)) add(c, 'asset-refinement');
  }
  for (const p of policiesHavingRule(rule)) {
    for (const t of objects(p, ODRL.target).concat(getPolicyImpliedTargets(p))) {
      if (isNodeTerm(t)) for (const c of objects(t, ODRL.refinement)) add(c, 'asset-refinement');
    }
    for (const a of getPolicyAllFunctionValues(p)) {
      if (isNodeTerm(a)) for (const c of objects(a, ODRL.refinement)) add(c, 'party-refinement');
      if (isNodeTerm(a)) {
        for (const src of objects(a, ODRL.source)) {
          if (isNodeTerm(src)) for (const c of objects(src, ODRL.refinement)) add(c, 'party-refinement');
        }
      }
    }
    for (const act of objects(p, ODRL.action)) {
      if (isNodeTerm(act)) for (const c of objects(act, ODRL.refinement)) add(c, 'action-refinement');
    }
  }
  const list = [...map.values()].map(x => x.term);
  cache.set(cacheKey, list);
  return list;
}
function getRuleNamedConditions(rule) {
  return getRuleConditions(rule).filter(isNamedConstraint);
}
function isRealisationTarget(t) {
  if (!isNamed(t)) return false;
  if (isNamedConstraint(t)) return true;
  const rt = ruleTypeOf(t);
  if (rt && (hasQuad(t, ODRL.uid, null) || isNamed(t))) return true;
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
  const hasUid = q(rule, ODRL.uid, null).length > 0 || isNamed(rule);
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

function issueItem(level, text, source) { return { level: level, text: text, source: source || 'odrl' }; }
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
    issues.push(issueItem('warn', T(labelWord + ' ' + compactIri(node.value) + ' heeft geen label.', labelWord + ' ' + compactIri(node.value) + ' has no label.'), 'visual'));
  }
  if (isVocabularyTermNode(node) && !definitionInfo(node).text) {
    issues.push(issueItem('info', T(labelWord + ' ' + labelFor(node) + ' heeft geen korte definitie.', labelWord + ' ' + labelFor(node) + ' has no short definition.'), 'visual'));
  }
}
function checkValueLabel(node, issues) {
  if (!isNamed(node)) return;
  if (labelInfo(node).source === 'none') {
    issues.push(issueItem('warn', T('Waarde ' + compactIri(node.value) + ' heeft geen label.', 'Value ' + compactIri(node.value) + ' has no label.'), 'visual'));
  } else if (isVocabularyTermNode(node) && !definitionInfo(node).text) {
    issues.push(issueItem('info', T('Waarde ' + labelFor(node) + ' heeft geen korte definitie.', 'Value ' + labelFor(node) + ' has no short definition.'), 'visual'));
  }
}

function policyObjectIssues(policy) {
  const issues = [];
  const vi = policyVersionInfo(policy);
  const uids = objects(policy, ODRL.uid);
  if (!uids.length && !isNamed(policy)) {
    issues.push(issueItem('warn', T('Dit beleid heeft geen odrl:uid; ODRL vereist precies één IRI.', 'This Policy has no odrl:uid; ODRL requires exactly one IRI.')));
  } else {
    if (uids.length > 1) issues.push(issueItem('warn', T('Dit beleid heeft meer dan één odrl:uid; ODRL vereist er precies één.', 'This Policy has more than one odrl:uid; ODRL requires exactly one.')));
    if (uids.some(u => !isNamed(u))) issues.push(issueItem('warn', T('odrl:uid is geen IRI.', 'odrl:uid is not an IRI.')));
  }
  const ruleLinks = [];
  for (const pred of [ODRL.permission, ODRL.prohibition, ODRL.obligation]) {
    for (const o of objects(policy, pred)) ruleLinks.push(o);
  }
  if (!ruleLinks.length && !getPolicyRuleLinksWithInheritance(policy).length) {
    issues.push(issueItem('warn', T('Het beleid heeft geen odrl:permission, odrl:prohibition of odrl:obligation; ODRL vereist minstens één regel.', 'The Policy has no odrl:permission, odrl:prohibition or odrl:obligation; ODRL requires at least one Rule.')));
  }
  for (const r of ruleLinks) {
    if (!isRuleInstance(r)) {
      const ref = isNamed(r) ? compactIri(r.value) : isLiteral(r) ? T('een literal', 'a literal') : T('een anonieme knoop', 'a blank node');
      issues.push(issueItem('warn', T('De verwijzing naar ' + ref + ' is geen getypeerde Rule.', 'The reference to ' + ref + ' is not a typed Rule.')));
    }
  }
  const policyTypes = specificClassTypesOf(policy, ODRL.Policy);
  if (policyTypes.length > 1) {
    const list = policyTypes.map(v => compactIri(v)).join(', ');
    issues.push(issueItem('warn', T('Het beleid heeft meerdere beleidstypen (' + list + '); die zijn in ODRL onderling disjoint.', 'The Policy has multiple Policy (sub)types (' + list + '); in ODRL these are disjoint.')));
  }
  for (const t of policyTypes.filter(v => !NL_PROFILE_POLICY_TYPE_SET.has(v))) {
    issues.push(issueItem('warn', T('Beleidstype ' + compactIri(t) + ' staat niet in het Nederlands profiel.', 'Policy type ' + compactIri(t) + ' is not part of the Dutch profile.'), 'nlprofile'));
  }
  for (const prof of objects(policy, ODRL.profile)) {
    if (isNamed(prof) && !prof.value.startsWith(P_NS.apnl)) {
      issues.push(issueItem('warn', T('Profiel ' + compactIri(prof.value) + ' is niet het Nederlands profiel.', 'Profile ' + compactIri(prof.value) + ' is not the Dutch profile.'), 'nlprofile'));
    }
  }
  for (const a of objects(policy, ODRL.action)) {
    const core = isNamed(a) ? a : (isNodeTerm(a) ? objectFirst(a, RDF_VALUE) : null);
    if (isNamed(core) && !isNlProfileTerm(core)) {
      issues.push(issueItem('warn', T('De actie ' + compactIri(core.value) + ' staat niet in het Nederlands profiel.', 'Action ' + compactIri(core.value) + ' is not part of the Dutch profile.'), 'nlprofile'));
    }
  }
  const roleValuesForPolicy = (pred) => {
    const out = [];
    const seen = new Set();
    for (const p of getPolicyAncestors(policy)) {
      for (const r of getPolicyRoleValues(p, pred)) {
        const k = termKey(r.term);
        if (!seen.has(k)) { seen.add(k); out.push(r.term); }
      }
    }
    return out;
  };
  const assigners = roleValuesForPolicy(ODRL.assigner);
  const assignees = roleValuesForPolicy(ODRL.assignee);
  if (termIsA(policy, ODRL.Offer)) {
    if (!assigners.length) issues.push(issueItem('warn', T('Een Offer moet één odrl:assigner hebben.', 'An Offer must have one odrl:assigner.')));
    else if (assigners.length > 1) issues.push(issueItem('warn', T('Een Offer moet precies één odrl:assigner hebben.', 'An Offer must have exactly one odrl:assigner.')));
  }
  if (termIsA(policy, ODRL.Agreement)) {
    if (!assigners.length) issues.push(issueItem('warn', T('Een Agreement moet één odrl:assigner hebben.', 'An Agreement must have one odrl:assigner.')));
    else if (assigners.length > 1) issues.push(issueItem('warn', T('Een Agreement moet precies één odrl:assigner hebben.', 'An Agreement must have exactly one odrl:assigner.')));
    if (!assignees.length) issues.push(issueItem('warn', T('Een Agreement moet één odrl:assignee hebben.', 'An Agreement must have one odrl:assignee.')));
    else if (assignees.length > 1) issues.push(issueItem('warn', T('Een Agreement moet precies één odrl:assignee hebben.', 'An Agreement must have exactly one odrl:assignee.')));
  }
  for (const v of assigners) {
    if (!termIsA(v, ODRL.Party)) issues.push(issueItem('warn', T('Aanbieder ' + (isNamed(v) ? compactIri(v.value) : T('waarde', 'value')) + ' is niet getypeerd als odrl:Party.', 'Assigner ' + (isNamed(v) ? compactIri(v.value) : 'value') + ' is not typed as odrl:Party.')));
  }
  for (const v of assignees) {
    if (!termIsA(v, ODRL.Party)) issues.push(issueItem('warn', T('Afnemer ' + (isNamed(v) ? compactIri(v.value) : T('waarde', 'value')) + ' is niet getypeerd als odrl:Party.', 'Assignee ' + (isNamed(v) ? compactIri(v.value) : 'value') + ' is not typed as odrl:Party.')));
  }
  for (const entry of getFunctionEntries(policy)) {
    if (entry.pred.value === ODRL.assigner.value || entry.pred.value === ODRL.assignee.value) continue;
    for (const v of entry.values) {
      if (!termIsA(v, ODRL.Party)) {
        const ref = isNamed(v) ? compactIri(v.value) : isLiteral(v) ? T('een literal', 'a literal') : T('een anonieme knoop', 'a blank node');
        issues.push(issueItem('warn', T('Functierol ' + compactIri(entry.pred.value) + ' verwijst naar ' + ref + ', niet getypeerd als odrl:Party.', 'Function ' + compactIri(entry.pred.value) + ' points to ' + ref + ', not typed as odrl:Party.')));
      }
    }
  }
  for (const entry of getRelationEntries(policy)) {
    for (const v of entry.values) {
      if (!isInstanceOrKnown(v, ODRL.Asset, null)) {
        const ref = isNamed(v) ? compactIri(v.value) : isLiteral(v) ? T('een literal', 'a literal') : T('een anonieme knoop', 'a blank node');
        issues.push(issueItem('warn', T('Relatie ' + compactIri(entry.pred.value) + ' verwijst naar ' + ref + ', niet getypeerd als odrl:Asset.', 'Relation ' + compactIri(entry.pred.value) + ' points to ' + ref + ', not typed as odrl:Asset.')));
      }
    }
  }
  if (hasQuad(policy, ODRL.inheritFrom, null)) {
    const seen = new Set([policy.value]);
    const stack = objects(policy, ODRL.inheritFrom).filter(isNamed).map(t => t.value);
    let cyclic = false;
    let guard = 0;
    while (stack.length && guard++ < 500) {
      const cur = stack.shift();
      if (cur === policy.value) { cyclic = true; break; }
      if (seen.has(cur)) continue;
      seen.add(cur);
      for (const next of objects(nn(cur), ODRL.inheritFrom)) if (isNamed(next)) stack.push(next.value);
    }
    if (cyclic) issues.push(issueItem('warn', T('Het beleid erft via odrl:inheritFrom (indirect) van zichzelf.', 'The Policy inherits from itself (indirectly) via odrl:inheritFrom.')));
  }
  if (hasQuad(policy, PROV_SPECIALIZATION, null)) {
    const identity = objectFirst(policy, PROV_SPECIALIZATION);
    if (!isNodeTerm(identity)) {
      issues.push(issueItem('warn', T('prov:specializationOf verwijst niet naar een identiteitsknoop.', 'prov:specializationOf does not point to a version identity node.'), 'visual'));
    } else if (labelInfo(identity, { preferTitle: true }).source === 'none') {
      issues.push(issueItem('warn', T('De versie-identiteit heeft geen dct:title.', 'The version identity has no dct:title.'), 'visual'));
    }
    if (!vi.from) issues.push(issueItem('warn', T('Deze versie heeft geen schema:validFrom.', 'This version has no schema:validFrom.'), 'visual'));
  }
  if (vi.issued && !vi.issuedTyped) issues.push(issueItem('warn', T('dct:issued is geen getypeerde xsd:date of xsd:dateTime.', 'dct:issued is not a typed xsd:date or xsd:dateTime.'), 'visual'));
  if (vi.from && !vi.fromTyped) issues.push(issueItem('warn', T('schema:validFrom is geen getypeerde datum.', 'schema:validFrom is not a typed date.'), 'visual'));
  if (vi.through && !vi.throughTyped) issues.push(issueItem('warn', T('schema:validThrough is geen getypeerde datum.', 'schema:validThrough is not a typed date.'), 'visual'));
  for (const prev of objects(policy, PROV_REVISION)) {
    if (isNodeTerm(prev) && !isPolicyNode(prev)) {
      issues.push(issueItem('warn', T('prov:wasRevisionOf verwijst naar iets dat geen getypeerd beleid is.', 'prov:wasRevisionOf points to something that is not a typed Policy.'), 'visual'));
      break;
    }
  }
  const versions = subjects(PROV_SPECIALIZATION, policy).filter(isNodeTerm);
  if (versions.length) {
    for (const v of versions) {
      if (!isPolicyNode(v)) issues.push(issueItem('warn', T('Versie ' + labelFor(v) + ' is niet als beleid getypeerd.', 'Version ' + labelFor(v) + ' is not typed as a Policy.'), 'visual'));
    }
  }
  for (const finding of policyConflictFindings(policy)) {
    issues.push(issueItem(finding.level, finding.text));
  }
  return issues;
}

function dimensionObjectIssues(node) {
  const issues = [];
  const dims = getDimensions();
  if (dims.length > 1 && q(node, SH_ORDER, null).length === 0) {
    issues.push(issueItem('info', T('sh:order ontbreekt; de nestvolgorde van dimensies is niet expliciet vastgelegd.', 'sh:order is missing; the nesting order of dimensions is not explicit.'), 'visual'));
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
  if (ambiguous) issues.push(issueItem('warn', T(ambiguous + ' regel(s) hebben meer dan één refinement op deze dimensie.', ambiguous + ' Rule(s) have more than one refinement on this dimension.'), 'visual'));
  if (wrongOp) issues.push(issueItem('warn', T(wrongOp + ' refinement(s) op deze dimensie gebruiken niet odrl:eq.', wrongOp + ' refinement(s) on this dimension do not use odrl:eq.'), 'visual'));
  if (multiVal) issues.push(issueItem('warn', T(multiVal + ' refinement(s) op deze dimensie hebben niet precies één waarde.', multiVal + ' refinement(s) on this dimension do not have exactly one value.'), 'visual'));
  for (const v of values.values()) {
    if (isNamed(v) && labelInfo(v).source === 'none') {
      issues.push(issueItem('warn', T('Dimensiewaarde ' + compactIri(v.value) + ' heeft geen label.', 'Dimension value ' + compactIri(v.value) + ' has no label.'), 'visual'));
    }
  }
  return issues;
}

function ruleLinkKinds(rule) {
  const kinds = new Set();
  const predKind = new Map([[ODRL.permission.value, 'permission'], [ODRL.prohibition.value, 'prohibition'], [ODRL.obligation.value, 'duty'], [ODRL.duty.value, 'duty']]);
  for (const pred of RULE_LINK_PREDS) {
    for (const s of subjects(pred, rule)) {
      if (isPolicyNode(s) || termIsA(s, ODRL.Policy)) kinds.add(predKind.get(pred.value));
    }
  }
  return kinds;
}

function ruleObjectIssues(rule) {
  const issues = [];
  const policies = policiesHavingRule(rule);
  const ruleTypes = specificClassTypesOf(rule, ODRL.Rule);
  if (!ruleTypes.length) {
    issues.push(issueItem('warn', T('Deze regel is niet getypeerd als odrl:Permission, odrl:Prohibition of odrl:Duty.', 'This Rule is not typed as an odrl:Permission, odrl:Prohibition or odrl:Duty.')));
  } else if (ruleTypes.length > 1) {
    const list = ruleTypes.map(v => compactIri(v)).join(', ');
    issues.push(issueItem('warn', T('Deze regel heeft meerdere rule(sub)typen (' + list + '); die zijn in ODRL onderling disjoint.', 'This Rule has multiple Rule (sub)types (' + list + '); in ODRL these are disjoint.')));
  }
  const standardRuleTypes = new Set([ODRL.Permission, ODRL.Prohibition, ODRL.Duty].map(t => t.value));
  for (const rt of ruleTypes.filter(v => !standardRuleTypes.has(v))) {
    issues.push(issueItem('warn', T('Regeltype ' + compactIri(rt) + ' staat niet in het Nederlands profiel.', 'Rule type ' + compactIri(rt) + ' is not part of the Dutch profile.'), 'nlprofile'));
  }
  if (policies.length > 1 && !isNamed(rule)) {
    issues.push(issueItem('warn', T('Deze regel wordt door meerdere beleidsobjecten gedeeld maar heeft geen eigen IRI.', 'This Rule is shared by multiple Policies but has no own IRI.'), 'visual'));
  }
  if (!hasQuad(rule, ODRL.uid, null) && !isNamed(rule)) {
    issues.push(issueItem('warn', T('Deze regel is niet benoemd en heeft geen odrl:uid en is niet als realisatiedoel aanwijsbaar.', 'This Rule is unnamed and has no odrl:uid and cannot be identified as a realisation target.'), 'visual'));
  }
  if (!q(rule, ODRL.action, null).length) {
    const hasPolicyAction = policies.some(p => getPolicyAncestors(p).some(pol => getNodeActionTerms(pol).length > 0));
    if (!hasPolicyAction) issues.push(issueItem('warn', T('De regel heeft geen odrl:action.', 'The Rule has no odrl:action.')));
  }
  for (const a of objects(rule, ODRL.action)) {
    if (!isActionValue(a)) {
      const ref = isNamed(a) ? compactIri(a.value) : isLiteral(a) ? T('een literal', 'a literal') : T('een anonieme knoop', 'a blank node');
      issues.push(issueItem('warn', T('De actie ' + ref + ' is niet getypeerd als odrl:Action.', 'The action ' + ref + ' is not typed as odrl:Action.')));
    }
    const core = isNamed(a) ? a : (isNodeTerm(a) ? objectFirst(a, RDF_VALUE) : null);
    if (isNamed(core) && !isNlProfileTerm(core)) {
      issues.push(issueItem('warn', T('De actie ' + compactIri(core.value) + ' staat niet in het Nederlands profiel.', 'Action ' + compactIri(core.value) + ' is not part of the Dutch profile.'), 'nlprofile'));
    }
  }
  const sup = typeClosure(typesOf(rule).filter(isNamed));
  const linkKinds = ruleLinkKinds(rule);
  const needsTarget = sup.has(ODRL.Permission.value) || sup.has(ODRL.Prohibition.value) || linkKinds.has('permission') || linkKinds.has('prohibition');
  if (needsTarget) {
    const hasRuleTarget = q(rule, ODRL.target, null).length > 0;
    const hasPolicyTarget = policies.some(p => q(p, ODRL.target, null).length > 0 || getPolicyHasPolicyTargets(p).length > 0);
    if (!hasRuleTarget && !hasPolicyTarget) {
      issues.push(issueItem('warn', T('De regel heeft geen odrl:target (en het beleid ook niet).', 'The Rule has no odrl:target (and neither does the Policy).')));
    }
  }
  for (const entry of getRelationEntries(rule)) {
    for (const v of entry.values) {
      if (!isInstanceOrKnown(v, ODRL.Asset, null)) {
        const ref = isNamed(v) ? compactIri(v.value) : isLiteral(v) ? T('een literal', 'a literal') : T('een anonieme knoop', 'a blank node');
        const isTarget = entry.pred.value === ODRL.target.value;
        issues.push(issueItem('warn', isTarget
          ? T('Doelobject ' + ref + ' is niet getypeerd als odrl:Asset.', 'Target ' + ref + ' is not typed as odrl:Asset.')
          : T('Relatie ' + compactIri(entry.pred.value) + ' verwijst naar ' + ref + ', niet getypeerd als odrl:Asset.', 'Relation ' + compactIri(entry.pred.value) + ' points to ' + ref + ', not typed as odrl:Asset.')));
      }
    }
  }
  for (const entry of getFunctionEntries(rule)) {
    for (const v of entry.values) {
      if (!termIsA(v, ODRL.Party)) {
        const ref = isNamed(v) ? compactIri(v.value) : isLiteral(v) ? T('een literal', 'a literal') : T('een anonieme knoop', 'a blank node');
        issues.push(issueItem('warn', T('Functierol ' + compactIri(entry.pred.value) + ' verwijst naar ' + ref + ', niet getypeerd als odrl:Party.', 'Function ' + compactIri(entry.pred.value) + ' points to ' + ref + ', not typed as odrl:Party.')));
      }
    }
  }
  for (const c of getRuleConditions(rule)) {
    if (!isNamed(c)) {
      issues.push(issueItem('info', T('Een voorwaarde is een anonieme knoop; deze is niet aanwijsbaar in realisatie-links.', 'A Constraint is a blank node; it cannot be identified in realisation links.'), 'visual'));
    } else if (labelInfo(c).source === 'none') {
      issues.push(issueItem('warn', T('Voorwaarde ' + compactIri(c.value) + ' heeft geen label.', 'Constraint ' + compactIri(c.value) + ' has no label.'), 'visual'));
    }
  }
  for (const dim of getDimensions()) {
    const refs = getDimensionRefinements(rule, dim.iri);
    if (refs.length > 1) {
      issues.push(issueItem('warn', T('De regel heeft ' + refs.length + ' refinements op dimensie ' + dim.label + '; de groepering is niet ondubbelzinnig.', 'The Rule has ' + refs.length + ' refinements on dimension ' + dim.label + '; grouping is ambiguous.'), 'visual'));
    }
    for (const c of refs) {
      const ops = objects(c, ODRL.operator);
      if (ops.length !== 1 || !isNamed(ops[0]) || ops[0].value !== ODRL.eq.value) {
        issues.push(issueItem('warn', T('De refinement op dimensie ' + dim.label + ' gebruikt niet precies odrl:eq.', 'The refinement on dimension ' + dim.label + ' does not use exactly odrl:eq.'), 'visual'));
      }
      const ros = objects(c, ODRL.rightOperand);
      if (ros.length !== 1 || isRdfList(ros[0])) {
        issues.push(issueItem('warn', T('De refinement op dimensie ' + dim.label + ' heeft niet precies één rightOperand.', 'The refinement on dimension ' + dim.label + ' does not have exactly one rightOperand.'), 'visual'));
      }
    }
  }
  for (const p of policies) {
    for (const finding of policyConflictFindings(p)) {
      if (finding.rules.includes(termKey(rule))) issues.push(issueItem(finding.level, finding.text));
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
    const members = [];
    for (const p of preds) {
      for (const o of objects(c, p)) {
        if (isRdfList(o)) members.push(...listItems(o));
        else members.push(o);
      }
    }
    if (!members.length) {
      issues.push(issueItem('warn', T('De logische voorwaarde heeft geen operandwaarden.', 'The logical Constraint has no operand values.')));
    } else {
      let notConstraints = 0;
      let duplicates = 0;
      const seen = new Set();
      for (const m of members) {
        const isConstraint = isNodeTerm(m) && (isConstraintNode(m) || isLogicalConstraint(m) || termIsA(m, ODRL.Constraint) || termIsA(m, ODRL.LogicalConstraint));
        if (!isConstraint) notConstraints++;
        const k = termKey(m);
        if (seen.has(k)) duplicates++; else seen.add(k);
      }
      if (notConstraints) issues.push(issueItem('warn', T(notConstraints + ' operandwaarde(n) zijn geen Constraint.', notConstraints + ' operand value(s) are not a Constraint.')));
      if (duplicates) issues.push(issueItem('warn', T('De operandwaarden van een logische voorwaarde moeten unieke Constraint-instanties zijn.', 'The operand values of a logical Constraint must be unique Constraint instances.')));
    }
    return issues;
  }
  const los = objects(c, ODRL.leftOperand);
  const ops = objects(c, ODRL.operator);
  const ros = objects(c, ODRL.rightOperand);
  const refs = objects(c, ODRL.rightOperandReference);
  if (!los.length) issues.push(issueItem('warn', T('De voorwaarde heeft geen leftOperand.', 'The Constraint has no leftOperand.')));
  else {
    if (los.length > 1) issues.push(issueItem('warn', T('De voorwaarde heeft meer dan één leftOperand; ODRL vereist er precies één.', 'The Constraint has more than one leftOperand; ODRL requires exactly one.')));
    for (const lo of los) {
      checkTermReference(lo, T('Linker operand', 'Left operand'), issues);
      if (!isInstanceOrKnown(lo, ODRL.LeftOperand, ODRL_LEFT_OPERAND_SET)) {
        const ref = isNamed(lo) ? compactIri(lo.value) : isLiteral(lo) ? T('een literal', 'a literal') : T('een anonieme knoop', 'a blank node');
        issues.push(issueItem('warn', T('Linker operand ' + ref + ' is niet getypeerd als odrl:LeftOperand.', 'Left operand ' + ref + ' is not typed as odrl:LeftOperand.')));
      }
      if (isNamed(lo) && !isNlProfileTerm(lo)) {
        issues.push(issueItem('warn', T('Linker operand ' + compactIri(lo.value) + ' staat niet in het Nederlands profiel.', 'Left operand ' + compactIri(lo.value) + ' is not part of the Dutch profile.'), 'nlprofile'));
      }
    }
  }
  if (!ops.length) issues.push(issueItem('warn', T('De voorwaarde heeft geen operator.', 'The Constraint has no operator.')));
  else {
    if (ops.length > 1) issues.push(issueItem('warn', T('De voorwaarde heeft meer dan één operator; ODRL vereist er precies één.', 'The Constraint has more than one operator; ODRL requires exactly one.')));
    for (const op of ops) {
      checkTermReference(op, T('Operator', 'Operator'), issues);
      if (!isInstanceOrKnown(op, ODRL.Operator, ODRL_OPERATOR_SET)) {
        const ref = isNamed(op) ? compactIri(op.value) : isLiteral(op) ? T('een literal', 'a literal') : T('een anonieme knoop', 'a blank node');
        issues.push(issueItem('warn', T('Operator ' + ref + ' is niet getypeerd als odrl:Operator.', 'Operator ' + ref + ' is not typed as odrl:Operator.')));
      }
      if (isNamed(op) && !isNlProfileTerm(op)) {
        issues.push(issueItem('warn', T('Operator ' + compactIri(op.value) + ' staat niet in het Nederlands profiel.', 'Operator ' + compactIri(op.value) + ' is not part of the Dutch profile.'), 'nlprofile'));
      }
    }
  }
  if (!ros.length && !refs.length) issues.push(issueItem('warn', T('De voorwaarde heeft geen rightOperand of rightOperandReference.', 'The Constraint has no rightOperand or rightOperandReference.')));
  if (ros.length && refs.length) issues.push(issueItem('warn', T('De voorwaarde heeft zowel rightOperand als rightOperandReference; ODRL staat er maar één toe.', 'The Constraint has both rightOperand and rightOperandReference; ODRL allows only one.')));
  if (ros.length > 1) issues.push(issueItem('warn', T('De voorwaarde heeft meer dan één rightOperand; ODRL vereist er precies één (of een lijst voor set-operatoren).', 'The Constraint has more than one rightOperand; ODRL requires exactly one (or a list for set-based operators).')));
  if (refs.length > 1) issues.push(issueItem('warn', T('De voorwaarde heeft meer dan één rightOperandReference; ODRL vereist er precies één (of een lijst voor set-operatoren).', 'The Constraint has more than one rightOperandReference; ODRL requires exactly one (or a list for set-based operators).')));
  let badRef = 0;
  for (const ref of refs) {
    if (isNamed(ref)) continue;
    if (isRdfList(ref)) {
      const items = listItems(ref);
      if (!items.length || items.some(it => !isNamed(it))) badRef++;
    } else badRef++;
  }
  if (badRef) issues.push(issueItem('warn', T('Een rightOperandReference moet een IRI of een lijst van IRI\'s zijn.', 'A rightOperandReference must be an IRI or a list of IRIs.')));
  for (const ro of ros) {
    if (isRdfList(ro)) {
      const items = listItems(ro);
      let bad = 0;
      for (const it of items) {
        if (!isRightOperandValue(it)) bad++;
        if (isNamed(it)) checkValueLabel(it, issues);
      }
      if (bad) issues.push(issueItem('warn', T('Een waarde in de rightOperand-lijst is geen literal, IRI of odrl:RightOperand.', 'A value in the rightOperand list is not a literal, IRI or odrl:RightOperand.')));
    } else {
      if (isNamed(ro)) checkValueLabel(ro, issues);
      if (!isRightOperandValue(ro)) {
        const ref = isLiteral(ro) ? T('een literal', 'a literal') : T('een anonieme knoop', 'a blank node');
        issues.push(issueItem('warn', T('De rightOperand (' + ref + ') is geen literal, IRI of odrl:RightOperand.', 'The rightOperand (' + ref + ') is not a literal, IRI or odrl:RightOperand.')));
      }
    }
  }
  return issues;
}

function collectionObjectIssues(node) {
  const issues = [];
  const seen = new Set();
  const checkRefinement = (n) => {
    const isColl = hasType(n, ODRL.AssetCollection) || hasType(n, ODRL.PartyCollection) || termIsA(n, ODRL.AssetCollection) || termIsA(n, ODRL.PartyCollection);
    if (!isColl || !hasQuad(n, ODRL.refinement, null)) return;
    if (hasQuad(n, ODRL.uid, null)) {
      issues.push(issueItem('warn', T('Een collectie met odrl:refinement mag geen odrl:uid gebruiken; ODRL vereist odrl:source.', 'A collection with odrl:refinement must not use odrl:uid; ODRL requires odrl:source.')));
    }
    if (!hasQuad(n, ODRL.source, null)) {
      issues.push(issueItem('warn', T('Een collectie met odrl:refinement moet odrl:source hebben.', 'A collection with odrl:refinement must have odrl:source.')));
    }
  };
  const checkLevel = (member) => {
    const ts = typesOf(member).filter(isNamed);
    const levels = ts.filter(t => t.value !== ODRL.Asset.value && t.value !== ODRL.AssetCollection.value &&
      t.value !== ODRL.Party.value && t.value !== ODRL.PartyCollection.value);
    if (!levels.length) {
      issues.push(issueItem('warn', T('Collectielid ' + labelFor(member) + ' heeft geen rdf:type voor zijn niveau.', 'Collection member ' + labelFor(member) + ' has no rdf:type for its level.'), 'visual'));
    }
    for (const l of levels) {
      if (labelInfo(l).source === 'none') issues.push(issueItem('warn', T('Niveauklasse ' + compactIri(l.value) + ' heeft geen label.', 'Level class ' + compactIri(l.value) + ' has no label.'), 'visual'));
    }
    if (isNamed(member) && labelInfo(member).source === 'none') {
      issues.push(issueItem('warn', T('Collectielid ' + compactIri(member.value) + ' heeft geen label.', 'Collection member ' + compactIri(member.value) + ' has no label.'), 'visual'));
    }
    checkRefinement(member);
  };
  if (hasQuad(node, ODRL.partOf, null)) checkLevel(node);
  checkRefinement(node);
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
      issues.push(issueItem('warn', T('Verplichte eigenschap ' + name + ' is niet ingevuld.', 'Required property ' + name + ' is not filled in.'), 'visual'));
    }
  }
  return issues;
}

function shapeObjectIssues(shape) {
  const issues = [];
  if (!shape.targetClasses.length) issues.push(issueItem('warn', T('De NodeShape heeft geen sh:targetClass.', 'The NodeShape has no sh:targetClass.'), 'visual'));
  if (!shape.fields.length) issues.push(issueItem('warn', T('De NodeShape heeft geen sh:property-velden.', 'The NodeShape has no sh:property fields.'), 'visual'));
  if (!shape.isForm) issues.push(issueItem('info', T('Geen presentatie-eigenschappen (sh:name, dash:viewer of dash:propertyRole); dit is geen form shape.', 'No presentation properties (sh:name, dash:viewer or dash:propertyRole); this is not a form shape.'), 'visual'));
  for (const f of shape.fields) {
    const pathLabel = f.path && isNamed(f.path) ? compactIri(f.path.value) : 'zonder pad';
    if (!Object.keys(f.names).length) issues.push(issueItem('warn', T('Formulierveld ' + pathLabel + ' heeft geen sh:name.', 'Form field ' + pathLabel + ' has no sh:name.'), 'visual'));
    if (f.order >= 999) issues.push(issueItem('warn', T('Formulierveld ' + pathLabel + ' heeft geen sh:order.', 'Form field ' + pathLabel + ' has no sh:order.'), 'visual'));
    if (f.group && !(f.group.labels.nl || f.group.labels.en || Object.keys(f.group.labels).length)) {
      issues.push(issueItem('warn', T('De sh:PropertyGroup bij veld ' + pathLabel + ' heeft geen label.', 'The sh:PropertyGroup for field ' + pathLabel + ' has no label.'), 'visual'));
    }
  }
  for (const tc of shape.targetClasses) {
    if (labelInfo(tc).source === 'none') issues.push(issueItem('warn', T('Doelklasse ' + compactIri(tc.value) + ' heeft geen label.', 'Target class ' + compactIri(tc.value) + ' has no label.'), 'visual'));
  }
  return issues;
}

function actionObjectIssues(node) {
  const issues = [];
  if (!isNamed(node)) return issues;
  if (node.value === ODRL.use.value || node.value === ODRL.transfer.value) return issues;
  const includes = objects(node, ODRL.includedIn);
  if (includes.length !== 1) {
    issues.push(issueItem('warn', T('Een actie (behalve odrl:use en odrl:transfer) moet precies één odrl:includedIn hebben.', 'An Action (except odrl:use and odrl:transfer) must have exactly one odrl:includedIn.')));
    return issues;
  }
  const inc = includes[0];
  if (!isNamed(inc)) {
    issues.push(issueItem('warn', T('odrl:includedIn moet een actie-IRI zijn.', 'odrl:includedIn must be an Action IRI.')));
    return issues;
  }
  if (!isInstanceOrKnown(inc, ODRL.Action, ODRL_ACTION_SET)) {
    issues.push(issueItem('warn', T('odrl:includedIn verwijst niet naar een getypeerde odrl:Action.', 'odrl:includedIn does not point to a typed odrl:Action.')));
    return issues;
  }
  const visited = new Set([node.value]);
  let cur = inc;
  let guard = 0;
  while (isNamed(cur) && guard++ < 50) {
    if (cur.value === ODRL.use.value || cur.value === ODRL.transfer.value) return issues;
    if (visited.has(cur.value)) break;
    visited.add(cur.value);
    const next = objects(cur, ODRL.includedIn);
    if (next.length !== 1) break;
    cur = next[0];
  }
  issues.push(issueItem('warn', T('De actie is via odrl:includedIn niet herleidbaar tot odrl:use of odrl:transfer.', 'The Action does not transitively reach odrl:use or odrl:transfer via odrl:includedIn.')));
  return issues;
}

function computeObjectIssues(node) {
  if (!isNodeTerm(node)) return [];
  const issues = [];
  if (isNamed(node)) {
    const li = labelInfo(node, { preferTitle: isPolicyNode(node) });
    if (li.source === 'none') {
      issues.push(issueItem('warn', T('Geen label gevonden. Voeg rdfs:label, skos:prefLabel of dct:title toe (liefst met taaltag).', 'No label found. Add rdfs:label, skos:prefLabel or dct:title (preferably with a language tag).'), 'visual'));
    } else if (li.source === 'data' && !labelHasLangTag(node)) {
      issues.push(issueItem('info', T('Het label heeft geen taaltag; voeg @nl of @en toe.', 'The label has no language tag; add @nl or @en.'), 'visual'));
    }
    if (isVocabularyTermNode(node) && !definitionInfo(node).text) {
      issues.push(issueItem('info', T('Geen korte definitie gevonden (skos:definition, dct:description of rdfs:comment).', 'No short definition found (skos:definition, dct:description or rdfs:comment).'), 'visual'));
    }
  }
  if (isNamed(node) && !isNlProfileTerm(node)) {
    const sup = typeClosure(typesOf(node).filter(isNamed));
    if (NL_PROFILE_TERM_CLASSES.some(c => sup.has(c.value))) {
      issues.push(issueItem('warn', T('Deze term staat niet in het Nederlands profiel (ODRL Application Profile NL).', 'This term is not part of the Dutch profile (ODRL Application Profile NL).'), 'nlprofile'));
    }
  }
  if (isPolicyNode(node) || hasType(node, ODRL.Policy) || termIsA(node, ODRL.Policy)) issues.push(...policyObjectIssues(node));
  if (isRuleNode(node) || ruleLinkKinds(node).size > 0) issues.push(...ruleObjectIssues(node));
  if (isConstraintNode(node) || isLogicalConstraint(node) || termIsA(node, ODRL.Constraint)) issues.push(...constraintObjectIssues(node));
  if (hasType(node, ODRL.Action) || termIsA(node, ODRL.Action)) issues.push(...actionObjectIssues(node));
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
    if (!q(node, SH_NAME, null).length) issues.push(issueItem('warn', T('Formulierveld ' + pathLabel + ' heeft geen sh:name.', 'Form field ' + pathLabel + ' has no sh:name.'), 'visual'));
    if (!q(node, SH_ORDER, null).length) issues.push(issueItem('warn', T('Formulierveld ' + pathLabel + ' heeft geen sh:order.', 'Form field ' + pathLabel + ' has no sh:order.'), 'visual'));
    const group = objectFirst(node, SH_GROUP);
    if (isNodeTerm(group) && !literalsFor(group, RDFS_LABEL).length && !literalsFor(group, SKOS_PREF).length) {
      issues.push(issueItem('warn', T('De sh:PropertyGroup bij veld ' + pathLabel + ' heeft geen label.', 'The sh:PropertyGroup for field ' + pathLabel + ' has no label.'), 'visual'));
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
function blankNodeSubgraphQuads(node, options) {
  if (!isBlank(node)) return [];
  const forwardOnly = !!(options && options.forwardOnly);
  const blanks = new Set([node.value]);
  const out = new Map();
  const keyOf = (qd) => termKey(qd.subject) + '|' + qd.predicate.value + '|' + termKey(qd.object);
  let changed = true;
  let guard = 0;
  while (changed && guard++ < 100) {
    changed = false;
    for (const qd of state.store.getQuads()) {
      const sBlankIn = isBlank(qd.subject) && blanks.has(qd.subject.value);
      const oBlankIn = !forwardOnly && isNodeTerm(qd.object) && isBlank(qd.object) && blanks.has(qd.object.value);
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
function serializeBlankNodeSubgraph(node, options) {
  return serializeQuads(blankNodeSubgraphQuads(node, options), { usePrefixes: false });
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
  invalidateGraphCaches();
  state.tab = 'policy';
  resetViewStateForGraph();
  state.activePolicyIri = pickDefaultPolicy();
  state.selectedIri = state.activePolicyIri;
  state.projectFiles = fileName ? [{ name: fileName, resources: countResourcesInQuads(parsed.quads), isSource: false }] : [];
  state.projectFilesOpen = false;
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
  invalidateGraphCaches();
}
function removeQuad(s, p, o) {
  for (const qd of state.store.getQuads(s, p, o, null)) state.store.removeQuad(qd);
  invalidateGraphCaches();
}
function removeQuads(s, p, o) {
  const qs = state.store.getQuads(s || null, p || null, o || null, null);
  for (const qd of qs) state.store.removeQuad(qd);
  invalidateGraphCaches();
}
function snapshotQuads() {
  return state.store.getQuads().map(qd => quad(qd.subject, qd.predicate, qd.object, qd.graph));
}
function quadChangeKey(qd) {
  return termKey(qd.subject) + '|' + qd.predicate.value + '|' + termKey(qd.object);
}
function makeChange(added, removed) {
  return { added: added || [], removed: removed || [] };
}
function changeIsEmpty(change) {
  return !change || (!change.added.length && !change.removed.length);
}
function diffQuads(beforeQuads, afterQuads) {
  const beforeMap = new Map();
  for (const qd of beforeQuads) beforeMap.set(quadChangeKey(qd), qd);
  const afterMap = new Map();
  for (const qd of afterQuads) afterMap.set(quadChangeKey(qd), qd);
  const added = [];
  const removed = [];
  for (const [k, qd] of afterMap) if (!beforeMap.has(k)) added.push(qd);
  for (const [k, qd] of beforeMap) if (!afterMap.has(k)) removed.push(qd);
  return makeChange(added, removed);
}
function applyChange(change, inverse) {
  if (!change) return;
  const toRemove = inverse ? change.added : change.removed;
  const toAdd = inverse ? change.removed : change.added;
  for (const qd of toRemove) state.store.removeQuad(qd);
  for (const qd of toAdd) state.store.addQuad(qd);
}
function attachStoreRecorder(store) {
  const origAdd = store.addQuad;
  const origRemove = store.removeQuad;
  const origGet = store.getQuads;
  const ops = [];
  const exists = (qd) => origGet.call(store, qd.subject, qd.predicate, qd.object, qd.graph).length > 0;
  const normalize = (args) => args.length === 1 ? args[0] : quad(args[0], args[1], args[2], args[3]);
  store.addQuad = function (...args) {
    const qd = normalize(args);
    const had = exists(qd);
    const res = origAdd.apply(store, args);
    if (!had) ops.push({ add: true, quad: qd });
    return res;
  };
  store.removeQuad = function (...args) {
    const qd = normalize(args);
    const had = exists(qd);
    const res = origRemove.apply(store, args);
    if (had) ops.push({ add: false, quad: qd });
    return res;
  };
  return {
    detach() {
      store.addQuad = origAdd;
      store.removeQuad = origRemove;
      invalidateGraphCaches();
    },
    change() {
      const byKey = new Map();
      for (const op of ops) {
        const rec = byKey.get(quadChangeKey(op.quad));
        if (!rec) byKey.set(quadChangeKey(op.quad), { quad: op.quad, first: op.add, last: op.add });
        else rec.last = op.add;
      }
      const added = [];
      const removed = [];
      for (const rec of byKey.values()) {
        const originallyPresent = !rec.first;
        const finallyPresent = rec.last;
        if (!originallyPresent && finallyPresent) added.push(rec.quad);
        else if (originallyPresent && !finallyPresent) removed.push(rec.quad);
      }
      return makeChange(added, removed);
    }
  };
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
  let beforeStore = null;
  let recorder = null;
  if (!creating) {
    beforeStore = state.store;
    recorder = attachStoreRecorder(beforeStore);
  }
  try {
    fn();
  } finally {
    if (recorder) recorder.detach();
  }
  if (!creating) {
    const change = state.store !== beforeStore
      ? diffQuads(beforeStore.getQuads(), state.store.getQuads())
      : recorder.change();
    if (!changeIsEmpty(change)) {
      state.undo.push(change);
      if (state.undo.length > 60) state.undo.shift();
      state.redo = [];
    }
  }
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
  const change = state.undo.pop();
  applyChange(change, true);
  state.redo.push(change);
  touchGraph();
  ensureSelections();
  state.sourceText = '';
  renderAll();
  showToast(T('Ongedaan gemaakt.', 'Undone.'));
}
function redo() {
  if (state.createDraft) return;
  if (!state.redo.length) { showToast(T('Niets om opnieuw uit te voeren.', 'Nothing to redo.')); return; }
  const change = state.redo.pop();
  applyChange(change, false);
  state.undo.push(change);
  touchGraph();
  ensureSelections();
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
function logicalPredicateOf(c) {
  return LOGICAL_PREDS.find(p => q(c, p, null).length > 0) || null;
}
function logicalOperandsOf(c) {
  const pred = logicalPredicateOf(c);
  const out = [];
  if (!pred) return out;
  const seen = new Set();
  for (const o of objects(c, pred)) {
    const items = isRdfList(o) ? listItems(o) : [o];
    for (const it of items) {
      const k = termKey(it);
      if (!seen.has(k)) { seen.add(k); out.push(it); }
    }
  }
  return out;
}
function writeLogicalOperands(c, pred, operands) {
  for (const p of LOGICAL_PREDS) {
    for (const o of objects(c, p)) if (isRdfList(o)) removeListQuads(o);
    removeQuads(c, p, null);
  }
  if (!pred || !operands.length) return;
  let head = null, prev = null;
  for (const item of operands) {
    const cell = bn();
    addQuad(cell, RDF_FIRST, item);
    if (prev) addQuad(prev, RDF_REST, cell); else head = cell;
    prev = cell;
  }
  if (prev) addQuad(prev, RDF_REST, RDF_NIL);
  addQuad(c, pred, head);
}
function ensureLogicalType(c) {
  if (!hasType(c, ODRL.LogicalConstraint)) addQuad(c, RDF_TYPE, ODRL.LogicalConstraint);
}
function setLogicalOperator(c, value) {
  const iri = resolveIri(value);
  const pred = LOGICAL_PREDS.find(p => p.value === iri);
  if (!pred) return;
  const current = logicalOperandsOf(c);
  ensureLogicalType(c);
  writeLogicalOperands(c, pred, current);
}
function defaultConstraintGuess() {
  for (const qd of q(null, ODRL.rightOperand, null)) if (isNamed(qd.object)) return qd.object;
  return null;
}
function initPlainConstraintNode(c, labelText, guess) {
  addQuad(c, RDF_TYPE, ODRL.Constraint);
  addQuad(c, RDFS_LABEL, lit(labelText, state.lang));
  addQuad(c, ODRL.leftOperand, ODRL.purpose);
  addQuad(c, ODRL.operator, ODRL.eq);
  if (guess) addQuad(c, ODRL.rightOperand, guess); else addQuad(c, ODRL.rightOperand, lit(T('waarde', 'value')));
}
function addLogicalConstraintToRule(rule) {
  const base = isNamed(rule) ? rule.value : (state.activePolicyIri || projectIriBase());
  const logical = mintIri(base, 'logische-vw');
  mutate(() => {
    ensureLogicalType(logical);
    addQuad(logical, RDFS_LABEL, lit(T('Nieuwe logische voorwaarde', 'New logical Constraint'), state.lang));
    const guess = defaultConstraintGuess();
    const a = mintIri(base, 'vw');
    initPlainConstraintNode(a, T('Nieuwe voorwaarde 1', 'New Constraint 1'), guess);
    const b = mintIri(base, 'vw');
    initPlainConstraintNode(b, T('Nieuwe voorwaarde 2', 'New Constraint 2'), guess);
    writeLogicalOperands(logical, ODRL.and, [a, b]);
    addQuad(rule, ODRL.constraint, logical);
  }, { select: logical.value, toast: T('Logische voorwaarde toegevoegd.', 'Logical Constraint added.') });
}
function addNewConstraintOperand(logicalC) {
  const base = isNamed(logicalC) ? logicalC.value : (state.activePolicyIri || projectIriBase());
  const pred = logicalPredicateOf(logicalC) || ODRL.and;
  const current = logicalOperandsOf(logicalC);
  const child = mintIri(base, 'vw');
  mutate(() => {
    initPlainConstraintNode(child, T('Nieuwe voorwaarde', 'New Constraint'), defaultConstraintGuess());
    ensureLogicalType(logicalC);
    writeLogicalOperands(logicalC, pred, current.concat([child]));
  }, { select: child.value, toast: T('Operand toegevoegd.', 'Operand added.') });
}
function addNestedLogicalOperand(logicalC) {
  const base = isNamed(logicalC) ? logicalC.value : (state.activePolicyIri || projectIriBase());
  const pred = logicalPredicateOf(logicalC) || ODRL.and;
  const current = logicalOperandsOf(logicalC);
  const nested = mintIri(base, 'logische-vw');
  const child = mintIri(base, 'vw');
  mutate(() => {
    ensureLogicalType(nested);
    addQuad(nested, RDFS_LABEL, lit(T('Nieuwe logische voorwaarde', 'New logical Constraint'), state.lang));
    initPlainConstraintNode(child, T('Nieuwe voorwaarde', 'New Constraint'), defaultConstraintGuess());
    writeLogicalOperands(nested, ODRL.and, [child]);
    ensureLogicalType(logicalC);
    writeLogicalOperands(logicalC, pred, current.concat([nested]));
  }, { select: nested.value, toast: T('Geneste logische voorwaarde toegevoegd.', 'Nested logical Constraint added.') });
}
function addExistingLogicalOperand(logicalC, operand) {
  if (!isNodeTerm(logicalC) || !isNodeTerm(operand)) return;
  if (sameTerm(logicalC, operand)) { showToast(T('Een logische voorwaarde kan niet naar zichzelf verwijzen.', 'A logical Constraint cannot refer to itself.')); return; }
  const isConstraint = isConstraintNode(operand) || isLogicalConstraint(operand) || termIsA(operand, ODRL.Constraint) || termIsA(operand, ODRL.LogicalConstraint);
  if (!isConstraint) { showToast(T('Kies een Constraint of LogicalConstraint.', 'Choose a Constraint or LogicalConstraint.')); return; }
  const pred = logicalPredicateOf(logicalC) || ODRL.and;
  const current = logicalOperandsOf(logicalC);
  if (current.some(x => sameTerm(x, operand))) { showToast(T('Deze operand staat er al in.', 'This operand is already included.')); return; }
  mutate(() => {
    ensureLogicalType(logicalC);
    writeLogicalOperands(logicalC, pred, current.concat([operand]));
  }, { select: selectKey(logicalC), toast: T('Operand toegevoegd.', 'Operand added.') });
}
function removeLogicalOperand(logicalC, operandKey) {
  const operand = termFromSelection(operandKey);
  if (!isNodeTerm(logicalC) || !operand) return;
  const pred = logicalPredicateOf(logicalC);
  if (!pred) return;
  const current = logicalOperandsOf(logicalC);
  const remaining = current.filter(x => !sameTerm(x, operand));
  if (remaining.length === current.length) return;
  mutate(() => {
    writeLogicalOperands(logicalC, pred, remaining);
    cleanupUnreferencedBlanks();
    if (isNodeTerm(operand) && q(null, null, operand).length === 0) removeAllQuadsOfTerm(operand);
  }, { select: selectKey(logicalC), toast: T('Operand verwijderd.', 'Operand removed.') });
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
    for (const a of getNodeFunctionValues(rule)) {
      if (isNodeTerm(a)) removeQuad(a, ODRL.refinement, c);
      if (isNodeTerm(a)) for (const src of objects(a, ODRL.source)) if (isNodeTerm(src)) removeQuad(src, ODRL.refinement, c);
    }
    for (const t of getNodeRelationValues(rule)) if (isNodeTerm(t)) removeQuad(t, ODRL.refinement, c);
    for (const p of policiesHavingRule(rule)) {
      for (const t of objects(p, ODRL.target).concat(getPolicyImpliedTargets(p))) {
        if (isNodeTerm(t)) removeQuad(t, ODRL.refinement, c);
      }
      for (const a of getPolicyAllFunctionValues(p)) {
        if (isNodeTerm(a)) removeQuad(a, ODRL.refinement, c);
        if (isNodeTerm(a)) for (const src of objects(a, ODRL.source)) if (isNodeTerm(src)) removeQuad(src, ODRL.refinement, c);
      }
      for (const act of objects(p, ODRL.action)) {
        if (isNodeTerm(act)) removeQuad(act, ODRL.refinement, c);
      }
    }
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
  invalidateGraphCaches();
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
