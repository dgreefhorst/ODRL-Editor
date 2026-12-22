'use strict';

/* ==========================================================================
   ODRL editor — actions & events
   ========================================================================== */

function setFormLiteralValue(node, predIri, value, lang, datatypeIri, mode) {
  const pred = nn(predIri);
  if (mode === 'lang') {
    const l = lang || state.lang;
    for (const qd of state.store.getQuads(node, pred, null, null)) {
      if (isLiteral(qd.object) && ((qd.object.language || '').toLowerCase() === l.toLowerCase())) state.store.removeQuad(qd);
    }
    if (value && String(value).trim() !== '') addQuad(node, pred, lit(String(value), l));
  } else {
    removeQuads(node, pred, null);
    if (value && String(value).trim() !== '') {
      if (datatypeIri) addQuad(node, pred, lit(String(value), nn(datatypeIri)));
      else addQuad(node, pred, lit(String(value)));
    }
  }
}
function setFormIriValue(node, predIri, value) {
  const pred = nn(predIri);
  removeQuads(node, pred, null);
  const s = (value || '').trim();
  if (!s) return;
  const iri = resolveIri(s);
  if (iri) addQuad(node, pred, nn(iri));
}
function setConstraintRightNamed(c, value) {
  const s = String(value || '').trim();
  if (!s) { showToast(T('Een rightOperand mag niet leeg zijn.', 'A rightOperand must not be empty.')); return false; }
  const iri = resolveIri(s);
  if (!iri) return false;
  removeQuads(c, ODRL.rightOperand, null);
  addQuad(c, ODRL.rightOperand, nn(iri));
  return true;
}
function setConstraintRightLiteral(c, value, datatypeIri) {
  const v = String(value == null ? '' : value);
  if (!v.trim()) { showToast(T('Een rightOperand mag niet leeg zijn.', 'A rightOperand must not be empty.')); return false; }
  const dt = datatypeIri || XSD.string;
  removeQuads(c, ODRL.rightOperand, null);
  // If any existing value was a list, clean it up
  for (const old of objects(c, ODRL.rightOperand)) if (isRdfList(old)) removeListQuads(old);
  addQuad(c, ODRL.rightOperand, lit(v, nn(dt)));
  return true;
}
function setConstraintRightList(c, text) {
  const lines = String(text || '').split(/\r?\n/).map(s => s.trim()).filter(Boolean);
  const items = lines.map(s => {
    const iri = resolveIri(s);
    return iri ? nn(iri) : nn(s);
  });
  const old = objectFirst(c, ODRL.rightOperand);
  if (old && isRdfList(old)) removeListQuads(old);
  removeQuads(c, ODRL.rightOperand, null);
  if (!items.length) { showToast(T('Een rightOperand mag niet leeg zijn.', 'A rightOperand must not be empty.')); return false; }
  let head = null, prev = null;
  for (const item of items) {
    const cell = bn();
    addQuad(cell, RDF_FIRST, item);
    if (prev) addQuad(prev, RDF_REST, cell); else head = cell;
    prev = cell;
  }
  if (prev) addQuad(prev, RDF_REST, RDF_NIL);
  addQuad(c, ODRL.rightOperand, head);
  return true;
}

function handleTripleEdit(el) {
  const row = el.closest('.triple-row');
  if (!row) return;
  const subject = termFromSelection(row.dataset.subject);
  const target = findOutgoingQuad(subject, row.dataset.oldPred, row.dataset.oldType, row.dataset.oldValue, row.dataset.oldLang || '', row.dataset.oldDt || '');
  if (!subject || !target) { showToast(T('Eigenschap niet gevonden.', 'Property not found.')); renderAll(); return; }
  const predInput = row.querySelector('[data-role="pred"]');
  const typeSel = row.querySelector('[data-role="type"]');
  const valueInput = row.querySelector('[data-role="value"]');
  const langInput = row.querySelector('[data-role="lang"]');
  const predStr = predInput ? predInput.value.trim() : '';
  const predIri = predStr ? resolveIri(predStr) : '';
  if (!predIri || !/^[a-zA-Z][a-zA-Z0-9+.-]*:/.test(predIri)) {
    showToast(T('Gebruik een geldige absolute predicaat-IRI.', 'Use a valid absolute predicate IRI.'));
    renderAll();
    return;
  }
  const newType = typeSel ? typeSel.value : row.dataset.oldType;
  state.rawOpen.add(selectKey(subject));
  if (newType === 'blank') {
    mutate(() => {
      state.store.removeQuad(target);
      addQuad(subject, nn(predIri), target.object);
    }, { select: state.selectedIri });
    return;
  }
  const newValue = valueInput ? valueInput.value : '';
  if (!newValue.trim()) {
    showToast(T('Waarde mag niet leeg zijn; gebruik de verwijderknop om de eigenschap te wissen.', 'Value must not be empty; use the delete button to clear the property.'));
    renderAll();
    return;
  }
  const newLang = langInput ? langInput.value.trim() : '';
  const newObj = termFromLiteralSpec(newType, newValue, newLang, '', null);
  if (!newObj || (isNamed(newObj) && !/^[a-zA-Z][a-zA-Z0-9+.-]*:/.test(newObj.value))) {
    showToast(T('De waarde is ongeldig voor dit type.', 'The value is invalid for this type.'));
    renderAll();
    return;
  }
  mutate(() => {
    state.store.removeQuad(target);
    addQuad(subject, nn(predIri), newObj);
    cleanupUnreferencedBlanks();
  }, { select: state.selectedIri });
}

function handleEdit(el) {
  const edit = el.dataset.edit;
  if (!edit) return;
  const key = el.dataset.key || null;
  if (edit === 'group-dim') {
    const dim = el.dataset.dim;
    if (el.checked) state.groupingDims.add(dim); else state.groupingDims.delete(dim);
    state.expanded.clear();
    renderAll();
    restoreFocus(key);
    return;
  }
  if (edit === 'triple') {
    handleTripleEdit(el);
    return;
  }
  let mutated = false;
  const nodeIri = el.dataset.node;
  const node = nodeIri ? termFromSelection(nodeIri) : null;
  const predIri = el.dataset.pred;
  const lang = el.dataset.lang !== undefined ? el.dataset.lang : '';

  switch (edit) {
    case 'label': {
      const preferTitle = el.dataset.preferTitle === '1';
      mutate(() => setLabelValue(node, lang, el.value, preferTitle), { focusKey: key });
      mutated = true;
      break;
    }
    case 'definition': {
      const preferDescription = el.dataset.preferDescription === '1';
      mutate(() => setDefinitionValue(node, lang, el.value, preferDescription), { focusKey: key });
      mutated = true;
      break;
    }
    case 'date': {
      mutate(() => setDateLiteral(node, nn(predIri), el.value), { focusKey: key });
      mutated = true;
      break;
    }
    case 'iri-single': {
      mutate(() => setSingleNode(node, nn(predIri), el.value), { focusKey: key });
      mutated = true;
      break;
    }
    case 'policy-type': {
      mutate(() => setPolicyType(node, el.value), { focusKey: key });
      mutated = true;
      break;
    }
    case 'rule-type': {
      mutate(() => setRuleType(node, el.value), { focusKey: key });
      mutated = true;
      break;
    }
    case 'rule-action': {
      mutate(() => setRuleAction(node, el.value), { focusKey: key });
      mutated = true;
      break;
    }
    case 'marker': {
      const markerKind = el.dataset.marker;
      mutate(() => toggleMarker(node, markerKind, el.checked), { focusKey: key });
      mutated = true;
      break;
    }
    case 'dimension': {
      const dimIri = el.dataset.dim;
      mutate(() => setDimensionValue(node, dimIri, el.value), { focusKey: key });
      mutated = true;
      break;
    }
    case 'constraint-left': {
      if (!el.value.trim()) { showToast(T('Een leftOperand mag niet leeg zijn.', 'A leftOperand must not be empty.')); renderAll(); break; }
      mutate(() => setSingleNode(node, ODRL.leftOperand, el.value), { focusKey: key });
      mutated = true;
      break;
    }
    case 'constraint-operator': {
      mutate(() => setSingleNode(node, ODRL.operator, el.value), { focusKey: key });
      mutated = true;
      break;
    }
    case 'constraint-right-named': {
      if (!el.value.trim()) { showToast(T('Een rightOperand mag niet leeg zijn.', 'A rightOperand must not be empty.')); renderAll(); break; }
      mutate(() => { setConstraintRightNamed(node, el.value); }, { focusKey: key });
      mutated = true;
      break;
    }
    case 'constraint-right-literal': {
      if (!el.value.trim()) { showToast(T('Een rightOperand mag niet leeg zijn.', 'A rightOperand must not be empty.')); renderAll(); break; }
      const cur = objectFirst(node, ODRL.rightOperand);
      let dt = XSD.string;
      if (cur && isLiteral(cur) && cur.datatype) dt = nn(cur.datatype.value);
      mutate(() => { setConstraintRightLiteral(node, el.value, dt.value); }, { focusKey: key });
      mutated = true;
      break;
    }
    case 'constraint-right-datatype': {
      const cur = objectFirst(node, ODRL.rightOperand);
      if (!cur || !isLiteral(cur)) { renderAll(); break; }
      mutate(() => { setConstraintRightLiteral(node, cur.value, el.value); }, { focusKey: key });
      mutated = true;
      break;
    }
    case 'constraint-right-list': {
      mutate(() => { setConstraintRightList(node, el.value); }, { focusKey: key });
      mutated = true;
      break;
    }
    case 'form-literal': {
      const mode = el.dataset.literalMode || 'plain';
      mutate(() => setFormLiteralValue(node, predIri, el.value, el.dataset.lang || '', el.dataset.datatype || '', mode), { focusKey: key });
      mutated = true;
      break;
    }
    case 'form-iri': {
      mutate(() => setFormIriValue(node, predIri, el.value), { focusKey: key });
      mutated = true;
      break;
    }
    default: break;
  }
  if (!mutated) renderAll();
}

function showUnsavedDialog(actionLabel) {
  const dlg = document.getElementById('unsaved-dialog');
  const text = document.getElementById('unsaved-text');
  if (!dlg || typeof dlg.showModal !== 'function') {
    const ok = window.confirm(T(
      'Het project bevat wijzigingen die nog niet zijn opgeslagen. Eerst opslaan voordat u ' + actionLabel + '?',
      'The project contains changes that have not been saved. Save them first before you ' + actionLabel + '?'
    ));
    return Promise.resolve(ok ? 'export' : 'cancel');
  }
  if (text) {
    text.textContent = T(
      'Het project bevat wijzigingen die nog niet zijn opgeslagen. Wilt u deze wijzigingen eerst opslaan voordat u ' + actionLabel + '?',
      'The project contains changes that have not been saved. Do you want to save these changes first before you ' + actionLabel + '?'
    );
  }
  return new Promise(resolve => {
    const cleanup = (choice) => {
      dlg.removeEventListener('click', onClick);
      dlg.removeEventListener('cancel', onCancel);
      try { dlg.close(); } catch (err) { /* ignore */ }
      resolve(choice);
    };
    const onClick = (e) => {
      if (e.target === dlg) { cleanup('cancel'); return; }
      const btn = e.target.closest('[data-modal-action]');
      if (!btn) return;
      cleanup(btn.dataset.modalAction);
    };
    const onCancel = (e) => { e.preventDefault(); cleanup('cancel'); };
    dlg.addEventListener('click', onClick);
    dlg.addEventListener('cancel', onCancel);
    dlg.showModal();
    const primary = dlg.querySelector('[data-modal-action="export"]');
    if (primary) primary.focus();
  });
}

async function guardDocumentReplacement(actionLabel) {
  if (!isDocumentDirty()) return true;
  const choice = await showUnsavedDialog(actionLabel);
  if (choice === 'cancel') return false;
  if (choice === 'export') return await downloadTurtle();
  return choice === 'discard';
}

function resetToNewProject() {
  state.store = new N3.Store();
  state.prefixes = Object.assign({}, COMMON_PREFIXES);
  state.undo = [];
  state.redo = [];
  state.sourceText = '';
  state.sourceDirty = false;
  state.sourceError = null;
  state.parseError = null;
  state.sourceVersion = -1;
  state.graphVersion += 1;
  state.checksCache = null;
  state.activePolicyIri = null;
  state.selectedIri = null;
  state.projectFiles = [];
  resetViewStateForGraph();
  markDocumentClean();
  ensureSelections();
}

async function startNewProject() {
  const proceed = await guardDocumentReplacement(T('een nieuw project start', 'start a new project'));
  if (!proceed) return;
  resetToNewProject();
  renderAll();
  showToast(T('Nieuw project gestart.', 'New project started.'));
}

function createNewPolicyDocument() {
  const info = newPolicyTypeInfo(state.newPolicyType || 'set');
  const ns = state.prefixes.ex || 'https://voorbeeld.overheid.nl/odrl/';
  const slug = { set: 'beleid', offer: 'aanbod', agreement: 'overeenkomst', request: 'verzoek' }[info.key] || 'beleid';
  let n = 1;
  let iri = ns + slug + '-' + n;
  while (nodeExists(iri)) { n += 1; iri = ns + slug + '-' + n; }
  const node = nn(iri);
  mutate(() => {
    addQuad(node, RDF_TYPE, info.type);
    addQuad(node, ODRL.uid, node);
    addQuad(node, DCT_TITLE, lit(info.title, state.lang));
    addQuad(node, DCT_DESC, lit('', state.lang));
    addQuad(node, DCT_ISSUED, lit(todayIso(), XSD.date));
    addQuad(node, SCHEMA_VALID_FROM, lit(todayIso(), XSD.date));
    state.tab = 'policy';
    state.resetCanvasScroll = true;
  }, { policy: node.value, select: node.value, toast: T(info.docName + ' toegevoegd aan project.', info.docName + ' added to the project.') });
}

async function handleSelectedFiles(files, inputEl) {
  if (!files || !files.length) return;
  const fail = (message) => {
    if (inputEl) inputEl.value = '';
    state.parseError = message;
    renderAll();
    showToast(message);
  };
  const fileList = Array.from(files);
  const quads = [];
  const prefixes = {};
  try {
    for (const file of fileList) {
      let text;
      try {
        text = await file.text();
      } catch (err) {
        fail(T('Bestand "' + file.name + '" kon niet worden gelezen.', 'File "' + file.name + '" could not be read.'));
        return;
      }
      let parsed;
      try {
        parsed = await parseTurtle(text);
      } catch (err) {
        fail(T('Bestand "' + file.name + '" kon niet worden gelezen: ' + (err && err.message ? err.message : String(err)), 'File "' + file.name + '" could not be read: ' + (err && err.message ? err.message : String(err))));
        return;
      }
      quads.push(...parsed.quads);
      Object.assign(prefixes, parsed.prefixes || {});
    }
    if (inputEl) inputEl.value = '';
    const addedNames = fileList.map(f => f.name);
    const single = fileList.length === 1;
    mutate(() => {
      for (const qd of quads) state.store.addQuad(qd);
      state.prefixes = Object.assign({}, state.prefixes, prefixes);
      for (const name of addedNames) if (!state.projectFiles.includes(name)) state.projectFiles.push(name);
      state.parseError = null;
      state.sourceVersion = -1;
      for (const d of getDimensions()) state.groupingDims.add(d.iri);
      state.tab = 'policy';
      state.resetCanvasScroll = true;
      if (!state.activePolicyIri) state.activePolicyIri = pickDefaultPolicy();
      if (!state.selectedIri && state.activePolicyIri) state.selectedIri = state.activePolicyIri;
    }, {
      toast: single
        ? T('Bestand "' + addedNames[0] + '" toegevoegd aan het project.', 'File "' + addedNames[0] + '" added to the project.')
        : T(addedNames.length + ' bestanden toegevoegd aan het project.', addedNames.length + ' files added to the project.')
    });
  } catch (err) {
    fail(T('Bestand kon niet worden gelezen: ' + (err && err.message ? err.message : String(err)), 'File could not be read: ' + (err && err.message ? err.message : String(err))));
  }
}

function applySourceText(text) {
  parseTurtle(text).then(({ quads, prefixes }) => {
    const before = snapshotQuads();
    state.undo.push(before);
    state.redo = [];
    state.store = new N3.Store(quads);
    state.prefixes = mergePrefixes(prefixes);
    state.sourceText = text;
    state.sourceDirty = false;
    state.sourceError = null;
    state.parseError = null;
    state.graphVersion += 1;
    state.checksCache = null;
    state.sourceVersion = state.graphVersion;
    resetViewStateForGraph();
    if (!state.projectFiles.length) state.projectFiles.push(T('Bron (Turtle)', 'Source (Turtle)'));
    // preserve active selection if it still exists
    const policies = getAllPolicies();
    if (!state.activePolicyIri || !policies.some(p => p.value === state.activePolicyIri)) {
      state.activePolicyIri = pickDefaultPolicy();
    }
    if (!state.selectedIri || !isKnownNodeValue(state.selectedIri)) state.selectedIri = state.activePolicyIri;
    refreshDocumentDirty();
    ensureSelections();
    renderAll();
    showToast(T('Bron toegepast.', 'Source applied.'));
  }).catch(err => {
    state.sourceError = T('Turtle kon niet worden gelezen: ' + (err && err.message ? err.message : String(err)), 'Turtle could not be read: ' + (err && err.message ? err.message : String(err)));
    renderAll();
  });
}

function addTripleFromForm(actionEl) {
  const box = actionEl.closest('.triple-add');
  if (!box) return;
  const subject = termFromSelection(box.dataset.node);
  const predInput = box.querySelector('[data-role="add-pred"]');
  const typeSel = box.querySelector('[data-role="add-type"]');
  const valInput = box.querySelector('[data-role="add-value"]');
  const langInput = box.querySelector('[data-role="add-lang"]');
  const predStr = predInput ? predInput.value.trim() : '';
  const value = valInput ? valInput.value : '';
  const type = typeSel ? typeSel.value : 'literal';
  if (!subject || !predStr || !value.trim()) {
    showToast(T('Vul een predicaat en een waarde in.', 'Enter a predicate and a value.'));
    return;
  }
  const predIri = resolveIri(predStr);
  if (!predIri || !/^[a-zA-Z][a-zA-Z0-9+.-]*:/.test(predIri)) {
    showToast(T('Gebruik een geldige absolute predicaat-IRI.', 'Use a valid absolute predicate IRI.'));
    return;
  }
  const obj = termFromLiteralSpec(type, value, langInput ? langInput.value.trim() : '', '', null);
  if (!obj || (isNamed(obj) && !/^[a-zA-Z][a-zA-Z0-9+.-]*:/.test(obj.value))) {
    showToast(T('De waarde is ongeldig voor dit type.', 'The value is invalid for this type.'));
    return;
  }
  state.rawOpen.add(selectKey(subject));
  mutate(() => {
    addQuad(subject, nn(predIri), obj);
  }, { select: state.selectedIri, toast: T('Eigenschap toegevoegd.', 'Property added.') });
}

function deleteTripleFromRow(actionEl) {
  const row = actionEl.closest('.triple-row');
  if (!row) return;
  const subject = termFromSelection(row.dataset.subject);
  const target = findOutgoingQuad(subject, row.dataset.oldPred, row.dataset.oldType, row.dataset.oldValue, row.dataset.oldLang || '', row.dataset.oldDt || '');
  if (!subject || !target) { renderAll(); return; }
  state.rawOpen.add(selectKey(subject));
  mutate(() => {
    state.store.removeQuad(target);
    cleanupUnreferencedBlanks();
  }, { select: state.selectedIri, toast: T('Eigenschap verwijderd.', 'Property removed.') });
}

function deleteSelectedNode(actionEl) {
  const key = actionEl.dataset.node;
  const term = termFromSelection(key);
  if (!term) return;
  const wasActive = state.activePolicyIri === key;
  state.rawOpen.delete(key);
  mutate(() => {
    deleteTermGraph(term);
    if (wasActive) state.activePolicyIri = null;
  }, { select: null, toast: T('Object verwijderd. Ongedaan maken kan met Ctrl/Cmd+Z.', 'Object deleted. Undo is available with Ctrl/Cmd+Z.') });
}

function renameSelectedNode(actionEl) {
  const oldKey = actionEl.dataset.node;
  if (!oldKey || oldKey.startsWith('_:')) return;
  const form = actionEl.closest('.rename-form');
  const input = form ? form.querySelector('input') : null;
  const newRaw = input ? input.value.trim() : '';
  const newIri = resolveIri(newRaw);
  if (!newIri || !/^[a-zA-Z][a-zA-Z0-9+.-]*:/.test(newIri)) {
    showToast(T('Gebruik een geldige absolute IRI.', 'Use a valid absolute IRI.'));
    return;
  }
  if (newIri === oldKey) { renderAll(); return; }
  if (nodeExists(newIri)) {
    showToast(T('Deze IRI bestaat al; kies een unieke IRI.', 'This IRI already exists; choose a unique IRI.'));
    return;
  }
  const wasActive = state.activePolicyIri === oldKey;
  mutate(() => {
    renameNodeGraph(oldKey, newIri);
  }, {
    policy: wasActive ? newIri : state.activePolicyIri,
    select: newIri,
    toast: T('IRI gewijzigd.', 'IRI changed.')
  });
}

async function downloadTurtle() {
  try {
    const usedSource = !!(state.sourceDirty && state.sourceText);
    const txt = usedSource ? state.sourceText : await serializeTurtle();
    const blob = new Blob([txt], { type: 'text/turtle;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = T('odrl-beleid.ttl', 'odrl-policy.ttl');
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1500);
    if (usedSource) state.sourceDirty = false;
    markDocumentClean();
    renderAll();
    showToast(T('Turtle-bestand gedownload.', 'Turtle file downloaded.'));
    return true;
  } catch (err) {
    showToast(T('Downloaden mislukte: ' + (err && err.message ? err.message : String(err)), 'Download failed: ' + (err && err.message ? err.message : String(err))));
    return false;
  }
}
function copySource() {
  const ta = document.getElementById('source-editor');
  const text = ta ? ta.value : state.sourceText;
  if (!text) { showToast(T('Er is nog geen bron om te kopiëren.', 'There is no source to copy yet.')); return; }
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(text).then(() => showToast(T('Turtle-bron gekopieerd.', 'Turtle source copied.'))).catch(() => showToast(T('Kopiëren mislukte.', 'Copy failed.')));
  } else {
    showToast(T('Kopiëren is niet beschikbaar in deze omgeving.', 'Copying is not available in this environment.'));
  }
}
function resetSource() {
  state.sourceDirty = false;
  state.sourceError = null;
  state.sourceText = '';
  state.sourceVersion = -1;
  renderAll();
  ensureSourceText(true);
}

function handleClick(e) {
  const langEl = e.target.closest('.lang-switch [data-lang]');
  if (langEl) {
    state.lang = langEl.dataset.lang === 'en' ? 'en' : 'nl';
    renderAll();
    return;
  }
  const actionEl = e.target.closest('[data-action]');
  if (actionEl) {
    const action = actionEl.dataset.action;
    if (action === 'undo') { undo(); return; }
    if (action === 'redo') { redo(); return; }
    if (action === 'export') { downloadTurtle(); return; }
    if (action === 'new-project') { startNewProject(); return; }
    if (action === 'new-policy') { createNewPolicyDocument(); return; }
    if (action === 'add-rule') { addRule(actionEl.dataset.ruleKind || 'permission'); return; }
    if (action === 'delete-rule') { removeRuleFromPolicy(actionEl.dataset.rule); return; }
    if (action === 'delete-node') { deleteSelectedNode(actionEl); return; }
    if (action === 'rename-node') { renameSelectedNode(actionEl); return; }
    if (action === 'add-triple') { addTripleFromForm(actionEl); return; }
    if (action === 'delete-triple') { deleteTripleFromRow(actionEl); return; }
    if (action === 'new-version') { createNewVersion(); return; }
    if (action === 'add-constraint') { addConstraintToRule(nn(actionEl.dataset.rule)); return; }
    if (action === 'remove-constraint') { removeConstraintFromRule(actionEl.dataset.rule, actionEl.dataset.constraint); return; }
    if (action === 'toggle-expand') {
      const k = actionEl.dataset.key;
      if (!k) return;
      if (state.expanded.has(k)) state.expanded.delete(k); else state.expanded.add(k);
      renderAll();
      restoreFocus(k);
      return;
    }
    if (action === 'toggle-sidebar-group') {
      const k = actionEl.dataset.key;
      if (!k) return;
      if (state.sidebarExpanded.has(k)) state.sidebarExpanded.delete(k); else state.sidebarExpanded.add(k);
      renderAll();
      restoreFocus(k);
      return;
    }
    if (action === 'expand-all') {
      for (const k of collectAllExpandKeys()) state.expanded.add(k);
      renderAll();
      return;
    }
    if (action === 'collapse-all') {
      state.expanded.clear();
      renderAll();
      return;
    }
    if (action === 'toggle-source') {
      state.tab = state.tab === 'source' ? 'policy' : 'source';
      state.resetCanvasScroll = true;
      renderAll();
      return;
    }
    if (action === 'toggle-help') {
      state.tab = state.tab === 'help' ? 'policy' : 'help';
      state.resetCanvasScroll = true;
      renderAll();
      return;
    }
    if (action === 'apply-source') {
      const ta = document.getElementById('source-editor');
      if (ta) { state.sourceText = ta.value; state.sourceDirty = true; }
      applySourceText(state.sourceText || '');
      return;
    }
    if (action === 'copy-source') { copySource(); return; }
    if (action === 'reset-source') { resetSource(); return; }
    if (action === 'toggle-inspector') {
      document.body.classList.toggle('inspector-open');
      return;
    }
    return;
  }
  const tabEl = e.target.closest('[data-tab]');
  if (tabEl) {
    if (tabEl.dataset.tab === 'policy') {
      state.tab = 'policy';
      state.resetCanvasScroll = true;
      renderAll();
    }
    return;
  }
  const selectEl = e.target.closest('[data-select]');
  if (selectEl) {
    if (selectEl.dataset.policy) {
      state.activePolicyIri = selectEl.dataset.policy;
      state.tab = 'policy';
      state.resetCanvasScroll = true;
      state.expanded.clear();
      state.rawOpen.clear();
    }
    const sel = selectEl.dataset.select;
    state.selectedIri = sel && isKnownNodeValue(sel) ? sel : null;
    state.resetInspectorScroll = true;
    if (window.innerWidth <= 1180) document.body.classList.add('inspector-open');
    renderAll();
    return;
  }
}

function handleChange(e) {
  const el = e.target;
  if (el.id === 'new-policy-type' || el.id === 'empty-policy-type') {
    state.newPolicyType = NEW_POLICY_TYPES.some(t => t.key === el.value) ? el.value : 'set';
    syncNewPolicyTypeSelects();
    return;
  }
  if (el.id === 'file-input') {
    const files = Array.from(el.files || []);
    if (!files.length) return;
    handleSelectedFiles(files, el);
    return;
  }
  if (el.id === 'source-editor') {
    return;
  }
  if (el.matches('[data-edit]')) {
    handleEdit(el);
  }
}

function handleInput(e) {
  const el = e.target;
  if (el.id === 'object-search') {
    state.objectQuery = el.value;
    renderObjectSearchResults();
    return;
  }
  if (el.id === 'source-editor') {
    state.sourceText = el.value;
    state.sourceDirty = true;
    state.sourceError = null;
    updateActiveDocumentIndicator();
    const resetBtn = document.querySelector('[data-action="reset-source"]');
    if (resetBtn) resetBtn.disabled = false;
  }
}

function handleKeydown(e) {
  const target = e.target;
  const typing = target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.tagName === 'SELECT' || target.isContentEditable);
  if ((e.metaKey || e.ctrlKey) && !e.altKey && e.key.toLowerCase() === 'z') {
    if (typing) return; // let native undo work in fields
    e.preventDefault();
    if (e.shiftKey) redo(); else undo();
    return;
  }
  if (e.key === 'Escape') {
    document.body.classList.remove('inspector-open');
  }
}

function syncTopbarHeight() {
  const tb = document.querySelector('.topbar');
  if (!tb) return;
  const h = Math.round(tb.getBoundingClientRect().height);
  if (h > 0) document.documentElement.style.setProperty('--topbar-height', h + 'px');
}

function bindEvents() {
  document.addEventListener('click', handleClick);
  document.addEventListener('change', handleChange);
  document.addEventListener('input', handleInput);
  document.addEventListener('keydown', handleKeydown);
  document.addEventListener('toggle', (e) => {
    const d = e.target;
    if (d && d.matches && d.matches('details.raw-props')) {
      const k = d.dataset.rawNode;
      if (!state.rawOpen) state.rawOpen = new Set();
      if (d.open) state.rawOpen.add(k); else state.rawOpen.delete(k);
    }
  }, true);
  window.addEventListener('resize', syncTopbarHeight);
  document.addEventListener('dragover', (e) => {
    if (!e.dataTransfer || !Array.from(e.dataTransfer.types || []).includes('Files')) return;
    e.preventDefault();
    document.body.classList.add('drag-over');
  });
  document.addEventListener('dragleave', (e) => {
    if (e.relatedTarget === null) document.body.classList.remove('drag-over');
  });
  document.addEventListener('drop', (e) => {
    if (!e.dataTransfer || !e.dataTransfer.files || !e.dataTransfer.files.length) return;
    e.preventDefault();
    document.body.classList.remove('drag-over');
    handleSelectedFiles(Array.from(e.dataTransfer.files), null);
  });
  const tb = document.querySelector('.topbar');
  if (tb && window.ResizeObserver) new ResizeObserver(syncTopbarHeight).observe(tb);
}

async function initEditor() {
  bindEvents();
  // De editor start bewust leeg; bestanden worden via Open Turtle of slepen-en-neerzetten geladen.
  state.store = new N3.Store();
  state.activePolicyIri = null;
  state.selectedIri = null;
  state.projectFiles = [];
  resetViewStateForGraph();
  markDocumentClean();
  ensureSelections();
  renderAll();
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initEditor);
} else {
  initEditor();
}
