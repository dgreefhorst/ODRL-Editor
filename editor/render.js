'use strict';

/* ==========================================================================
   ODRL editor — rendering
   ========================================================================== */

const ICONS = {
  check: '<path d="M3 8.5l3 3L13 4.5" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" fill="none"/>',
  half: '<circle cx="8" cy="8" r="5.2" stroke="currentColor" stroke-width="1.5" fill="none"/><path d="M8 2.8v10.4" stroke="currentColor" stroke-width="1.5"/><path d="M8 2.8A5.2 5.2 0 0 0 8 13.2z" fill="currentColor" opacity=".32"/>',
  x: '<path d="M4.2 4.2l7.6 7.6M11.8 4.2l-7.6 7.6" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/>',
  minus: '<path d="M3.5 8h9" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/>',
  alert: '<path d="M8 2.4 14 12.6H2L8 2.4z" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round" fill="none"/><path d="M8 6.2v3.2" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/><circle cx="8" cy="11" r=".75" fill="currentColor"/>',
  info: '<circle cx="8" cy="8" r="5.6" stroke="currentColor" stroke-width="1.5" fill="none"/><path d="M8 7.2v3.6" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/><circle cx="8" cy="5" r=".8" fill="currentColor"/>',
  clock: '<circle cx="8" cy="8" r="5.6" stroke="currentColor" stroke-width="1.5" fill="none"/><path d="M8 4.6V8l2.2 1.4" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" fill="none"/>',
  link: '<path d="M6.2 9.8a2.6 2.6 0 0 1 0-3.6l1.6-1.6a2.6 2.6 0 0 1 3.6 3.6L10.2 9.4M9.8 6.2a2.6 2.6 0 0 1 0 3.6l-1.6 1.6a2.6 2.6 0 0 1-3.6-3.6l1.2-1.2" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" fill="none"/>',
  plus: '<path d="M8 3.2v9.6M3.2 8h9.6" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/>',
  chevron: '<path d="M6 3.8 10.2 8 6 12.2" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" fill="none"/>',
  external: '<path d="M9.2 3.2h3.6v3.6M12.8 3.2 7.2 8.8M6 3.8H3.6v8.6h8.6V10" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" fill="none"/>',
  arrow: '<path d="M3 8h9M9 4.6 12.4 8 9 11.4" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" fill="none"/>',
  edit: '<path d="M3 13l.5-2.3L10.7 3.5l1.8 1.8L5.3 12.5 3 13z" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round" fill="none"/><path d="M9.8 4.4l1.8 1.8" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"/>',
  search: '<circle cx="7" cy="7" r="4.2" stroke="currentColor" stroke-width="1.5" fill="none"/><path d="M10.2 10.2 13.5 13.5" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>'
};

function icon(name, cls) {
  return '<svg class="icon' + (cls ? ' ' + cls : '') + '" viewBox="0 0 16 16" width="14" height="14" aria-hidden="true">' + (ICONS[name] || '') + '</svg>';
}

function isReadOnlyBuiltInTerm(t) {
  if (!isNamed(t)) return false;
  return !!BUNDLE[t.value] || t.value.startsWith(P_NS.odrl);
}

function isExternalIri(iri) {
  if (nodeExists(iri) || BUNDLE[iri]) return false;
  return !String(iri || '').startsWith(P_NS.odrl);
}

function staticTermHtml(t, opts) {
  const o = opts || {};
  const li = labelInfo(t, { preferTitle: !!o.preferTitle });
  const cls = 'term term-readonly' + (o.mono ? ' mono' : '');
  return '<span class="' + cls + '" title="' + escAttr(t.value) + '">' + esc(li.text) + '</span>';
}

function termLink(t, opts) {
  const o = opts || {};
  if (!t) return '';
  if (isLiteral(t)) return '<span class="literal-value">' + esc(literalDisplay(t)) + '</span>';
  if (isBlank(t)) {
    const li = labelInfo(t, { preferTitle: !!o.preferTitle });
    if (!li.text) return '';
    const di = definitionInfo(t, { preferDescription: !!o.preferDescription });
    const cls = 'term' + (o.mono ? ' mono' : '');
    const title = [t.value, di.text].filter(Boolean).join(' — ');
    return '<button type="button" class="' + cls + '" data-select="' + escAttr(selectKey(t)) + '" title="' + escAttr(title) + '">' + esc(li.text) + '</button>';
  }
  if (!isNamed(t)) return esc(String(t.value || ''));
  if (isReadOnlyBuiltInTerm(t)) return staticTermHtml(t, o);
  const li = labelInfo(t, { preferTitle: !!o.preferTitle });
  const di = definitionInfo(t, { preferDescription: !!o.preferDescription });
  const quiet = !!o.quiet;
  const unlabeled = !quiet && li.source === 'none';
  const cls = 'term' + (unlabeled ? ' unlabeled' : '') + (o.mono ? ' mono' : '');
  const title = [t.value, unlabeled ? T('Geen label gevonden', 'No label found') : '', di.text].filter(Boolean).join(' — ');
  const flag = unlabeled ? '<span class="term-flag" aria-hidden="true">!</span>' : '';
  return '<button type="button" class="' + cls + '" data-select="' + escAttr(t.value) + '" title="' + escAttr(title) + '">' + esc(li.text) + flag + '</button>';
}
function policyLink(t, opts) {
  if (!isNamed(t) || !isPolicyNode(t)) return termLink(t, opts);
  if (isReadOnlyBuiltInTerm(t)) return termLink(t, opts);
  const o = opts || {};
  const li = labelInfo(t, { preferTitle: true });
  const di = definitionInfo(t, { preferDescription: true });
  const quiet = !!o.quiet;
  const unlabeled = !quiet && li.source === 'none';
  const cls = 'term' + (unlabeled ? ' unlabeled' : '') + (o.mono ? ' mono' : '');
  const title = [t.value, unlabeled ? T('Geen label gevonden', 'No label found') : '', di.text].filter(Boolean).join(' — ');
  const flag = unlabeled ? '<span class="term-flag" aria-hidden="true">!</span>' : '';
  return '<button type="button" class="' + cls + '" data-action="open-policy" data-policy="' + escAttr(t.value) + '" title="' + escAttr(title) + '">' + esc(li.text) + flag + '</button>';
}
function readTermLink(t, opts) {
  return termLink(t, Object.assign({}, opts || {}, { quiet: true }));
}
function readPolicyLink(t, opts) {
  return policyLink(t, Object.assign({}, opts || {}, { quiet: true }));
}
function plainLabel(t, opts) {
  const li = labelInfo(t, opts || {});
  return esc(li.text);
}
function capitalizeLabel(text) {
  if (!text) return '';
  return text.charAt(0).toLocaleUpperCase('nl') + text.slice(1);
}
function humanizeLocalName(iri) {
  const local = String(iri || '').split(/[#/]/).pop() || '';
  const spaced = local.replace(/[_-]+/g, ' ').replace(/([a-z0-9])([A-Z])/g, '$1 $2').trim();
  return spaced ? capitalizeLabel(spaced) : compactIri(iri);
}
function langCollator() {
  return new Intl.Collator(state.lang === 'en' ? 'en' : 'nl', { sensitivity: 'base' });
}
function compareLocalized(a, b) {
  return langCollator().compare(String(a == null ? '' : a), String(b == null ? '' : b));
}
function sortByLabel(items, labelFn) {
  const fn = labelFn || ((x) => x);
  return items.slice().sort((a, b) => compareLocalized(fn(a), fn(b)));
}
function isLongTextPredicate(pred) {
  const iri = pred && pred.value ? pred.value : String(pred || '');
  const local = iri.split(/[#/]/).pop() || '';
  return /^(editorialNote|changeNote|historyNote|scopeNote|note|definition|description|comment|abstract|example)$/i.test(local);
}
function labelCounts(terms, labelFn) {
  const fn = labelFn || referenceLabel;
  const seen = new Set();
  const counts = new Map();
  for (const t of terms || []) {
    if (!t) continue;
    const key = termKey(t);
    if (seen.has(key)) continue;
    seen.add(key);
    const label = fn(t);
    counts.set(label, (counts.get(label) || 0) + 1);
  }
  return counts;
}
function disambiguatedLabel(term, counts, labelFn) {
  const fn = labelFn || referenceLabel;
  const label = fn(term);
  if (!counts || (counts.get(label) || 0) <= 1) return label;
  const curi = compactIri(term.value);
  if (label === curi) return label;
  return label + ' (' + curi + ')';
}
function withDisambiguatedCuri(html, term, counts, labelFn) {
  if (!isNamed(term) || !counts) return html;
  const fn = labelFn || labelFor;
  const label = fn(term);
  if ((counts.get(label) || 0) <= 1) return html;
  const curi = compactIri(term.value);
  if (curi === label) return html;
  return html + ' <span class="meta-text">(' + esc(curi) + ')</span>';
}
function disambiguatedTermLink(term, counts) {
  return withDisambiguatedCuri(termLink(term), term, counts, labelFor);
}
function disambiguatedReadTermLink(term, counts) {
  return withDisambiguatedCuri(readTermLink(term), term, counts, labelFor);
}
function disambiguateOptionLabels(options) {
  const counts = new Map();
  for (const o of options) counts.set(o.label, (counts.get(o.label) || 0) + 1);
  for (const o of options) {
    if ((counts.get(o.label) || 0) <= 1) continue;
    const curi = o.value || '';
    if (curi && !o.label.includes(curi)) o.label = o.label + ' (' + curi + ')';
  }
  return options;
}
function propertyLabel(pred) {
  if (!pred) return '';
  const compact = compactIri(pred.value);
  if (isNamed(pred)) {
    const li = labelInfo(pred);
    if (li.source === 'data' || li.source === 'bundle') return capitalizeLabel(li.text);
    if (li.text && li.text !== compact && li.text !== pred.value) return capitalizeLabel(li.text);
  }
  if (compact !== pred.value) return humanizeLocalName(pred.value);
  return compact;
}
function badge(text, cls, iconName) {
  return '<span class="badge ' + (cls || '') + '">' + (iconName ? icon(iconName) : '') + esc(text) + '</span>';
}
function ruleTypeBadge(kind) {
  const cls = kind === 'permission' ? 'type' : kind === 'prohibition' ? 'type type-prohibition' : 'type type-duty';
  return badge(typeLabel(kind), cls);
}
function policyTypeBadge(typeNode) {
  return badge(typeNode ? policyTypeLabel(typeNode) : T('Beleid', 'Policy'), 'neutral');
}
function statusBadgeForPolicy(status) {
  const meta = versionStatusMeta(status);
  return '<span class="badge ' + meta.cls + '">' + icon(meta.icon) + esc(meta.label) + '</span>';
}
function statusBadgeForRule(status) {
  const meta = ruleStatusMeta(status);
  return '<span class="badge ' + meta.cls + '">' + esc(meta.label) + '</span>';
}
function markerBadge(marker) {
  if (marker === 'technical') return badge(T('Technische maatregel', 'Technical measure'), 'marker-tech');
  if (marker === 'organisational') return badge(T('Organisatorische maatregel', 'Organisational measure'), 'marker-org');
  return '';
}

/* ---------- Top-level render ---------- */

function renderAll() {
  ensureSelections();
  const canvas = document.getElementById('canvas-body');
  const sidebar = document.querySelector('.sidebar');
  const inspector = document.getElementById('inspector');
  const scrolls = {
    canvas: canvas ? canvas.scrollTop : 0,
    sidebar: sidebar ? sidebar.scrollTop : 0,
    inspector: inspector ? inspector.scrollTop : 0
  };
  renderHeader();
  updateActiveDocumentIndicator();
  syncNewPolicyTypeSelects();
  renderSidebar();
  renderTabs();
  renderCanvas();
  renderInspector();
  renderDatalists();
  if (canvas) canvas.scrollTop = state.resetCanvasScroll ? 0 : scrolls.canvas;
  if (sidebar) sidebar.scrollTop = scrolls.sidebar;
  if (inspector) inspector.scrollTop = state.resetInspectorScroll ? 0 : scrolls.inspector;
  state.resetCanvasScroll = false;
  state.resetInspectorScroll = false;
  if (typeof syncTopbarHeight === 'function') syncTopbarHeight();
  if (state.tab === 'source') ensureSourceText(false);
}

function renderHeader() {
  applyStaticTranslations();
  const newTypeSel = document.getElementById('new-policy-type');
  if (newTypeSel && newTypeSel.dataset.lang !== state.lang) {
    newTypeSel.innerHTML = newPolicyTypeOptionsHtml();
    newTypeSel.dataset.lang = state.lang;
  }
  document.querySelectorAll('[data-lang]').forEach(btn => {
    if (btn.closest('.lang-switch')) btn.setAttribute('aria-pressed', String(btn.dataset.lang === state.lang));
  });
  const redoBtn = document.getElementById('redo-btn');
  if (redoBtn) redoBtn.disabled = state.redo.length === 0;
  const settingsBtn = document.getElementById('project-settings-btn');
  if (settingsBtn) settingsBtn.hidden = !state.projectActive;
}

function newPolicyTypeOptionsHtml() {
  const cur = state.newPolicyType || 'set';
  return NEW_POLICY_TYPES.slice()
    .sort((a, b) => compareLocalized(newPolicyTypeInfo(a.key).label, newPolicyTypeInfo(b.key).label))
    .map(t => { const info = newPolicyTypeInfo(t.key); return '<option value="' + escAttr(t.key) + '"' + (t.key === cur ? ' selected' : '') + '>' + esc(info.label) + '</option>'; }).join('');
}
function syncNewPolicyTypeSelects() {
  const cur = state.newPolicyType || 'set';
  for (const id of ['new-policy-type', 'empty-policy-type']) {
    const el = document.getElementById(id);
    if (el && NEW_POLICY_TYPES.some(t => t.key === cur)) el.value = cur;
  }
}

function updateActiveDocumentIndicator() {
  const block = document.getElementById('project-block');
  const statusEl = document.getElementById('project-status');
  const metaEl = document.getElementById('project-meta');
  const prefixNameEl = document.getElementById('project-prefix-name');
  if (!block || !statusEl || !metaEl) return;
  if (prefixNameEl) {
    const prefixIri = state.projectPrefix || '';
    prefixNameEl.textContent = prefixIri;
    prefixNameEl.title = prefixIri;
  }
  const hasGraph = state.store.getQuads().length > 0;
  const dirty = isDocumentDirty();
  statusEl.textContent = !hasGraph ? T('leeg', 'empty') : dirty ? T('gewijzigd', 'changed') : T('geen wijzigingen', 'no changes');
  block.classList.toggle('dirty', hasGraph && dirty);
  const policies = getAllPolicies();
  const files = (Array.isArray(state.projectFiles) ? state.projectFiles : [])
    .filter(Boolean)
    .map(f => typeof f === 'string' ? { name: f, resources: 0 } : { name: f.name || '', resources: typeof f.resources === 'number' ? f.resources : 0 });
  const filesWord = files.length === 1 ? T('bestand', 'file') : T('bestanden', 'files');
  const policiesLabel = policies.length + ' ' + (policies.length === 1 ? T('beleidsobject', 'Policy') : T('beleidsobjecten', 'Policies'));
  const open = !!state.projectFilesOpen;
  metaEl.innerHTML = '<button type="button" class="project-files-link" data-action="show-project-files" aria-expanded="' + (open ? 'true' : 'false') + '" aria-controls="project-files-popover" title="' + escAttr(T('Bekijk de bestanden en het aantal resources per bestand', 'View the files and the number of resources in each file')) + '">'
    + esc(String(files.length)) + ' <span class="project-files-word">' + esc(filesWord) + '</span></button>'
    + ' · ' + esc(policiesLabel);
  metaEl.title = '';
  const popover = document.getElementById('project-files-popover');
  if (popover) {
    popover.setAttribute('aria-label', T('Bestanden', 'Files'));
    if (open) {
      popover.hidden = false;
      const rows = files.map(f => '<li class="project-file-row">'
        + '<span class="project-file-name" title="' + escAttr(f.name) + '">' + esc(f.name) + '</span>'
        + '<span class="project-file-resources">' + esc(String(f.resources)) + ' ' + (f.resources === 1 ? 'resource' : 'resources') + '</span></li>').join('');
      popover.innerHTML = '<div class="project-files-title"><span>' + esc(T('Bestanden in dit project', 'Files in this project')) + '</span>'
        + '<button type="button" class="icon-btn" data-action="close-project-files" aria-label="' + escAttr(T('Sluiten', 'Close')) + '" title="' + escAttr(T('Sluiten', 'Close')) + '">×</button></div>'
        + (files.length ? '<ul class="project-files-list">' + rows + '</ul>' : '<p class="project-files-empty">' + esc(T('Nog geen bestanden geladen.', 'No files loaded yet.')) + '</p>');
    } else {
      popover.hidden = true;
      popover.innerHTML = '';
    }
  }
  block.title = hasGraph
    ? (dirty ? T('Wijzigingen nog niet opgeslagen', 'Changes not saved yet') : T('Geen openstaande wijzigingen', 'No unsaved changes'))
    : T('Leeg project', 'Empty project');
}

function issueBadgeHtml(issues) {
  if (!issues || !issues.length) return '';
  const warns = issues.filter(x => x.level === 'warn').length;
  const cls = warns ? 'warn' : 'info';
  const title = issues.map(x => (x.level === 'warn' ? T('Let op: ', 'Warning: ') : 'Info: ') + x.text).join('\n');
  return '<span class="issue-badge ' + cls + '" title="' + escAttr(title) + '" aria-label="' + escAttr(issues.length + (issues.length === 1 ? T(' aandachtspunt', ' attention point') : T(' aandachtspunten', ' attention points'))) + '">'
    + icon(warns ? 'alert' : 'info') + '<span>' + issues.length + '</span></span>';
}

function issueSourceLabel(source) {
  if (source === 'nlprofile') return T('Nederlands profiel', 'Dutch profile');
  if (source === 'visual') return T('Visualisatieregel', 'Visualisation rule');
  return T('ODRL-specificatie', 'ODRL specification');
}
function renderObjectIssuesSection(node) {
  const issues = getObjectIssues(node);
  if (!issues.length) return '';
  return '<div class="insp-section object-issues"><h3>' + esc(T('Waarschuwingen', 'Warnings')) + ' <span class="hint">' + issues.length + (issues.length === 1 ? T(' aandachtspunt', ' attention point') : T(' aandachtspunten', ' attention points')) + '</span></h3>'
    + '<div class="object-issue-list">'
    + issues.map(x => '<div class="object-issue ' + x.level + '">' + icon(x.level === 'warn' ? 'alert' : 'info')
      + '<span class="issue-source">' + esc(issueSourceLabel(x.source)) + '</span>'
      + '<span class="issue-text">' + esc(x.text) + '</span></div>').join('')
    + '</div></div>';
}

function renderTabs() {
  const helpBtn = document.getElementById('help-btn');
  if (helpBtn) helpBtn.setAttribute('aria-pressed', String(state.tab === 'help'));
  const note = document.getElementById('canvas-note');
  if (note) note.textContent = state.tab === 'source' ? T('Turtle-bron van de geladen graaf', 'Turtle source of the loaded graph') : '';
}

/* ---------- Sidebar ---------- */

function renderSidebar() {
  const sidebar = document.querySelector('.sidebar');
  const active = !!state.projectActive;
  if (sidebar) sidebar.classList.toggle('is-empty', !active);
  if (!active) {
    const emptyList = document.getElementById('policy-list');
    const emptyResults = document.getElementById('object-results');
    if (emptyList) emptyList.innerHTML = '';
    if (emptyResults) emptyResults.innerHTML = '';
    return;
  }
  const list = document.getElementById('policy-list');
  const count = document.getElementById('policy-count');
  if (!list) return;
  const cat = sidebarCategory(state.sidebarView);
  const draftKey = state.createDraft ? state.createDraft.iri : null;
  const viewSel = document.getElementById('sidebar-view');
  if (viewSel) {
    if (viewSel.dataset.lang !== state.lang) {
      const collator = new Intl.Collator(state.lang === 'en' ? 'en' : 'nl', { sensitivity: 'base' });
      const sortedViews = SIDEBAR_VIEWS.slice().sort((a, b) => collator.compare(T(a.label.nl, a.label.en), T(b.label.nl, b.label.en)));
      viewSel.innerHTML = sortedViews.map(c => '<option value="' + escAttr(c.key) + '">' + esc(T(c.label.nl, c.label.en)) + '</option>').join('');
      viewSel.dataset.lang = state.lang;
    }
    viewSel.value = cat.key;
  }
  const createBtn = document.getElementById('create-sidebar-object-btn');
  if (createBtn) {
    const label = T(cat.createLabel.nl, cat.createLabel.en);
    createBtn.title = label;
    createBtn.setAttribute('aria-label', label);
  }
  if (!cat.policy) {
    const objects = [];
    const seen = new Set();
    for (const type of (cat.types || [])) {
      for (const s of subjects(RDF_TYPE, type)) {
        if (isNamed(s) && !seen.has(s.value) && s.value !== draftKey) { seen.add(s.value); objects.push(s); }
      }
    }
    objects.sort((a, b) => compareLocalized(labelFor(a), labelFor(b)));
    if (!objects.length) {
      list.innerHTML = '<div class="side-help">' + esc(T('Geen objecten in deze categorie.', 'No objects in this category.')) + '</div>';
    } else {
      list.innerHTML = objects.map(t => {
        return '<button type="button" class="policy-item" data-select="' + escAttr(t.value) + '" aria-current="' + (state.selectedIri === t.value ? 'true' : 'false') + '">'
          + '<span class="policy-item-title">' + esc(labelFor(t)) + '</span></button>';
      }).join('');
    }
    const searchEl = document.getElementById('object-search');
    if (searchEl && searchEl.value !== (state.objectQuery || '')) searchEl.value = state.objectQuery || '';
    renderObjectSearchResults();
    return;
  }
  const policyType = cat.policyType || null;
  const groups = getPolicyGroups().map(g => {
    const versions = (policyType ? g.versions.filter(p => hasType(p, policyType)) : g.versions).filter(p => p.value !== draftKey);
    if (!versions.length) return null;
    const status = versions.some(v => getPolicyStatusLabel(v) === 'current') ? 'current'
      : versions.some(v => getPolicyStatusLabel(v) === 'future') ? 'future' : 'terminated';
    return Object.assign({}, g, { versions, status });
  }).filter(Boolean);
  const policies = groups.reduce((acc, g) => acc.concat(g.versions), []);
  if (count) {
    const n = policies.length;
    count.textContent = n ? n + ' ' + (n === 1 ? T(cat.countOne.nl, cat.countOne.en) : T(cat.countMany.nl, cat.countMany.en)) : '';
  }
  if (!policies.length) {
    list.innerHTML = '';
    renderObjectSearchResults();
    return;
  }
  let html = '';
  for (const g of groups) {
    const multi = g.versions.length > 1;
    const groupKey = 'side|' + g.key;
    const expanded = state.sidebarExpanded.has(groupKey);
    const hasActive = g.versions.some(p => p.value === state.activePolicyIri);
    html += '<div class="policy-group">';
    if (multi) {
      html += '<button type="button" class="policy-group-toggle" data-action="toggle-sidebar-group" data-key="' + escAttr(groupKey) + '" aria-expanded="' + expanded + '" title="' + escAttr(g.title) + '">'
        + '<span class="policy-group-name">' + esc(g.title) + '</span>'
        + '<span class="policy-group-meta">' + g.versions.length + T(' versies', ' versions') + (g.status === 'terminated' ? T(' · beëindigd', ' · terminated') : '') + '</span>'
        + '<span class="chevron' + (expanded ? ' expanded' : '') + '">' + icon('chevron') + '</span></button>';
    }
    let shown = g.versions;
    if (multi && !expanded) {
      shown = hasActive ? g.versions.filter(p => p.value === state.activePolicyIri) : [];
    }
    for (const p of shown) {
      const typeNode = policyTypeOf(p);
      const vi = policyVersionInfo(p);
      const nRules = getRuleLinks(p).length;
      const current = state.activePolicyIri === p.value;
      html += '<button type="button" class="policy-item" data-select="' + escAttr(p.value) + '" data-policy="' + escAttr(p.value) + '" aria-current="' + (current ? 'true' : 'false') + '">'
        + '<span class="policy-item-title">' + esc(labelFor(p, { preferTitle: true })) + '</span>'
        + '<span class="policy-item-meta">'
        + (vi.hasVersionData && vi.status ? statusBadgeForPolicy(vi.status) : '')
        + '<span class="meta-text" style="font-size:11px;color:var(--muted)">' + nRules + (nRules === 1 ? T(' regel', ' Rule') : T(' regels', ' Rules')) + '</span>'
        + '</span></button>';
    }
    html += '</div>';
  }
  list.innerHTML = html;
  const searchEl = document.getElementById('object-search');
  if (searchEl && searchEl.value !== (state.objectQuery || '')) searchEl.value = state.objectQuery || '';
  renderObjectSearchResults();
}

function renderObjectSearchResults() {
  const el = document.getElementById('object-results');
  if (!el) return;
  const query = (state.objectQuery || '').trim().toLowerCase();
  if (!query) {
    el.innerHTML = '';
    return;
  }
  const results = [];
  const includeBlanks = query.includes('_:') || query.includes('anoniem') || query.includes('blank');
  for (const t of getNamedNodes()) {
    const li = labelInfo(t);
    const hay = (li.text + ' ' + t.value + ' ' + compactIri(t.value)).toLowerCase();
    if (hay.includes(query)) results.push({ key: t.value, label: li.text, meta: compactIri(t.value), type: 'named' });
  }
  if (includeBlanks) {
    const blanks = new Map();
    for (const qd of state.store.getQuads()) {
      if (isBlank(qd.subject)) blanks.set(qd.subject.value, qd.subject);
      if (isBlank(qd.object)) blanks.set(qd.object.value, qd.object);
    }
    for (const b of blanks.values()) {
      const key = selectKey(b);
      const li = labelInfo(b);
      const hay = (key + ' ' + b.value + ' ' + (li.source === 'data' ? li.text : '')).toLowerCase();
      if (hay.includes(query)) results.push({ key, label: li.source === 'data' ? li.text : '', meta: '_:' + b.value, type: 'blank' });
    }
  }
  results.sort((a, b) => {
    const al = a.label.toLowerCase().startsWith(query) ? 0 : 1;
    const bl = b.label.toLowerCase().startsWith(query) ? 0 : 1;
    return al - bl || compareLocalized(a.label, b.label) || compareLocalized(a.meta, b.meta);
  });
  const shown = results.slice(0, 60);
  if (!shown.length) {
    el.innerHTML = '<div class="side-help">' + esc(T('Geen objecten gevonden.', 'No objects found.')) + '</div>';
    return;
  }
  el.innerHTML = shown.map(r => '<button type="button" class="object-result" data-select="' + escAttr(r.key) + '"><span class="object-result-label">' + esc(r.label) + '</span><span class="object-result-meta">' + esc(r.meta) + '</span></button>').join('')
    + (results.length > shown.length ? '<div class="side-help">' + T((results.length - shown.length) + ' meer resultaten…', (results.length - shown.length) + ' more results…') + '</div>' : '');
}

/* ---------- Canvas dispatch ---------- */

function renderCanvas() {
  const body = document.getElementById('canvas-body');
  if (!body) return;
  if (state.tab === 'source') {
    body.innerHTML = renderSourceTab();
    return;
  }
  if (state.tab === 'help') {
    body.innerHTML = renderHelpTab();
    return;
  }
  if (state.readObjectIri && isKnownNodeValue(state.readObjectIri)) {
    body.innerHTML = renderObjectReadViewHtml(termFromSelection(state.readObjectIri));
    return;
  }
  body.innerHTML = renderPolicyTab();
}

function objectReadValueHtml(v) {
  if (!v) return '';
  if (isLiteral(v)) return esc(literalDisplay(v));
  if (isNamed(v)) return readTermLink(v);
  if (isBlank(v)) return '';
  return esc(String(v.value || ''));
}

function renderObjectReadViewHtml(node) {
  if (!isNodeTerm(node)) return '';
  const types = typesOf(node).filter(isNamed);
  const titleInfo = labelInfo(node, { preferTitle: true });
  const defInfo = definitionInfo(node, { preferDescription: true });
  const labelPreds = new Set([SKOS_PREF.value, RDFS_LABEL.value, DCT_TITLE.value]);
  const defPreds = new Set([SKOS_DEF.value, DCT_DESC.value, RDFS_COMMENT.value]);
  const groups = new Map();
  for (const qd of q(node, null, null)) {
    if (qd.predicate.value === RDF_TYPE.value) continue;
    if (labelPreds.has(qd.predicate.value) || defPreds.has(qd.predicate.value)) continue;
    if (!groups.has(qd.predicate.value)) groups.set(qd.predicate.value, { pred: qd.predicate, values: [] });
    groups.get(qd.predicate.value).values.push(qd.object);
  }
  let html = '<div class="doc-scroll"><article class="doc object-read" aria-label="' + escAttr(T('Object', 'Object')) + '">';
  html += '<header class="doc-head">';
  html += '<div class="doc-kicker">' + types.map(t => badge(labelFor(t), 'type')).join(' ') + '</div>';
  html += '<div class="doc-title-row"><h1 class="doc-title">' + esc(titleInfo.text) + '</h1><div class="doc-actions">'
    + (isReadOnlyBuiltInTerm(node) ? '' : '<button type="button" class="btn ghost small icon-only" data-action="edit-open" data-node="' + escAttr(selectKey(node)) + '" aria-label="' + escAttr(T('Bewerken', 'Edit')) + '" title="' + escAttr(T('Bewerken', 'Edit')) + '">' + icon('edit') + '</button>')
    + '</div></div>';
  if (defInfo.text) html += '<p class="doc-desc">' + esc(defInfo.text) + '</p>';
  html += '</header>';
  if (groups.size) {
    html += '<div class="meta-grid">';
    for (const { pred, values } of groups.values()) {
      const isConstraintPred = pred.value === ODRL.constraint.value || pred.value === ODRL.refinement.value;
      const isUidPred = pred.value === ODRL.uid.value;
      const vals = values.map(v => {
        if (isConstraintPred && isNodeTerm(v) && (isConstraintNode(v) || isLogicalConstraint(v))) return constraintExpressionHtml(v, { quiet: true });
        if (isUidPred && isNamed(v)) return '<span class="mono" title="' + escAttr(v.value) + '">' + esc(compactIri(v.value)) + '</span>';
        return objectReadValueHtml(v);
      }).join(', ');
      html += '<div class="meta-item"><div class="meta-label" title="' + escAttr(pred.value) + '">' + esc(propertyLabel(pred)) + '</div><div class="meta-value">' + vals + '</div></div>';
    }
    html += '</div>';
  }
  html += '</article></div>';
  return html;
}

function renderPolicyTab() {
  if (!state.projectActive) {
    return '<div class="quiet-empty"><p>' + esc(T('Geen project actief', 'No active project')) + '</p></div>';
  }
  if (state.parseError && state.store.getQuads().length === 0) {
    return '<div class="error-banner">' + esc(T('De Turtle-bron kon niet worden gelezen:', 'The Turtle source could not be read:')) + '\n' + esc(state.parseError) + '</div>'
      + '<div class="empty-state"><h2>' + esc(T('Geen beleid geladen', 'No Policy loaded')) + '</h2>'
      + '<p>' + esc(T('Corrigeer het Turtle-bestand en probeer het opnieuw, of open een ander bestand.', 'Correct the Turtle file and try again, or open another file.')) + '</p>'
      + '</div>';
  }
  if (state.parseError) {
    return '<div class="error-banner">' + esc(state.parseError) + '</div>' + renderPolicyDocumentHtml();
  }
  return renderPolicyDocumentHtml();
}

function renderPolicyDocumentHtml() {
  const policies = getAllPolicies();
  if (!policies.length) {
    const hasQuads = state.store.getQuads().length > 0;
    return hasQuads ? '<div class="empty-state"><h2>' + esc(T('Nog geen beleid in deze graaf', 'No Policy in this graph yet')) + '</h2></div>' : '';
  }
  const policy = nn(state.activePolicyIri);
  if (!policy || !isPolicyNode(policy)) {
    return '<div class="empty-state"><h2>' + esc(T('Selecteer een beleid', 'Select a Policy')) + '</h2><p>' + esc(T('Kies links een beleid of regelset om de regels te bekijken en te bewerken.', 'Choose a Policy on the left to view and edit its Rules.')) + '</p></div>';
  }
  state.renderKeys = new Set();
  const rules = getRuleLinks(policy);
  const typeNode = policyTypeOf(policy);
  const titleInfo = labelInfo(policy, { preferTitle: true });
  const descInfo = definitionInfo(policy, { preferDescription: true });
  const vi = policyVersionInfo(policy);
  const assignerRoles = getPolicyRoleValues(policy, ODRL.assigner);
  const assigneeRoles = getPolicyRoleValues(policy, ODRL.assignee);
  const targets = objects(policy, ODRL.target).filter(isNamed);
  const impliedTargets = getPolicyImpliedTargets(policy);
  const issued = objectFirst(policy, DCT_ISSUED);
  const uid = objectFirst(policy, ODRL.uid);
  const detailsKey = 'policy|' + policy.value + '|details';
  state.renderKeys.add(detailsKey);
  const detailsOpen = state.expanded.has(detailsKey);

  let html = '<div class="doc-scroll"><article class="doc" aria-label="' + escAttr(T('Beleidsdocument', 'Policy document')) + '">';

  /* header */
  html += '<header class="doc-head">';
  html += '<div class="doc-kicker">' + policyTypeBadge(typeNode)
    + (vi.hasVersionData && vi.status ? statusBadgeForPolicy(vi.status) : '')
    + '<span class="meta-text" style="font-size:11.5px;color:var(--muted)">' + rules.length + (rules.length === 1 ? T(' regel', ' Rule') : T(' regels', ' Rules'))
    + (vi.issued ? T(' · vastgesteld ', ' · issued ') + esc(formatDateValue(vi.issued)) : '') + '</span>'
    + (state.lang === 'en' ? '<span class="meta-text" style="font-size:11px;color:var(--muted)">labels in English</span>' : '<span class="meta-text" style="font-size:11px;color:var(--muted)">labels in het Engels</span>') + '</div>';
  html += '<div class="doc-title-row"><h1 class="doc-title"><button type="button" class="term" data-select="' + escAttr(policy.value) + '" style="text-decoration:none">' + esc(titleInfo.text) + '</button></h1>'
    + '<div class="doc-actions">'
    + '<button type="button" class="btn ghost small icon-only" data-action="edit-open" data-node="' + escAttr(policy.value) + '" aria-label="' + escAttr(T('Bewerken', 'Edit')) + '" title="' + escAttr(T('Bewerken', 'Edit')) + '">' + icon('edit') + '</button>'
    + '<button type="button" class="btn ghost small details-toggle" data-action="toggle-expand" data-key="' + escAttr(detailsKey) + '" aria-expanded="' + detailsOpen + '" aria-label="' + escAttr(T('Eigenschappen', 'Properties')) + '" title="' + (detailsOpen ? T('Eigenschappen verbergen', 'Hide properties') : T('Eigenschappen tonen', 'Show properties')) + '">...</button></div></div>';

  if (detailsOpen) {
    if (descInfo.text) html += '<p class="doc-desc">' + esc(descInfo.text) + '</p>';
    html += '<div class="meta-grid">';
    if (assignerRoles.length) {
      html += '<div class="meta-item"><div class="meta-label">' + esc(T('Aanbieder', 'Assigner')) + '</div><div class="meta-value">' + assignerRoles.map(r => readTermLink(r.term) + (r.inferred ? ' <span class="meta-text">(' + esc(T('via odrl:assignerOf', 'via odrl:assignerOf')) + ')</span>' : '')).join(', ') + '</div></div>';
    }
    if (assigneeRoles.length) {
      html += '<div class="meta-item"><div class="meta-label">' + esc(T('Afnemer', 'Assignee')) + '</div><div class="meta-value">' + assigneeRoles.map(r => readTermLink(r.term) + (r.inferred ? ' <span class="meta-text">(' + esc(T('via odrl:assigneeOf', 'via odrl:assigneeOf')) + ')</span>' : '')).join(', ') + '</div></div>';
    }
    if (targets.length) {
      html += '<div class="meta-item"><div class="meta-label">' + esc(T('Doelobject', 'Target')) + '</div><div class="meta-value">' + targets.map(t => readTermLink(t)).join(', ') + '</div></div>';
    }
    if (impliedTargets.length) {
      html += '<div class="meta-item"><div class="meta-label">' + esc(T('Doelobject (via odrl:hasPolicy)', 'Target (via odrl:hasPolicy)')) + '</div><div class="meta-value">' + impliedTargets.map(t => readTermLink(t)).join(', ') + '</div></div>';
    }
    if (issued && isLiteral(issued)) {
      html += '<div class="meta-item"><div class="meta-label">' + esc(T('Vastgesteld', 'Issued')) + '</div><div class="meta-value">' + esc(formatDateValue(issued.value)) + '</div></div>';
    }
    if (vi.from) html += '<div class="meta-item"><div class="meta-label">' + esc(T('Geldig vanaf', 'Valid from')) + '</div><div class="meta-value">' + esc(formatDateValue(vi.from)) + '</div></div>';
    if (vi.through) html += '<div class="meta-item"><div class="meta-label">' + esc(T('Geldig tot', 'Valid until')) + '</div><div class="meta-value">' + esc(formatDateValue(vi.through)) + '</div></div>';
    if (uid || policy) {
      const idText = uid && isLiteral(uid) ? uid.value : compactIri(policy.value);
      html += '<div class="meta-item"><div class="meta-label">' + esc(T('Identificatie', 'Identifier')) + '</div><div class="meta-value"><span class="mono">' + esc(idText) + '</span></div></div>';
    }
    const handledPreds = new Set([
      RDF_TYPE.value, DCT_TITLE.value, DCT_DESC.value, DCT_ISSUED.value,
      SCHEMA_VALID_FROM.value, SCHEMA_VALID_THROUGH.value, ODRL.uid.value,
      ODRL.assigner.value, ODRL.assignee.value, ODRL.target.value,
      PROV_SPECIALIZATION.value, PROV_REVISION.value, PROV_DERIVED.value,
      ODRL.permission.value, ODRL.prohibition.value, ODRL.obligation.value, ODRL.duty.value
    ]);
    const extraByPred = new Map();
    for (const qd of q(policy, null, null)) {
      if (handledPreds.has(qd.predicate.value)) continue;
      if (!extraByPred.has(qd.predicate.value)) extraByPred.set(qd.predicate.value, { pred: qd.predicate, values: [] });
      extraByPred.get(qd.predicate.value).values.push(qd.object);
    }
    for (const { pred, values } of extraByPred.values()) {
      const localName = pred.value.split(/[#/]/).pop() || pred.value;
      const wide = /editorial[-_]?note|^comment$/i.test(localName);
      html += '<div class="meta-item' + (wide ? ' full' : '') + '"><div class="meta-label" title="' + escAttr(pred.value) + '">' + esc(propertyLabel(pred)) + '</div><div class="meta-value">' + values.map(v => readPolicyLink(v)).join(', ') + '</div></div>';
    }
    html += '</div>'; // meta-grid

    /* version bar */
    const identity = objectFirst(policy, PROV_SPECIALIZATION);
    const prevs = objects(policy, PROV_REVISION).filter(isNamed);
    const nexts = subjects(PROV_REVISION, policy).filter(isNamed).filter(p => p.value !== policy.value);
    const incomingLinks = subjects(PROV_DERIVED, policy).filter(x => isNamed(x) && isPolicyNode(x));
    const outgoingPolicyLinks = objects(policy, PROV_DERIVED).filter(x => isNamed(x) && isPolicyNode(x));
    if (isNodeTerm(identity) || prevs.length || nexts.length || outgoingPolicyLinks.length || incomingLinks.length) {
      html += '<div class="version-bar">';
      if (isNodeTerm(identity) || prevs.length || nexts.length) {
        html += '<div class="version-row">';
        if (vi.status) html += statusBadgeForPolicy(vi.status);
        if (isNodeTerm(identity)) html += '<span style="font-size:12.5px;color:var(--ink-soft)">' + esc(T('Versie van ', 'Version of ')) + readTermLink(identity, { preferTitle: true }) + '</span>';
        html += '<span class="spacer"></span><button type="button" class="btn ghost small" data-action="new-version">' + esc(T('Nieuwe versie maken', 'Create new version')) + '</button></div>';
        html += '<div class="version-line">';
        if (vi.from) html += '<span><span class="k">' + esc(T('Geldig vanaf', 'Valid from')) + '</span> ' + esc(formatDateValue(vi.from)) + '</span>';
        if (vi.through) html += '<span><span class="k">' + esc(T('Geldig tot', 'Valid until')) + '</span> ' + esc(formatDateValue(vi.through)) + '</span>';
        if (prevs.length) html += '<span><span class="k">' + esc(T('Vervangt', 'Replaces')) + '</span> ' + prevs.map(p => readPolicyLink(p, { preferTitle: true })).join(', ') + '</span>';
        if (nexts.length) html += '<span><span class="k">' + esc(T('Opgevolgd door', 'Superseded by')) + '</span> ' + nexts.map(p => readPolicyLink(p, { preferTitle: true })).join(', ') + '</span>';
        html += '</div>';
      }
      if (outgoingPolicyLinks.length || incomingLinks.length) {
        html += '<div class="relation-list">';
        for (const target of outgoingPolicyLinks) {
          const fromT = policyTypeOf(policy), toT = policyTypeOf(target);
          const meaning = fromT && toT ? policyLinkMeaning(fromT.value, toT.value) : null;
          html += '<div class="relation-line">' + icon('arrow') + ' ' + esc(T('Afgeleid van ', 'Derived from ')) + readPolicyLink(target, { preferTitle: true }) + (meaning ? ' <span class="relation-meaning">· ' + esc(meaning) + '</span>' : '') + '</div>';
        }
        for (const source of incomingLinks) {
          if (source.value === policy.value) continue;
          const fromT = policyTypeOf(source), toT = policyTypeOf(policy);
          const meaning = fromT && toT ? policyLinkMeaning(fromT.value, toT.value) : null;
          html += '<div class="relation-line">' + icon('arrow') + readPolicyLink(source, { preferTitle: true }) + ' ' + esc(T('is hiervan afgeleid', 'is derived from this')) + (meaning ? ' <span class="relation-meaning">· ' + esc(meaning) + '</span>' : '') + '</div>';
        }
        html += '</div>';
      }
      html += '</div>';
    }
  }
  html += '</header>';

  const dims = getDimensions();
  const activeDims = getSelectedGroupingDims();
  html += '<section aria-label="' + escAttr(T('Regels', 'Rules')) + '">';
  html += '<div class="rules-head no-title"><div class="rules-tool-row">'
    + renderGroupingControls(dims, rules.length)
    + '<button type="button" class="btn ghost small" data-action="add-rule" data-rule-kind="permission">' + icon('plus') + ' ' + esc(T('Toestemming', 'Permission')) + '</button>'
    + '<button type="button" class="btn ghost small" data-action="add-rule" data-rule-kind="prohibition">' + icon('plus') + ' ' + esc(T('Verbod', 'Prohibition')) + '</button>'
    + '<button type="button" class="btn ghost small" data-action="add-rule" data-rule-kind="duty">' + icon('plus') + ' ' + esc(T('Plicht', 'Duty')) + '</button>'
    + '</div></div>';
  if (!rules.length) {
    html += '<div class="rule-empty-conditions" style="border-top:1px solid var(--line);padding:24px 0">' + esc(T('Nog geen regels in dit beleid. Voeg een toestemming, verbod of plicht toe met de knoppen hierboven.', 'No Rules in this Policy yet. Add a Permission, Prohibition or Duty with the buttons above.')) + '</div>';
  } else if (activeDims.length) {
    html += renderDimensionGroup(rules, activeDims, 0, 'root');
  } else {
    html += rules.map(item => renderRuleRow(item)).join('');
  }
  html += '</section>';
  html += '</article></div>';
  return html;
}

function renderGroupingControls(dims, ruleCount) {
  if (!dims.length || ruleCount < 3) return '';
  const active = getSelectedGroupingDims();
  const selectedIri = active.length === 1 ? active[0].iri : '';
  const sortedDims = sortByLabel(dims, d => d.label);
  let html = '<select class="side-select grouping-select" data-edit="grouping-dim" data-key="grouping-dim" aria-label="' + escAttr(T('Groepeer regels op', 'Group Rules by')) + '">';
  html += '<option value=""' + (!selectedIri ? ' selected' : '') + '>' + esc(T('Groepeer op…', 'Group by…')) + '</option>';
  for (const d of sortedDims) html += '<option value="' + escAttr(d.iri) + '"' + (selectedIri === d.iri ? ' selected' : '') + '>' + esc(d.label) + '</option>';
  html += '</select>';
  return html;
}

/* ---------- Rules & grouping ---------- */

function renderDimensionGroup(rules, dims, idx, parentKey) {
  if (idx >= dims.length) return rules.map(it => renderRuleRow(it)).join('');
  const dim = dims[idx];
  const groups = new Map();
  const outside = [];
  for (const item of rules) {
    const dv = getDimensionValue(item.rule, dim.iri);
    if (dv.state === 'ok' && dv.value) {
      const k = termKey(dv.value);
      if (!groups.has(k)) groups.set(k, { value: dv.value, rules: [] });
      groups.get(k).rules.push(item);
    } else if (dv.state === 'ambiguous') {
      outside.push(item);
      if (!groups.has('__ambiguous__')) groups.set('__ambiguous__', { value: null, rules: [], ambiguous: dv });
      groups.get('__ambiguous__').rules.push(item);
    } else {
      outside.push(item);
    }
  }
  const sortedGroups = [...groups.entries()].filter(([k]) => k !== '__ambiguous__').map(([k, g]) => g)
    .sort((a, b) => compareLocalized(labelFor(a.value), labelFor(b.value)));
  let html = '';
  for (const g of sortedGroups) {
    const key = 'grp|' + state.activePolicyIri + '|' + dim.iri + '|' + termKey(g.value) + '|' + (parentKey || '');
    state.renderKeys.add(key);
    const expanded = state.expanded.has(key);
    const inner = expanded ? renderDimensionGroup(g.rules, dims, idx + 1, key) : '';
    html += '<section class="dim-group' + (idx > 0 ? ' dim-nested' : '') + '">'
      + '<div class="dim-heading">'
      + '<button type="button" class="icon-btn expand-toggle" data-action="toggle-expand" data-key="' + escAttr(key) + '" aria-expanded="' + expanded + '" aria-label="' + (expanded ? T('Inklappen', 'Collapse') : T('Uitklappen', 'Expand')) + ' ' + T('groep ', 'group ') + escAttr(labelFor(g.value)) + '"><span class="chevron' + (expanded ? ' expanded' : '') + '">' + icon('chevron') + '</span></button>'
      + '<span class="dim-name">' + esc(dim.label) + '</span><span class="dim-value">' + readTermLink(g.value) + '</span>'
      + '<span class="dim-count">' + g.rules.length + (g.rules.length === 1 ? T(' regel', ' Rule') : T(' regels', ' Rules')) + '</span></div>'
      + inner + '</section>';
  }
  const ambiguous = groups.get('__ambiguous__');
  if (ambiguous) {
    const key = 'grp|' + state.activePolicyIri + '|' + dim.iri + '|__ambiguous__|' + (parentKey || '');
    state.renderKeys.add(key);
    const expanded = state.expanded.has(key);
    const inner = expanded ? renderDimensionGroup(ambiguous.rules, dims, idx + 1, key) : '';
    html += '<div class="dim-outside"><div class="dim-heading dim-heading-outside">'
      + '<button type="button" class="icon-btn expand-toggle" data-action="toggle-expand" data-key="' + escAttr(key) + '" aria-expanded="' + expanded + '" aria-label="' + (expanded ? T('Inklappen', 'Collapse') : T('Uitklappen', 'Expand')) + ' ' + escAttr(T('onduidelijke groep', 'ambiguous group')) + '"><span class="chevron' + (expanded ? ' expanded' : '') + '">' + icon('chevron') + '</span></button>'
      + '<span class="dim-outside-label">' + esc(T('Regels met meerdere waarden voor ', 'Rules with multiple values for ')) + esc(dim.label) + '</span>'
      + '<span class="dim-count">' + ambiguous.rules.length + (ambiguous.rules.length === 1 ? T(' regel', ' Rule') : T(' regels', ' Rules')) + '</span></div>'
      + inner + '</div>';
  }
  const realOutside = outside.filter(it => {
    const dv = getDimensionValue(it.rule, dim.iri);
    return dv.state !== 'ambiguous';
  });
  if (realOutside.length) {
    const key = 'grp|' + state.activePolicyIri + '|' + dim.iri + '|__outside__|' + (parentKey || '');
    state.renderKeys.add(key);
    const expanded = state.expanded.has(key);
    const inner = expanded ? renderDimensionGroup(realOutside, dims, idx + 1, key) : '';
    html += '<div class="dim-outside"><div class="dim-heading dim-heading-outside">'
      + '<button type="button" class="icon-btn expand-toggle" data-action="toggle-expand" data-key="' + escAttr(key) + '" aria-expanded="' + expanded + '" aria-label="' + (expanded ? T('Inklappen', 'Collapse') : T('Uitklappen', 'Expand')) + ' ' + T('groep zonder ', 'group without ') + escAttr(dim.label) + '"><span class="chevron' + (expanded ? ' expanded' : '') + '">' + icon('chevron') + '</span></button>'
      + '<span class="dim-outside-label">' + esc(T('Zonder ', 'Without ')) + esc(dim.label) + esc(T(' (buiten de groepen)', ' (outside groups)')) + '</span>'
      + '<span class="dim-count">' + realOutside.length + (realOutside.length === 1 ? T(' regel', ' Rule') : T(' regels', ' Rules')) + '</span></div>'
      + inner + '</div>';
  }
  return html;
}

function renderRuleRow(item) {
  const rule = item.rule;
  const kind = ruleTypeOf(rule) || item.kind;
  const ruleSelect = isNodeTerm(rule) ? selectKey(rule) : '';
  const selected = !!ruleSelect && state.selectedIri === ruleSelect;
  const sharedWith = policiesHavingRule(rule).length;
  const titleInfo = labelInfo(rule);
  const conditions = getRuleConditions(rule);
  const ruleKey = 'rule|' + state.activePolicyIri + '|' + termKey(rule);
  const rulePropsKey = 'ruleprops|' + state.activePolicyIri + '|' + termKey(rule);
  state.renderKeys.add(ruleKey);
  state.renderKeys.add(rulePropsKey);
  const expanded = state.expanded.has(ruleKey);
  const propsExpanded = state.expanded.has(rulePropsKey);
  let html = '<div class="rule-row' + (selected ? ' selected' : '') + '" data-rule-type="' + kind + '"'
    + (ruleSelect ? ' data-select="' + escAttr(ruleSelect) + '"' : '') + '>';
  html += '<div class="rule-top"><div class="rule-heading"><div class="rule-title-line">'
    + ruleTypeBadge(kind)
    + '<span class="rule-title"><button type="button" class="term" data-select="' + escAttr(ruleSelect) + '">' + esc(titleInfo.text) + '</button></span>'
    + (sharedWith > 1 && kind !== 'duty' ? '<span class="rule-shared">' + icon('link') + esc(T('Gedeeld in ', 'Shared in ')) + sharedWith + T(' beleidsobjecten', ' Policies') + '</span>' : '')
    + '</div></div><div class="rule-top-actions">'
    + (ruleSelect ? '<button type="button" class="btn ghost small icon-only" data-action="edit-open" data-node="' + escAttr(ruleSelect) + '" aria-label="' + escAttr(T('Bewerken', 'Edit')) + '" title="' + escAttr(T('Bewerken', 'Edit')) + '">' + icon('edit') + '</button>' : '')
    + (conditions.length ? '<button type="button" class="btn ghost small rule-expand" data-action="toggle-expand" data-key="' + escAttr(ruleKey) + '" aria-expanded="' + expanded + '" aria-label="' + escAttr(T('Constraints', 'Constraints')) + '" title="' + (expanded ? T('Constraints verbergen', 'Hide Constraints') : T('Constraints tonen', 'Show Constraints')) + '"><span class="chevron' + (expanded ? ' expanded' : '') + '">' + icon('chevron') + '</span></button>' : '')
    + '<button type="button" class="btn ghost small rule-expand" data-action="toggle-expand" data-key="' + escAttr(rulePropsKey) + '" aria-expanded="' + propsExpanded + '" aria-label="' + escAttr(T('Eigenschappen', 'Properties')) + '" title="' + (propsExpanded ? T('Eigenschappen verbergen', 'Hide properties') : T('Eigenschappen tonen', 'Show properties')) + '">...</button>'
    + '</div></div>';
  html += '<div class="rule-statement">' + ruleStatementHtml(rule) + '</div>';
  if (conditions.length && expanded) {
    html += '<div class="rule-conditions">';
    for (const c of conditions) html += renderConditionRow(c, rule);
    html += '</div>';
  }
  if (propsExpanded) html += renderRulePropertiesHtml(rule);
  html += '</div>';
  return html;
}

function renderRulePropertiesHtml(rule) {
  const quads = q(rule, null, null).filter(qd => qd.predicate.value !== RDF_TYPE.value);
  const groups = new Map();
  for (const qd of quads) {
    if (!groups.has(qd.predicate.value)) groups.set(qd.predicate.value, { pred: qd.predicate, values: [] });
    groups.get(qd.predicate.value).values.push(qd.object);
  }
  if (!groups.size) return '';
  const st = computeRuleStatus(rule);
  let statusItem = '';
  if (st) {
    let extra = '';
    if (st.details && st.details.length) {
      extra = '<div class="realisation-details">' + st.details.map(d => esc(labelFor(d.node)) + ': ' + esc(d.realized ? T('gedekt', 'covered') : T('niet gedekt', 'not covered'))).join('<br>') + '</div>';
    }
    statusItem = '<div class="meta-item"><div class="meta-label">' + esc(T('Realisatie', 'Realisation')) + '</div><div class="meta-value">' + esc(st.label) + extra + '</div></div>';
  }
  let html = '<div class="rule-props"><div class="rule-props-title">' + esc(T('Eigenschappen', 'Properties')) + '</div><div class="meta-grid">' + statusItem;
  for (const { pred, values } of groups.values()) {
    const isConstraintPred = pred.value === ODRL.constraint.value || pred.value === ODRL.refinement.value;
    const isWide = isConstraintPred || /editorial[-_]?note|^comment$/i.test(pred.value.split(/[#/]/).pop() || '');
    const vals = values.map(v => {
      if (isConstraintPred && isNodeTerm(v) && (isConstraintNode(v) || isLogicalConstraint(v))) {
        return '<span class="constraint-value">' + badge('Constraint', 'type') + ' ' + constraintExpressionHtml(v, { quiet: true }) + '</span>';
      }
      return readTermLink(v);
    }).join(', ');
    html += '<div class="meta-item' + (isWide ? ' full' : '') + '"><div class="meta-label" title="' + escAttr(pred.value) + '">' + esc(propertyLabel(pred)) + '</div><div class="meta-value">' + vals + '</div></div>';
  }
  html += '</div></div>';
  return html;
}

function functionOriginMarker(origin) {
  if (origin === 'assignerOf' || origin === 'assigneeOf') return T('via odrl:' + origin, 'via odrl:' + origin);
  if (origin === 'policy') return T('via beleid', 'via Policy');
  if (origin === 'inherited') return T('via overerving', 'via inheritance');
  return '';
}
function targetOriginMarker(origin) {
  if (origin === 'hasPolicy') return 'via odrl:hasPolicy';
  if (origin === 'inheritedHasPolicy') return T('via overerving (odrl:hasPolicy)', 'via inheritance (odrl:hasPolicy)');
  if (origin === 'policy') return T('via beleid', 'via Policy');
  if (origin === 'inherited') return T('via overerving', 'via inheritance');
  return '';
}
function ruleStatementHtml(rule) {
  const cache = graphCacheMap('ruleStatement');
  const cacheKey = termKey(rule) + '|' + (state.activePolicyIri || '') + '|' + state.lang;
  if (cache.has(cacheKey)) return cache.get(cacheKey);
  const kind = ruleTypeOf(rule) || 'permission';
  const pred = kind === 'permission' ? T('mag', 'may') : kind === 'prohibition' ? T('mag niet', 'must not') : T('moet', 'must');
  const policyTerm = state.activePolicyIri ? nn(state.activePolicyIri) : null;
  const effectiveFunctions = getRuleEffectiveFunctions(rule, policyTerm);
  const assigneeEntry = effectiveFunctions.find(e => e.pred.value === ODRL.assignee.value);
  const assignees = assigneeEntry ? assigneeEntry.values : [];
  const effectiveTargets = getRuleEffectiveTargets(rule, policyTerm);
  const effectiveActions = getEffectiveRuleActionTerms(rule, policyTerm);
  const actionHtml = effectiveActions.length
    ? effectiveActions.map(x => readTermLink(x.term) + (x.origin !== 'rule' ? ' <span class="meta-text">(' + esc(functionOriginMarker(x.origin)) + ')</span>' : '')).join(', ')
    : '<span class="form-empty-value">' + esc(T('geen actie', 'no Action')) + '</span>';
  let html = '';
  if (assignees.length) {
    html += '<span>' + assignees.map(x => readTermLink(x.term) + (x.origin !== 'rule' ? ' <span class="meta-text">(' + esc(functionOriginMarker(x.origin)) + ')</span>' : '')).join(T(' of ', 'or')) + '</span> ';
  }
  html += '<span class="predicate">' + pred + '</span> <span>' + actionHtml + '</span>';
  if (effectiveTargets.length) {
    html += ' <span class="predicate">' + esc(T('op', 'on')) + '</span> <span>'
      + effectiveTargets.map(e => readTermLink(e.term) + (e.origin && e.origin !== 'rule' ? ' <span class="meta-text">(' + esc(targetOriginMarker(e.origin)) + ')</span>' : '')).join(', ') + '</span>';
  }
  for (const entry of getRelationEntries(rule)) {
    if (entry.pred.value === ODRL.target.value) continue;
    html += ' <span class="predicate">' + esc(propertyLabel(entry.pred)) + '</span> <span>' + entry.values.map(v => readTermLink(v)).join(', ') + '</span>';
  }
  for (const entry of effectiveFunctions) {
    if (entry.pred.value === ODRL.assignee.value) continue;
    html += ' <span class="predicate">' + esc(propertyLabel(entry.pred)) + '</span> <span>'
      + entry.values.map(x => readTermLink(x.term) + (x.origin !== 'rule' ? ' <span class="meta-text">(' + esc(functionOriginMarker(x.origin)) + ')</span>' : '')).join(', ') + '</span>';
  }
  cache.set(cacheKey, html);
  return html;
}

function rightValueHtml(ro, opts) {
  if (!ro) return '…';
  if (isRdfList(ro)) return listItems(ro).map(x => rightValueHtml(x, opts)).join(', ');
  if (isNamed(ro)) return termLink(ro, opts);
  if (isLiteral(ro)) {
    const dt = ro.datatype ? ro.datatype.value : '';
    let text = literalDisplay(ro);
    if (dt === XSD.date.value || dt === XSD.dateTime.value) text = formatDateValue(text);
    let suffix = '';
    if (dt === XSD.boolean.value && !ro.language) suffix = '';
    else if (dt === XSD.duration.value) suffix = ' <span class="meta-text">' + esc(T('(duur)', '(duration)')) + '</span>';
    return '<span class="literal-value"' + (dt ? ' title="' + escAttr(dt) + '"' : '') + '>' + esc(text) + '</span>' + suffix;
  }
  return esc(String(ro.value || ''));
}
function constraintExpressionHtml(c, opts) {
  if (!c) return '';
  const o = opts || {};
  const key = termKey(c) + '|' + (o.quiet ? 'q' : 'n') + '|' + state.lang;
  const cache = graphCacheMap('constraintExpr');
  if (cache.has(key)) return cache.get(key);
  const html = buildConstraintExpressionHtml(c, o);
  cache.set(key, html);
  return html;
}
function buildConstraintExpressionHtml(c, o) {
  if (isLogicalConstraint(c)) {
    for (const p of LOGICAL_PREDS) {
      const objs = objects(c, p);
      if (!objs.length) continue;
      let members = [];
      for (const obj of objs) {
        if (isRdfList(obj)) members = members.concat(listItems(obj));
        else members.push(obj);
      }
      const parts = members.map(m => {
        if (isNodeTerm(m) && (isConstraintNode(m) || isLogicalConstraint(m))) return '(' + constraintExpressionHtml(m, o) + ')';
        return valueDisplayHtml(m, { useLabel: true, quiet: o.quiet });
      });
      const ll = LOGICAL_LABEL[p.value];
      const opLabel = ll ? T(ll.nl, ll.en) : labelFor(p);
      return parts.join(' <span class="expr-op">' + esc(opLabel) + '</span> ');
    }
    if (isNamed(c)) return termLink(c, o);
    return '<span class="meta-text">' + esc(T('logische voorwaarde', 'logical Constraint')) + '</span>';
  }
  const lo = objectFirst(c, ODRL.leftOperand);
  const op = objectFirst(c, ODRL.operator);
  const ros = objects(c, ODRL.rightOperand);
  const loHtml = lo ? termLink(lo, o) : '<span class="form-empty-value">' + esc(T('geen leftOperand', 'no leftOperand')) + '</span>';
  const opHtml = op ? esc(labelFor(op)) : '?';
  let rightHtml;
  if (!ros.length) rightHtml = '';
  else if (ros.length === 1) rightHtml = rightValueHtml(ros[0], o);
  else rightHtml = ros.map(r => rightValueHtml(r, o)).join(', ');
  return '<span>' + loHtml + '</span> <span class="expr-op">' + opHtml + '</span> <span>' + rightHtml + '</span>';
}

function renderConditionRow(c, rule) {
  const nodeTerm = isNodeTerm(c);
  const isSel = nodeTerm && state.selectedIri === selectKey(c);
  const mk = markerOf(c);
  const li = labelInfo(c);
  const condLabel = isNamed(c) ? labelFor(c) : (li.source === 'data' ? labelFor(c) : '');
  const condPropsKey = 'condprops|' + state.activePolicyIri + '|' + termKey(rule) + '|' + termKey(c);
  state.renderKeys.add(condPropsKey);
  const condPropsExpanded = state.expanded.has(condPropsKey);
  const labelHtml = !condLabel ? '' : (nodeTerm
    ? '<button type="button" class="term" data-select="' + escAttr(selectKey(c)) + '" title="' + escAttr(condLabel) + '">' + esc(condLabel) + '</button>'
    : '<span>' + esc(condLabel) + '</span>');
  let html = '<div class="cond-row' + (isSel ? ' selected' : '') + '">';
  html += '<div class="cond-body">';
  html += '<div class="cond-top"><div class="cond-title-line"><span class="cond-type">' + badge('Constraint', 'type') + '</span>'
    + (mk ? markerBadge(mk) : '')
    + (labelHtml ? '<span class="cond-title">' + labelHtml + '</span>' : '') + '</div>'
    + '<div class="cond-top-actions"><button type="button" class="btn ghost small rule-expand" data-action="toggle-expand" data-key="' + escAttr(condPropsKey) + '" aria-expanded="' + condPropsExpanded + '" aria-label="' + escAttr(T('Eigenschappen', 'Properties')) + '" title="' + (condPropsExpanded ? T('Eigenschappen verbergen', 'Hide properties') : T('Eigenschappen tonen', 'Show properties')) + '">...</button></div></div>';
  html += '<div class="cond-text cond-spec">' + constraintExpressionHtml(c, { quiet: true }) + '</div>';
  if (condPropsExpanded) html += renderConstraintPropertiesHtml(c, rule);
  html += '</div></div>';
  return html;
}

function renderConstraintPropertiesHtml(c, rule) {
  const quads = q(c, null, null).filter(qd => qd.predicate.value !== RDF_TYPE.value);
  const groups = new Map();
  for (const qd of quads) {
    if (!groups.has(qd.predicate.value)) groups.set(qd.predicate.value, { pred: qd.predicate, values: [] });
    groups.get(qd.predicate.value).values.push(qd.object);
  }
  const stt = conditionState(c, rule);
  const statusText = stt.state === 'realized' ? T('Gedekt', 'Covered') : stt.state === 'unrealized' ? T('Niet gedekt', 'Not covered') : (stt.text || T('Telt niet mee', 'Does not count'));
  let html = '<div class="rule-props cond-props"><div class="rule-props-title">' + esc(T('Eigenschappen', 'Properties')) + '</div><div class="meta-grid">';
  html += '<div class="meta-item"><div class="meta-label">' + esc(T('Realisatie', 'Realisation')) + '</div><div class="meta-value">' + esc(statusText) + '</div></div>';
  for (const { pred, values } of groups.values()) {
    const isConstraintPred = pred.value === ODRL.constraint.value || pred.value === ODRL.refinement.value;
    const vals = values.map(v => {
      if (isConstraintPred && isNodeTerm(v) && (isConstraintNode(v) || isLogicalConstraint(v))) return constraintExpressionHtml(v, { quiet: true });
      return readTermLink(v);
    }).join(', ');
    html += '<div class="meta-item"><div class="meta-label" title="' + escAttr(pred.value) + '">' + esc(propertyLabel(pred)) + '</div><div class="meta-value">' + vals + '</div></div>';
  }
  html += '</div></div>';
  return html;
}

/* ---------- Help screen ---------- */

function renderHelpTab() {
  const blocks = [
    {
      title: T('Wat is deze editor?', 'What is this editor?'),
      summary: T('Een visuele editor voor het Nederlands profiel op ODRL (Open Digital Rights Language). Je maakt en bewerkt hiermee ODRL-beleid in Turtle/RDF, met ondersteuning voor de Nederlandse afspraken en begrippen uit het ODRL Application Profile NL.', 'A visual editor for the Dutch profile of ODRL (Open Digital Rights Language). Use it to create and edit ODRL policies in Turtle/RDF, with support for the Dutch agreements and concepts from the ODRL Application Profile NL.'),
      lines: [
        T('Beleidsvormen: regelset (Set), aanbod (Offer), overeenkomst (Agreement) en verzoek (Request).', 'Policy types: Set, Offer, Agreement and Request.'),
        T('Regels: toestemming (Permission), verbod (Prohibition) en plicht (Duty), met voorwaarden en logische voorwaarden.', 'Rules: Permission, Prohibition and Duty, with constraints and logical constraints.')
      ]
    },
    {
      title: T('Aan de slag', 'Getting started'),
      summary: T('De editor start leeg. Open een bestaand beleid of maak een nieuw beleid aan.', 'The editor starts empty. Open an existing policy or create a new one.'),
      lines: [
        T('Klik op "Open bestand" of sleep een of meerdere Turtle-bestanden (.ttl) in het venster.', 'Click "Open file" or drag one or more Turtle files (.ttl) into the window.'),
        T('Maak links een nieuw beleid aan door de beleidssoort te kiezen en op + te klikken.', 'Create a new policy on the left by choosing the policy type and clicking +.'),
        T('Kies links een beleid om de regels in het midden te bekijken en te bewerken.', 'Choose a policy on the left to view and edit its rules in the middle.'),
        T('Klik op "Bewerken" of op een term om het bewerkingsvenster te openen en eigenschappen aan te passen.', 'Click "Edit" or a term to open the edit window and change properties.'),
        T('Klik op "Bron" om de Turtle-tekst direct te bewerken. Met "Download" sla je het project op als Turtle-bestand.', 'Click "Source" to edit the Turtle text directly. Use "Download" to save the project as a Turtle file.')
      ]
    },
    {
      title: T('Weergaven en eigenschappen', 'Views and properties'),
      summary: T('Het middenscherm toont het beleid; via Bewerken open je een pop-up met de eigenschappen van het geselecteerde object.', 'The middle screen shows the policy; click Edit to open a pop-up with the properties of the selected object.'),
      lines: [
        T('Beleid: de documentweergave met beleidsgegevens, regels, voorwaarden en status.', 'Policy: the document view with policy metadata, rules, constraints and status.'),
        T('Bron: de Turtle-bron van de geladen graaf. Pas wijzigingen toe om de graaf opnieuw te lezen.', 'Source: the Turtle source of the loaded graph. Apply changes to re-read the graph.'),
        T('Eigenschappen: labels, definities, partijen, geldigheid, acties en voorwaarden van een object.', 'Properties: labels, definitions, parties, validity, actions and constraints of an object.'),
        T('Gebruik de zoekbalk links om objecten op label of IRI te vinden, en groepeer regels op dimensies.', 'Use the search box on the left to find objects by label or IRI, and group rules by dimensions.')
      ]
    },
    {
      title: T('Nederlands profiel en visualisatieregels', 'Dutch profile and visualisation rules'),
      summary: T('De editor begrijpt de Nederlandse begrippen en toont aandachtspunten volgens de visualisatieregels.', 'The editor understands the Dutch concepts and shows attention points based on the visualisation rules.'),
      lines: [
        T('Het vocabulaire van het Nederlandse profiel (apnl:) wordt herkend, net als ODRL-kern, DPV, SHACL, PROV en DCAT.', 'The Dutch profile vocabulary (apnl:) is recognised, as are the ODRL core, DPV, SHACL, PROV and DCAT vocabularies.'),
        T('Een regel krijgt status "gerealiseerd" via prov:wasDerivedFrom of een eigen markering; de status van een beleid volgt de geldigheidsdata.', 'A rule gets "realised" status via prov:wasDerivedFrom or a marking; a policy status follows its validity dates.'),
        T('Technische en organisatorische maatregelen (dpv:TechnicalMeasure / dpv:OrganisationalMeasure) tellen niet mee in de status.', 'Technical and organisational measures (dpv:TechnicalMeasure / dpv:OrganisationalMeasure) do not count towards the status.')
      ]
    },
    {
      title: T('Sneltoetsen', 'Shortcuts'),
      summary: T('Handige toetsen tijdens het werken.', 'Useful keys while working.'),
      lines: [
        T('Ctrl/Cmd+Z: ongedaan maken; Ctrl/Cmd+Shift+Z: opnieuw uitvoeren.', 'Ctrl/Cmd+Z: undo; Ctrl/Cmd+Shift+Z: redo.'),
        T('Esc: sluit het eigenschappenpaneel op een smal scherm.', 'Esc: closes the properties panel on a narrow screen.')
      ]
    }
  ];
  let html = '<div class="rules-view help-view">';
  html += '<h1 class="doc-title">' + esc(T('Help', 'Help')) + '</h1>';
  html += '<p class="rules-intro">' + esc(T('Deze editor helpt je om ODRL-beleid voor het Nederlands profiel leesbaar te bekijken en te bewerken.', 'This editor helps you view and edit ODRL policies for the Dutch profile in a readable way.')) + '</p>';
  html += '<div class="check-list">';
  blocks.forEach((b, i) => {
    html += '<section class="check-item"><div class="check-head"><span class="check-num">' + String(i + 1).padStart(2, '0') + '</span>'
      + '<div class="check-main"><div class="check-title">' + esc(b.title) + '</div>'
      + '<p class="check-summary">' + esc(b.summary) + '</p>'
      + '<div class="check-details">'
      + b.lines.map(line => '<div class="check-line"><span class="bullet"></span><span>' + esc(line) + '</span></div>').join('')
      + '</div></div></div></section>';
  });
  html += '</div>';
  html += '<div class="help-contact"><h2>' + esc(T('Contact', 'Contact')) + '</h2>'
    + '<div>Danny Greefhorst</div>'
    + '<div><a class="form-link" href="mailto:dgreefhorst@archixl.nl">dgreefhorst@archixl.nl</a></div>'
    + '<div><a class="form-link" href="https://github.com/dgreefhorst/ODRL-Editor" target="_blank" rel="noopener noreferrer">GitHub: dgreefhorst/ODRL-Editor</a></div>'
    + '</div>';
  html += '</div>';
  return html;
}

/* ---------- Source tab ---------- */

let sourceRequest = 0;
function renderSourceTab() {
  const err = state.sourceError ? '<div class="error-banner" style="margin:0">' + esc(state.sourceError) + '</div>' : '';
  return '<div class="source-view">'
    + '<div class="source-head"><p>' + esc(T('De Turtle-bron van de geladen graaf. Bewerk de tekst en kies ', 'The Turtle source of the loaded graph. Edit the text and choose ')) + '<strong>' + esc(T('Toepassen', 'Apply')) + '</strong>' + esc(T(' om de graaf opnieuw te lezen; de documentweergave en de eigenschappen volgen de nieuwe graaf.', ' to re-read the graph; the document view and Properties follow the new graph.')) + '</p>'
    + '<div class="source-actions"><button type="button" class="btn solid small" data-action="apply-source">' + esc(T('Toepassen', 'Apply')) + '</button>'
    + '<button type="button" class="btn ghost small" data-action="copy-source">' + esc(T('Kopiëren', 'Copy')) + '</button>'
    + '<button type="button" class="btn ghost small" data-action="reset-source" ' + (!state.sourceDirty ? 'disabled' : '') + '>' + esc(T('Bron herstellen', 'Reset source')) + '</button></div></div>'
    + err
    + '<textarea id="source-editor" class="source-editor" spellcheck="false" aria-label="' + escAttr(T('Turtle-bron', 'Turtle source')) + '" placeholder="' + escAttr(T('Turtle-bron wordt geladen…', 'Loading Turtle source…')) + '">' + esc(state.sourceText || '') + '</textarea>'
    + '</div>';
}
function ensureSourceText(force) {
  if (!force && (state.sourceDirty || state.sourceVersion === state.graphVersion)) return;
  const requestId = ++sourceRequest;
  const versionAtStart = state.graphVersion;
  serializeTurtle().then(txt => {
    if (requestId !== sourceRequest) return;
    if (state.graphVersion !== versionAtStart) return;
    state.sourceText = txt;
    state.sourceDirty = false;
    state.sourceVersion = state.graphVersion;
    const ta = document.getElementById('source-editor');
    if (ta && state.tab === 'source' && !state.sourceDirty) ta.value = txt;
  }).catch(e => {
    state.sourceError = e && e.message ? e.message : String(e);
  });
}

/* ---------- Inspector ---------- */

function renderInspector() {
  const el = document.getElementById('inspector');
  if (!el) return;
  const selected = state.selectedIri;
  if (!selected) {
    el.innerHTML = '<div class="insp-head"><div><div class="insp-kicker">' + esc(T('Eigenschappen', 'Properties')) + '</div></div>'
      + '<button type="button" class="btn ghost small insp-close" data-action="edit-close" aria-label="' + escAttr(T('Sluit eigenschappen', 'Close Properties')) + '">' + icon('x') + '</button></div>';
    return;
  }
  const node = termFromSelection(selected);
  const policy = isPolicyNode(node) || hasType(node, ODRL.Policy);
  const rule = isRuleNode(node);
  const constraint = isConstraintNode(node) || isLogicalConstraint(node);
  const formShapeForKind = (!policy && !rule && !constraint) ? findFormShape(node) : null;
  const kind = policy ? T('Beleid', 'Policy') : rule ? T('Regel', 'Rule') : constraint ? T('Voorwaarde', 'Constraint') : formShapeForKind ? T('Domeinknoop', 'Domain node') : (isBlank(node) ? T('Knoop', 'Node') : T('Begrip', 'Concept'));
  const titleInfo = labelInfo(node, { preferTitle: policy });
  const draftHere = !!(state.createDraft && state.createDraft.iri === node.value);
  const hasDataLabel = titleInfo.source === 'data' || titleInfo.source === 'bundle';
  const titleText = draftHere && !hasDataLabel ? state.createDraft.title : titleInfo.text;
  const closeLabel = state.createDraft ? T('Annuleren', 'Cancel') : T('Sluit eigenschappen', 'Close Properties');
  let typeBadges = '';
  if (policy) typeBadges = policyTypeBadge(policyTypeOf(node));
  else if (rule) typeBadges = ruleTypeBadge(ruleTypeOf(node) || 'permission');
  else if (constraint) typeBadges = isLogicalConstraint(node) ? badge(T('Logische voorwaarde', 'Logical Constraint'), 'type') : badge('Constraint', 'type');
  else {
    const ts = typesOf(node).filter(isNamed);
    typeBadges = ts.length ? ts.map(t => badge(labelFor(t), 'type')).join(' ') : badge(kind, 'neutral');
  }
  let html = '<div class="insp-head"><div class="insp-head-main">';
  html += '<div class="insp-title-row"><div class="insp-title">' + esc(titleText) + '</div>'
    + '<div class="insp-kicker">' + typeBadges + '</div></div>';
  html += '</div>'
    + '<button type="button" class="btn ghost small insp-close" data-action="edit-close" aria-label="' + escAttr(closeLabel) + '">' + icon('x') + '</button></div>';
  if (policy) html += renderPolicyInspector(node);
  else if (rule) html += renderRuleInspector(node);
  else if (constraint) html += renderConstraintInspector(node);
  else html += renderNodeInspector(node);
  if (!rule) {
    html += renderReferencesSection(node);
    html += renderGenericPropertiesSection(node);
  }
  if (isBlank(node)) html += renderBlankTurtleSection(node);
  html += renderObjectActions(node);
  if (state.createDraft && draftHere) {
    html += '<div class="insp-section create-node-footer"><div class="insp-actions create-node-actions">'
      + '<button type="button" class="btn solid" data-action="create-node-confirm">' + esc(T('Aanmaken', 'Create')) + '</button>'
      + '<button type="button" class="btn ghost" data-action="create-node-cancel">' + esc(T('Annuleren', 'Cancel')) + '</button>'
      + '</div></div>';
  }
  html += renderObjectIssuesSection(node);
  el.innerHTML = html;
}

function keyFor(kind, node, extra) {
  return kind + '|' + (node && node.value ? node.value : node) + '|' + (extra || '');
}

function renderLabelDefinitionFields(node, opts) {
  const o = opts || {};
  const policyLike = o.policyLike;
  const currentLabel = getLabelInData(node, state.lang);
  const currentDef = getDefinitionInData(node, state.lang);
  const li = labelInfo(node, { lang: state.lang, preferTitle: policyLike });
  const di = definitionInfo(node, { lang: state.lang, preferDescription: policyLike });
  let html = '';
  if (li.source === 'bundle') {
    html += '<div class="explain-box"><div class="explain-label">' + esc(T('Standaardlabel (ODRL-kernbundel)', 'Default label (ODRL core bundle)')) + '</div>' + esc(li.text) + (di.text ? '<div class="origin">' + esc(di.text) + '</div>' : '') + '</div>';
  }
  const labelKey = keyFor('label', node, state.lang + '|' + (policyLike ? 't' : 'l'));
  const labelField = '<div class="field"><label for="' + escAttr(labelKey) + '">' + (policyLike ? T('Titel', 'Title') : 'Label') + ' (' + state.lang.toUpperCase() + ')</label>'
    + '<input id="' + escAttr(labelKey) + '" type="text" data-edit="label" data-key="' + escAttr(labelKey) + '" data-node="' + escAttr(selectKey(node)) + '" data-lang="' + escAttr(state.lang) + '" data-prefer-title="' + (policyLike ? '1' : '0') + '" value="' + escAttr(currentLabel ? currentLabel.value : '') + '" placeholder="' + (li.source === 'bundle' ? esc(li.text) : esc(T('Voeg een label toe', 'Add a label'))) + '"></div>';
  const defKey = keyFor('definition', node, state.lang + '|' + (policyLike ? 'd' : 's'));
  const defField = '<div class="field"><label for="' + escAttr(defKey) + '">' + (policyLike ? T('Omschrijving', 'Description') : T('Definitie', 'Definition')) + ' (' + state.lang.toUpperCase() + ')</label>'
    + '<textarea id="' + escAttr(defKey) + '" data-edit="definition" data-key="' + escAttr(defKey) + '" data-node="' + escAttr(selectKey(node)) + '" data-lang="' + escAttr(state.lang) + '" data-prefer-description="' + (policyLike ? '1' : '0') + '" placeholder="' + escAttr(T('Korte uitleg van deze term', 'Short definition of this term')) + '">' + esc(currentDef ? currentDef.value : '') + '</textarea></div>';
  if (o.iriField) {
    html += '<div class="field-row">' + labelField + o.iriField + '</div>' + defField;
    return html;
  }
  html += labelField + defField;
  return html;
}

function renderTermExplanation(node) {
  const li = labelInfo(node);
  const di = definitionInfo(node);
  return '<div class="explain-box"><div class="explain-label">' + esc(T('Concept: ', 'Concept: ')) + esc(li.text) + '</div>'
    + (di.text ? esc(di.text) : '<span class="meta-text">' + esc(T('Geen definitie in de data of bundel.', 'No definition in the data or bundle.')) + '</span>')
    + '<div class="origin">' + esc(node.value) + ' · ' + esc(T('bron: ', 'source: ')) + esc(di.source === 'bundle' ? T('standaardlabelbundel', 'default label bundle') : di.source === 'data' ? T('geladen graaf', 'loaded graph') : T('geen', 'none')) + '</div></div>';
}

/* ---- Policy inspector ---- */
function iriFieldHtml(node) {
  if (!isNamed(node)) return '';
  const iriKey = keyFor('iri', node);
  const draftHere = !!(state.createDraft && state.createDraft.iri === node.value);
  const autoIri = draftHere && state.createDraft.autoIri;
  const iriLabel = hasUidProperty(node) ? T('Identificatie / IRI', 'Identifier / IRI') : 'IRI';
  return '<div class="field insp-iri-field"><label for="' + escAttr(iriKey) + '">' + esc(iriLabel) + '</label>'
    + '<input id="' + escAttr(iriKey) + '" type="text" data-rename-input="' + escAttr(selectKey(node)) + '" value="' + escAttr(autoIri ? '' : node.value) + '"' + (autoIri ? ' placeholder="' + escAttr(T('leeg = automatisch gegenereerd', 'empty = generated automatically')) + '"' : '') + ' spellcheck="false" aria-label="' + escAttr(iriLabel) + '">'
    + '</div>';
}
function renderPolicyInspector(policy) {
  const vi = policyVersionInfo(policy);
  const typeNode = policyTypeOf(policy);
  const assigners = objects(policy, ODRL.assigner).filter(isNamed);
  const assignees = objects(policy, ODRL.assignee).filter(isNamed);
  const inferredAssigners = getPolicyRoleValues(policy, ODRL.assigner).filter(r => r.inferred).map(r => r.term);
  const inferredAssignees = getPolicyRoleValues(policy, ODRL.assignee).filter(r => r.inferred).map(r => r.term);
  const targets = objects(policy, ODRL.target).filter(isNamed);
  const issued = objectFirst(policy, DCT_ISSUED);
  const from = objectFirst(policy, SCHEMA_VALID_FROM);
  const through = objectFirst(policy, SCHEMA_VALID_THROUGH);
  const dateVal = (t) => t && isLiteral(t) ? t.value.slice(0, 10) : '';
  let html = '';
  html += '<div class="insp-section">' + renderLabelDefinitionFields(policy, { policyLike: true, iriField: iriFieldHtml(policy) }) + renderSingleValueFieldsHtml(policy) + '</div>';
  html += '<div class="insp-section no-divider"><div class="field-grid">';
  const policyTypeChoices = NEW_POLICY_TYPES.map(t => { const info = newPolicyTypeInfo(t.key); return [info.type.value, info.label]; });
  if (typeNode && !policyTypeChoices.some(x => x[0] === typeNode.value)) policyTypeChoices.push([typeNode.value, policyTypeLabel(typeNode)]);
  policyTypeChoices.sort((a, b) => compareLocalized(a[1], b[1]));
  html += '<div class="field"><label for="' + escAttr(keyFor('policy-type', policy)) + '">' + esc(T('Beleidssoort', 'Policy type')) + '</label><select id="' + escAttr(keyFor('policy-type', policy)) + '" data-edit="policy-type" data-key="' + escAttr(keyFor('policy-type', policy)) + '" data-node="' + escAttr(selectKey(policy)) + '">'
    + policyTypeChoices.map(([v, label]) => '<option value="' + escAttr(v) + '"' + (typeNode && typeNode.value === v ? ' selected' : '') + '>' + esc(label) + '</option>').join('')
    + '</select></div>';
  html += '<div class="field"><label for="' + escAttr(keyFor('assigner', policy)) + '">' + esc(T('Aanbieder', 'Assigner')) + '</label>'
    + referenceSelectHtml(policy, ODRL.assigner.value, assigners[0] || null, keyFor('assigner', policy), 'iri-single')
    + (inferredAssigners.length ? '<span class="help">' + esc(T('Ook via odrl:assignerOf: ', 'Also via odrl:assignerOf: ')) + inferredAssigners.map(t => readTermLink(t)).join(', ') + '</span>' : '')
    + '</div>';
  html += '<div class="field"><label for="' + escAttr(keyFor('assignee', policy)) + '">' + esc(T('Afnemer', 'Assignee')) + '</label>'
    + referenceSelectHtml(policy, ODRL.assignee.value, assignees[0] || null, keyFor('assignee', policy), 'iri-single')
    + (inferredAssignees.length ? '<span class="help">' + esc(T('Ook via odrl:assigneeOf: ', 'Also via odrl:assigneeOf: ')) + inferredAssignees.map(t => readTermLink(t)).join(', ') + '</span>' : '')
    + '</div>';
  html += '<div class="field"><label for="' + escAttr(keyFor('target', policy)) + '">' + esc(T('Doelobject', 'Target')) + '</label>'
    + referenceSelectHtml(policy, ODRL.target.value, targets[0] || null, keyFor('target', policy), 'iri-single') + '</div>';
  html += '<div class="field-row">'
    + '<div class="field"><label for="' + escAttr(keyFor('issued', policy)) + '">' + esc(T('Vastgesteld', 'Issued')) + '</label><input id="' + escAttr(keyFor('issued', policy)) + '" type="date" data-edit="date" data-key="' + escAttr(keyFor('issued', policy)) + '" data-node="' + escAttr(selectKey(policy)) + '" data-pred="' + escAttr(DCT_ISSUED.value) + '" value="' + escAttr(dateVal(issued)) + '"></div>'
    + '<div class="field"><label for="' + escAttr(keyFor('from', policy)) + '">' + esc(T('Geldig vanaf', 'Valid from')) + '</label><input id="' + escAttr(keyFor('from', policy)) + '" type="date" data-edit="date" data-key="' + escAttr(keyFor('from', policy)) + '" data-node="' + escAttr(selectKey(policy)) + '" data-pred="' + escAttr(SCHEMA_VALID_FROM.value) + '" value="' + escAttr(dateVal(from)) + '"></div>'
    + '</div>';
  html += '<div class="field"><label for="' + escAttr(keyFor('through', policy)) + '">' + esc(T('Geldig tot', 'Valid until')) + '</label><input id="' + escAttr(keyFor('through', policy)) + '" type="date" data-edit="date" data-key="' + escAttr(keyFor('through', policy)) + '" data-node="' + escAttr(selectKey(policy)) + '" data-pred="' + escAttr(SCHEMA_VALID_THROUGH.value) + '" value="' + escAttr(dateVal(through)) + '"><span class="help">' + esc(T('Laat leeg zolang deze versie geldt. De status wordt uit deze datums berekend.', 'Leave empty while this version is valid. The status is calculated from these dates.')) + '</span></div>';
  html += '</div></div>';
  html += renderRelationAddForm(policy);
  html += renderFunctionAddForm(policy, [ODRL.assigner.value, ODRL.assignee.value]);
  html += renderPolicyHasPolicySection(policy);
  html += renderPolicyPartyLinksSection(policy);

  html += '<div class="insp-section no-border">';
  html += '<div class="version-status-row">' + (vi.status ? statusBadgeForPolicy(vi.status) : '')
    + (state.createDraft ? '' : '<button type="button" class="btn ghost small" data-action="new-version">' + icon('plus') + ' ' + esc(T('Nieuwe versie maken', 'Create new version')) + '</button>') + '</div>';
  html += '<div class="prop-list">';
  const nexts = subjects(PROV_REVISION, policy).filter(isNamed).filter(p => p.value !== policy.value);
  if (nexts.length) html += '<div class="prop-row"><span class="p">' + esc(T('Opgevolgd door', 'Superseded by')) + '</span><span class="v">' + nexts.map(p => policyLink(p, { preferTitle: true })).join(', ') + '</span></div>';
  html += '</div>';
  if (!state.createDraft) html += '<p class="insp-note" style="margin-top:10px">' + esc(T('Een nieuwe versie kopieert het beleid naar een nieuwe IRI, verwijst met prov:specializationOf naar dezelfde identiteit en met prov:wasRevisionOf naar deze versie, en sluit de geldigheid van deze versie af op vandaag.', 'A new version copies the Policy to a new IRI, links to the same identity with prov:specializationOf and to this version with prov:wasRevisionOf, and closes the validity of this version today.')) + '</p>';
  html += '</div>';

  // relations
  const outLinks = objects(policy, PROV_DERIVED).filter(x => isNamed(x));
  const inLinks = subjects(PROV_DERIVED, policy).filter(x => isNamed(x)).filter(x => x.value !== policy.value);
  const relLabelCounts = labelCounts(outLinks.concat(inLinks), titleFor);
  if (outLinks.length || inLinks.length) {
    html += '<div class="insp-section"><h3>' + esc(T('Relaties met ander beleid', 'Relations with other Policies')) + ' <span class="hint">' + (outLinks.length + inLinks.length) + '</span></h3>';
    html += '<div class="ref-list">';
    for (const t of outLinks) {
      const fromT = policyTypeOf(policy), toT = policyTypeOf(t);
      const meaning = fromT && toT ? policyLinkMeaning(fromT.value, toT.value) : null;
      html += refRowHtml({
        subjectKey: selectKey(policy), predIri: PROV_DERIVED.value, objectKey: selectKey(t),
        valueHtml: esc(T('Afgeleid van ', 'Derived from ')) + withDisambiguatedCuri(policyLink(t, { preferTitle: true }), t, relLabelCounts, titleFor) + (meaning ? ' <span class="relation-meaning">· ' + esc(meaning) + '</span>' : '')
      });
    }
    for (const s of inLinks) {
      const fromT = policyTypeOf(s), toT = policyTypeOf(policy);
      const meaning = fromT && toT ? policyLinkMeaning(fromT.value, toT.value) : null;
      html += refRowHtml({
        subjectKey: selectKey(s), predIri: PROV_DERIVED.value, objectKey: selectKey(policy), editObject: selectKey(s),
        valueHtml: withDisambiguatedCuri(policyLink(s, { preferTitle: true }), s, relLabelCounts, titleFor) + ' ' + esc(T('is hiervan afgeleid', 'is derived from this')) + (meaning ? ' <span class="relation-meaning">· ' + esc(meaning) + '</span>' : '')
      });
    }
    html += '</div>';
  }
  const relCandidates = getNamedNodes().filter(t => isNamed(t) && isPolicyNode(t) && t.value !== policy.value)
    .sort((a, b) => compareLocalized(referenceLabel(a), referenceLabel(b)));
  const relCandLabelCounts = labelCounts(relCandidates, referenceLabel);
  html += '<div class="insp-section' + (outLinks.length || inLinks.length ? '' : ' no-border') + '">';
  html += '<div class="triple-add ref-add" data-node="' + escAttr(selectKey(policy)) + '">'
    + '<div class="triple-add-title">' + esc(T('Beleidsrelatie toevoegen', 'Add policy relation')) + '</div>'
    + '<div class="triple-add-row">'
    + '<select class="triple-add-value" data-role="add-rel-value" aria-label="' + escAttr(T('Ander beleid', 'Other Policy')) + '">'
    + '<option value="" selected>' + esc(T('— kies beleid —', '— choose Policy —')) + '</option>'
    + relCandidates.map(t => '<option value="' + escAttr(compactIri(t.value)) + '">' + esc(disambiguatedLabel(t, relCandLabelCounts, referenceLabel)) + '</option>').join('')
    + '<option value="__new__">' + esc(T('＋ Nieuw object aanmaken…', '＋ Create new object…')) + '</option>'
    + '</select>'
    + '<button type="button" class="btn ghost small" data-action="add-policy-relation">' + icon('plus') + ' ' + esc(T('Beleidsrelatie', 'Policy relation')) + '</button>'
    + '</div>';
  html += '</div>';

  // rules in this policy
  const rules = getRuleLinks(policy);
  const ruleLabelCounts = labelCounts(rules.map(it => it.rule), labelFor);
  html += '<div class="insp-section">';
  if (!rules.length) html += '<p class="insp-empty">' + esc(T('Dit beleid heeft nog geen regels.', 'This Policy has no Rules yet.')) + '</p>';
  else {
    const groups = [
      { kind: 'permission', title: T('Toestemmingen', 'Permissions') },
      { kind: 'prohibition', title: T('Verboden', 'Prohibitions') },
      { kind: 'duty', title: T('Plichten', 'Duties') }
    ];
    for (const g of groups) {
      const items = rules.filter(it => it.kind === g.kind);
      if (!items.length) continue;
      html += '<div class="ref-group"><div class="ref-group-title">' + esc(g.title) + '</div><div class="ref-list">';
      for (const item of items) {
        const linkPred = RULE_LINK_PREDS.find(p => hasQuad(policy, p, item.rule)) || POLICY_LINK_FOR_TYPE[item.kind] || ODRL.permission;
        html += refRowHtml({
          subjectKey: selectKey(policy), predIri: linkPred.value, objectKey: selectKey(item.rule),
          valueHtml: disambiguatedTermLink(item.rule, ruleLabelCounts)
        });
      }
      html += '</div></div>';
    }
  }
  html += '<div class="add-rule-bar" style="margin-top:12px">'
    + '<button type="button" class="btn ghost small" data-action="add-rule" data-rule-kind="permission">' + icon('plus') + ' ' + esc(T('Toestemming', 'Permission')) + '</button>'
    + '<button type="button" class="btn ghost small" data-action="add-rule" data-rule-kind="prohibition">' + icon('plus') + ' ' + esc(T('Verbod', 'Prohibition')) + '</button>'
    + '<button type="button" class="btn ghost small" data-action="add-rule" data-rule-kind="duty">' + icon('plus') + ' ' + esc(T('Plicht', 'Duty')) + '</button></div>';
  html += '</div>';
  return html;
}

/* ---- Rule inspector ---- */
function relationCandidateNodes() {
  const map = new Map();
  const add = (t) => { if (isNamed(t)) map.set(t.value, t); };
  for (const t of getNamedNodes().filter(isNamed)) {
    const sup = typeClosure(typesOf(t).filter(isNamed));
    if (sup.has(ODRL.Asset.value) || sup.has(ODRL.AssetCollection.value)) add(t);
  }
  for (const pred of getRelationPredicates()) {
    for (const qd of q(null, pred, null)) if (isNamed(qd.object)) add(qd.object);
  }
  return [...map.values()].sort((a, b) => compareLocalized(referenceLabel(a), referenceLabel(b)));
}
function partyCandidateNodes() {
  const map = new Map();
  const add = (t) => { if (isNamed(t)) map.set(t.value, t); };
  for (const t of getNamedNodes().filter(isNamed)) {
    const sup = typeClosure(typesOf(t).filter(isNamed));
    if (sup.has(ODRL.Party.value) || sup.has(ODRL.PartyCollection.value)) add(t);
  }
  for (const pred of getFunctionPredicates()) for (const qd of q(null, pred, null)) if (isNamed(qd.object)) add(qd.object);
  for (const pred of [ODRL.assignerOf, ODRL.assigneeOf]) for (const qd of q(null, pred, null)) if (isNamed(qd.subject)) add(qd.subject);
  return [...map.values()].sort((a, b) => compareLocalized(referenceLabel(a), referenceLabel(b)));
}
function renderFunctionAddForm(node, excludeValues) {
  const exclude = new Set(excludeValues || []);
  const fns = sortByLabel(getFunctionPredicates().filter(p => p.value !== ODRL.function.value && !exclude.has(p.value)), propertyLabel);
  if (!fns.length) return '';
  const cands = partyCandidateNodes();
  const candLabelCounts = labelCounts(cands, referenceLabel);
  let html = '<div class="insp-section"><div class="triple-add function-add" data-node="' + escAttr(selectKey(node)) + '">'
    + '<div class="triple-add-title">' + esc(T('Partijrol toevoegen', 'Add party role')) + '</div>'
    + '<div class="triple-add-row">'
    + '<select class="triple-add-pred" data-role="add-fn-pred" aria-label="' + escAttr(T('Partijrol', 'Party role')) + '">'
    + fns.map(p => '<option value="' + escAttr(compactIri(p.value)) + '">' + esc(propertyLabel(p)) + '</option>').join('')
    + '</select>'
    + '<select class="triple-add-value" data-role="add-fn-object" aria-label="' + escAttr(T('Partij', 'Party')) + '">'
    + '<option value="" selected>' + esc(T('— kies partij —', '— choose party —')) + '</option>'
    + cands.map(t => '<option value="' + escAttr(compactIri(t.value)) + '">' + esc(disambiguatedLabel(t, candLabelCounts, referenceLabel)) + '</option>').join('')
    + '</select>'
    + '<button type="button" class="btn ghost small" data-action="add-function" data-node="' + escAttr(selectKey(node)) + '">' + icon('plus') + ' ' + esc(T('Partijrol', 'Party role')) + '</button>'
    + '</div></div>';
  return html;
}
function renderRelationAddForm(node) {
  const rels = sortByLabel(getRelationPredicates().filter(p => p.value !== ODRL.target.value && p.value !== ODRL.relation.value), propertyLabel);
  if (!rels.length) return '';
  const cands = relationCandidateNodes();
  const candLabelCounts = labelCounts(cands, referenceLabel);
  let html = '<div class="insp-section"><div class="triple-add relation-add" data-node="' + escAttr(selectKey(node)) + '">'
    + '<div class="triple-add-title">' + esc(T('Relatie toevoegen', 'Add relation')) + '</div>'
    + '<div class="triple-add-row">'
    + '<select class="triple-add-pred" data-role="add-rel-pred" aria-label="' + escAttr(T('Relatiesoort', 'Relation type')) + '">'
    + rels.map(p => '<option value="' + escAttr(compactIri(p.value)) + '">' + esc(propertyLabel(p)) + '</option>').join('')
    + '</select>'
    + '<select class="triple-add-value" data-role="add-rel-object" aria-label="' + escAttr(T('Asset', 'Asset')) + '">'
    + '<option value="" selected>' + esc(T('— kies asset —', '— choose asset —')) + '</option>'
    + cands.map(t => '<option value="' + escAttr(compactIri(t.value)) + '">' + esc(disambiguatedLabel(t, candLabelCounts, referenceLabel)) + '</option>').join('')
    + '</select>'
    + '<button type="button" class="btn ghost small" data-action="add-relation" data-node="' + escAttr(selectKey(node)) + '">' + icon('plus') + ' ' + esc(T('Relatie', 'Relation')) + '</button>'
    + '</div></div>';
  return html;
}
function renderPolicyHasPolicySection(policy) {
  const roots = getPolicyHasPolicyTargets(policy);
  const expanded = getPolicyImpliedTargets(policy);
  const memberKeys = new Set(roots.map(termKey));
  const members = expanded.filter(t => !memberKeys.has(termKey(t)));
  const cands = relationCandidateNodes().filter(t => !hasQuad(t, ODRL.hasPolicy, policy));
  const rootKids = new Map();
  for (const a of roots) rootKids.set(termKey(a), isNamed(a) && isCollectionNode(a) ? collectionChildren(a) : []);
  const allTargets = roots.slice();
  for (const kids of rootKids.values()) allTargets.push(...kids);
  const targetLabelCounts = labelCounts(allTargets, labelFor);
  const candLabelCounts = labelCounts(cands, referenceLabel);
  let html = '';
  if (roots.length) {
    html += '<div class="insp-section"><h3>' + esc(T('Assets met dit beleid', 'Assets with this Policy')) + ' <span class="hint">odrl:hasPolicy · ' + (roots.length + members.length) + '</span></h3>';
    html += '<div class="ref-list">';
    for (const a of roots) {
      const kids = rootKids.get(termKey(a)) || [];
      html += refRowHtml({
        subjectKey: selectKey(a),
        predIri: ODRL.hasPolicy.value,
        objectKey: selectKey(policy),
        valueHtml: disambiguatedTermLink(a, targetLabelCounts) + (kids.length ? ' <span class="meta-text">(' + esc(T('leden: ', 'members: ')) + kids.map(k => disambiguatedReadTermLink(k, targetLabelCounts)).join(', ') + ')</span>' : '')
      });
    }
    html += '</div></div>';
  }
  html += '<div class="insp-section' + (roots.length ? '' : ' no-border') + '">';
  html += '<div class="triple-add has-policy-add" data-node="' + escAttr(selectKey(policy)) + '">'
    + '<div class="triple-add-title">' + esc(T('Asset koppelen via odrl:hasPolicy', 'Link asset via odrl:hasPolicy')) + '</div>'
    + '<div class="triple-add-row">'
    + '<select class="triple-add-value" data-role="has-policy-asset" aria-label="' + escAttr(T('Asset', 'Asset')) + '">'
    + '<option value="" selected>' + esc(T('— kies asset —', '— choose asset —')) + '</option>'
    + cands.map(t => '<option value="' + escAttr(compactIri(t.value)) + '">' + esc(disambiguatedLabel(t, candLabelCounts, referenceLabel)) + '</option>').join('')
    + '</select>'
    + '<button type="button" class="btn ghost small" data-action="add-has-policy" data-node="' + escAttr(selectKey(policy)) + '">' + icon('plus') + ' ' + esc(T('Koppelen', 'Link')) + '</button>'
    + '</div>';
  html += '</div>';
  return html;
}
function renderPolicyPartyLinksSection(policy) {
  const assignerParties = subjects(ODRL.assignerOf, policy).filter(isNamed);
  const assigneeParties = subjects(ODRL.assigneeOf, policy).filter(isNamed);
  const cands = partyCandidateNodes().filter(t => !hasQuad(t, ODRL.assignerOf, policy) && !hasQuad(t, ODRL.assigneeOf, policy));
  const partyLabelCounts = labelCounts(assignerParties.concat(assigneeParties), labelFor);
  const candLabelCounts = labelCounts(cands, referenceLabel);
  let html = '';
  if (assignerParties.length || assigneeParties.length) {
    html += '<div class="insp-section"><h3>' + esc(T('Partijen met dit beleid', 'Parties with this Policy')) + ' <span class="hint">odrl:assignerOf · odrl:assigneeOf · ' + (assignerParties.length + assigneeParties.length) + '</span></h3>';
    html += '<div class="ref-list">';
    const groups = [
      [ODRL.assignerOf, T('Aanbieder', 'Assigner'), assignerParties],
      [ODRL.assigneeOf, T('Afnemer', 'Assignee'), assigneeParties]
    ];
    for (const [pred, label, parties] of groups) {
      if (!parties.length) continue;
      html += '<div class="ref-group"><div class="ref-group-title">' + esc(label) + ' (' + esc(compactIri(pred.value)) + ')</div><div class="ref-list">';
      for (const pnode of parties) {
        html += refRowHtml({ subjectKey: selectKey(pnode), predIri: pred.value, objectKey: selectKey(policy), valueHtml: disambiguatedTermLink(pnode, partyLabelCounts) });
      }
      html += '</div></div>';
    }
    html += '</div></div>';
  }
  html += '<div class="insp-section' + (assignerParties.length || assigneeParties.length ? '' : ' no-border') + '">';
  html += '<div class="triple-add party-link-add" data-node="' + escAttr(selectKey(policy)) + '">'
    + '<div class="triple-add-title">' + esc(T('Partij koppelen via odrl:assignerOf of odrl:assigneeOf', 'Link party via odrl:assignerOf or odrl:assigneeOf')) + '</div>'
    + '<div class="triple-add-row">'
    + '<select class="triple-add-pred" data-role="add-party-link-role" aria-label="' + escAttr(T('Partijrol', 'Party role')) + '">'
    + sortByLabel([ODRL.assignerOf, ODRL.assigneeOf], propertyLabel).map(p => '<option value="' + escAttr(compactIri(p.value)) + '">' + esc(propertyLabel(p)) + '</option>').join('')
    + '</select>'
    + '<select class="triple-add-value" data-role="add-party-link-party" aria-label="' + escAttr(T('Partij', 'Party')) + '">'
    + '<option value="" selected>' + esc(T('— kies partij —', '— choose party —')) + '</option>'
    + cands.map(t => '<option value="' + escAttr(compactIri(t.value)) + '">' + esc(disambiguatedLabel(t, candLabelCounts, referenceLabel)) + '</option>').join('')
    + '</select>'
    + '<button type="button" class="btn ghost small" data-action="add-party-policy-link" data-node="' + escAttr(selectKey(policy)) + '">' + icon('plus') + ' ' + esc(T('Koppelen', 'Link')) + '</button>'
    + '</div>';
  html += '</div>';
  return html;
}
function renderRuleInspector(rule) {
  const kind = ruleTypeOf(rule) || 'permission';
  const ai = getActionInfo(rule);
  const assignees = getRuleAssignees(rule);
  const activePolicyTerm = state.activePolicyIri ? nn(state.activePolicyIri) : null;
  const effectiveFunctions = getRuleEffectiveFunctions(rule, activePolicyTerm);
  const assigneeEntry = effectiveFunctions.find(e => e.pred.value === ODRL.assignee.value);
  const impliedAssignees = assigneeEntry ? assigneeEntry.values.filter(x => x.origin !== 'rule') : [];
  const targets = getRuleTargets(rule);
  const impliedTargets = getRuleEffectiveTargets(rule, activePolicyTerm).filter(e => e.origin !== 'rule');
  const effectiveActions = getEffectiveRuleActionTerms(rule, activePolicyTerm);
  const impliedActions = effectiveActions.filter(x => x.origin !== 'rule');
  const dims = getDimensions();
  const st = computeRuleStatus(rule);
  let html = '';
  html += '<div class="insp-section">' + renderLabelDefinitionFields(rule, { iriField: iriFieldHtml(rule) }) + renderSingleValueFieldsHtml(rule) + '</div>';

  html += '<div class="insp-section"><div class="field-grid">';
  const ruleTypeChoices = [
    ['permission', T('Toestemming', 'Permission')],
    ['prohibition', T('Verbod', 'Prohibition')],
    ['duty', T('Plicht', 'Duty')]
  ].sort((a, b) => compareLocalized(a[1], b[1]));
  html += '<div class="field"><label for="' + escAttr(keyFor('rule-type', rule)) + '">' + esc(T('Type regel', 'Rule type')) + '</label><select id="' + escAttr(keyFor('rule-type', rule)) + '" data-edit="rule-type" data-key="' + escAttr(keyFor('rule-type', rule)) + '" data-node="' + escAttr(selectKey(rule)) + '">'
    + ruleTypeChoices.map(([v, label]) => '<option value="' + escAttr(v) + '"' + (kind === v ? ' selected' : '') + '>' + esc(label) + '</option>').join('')
    + '</select></div>';

  html += '<div class="field"><label for="' + escAttr(keyFor('rule-assignee', rule)) + '">' + esc(T('Afnemer', 'Assignee')) + '</label>'
    + referenceSelectHtml(rule, ODRL.assignee.value, assignees[0] || null, keyFor('rule-assignee', rule), 'iri-single')
    + (impliedAssignees.length ? '<span class="help">' + esc(T('Ook impliciet via beleid of odrl:assigneeOf: ', 'Also implied via Policy or odrl:assigneeOf: ')) + impliedAssignees.map(x => readTermLink(x.term) + ' (' + esc(functionOriginMarker(x.origin)) + ')').join(', ') + '</span>' : '')
    + '</div>';

  const fallbackAction = effectiveActions.find(x => x.origin !== 'rule');
  const actionOptions = getActionOptions(ai.core || (fallbackAction ? fallbackAction.term : null));
  html += '<div class="field"><label for="' + escAttr(keyFor('rule-action', rule)) + '">' + esc(T('Actie', 'Action')) + '</label><select id="' + escAttr(keyFor('rule-action', rule)) + '" data-edit="rule-action" data-key="' + escAttr(keyFor('rule-action', rule)) + '" data-node="' + escAttr(selectKey(rule)) + '">'
    + actionOptions.map(o => '<option value="' + escAttr(o.value) + '"' + (o.selected ? ' selected' : '') + '>' + esc(o.label) + '</option>').join('')
    + '</select>'
    + (impliedActions.length ? '<span class="help">' + esc(T('Ook impliciet via beleid of overerving: ', 'Also implied via Policy or inheritance: ')) + impliedActions.map(x => readTermLink(x.term) + ' (' + esc(functionOriginMarker(x.origin)) + ')').join(', ') + '</span>' : '')
    + (ai.wrapper && isBlank(ai.wrapper) ? '<span class="help"><button type="button" class="btn ghost small" data-select="' + escAttr(selectKey(ai.wrapper)) + '">' + esc(T('Actie met verfijningen bewerken', 'Edit action with refinements')) + '</button></span>' : '')
    + '</div>';

  html += '<div class="field"><label for="' + escAttr(keyFor('rule-target', rule)) + '">' + esc(T('Doelobject', 'Target')) + '</label>'
    + referenceSelectHtml(rule, ODRL.target.value, targets[0] || null, keyFor('rule-target', rule), 'iri-single')
    + (impliedTargets.length ? '<span class="help">' + esc(T('Ook impliciet doelobject: ', 'Also implied Target: ')) + impliedTargets.map(e => readTermLink(e.term) + ' (' + esc(targetOriginMarker(e.origin)) + ')').join(', ') + '</span>' : '')
    + '</div>';
  html += '</div></div>';
  html += renderRelationAddForm(rule);
  html += renderFunctionAddForm(rule, [ODRL.assignee.value]);

  if (dims.length) {
    html += '<div class="insp-section"><div class="field-grid">';
    for (const dim of dims) {
      const dv = getDimensionValue(rule, dim.iri);
      const cands = getDimensionValueCandidates(dim.iri);
      if (dv.value && !cands.some(c => termKey(c) === termKey(dv.value))) cands.push(dv.value);
      cands.sort((a, b) => compareLocalized(labelFor(a), labelFor(b)));
      const currentVal = (dv.state === 'ok' && dv.value) ? compactIri(dv.value.value) : '';
      html += '<div class="field"><label for="' + escAttr(keyFor('dim', rule, dim.iri)) + '">' + esc(dim.label) + ' <span class="inline-code">(sh:order ' + (dim.order < 999 ? dim.order : '—') + ')</span></label>'
        + '<select id="' + escAttr(keyFor('dim', rule, dim.iri)) + '" data-edit="dimension" data-key="' + escAttr(keyFor('dim', rule, dim.iri)) + '" data-node="' + escAttr(selectKey(rule)) + '" data-dim="' + escAttr(dim.iri) + '">'
        + '<option value="">' + esc(T('— niet gegroepeerd op ', '— not grouped by ')) + esc(dim.label) + ' —</option>'
        + cands.map(c => '<option value="' + escAttr(compactIri(c.value)) + '"' + (currentVal === compactIri(c.value) ? ' selected' : '') + '>' + esc(labelFor(c)) + '</option>').join('')
        + '</select>';
      if (dv.state === 'ambiguous') html += '<span class="help" style="color:var(--warn)">' + esc(T('Deze regel heeft meer dan één refinement op ', 'This Rule has more than one refinement on ')) + esc(dim.label) + '.</span>';
      html += '</div>';
    }
    html += '</div></div>';
  }

  html += renderGenericPropertiesSection(rule);
  const conditions = getRuleConditions(rule);
  html += '<div class="insp-section"><h3>' + esc(T('Voorwaarden', 'Constraints')) + ' <span class="hint">' + conditions.length + '</span></h3>';
  if (!conditions.length) html += '<p class="insp-empty">' + esc(T('Geen voorwaarden op deze regel.', 'No Constraints on this Rule.')) + '</p>';
  else {
    html += '<div class="constraint-list">';
    const condLabelCounts = labelCounts(conditions, (c) => isNamed(c) ? labelFor(c) : (labelInfo(c).source === 'data' ? labelFor(c) : ''));
    for (const c of conditions) {
      const mk = markerOf(c);
      const nodeTerm = isNodeTerm(c);
      const condKey = selectKey(c);
      const isBlankCond = isBlank(c);
      const condLabel = isNamed(c) ? labelFor(c) : (labelInfo(c).source === 'data' ? labelFor(c) : '');
      const condCuri = (isNamed(c) && condLabel && condLabelCounts.get(condLabel) > 1) ? compactIri(c.value) : '';
      const condSuffix = (condCuri && condCuri !== condLabel) ? ' <span class="meta-text">(' + esc(condCuri) + ')</span>' : '';
      html += '<div class="constraint-item"><div class="constraint-item-row">';
      html += '<div class="constraint-line' + (nodeTerm && state.selectedIri === condKey ? ' selected' : '') + '"><span class="open">' + icon('chevron') + '</span><span class="body">'
        + (condLabel ? '<button type="button" class="term label" data-select="' + escAttr(condKey) + '">' + esc(condLabel) + '</button>' + condSuffix : '')
        + (mk ? ' ' + markerBadge(mk) : '') + ((condLabel || mk) ? '<br>' : '') + '<span class="value">' + constraintExpressionHtml(c, { quiet: true }) + '</span></span></div>';
      const editAction = isBlankCond ? 'blank-turtle-open' : 'edit-open';
      const editTitle = isBlankCond ? T('Turtle van voorwaarde bewerken', 'Edit Constraint Turtle') : T('Voorwaarde bewerken', 'Edit Constraint');
      html += '<button type="button" class="icon-btn" data-action="' + editAction + '" data-node="' + escAttr(condKey) + '" data-scope="constraint" title="' + escAttr(editTitle) + '" aria-label="' + escAttr(editTitle) + '">' + icon('edit') + '</button>';
      html += '<button type="button" class="icon-btn danger-icon" data-action="remove-constraint" data-rule="' + escAttr(rule.value) + '" data-constraint="' + escAttr(condKey) + '" title="' + escAttr(T('Voorwaarde verwijderen', 'Remove Constraint')) + '" aria-label="' + escAttr(T('Voorwaarde verwijderen', 'Remove Constraint')) + '">' + icon('x') + '</button>';
      html += '</div>';
      if (isBlankCond && state.blankTurtleNode === condKey) html += '<div class="constraint-turtle">' + renderBlankTurtleEditorHtml() + '</div>';
      html += '</div>';
    }
    html += '</div>';
  }
  html += '<div class="insp-actions row"><button type="button" class="btn ghost" data-action="add-constraint" data-rule="' + escAttr(rule.value) + '">' + icon('plus') + ' ' + esc(T('Voorwaarde', 'Constraint')) + '</button>'
    + '<button type="button" class="btn ghost" data-action="add-logical-constraint" data-rule="' + escAttr(rule.value) + '">' + icon('plus') + ' ' + esc(T('Logische voorwaarde', 'Logical Constraint')) + '</button></div>';
  html += '</div>';

  html += renderReferencesSection(rule);

  html += '<div class="insp-section no-border"><div class="insp-actions row">'
    + '<button type="button" class="btn ghost" data-action="add-constraint" data-rule="' + escAttr(rule.value) + '">' + icon('plus') + ' ' + esc(T('Voorwaarde', 'Constraint')) + '</button>'
    + '<button type="button" class="btn ghost" data-action="add-logical-constraint" data-rule="' + escAttr(rule.value) + '">' + icon('plus') + ' ' + esc(T('Logische voorwaarde', 'Logical Constraint')) + '</button>'
    + '<button type="button" class="btn danger" data-action="delete-rule" data-rule="' + escAttr(rule.value) + '">' + esc(T('Regel loskoppelen van dit beleid', 'Unlink Rule from this Policy')) + '</button>'
    + '</div></div>';

  html += '<div class="insp-section"><h3>' + esc(T('Realisatie', 'Realisation')) + ' <span class="hint">' + esc(T('berekend', 'computed')) + '</span></h3>';
  if (st) {
    html += '<div class="status-summary" style="margin-bottom:12px">' + statusBadgeForRule(st.status) + '</div>';
    if (st.exempt) {
      html += '<p class="insp-note">' + esc(T('Deze regel draagt de marker ', 'This Rule carries the marker ')) + (st.marker === 'technical' ? '<strong>' + esc(T('technische maatregel', 'Technical measure')) + '</strong>' : '<strong>' + esc(T('organisatorische maatregel', 'Organisational measure')) + '</strong>') + esc(T('. Een gemarkeerde regel is als geheel geborgd en heeft daarom geen realisatiestatus; haar voorwaarden tellen evenmin mee.', '. A marked Rule is secured as a whole and therefore has no realisation status; its Constraints do not count either.')) + '</p>';
    } else if (st.status === 'na') {
      html += '<p class="insp-note">' + esc(T('Deze regel heeft geen ', 'This Rule has no ')) + '<span class="mono">odrl:uid</span>' + esc(T('. Daardoor kan een realisatie-link niet naar de regel zelf wijzen en is er geen status te berekenen.', '. Therefore a realisation link cannot point to the Rule itself and no status can be calculated.')) + '</p>';
    } else {
      html += '<div class="status-summary">';
      const sources = realisationSourcesFor(rule);
      html += '<div class="status-line ' + (st.ruleRealized ? 'realized' : 'unrealized') + '"><span><strong>' + esc(T('Regel zelf:', 'Rule itself:')) + '</strong> ' + (st.ruleRealized ? esc(T('gerealiseerd door ', 'realised by ')) : esc(T('nog niet gerealiseerd', 'not yet realised'))) + (sources.length ? sources.map(s => termLink(s)).join(', ') : '') + '</span></div>';
      for (const d of st.details) {
        html += '<div class="status-line ' + (d.realized ? 'realized' : 'unrealized') + '"><span>' + termLink(d.node) + ': ' + esc(d.realized ? T('gedekt', 'covered') : T('niet gedekt', 'not covered')) + '</span></div>';
      }
      html += '</div>';
      html += '<p class="insp-note" style="margin-top:10px">' + esc(T('Status = volledig als de regel zelf én alle meetellende benoemde voorwaarden gedekt zijn; deels als één van beide; niet als geen van beide. Anonieme voorwaarden en voorwaarden met een marker tellen niet mee.', 'Status = full when the Rule itself and all counting named Constraints are covered; partial when one of both is covered; none when neither is. Blank node Constraints and Constraints with a marker do not count.')) + '</p>';
    }
  }
  html += '<div class="field-row" style="margin-top:8px">';
  html += '<div class="field inline"><label for="' + escAttr(keyFor('marker-tech', rule)) + '">' + esc(T('Markeer als technische maatregel', 'Mark as Technical measure')) + '</label><input id="' + escAttr(keyFor('marker-tech', rule)) + '" type="checkbox" data-edit="marker" data-key="' + escAttr(keyFor('marker-tech', rule)) + '" data-node="' + escAttr(selectKey(rule)) + '" data-marker="technical"' + (hasType(rule, DPV_TECH) ? ' checked' : '') + '></div>';
  html += '<div class="field inline"><label for="' + escAttr(keyFor('marker-org', rule)) + '">' + esc(T('Markeer als organisatorische maatregel', 'Mark as Organisational measure')) + '</label><input id="' + escAttr(keyFor('marker-org', rule)) + '" type="checkbox" data-edit="marker" data-key="' + escAttr(keyFor('marker-org', rule)) + '" data-node="' + escAttr(selectKey(rule)) + '" data-marker="organisational"' + (hasType(rule, DPV_ORG) ? ' checked' : '') + '></div>';
  html += '</div>';
  html += '</div>';
  return html;
}

function getActionOptions(current) {
  const map = new Map();
  for (const a of ALL_ACTION_TERMS) map.set(a.value, { value: compactIri(a.value), label: labelFor(a) + ' (' + compactIri(a.value) + ')' });
  for (const s of subjects(RDF_TYPE, ODRL.Action)) if (isNamed(s)) map.set(s.value, { value: compactIri(s.value), label: labelFor(s) });
  if (current && isNamed(current) && !map.has(current.value)) map.set(current.value, { value: compactIri(current.value), label: labelFor(current) });
  const curVal = current && isNamed(current) ? compactIri(current.value) : compactIri(ODRL.use.value);
  return sortByLabel(disambiguateOptionLabels([...map.values()].map(o => ({ value: o.value, label: o.label, selected: o.value === curVal }))), o => o.label);
}

/* ---- Constraint inspector ---- */
function renderConstraintInspector(c) {
  const logical = isLogicalConstraint(c);
  const parents = rulesReferencingCondition(c);
  let html = '';
  html += '<div class="insp-section"><h3>' + esc(T('Voorwaarde', 'Constraint')) + '</h3>' + renderLabelDefinitionFields(c, { iriField: iriFieldHtml(c) }) + renderSingleValueFieldsHtml(c) + '</div>';

  if (logical) {
    const pred = logicalPredicateOf(c);
    const predTerm = pred || ODRL.and;
    const opKey = keyFor('logical-op', c);
    html += '<div class="insp-section"><h3>' + esc(T('Logische voorwaarde', 'Logical Constraint')) + '</h3>';
    html += '<div class="field"><label for="' + escAttr(opKey) + '">' + esc(T('Logische operator', 'Logical operator')) + '</label><select id="' + escAttr(opKey) + '" data-edit="logical-operator" data-key="' + escAttr(opKey) + '" data-node="' + escAttr(selectKey(c)) + '">'
      + sortByLabel(LOGICAL_PREDS.map(p => {
        const ll = LOGICAL_LABEL[p.value];
        return { term: p, label: ll ? T(ll.nl, ll.en) : labelFor(p) };
      }), x => x.label).map(x => '<option value="' + escAttr(compactIri(x.term.value)) + '"' + (x.term.value === predTerm.value ? ' selected' : '') + '>' + esc(x.label) + '</option>').join('')
      + '</select></div>';
    html += '<div class="explain-box"><div class="explain-label">' + esc(T('Uitdrukking', 'Expression')) + '</div>' + constraintExpressionHtml(c, { quiet: true }) + '</div>';
    const members = logicalOperandsOf(c);
    if (members.length) {
      html += '<div class="constraint-list" style="margin-top:10px">';
      for (const m of members) {
        const mKey = isNodeTerm(m) ? selectKey(m) : '';
        html += '<div class="constraint-item"><div class="constraint-item-row">'
          + '<button type="button" class="constraint-line"' + (mKey ? ' data-select="' + escAttr(mKey) + '"' : ' disabled') + '><span class="open">' + icon('chevron') + '</span><span class="body"><span class="value">' + constraintExpressionHtml(m, { quiet: true }) + '</span></span></button>'
          + (mKey ? '<button type="button" class="icon-btn danger-icon" data-action="remove-logical-operand" data-node="' + escAttr(selectKey(c)) + '" data-operand="' + escAttr(mKey) + '" title="' + escAttr(T('Operand verwijderen', 'Remove operand')) + '" aria-label="' + escAttr(T('Operand verwijderen', 'Remove operand')) + '">' + icon('x') + '</button>' : '')
          + '</div></div>';
      }
      html += '</div>';
    } else {
      html += '<p class="insp-empty">' + esc(T('Nog geen operanden.', 'No operands yet.')) + '</p>';
    }
    const curKeys = new Set(members.map(termKey));
    const cands = getNamedNodes().filter(t => isNamed(t) && !sameTerm(t, c) && !curKeys.has(termKey(t)) && (isConstraintNode(t) || isLogicalConstraint(t) || termIsA(t, ODRL.Constraint) || termIsA(t, ODRL.LogicalConstraint)))
      .sort((a, b) => compareLocalized(referenceLabel(a), referenceLabel(b)));
    const candLabelCounts = labelCounts(cands, referenceLabel);
    html += '<div class="triple-add logical-add" data-node="' + escAttr(selectKey(c)) + '">'
      + '<div class="triple-add-title">' + esc(T('Operand toevoegen', 'Add operand')) + '</div>'
      + '<div class="triple-add-row">'
      + '<select class="triple-add-value" data-role="logical-operand-value" aria-label="' + escAttr(T('Bestaande voorwaarde', 'Existing Constraint')) + '">'
      + '<option value="" selected>' + esc(T('— kies bestaande voorwaarde —', '— choose existing Constraint —')) + '</option>'
      + cands.map(t => '<option value="' + escAttr(compactIri(t.value)) + '">' + esc(disambiguatedLabel(t, candLabelCounts, referenceLabel)) + '</option>').join('')
      + '</select>'
      + '<button type="button" class="btn ghost small" data-action="add-logical-operand" data-node="' + escAttr(selectKey(c)) + '">' + esc(T('Toevoegen', 'Add')) + '</button>'
      + '</div>'
      + '<div class="insp-actions row">'
      + '<button type="button" class="btn ghost small" data-action="new-logical-operand" data-node="' + escAttr(selectKey(c)) + '">' + icon('plus') + ' ' + esc(T('Nieuwe voorwaarde', 'New Constraint')) + '</button>'
      + '<button type="button" class="btn ghost small" data-action="new-nested-logical" data-node="' + escAttr(selectKey(c)) + '">' + icon('plus') + ' ' + esc(T('Geneste logische voorwaarde', 'Nested logical Constraint')) + '</button>'
      + '</div>'
      + '</div>';
    html += '</div>';
  } else {
    const lo = objectFirst(c, ODRL.leftOperand);
    const op = objectFirst(c, ODRL.operator);
    const ros = objects(c, ODRL.rightOperand);
    const ro = ros[0] || null;
    html += '<div class="insp-section"><h3>' + esc(T('Linker operand en operator', 'Left operand and operator')) + '</h3>';
    const opOptions = getOperatorOptions(op);
    html += '<div class="field-row">';
    html += '<div class="field"><label for="' + escAttr(keyFor('constraint-left', c)) + '">' + esc(T('Linker operand', 'Left operand')) + '</label>'
      + referenceSelectHtml(c, ODRL.leftOperand.value, lo && isNamed(lo) ? lo : null, keyFor('constraint-left', c), 'constraint-left', { noneOption: false }) + '</div>';
    html += '<div class="field"><label for="' + escAttr(keyFor('constraint-op', c)) + '">' + esc(T('Operator', 'Operator')) + '</label><select id="' + escAttr(keyFor('constraint-op', c)) + '" data-edit="constraint-operator" data-key="' + escAttr(keyFor('constraint-op', c)) + '" data-node="' + escAttr(selectKey(c)) + '">'
      + opOptions.map(o => '<option value="' + escAttr(o.value) + '"' + (o.selected ? ' selected' : '') + '>' + esc(o.label) + '</option>').join('') + '</select></div>';
    html += '</div>';
    if (lo && isNamed(lo)) html += renderTermExplanation(lo);

    html += '<div class="field"><label>' + esc(T('Rechter operand', 'Right operand')) + '</label>';
    if (ro && isRdfList(ro)) {
      const items = listItems(ro).map(x => isNamed(x) ? compactIri(x.value) : (isLiteral(x) ? x.value : String(x.value))).join('\n');
      html += '<textarea aria-label="' + escAttr(T('Rechter operand', 'Right operand')) + '" data-edit="constraint-right-list" data-key="' + escAttr(keyFor('constraint-right', c)) + '" data-node="' + escAttr(selectKey(c)) + '">' + esc(items) + '</textarea><span class="help">' + esc(T('Eén waarde per regel. De editor maakt er een RDF-lijst van.', 'One value per line. The editor creates an RDF list from it.')) + '</span>';
    } else if (ro && isNamed(ro)) {
      html += referenceSelectHtml(c, ODRL.rightOperand.value, ro, keyFor('constraint-right', c), 'constraint-right-named', { noneOption: false });
      html += '<span class="help">' + esc(T('De waarde is een IRI. Kies een begrip uit de graaf.', 'The value is an IRI. Choose a concept from the graph.')) + '</span>';
    } else if (ro && isLiteral(ro)) {
      const dt = ro.datatype ? ro.datatype.value : '';
      html += '<div class="field-row">'
        + '<input type="text" aria-label="' + escAttr(T('Rechter operand', 'Right operand')) + '" data-edit="constraint-right-literal" data-key="' + escAttr(keyFor('constraint-right-text', c)) + '" data-node="' + escAttr(selectKey(c)) + '" value="' + escAttr(ro.value) + '">'
        + '<select aria-label="Datatype" data-edit="constraint-right-datatype" data-key="' + escAttr(keyFor('constraint-right-dt', c)) + '" data-node="' + escAttr(selectKey(c)) + '">'
        + datatypeOptions(dt) + '</select></div>';
      if (ros.length > 1) html += '<span class="help">' + esc(T('Deze voorwaarde heeft ' + ros.length + ' waarden; de eigenschappen bewerkt de eerste.', 'This Constraint has ' + ros.length + ' values; Properties edits the first.')) + '</span>';
    } else {
      html += '<input type="text" aria-label="' + escAttr(T('Rechter operand', 'Right operand')) + '" data-edit="constraint-right-literal" data-key="' + escAttr(keyFor('constraint-right-text', c)) + '" data-node="' + escAttr(selectKey(c)) + '" value="" placeholder="' + escAttr(T('Waarde', 'Value')) + '"><span class="help">' + esc(T('Er is nog geen waarde; typ een tekstwaarde in.', 'There is no value yet; enter a text value.')) + '</span>';
    }
    html += '</div>';
    if (lo && isNamed(lo)) {
      const lop = divideDefinitionBlock(lo);
      if (lop) html += lop;
    }
    html += '</div>';
  }

  html += '<div class="insp-section"><h3>' + esc(T('Uitdrukking', 'Expression')) + '</h3><div class="explain-box">' + constraintExpressionHtml(c, { quiet: true }) + '</div></div>';

  html += '<div class="insp-section"><h3>' + esc(T('Realisatie en markers', 'Realisation and markers')) + '</h3>';
  const mk = markerOf(c);
  html += '<div class="field-row">';
  html += '<div class="field inline"><label for="' + escAttr(keyFor('marker-tech', c)) + '">' + esc(T('Technische maatregel', 'Technical measure')) + '</label><input id="' + escAttr(keyFor('marker-tech', c)) + '" type="checkbox" data-edit="marker" data-key="' + escAttr(keyFor('marker-tech', c)) + '" data-node="' + escAttr(selectKey(c)) + '" data-marker="technical"' + (mk === 'technical' ? ' checked' : '') + '></div>';
  html += '<div class="field inline"><label for="' + escAttr(keyFor('marker-org', c)) + '">' + esc(T('Organisatorische maatregel', 'Organisational measure')) + '</label><input id="' + escAttr(keyFor('marker-org', c)) + '" type="checkbox" data-edit="marker" data-key="' + escAttr(keyFor('marker-org', c)) + '" data-node="' + escAttr(selectKey(c)) + '" data-marker="organisational"' + (mk === 'organisational' ? ' checked' : '') + '></div>';
  html += '</div>';
  const sources = realisationSourcesFor(c).filter(s => s.value !== c.value);
  const targets = realisationTargetsFrom(c);
  html += '<div class="prop-list">';
  html += '<div class="prop-row"><span class="p">' + esc(T('Gedekt door', 'Covered by')) + '</span><span class="v">' + (sources.length ? sources.map(s => termLink(s)).join(', ') : '<span class="form-empty-value">' + esc(T('nog niets', 'nothing yet')) + '</span>') + '</span></div>';
  if (targets.length) html += '<div class="prop-row"><span class="p">' + esc(T('Realiseert', 'Realises')) + '</span><span class="v">' + targets.map(s => termLink(s)).join(', ') + '</span></div>';
  html += '</div>';
  if (mk === 'technical') html += '<p class="insp-note" style="margin-top:8px">' + esc(T('Deze voorwaarde is de technische maatregel zelf: zij delegeert naar wat achter haar rightOperand staat en draagt de realisatie-links. Zij telt niet mee in de status.', 'This Constraint is the Technical measure itself: it delegates to what is behind its rightOperand and carries the realisation links. It does not count towards the status.')) + '</p>';
  if (mk === 'organisational') html += '<p class="insp-note" style="margin-top:8px">' + esc(T('Deze voorwaarde is buiten de techniek geborgd. Zij blijft volledig zichtbaar en geldt onverkort, maar telt niet mee in de status.', 'This Constraint is secured outside technology. It remains fully visible and applies in full, but does not count towards the status.')) + '</p>';
  html += '</div>';

  if (parents.length) {
    html += '<div class="insp-section"><h3>' + esc(T('Bij regel', 'In Rule')) + '</h3>';
    html += '<div class="constraint-list">';
    for (const pr of parents) html += '<button type="button" class="constraint-line" data-select="' + escAttr(isNamed(pr) ? pr.value : '') + '"><span class="open">' + icon('chevron') + '</span><span class="body">' + esc(labelFor(pr)) + '</span></button>';
    html += '</div>';
    const firstRule = parents.find(isNamed);
    if (firstRule) html += '<div class="insp-actions"><button type="button" class="btn danger" data-action="remove-constraint" data-rule="' + escAttr(firstRule.value) + '" data-constraint="' + escAttr(selectKey(c)) + '">' + esc(T('Voorwaarde verwijderen uit regel', 'Remove Constraint from Rule')) + '</button></div>';
    html += '</div>';
  }
  return html;
}
function divideDefinitionBlock(node) {
  // reserved: currently unused helper to keep constraint inspector compact
  return '';
}
function rulesReferencingCondition(c) {
  if (!isNodeTerm(c)) return [];
  const out = [];
  const seen = new Set();
  for (const qd of q(null, ODRL.constraint, c)) {
    if (isNodeTerm(qd.subject) && isRuleNode(qd.subject)) {
      const k = termKey(qd.subject);
      if (!seen.has(k)) { seen.add(k); out.push(qd.subject); }
    }
  }
  for (const qd of q(null, ODRL.refinement, c)) {
    const s = qd.subject;
    if (isNodeTerm(s) && isRuleNode(s)) {
      const k = termKey(s);
      if (!seen.has(k)) { seen.add(k); out.push(s); }
    } else if (isBlank(s)) {
      // action wrapper: find rule with action s
      for (const rq of q(null, ODRL.action, s)) {
        if (isNodeTerm(rq.subject) && isRuleNode(rq.subject)) {
          const k = termKey(rq.subject);
          if (!seen.has(k)) { seen.add(k); out.push(rq.subject); }
        }
      }
    } else if (isNodeTerm(s) && (hasType(s, ODRL.PartyCollection) || hasType(s, ODRL.AssetCollection) || termIsA(s, ODRL.PartyCollection) || termIsA(s, ODRL.AssetCollection))) {
      // finds rules via function or relation sub-properties (direct on Rules or shared on Policies)
      let linkQuads = q(null, ODRL.assignee, s);
      for (const pred of getFunctionPredicates()) linkQuads = linkQuads.concat(q(null, pred, s));
      for (const pred of getRelationPredicates()) linkQuads = linkQuads.concat(q(null, pred, s));
      for (const rq of linkQuads) {
        if (isNodeTerm(rq.subject) && isRuleNode(rq.subject)) {
          const k = termKey(rq.subject);
          if (!seen.has(k)) { seen.add(k); out.push(rq.subject); }
        }
      }
      const policySeeds = [];
      for (const pred of getFunctionPredicates()) policySeeds.push(...subjects(pred, s));
      for (const pred of getRelationPredicates()) policySeeds.push(...subjects(pred, s));
      policySeeds.push(...subjects(ODRL.assigneeOf, s));
      policySeeds.push(...subjects(ODRL.assignerOf, s));
      for (const pol of getAssetHasPolicyPolicies(s)) policySeeds.push(pol);
      const seenPol = new Set();
      for (const pol of policySeeds) {
        if (!isNodeTerm(pol) || seenPol.has(termKey(pol))) continue;
        seenPol.add(termKey(pol));
        if (!isPolicyNode(pol) && !termIsA(pol, ODRL.Policy)) continue;
        for (const item of getRuleLinks(pol)) {
          const r = item.rule;
          if (isNodeTerm(r) && isRuleNode(r)) {
            const k = termKey(r);
            if (!seen.has(k)) { seen.add(k); out.push(r); }
          }
        }
      }
    }
  }
  return out;
}
function getOperatorOptions(current) {
  const map = new Map();
  for (const [local, nlLabel, enLabel] of ODRL_OPERATORS) {
    const iri = P_NS.odrl + local;
    map.set(iri, { value: 'odrl:' + local, label: T(nlLabel, enLabel) + ' (' + local + ')' });
  }
  for (const s of subjects(RDF_TYPE, ODRL.Operator)) if (isNamed(s)) map.set(s.value, { value: compactIri(s.value), label: labelFor(s) });
  if (current && isNamed(current) && !map.has(current.value)) map.set(current.value, { value: compactIri(current.value), label: labelFor(current) });
  const curVal = current && isNamed(current) ? compactIri(current.value) : null;
  return sortByLabel(disambiguateOptionLabels([...map.values()].map(o => ({ value: o.value, label: o.label, selected: curVal === o.value }))), o => o.label);
}
function datatypeOptions(current) {
  const opts = [
    [P_NS.xsd + 'string', T('tekst', 'string')], [P_NS.xsd + 'integer', T('geheel getal', 'integer')], [P_NS.xsd + 'decimal', T('decimaal', 'decimal')],
    [P_NS.xsd + 'boolean', T('waar/onwaar', 'boolean')], [P_NS.xsd + 'date', T('datum', 'date')], [P_NS.xsd + 'dateTime', T('datum en tijd', 'dateTime')],
    [P_NS.xsd + 'duration', T('duur', 'duration')]
  ];
  return opts.map(([iri, label]) => ({ iri, label })).sort((a, b) => compareLocalized(a.label, b.label))
    .map(({ iri, label }) => '<option value="' + escAttr(iri) + '"' + (current === iri ? ' selected' : '') + '>' + esc(label) + '</option>').join('');
}

/* ---- Generic node inspector ---- */
function isPartyNode(node) {
  return hasType(node, ODRL.Party) || termIsA(node, ODRL.Party);
}
function partyHasOrganization(node) {
  if (!isNamed(node)) return false;
  if (node.value.startsWith('https://identifier.overheid.nl/tooi/id/')) return true;
  const li = labelInfo(node);
  return (li.source === 'data' || li.source === 'bundle') && !!(li.text && li.text.trim());
}
function renderNodeInspector(node) {
  const di = definitionInfo(node);
  const dataLabel = getLabelInData(node, state.lang);
  const dataDef = getDefinitionInData(node, state.lang);
  const draftHere = !!(state.createDraft && state.createDraft.iri === node.value);
  let html = '';
  html += '<div class="insp-section">';
  html += renderLabelDefinitionFields(node, { iriField: iriFieldHtml(node) });
  html += renderSingleValueFieldsHtml(node);
  if (di.source === 'bundle' || (di.text && !dataDef)) html += '<div class="explain-box"><div class="explain-label">' + esc(T('Uitleg', 'Definition')) + '</div>' + esc(di.text) + (di.source === 'bundle' ? '<div class="origin">' + esc(T('Standaardlabelbundel ODRL-kerntermen', 'Default label bundle ODRL core terms')) + '</div>' : '') + '</div>';
  else if (!di.text && !draftHere) html += '<p class="insp-note">' + esc(T('Nog geen definitie in de geladen graaf.', 'No definition in the loaded graph yet.')) + '</p>';
  html += '</div>';

  if (isNamed(node) && isPartyNode(node) && !partyHasOrganization(node)) {
    html += '<div class="insp-section"><div class="insp-actions"><button type="button" class="btn ghost" data-action="tooi-search-open" data-node="' + escAttr(selectKey(node)) + '">' + icon('search') + ' ' + esc(T('Organisatie zoeken', 'Search organization')) + '</button></div></div>';
  }

  const shape = findFormShape(node);
  if (shape) html += '<div class="insp-section"><h3>' + esc(T('Domeinvorm', 'Domain form')) + ' <span class="hint">' + esc(shortClassLabel(shape).full) + '</span></h3>' + renderDomainForm(node, shape) + '</div>';

  if (isCollectionNode(node)) {
    html += '<div class="insp-section"><h3>' + esc(T('Collectiehiërarchie', 'Collection hierarchy')) + '</h3>';
    const childrenHtml = renderCollectionChildren(node);
    html += childrenHtml || '<p class="insp-empty">' + esc(T('Geen leden met odrl:partOf.', 'No members with odrl:partOf.')) + '</p>';
    html += '</div>';
  }
  return html;
}

/* ---- Alles bewerken: generieke RDF-eigenschappen en objectbeheer ---- */

function allPredicatesForDatalist() {
  const map = new Map();
  const add = (t) => {
    if (!isNamed(t)) return;
    if (!map.has(t.value)) map.set(t.value, t);
  };
  for (const qd of state.store.getQuads()) add(qd.predicate);
  const common = [
    RDF_TYPE, RDFS_LABEL, RDFS_COMMENT, RDFS_SUBCLASS, SKOS_PREF, SKOS_ALT, SKOS_DEF,
    DCT_TITLE, DCT_DESC, DCT_ISSUED, DCT_FORMAT, DCT_IDENTIFIER, DCT_SOURCE, DCAT_DOWNLOAD,
    PROV_DERIVED, PROV_SPECIALIZATION, PROV_REVISION, PROV_ENTITY, SCHEMA_VALID_FROM, SCHEMA_VALID_THROUGH,
    ODRL.uid, ODRL.profile, ODRL.target, ODRL.output, ODRL.assigner, ODRL.assignee, ODRL.function,
    ODRL.assignerOf, ODRL.assigneeOf, ODRL.permission, ODRL.prohibition,
    ODRL.obligation, ODRL.duty, ODRL.action, ODRL.constraint, ODRL.refinement, ODRL.leftOperand,
    ODRL.operator, ODRL.rightOperand, ODRL.rightOperandReference, ODRL.unit, ODRL.dataType, ODRL.status,
    ODRL.source, ODRL.partOf, ODRL.inheritFrom, ODRL.hasPolicy, ODRL.conflict,
    ODRL.failure, ODRL.consequence, ODRL.remedy, ODRL.includedIn, ODRL.implies,
    ODRL.and, ODRL.or, ODRL.xone, ODRL.andSequence, ODRL.operand,
    ...ODRL_FUNCTION_ROLES,
    SH_TARGET_CLASS, SH_PROPERTY, SH_PATH, SH_NAME, SH_ORDER, SH_GROUP, DASH_VIEWER, DASH_PROPERTY_ROLE,
    DPV_TECH, DPV_ORG, QB_DIMENSION
  ];
  for (const p of common) add(p);
  return sortByLabel([...map.values()], propertyLabel);
}

function tripleTypeOptions(currentType) {
  const opts = [
    ['iri', 'IRI'], ['literal', T('tekst', 'string')], ['lang', T('taaltekst', 'language string')], ['integer', T('geheel getal', 'integer')],
    ['decimal', T('decimaal', 'decimal')], ['boolean', T('waar/onwaar', 'boolean')], ['date', T('datum', 'date')], ['dateTime', T('datum en tijd', 'dateTime')],
    ['duration', T('duur', 'duration')]
  ];
  if (currentType === 'blank') opts.unshift(['blank', T('anonieme knoop', 'blank node')]);
  else if (currentType && currentType.startsWith('dt:')) opts.push([currentType, compactIri(currentType.slice(3))]);
  opts.sort((a, b) => compareLocalized(a[1], b[1]));
  return opts.map(([v, label]) => '<option value="' + escAttr(v) + '"' + (v === currentType ? ' selected' : '') + '>' + esc(label) + '</option>').join('');
}

function renderTripleRow(node, qd) {
  const spec = termSpecFromTerm(qd.object);
  const longText = isLongTextPredicate(qd.predicate);
  const nodeKey = selectKey(node);
  const oldHash = termKey(qd.subject) + '|' + qd.predicate.value + '|' + spec.type + '|' + spec.value + '|' + spec.lang + '|' + spec.dt;
  const baseKey = 'triple|' + oldHash;
  const rowAttr = ' data-subject="' + escAttr(nodeKey) + '" data-old-pred="' + escAttr(qd.predicate.value) + '" data-old-type="' + escAttr(spec.type) + '" data-old-value="' + escAttr(spec.value) + '" data-old-lang="' + escAttr(spec.lang) + '" data-old-dt="' + escAttr(spec.dt) + '"';
  let html = '<div class="triple-row' + (longText ? ' triple-row-memo' : '') + '" data-key="' + escAttr(baseKey) + '"' + rowAttr + '>';
  html += '<span class="triple-pred" title="' + escAttr(qd.predicate.value) + '">' + esc(propertyLabel(qd.predicate)) + '</span>';
  if (spec.type === 'blank') {
    html += '<span class="triple-blank"><button type="button" class="term mono" data-select="' + escAttr('_:' + spec.value) + '" title="' + escAttr(T('Open anonieme knoop', 'Open blank node')) + '">_:' + esc(spec.value) + '</button></span>';
  } else {
    if (isLongTextPredicate(qd.predicate)) {
      html += '<textarea class="triple-value triple-memo" rows="2" data-edit="triple" data-role="value" data-key="' + escAttr(baseKey + '|value') + '" aria-label="' + escAttr(T('Waarde', 'Value')) + '">' + esc(spec.value) + '</textarea>';
    } else {
      html += '<input class="triple-value" type="text" data-edit="triple" data-role="value" data-key="' + escAttr(baseKey + '|value') + '" value="' + escAttr(spec.value) + '" aria-label="' + escAttr(T('Waarde', 'Value')) + '">';
    }
    if (spec.type === 'lang') html += '<input class="triple-lang" type="text" data-edit="triple" data-role="lang" data-key="' + escAttr(baseKey + '|lang') + '" value="' + escAttr(spec.lang || state.lang) + '" placeholder="' + escAttr(T('taal', 'language')) + '" aria-label="' + escAttr(T('Taal', 'Language')) + '" title="' + escAttr(T('Taaltag (bijv. nl of en)', 'Language tag (e.g. nl or en)')) + '">';
  }
  const openBtn = isNamed(qd.object) ? '<button type="button" class="icon-btn" data-select="' + escAttr(qd.object.value) + '" title="' + escAttr(T('Open dit object', 'Open this object')) + '" aria-label="' + escAttr(T('Open dit object', 'Open this object')) + '">' + icon('arrow') + '</button>' : '';
  html += openBtn;
  html += '<button type="button" class="icon-btn danger-icon" data-action="delete-triple" title="' + escAttr(T('Deze eigenschap verwijderen', 'Remove this property')) + '" aria-label="' + escAttr(T('Deze eigenschap verwijderen', 'Remove this property')) + '">' + icon('x') + '</button>';
  html += '</div>';
  return html;
}

function referenceLabel(term) {
  if (!isNamed(term)) return '';
  const li = labelInfo(term, { preferTitle: isPolicyNode(term) });
  return li.source === 'none' ? humanizeLocalName(term.value) : li.text;
}

function referenceRangeTypes(predIri) {
  const out = new Set();
  const predKey = nn(predIri).value;
  for (const shape of getFormShapes()) {
    for (const f of shape.fields) {
      if (!f.path || !isNamed(f.path) || f.path.value !== predKey) continue;
      for (const c of (f.classes || [])) if (isNamed(c)) out.add(c.value);
    }
  }
  const predTerm = nn(predIri);
  for (const rangePred of [n('rdfs', 'range'), n('schema', 'rangeIncludes')]) {
    for (const o of objects(predTerm, rangePred)) if (isNamed(o)) out.add(o.value);
  }
  if (!out.size) {
    for (const qd of q(null, predTerm, null)) {
      if (!isNamed(qd.object)) continue;
      for (const t of typesOf(qd.object).filter(isNamed)) out.add(t.value);
    }
  }
  return out;
}

function referenceCandidates(predIri, currentTerm, subjectNode) {
  const named = getNamedNodes().filter(isNamed);
  const map = new Map();
  const add = (t) => { if (isNamed(t)) map.set(t.value, t); };
  const addTypes = (types) => {
    const wanted = types.filter(Boolean);
    if (!wanted.length) return;
    for (const t of named) {
      const sup = typeClosure(typesOf(t).filter(isNamed));
      if (wanted.some(tp => sup.has(tp.value))) add(t);
    }
  };
  const addUsage = (preds) => { for (const pred of preds) for (const qd of q(null, pred, null)) if (isNamed(qd.object)) add(qd.object); };
  const addPolicies = () => { for (const t of named) if (isPolicyNode(t)) add(t); };
  const addActions = () => {
    addTypes([ODRL.Action]);
    addUsage([ODRL.action]);
    for (const a of ALL_ACTION_TERMS) add(a);
  };
  const partyPreds = [ODRL.assigner, ODRL.assignee, n('dct', 'publisher'), n('dct', 'creator'), n('dct', 'contributor'), n('dct', 'rightsHolder')];
  const localPart = String(predIri).split(/[\/#]/).pop() || '';
  const localLower = localPart.toLowerCase();
  const range = referenceRangeTypes(predIri);
  if (range.size) {
    addTypes([...range].map(nn));
    addUsage([nn(predIri)]);
    if (range.has(ODRL.Action.value)) { for (const a of ALL_ACTION_TERMS) add(a); addUsage([ODRL.action]); }
    if (range.has(ODRL.LeftOperand.value)) for (const a of ODRL_LEFT_OPERANDS) add(a);
    if (range.has(ODRL.Operator.value)) for (const o of ODRL_OPERATOR_IRIS) add(o);
    if (range.has(ODRL.Party.value) || range.has(ODRL.PartyCollection.value)) addUsage(partyPreds);
  } else if (partyPreds.some(p => p.value === predIri) || isFunctionPredicate(nn(predIri)) || predIri === n('prov', 'wasAttributedTo').value || predIri === n('prov', 'actedOnBehalfOf').value || predIri === n('prov', 'wasAssociatedWith').value) {
    addTypes([ODRL.Party, ODRL.PartyCollection, n('foaf', 'Agent'), n('org', 'Organization')]);
    addUsage(partyPreds.concat(getFunctionPredicates()));
  } else if (predIri === ODRL.target.value || isRelationPredicate(nn(predIri))) {
    addTypes([ODRL.Asset, ODRL.AssetCollection]);
    addUsage(getRelationPredicates());
  } else if (predIri === ODRL.action.value) {
    addActions();
  } else if (predIri === ODRL.implies.value) {
    addActions();
  } else if (predIri === ODRL.consequence.value || predIri === ODRL.remedy.value || predIri === ODRL.duty.value) {
    addTypes([ODRL.Duty, ODRL.Rule]);
    addUsage([ODRL.duty, ODRL.obligation, ODRL.consequence, ODRL.remedy]);
  } else if (predIri === ODRL.leftOperand.value) {
    addTypes([ODRL.LeftOperand]);
    addUsage([ODRL.leftOperand]);
    for (const a of ODRL_LEFT_OPERANDS) add(a);
  } else if (predIri === ODRL.operator.value) {
    addTypes([ODRL.Operator]);
    addUsage([ODRL.operator]);
    for (const o of ODRL_OPERATOR_IRIS) add(o);
  } else if (predIri === ODRL.profile.value) {
    addTypes([ODRL.Profile]);
    addUsage([ODRL.profile]);
    for (const t of named) if (/profiel|profile/i.test(t.value)) add(t);
  } else if (predIri === ODRL.conflict.value) {
    for (const t of [ODRL.perm, ODRL.prohibit, ODRL.invalid]) add(t);
    addUsage([ODRL.conflict]);
  } else if (predIri === PROV_SPECIALIZATION.value || predIri === PROV_REVISION.value || predIri === PROV_DERIVED.value) {
    addTypes([n('prov', 'Entity')]);
    addPolicies();
    addUsage([PROV_SPECIALIZATION, PROV_REVISION, PROV_DERIVED]);
  } else if (predIri === ODRL.rightOperand.value) {
    addUsage([ODRL.rightOperand]);
    addTypes([SKOS_CONCEPT, ODRL.Asset, ODRL.AssetCollection]);
    add(ODRL.policyUsage);
  } else if (predIri === ODRL.uid.value) {
    if (currentTerm && isNamed(currentTerm)) add(currentTerm);
  } else if (predIri === ODRL.inheritFrom.value || predIri === ODRL.hasPolicy.value || predIri === ODRL.assigneeOf.value || predIri === ODRL.assignerOf.value) {
    addPolicies();
    addUsage([nn(predIri)]);
  } else if (localLower === 'includedin' || localLower === 'isincludedin' || localLower === 'included' || (subjectNode && isNodeTerm(subjectNode) && hasType(subjectNode, ODRL.Action) && ['ispartof', 'partof'].includes(localLower))) {
    addActions();
  } else if (localLower === 'partof' || localLower === 'ispartof' || localLower === 'haspart') {
    const isSubj = (types) => subjectNode && isNodeTerm(subjectNode) && types.some(tp => hasType(subjectNode, tp));
    if (isSubj([ODRL.Action])) addActions();
    else if (isSubj([ODRL.Party, ODRL.PartyCollection])) { addTypes([ODRL.Party, ODRL.PartyCollection]); addUsage(partyPreds); }
    else if (isSubj([ODRL.Asset, ODRL.AssetCollection])) addTypes([ODRL.Asset, ODRL.AssetCollection]);
    else if (isSubj([ODRL.LeftOperand])) { addTypes([ODRL.LeftOperand]); for (const a of ODRL_LEFT_OPERANDS) add(a); }
    else if (isSubj([SKOS_CONCEPT])) addTypes([SKOS_CONCEPT]);
    else { addPolicies(); addTypes([ODRL.Asset, ODRL.AssetCollection, n('prov', 'Entity')]); }
    addUsage([nn(predIri)]);
  } else if (localLower === 'source') {
    const isSubj = (types) => subjectNode && isNodeTerm(subjectNode) && types.some(tp => hasType(subjectNode, tp));
    if (isSubj([ODRL.PartyCollection])) { addTypes([ODRL.Party, ODRL.PartyCollection]); addUsage(partyPreds); }
    else if (isSubj([ODRL.AssetCollection])) addTypes([ODRL.Asset, ODRL.AssetCollection]);
    else { addTypes([n('prov', 'Entity'), ODRL.Asset, ODRL.AssetCollection]); addPolicies(); }
    addUsage([nn(predIri)]);
  } else if (localLower === 'hadprimarysource' || localLower === 'alternateof' || localLower === 'wasgeneratedby' || localLower === 'wasinformedby' || localLower === 'used') {
    addTypes([n('prov', 'Entity'), ODRL.Asset, ODRL.AssetCollection]);
    addPolicies();
    addUsage([nn(predIri)]);
  } else if (String(predIri).startsWith(P_NS.skos)) {
    addTypes([SKOS_CONCEPT]);
    addUsage([nn(predIri)]);
  } else {
    for (const t of named) if (!isVocabularyTermNode(t)) add(t);
  }
  if (currentTerm && isNamed(currentTerm)) add(currentTerm);
  return [...map.values()].sort((a, b) => compareLocalized(referenceLabel(a), referenceLabel(b)));
}

function referenceSelectHtml(node, predIri, currentTerm, key, editName, opts) {
  const o = opts || {};
  const cands = referenceCandidates(predIri, currentTerm, node);
  const curVal = currentTerm && isNamed(currentTerm) ? compactIri(currentTerm.value) : '';
  const allForLabels = cands.slice();
  if (currentTerm && isNamed(currentTerm) && !cands.some(t => t.value === currentTerm.value)) allForLabels.push(currentTerm);
  const candLabelCounts = labelCounts(allForLabels, referenceLabel);
  let html = '<div class="ref-input-row">';
  html += '<select id="' + escAttr(key) + '" data-edit="' + escAttr(editName || 'iri-single') + '" data-key="' + escAttr(key) + '" data-node="' + escAttr(selectKey(node)) + '" data-pred="' + escAttr(predIri) + '">';
  if (o.noneOption !== false) {
    html += '<option value=""' + (!curVal ? ' selected' : '') + '>' + esc(o.noneLabel || T('— geen —', '— none —')) + '</option>';
  } else if (!curVal) {
    html += '<option value="" selected disabled>' + esc(T('— kies —', '— choose —')) + '</option>';
  }
  for (const t of cands) {
    const v = compactIri(t.value);
    html += '<option value="' + escAttr(v) + '"' + (v === curVal ? ' selected' : '') + '>' + esc(disambiguatedLabel(t, candLabelCounts, referenceLabel)) + '</option>';
  }
  if (curVal && !cands.some(t => compactIri(t.value) === curVal)) {
    html += '<option value="' + escAttr(curVal) + '" selected>' + esc(disambiguatedLabel(currentTerm, candLabelCounts, referenceLabel)) + '</option>';
  }
  html += '<option value="__new__">' + esc(T('＋ Nieuw object aanmaken…', '＋ Create new object…')) + '</option>';
  html += '</select>';
  html += '<button type="button" class="icon-btn" data-action="reference-create" title="' + escAttr(T('Nieuw object aanmaken', 'Create new object')) + '" aria-label="' + escAttr(T('Nieuw object aanmaken', 'Create new object')) + '">' + icon('plus') + '</button>';
  html += '<button type="button" class="icon-btn danger-icon" data-action="reference-clear"' + (curVal ? '' : ' disabled') + ' title="' + escAttr(T('Verwijzing verwijderen', 'Remove reference')) + '" aria-label="' + escAttr(T('Verwijzing verwijderen', 'Remove reference')) + '">' + icon('x') + '</button>';
  html += '</div>';
  return html;
}

function predicateIsSingleValued(predIri) {
  const bySubject = new Map();
  for (const qd of state.store.getQuads(null, nn(predIri), null, null)) {
    const sk = termKey(qd.subject);
    if (!bySubject.has(sk)) bySubject.set(sk, new Set());
    bySubject.get(sk).add(termKey(qd.object));
  }
  for (const vals of bySubject.values()) if (vals.size > 1) return false;
  return true;
}

function singleValuedFieldItems(node) {
  const handled = handledInspectorPredicates(node);
  const byPred = new Map();
  for (const qd of q(node, null, null)) {
    if (handled.has(qd.predicate.value)) continue;
    if (!byPred.has(qd.predicate.value)) byPred.set(qd.predicate.value, { pred: qd.predicate, values: [] });
    byPred.get(qd.predicate.value).values.push(qd.object);
  }
  const items = [];
  for (const { pred, values } of byPred.values()) {
    if (values.length !== 1) continue;
    const val = values[0];
    if (isBlank(val)) continue;
    if (!predicateIsSingleValued(pred.value)) continue;
    items.push({ pred, value: val });
  }
  return items;
}

function renderSingleValueFieldsHtml(node) {
  const items = singleValuedFieldItems(node);
  let html = '';
  for (const { pred, value } of items) {
    const label = propertyLabel(pred);
    const key = keyFor('single', node, pred.value);
    if (isLiteral(value)) {
      const lang = value.language || '';
      const dt = value.datatype ? value.datatype.value : '';
      const dtAttr = dt && dt !== XSD.string.value ? dt : '';
      html += '<div class="field' + (isLongTextPredicate(pred) ? ' memo-field' : '') + '"><label for="' + escAttr(key) + '">' + esc(label) + '</label>'
        + (isLongTextPredicate(pred)
          ? '<textarea id="' + escAttr(key) + '" rows="3" data-edit="literal-single" data-key="' + escAttr(key) + '" data-node="' + escAttr(selectKey(node)) + '" data-pred="' + escAttr(pred.value) + '" data-lang="' + escAttr(lang) + '" data-datatype="' + escAttr(dtAttr) + '">' + esc(value.value) + '</textarea>'
          : '<input id="' + escAttr(key) + '" type="text" data-edit="literal-single" data-key="' + escAttr(key) + '" data-node="' + escAttr(selectKey(node)) + '" data-pred="' + escAttr(pred.value) + '" data-lang="' + escAttr(lang) + '" data-datatype="' + escAttr(dtAttr) + '" value="' + escAttr(value.value) + '">')
        + '</div>';
    } else if (isNamed(value)) {
      html += '<div class="field"><label for="' + escAttr(key) + '">' + esc(label) + '</label>'
        + referenceSelectHtml(node, pred.value, value, key, 'iri-single', { noneOption: true }) + '</div>';
    }
  }
  return html ? '<div class="field-grid">' + html + '</div>' : '';
}

function handledInspectorPredicates(node) {
  const preds = new Set([
    RDF_TYPE.value,
    ODRL.uid.value,
    SKOS_PREF.value, RDFS_LABEL.value, DCT_TITLE.value,
    SKOS_DEF.value, DCT_DESC.value, RDFS_COMMENT.value
  ]);
  if (isPolicyNode(node)) {
    [ODRL.assigner, ODRL.assignee, ODRL.target, DCT_ISSUED, DCT_VALID, SCHEMA_VALID_FROM, SCHEMA_VALID_THROUGH,
      ODRL.permission, ODRL.prohibition, ODRL.obligation, ODRL.duty, PROV_DERIVED].forEach(p => preds.add(p.value));
  } else if (isRuleNode(node)) {
    [ODRL.assignee, ODRL.action, ODRL.target, ODRL.constraint, ODRL.refinement].forEach(p => preds.add(p.value));
  } else if (isConstraintNode(node) || isLogicalConstraint(node)) {
    if (isLogicalConstraint(node)) {
      LOGICAL_PREDS.forEach(p => preds.add(p.value));
    } else {
      [ODRL.leftOperand, ODRL.operator, ODRL.rightOperand, ODRL.refinement].forEach(p => preds.add(p.value));
    }
  } else {
    const shape = findFormShape(node);
    if (shape) {
      for (const f of shape.fields) if (f.path && isNamed(f.path)) preds.add(f.path.value);
    }
  }
  return preds;
}

function renderGenericPropertiesSection(node) {
  const excluded = handledInspectorPredicates(node);
  const singlePreds = new Set(singleValuedFieldItems(node).map(it => it.pred.value));
  const quads = q(node, null, null).filter(qd => !excluded.has(qd.predicate.value) && !singlePreds.has(qd.predicate.value) && (!isNodeTerm(qd.object) || sameTerm(node, qd.object)));
  let html = '';
  if (quads.length) {
    html += '<div class="insp-section generic-props"><h3>' + esc(T('Overige eigenschappen', 'Other properties')) + ' <span class="hint">' + quads.length + '</span></h3>';
    html += '<div class="triple-list">';
    for (const qd of quads) html += renderTripleRow(node, qd);
    html += '</div></div>';
  }
  html += '<div class="insp-section' + (quads.length ? '' : ' no-border') + '">';
  html += '<div class="triple-add" data-node="' + escAttr(selectKey(node)) + '">'
    + '<div class="triple-add-title">' + esc(T('Eigenschap toevoegen', 'Add property')) + '</div>'
    + '<div class="triple-add-row">'
    + '<input class="triple-add-pred" type="text" list="dl-predicates" data-role="add-pred" placeholder="' + escAttr(T('predicaat, bijv. rdfs:label', 'predicate, e.g. rdfs:label')) + '" aria-label="' + escAttr(T('Predicaat voor nieuwe eigenschap', 'Predicate for new property')) + '">'
    + '<select class="triple-add-type" data-role="add-type" aria-label="' + escAttr(T('Waardetype voor nieuwe eigenschap', 'Value type for new property')) + '"><option value="literal">' + esc(T('tekst', 'string')) + '</option><option value="lang">' + esc(T('taaltekst', 'language string')) + '</option><option value="iri">IRI</option><option value="integer">' + esc(T('geheel getal', 'integer')) + '</option><option value="decimal">' + esc(T('decimaal', 'decimal')) + '</option><option value="boolean">' + esc(T('waar/onwaar', 'boolean')) + '</option><option value="date">' + esc(T('datum', 'date')) + '</option><option value="dateTime">' + esc(T('datum en tijd', 'dateTime')) + '</option><option value="duration">' + esc(T('duur', 'duration')) + '</option></select>'
    + '<input class="triple-add-lang" type="text" data-role="add-lang" placeholder="' + escAttr(T('taal', 'language')) + '" aria-label="' + escAttr(T('Taal voor nieuwe eigenschap', 'Language for new property')) + '">'
    + '<input class="triple-add-value" type="text" data-role="add-value" placeholder="' + escAttr(T('waarde', 'value')) + '" aria-label="' + escAttr(T('Waarde voor nieuwe eigenschap', 'Value for new property')) + '">'
    + '</div>'
    + '<button type="button" class="btn ghost small" data-action="add-triple">' + icon('plus') + ' ' + esc(T('Eigenschap', 'Property')) + '</button>'
    + '</div>';
  html += '</div>';
  return html;
}

function refRowHtml(opts) {
  const editKey = opts.editObject || opts.objectKey;
  const editTerm = termFromSelection(editKey);
  const editLocked = isReadOnlyBuiltInTerm(editTerm);
  return '<div class="ref-row" data-subject="' + escAttr(opts.subjectKey) + '" data-pred="' + escAttr(opts.predIri) + '" data-object="' + escAttr(opts.objectKey) + '">'
    + (opts.predLabel ? '<span class="ref-pred" title="' + escAttr(opts.predIri) + '">' + esc(opts.predLabel) + '</span>' : '')
    + '<span class="ref-value">' + opts.valueHtml + '</span>'
    + (editLocked ? '' : '<button type="button" class="icon-btn" data-action="edit-reference-target" data-object="' + escAttr(editKey) + '" title="' + escAttr(T('Wijzig het andere object', 'Edit the other object')) + '" aria-label="' + escAttr(T('Wijzig het andere object', 'Edit the other object')) + '">' + icon('edit') + '</button>')
    + '<button type="button" class="icon-btn danger-icon" data-action="delete-reference" title="' + escAttr(T('Koppeling verwijderen', 'Remove link')) + '" aria-label="' + escAttr(T('Koppeling verwijderen', 'Remove link')) + '">' + icon('x') + '</button>'
    + '</div>';
}

function renderReferencesSection(node) {
  const excluded = handledInspectorPredicates(node);
  const singlePreds = new Set(singleValuedFieldItems(node).map(it => it.pred.value));
  const refs = [];
  for (const qd of q(node, null, null)) {
    if (excluded.has(qd.predicate.value) || singlePreds.has(qd.predicate.value)) continue;
    if (!isNodeTerm(qd.object)) continue;
    if (sameTerm(node, qd.object)) continue;
    refs.push(qd);
  }
  const refLabelCounts = labelCounts(refs.map(qd => qd.object), labelFor);
  let html = '';
  if (refs.length) {
    html += '<div class="insp-section references"><h3>' + esc(refs.length ? T('Overige verwijzingen', 'Other references') : T('Verwijzingen', 'References')) + ' <span class="hint">' + refs.length + '</span></h3>';
    html += '<div class="ref-list">';
    for (const qd of refs) {
      html += refRowHtml({
        subjectKey: selectKey(node),
        predIri: qd.predicate.value,
        objectKey: selectKey(qd.object),
        predLabel: propertyLabel(qd.predicate),
        valueHtml: disambiguatedTermLink(qd.object, refLabelCounts)
      });
    }
    html += '</div></div>';
  }
  const refCandidates = getNamedNodes().filter(t => isNamed(t) && t.value !== node.value)
    .sort((a, b) => compareLocalized(referenceLabel(a), referenceLabel(b)));
  const refCandLabelCounts = labelCounts(refCandidates, referenceLabel);
  html += '<div class="insp-section' + (refs.length ? '' : ' no-border') + '">';
  html += '<div class="triple-add ref-add" data-node="' + escAttr(selectKey(node)) + '">'
    + '<div class="triple-add-title">' + esc(T('Verwijzing toevoegen', 'Add reference')) + '</div>'
    + '<div class="triple-add-row">'
    + '<input class="triple-add-pred" type="text" list="dl-predicates" data-role="add-ref-pred" placeholder="' + escAttr(T('predicaat, bijv. odrl:target', 'predicate, e.g. odrl:target')) + '" aria-label="' + escAttr(T('Predicaat voor verwijzing', 'Predicate for reference')) + '">'
    + '<select class="triple-add-value" data-role="add-ref-value" aria-label="' + escAttr(T('Ander object', 'Other object')) + '">'
    + '<option value="" selected>' + esc(T('— kies object —', '— choose object —')) + '</option>'
    + refCandidates.map(t => '<option value="' + escAttr(compactIri(t.value)) + '">' + esc(disambiguatedLabel(t, refCandLabelCounts, referenceLabel)) + '</option>').join('')
    + '<option value="__new__">' + esc(T('＋ Nieuw object aanmaken…', '＋ Create new object…')) + '</option>'
    + '</select>'
    + '<button type="button" class="btn ghost small" data-action="add-reference">' + icon('plus') + ' ' + esc(T('Verwijzing', 'Reference')) + '</button>'
    + '</div>';
  html += '</div>';
  return html;
}

function renderBlankTurtleEditorHtml() {
  let html = '';
  if (state.blankTurtleError) html += '<div class="error-banner" style="margin:0 0 var(--space-3)">' + esc(state.blankTurtleError) + '</div>';
  html += '<textarea id="blank-turtle-editor" class="source-editor" style="min-height:240px" spellcheck="false" aria-label="' + escAttr(T('Turtle-tekst', 'Turtle text')) + '" placeholder="' + escAttr(T('Turtle-tekst wordt geladen…', 'Loading Turtle text…')) + '">' + esc(state.blankTurtleText || '') + '</textarea>'
    + '<div class="source-actions" style="margin-top:8px"><button type="button" class="btn solid small" data-action="blank-turtle-apply">' + esc(T('Toepassen', 'Apply')) + '</button>'
    + '<button type="button" class="btn ghost small" data-action="blank-turtle-close">' + esc(T('Sluiten', 'Close')) + '</button></div>';
  return html;
}

function renderBlankTurtleSection(node) {
  if (!isBlank(node)) return '';
  const key = selectKey(node);
  const open = state.blankTurtleNode === key;
  let html = '<div class="insp-section blank-turtle"><h3>' + esc(T('Turtle-bron', 'Turtle source')) + '</h3>';
  if (!open) {
    html += '<p class="insp-note">' + esc(T('Dit is een anoniem object. Je kunt de Turtle-tekst van dit object tonen en bewerken.', 'This is a blank node. You can show and edit the Turtle text of this object.')) + '</p>'
      + '<div class="insp-actions"><button type="button" class="btn ghost" data-action="blank-turtle-open" data-node="' + escAttr(key) + '">' + esc(T('Turtle-tekst tonen', 'Show Turtle text')) + '</button></div>';
  } else {
    html += renderBlankTurtleEditorHtml();
  }
  html += '</div>';
  return html;
}

function renderObjectActions(node) {
  if (state.createDraft) return '';
  const key = selectKey(node);
  const outgoing = q(node, null, null).length;
  const incoming = q(null, null, node).length;
  const isPolicy = isPolicyNode(node);
  const isRule = isRuleNode(node);
  let html = '<div class="insp-section object-actions">';
  let note;
  let noteExtraHtml = '';
  if (isPolicy) note = T('Verwijdert dit beleid (' + outgoing + ' eigenschappen, ' + incoming + ' verwijzingen) en de regels die alleen aan dit beleid hangen.', 'Deletes this Policy (' + outgoing + ' properties, ' + incoming + ' references) and the Rules that belong only to this Policy.');
  else if (isRule) note = T('Verwijdert deze regel (' + outgoing + ' eigenschappen, ' + incoming + ' verwijzingen) inclusief de bijbehorende anonieme knopen.', 'Deletes this Rule (' + outgoing + ' properties, ' + incoming + ' references) including its blank nodes.');
  else if (isBlank(node)) note = T('Verwijdert deze anonieme knoop (' + outgoing + ' eigenschappen, ' + incoming + ' verwijzingen) en ruimt niet meer gebruikte anonieme knopen op.', 'Deletes this blank node (' + outgoing + ' properties, ' + incoming + ' references) and cleans up unused blank nodes.');
  else {
    note = T('Verwijdert dit object.', 'Deletes this object.');
    const countText = '(' + outgoing + ' ' + T('eigenschappen', 'properties') + ', ' + incoming + ' ' + T('verwijzingen', 'references') + ')';
    noteExtraHtml = '<br><span class="delete-count">' + esc(countText) + '</span>';
  }
  html += '<div class="delete-object-row"><button type="button" class="btn danger" data-action="delete-node" data-node="' + escAttr(key) + '">' + esc(T('Verwijder dit object', 'Delete this object')) + '</button>'
    + '<p class="insp-note">' + esc(note) + noteExtraHtml + '</p></div>';
  html += '</div>';
  return html;
}

function renderCollectionChildren(node) {
  const children = collectionChildren(node);
  if (!children.length) return '';
  const childLabelCounts = labelCounts(children, labelFor);
  let html = '<ul class="tree">';
  for (const ch of children) {
    const ts = typesOf(ch).filter(isNamed);
    const levels = ts.filter(t => t.value !== ODRL.Asset.value && t.value !== ODRL.AssetCollection.value && t.value !== ODRL.Party.value && t.value !== ODRL.PartyCollection.value);
    const levelHtml = levels.length
      ? levels.map(l => '<span class="node-level">' + esc(labelFor(l)) + '</span>').join(' ')
      : '<span class="node-level missing">' + esc(T('geen niveautype', 'no level type')) + '</span>';
    html += '<li class="tree-node"><div class="tree-node-head">' + disambiguatedTermLink(ch, childLabelCounts) + ' ' + levelHtml + '</div>';
    const sub = renderCollectionChildren(ch);
    if (sub) html += sub;
    html += '</li>';
  }
  html += '</ul>';
  return html;
}

/* ---- Domain form (SHACL) ---- */
function renderDomainForm(node, shape) {
  const short = shortClassLabel(shape);
  const fields = shape.fields;
  // Determine title/summary/keyinfo fields
  let titleField = null, summaryField = null;
  const keyFields = [];
  const contentFields = [];
  for (const f of fields) {
    if (f.role && isNamed(f.role)) {
      if (f.role.value === DASH_LABEL_ROLE.value) { titleField = f; continue; }
      if (f.role.value === DASH_DESCRIPTION_ROLE.value) { summaryField = f; continue; }
      if (f.role.value === DASH_KEY_INFO_ROLE.value) { keyFields.push(f); continue; }
    }
    contentFields.push(f);
  }
  const formTitle = titleField ? fieldValueForDisplay(node, titleField) : plainLabel(node);
  const formSummary = summaryField ? fieldValueForDisplay(node, summaryField) : '';
  let html = '<div class="form-shell">';
  const draftHere = !!(state.createDraft && state.createDraft.iri === node.value);
  html += '<div class="form-kind-row"><span class="badge type" title="' + escAttr(short.full) + '">' + esc(short.text) + '</span></div>';
  html += '<h4 class="form-full-title">' + esc(formTitle || labelFor(node)) + '</h4>';
  if (formSummary) html += '<div class="form-summary">' + esc(formSummary) + '</div>';
  if (keyFields.length) {
    html += '<div class="form-keyinfo">' + keyFields.map(f => '<span>' + esc(fieldName(f)) + ': ' + esc(fieldValueForDisplay(node, f)) + '</span>').join('') + '</div>';
  }

  // units sorted by order; groups take group order
  const units = [];
  const groupMap = new Map();
  for (const f of contentFields) {
    if (f.group) {
      const key = f.group.node.value;
      if (!groupMap.has(key)) {
        const unit = { kind: 'group', order: f.group.order, group: f.group, fields: [], idx: units.length };
        groupMap.set(key, unit);
        units.push(unit);
      }
      groupMap.get(key).fields.push(f);
    } else {
      units.push({ kind: 'field', order: f.order, field: f, idx: units.length });
    }
  }
  for (const u of units) if (u.kind === 'group') u.fields.sort((a, b) => a.order - b.order || a.idx - b.idx);
  units.sort((a, b) => a.order - b.order || a.idx - b.idx);

  html += '<div class="form-fields">';
  const renderOneField = (f) => {
    const name = fieldName(f);
    let vals = objects(node, f.path);
    const viewer = f.viewer && isNamed(f.viewer) ? f.viewer.value : '';
    const isLangField = viewer === DASH_LANG_STRING_VIEWER.value
      || f.path.value === RDFS_LABEL.value || f.path.value === RDFS_COMMENT.value || f.path.value === DCT_DESC.value;
    let fallbackOther = null;
    if (isLangField) {
      const exact = vals.filter(v => isLiteral(v) && (v.language || '').toLowerCase() === state.lang);
      if (exact.length) vals = exact;
      else {
        const untagged = vals.filter(v => isLiteral(v) && !v.language);
        if (untagged.length) vals = untagged;
        else {
          fallbackOther = vals.find(v => isLiteral(v)) || vals[0] || null;
          vals = [];
        }
      }
    }
    let valueHtml = '';
    if (!vals.length) {
      if (fallbackOther && isLiteral(fallbackOther)) {
        valueHtml = '<span class="meta-text">' + esc(fallbackOther.value) + ' (' + esc(fallbackOther.language || T('zonder taal', 'no language')) + ')</span>';
      } else {
        valueHtml = '<span class="form-empty-value">—</span>';
      }
    } else {
      valueHtml = vals.map(v => renderFormValue(node, f, v, viewer)).join('<span class="meta-text">, </span>');
    }
    const memoField = isLongTextPredicate(f.path);
    return '<div class="form-field' + (memoField ? ' memo-form-field' : '') + '"><div class="name">' + esc(name) + '</div><div class="value">' + valueHtml + '</div></div>';
  };
  for (const u of units) {
    if (u.kind === 'group') {
      const gl = u.group.labels[state.lang] || u.group.labels.nl || u.group.labels.en || Object.values(u.group.labels)[0] || compactIri(u.group.node.value);
      html += '<div class="form-group"><div class="form-group-title">' + esc(gl) + '</div>' + u.fields.map(renderOneField).join('') + '</div>';
    } else {
      html += renderOneField(u.field);
    }
  }
  html += '</div></div>';
  return html;
}
function fieldName(f) {
  const pathIri = f.path && isNamed(f.path) ? f.path.value : '';
  if (pathIri === P_NS.skos + 'editorialNote') return propertyLabel(f.path);
  const shapeName = f.names[state.lang] || f.names.nl || f.names.en || Object.values(f.names)[0];
  if (shapeName) return shapeName;
  if (pathIri) return propertyLabel(f.path);
  return compactIri(f.path ? f.path.value : '');
}
function fieldValueForDisplay(node, f) {
  const vals = objects(node, f.path);
  if (!vals.length) return '';
  const exact = vals.find(v => isLiteral(v) && v.language && v.language.toLowerCase() === state.lang);
  const pick = exact || vals.find(v => isLiteral(v) && !v.language) || vals.find(isNamed) || vals[0];
  if (!pick) return '';
  return isNamed(pick) ? labelFor(pick) : isLiteral(pick) ? literalDisplay(pick) : String(pick.value || '');
}
function renderFormValue(node, f, v, viewer) {
  const isLabelViewer = viewer === DASH_LABEL_VIEWER.value;
  const isUriViewer = viewer === DASH_URI_VIEWER.value;
  const isLangViewer = viewer === DASH_LANG_STRING_VIEWER.value;
  const isLiteralViewer = viewer === DASH_LITERAL_VIEWER.value;
  const pathIri = f.path ? f.path.value : '';
  const key = keyFor('form', node, pathIri + '|' + termKey(v));
  const currentLang = v && isLiteral(v) ? (v.language || state.lang) : state.lang;

  if (isLabelViewer && isNamed(v)) {
    if (isExternalIri(v.value)) {
      return '<a class="form-link" href="' + escAttr(v.value) + '" target="_blank" rel="noopener noreferrer">' + esc(labelFor(v)) + '</a> <span class="meta-text">' + icon('external') + '</span>';
    }
    return termLink(v);
  }
  if (isUriViewer && isNamed(v)) {
    return '<a class="form-link" href="' + escAttr(v.value) + '" target="_blank" rel="noopener noreferrer">' + esc(v.value) + '</a>'
      + '<input type="text" data-edit="form-iri" data-key="' + escAttr(key) + '" data-node="' + escAttr(selectKey(node)) + '" data-pred="' + escAttr(pathIri) + '" value="' + escAttr(v.value) + '" aria-label="' + escAttr(T('Bewerk link', 'Edit link')) + '">';
  }
  if (isUriViewer && isLiteral(v)) {
    return '<a class="form-link" href="' + escAttr(v.value) + '" target="_blank" rel="noopener noreferrer">' + esc(v.value) + '</a>'
      + '<input type="text" data-edit="form-literal" data-key="' + escAttr(key) + '" data-node="' + escAttr(selectKey(node)) + '" data-pred="' + escAttr(pathIri) + '" data-lang="" data-datatype="' + escAttr(v.datatype ? v.datatype.value : '') + '" data-literal-mode="plain" value="' + escAttr(v.value) + '" aria-label="' + escAttr(T('Bewerk link', 'Edit link')) + '">';
  }
  if (isLangViewer || f.path.value === RDFS_LABEL.value || f.path.value === RDFS_COMMENT.value || f.path.value === DCT_DESC.value) {
    const shownLang = isLiteral(v) ? (v.language || state.lang) : state.lang;
    const editableLang = (isLiteral(v) && v.language && v.language.toLowerCase() === state.lang) ? state.lang : state.lang;
    if (isLiteral(v) && v.value) {
      return isLongTextPredicate(pathIri)
        ? '<textarea rows="3" data-edit="form-literal" data-key="' + escAttr(key) + '" data-node="' + escAttr(selectKey(node)) + '" data-pred="' + escAttr(pathIri) + '" data-lang="' + escAttr(editableLang) + '" data-literal-mode="lang" aria-label="' + escAttr(T('Bewerk ', 'Edit ') + fieldName(f)) + '">' + esc(v.value) + '</textarea>'
        : '<input type="text" data-edit="form-literal" data-key="' + escAttr(key) + '" data-node="' + escAttr(selectKey(node)) + '" data-pred="' + escAttr(pathIri) + '" data-lang="' + escAttr(editableLang) + '" data-literal-mode="lang" value="' + escAttr(v.value) + '" aria-label="' + escAttr(T('Bewerk ', 'Edit ') + fieldName(f)) + '">';
    }
    return '<span class="form-empty-value">—</span>' + (isNamed(v) ? termLink(v) : '');
  }
  if (isLiteral(v) || isLiteralViewer) {
    const dt = isLiteral(v) && v.datatype ? v.datatype.value : '';
    const val = isLiteral(v) ? literalDisplay(v) : String(v.value || '');
    return isLongTextPredicate(pathIri)
      ? '<textarea rows="3" data-edit="form-literal" data-key="' + escAttr(key) + '" data-node="' + escAttr(selectKey(node)) + '" data-pred="' + escAttr(pathIri) + '" data-lang="' + escAttr(isLiteral(v) && v.language ? v.language : '') + '" data-datatype="' + escAttr(dt) + '" data-literal-mode="' + (isLiteral(v) && v.language ? 'lang' : 'plain') + '" aria-label="' + escAttr(T('Bewerk ', 'Edit ') + fieldName(f)) + '">' + esc(val) + '</textarea>'
      : '<input type="text" data-edit="form-literal" data-key="' + escAttr(key) + '" data-node="' + escAttr(selectKey(node)) + '" data-pred="' + escAttr(pathIri) + '" data-lang="' + escAttr(isLiteral(v) && v.language ? v.language : '') + '" data-datatype="' + escAttr(dt) + '" data-literal-mode="' + (isLiteral(v) && v.language ? 'lang' : 'plain') + '" value="' + escAttr(val) + '" aria-label="' + escAttr(T('Bewerk ', 'Edit ') + fieldName(f)) + '">';
  }
  if (isNamed(v)) return termLink(v);
  return valueDisplayHtml(v, { useLabel: true });
}

/* ---------- Datalists ---------- */

function optionForNode(t, map) {
  if (!isNamed(t)) return;
  if (map.has(t.value)) return;
  map.set(t.value, { iri: t.value, label: labelFor(t) });
}
function renderDatalists() {
  const el = document.getElementById('datalists');
  if (!el) return;
  const prefixKey = Object.keys(state.prefixes).sort().map(k => k + '=' + state.prefixes[k]).join('\u0001');
  const cache = graphCacheMap('datalist');
  const cacheKey = state.lang + '|' + prefixKey;
  const cached = cache.get(cacheKey);
  if (cached) { el.innerHTML = cached; return; }
  const parties = new Map();
  const assets = new Map();
  const leftOps = new Map();
  const ops = new Map();
  const actions = new Map();
  const values = new Map();

  for (const s of subjects(RDF_TYPE, ODRL.Party)) optionForNode(s, parties);
  for (const s of subjects(RDF_TYPE, ODRL.PartyCollection)) optionForNode(s, parties);
  for (const s of subjects(RDF_TYPE, ODRL.Asset)) optionForNode(s, assets);
  for (const s of subjects(RDF_TYPE, ODRL.AssetCollection)) optionForNode(s, assets);
  for (const s of subjects(RDF_TYPE, ODRL.LeftOperand)) optionForNode(s, leftOps);
  for (const t of ODRL_LEFT_OPERANDS) optionForNode(t, leftOps);
  for (const s of subjects(RDF_TYPE, ODRL.Operator)) optionForNode(s, ops);
  for (const t of ODRL_OPERATOR_IRIS) optionForNode(t, ops);
  for (const s of subjects(RDF_TYPE, ODRL.Action)) optionForNode(s, actions);
  for (const t of ALL_ACTION_TERMS) optionForNode(t, actions);

  for (const qd of q(null, ODRL.rightOperand, null)) {
    if (isNamed(qd.object)) optionForNode(qd.object, values);
    else if (isRdfList(qd.object)) for (const it of listItems(qd.object)) if (isNamed(it)) optionForNode(it, values);
  }
  const conceptNodes = subjects(RDF_TYPE, SKOS_CONCEPT).filter(isNamed);
  let count = 0;
  for (const c of conceptNodes) {
    optionForNode(c, values);
    if (++count > 300) break;
  }
  // parties object of any party function without type
  for (const pred of getFunctionPredicates()) for (const qd of q(null, pred, null)) if (isNamed(qd.object)) optionForNode(qd.object, parties);
  for (const pred of [ODRL.assignerOf, ODRL.assigneeOf]) for (const qd of q(null, pred, null)) if (isNamed(qd.subject)) optionForNode(qd.subject, parties);
  for (const qd of q(null, ODRL.target, null)) if (isNamed(qd.object)) optionForNode(qd.object, assets);

  const renderList = (id, map) => '<datalist id="' + id + '">' + [...map.values()]
    .sort((a, b) => compareLocalized(a.label, b.label))
    .map(x => '<option value="' + escAttr(compactIri(x.iri)) + '">' + esc(x.label) + '</option>').join('') + '</datalist>';

  const predsMap = new Map();
  for (const p of allPredicatesForDatalist()) optionForNode(p, predsMap);
  const langsMap = new Map();
  for (const tag of ['nl', 'en', 'de', 'fr']) langsMap.set(tag, { iri: tag, label: tag });
  const html = renderList('dl-parties', parties) + renderList('dl-assets', assets)
    + renderList('dl-leftoperands', leftOps) + renderList('dl-operators', ops)
    + renderList('dl-actions', actions) + renderList('dl-values', values)
    + renderList('dl-predicates', predsMap);
  cache.set(cacheKey, html);
  el.innerHTML = html;
}
