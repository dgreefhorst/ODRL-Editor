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
  arrow: '<path d="M3 8h9M9 4.6 12.4 8 9 11.4" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" fill="none"/>'
};

function icon(name, cls) {
  return '<svg class="icon' + (cls ? ' ' + cls : '') + '" viewBox="0 0 16 16" width="14" height="14" aria-hidden="true">' + (ICONS[name] || '') + '</svg>';
}

function isExternalIri(iri) {
  return !nodeExists(iri) && !(BUNDLE[iri]);
}

function termLink(t, opts) {
  const o = opts || {};
  if (!t) return '';
  if (isLiteral(t)) return '<span class="literal-value">' + esc(literalDisplay(t)) + '</span>';
  if (isBlank(t)) return '<span class="form-empty-value">' + esc(T('anonieme knoop', 'blank node')) + '</span>';
  if (!isNamed(t)) return esc(String(t.value || ''));
  const li = labelInfo(t, { preferTitle: !!o.preferTitle });
  const di = definitionInfo(t, { preferDescription: !!o.preferDescription });
  const cls = 'term' + (li.source === 'none' ? ' unlabeled' : '') + (o.mono ? ' mono' : '');
  const title = [t.value, li.source === 'none' ? T('Geen label gevonden', 'No label found') : '', di.text].filter(Boolean).join(' — ');
  const flag = li.source === 'none' ? '<span class="term-flag" aria-hidden="true">!</span>' : '';
  return '<button type="button" class="' + cls + '" data-select="' + escAttr(t.value) + '" title="' + escAttr(title) + '">' + esc(li.text) + flag + '</button>';
}
function plainLabel(t, opts) {
  const li = labelInfo(t, opts || {});
  return esc(li.text);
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
  return '<span class="badge ' + meta.cls + '">' + icon(meta.icon) + esc(meta.label) + '</span>';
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
}

function newPolicyTypeOptionsHtml() {
  const cur = state.newPolicyType || 'set';
  return NEW_POLICY_TYPES.map(t => { const info = newPolicyTypeInfo(t.key); return '<option value="' + escAttr(t.key) + '"' + (t.key === cur ? ' selected' : '') + '>' + esc(info.label) + '</option>'; }).join('');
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
  if (!block || !statusEl || !metaEl) return;
  const hasGraph = state.store.getQuads().length > 0;
  const dirty = isDocumentDirty();
  statusEl.textContent = !hasGraph ? T('leeg', 'empty') : dirty ? T('gewijzigd', 'changed') : T('geen wijzigingen', 'no changes');
  block.classList.toggle('dirty', hasGraph && dirty);
  const policies = getAllPolicies();
  const files = Array.isArray(state.projectFiles) ? state.projectFiles : [];
  const nlMeta = files.length + (files.length === 1 ? ' bestand' : ' bestanden') + ' · '
    + policies.length + (policies.length === 1 ? ' policy' : ' policies');
  const enMeta = files.length + (files.length === 1 ? ' file' : ' files') + ' · '
    + policies.length + (policies.length === 1 ? ' Policy' : ' Policies');
  metaEl.textContent = T(nlMeta, enMeta);
  metaEl.title = files.length ? files.join('\n') : T('Nog geen bestanden geladen', 'No files loaded yet');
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

function renderObjectIssuesSection(node) {
  const issues = getObjectIssues(node);
  if (!issues.length) {
    return '<div class="insp-section object-issues"><div class="object-ok">' + icon('check') + '<span>' + esc(T('Geen aandachtspunten volgens de visualisatieregels.', 'No attention points according to the visualisation rules.')) + '</span></div></div>';
  }
  return '<div class="insp-section object-issues"><h3>' + esc(T('Visualisatieregels', 'Visualisation rules')) + ' <span class="hint">' + issues.length + (issues.length === 1 ? T(' aandachtspunt', ' attention point') : T(' aandachtspunten', ' attention points')) + '</span></h3>'
    + '<div class="object-issue-list">'
    + issues.map(x => '<div class="object-issue ' + x.level + '">' + icon(x.level === 'warn' ? 'alert' : 'info') + '<span>' + esc(x.text) + '</span></div>').join('')
    + '</div></div>';
}

function renderTabs() {
  document.querySelectorAll('.tab[data-tab]').forEach(tab => {
    tab.setAttribute('aria-selected', String(tab.dataset.tab === state.tab));
  });
  const sourceBtn = document.getElementById('source-btn');
  if (sourceBtn) sourceBtn.setAttribute('aria-pressed', String(state.tab === 'source'));
  const helpBtn = document.getElementById('help-btn');
  if (helpBtn) helpBtn.setAttribute('aria-pressed', String(state.tab === 'help'));
  const note = document.getElementById('canvas-note');
  if (note) {
    const notes = {
      policy: '',
      source: T('Turtle-bron van de geladen graaf', 'Turtle source of the loaded graph'),
      help: ''
    };
    note.textContent = notes[state.tab] || '';
  }
}

/* ---------- Sidebar ---------- */

function renderSidebar() {
  const list = document.getElementById('policy-list');
  const count = document.getElementById('policy-count');
  if (!list) return;
  const groups = getPolicyGroups();
  const policies = getAllPolicies();
  if (count) count.textContent = policies.length ? policies.length + (policies.length === 1 ? T(' policy', ' Policy') : T(' policies', ' Policies')) : '';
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
        + '<span class="policy-item-meta">' + policyTypeBadge(typeNode)
        + issueBadgeHtml(getObjectIssues(p))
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
      if (hay.includes(query)) results.push({ key, label: li.source === 'data' ? li.text : '_:' + b.value, meta: T('anonieme knoop', 'blank node'), type: 'blank' });
    }
  }
  results.sort((a, b) => {
    const al = a.label.toLowerCase().startsWith(query) ? 0 : 1;
    const bl = b.label.toLowerCase().startsWith(query) ? 0 : 1;
    return al - bl || a.label.localeCompare(b.label, 'nl') || a.meta.localeCompare(b.meta);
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
  body.innerHTML = renderPolicyTab();
}

function renderPolicyTab() {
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
  const assigners = objects(policy, ODRL.assigner).filter(isNamed);
  const assignees = objects(policy, ODRL.assignee).filter(isNamed);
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
    + issueBadgeHtml(getObjectIssues(policy))
    + '<span class="meta-text" style="font-size:11.5px;color:var(--muted)">' + rules.length + (rules.length === 1 ? T(' regel', ' Rule') : T(' regels', ' Rules'))
    + (vi.issued ? T(' · vastgesteld ', ' · issued ') + esc(formatDateValue(vi.issued)) : '') + '</span>'
    + (state.lang === 'en' ? '<span class="meta-text" style="font-size:11px;color:var(--muted)">labels in English</span>' : '<span class="meta-text" style="font-size:11px;color:var(--muted)">labels in het Engels</span>') + '</div>';
  html += '<div class="doc-title-row"><h1 class="doc-title"><button type="button" class="term' + (titleInfo.source === 'none' ? ' unlabeled' : '') + '" data-select="' + escAttr(policy.value) + '" style="text-decoration:none">' + esc(titleInfo.text) + '</button></h1>'
    + '<button type="button" class="btn ghost small details-toggle" data-action="toggle-expand" data-key="' + escAttr(detailsKey) + '" aria-expanded="' + detailsOpen + '">'
    + esc(T('Beleidsgegevens', 'Policy metadata')) + ' <span class="chevron' + (detailsOpen ? ' expanded' : '') + '">' + icon('chevron') + '</span></button></div>';

  if (detailsOpen) {
    if (descInfo.text) html += '<p class="doc-desc">' + esc(descInfo.text) + '</p>';
    html += '<div class="meta-grid">';
    if (assigners.length) {
      html += '<div class="meta-item"><div class="meta-label">' + esc(T('Aanbieder', 'Assigner')) + '</div><div class="meta-value">' + assigners.map(t => termLink(t)).join(', ') + '</div></div>';
    }
    if (assignees.length) {
      html += '<div class="meta-item"><div class="meta-label">' + esc(T('Afnemer', 'Assignee')) + '</div><div class="meta-value">' + assignees.map(t => termLink(t)).join(', ') + '</div></div>';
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
        if (isNodeTerm(identity)) html += '<span style="font-size:12.5px;color:var(--ink-soft)">' + esc(T('Versie van ', 'Version of ')) + termLink(identity, { preferTitle: true }) + '</span>';
        html += '<span class="spacer"></span><button type="button" class="btn ghost small" data-action="new-version">' + esc(T('Nieuwe versie maken', 'Create new version')) + '</button></div>';
        html += '<div class="version-line">';
        if (vi.from) html += '<span><span class="k">' + esc(T('Geldig vanaf', 'Valid from')) + '</span> ' + esc(formatDateValue(vi.from)) + '</span>';
        if (vi.through) html += '<span><span class="k">' + esc(T('Geldig tot', 'Valid until')) + '</span> ' + esc(formatDateValue(vi.through)) + '</span>';
        if (prevs.length) html += '<span><span class="k">' + esc(T('Vervangt', 'Replaces')) + '</span> ' + prevs.map(p => termLink(p, { preferTitle: true })).join(', ') + '</span>';
        if (nexts.length) html += '<span><span class="k">' + esc(T('Opgevolgd door', 'Superseded by')) + '</span> ' + nexts.map(p => termLink(p, { preferTitle: true })).join(', ') + '</span>';
        html += '</div>';
      }
      if (outgoingPolicyLinks.length || incomingLinks.length) {
        html += '<div class="relation-list">';
        for (const target of outgoingPolicyLinks) {
          const fromT = policyTypeOf(policy), toT = policyTypeOf(target);
          const meaning = fromT && toT ? policyLinkMeaning(fromT.value, toT.value) : null;
          html += '<div class="relation-line">' + icon('arrow') + ' ' + esc(T('Afgeleid van ', 'Derived from ')) + termLink(target, { preferTitle: true }) + (meaning ? ' <span class="relation-meaning">· ' + esc(meaning) + '</span>' : '') + '</div>';
        }
        for (const source of incomingLinks) {
          if (source.value === policy.value) continue;
          const fromT = policyTypeOf(source), toT = policyTypeOf(policy);
          const meaning = fromT && toT ? policyLinkMeaning(fromT.value, toT.value) : null;
          html += '<div class="relation-line">' + icon('arrow') + termLink(source, { preferTitle: true }) + ' ' + esc(T('is hiervan afgeleid', 'is derived from this')) + (meaning ? ' <span class="relation-meaning">· ' + esc(meaning) + '</span>' : '') + '</div>';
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
  html += '<div class="rules-head"><div><h2>' + esc(T('Regels', 'Rules')) + '</h2><div class="sub">' + rules.length + (rules.length === 1 ? T(' regel', ' Rule') : T(' regels', ' Rules'))
    + (activeDims.length ? T(' · gegroepeerd op ', ' · grouped by ') + activeDims.map(d => esc(d.label)).join(T(' en ', ' and ')) : (dims.length ? T(' · niet gegroepeerd', ' · not grouped') : '')) + '</div></div>'
    + '<div class="rules-tools">'
    + renderGroupingControls(dims)
    + '<div class="rules-tool-row"><span class="add-rule-label">' + esc(T('Regel toevoegen', 'Add Rule')) + '</span>'
    + '<button type="button" class="btn ghost small" data-action="add-rule" data-rule-kind="permission">' + icon('plus') + ' ' + esc(T('Toestemming', 'Permission')) + '</button>'
    + '<button type="button" class="btn ghost small" data-action="add-rule" data-rule-kind="prohibition">' + icon('plus') + ' ' + esc(T('Verbod', 'Prohibition')) + '</button>'
    + '<button type="button" class="btn ghost small" data-action="add-rule" data-rule-kind="duty">' + icon('plus') + ' ' + esc(T('Plicht', 'Duty')) + '</button>'
    + '<button type="button" class="btn ghost small" data-action="expand-all" title="' + escAttr(T('Alle items openen', 'Open all items')) + '">' + esc(T('Alles open', 'Open all')) + '</button>'
    + '<button type="button" class="btn ghost small" data-action="collapse-all" title="' + escAttr(T('Alle items sluiten', 'Close all items')) + '">' + esc(T('Alles dicht', 'Close all')) + '</button>'
    + '</div></div></div>';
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

function renderGroupingControls(dims) {
  if (!dims.length) {
    return '<div class="group-controls"><span class="group-controls-label">' + esc(T('Dimensies', 'Dimensions')) + '</span><span class="meta-text">' + esc(T('Geen dimensies aanwezig in deze graaf.', 'No dimension properties present in this graph.')) + '</span></div>';
  }
  return '<div class="group-controls" role="group" aria-label="' + escAttr(T('Groepeer regels op aanwezige dimensies', 'Group Rules by available dimensions')) + '"><span class="group-controls-label">' + esc(T('Groepeer op', 'Group by')) + '</span>'
    + dims.map(d => '<label class="dim-toggle"><input type="checkbox" data-edit="group-dim" data-dim="' + escAttr(d.iri) + '" data-key="' + escAttr('groupdim-' + d.iri) + '"' + (state.groupingDims.has(d.iri) ? ' checked' : '') + '><span>' + esc(d.label) + '</span></label>').join('')
    + '</div>';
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
    .sort((a, b) => labelFor(a.value).localeCompare(labelFor(b.value), 'nl'));
  let html = '';
  for (const g of sortedGroups) {
    const key = 'grp|' + state.activePolicyIri + '|' + dim.iri + '|' + termKey(g.value) + '|' + (parentKey || '');
    state.renderKeys.add(key);
    const expanded = state.expanded.has(key);
    const inner = expanded ? renderDimensionGroup(g.rules, dims, idx + 1, key) : '';
    html += '<section class="dim-group' + (idx > 0 ? ' dim-nested' : '') + '">'
      + '<div class="dim-heading">'
      + '<button type="button" class="icon-btn expand-toggle" data-action="toggle-expand" data-key="' + escAttr(key) + '" aria-expanded="' + expanded + '" aria-label="' + (expanded ? T('Inklappen', 'Collapse') : T('Uitklappen', 'Expand')) + ' ' + T('groep ', 'group ') + escAttr(labelFor(g.value)) + '"><span class="chevron' + (expanded ? ' expanded' : '') + '">' + icon('chevron') + '</span></button>'
      + '<span class="dim-name">' + esc(dim.label) + '</span>' + issueBadgeHtml(getObjectIssues(dim.node)) + '<span class="dim-value">' + termLink(g.value) + '</span>'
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
      + '<span class="dim-outside-label">' + icon('alert') + ' ' + esc(T('Regels met een onduidelijke waarde voor ', 'Rules with an ambiguous value for ')) + esc(dim.label) + '</span>'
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
  const st = computeRuleStatus(rule);
  const sharedWith = policiesHavingRule(rule).length;
  const titleInfo = labelInfo(rule);
  const conditions = getRuleConditions(rule);
  const ruleKey = 'rule|' + state.activePolicyIri + '|' + termKey(rule);
  state.renderKeys.add(ruleKey);
  const expanded = state.expanded.has(ruleKey);
  let html = '<div class="rule-row' + (selected ? ' selected' : '') + '" data-rule-type="' + kind + '"'
    + (ruleSelect ? ' data-select="' + escAttr(ruleSelect) + '"' : '') + '>';
  html += '<div class="rule-top"><div class="rule-heading"><div class="rule-title-line">'
    + ruleTypeBadge(kind)
    + '<span class="rule-title"><button type="button" class="term' + (titleInfo.source === 'none' ? ' unlabeled' : '') + '" data-select="' + escAttr(ruleSelect) + '">' + esc(titleInfo.text) + '</button></span>'
    + (sharedWith > 1 ? '<span class="rule-shared">' + icon('link') + esc(T('Gedeeld in ', 'Shared in ')) + sharedWith + T(' policies', ' Policies') + '</span>' : '')
    + '</div></div><div class="rule-top-actions">'
    + issueBadgeHtml(getObjectIssues(rule))
    + (st ? statusBadgeForRule(st.status) : '')
    + (conditions.length ? '<button type="button" class="btn ghost small rule-expand" data-action="toggle-expand" data-key="' + escAttr(ruleKey) + '" aria-expanded="' + expanded + '" title="' + (expanded ? T('Constraints verbergen', 'Hide Constraints') : T('Constraints tonen', 'Show Constraints')) + '"><span class="chevron' + (expanded ? ' expanded' : '') + '">' + icon('chevron') + '</span><span>' + conditions.length + (conditions.length === 1 ? T(' constraint', ' Constraint') : T(' constraints', ' Constraints')) + '</span></button>' : '')
    + '</div></div>';
  html += '<div class="rule-statement">' + ruleStatementHtml(rule) + '</div>';
  if (conditions.length) {
    if (expanded) {
      html += '<div class="rule-conditions">';
      for (const c of conditions) html += renderConditionRow(c, rule);
      html += '</div>';
    }
  } else {
    html += '<div class="rule-empty-conditions">' + esc(T('Geen voorwaarden.', 'No Constraints.')) + '</div>';
  }
  html += '</div>';
  return html;
}

function ruleStatementHtml(rule) {
  const kind = ruleTypeOf(rule) || 'permission';
  const pred = kind === 'permission' ? T('mag', 'may') : kind === 'prohibition' ? T('mag niet', 'must not') : T('moet', 'must');
  const assignees = getRuleAssignees(rule);
  const targets = getRuleTargets(rule);
  const ai = getActionInfo(rule);
  const actionHtml = ai.core ? termLink(ai.core) : '<span class="form-empty-value">' + esc(T('geen actie', 'no Action')) + '</span>';
  let html = '';
  if (assignees.length) html += '<span>' + assignees.map(a => termLink(a)).join(T(' of ', ' or ')) + '</span> ';
  html += '<span class="predicate">' + pred + '</span> <span>' + actionHtml + '</span>';
  if (targets.length) html += ' <span class="predicate">' + esc(T('op', 'on')) + '</span> <span>' + targets.map(t => termLink(t)).join(', ') + '</span>';
  return html;
}

function rightValueHtml(ro) {
  if (!ro) return '…';
  if (isRdfList(ro)) return listItems(ro).map(x => rightValueHtml(x)).join(', ');
  if (isNamed(ro)) return termLink(ro);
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
function constraintExpressionHtml(c) {
  if (!c) return '';
  if (isLogicalConstraint(c)) {
    for (const p of LOGICAL_PREDS) {
      const objs = objects(c, p);
      if (!objs.length) continue;
      let members = [];
      for (const o of objs) {
        if (isRdfList(o)) members = members.concat(listItems(o));
        else members.push(o);
      }
      const parts = members.map(m => {
        if (isNodeTerm(m) && (isConstraintNode(m) || isLogicalConstraint(m))) return '(' + constraintExpressionHtml(m) + ')';
        return valueDisplayHtml(m, { useLabel: true });
      });
      const ll = LOGICAL_LABEL[p.value];
      const opLabel = ll ? T(ll.nl, ll.en) : labelFor(p);
      return parts.join(' <span class="expr-op">' + esc(opLabel) + '</span> ');
    }
    if (isNamed(c)) return termLink(c);
    return '<span class="meta-text">' + esc(T('logische voorwaarde', 'logical Constraint')) + '</span>';
  }
  const lo = objectFirst(c, ODRL.leftOperand);
  const op = objectFirst(c, ODRL.operator);
  const ros = objects(c, ODRL.rightOperand);
  const loHtml = lo ? termLink(lo) : '<span class="form-empty-value">' + esc(T('geen leftOperand', 'no leftOperand')) + '</span>';
  const opHtml = op ? esc(labelFor(op)) : '?';
  let rightHtml;
  if (!ros.length) rightHtml = '<span class="form-empty-value">' + esc(T('geen rightOperand', 'no rightOperand')) + '</span>';
  else if (ros.length === 1) rightHtml = rightValueHtml(ros[0]);
  else rightHtml = ros.map(r => rightValueHtml(r)).join(', ');
  return '<span>' + loHtml + '</span> <span class="expr-op">' + opHtml + '</span> <span>' + rightHtml + '</span>';
}

function renderConditionRow(c, rule) {
  const st = conditionState(c, rule);
  const nodeTerm = isNodeTerm(c);
  const isSel = nodeTerm && state.selectedIri === selectKey(c);
  const mk = markerOf(c);
  let metaState;
  if (st.state === 'realized') metaState = T('gedekt', 'covered');
  else if (st.state === 'unrealized') metaState = T('niet gedekt', 'not covered');
  else metaState = st.text || T('telt niet mee', 'does not count');
  const condLabel = isNamed(c) ? labelFor(c) : (labelInfo(c).source === 'data' ? labelFor(c) : T('Anonieme voorwaarde', 'Blank node Constraint'));
  let html = '<div class="cond-row' + (isSel ? ' selected' : '') + '">';
  html += '<span class="cond-state ' + st.state + '" title="' + escAttr(metaState) + '"></span>';
  html += '<div class="cond-body"><div class="cond-text">' + constraintExpressionHtml(c) + '</div><div class="cond-meta">';
  if (nodeTerm) html += '<button type="button" class="btn ghost small" style="padding:1px 5px;min-height:20px;font-size:10.5px" data-select="' + escAttr(selectKey(c)) + '" aria-label="' + escAttr(T('Open Constraint ', 'Open Constraint ') + condLabel) + '">' + icon('chevron') + ' ' + esc(condLabel) + '</button>';
  else html += '<span class="meta-text">' + esc(T('anonieme voorwaarde', 'blank node Constraint')) + '</span>';
  html += issueBadgeHtml(getObjectIssues(c));
  if (mk) html += markerBadge(mk);
  html += '<span class="meta-text">' + esc(metaState) + '</span>';
  if (nodeTerm && st.state !== 'exempt') {
    const sources = realisationSourcesFor(c);
    if (sources.length) html += '<span class="meta-text">· ' + sources.length + (sources.length === 1 ? T(' realisatie', ' realisation') : T(' realisaties', ' realisations')) + '</span>';
  }
  html += '</div></div></div>';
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
        T('Klik op een term om de eigenschappen rechts te bekijken en aan te passen.', 'Click a term to view and edit its properties on the right.'),
        T('Klik op "Bron" om de Turtle-tekst direct te bewerken. Met "Download" sla je het project op als Turtle-bestand.', 'Click "Source" to edit the Turtle text directly. Use "Download" to save the project as a Turtle file.')
      ]
    },
    {
      title: T('Weergaven en eigenschappen', 'Views and properties'),
      summary: T('Het middenscherm toont het beleid; rechts staan de eigenschappen van het geselecteerde object.', 'The middle screen shows the policy; the right panel shows the properties of the selected object.'),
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
  html += '</div></div>';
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
    el.innerHTML = '<div class="insp-head"><div><div class="insp-kicker">' + esc(T('Eigenschappen', 'Properties')) + '</div></div></div>';
    return;
  }
  const node = termFromSelection(selected);
  const policy = isPolicyNode(node) || hasType(node, ODRL.Policy);
  const rule = isRuleNode(node);
  const constraint = isConstraintNode(node) || isLogicalConstraint(node);
  const formShapeForKind = (!policy && !rule && !constraint) ? findFormShape(node) : null;
  const kind = policy ? T('Beleid', 'Policy') : rule ? T('Regel', 'Rule') : constraint ? T('Voorwaarde', 'Constraint') : formShapeForKind ? T('Domeinknoop', 'Domain node') : (isBlank(node) ? T('Knoop', 'Node') : T('Begrip', 'Concept'));
  const titleInfo = labelInfo(node, { preferTitle: policy });
  const titleText = isBlank(node) && titleInfo.source === 'blank' ? T('Anonieme knoop', 'Blank node') : titleInfo.text;
  const iriLine = isBlank(node) ? '_:' + node.value + ' · ' + T('anonieme knoop', 'blank node') : (compactIri(node.value) + (compactIri(node.value) !== node.value ? ' · ' + node.value : ''));
  let html = '<div class="insp-head"><div><div class="insp-kicker">' + esc(T('Eigenschappen', 'Properties')) + ' · ' + esc(kind) + '</div>'
    + '<div class="insp-title">' + esc(titleText) + '</div>'
    + '<div class="insp-iri">' + esc(iriLine) + '</div></div>'
    + '<button type="button" class="btn ghost small insp-close" data-action="toggle-inspector" aria-label="' + escAttr(T('Sluit eigenschappen', 'Close Properties')) + '">' + icon('x') + '</button></div>';
  html += renderObjectIssuesSection(node);
  if (policy) html += renderPolicyInspector(node);
  else if (rule) html += renderRuleInspector(node);
  else if (constraint) html += renderConstraintInspector(node);
  else html += renderNodeInspector(node);
  html += renderGenericPropertiesSection(node);
  html += renderObjectActions(node);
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
  if (li.source === 'none' || (li.source === 'blank' && isBlank(node))) {
    html += '<div class="insp-warn">' + esc(T('Geen label gevonden voor dit object. Vul hieronder een label in de gekozen taal in, zodat een lezer gewone woorden ziet in plaats van een IRI of anonieme knoop.', 'No label found for this object. Enter a label below in the selected language so a reader sees normal words instead of an IRI or blank node.')) + '</div>';
  } else if (li.source === 'bundle') {
    html += '<div class="explain-box"><div class="explain-label">' + esc(T('Standaardlabel (ODRL-kernbundel)', 'Default label (ODRL core bundle)')) + '</div>' + esc(li.text) + (di.text ? '<div class="origin">' + esc(di.text) + '</div>' : '') + '</div>';
  }
  const labelKey = keyFor('label', node, state.lang + '|' + (policyLike ? 't' : 'l'));
  html += '<div class="field"><label for="' + escAttr(labelKey) + '">' + (policyLike ? T('Titel', 'Title') : 'Label') + ' (' + state.lang.toUpperCase() + ')</label>'
    + '<input id="' + escAttr(labelKey) + '" type="text" data-edit="label" data-key="' + escAttr(labelKey) + '" data-node="' + escAttr(selectKey(node)) + '" data-lang="' + escAttr(state.lang) + '" data-prefer-title="' + (policyLike ? '1' : '0') + '" value="' + escAttr(currentLabel ? currentLabel.value : '') + '" placeholder="' + (li.source === 'bundle' ? esc(li.text) : esc(T('Voeg een label toe', 'Add a label'))) + '"></div>';
  const defKey = keyFor('definition', node, state.lang + '|' + (policyLike ? 'd' : 's'));
  html += '<div class="field"><label for="' + escAttr(defKey) + '">' + (policyLike ? T('Omschrijving', 'Description') : T('Definitie', 'Definition')) + ' (' + state.lang.toUpperCase() + ')</label>'
    + '<textarea id="' + escAttr(defKey) + '" data-edit="definition" data-key="' + escAttr(defKey) + '" data-node="' + escAttr(selectKey(node)) + '" data-lang="' + escAttr(state.lang) + '" data-prefer-description="' + (policyLike ? '1' : '0') + '" placeholder="' + escAttr(T('Korte uitleg van deze term', 'Short definition of this term')) + '">' + esc(currentDef ? currentDef.value : '') + '</textarea></div>';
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
function renderPolicyInspector(policy) {
  const vi = policyVersionInfo(policy);
  const typeNode = policyTypeOf(policy);
  const assigners = objects(policy, ODRL.assigner).map(t => compactIri(t.value)).filter(Boolean);
  const assignees = objects(policy, ODRL.assignee).map(t => compactIri(t.value)).filter(Boolean);
  const targets = objects(policy, ODRL.target).filter(isNamed);
  const issued = objectFirst(policy, DCT_ISSUED);
  const from = objectFirst(policy, SCHEMA_VALID_FROM);
  const through = objectFirst(policy, SCHEMA_VALID_THROUGH);
  const dateVal = (t) => t && isLiteral(t) ? t.value.slice(0, 10) : '';
  let html = '';
  html += '<div class="insp-section"><h3>' + esc(T('Titel en omschrijving', 'Title and description')) + '</h3>' + renderLabelDefinitionFields(policy, { policyLike: true }) + '</div>';
  html += '<div class="insp-section"><h3>' + esc(T('Partijen en geldigheid', 'Parties and validity')) + '</h3>';
  const policyTypeChoices = NEW_POLICY_TYPES.map(t => { const info = newPolicyTypeInfo(t.key); return [info.type.value, info.label]; });
  if (typeNode && !policyTypeChoices.some(x => x[0] === typeNode.value)) policyTypeChoices.push([typeNode.value, policyTypeLabel(typeNode)]);
  html += '<div class="field"><label for="' + escAttr(keyFor('policy-type', policy)) + '">' + esc(T('Beleidssoort', 'Policy type')) + '</label><select id="' + escAttr(keyFor('policy-type', policy)) + '" data-edit="policy-type" data-key="' + escAttr(keyFor('policy-type', policy)) + '" data-node="' + escAttr(selectKey(policy)) + '">'
    + policyTypeChoices.map(([v, label]) => '<option value="' + escAttr(v) + '"' + (typeNode && typeNode.value === v ? ' selected' : '') + '>' + esc(label) + '</option>').join('')
    + '</select></div>';
  html += '<div class="field"><label for="' + escAttr(keyFor('assigner', policy)) + '">' + esc(T('Aanbieder', 'Assigner')) + '</label><input id="' + escAttr(keyFor('assigner', policy)) + '" data-edit="iri-single" data-key="' + escAttr(keyFor('assigner', policy)) + '" data-node="' + escAttr(selectKey(policy)) + '" data-pred="' + escAttr(ODRL.assigner.value) + '" list="dl-parties" type="text" value="' + escAttr(assigners[0] || '') + '" placeholder="' + escAttr(T('Kies of typ een partij-IRI', 'Choose or enter a Party IRI')) + '"></div>';
  html += '<div class="field"><label for="' + escAttr(keyFor('assignee', policy)) + '">' + esc(T('Afnemer', 'Assignee')) + '</label><input id="' + escAttr(keyFor('assignee', policy)) + '" data-edit="iri-single" data-key="' + escAttr(keyFor('assignee', policy)) + '" data-node="' + escAttr(selectKey(policy)) + '" data-pred="' + escAttr(ODRL.assignee.value) + '" list="dl-parties" type="text" value="' + escAttr(assignees[0] || '') + '" placeholder="' + escAttr(T('Optioneel', 'Optional')) + '"></div>';
  html += '<div class="field"><label for="' + escAttr(keyFor('target', policy)) + '">' + esc(T('Doelobject', 'Target')) + '</label><input id="' + escAttr(keyFor('target', policy)) + '" data-edit="iri-single" data-key="' + escAttr(keyFor('target', policy)) + '" data-node="' + escAttr(selectKey(policy)) + '" data-pred="' + escAttr(ODRL.target.value) + '" list="dl-assets" type="text" value="' + escAttr(targets[0] ? compactIri(targets[0].value) : '') + '" placeholder="' + escAttr(T('Dataset of asset', 'Dataset or Asset')) + '"></div>';
  html += '<div class="field-row">'
    + '<div class="field"><label for="' + escAttr(keyFor('issued', policy)) + '">' + esc(T('Vastgesteld', 'Issued')) + '</label><input id="' + escAttr(keyFor('issued', policy)) + '" type="date" data-edit="date" data-key="' + escAttr(keyFor('issued', policy)) + '" data-node="' + escAttr(selectKey(policy)) + '" data-pred="' + escAttr(DCT_ISSUED.value) + '" value="' + escAttr(dateVal(issued)) + '"></div>'
    + '<div class="field"><label for="' + escAttr(keyFor('from', policy)) + '">' + esc(T('Geldig vanaf', 'Valid from')) + '</label><input id="' + escAttr(keyFor('from', policy)) + '" type="date" data-edit="date" data-key="' + escAttr(keyFor('from', policy)) + '" data-node="' + escAttr(selectKey(policy)) + '" data-pred="' + escAttr(SCHEMA_VALID_FROM.value) + '" value="' + escAttr(dateVal(from)) + '"></div>'
    + '</div>';
  html += '<div class="field"><label for="' + escAttr(keyFor('through', policy)) + '">' + esc(T('Geldig tot', 'Valid until')) + '</label><input id="' + escAttr(keyFor('through', policy)) + '" type="date" data-edit="date" data-key="' + escAttr(keyFor('through', policy)) + '" data-node="' + escAttr(selectKey(policy)) + '" data-pred="' + escAttr(SCHEMA_VALID_THROUGH.value) + '" value="' + escAttr(dateVal(through)) + '"><span class="help">' + esc(T('Laat leeg zolang deze versie geldt. De status wordt uit deze datums berekend.', 'Leave empty while this version is valid. The status is calculated from these dates.')) + '</span></div>';
  html += '</div>';

  html += '<div class="insp-section"><h3>' + esc(T('Versie', 'Version')) + ' <span class="hint">' + (vi.status ? versionStatusMeta(vi.status).label : '') + '</span></h3>';
  if (vi.status) html += '<div class="status-summary" style="margin-bottom:12px">' + statusBadgeForPolicy(vi.status) + '</div>';
  const identity = objectFirst(policy, PROV_SPECIALIZATION);
  html += '<div class="prop-list">';
  html += '<div class="prop-row"><span class="p">' + esc(T('Type', 'Type')) + '</span><span class="v">' + policyTypeBadge(typeNode) + '</span></div>';
  if (isNodeTerm(identity)) html += '<div class="prop-row"><span class="p">' + esc(T('Identiteit', 'Identity')) + '</span><span class="v">' + termLink(identity, { preferTitle: true }) + '</span></div>';
  const prevs = objects(policy, PROV_REVISION).filter(isNamed);
  if (prevs.length) html += '<div class="prop-row"><span class="p">' + esc(T('Vervangt', 'Replaces')) + '</span><span class="v">' + prevs.map(p => termLink(p, { preferTitle: true })).join(', ') + '</span></div>';
  const nexts = subjects(PROV_REVISION, policy).filter(isNamed).filter(p => p.value !== policy.value);
  if (nexts.length) html += '<div class="prop-row"><span class="p">' + esc(T('Opgevolgd door', 'Superseded by')) + '</span><span class="v">' + nexts.map(p => termLink(p, { preferTitle: true })).join(', ') + '</span></div>';
  html += '</div>';
  html += '<div class="insp-actions"><button type="button" class="btn ghost" data-action="new-version">' + icon('plus') + ' ' + esc(T('Nieuwe versie maken', 'Create new version')) + '</button></div>';
  html += '<p class="insp-note" style="margin-top:10px">' + esc(T('Een nieuwe versie kopieert de policy naar een nieuwe IRI, verwijst met prov:specializationOf naar dezelfde identiteit en met prov:wasRevisionOf naar deze versie, en sluit de geldigheid van deze versie af op vandaag.', 'A new version copies the Policy to a new IRI, links to the same identity with prov:specializationOf and to this version with prov:wasRevisionOf, and closes the validity of this version today.')) + '</p>';
  html += '</div>';

  // relations
  const outLinks = objects(policy, PROV_DERIVED).filter(x => isNamed(x) && isPolicyNode(x));
  const inLinks = subjects(PROV_DERIVED, policy).filter(x => isNamed(x) && isPolicyNode(x)).filter(x => x.value !== policy.value);
  html += '<div class="insp-section"><h3>' + esc(T('Beleidsrelaties', 'Policy relations')) + '</h3>';
  if (!outLinks.length && !inLinks.length) html += '<p class="insp-empty">' + esc(T('Geen links naar andere policies.', 'No links to other Policies.')) + '</p>';
  else {
    html += '<div class="relation-list">';
    for (const t of outLinks) {
      const meaning = policyLinkMeaning(policyTypeOf(policy).value, policyTypeOf(t).value);
      html += '<div class="relation-line">' + icon('arrow') + esc(T('Afgeleid van ', 'Derived from ')) + termLink(t, { preferTitle: true }) + (meaning ? '<span class="relation-meaning">· ' + esc(meaning) + '</span>' : '') + '</div>';
    }
    for (const s of inLinks) {
      const meaning = policyLinkMeaning(policyTypeOf(s).value, policyTypeOf(policy).value);
      html += '<div class="relation-line">' + icon('arrow') + termLink(s, { preferTitle: true }) + ' ' + esc(T('is hiervan afgeleid', 'is derived from this')) + (meaning ? '<span class="relation-meaning">· ' + esc(meaning) + '</span>' : '') + '</div>';
    }
    html += '</div>';
  }
  html += '</div>';

  // rules in this policy
  const rules = getRuleLinks(policy);
  html += '<div class="insp-section"><h3>' + esc(T('Regels', 'Rules')) + ' <span class="hint">' + rules.length + '</span></h3>';
  if (!rules.length) html += '<p class="insp-empty">' + esc(T('Dit beleid heeft nog geen regels.', 'This Policy has no Rules yet.')) + '</p>';
  else {
    html += '<div class="constraint-list">';
    for (const item of rules) {
      html += '<button type="button" class="constraint-line' + (state.selectedIri === (isNamed(item.rule) ? item.rule.value : '') ? ' selected' : '') + '" data-select="' + escAttr(isNamed(item.rule) ? item.rule.value : '') + '"><span class="open">' + icon('chevron') + '</span><span class="body">' + ruleTypeBadge(item.kind) + ' <span class="label">' + esc(labelFor(item.rule)) + '</span></span></button>';
    }
    html += '</div>';
  }
  html += '<div class="add-rule-bar" style="margin-top:12px">'
    + '<button type="button" class="btn ghost small" data-action="add-rule" data-rule-kind="permission">' + icon('plus') + ' ' + esc(T('Toestemming', 'Permission')) + '</button>'
    + '<button type="button" class="btn ghost small" data-action="add-rule" data-rule-kind="prohibition">' + icon('plus') + ' ' + esc(T('Verbod', 'Prohibition')) + '</button>'
    + '<button type="button" class="btn ghost small" data-action="add-rule" data-rule-kind="duty">' + icon('plus') + ' ' + esc(T('Plicht', 'Duty')) + '</button></div>';
  html += '</div>';
  return html;
}

/* ---- Rule inspector ---- */
function renderRuleInspector(rule) {
  const kind = ruleTypeOf(rule) || 'permission';
  const ai = getActionInfo(rule);
  const assignees = getRuleAssignees(rule);
  const targets = getRuleTargets(rule);
  const dims = getDimensions();
  const st = computeRuleStatus(rule);
  let html = '';
  html += '<div class="insp-section"><h3>' + esc(T('Regel', 'Rule')) + '</h3>' + renderLabelDefinitionFields(rule) + '</div>';

  html += '<div class="insp-section"><h3>' + esc(T('Eigenschappen', 'Properties')) + '</h3>';
  html += '<div class="field"><label for="' + escAttr(keyFor('rule-type', rule)) + '">' + esc(T('Type regel', 'Rule type')) + '</label><select id="' + escAttr(keyFor('rule-type', rule)) + '" data-edit="rule-type" data-key="' + escAttr(keyFor('rule-type', rule)) + '" data-node="' + escAttr(selectKey(rule)) + '">'
    + '<option value="permission"' + (kind === 'permission' ? ' selected' : '') + '>' + esc(T('Toestemming', 'Permission')) + '</option>'
    + '<option value="prohibition"' + (kind === 'prohibition' ? ' selected' : '') + '>' + esc(T('Verbod', 'Prohibition')) + '</option>'
    + '<option value="duty"' + (kind === 'duty' ? ' selected' : '') + '>' + esc(T('Plicht', 'Duty')) + '</option></select></div>';

  html += '<div class="field"><label for="' + escAttr(keyFor('rule-assignee', rule)) + '">' + esc(T('Afnemer', 'Assignee')) + '</label><input id="' + escAttr(keyFor('rule-assignee', rule)) + '" type="text" list="dl-parties" data-edit="iri-single" data-key="' + escAttr(keyFor('rule-assignee', rule)) + '" data-node="' + escAttr(selectKey(rule)) + '" data-pred="' + escAttr(ODRL.assignee.value) + '" value="' + escAttr(assignees[0] ? compactIri(assignees[0].value) : '') + '" placeholder="' + escAttr(T('Doelgroep of partij', 'Party collection or Party')) + '"></div>';

  const actionOptions = getActionOptions(ai.core);
  html += '<div class="field"><label for="' + escAttr(keyFor('rule-action', rule)) + '">' + esc(T('Actie', 'Action')) + '</label><select id="' + escAttr(keyFor('rule-action', rule)) + '" data-edit="rule-action" data-key="' + escAttr(keyFor('rule-action', rule)) + '" data-node="' + escAttr(selectKey(rule)) + '">'
    + actionOptions.map(o => '<option value="' + escAttr(o.value) + '"' + (o.selected ? ' selected' : '') + '>' + esc(o.label) + '</option>').join('')
    + '</select></div>';

  html += '<div class="field"><label for="' + escAttr(keyFor('rule-target', rule)) + '">' + esc(T('Doelobject', 'Target')) + '</label><input id="' + escAttr(keyFor('rule-target', rule)) + '" type="text" list="dl-assets" data-edit="iri-single" data-key="' + escAttr(keyFor('rule-target', rule)) + '" data-node="' + escAttr(selectKey(rule)) + '" data-pred="' + escAttr(ODRL.target.value) + '" value="' + escAttr(targets[0] ? compactIri(targets[0].value) : '') + '" placeholder="' + escAttr(T('Asset of collectie', 'Asset or collection')) + '"></div>';
  html += '</div>';

  if (dims.length) {
    html += '<div class="insp-section"><h3>' + esc(T('Dimensies', 'Dimensions')) + ' <span class="hint">qb:DimensionProperty</span></h3>';
    for (const dim of dims) {
      const dv = getDimensionValue(rule, dim.iri);
      const cands = getDimensionValueCandidates(dim.iri);
      if (dv.value && !cands.some(c => termKey(c) === termKey(dv.value))) cands.push(dv.value);
      const currentVal = (dv.state === 'ok' && dv.value) ? compactIri(dv.value.value) : '';
      html += '<div class="field"><label for="' + escAttr(keyFor('dim', rule, dim.iri)) + '">' + esc(dim.label) + ' <span class="inline-code">(sh:order ' + (dim.order < 999 ? dim.order : '—') + ')</span></label>'
        + '<select id="' + escAttr(keyFor('dim', rule, dim.iri)) + '" data-edit="dimension" data-key="' + escAttr(keyFor('dim', rule, dim.iri)) + '" data-node="' + escAttr(selectKey(rule)) + '" data-dim="' + escAttr(dim.iri) + '">'
        + '<option value="">' + esc(T('— niet gegroepeerd op ', '— not grouped by ')) + esc(dim.label) + ' —</option>'
        + cands.map(c => '<option value="' + escAttr(compactIri(c.value)) + '"' + (currentVal === compactIri(c.value) ? ' selected' : '') + '>' + esc(labelFor(c)) + '</option>').join('')
        + '</select>';
      if (dv.state === 'ambiguous') html += '<span class="help" style="color:var(--warn)">' + esc(T('Deze regel heeft meer dan één refinement op ', 'This Rule has more than one refinement on ')) + esc(dim.label) + '.</span>';
      html += '</div>';
    }
    html += '</div>';
  }

  const conditions = getRuleConditions(rule);
  html += '<div class="insp-section"><h3>' + esc(T('Voorwaarden', 'Constraints')) + ' <span class="hint">' + conditions.length + '</span></h3>';
  if (!conditions.length) html += '<p class="insp-empty">' + esc(T('Geen voorwaarden op deze regel.', 'No Constraints on this Rule.')) + '</p>';
  else {
    html += '<div class="constraint-list">';
    for (const c of conditions) {
      const mk = markerOf(c);
      const nodeTerm = isNodeTerm(c);
      const condLabel = isNamed(c) ? labelFor(c) : (labelInfo(c).source === 'data' ? labelFor(c) : T('Anonieme voorwaarde', 'Blank node Constraint'));
      html += '<button type="button" class="constraint-line' + (nodeTerm && state.selectedIri === selectKey(c) ? ' selected' : '') + '"' + (nodeTerm ? ' data-select="' + escAttr(selectKey(c)) + '"' : ' disabled') + '><span class="open">' + icon('chevron') + '</span><span class="body">'
        + '<span class="label">' + esc(condLabel) + '</span>'
        + (mk ? ' ' + markerBadge(mk) : '') + '<br><span class="value">' + constraintExpressionHtml(c) + '</span></span></button>';
    }
    html += '</div>';
  }
  html += '<div class="insp-actions"><button type="button" class="btn ghost" data-action="add-constraint" data-rule="' + escAttr(rule.value) + '">' + icon('plus') + ' ' + esc(T('Voorwaarde toevoegen', 'Add Constraint')) + '</button></div>';
  html += '</div>';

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
      html += '<div class="status-line ' + (st.ruleRealized ? 'realized' : 'unrealized') + '"><span class="icon">' + icon(st.ruleRealized ? 'check' : 'x') + '</span><span><strong>' + esc(T('Regel zelf:', 'Rule itself:')) + '</strong> ' + (st.ruleRealized ? esc(T('gerealiseerd door ', 'realised by ')) : esc(T('nog niet gerealiseerd', 'not yet realised'))) + (sources.length ? sources.map(s => termLink(s)).join(', ') : '') + '</span></div>';
      for (const d of st.details) {
        html += '<div class="status-line ' + (d.realized ? 'realized' : 'unrealized') + '"><span class="icon">' + icon(d.realized ? 'check' : 'x') + '</span><span>' + termLink(d.node) + ': ' + esc(d.realized ? T('gedekt', 'covered') : T('niet gedekt', 'not covered')) + '</span></div>';
      }
      html += '</div>';
      html += '<p class="insp-note" style="margin-top:10px">' + esc(T('Status = volledig als de regel zelf én alle meetellende benoemde voorwaarden gedekt zijn; deels als één van beide; niet als geen van beide. Anonieme voorwaarden en voorwaarden met een marker tellen niet mee.', 'Status = full when the Rule itself and all counting named Constraints are covered; partial when one of both is covered; none when neither is. Blank node Constraints and Constraints with a marker do not count.')) + '</p>';
    }
  }
  html += '<div class="field inline" style="margin-top:8px"><label for="' + escAttr(keyFor('marker-tech', rule)) + '">' + esc(T('Markeer als technische maatregel', 'Mark as Technical measure')) + '</label><input id="' + escAttr(keyFor('marker-tech', rule)) + '" type="checkbox" data-edit="marker" data-key="' + escAttr(keyFor('marker-tech', rule)) + '" data-node="' + escAttr(selectKey(rule)) + '" data-marker="technical"' + (hasType(rule, DPV_TECH) ? ' checked' : '') + '></div>';
  html += '<div class="field inline"><label for="' + escAttr(keyFor('marker-org', rule)) + '">' + esc(T('Markeer als organisatorische maatregel', 'Mark as Organisational measure')) + '</label><input id="' + escAttr(keyFor('marker-org', rule)) + '" type="checkbox" data-edit="marker" data-key="' + escAttr(keyFor('marker-org', rule)) + '" data-node="' + escAttr(selectKey(rule)) + '" data-marker="organisational"' + (hasType(rule, DPV_ORG) ? ' checked' : '') + '></div>';
  html += '</div>';

  const sharedWith = policiesHavingRule(rule);
  html += '<div class="insp-section"><h3>' + esc(T('Hergebruik', 'Reuse')) + '</h3>';
  if (sharedWith.length > 1) html += '<p class="insp-note">' + esc(T('Deze regel is dezelfde IRI-knoop in ', 'This Rule is the same IRI node in ')) + sharedWith.length + T(' policies: ', ' Policies: ') + sharedWith.map(p => termLink(p, { preferTitle: true })).join(', ') + esc(T('. Wijzigingen gelden in al die policies.', '. Changes apply to all those Policies.')) + '</p>';
  else html += '<p class="insp-note">' + esc(T('Deze regel hangt in één policy. Gebruik dezelfde IRI in een andere policy om hem te delen.', 'This Rule belongs to one Policy. Use the same IRI in another Policy to share it.')) + '</p>';
  html += '<div class="insp-actions">'
    + '<button type="button" class="btn ghost" data-action="add-constraint" data-rule="' + escAttr(rule.value) + '">' + icon('plus') + ' ' + esc(T('Voorwaarde toevoegen', 'Add Constraint')) + '</button>'
    + '<button type="button" class="btn danger" data-action="delete-rule" data-rule="' + escAttr(rule.value) + '">' + esc(T('Regel loskoppelen van dit beleid', 'Unlink Rule from this Policy')) + '</button>'
    + '</div></div>';
  return html;
}

function getActionOptions(current) {
  const map = new Map();
  for (const a of ODRL_ACTIONS) map.set(a.value, { value: compactIri(a.value), label: labelFor(a) + ' (' + compactIri(a.value) + ')' });
  for (const s of subjects(RDF_TYPE, ODRL.Action)) if (isNamed(s)) map.set(s.value, { value: compactIri(s.value), label: labelFor(s) });
  if (current && isNamed(current) && !map.has(current.value)) map.set(current.value, { value: compactIri(current.value), label: labelFor(current) });
  if (current && isNamed(current)) {
    const curVal = compactIri(current.value);
    return [...map.values()].map(o => ({ value: o.value, label: o.label, selected: o.value === curVal }));
  }
  return [...map.values()].map(o => ({ value: o.value, label: o.label, selected: o.value === compactIri(ODRL.use.value) }));
}

/* ---- Constraint inspector ---- */
function renderConstraintInspector(c) {
  const logical = isLogicalConstraint(c);
  const parents = rulesReferencingCondition(c);
  let html = '';
  html += '<div class="insp-section"><h3>' + esc(T('Voorwaarde', 'Constraint')) + '</h3>' + renderLabelDefinitionFields(c) + '</div>';

  if (logical) {
    html += '<div class="insp-section"><h3>' + esc(T('Logische voorwaarde', 'Logical Constraint')) + '</h3>';
    html += '<div class="explain-box"><div class="explain-label">' + esc(T('Uitdrukking', 'Expression')) + '</div>' + constraintExpressionHtml(c) + '</div>';
    const pred = LOGICAL_PREDS.find(p => q(c, p, null).length > 0);
    let members = [];
    if (pred) {
      for (const o of objects(c, pred)) {
        if (isRdfList(o)) members = members.concat(listItems(o)); else members.push(o);
      }
    }
    if (members.length) {
      html += '<div class="constraint-list" style="margin-top:10px">';
      for (const m of members) {
        html += '<button type="button" class="constraint-line"' + (isNodeTerm(m) ? ' data-select="' + escAttr(selectKey(m)) + '"' : ' disabled') + '><span class="open">' + icon('chevron') + '</span><span class="body"><span class="value">' + constraintExpressionHtml(m) + '</span></span></button>';
      }
      html += '</div>';
    }
    html += '</div>';
  } else {
    const lo = objectFirst(c, ODRL.leftOperand);
    const op = objectFirst(c, ODRL.operator);
    const ros = objects(c, ODRL.rightOperand);
    const ro = ros[0] || null;
    html += '<div class="insp-section"><h3>' + esc(T('LeftOperand en Operator', 'LeftOperand and Operator')) + '</h3>';
    html += '<div class="field"><label for="' + escAttr(keyFor('constraint-left', c)) + '">' + esc(T('LeftOperand', 'LeftOperand')) + '</label><input id="' + escAttr(keyFor('constraint-left', c)) + '" type="text" list="dl-leftoperands" data-edit="constraint-left" data-key="' + escAttr(keyFor('constraint-left', c)) + '" data-node="' + escAttr(selectKey(c)) + '" value="' + escAttr(lo && isNamed(lo) ? compactIri(lo.value) : lo ? String(lo.value) : '') + '" placeholder="' + escAttr(T('Kies of typ een LeftOperand', 'Choose or enter a LeftOperand')) + '"></div>';
    if (lo && isNamed(lo)) html += renderTermExplanation(lo);

    const opOptions = getOperatorOptions(op);
    html += '<div class="field"><label for="' + escAttr(keyFor('constraint-op', c)) + '">' + esc(T('Operator', 'Operator')) + '</label><select id="' + escAttr(keyFor('constraint-op', c)) + '" data-edit="constraint-operator" data-key="' + escAttr(keyFor('constraint-op', c)) + '" data-node="' + escAttr(selectKey(c)) + '">'
      + opOptions.map(o => '<option value="' + escAttr(o.value) + '"' + (o.selected ? ' selected' : '') + '>' + esc(o.label) + '</option>').join('') + '</select></div>';

    html += '<div class="field"><label>' + esc(T('RightOperand', 'RightOperand')) + '</label>';
    if (ro && isRdfList(ro)) {
      const items = listItems(ro).map(x => isNamed(x) ? compactIri(x.value) : (isLiteral(x) ? x.value : String(x.value))).join('\n');
      html += '<textarea aria-label="' + escAttr(T('RightOperand', 'RightOperand')) + '" data-edit="constraint-right-list" data-key="' + escAttr(keyFor('constraint-right', c)) + '" data-node="' + escAttr(selectKey(c)) + '">' + esc(items) + '</textarea><span class="help">' + esc(T('Eén waarde per regel. De editor maakt er een RDF-lijst van.', 'One value per line. The editor creates an RDF list from it.')) + '</span>';
    } else if (ro && isNamed(ro)) {
      html += '<input type="text" aria-label="' + escAttr(T('RightOperand', 'RightOperand')) + '" list="dl-values" data-edit="constraint-right-named" data-key="' + escAttr(keyFor('constraint-right', c)) + '" data-node="' + escAttr(selectKey(c)) + '" value="' + escAttr(compactIri(ro.value)) + '" placeholder="' + escAttr(T('IRI van een waarde', 'IRI of a value')) + '">';
      html += '<span class="help">' + esc(T('De waarde is een IRI. Kies een begrip uit de graaf of typ een IRI.', 'The value is an IRI. Choose a concept from the graph or enter an IRI.')) + '</span>';
    } else if (ro && isLiteral(ro)) {
      const dt = ro.datatype ? ro.datatype.value : '';
      html += '<div class="field-row">'
        + '<input type="text" aria-label="' + escAttr(T('RightOperand', 'RightOperand')) + '" data-edit="constraint-right-literal" data-key="' + escAttr(keyFor('constraint-right-text', c)) + '" data-node="' + escAttr(selectKey(c)) + '" value="' + escAttr(ro.value) + '">'
        + '<select aria-label="Datatype" data-edit="constraint-right-datatype" data-key="' + escAttr(keyFor('constraint-right-dt', c)) + '" data-node="' + escAttr(selectKey(c)) + '">'
        + datatypeOptions(dt) + '</select></div>';
      if (ros.length > 1) html += '<span class="help">' + esc(T('Deze voorwaarde heeft ' + ros.length + ' waarden; de eigenschappen bewerkt de eerste.', 'This Constraint has ' + ros.length + ' values; Properties edits the first.')) + '</span>';
    } else {
      html += '<input type="text" aria-label="' + escAttr(T('RightOperand', 'RightOperand')) + '" data-edit="constraint-right-literal" data-key="' + escAttr(keyFor('constraint-right-text', c)) + '" data-node="' + escAttr(selectKey(c)) + '" value="" placeholder="' + escAttr(T('Waarde', 'Value')) + '"><span class="help">' + esc(T('Er is nog geen waarde; typ een tekstwaarde in.', 'There is no value yet; enter a text value.')) + '</span>';
    }
    html += '</div>';
    if (lo && isNamed(lo)) {
      const lop = divideDefinitionBlock(lo);
      if (lop) html += lop;
    }
    html += '</div>';
  }

  html += '<div class="insp-section"><h3>' + esc(T('Uitdrukking', 'Expression')) + '</h3><div class="explain-box">' + constraintExpressionHtml(c) + '</div></div>';

  html += '<div class="insp-section"><h3>' + esc(T('Realisatie en markers', 'Realisation and markers')) + '</h3>';
  const mk = markerOf(c);
  html += '<div class="field inline"><label for="' + escAttr(keyFor('marker-tech', c)) + '">' + esc(T('Technische maatregel', 'Technical measure')) + '</label><input id="' + escAttr(keyFor('marker-tech', c)) + '" type="checkbox" data-edit="marker" data-key="' + escAttr(keyFor('marker-tech', c)) + '" data-node="' + escAttr(selectKey(c)) + '" data-marker="technical"' + (mk === 'technical' ? ' checked' : '') + '></div>';
  html += '<div class="field inline"><label for="' + escAttr(keyFor('marker-org', c)) + '">' + esc(T('Organisatorische maatregel', 'Organisational measure')) + '</label><input id="' + escAttr(keyFor('marker-org', c)) + '" type="checkbox" data-edit="marker" data-key="' + escAttr(keyFor('marker-org', c)) + '" data-node="' + escAttr(selectKey(c)) + '" data-marker="organisational"' + (mk === 'organisational' ? ' checked' : '') + '></div>';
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
    } else if (isNodeTerm(s) && (hasType(s, ODRL.PartyCollection) || hasType(s, ODRL.AssetCollection))) {
      // finds rules via assignee/target
      for (const rq of q(null, ODRL.assignee, s).concat(q(null, ODRL.target, s))) {
        if (isNodeTerm(rq.subject) && isRuleNode(rq.subject)) {
          const k = termKey(rq.subject);
          if (!seen.has(k)) { seen.add(k); out.push(rq.subject); }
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
  return [...map.values()].map(o => ({ value: o.value, label: o.label, selected: curVal === o.value }));
}
function datatypeOptions(current) {
  const opts = [
    [P_NS.xsd + 'string', T('tekst', 'string')], [P_NS.xsd + 'integer', T('geheel getal', 'integer')], [P_NS.xsd + 'decimal', T('decimaal', 'decimal')],
    [P_NS.xsd + 'boolean', T('waar/onwaar', 'boolean')], [P_NS.xsd + 'date', T('datum', 'date')], [P_NS.xsd + 'dateTime', T('datum en tijd', 'dateTime')],
    [P_NS.xsd + 'duration', T('duur', 'duration')]
  ];
  return opts.map(([iri, label]) => '<option value="' + escAttr(iri) + '"' + (current === iri ? ' selected' : '') + '>' + esc(label) + '</option>').join('');
}

/* ---- Generic node inspector ---- */
function renderNodeInspector(node) {
  const li = labelInfo(node);
  const di = definitionInfo(node);
  const dataLabel = getLabelInData(node, state.lang);
  const dataDef = getDefinitionInData(node, state.lang);
  let html = '';
  html += '<div class="insp-section"><h3>' + esc(T('Naam en uitleg', 'Label and definition')) + '</h3>';
  if (li.source === 'none') html += '<div class="insp-warn">' + esc(T('Geen label gevonden voor deze IRI. Vul een label in de gekozen taal in, zodat de term leesbaar wordt in plaats van een IRI.', 'No label found for this IRI. Enter a label in the selected language so the term is readable instead of an IRI.')) + '</div>';
  html += renderLabelDefinitionFields(node);
  if (di.source === 'bundle' || (di.text && !dataDef)) html += '<div class="explain-box"><div class="explain-label">' + esc(T('Uitleg', 'Definition')) + '</div>' + esc(di.text) + (di.source === 'bundle' ? '<div class="origin">' + esc(T('Standaardlabelbundel ODRL-kerntermen', 'Default label bundle ODRL core terms')) + '</div>' : '') + '</div>';
  else if (!di.text) html += '<p class="insp-note">' + esc(T('Nog geen definitie in de geladen graaf.', 'No definition in the loaded graph yet.')) + '</p>';
  html += '</div>';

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
    ODRL.uid, ODRL.profile, ODRL.target, ODRL.assigner, ODRL.assignee, ODRL.permission, ODRL.prohibition,
    ODRL.obligation, ODRL.duty, ODRL.action, ODRL.constraint, ODRL.refinement, ODRL.leftOperand,
    ODRL.operator, ODRL.rightOperand, ODRL.source, ODRL.partOf, ODRL.inheritFrom, ODRL.hasPolicy,
    ODRL.and, ODRL.or, ODRL.xone, ODRL.andSequence,
    SH_TARGET_CLASS, SH_PROPERTY, SH_PATH, SH_NAME, SH_ORDER, SH_GROUP, DASH_VIEWER, DASH_PROPERTY_ROLE,
    DPV_TECH, DPV_ORG, QB_DIMENSION
  ];
  for (const p of common) add(p);
  return [...map.values()].sort((a, b) => compactIri(a.value).localeCompare(compactIri(b.value)));
}

function tripleTypeOptions(currentType) {
  const opts = [
    ['iri', 'IRI'], ['literal', T('tekst', 'string')], ['lang', T('taaltekst', 'language string')], ['integer', T('geheel getal', 'integer')],
    ['decimal', T('decimaal', 'decimal')], ['boolean', T('waar/onwaar', 'boolean')], ['date', T('datum', 'date')], ['dateTime', T('datum en tijd', 'dateTime')],
    ['duration', T('duur', 'duration')]
  ];
  if (currentType === 'blank') opts.unshift(['blank', T('anonieme knoop', 'blank node')]);
  else if (currentType && currentType.startsWith('dt:')) opts.push([currentType, compactIri(currentType.slice(3))]);
  return opts.map(([v, label]) => '<option value="' + escAttr(v) + '"' + (v === currentType ? ' selected' : '') + '>' + esc(label) + '</option>').join('');
}

function renderTripleRow(node, qd) {
  const spec = termSpecFromTerm(qd.object);
  const nodeKey = selectKey(node);
  const oldHash = termKey(qd.subject) + '|' + qd.predicate.value + '|' + spec.type + '|' + spec.value + '|' + spec.lang + '|' + spec.dt;
  const baseKey = 'triple|' + oldHash;
  const rowAttr = ' data-subject="' + escAttr(nodeKey) + '" data-old-pred="' + escAttr(qd.predicate.value) + '" data-old-type="' + escAttr(spec.type) + '" data-old-value="' + escAttr(spec.value) + '" data-old-lang="' + escAttr(spec.lang) + '" data-old-dt="' + escAttr(spec.dt) + '"';
  let html = '<div class="triple-row" data-key="' + escAttr(baseKey) + '"' + rowAttr + '>';
  html += '<input class="triple-pred" type="text" list="dl-predicates" data-edit="triple" data-role="pred" data-key="' + escAttr(baseKey + '|pred') + '" value="' + escAttr(compactIri(qd.predicate.value)) + '" aria-label="' + escAttr(T('Predicaat', 'Predicate')) + '">';
  html += '<select class="triple-type" data-edit="triple" data-role="type" data-key="' + escAttr(baseKey + '|type') + '" aria-label="' + escAttr(T('Waardetype', 'Value type')) + '">' + tripleTypeOptions(spec.type) + '</select>';
  if (spec.type === 'blank') {
    html += '<span class="triple-blank"><button type="button" class="term mono" data-select="' + escAttr('_:' + spec.value) + '" title="' + escAttr(T('Open anonieme knoop', 'Open blank node')) + '">_:' + esc(spec.value) + '</button></span>';
  } else {
    html += '<input class="triple-value" type="text" data-edit="triple" data-role="value" data-key="' + escAttr(baseKey + '|value') + '" value="' + escAttr(spec.value) + '" aria-label="' + escAttr(T('Waarde', 'Value')) + '">';
    html += '<input class="triple-lang" type="text" data-edit="triple" data-role="lang" data-key="' + escAttr(baseKey + '|lang') + '" value="' + escAttr(spec.type === 'lang' ? (spec.lang || state.lang) : spec.lang) + '" placeholder="' + escAttr(T('taal', 'language')) + '" aria-label="' + escAttr(T('Taal', 'Language')) + '" title="' + escAttr(T('Taaltag (bijv. nl of en)', 'Language tag (e.g. nl or en)')) + '">';
  }
  const openBtn = isNamed(qd.object) ? '<button type="button" class="icon-btn" data-select="' + escAttr(qd.object.value) + '" title="' + escAttr(T('Open dit object', 'Open this object')) + '" aria-label="' + escAttr(T('Open dit object', 'Open this object')) + '">' + icon('arrow') + '</button>' : '';
  html += openBtn;
  html += '<button type="button" class="icon-btn danger-icon" data-action="delete-triple" title="' + escAttr(T('Deze eigenschap verwijderen', 'Remove this property')) + '" aria-label="' + escAttr(T('Deze eigenschap verwijderen', 'Remove this property')) + '">' + icon('x') + '</button>';
  html += '</div>';
  return html;
}

function renderGenericPropertiesSection(node) {
  const quads = q(node, null, null);
  const nodeKey = selectKey(node);
  const rawOpen = state.rawOpen && state.rawOpen.has(nodeKey);
  let html = '<div class="insp-section"><details class="raw-props" data-raw-node="' + escAttr(nodeKey) + '"' + (rawOpen ? ' open' : '') + '>';
  html += '<summary>' + esc(T('Alle eigenschappen bewerken', 'Edit all properties')) + ' <span class="summary-count">' + quads.length + '</span></summary>';
  if (quads.length) {
    html += '<div class="triple-list">';
    for (const qd of quads) html += renderTripleRow(node, qd);
    html += '</div>';
  } else {
    html += '<p class="insp-empty">' + esc(T('Dit object heeft nog geen eigenschappen.', 'This object has no properties yet.')) + '</p>';
  }
  html += '<div class="triple-add" data-node="' + escAttr(selectKey(node)) + '">'
    + '<div class="triple-add-title">' + esc(T('Eigenschap toevoegen', 'Add property')) + '</div>'
    + '<div class="triple-add-row">'
    + '<input class="triple-add-pred" type="text" list="dl-predicates" data-role="add-pred" placeholder="' + escAttr(T('predicaat, bijv. rdfs:label', 'predicate, e.g. rdfs:label')) + '" aria-label="' + escAttr(T('Predicaat voor nieuwe eigenschap', 'Predicate for new property')) + '">'
    + '<select class="triple-add-type" data-role="add-type" aria-label="' + escAttr(T('Waardetype voor nieuwe eigenschap', 'Value type for new property')) + '"><option value="literal">' + esc(T('tekst', 'string')) + '</option><option value="lang">' + esc(T('taaltekst', 'language string')) + '</option><option value="iri">IRI</option><option value="integer">' + esc(T('geheel getal', 'integer')) + '</option><option value="decimal">' + esc(T('decimaal', 'decimal')) + '</option><option value="boolean">' + esc(T('waar/onwaar', 'boolean')) + '</option><option value="date">' + esc(T('datum', 'date')) + '</option><option value="dateTime">' + esc(T('datum en tijd', 'dateTime')) + '</option><option value="duration">' + esc(T('duur', 'duration')) + '</option></select>'
    + '<input class="triple-add-lang" type="text" data-role="add-lang" placeholder="' + escAttr(T('taal', 'language')) + '" aria-label="' + escAttr(T('Taal voor nieuwe eigenschap', 'Language for new property')) + '">'
    + '<input class="triple-add-value" type="text" data-role="add-value" placeholder="' + escAttr(T('waarde', 'value')) + '" aria-label="' + escAttr(T('Waarde voor nieuwe eigenschap', 'Value for new property')) + '">'
    + '</div>'
    + '<button type="button" class="btn ghost small" data-action="add-triple">' + icon('plus') + ' ' + esc(T('Eigenschap toevoegen', 'Add property')) + '</button>'
    + '</div>';
  html += '</details></div>';
  return html;
}

function renderObjectActions(node) {
  const key = selectKey(node);
  const outgoing = q(node, null, null).length;
  const incoming = q(null, null, node).length;
  const isPolicy = isPolicyNode(node);
  const isRule = isRuleNode(node);
  let html = '<div class="insp-section"><h3>' + esc(T('Object beheren', 'Manage object')) + '</h3>';
  if (isNamed(node)) {
    const renameKey = keyFor('rename', node);
    html += '<div class="field"><label for="' + escAttr(renameKey) + '">' + esc(T('IRI wijzigen', 'Change IRI')) + '</label>'
      + '<div class="rename-form"><input id="' + escAttr(renameKey) + '" type="text" data-rename-input="' + escAttr(key) + '" value="' + escAttr(compactIri(node.value)) + '" aria-label="' + escAttr(T('Nieuwe IRI', 'New IRI')) + '">'
      + '<button type="button" class="btn ghost small" data-action="rename-node" data-node="' + escAttr(key) + '">' + esc(T('Wijzig IRI', 'Change IRI')) + '</button></div>'
      + '<span class="help">' + esc(T('Hernoemt dit object in de hele graaf. Een bestaande IRI wordt niet overschreven.', 'Renames this object in the entire graph. An existing IRI is not overwritten.')) + '</span></div>';
  }
  let note;
  if (isPolicy) note = T('Verwijdert dit beleid (' + outgoing + ' eigenschappen, ' + incoming + ' verwijzingen) en de regels die alleen aan dit beleid hangen.', 'Deletes this Policy (' + outgoing + ' properties, ' + incoming + ' references) and the Rules that belong only to this Policy.');
  else if (isRule) note = T('Verwijdert deze regel (' + outgoing + ' eigenschappen, ' + incoming + ' verwijzingen) inclusief de bijbehorende anonieme knopen.', 'Deletes this Rule (' + outgoing + ' properties, ' + incoming + ' references) including its blank nodes.');
  else if (isBlank(node)) note = T('Verwijdert deze anonieme knoop (' + outgoing + ' eigenschappen, ' + incoming + ' verwijzingen) en ruimt niet meer gebruikte anonieme knopen op.', 'Deletes this blank node (' + outgoing + ' properties, ' + incoming + ' references) and cleans up unused blank nodes.');
  else note = T('Verwijdert dit object (' + outgoing + ' eigenschappen, ' + incoming + ' verwijzingen). Gebruik Ongedaan maken (Ctrl/Cmd+Z) om terug te halen.', 'Deletes this object (' + outgoing + ' properties, ' + incoming + ' references). Use Undo (Ctrl/Cmd+Z) to restore.');
  html += '<p class="insp-note">' + esc(note) + '</p>';
  html += '<div class="insp-actions"><button type="button" class="btn danger" data-action="delete-node" data-node="' + escAttr(key) + '">' + esc(T('Verwijder dit object', 'Delete this object')) + '</button></div>';
  html += '</div>';
  return html;
}

function renderCollectionChildren(node) {
  const children = collectionChildren(node);
  if (!children.length) return '';
  let html = '<ul class="tree">';
  for (const ch of children) {
    const ts = typesOf(ch).filter(isNamed);
    const levels = ts.filter(t => t.value !== ODRL.Asset.value && t.value !== ODRL.AssetCollection.value && t.value !== ODRL.Party.value && t.value !== ODRL.PartyCollection.value);
    const levelHtml = levels.length
      ? levels.map(l => '<span class="node-level">' + esc(labelFor(l)) + '</span>').join(' ')
      : '<span class="node-level missing">' + esc(T('geen niveautype', 'no level type')) + '</span>';
    html += '<li class="tree-node"><div class="tree-node-head">' + termLink(ch) + ' ' + levelHtml + '</div>';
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
  html += '<div class="form-kind-row"><span class="badge type" title="' + escAttr(short.full) + '">' + esc(short.text) + '</span>' + issueBadgeHtml(getObjectIssues(node)) + '</div>';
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
    return '<div class="form-field"><div class="name">' + esc(name) + '</div><div class="value">' + valueHtml + '</div></div>';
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
  return f.names[state.lang] || f.names.nl || f.names.en || Object.values(f.names)[0] || compactIri(f.path ? f.path.value : '');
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
      return '<input type="text" data-edit="form-literal" data-key="' + escAttr(key) + '" data-node="' + escAttr(selectKey(node)) + '" data-pred="' + escAttr(pathIri) + '" data-lang="' + escAttr(editableLang) + '" data-literal-mode="lang" value="' + escAttr(v.value) + '" aria-label="' + escAttr(T('Bewerk ', 'Edit ') + fieldName(f)) + '">';
    }
    return '<span class="form-empty-value">—</span>' + (isNamed(v) ? termLink(v) : '');
  }
  if (isLiteral(v) || isLiteralViewer) {
    const dt = isLiteral(v) && v.datatype ? v.datatype.value : '';
    const val = isLiteral(v) ? literalDisplay(v) : String(v.value || '');
    return '<input type="text" data-edit="form-literal" data-key="' + escAttr(key) + '" data-node="' + escAttr(selectKey(node)) + '" data-pred="' + escAttr(pathIri) + '" data-lang="' + escAttr(isLiteral(v) && v.language ? v.language : '') + '" data-datatype="' + escAttr(dt) + '" data-literal-mode="' + (isLiteral(v) && v.language ? 'lang' : 'plain') + '" value="' + escAttr(val) + '" aria-label="' + escAttr(T('Bewerk ', 'Edit ') + fieldName(f)) + '">';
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
  for (const t of ODRL_ACTIONS) optionForNode(t, actions);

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
  // parties object of assigner/assignee without type
  for (const pred of [ODRL.assigner, ODRL.assignee]) for (const qd of q(null, pred, null)) if (isNamed(qd.object)) optionForNode(qd.object, parties);
  for (const qd of q(null, ODRL.target, null)) if (isNamed(qd.object)) optionForNode(qd.object, assets);

  const renderList = (id, map) => '<datalist id="' + id + '">' + [...map.values()]
    .sort((a, b) => a.label.localeCompare(b.label, 'nl'))
    .map(x => '<option value="' + escAttr(compactIri(x.iri)) + '">' + esc(x.label) + '</option>').join('') + '</datalist>';

  const predsMap = new Map();
  for (const p of allPredicatesForDatalist()) optionForNode(p, predsMap);
  const langsMap = new Map();
  for (const tag of ['nl', 'en', 'de', 'fr']) langsMap.set(tag, { iri: tag, label: tag });
  el.innerHTML = renderList('dl-parties', parties) + renderList('dl-assets', assets)
    + renderList('dl-leftoperands', leftOps) + renderList('dl-operators', ops)
    + renderList('dl-actions', actions) + renderList('dl-values', values)
    + renderList('dl-predicates', predsMap);
}
