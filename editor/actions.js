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
  const valueInput = row.querySelector('[data-role="value"]');
  const langInput = row.querySelector('[data-role="lang"]');
  const predIri = row.dataset.oldPred || '';
  if (!predIri || !/^[a-zA-Z][a-zA-Z0-9+.-]*:/.test(predIri)) {
    showToast(T('Gebruik een geldige absolute predicaat-IRI.', 'Use a valid absolute predicate IRI.'));
    renderAll();
    return;
  }
  const newType = row.dataset.oldType;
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
  if (edit === 'grouping-dim') {
    state.groupingDims = new Set(el.value ? [el.value] : []);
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
      updateDraftIriPreview();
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
    case 'literal-single': {
      const dt = el.dataset.datatype || '';
      const mode = lang ? 'lang' : 'plain';
      mutate(() => setFormLiteralValue(node, predIri, el.value, lang, dt, mode), { focusKey: key });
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
    case 'logical-operator': {
      mutate(() => setLogicalOperator(node, el.value), { focusKey: key });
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

function normalizePrefixName(raw) {
  let s = String(raw || '').trim();
  if (s.endsWith(':')) s = s.slice(0, -1).trim();
  if (!/^[A-Za-z][A-Za-z0-9._-]*$/.test(s)) return null;
  if (s.endsWith('.')) return null;
  return s;
}

function normalizeProjectPrefix(raw) {
  let s = String(raw || '').trim();
  if (!s || /\s/.test(s)) return null;
  if (!/^[a-zA-Z][a-zA-Z0-9+.-]*:/.test(s)) return null;
  if (/^[a-zA-Z][a-zA-Z0-9+.-]*:\/\//.test(s)) {
    try { new URL(s); } catch (err) { return null; }
  }
  if (!/[\/#:]$/.test(s)) s += '/';
  return s;
}

function resetToNewProject(prefix, prefixName) {
  state.store = new N3.Store();
  state.prefixes = Object.assign({}, COMMON_PREFIXES);
  state.projectPrefix = prefix || null;
  state.projectPrefixName = prefixName || null;
  if (prefix && prefixName) state.prefixes[prefixName] = prefix;
  state.projectActive = true;
  state.undo = [];
  state.redo = [];
  state.sourceText = '';
  state.sourceDirty = false;
  state.sourceError = null;
  state.parseError = null;
  state.sourceVersion = -1;
  state.graphVersion += 1;
  state.checksCache = null;
  invalidateGraphCaches();
  state.activePolicyIri = null;
  state.selectedIri = null;
  state.tab = 'policy';
  state.projectFiles = [];
  state.projectFilesOpen = false;
  resetViewStateForGraph();
  markDocumentClean();
  ensureSelections();
}

function askProjectPrefix(options) {
  const o = options || {};
  const editing = o.mode === 'edit';
  return new Promise(resolve => {
    const dlg = document.getElementById('new-project-dialog');
    const form = document.getElementById('new-project-form');
    const nameInput = document.getElementById('new-project-prefix-name');
    const input = document.getElementById('new-project-prefix');
    const nameErrorEl = document.getElementById('new-project-prefix-name-error');
    const errorEl = document.getElementById('new-project-prefix-error');
    const titleEl = document.getElementById('new-project-title');
    const textEl = document.getElementById('new-project-dialog-text');
    const submitBtn = form ? form.querySelector('button[type="submit"]') : null;
    const cancelBtn = form ? form.querySelector('[data-new-project-cancel]') : null;
    if (!dlg || !form || !nameInput || !input) { resolve(null); return; }
    applyStaticTranslations();
    if (titleEl) titleEl.textContent = T(editing ? STATIC_I18N.nl.project_settings_dialog_title : STATIC_I18N.nl.new_project_dialog_title, editing ? STATIC_I18N.en.project_settings_dialog_title : STATIC_I18N.en.new_project_dialog_title);
    if (textEl) textEl.textContent = T(editing ? STATIC_I18N.nl.project_settings_dialog_text : STATIC_I18N.nl.new_project_dialog_text, editing ? STATIC_I18N.en.project_settings_dialog_text : STATIC_I18N.en.new_project_dialog_text);
    if (submitBtn) submitBtn.textContent = T(editing ? STATIC_I18N.nl.save : STATIC_I18N.nl.create, editing ? STATIC_I18N.en.save : STATIC_I18N.en.create);
    nameInput.value = o.name !== undefined ? o.name : (state.projectPrefixName || 'ex');
    input.value = o.prefix !== undefined ? o.prefix : (state.projectPrefix || '');
    if (nameErrorEl) { nameErrorEl.hidden = true; nameErrorEl.textContent = ''; }
    if (errorEl) { errorEl.hidden = true; errorEl.textContent = ''; }
    let settled = false;
    const finish = (value) => {
      if (settled) return;
      settled = true;
      form.removeEventListener('submit', onSubmit);
      nameInput.removeEventListener('input', onNameInput);
      input.removeEventListener('input', onInput);
      if (cancelBtn) cancelBtn.removeEventListener('click', onCancel);
      dlg.removeEventListener('cancel', onCancel);
      dlg.removeEventListener('click', onBackdrop);
      if (typeof dlg.close === 'function' && dlg.open) dlg.close();
      else dlg.removeAttribute('open');
      resolve(value);
    };
    const setError = (el, text) => {
      if (!el) return;
      el.textContent = text || '';
      el.hidden = !text;
    };
    const onSubmit = (e) => {
      e.preventDefault();
      const prefixName = normalizePrefixName(nameInput.value);
      const prefix = normalizeProjectPrefix(input.value);
      let nameMsg = '';
      let prefixMsg = '';
      if (!prefixName) nameMsg = T(STATIC_I18N.nl.new_project_prefix_name_invalid, STATIC_I18N.en.new_project_prefix_name_invalid);
      if (!prefix) prefixMsg = T(STATIC_I18N.nl.new_project_prefix_invalid, STATIC_I18N.en.new_project_prefix_invalid);
      if (!nameMsg && !prefixMsg && COMMON_PREFIXES[prefixName] && COMMON_PREFIXES[prefixName] !== prefix) {
        nameMsg = T(STATIC_I18N.nl.new_project_prefix_name_reserved, STATIC_I18N.en.new_project_prefix_name_reserved);
      }
      setError(nameErrorEl, nameMsg);
      setError(errorEl, prefixMsg);
      if (nameMsg) { nameInput.focus(); nameInput.select(); return; }
      if (prefixMsg) { input.focus(); input.select(); return; }
      finish({ name: prefixName, prefix });
    };
    const onNameInput = () => setError(nameErrorEl, '');
    const onInput = () => setError(errorEl, '');
    const onCancel = (e) => { if (e) e.preventDefault(); finish(null); };
    const onBackdrop = (e) => { if (e.target === dlg) finish(null); };
    form.addEventListener('submit', onSubmit);
    nameInput.addEventListener('input', onNameInput);
    input.addEventListener('input', onInput);
    if (cancelBtn) cancelBtn.addEventListener('click', onCancel);
    dlg.addEventListener('cancel', onCancel);
    dlg.addEventListener('click', onBackdrop);
    if (typeof dlg.showModal === 'function') dlg.showModal();
    else dlg.setAttribute('open', '');
    nameInput.focus();
    nameInput.select();
  });
}

async function startNewProject() {
  const proceed = await guardDocumentReplacement(T('een nieuw project start', 'start a new project'));
  if (!proceed) return;
  const settings = await askProjectPrefix();
  if (!settings) return;
  resetToNewProject(settings.prefix, settings.name);
  renderAll();
  showToast(T('Nieuw project gestart.', 'New project started.'));
}

async function editProjectPrefix() {
  if (!state.projectActive) return;
  const oldName = state.projectPrefixName || '';
  const oldPrefix = state.projectPrefix || projectIriBase();
  const settings = await askProjectPrefix({ mode: 'edit', name: oldName, prefix: oldPrefix });
  if (!settings) return;
  if (settings.name === oldName && settings.prefix === oldPrefix) return;
  if (oldName && state.prefixes[oldName] === state.projectPrefix) delete state.prefixes[oldName];
  state.projectPrefixName = settings.name;
  state.projectPrefix = settings.prefix;
  state.prefixes[settings.name] = settings.prefix;
  renderAll();
  showToast(T('Projectinstellingen opgeslagen.', 'Project settings saved.'));
}

function createNewPolicyDocument() {
  const info = newPolicyTypeInfo(state.newPolicyType || 'set');
  const ns = projectIriBase();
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
    state.readObjectIri = null;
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
  const perFileQuads = [];
  const prefixes = {};
  try {
    for (let fi = 0; fi < fileList.length; fi++) {
      const file = fileList[fi];
      let text;
      try {
        text = await file.text();
      } catch (err) {
        fail(T('Bestand "' + file.name + '" kon niet worden gelezen.', 'File "' + file.name + '" could not be read.'));
        return;
      }
      let parsed;
      try {
        parsed = await parseTurtle(text, { blankNodePrefix: '_:f' + (fi + 1) + '_' });
      } catch (err) {
        fail(T('Bestand "' + file.name + '" kon niet worden gelezen: ' + (err && err.message ? err.message : String(err)), 'File "' + file.name + '" could not be read: ' + (err && err.message ? err.message : String(err))));
        return;
      }
      perFileQuads.push(parsed.quads);
      quads.push(...parsed.quads);
      Object.assign(prefixes, parsed.prefixes || {});
    }
    if (inputEl) inputEl.value = '';
    const addedNames = fileList.map(f => f.name);
    const fileEntries = fileList.map((file, idx) => ({ name: file.name, resources: countResourcesInQuads(perFileQuads[idx]), isSource: false }));
    const single = fileList.length === 1;
    const derivedPrefix = projectPrefixFromQuads(quads);
    mutate(() => {
      for (const qd of quads) state.store.addQuad(qd);
      state.prefixes = Object.assign({}, state.prefixes, prefixes);
      if (derivedPrefix) {
        state.projectPrefix = derivedPrefix;
        state.projectPrefixName = assignProjectPrefixName(derivedPrefix, state.prefixes);
      }
      state.projectActive = true;
      for (const entry of fileEntries) {
        const idx = state.projectFiles.findIndex(f => (typeof f === 'string' ? f : f && f.name) === entry.name);
        if (idx >= 0) state.projectFiles[idx] = entry;
        else state.projectFiles.push(entry);
      }
      state.parseError = null;
      state.sourceVersion = -1;
      state.readObjectIri = null;
      state.groupingDims = new Set();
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
    const beforeQuads = snapshotQuads();
    state.store = new N3.Store(quads);
    const change = diffQuads(beforeQuads, quads);
    if (!changeIsEmpty(change)) {
      state.undo.push(change);
      if (state.undo.length > 60) state.undo.shift();
    }
    state.redo = [];
    state.prefixes = mergePrefixes(prefixes);
    const derivedPrefix = projectPrefixFromQuads(quads);
    if (derivedPrefix) {
      state.projectPrefix = derivedPrefix;
      state.projectPrefixName = assignProjectPrefixName(derivedPrefix, state.prefixes);
    }
    state.projectActive = true;
    state.sourceText = text;
    state.sourceDirty = false;
    state.sourceError = null;
    state.parseError = null;
    state.graphVersion += 1;
    invalidateGraphCaches();
    state.sourceVersion = state.graphVersion;
    resetViewStateForGraph();
    const sourceName = T('Bron (Turtle)', 'Source (Turtle)');
    const sourceResources = countResourcesInQuads(quads);
    const existingSource = state.projectFiles.find(f => f && typeof f === 'object' && f.isSource);
    if (!state.projectFiles.length) {
      state.projectFiles.push({ name: sourceName, resources: sourceResources, isSource: true });
    } else if (existingSource) {
      existingSource.name = sourceName;
      existingSource.resources = sourceResources;
    }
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

function applyBlankTurtleText() {
  const nodeKey = state.blankTurtleNode;
  const node = nodeKey ? termFromSelection(nodeKey) : null;
  if (!node || !isBlank(node)) return;
  const ta = document.getElementById('blank-turtle-editor');
  const text = ta ? ta.value : (state.blankTurtleText || '');
  const scope = state.blankTurtleScope || '';
  const constraintScope = scope === 'constraint';
  const oldQuads = blankNodeSubgraphQuads(node, { forwardOnly: constraintScope });
  const wasSelectedBlank = state.selectedIri === nodeKey;
  const prefix = '_:bn' + Date.now().toString(36) + Math.floor(Math.random() * 1e6).toString(36);
  parseTurtle(text, { blankNodePrefix: prefix }).then(({ quads, prefixes }) => {
    let newRoot = null;
    if (constraintScope) {
      const prefixLocal = String(prefix || '').replace(/^_:/, '');
      const expectedRoot = prefixLocal + node.value;
      for (const qd of quads) {
        if (isBlank(qd.subject) && qd.subject.value === expectedRoot) { newRoot = qd.subject; break; }
      }
      if (!newRoot) {
        for (const qd of quads) {
          if (isBlank(qd.object) && qd.object.value === expectedRoot) { newRoot = qd.object; break; }
        }
      }
      if (!newRoot) {
        for (const qd of quads) {
          if (isBlank(qd.subject) && qd.predicate.value === RDF_TYPE.value &&
              (qd.object.value === ODRL.Constraint.value || qd.object.value === ODRL.LogicalConstraint.value)) {
            newRoot = qd.subject;
            break;
          }
        }
      }
    }
    mutate(() => {
      for (const qd of oldQuads) state.store.removeQuad(qd);
      for (const qd of quads) state.store.addQuad(qd);
      if (constraintScope && newRoot && newRoot.value !== node.value) {
        for (const ref of q(null, null, node)) {
          state.store.removeQuad(ref);
          state.store.addQuad(quad(ref.subject, ref.predicate, newRoot, ref.graph));
        }
        cleanupUnreferencedBlanks();
      }
      state.prefixes = mergePrefixes(Object.assign({}, state.prefixes, prefixes));
    }, { select: wasSelectedBlank ? null : state.selectedIri, toast: T('Turtle van anoniem object toegepast.', 'Turtle of blank object applied.') });
    state.blankTurtleNode = null;
    state.blankTurtleScope = '';
    state.blankTurtleText = '';
    state.blankTurtleError = null;
    if (wasSelectedBlank) { ensureSelections(); closeInspector(); }
    renderAll();
  }).catch(err => {
    state.blankTurtleError = T('Turtle kon niet worden gelezen: ' + (err && err.message ? err.message : String(err)), 'Turtle could not be read: ' + (err && err.message ? err.message : String(err)));
    renderAll();
  });
}

function deleteReferenceFromRow(actionEl) {
  const row = actionEl.closest('.ref-row');
  if (!row) return;
  const subject = termFromSelection(row.dataset.subject);
  const obj = termFromSelection(row.dataset.object);
  const pred = row.dataset.pred ? nn(row.dataset.pred) : null;
  if (!subject || !obj || !pred) return;
  mutate(() => {
    removeQuad(subject, pred, obj);
    cleanupUnreferencedBlanks();
  }, { select: state.selectedIri, toast: T('Verwijzing verwijderd.', 'Reference removed.') });
}

function addPolicyRelation(actionEl) {
  const box = actionEl.closest('.ref-add');
  if (!box) return;
  const from = termFromSelection(box.dataset.node);
  const valInput = box.querySelector('[data-role="add-rel-value"]');
  const valStr = valInput ? valInput.value.trim() : '';
  const iri = valStr ? resolveIri(valStr) : '';
  if (!from || !iri || !/^[a-zA-Z][a-zA-Z0-9+.-]*:/.test(iri)) {
    showToast(T('Gebruik een geldige absolute IRI voor het andere beleid.', 'Use a valid absolute IRI for the other Policy.'));
    return;
  }
  if (hasQuad(from, PROV_DERIVED, nn(iri))) {
    showToast(T('Deze beleidsrelatie bestaat al.', 'This Policy relation already exists.'));
    return;
  }
  mutate(() => {
    addQuad(from, PROV_DERIVED, nn(iri));
  }, { select: state.selectedIri, toast: T('Beleidsrelatie toegevoegd.', 'Policy relation added.') });
}

function addPartyPolicyLinkFromForm(actionEl) {
  const box = actionEl.closest('.party-link-add');
  const nodeKey = (box && box.dataset.node) || actionEl.dataset.node;
  const policy = nodeKey ? termFromSelection(nodeKey) : null;
  if (!policy) return;
  const roleSel = box ? box.querySelector('[data-role="add-party-link-role"]') : null;
  const partySel = box ? box.querySelector('[data-role="add-party-link-party"]') : null;
  const roleVal = roleSel ? roleSel.value.trim() : '';
  const partyVal = partySel ? partySel.value.trim() : '';
  if (!roleVal || !partyVal) {
    showToast(T('Kies een rol en een partij.', 'Choose a role and a party.'));
    return;
  }
  const roleIri = resolveIri(roleVal);
  const partyIri = resolveIri(partyVal);
  const pred = roleIri === ODRL.assignerOf.value ? ODRL.assignerOf : roleIri === ODRL.assigneeOf.value ? ODRL.assigneeOf : null;
  if (!pred) {
    showToast(T('Kies odrl:assignerOf of odrl:assigneeOf.', 'Choose odrl:assignerOf or odrl:assigneeOf.'));
    return;
  }
  if (!partyIri || !/^[a-zA-Z][a-zA-Z0-9+.-]*:/.test(partyIri)) {
    showToast(T('Gebruik een geldige partij-IRI.', 'Use a valid party IRI.'));
    return;
  }
  const party = nn(partyIri);
  if (hasQuad(party, pred, policy)) {
    showToast(T('Deze rolkoppeling bestaat al.', 'This role link already exists.'));
    return;
  }
  mutate(() => {
    addQuad(party, pred, policy);
  }, { select: state.selectedIri, toast: T('Partij gekoppeld aan beleid.', 'Party linked to Policy.') });
}

function addFunctionFromForm(actionEl) {
  const box = actionEl.closest('.function-add');
  const nodeKey = (box && box.dataset.node) || actionEl.dataset.node;
  const node = nodeKey ? termFromSelection(nodeKey) : null;
  if (!node) return;
  const predSel = box ? box.querySelector('[data-role="add-fn-pred"]') : null;
  const objSel = box ? box.querySelector('[data-role="add-fn-object"]') : null;
  const predVal = predSel ? predSel.value.trim() : '';
  const objVal = objSel ? objSel.value.trim() : '';
  if (!predVal || !objVal) {
    showToast(T('Kies een partijrol en een partij.', 'Choose a party role and a party.'));
    return;
  }
  const predIri = resolveIri(predVal);
  const objIri = resolveIri(objVal);
  if (!predIri || !/^[a-zA-Z][a-zA-Z0-9+.-]*:/.test(predIri) || !objIri || !/^[a-zA-Z][a-zA-Z0-9+.-]*:/.test(objIri)) {
    showToast(T('Gebruik een geldige partijrol en partij-IRI.', 'Use a valid party role and party IRI.'));
    return;
  }
  const pred = nn(predIri);
  const obj = nn(objIri);
  if (!isFunctionPredicate(pred)) {
    showToast(T('Gebruik een partijrol (rdfs:subPropertyOf odrl:function).', 'Use a party role (rdfs:subPropertyOf odrl:function).'));
    return;
  }
  if (hasQuad(node, pred, obj)) {
    showToast(T('Deze partijrol bestaat al.', 'This party role already exists.'));
    return;
  }
  mutate(() => {
    addQuad(node, pred, obj);
  }, { select: state.selectedIri, toast: T('Partijrol toegevoegd.', 'Party role added.') });
}

function addHasPolicyLinkFromForm(actionEl) {
  const box = actionEl.closest('.has-policy-add');
  const nodeKey = (box && box.dataset.node) || actionEl.dataset.node;
  const policy = nodeKey ? termFromSelection(nodeKey) : null;
  if (!policy) return;
  const sel = box ? box.querySelector('[data-role="has-policy-asset"]') : null;
  const val = sel ? sel.value.trim() : '';
  if (!val) {
    showToast(T('Kies eerst een asset.', 'Choose an asset first.'));
    return;
  }
  const iri = resolveIri(val);
  if (!iri || !/^[a-zA-Z][a-zA-Z0-9+.-]*:/.test(iri)) {
    showToast(T('Gebruik een geldige asset-IRI.', 'Use a valid asset IRI.'));
    return;
  }
  const asset = nn(iri);
  if (hasQuad(asset, ODRL.hasPolicy, policy)) {
    showToast(T('Deze asset verwijst al naar dit beleid.', 'This asset already points to this Policy.'));
    return;
  }
  mutate(() => {
    addQuad(asset, ODRL.hasPolicy, policy);
  }, { select: state.selectedIri, toast: T('Asset gekoppeld via odrl:hasPolicy.', 'Asset linked via odrl:hasPolicy.') });
}

function addRelationFromForm(actionEl) {
  const box = actionEl.closest('.relation-add');
  const nodeKey = (box && box.dataset.node) || actionEl.dataset.node;
  const node = nodeKey ? termFromSelection(nodeKey) : null;
  if (!node) return;
  const predSel = box ? box.querySelector('[data-role="add-rel-pred"]') : null;
  const objSel = box ? box.querySelector('[data-role="add-rel-object"]') : null;
  const predVal = predSel ? predSel.value.trim() : '';
  const objVal = objSel ? objSel.value.trim() : '';
  if (!predVal || !objVal) {
    showToast(T('Kies een relatiesoort en een asset.', 'Choose a relation type and an asset.'));
    return;
  }
  const predIri = resolveIri(predVal);
  const objIri = resolveIri(objVal);
  if (!predIri || !/^[a-zA-Z][a-zA-Z0-9+.-]*:/.test(predIri) || !objIri || !/^[a-zA-Z][a-zA-Z0-9+.-]*:/.test(objIri)) {
    showToast(T('Gebruik een geldige relatie en asset-IRI.', 'Use a valid relation and asset IRI.'));
    return;
  }
  const pred = nn(predIri);
  const obj = nn(objIri);
  if (!isRelationPredicate(pred)) {
    showToast(T('Gebruik een relatie-eigenschap (rdfs:subPropertyOf odrl:relation).', 'Use a relation property (rdfs:subPropertyOf odrl:relation).'));
    return;
  }
  if (hasQuad(node, pred, obj)) {
    showToast(T('Deze relatie bestaat al.', 'This relation already exists.'));
    return;
  }
  mutate(() => {
    addQuad(node, pred, obj);
  }, { select: state.selectedIri, toast: T('Relatie toegevoegd.', 'Relation added.') });
}

function addLogicalOperandFromForm(actionEl) {
  const box = actionEl.closest('.logical-add');
  const nodeKey = (box && box.dataset.node) || actionEl.dataset.node;
  const logical = nodeKey ? termFromSelection(nodeKey) : null;
  if (!logical) return;
  const sel = box ? box.querySelector('[data-role="logical-operand-value"]') : null;
  const val = sel ? sel.value.trim() : '';
  if (!val) { showToast(T('Kies eerst een bestaande voorwaarde.', 'Choose an existing Constraint first.')); return; }
  const iri = resolveIri(val);
  if (!iri) { showToast(T('Ongeldige voorwaarde.', 'Invalid Constraint.')); return; }
  addExistingLogicalOperand(logical, nn(iri));
}

function addReferenceFromForm(actionEl) {
  const box = actionEl.closest('.ref-add');
  if (!box) return;
  const subject = termFromSelection(box.dataset.node);
  const predInput = box.querySelector('[data-role="add-ref-pred"]');
  const valInput = box.querySelector('[data-role="add-ref-value"]');
  const predStr = predInput ? predInput.value.trim() : '';
  const valStr = valInput ? valInput.value.trim() : '';
  let predIri = predStr ? resolveIri(predStr) : '';
  if (predStr && (!predIri || !/^[a-zA-Z][a-zA-Z0-9+.-]*:/.test(predIri))) {
    const wanted = predStr.toLowerCase();
    const match = allPredicatesForDatalist().find(p => propertyLabel(p).toLowerCase() === wanted || compactIri(p.value).toLowerCase() === wanted);
    if (match) predIri = match.value;
  }
  if (!subject || !predIri || !/^[a-zA-Z][a-zA-Z0-9+.-]*:/.test(predIri)) {
    showToast(T('Gebruik een geldige absolute predicaat-IRI.', 'Use a valid absolute predicate IRI.'));
    return;
  }
  const objIri = valStr ? resolveIri(valStr) : '';
  if (!objIri || !/^[a-zA-Z][a-zA-Z0-9+.-]*:/.test(objIri)) {
    showToast(T('Gebruik een geldige absolute IRI voor het andere object.', 'Use a valid absolute IRI for the other object.'));
    return;
  }
  if (hasQuad(subject, nn(predIri), nn(objIri))) {
    showToast(T('Deze verwijzing bestaat al.', 'This reference already exists.'));
    return;
  }
  mutate(() => {
    addQuad(subject, nn(predIri), nn(objIri));
  }, { select: state.selectedIri, toast: T('Verwijzing toegevoegd.', 'Reference added.') });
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
  if (state.readObjectIri === key) state.readObjectIri = null;
  state.rawOpen.delete(key);
  mutate(() => {
    deleteTermGraph(term);
    if (wasActive) state.activePolicyIri = null;
  }, { select: null, toast: T('Object verwijderd. Ongedaan maken kan met Ctrl/Cmd+Z.', 'Object deleted. Undo is available with Ctrl/Cmd+Z.') });
}

function renameNodeFromInput(input) {
  const oldKey = input.dataset.renameInput;
  if (!oldKey || oldKey.startsWith('_:')) return;
  const draft = state.createDraft && state.createDraft.iri === oldKey ? state.createDraft : null;
  const newRaw = input.value.trim();
  if (draft && !newRaw) {
    draft.autoIri = true;
    renderAll();
    return;
  }
  const newIri = resolveIri(newRaw);
  if (!newIri || !/^[a-zA-Z][a-zA-Z0-9+.-]*:/.test(newIri)) {
    showToast(T('Gebruik een geldige absolute IRI.', 'Use a valid absolute IRI.'));
    renderAll();
    return;
  }
  if (newIri === oldKey) { renderAll(); return; }
  if (nodeExists(newIri)) {
    showToast(T('Deze IRI bestaat al; kies een unieke IRI.', 'This IRI already exists; choose a unique IRI.'));
    renderAll();
    return;
  }
  if (draft) { draft.iri = newIri; draft.autoIri = false; }
  const wasActive = state.activePolicyIri === oldKey;
  mutate(() => {
    renameNodeGraph(oldKey, newIri);
  }, {
    policy: wasActive ? newIri : state.activePolicyIri,
    select: newIri,
    toast: T('IRI gewijzigd.', 'IRI changed.')
  });
}

function renameSelectedNode(actionEl) {
  const oldKey = actionEl.dataset.node;
  if (!oldKey || oldKey.startsWith('_:')) return;
  const form = actionEl.closest('.rename-form');
  const input = form ? form.querySelector('input') : null;
  if (input) {
    input.dataset.renameInput = oldKey;
    renameNodeFromInput(input);
  }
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

function createDraftSlug(typeIri) {
  if (typeIri === ODRL.Set.value) return 'nieuwe-regelset';
  if (typeIri === ODRL.Offer.value) return 'nieuw-aanbod';
  if (typeIri === ODRL.Agreement.value) return 'nieuwe-overeenkomst';
  if (typeIri === ODRL.Request.value) return 'nieuw-verzoek';
  if (typeIri === ODRL.Party.value || typeIri === ODRL.PartyCollection.value) return 'nieuwe-partij';
  if (typeIri === ODRL.Asset.value || typeIri === ODRL.AssetCollection.value) return 'nieuwe-asset';
  if (typeIri === ODRL.Action.value) return 'nieuwe-actie';
  if (typeIri === ODRL.LeftOperand.value) return 'nieuwe-linker-operand';
  if (typeIri === ODRL.Operator.value) return 'nieuwe-operator';
  if (typeIri === ODRL.Profile.value) return 'nieuw-profiel';
  if (typeIri === SKOS_CONCEPT.value) return 'nieuw-begrip';
  return 'nieuw-object';
}

function slugFromLabel(text) {
  return String(text || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '') || 'object';
}

function draftPredictedIri() {
  const draft = state.createDraft;
  if (!draft || !draft.autoIri) return null;
  const node = nn(draft.iri);
  const dataLabel = getLabelInData(node, state.lang);
  const label = dataLabel ? dataLabel.value : '';
  if (!label || !label.trim()) return null;
  const base = draft.baseIri || state.projectPrefix || (state.activePolicyIri || '') || projectIriBase();
  return mintCreateIri(base, slugFromLabel(label), draft.iri);
}

function updateDraftIriPreview() {
  const draft = state.createDraft;
  if (!draft || !draft.autoIri) return;
  const input = document.querySelector('#inspector [data-rename-input]');
  if (!input) return;
  const predicted = draftPredictedIri();
  if (predicted) {
    if (input.value !== predicted) input.value = predicted;
    input.setAttribute('data-predicted', '1');
    input.title = T('Voorlopige IRI; deze wordt gebruikt bij aanmaken.', 'Provisional IRI; this one is used when creating.');
  } else {
    input.removeAttribute('data-predicted');
    input.removeAttribute('title');
  }
}

function mintCreateIri(baseIri, slug, ignoreIri) {
  const ns = nsOf(baseIri);
  let i = 1;
  while (i < 100000) {
    const cand = ns + slug + '-' + i;
    if (cand !== ignoreIri && !nodeExists(cand)) return cand;
    i++;
  }
  return ns + slug + '-' + Date.now();
}

function tooiNormalize(value) {
  return String(value || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
}

function tooiDumpUrls() {
  return [
    'data/tooi-organisaties.json',
    'https://raw.githubusercontent.com/dgreefhorst/ODRL-Editor/main/data/tooi-organisaties.json'
  ];
}

function loadTooiDump() {
  if (state.tooiOrganisaties) return Promise.resolve(state.tooiOrganisaties);
  if (state.tooiLoadPromise) return state.tooiLoadPromise;
  state.tooiLoadPromise = (async () => {
    let lastError = null;
    for (const url of tooiDumpUrls()) {
      try {
        const res = await fetch(url, { cache: 'force-cache' });
        if (!res.ok) throw new Error('HTTP ' + res.status);
        const data = await res.json();
        const list = Array.isArray(data) ? data : (data && Array.isArray(data.organisaties) ? data.organisaties : []);
        if (!list.length) throw new Error(T('lege organisatielijst', 'empty organization list'));
        state.tooiOrganisaties = list;
        state.tooiError = null;
        return list;
      } catch (err) {
        lastError = err;
      }
    }
    state.tooiError = lastError && lastError.message ? lastError.message : String(lastError || 'onbekende fout');
    throw lastError || new Error(state.tooiError);
  })().finally(() => { state.tooiLoadPromise = null; });
  return state.tooiLoadPromise;
}

function tooiOrganizationTypes() {
  const set = new Set();
  for (const o of state.tooiOrganisaties || []) {
    for (const part of String(o.type || '').split(';')) {
      const type = part.trim();
      if (type) set.add(type);
    }
  }
  return [...set].sort((a, b) => compareLocalized(a, b));
}

function tooiOrganizationMatches(o) {
  const types = String(o.type || '').split(';').map(s => s.trim());
  if (!state.tooiType || !types.includes(state.tooiType)) return false;
  const q = tooiNormalize(state.tooiQuery).trim();
  if (!q) return true;
  return tooiNormalize(o.naam).includes(q)
    || tooiNormalize(o.uri).includes(q)
    || tooiNormalize(o.kvkNummer).includes(q);
}

function renderTooiSearchResultsHtml() {
  if (state.tooiError) {
    return '<p class="insp-warn">' + esc(T('De organisatielijst kon niet worden geladen: ', 'Could not load the organization list: ') + state.tooiError) + '</p>';
  }
  if (!state.tooiOrganisaties) {
    return '<p class="insp-note">' + esc(T('Organisatielijst laden…', 'Loading organization list…')) + '</p>';
  }
  if (!state.tooiType) {
    return '<p class="insp-note">' + esc(T('Kies eerst een organisatietype.', 'Choose an organization type first.')) + '</p>';
  }
  const matches = state.tooiOrganisaties.filter(tooiOrganizationMatches);
  if (!matches.length) {
    return '<p class="insp-note">' + esc(T('Geen organisaties gevonden.', 'No organizations found.')) + '</p>';
  }
  const shown = matches.slice(0, 300);
  let html = '<div class="tooi-result-list">';
  for (const o of shown) {
    const typeText = String(o.type || '').split(';').map(s => s.trim()).filter(Boolean).join(', ');
    html += '<button type="button" class="tooi-result" data-action="tooi-select" data-uri="' + escAttr(o.uri) + '" data-naam="' + escAttr(o.naam) + '">'
      + '<span class="tooi-result-name">' + esc(o.naam) + '</span>'
      + '<span class="tooi-result-meta">' + esc(typeText) + (o.kvkNummer ? ' · KvK ' + esc(o.kvkNummer) : '') + '</span>'
      + '<span class="tooi-result-uri">' + esc(o.uri) + '</span>'
      + '</button>';
  }
  html += '</div>';
  if (matches.length > shown.length) {
    html += '<p class="insp-note">' + esc(T((matches.length - shown.length) + ' meer resultaten; verfijn de zoekopdracht.', (matches.length - shown.length) + ' more results; refine your search.')) + '</p>';
  }
  return html;
}

function updateTooiSearchResults() {
  const el = document.getElementById('tooi-search-results');
  if (el) el.innerHTML = renderTooiSearchResultsHtml();
}

function renderTooiSearchDialog() {
  const card = document.getElementById('tooi-search-card');
  if (!card) return;
  const disabled = !state.tooiOrganisaties ? ' disabled' : '';
  const types = tooiOrganizationTypes();
  let html = '<h2 id="tooi-search-title">' + esc(T('Organisatie zoeken', 'Search organization')) + '</h2>';
  html += '<p>' + esc(T('Kies eerst een organisatietype en zoek daarna op naam.', 'First choose an organization type, then search by name.')) + '</p>';
  html += '<div class="field"><label for="tooi-type-select">' + esc(T('Type organisatie', 'Organization type')) + '</label><select id="tooi-type-select"' + disabled + '>';
  html += '<option value="">' + esc(T('— kies type —', '— choose type —')) + '</option>';
  for (const type of types) html += '<option value="' + escAttr(type) + '"' + (type === state.tooiType ? ' selected' : '') + '>' + esc(type) + '</option>';
  html += '</select></div>';
  html += '<div class="field"><label for="tooi-name-search">' + esc(T('Naam', 'Name')) + '</label><input id="tooi-name-search" type="search" value="' + escAttr(state.tooiQuery || '') + '" placeholder="' + escAttr(T('Zoek op naam…', 'Search by name…')) + '"' + (disabled || !state.tooiType ? ' disabled' : '') + '></div>';
  html += '<div id="tooi-search-results" class="tooi-search-results">' + renderTooiSearchResultsHtml() + '</div>';
  html += '<div class="modal-actions"><button type="button" class="btn ghost" data-action="tooi-search-close">' + esc(T('Sluiten', 'Close')) + '</button></div>';
  card.innerHTML = html;
}

function openTooiSearch(nodeKey) {
  state.tooiTargetNode = nodeKey || state.selectedIri || '';
  state.tooiType = '';
  state.tooiQuery = '';
  state.tooiError = null;
  renderTooiSearchDialog();
  const dlg = document.getElementById('tooi-search-dialog');
  if (dlg && !dlg.open) {
    if (typeof dlg.showModal === 'function') dlg.showModal();
    else dlg.setAttribute('open', '');
  }
  if (!state.tooiOrganisaties) {
    loadTooiDump().then(() => {
      if (dlg && dlg.open) renderTooiSearchDialog();
    }).catch(() => {
      if (dlg && dlg.open) renderTooiSearchDialog();
    });
  }
}

function closeTooiSearch() {
  const dlg = document.getElementById('tooi-search-dialog');
  if (!dlg) return;
  if (typeof dlg.close === 'function' && dlg.open) dlg.close();
  else dlg.removeAttribute('open');
}

function applyTooiOrganization(uri, naam) {
  const targetKey = state.tooiTargetNode;
  const target = targetKey ? termFromSelection(targetKey) : null;
  if (!target || !isNamed(target) || !uri) return;
  const draft = state.createDraft && state.createDraft.iri === targetKey ? state.createDraft : null;
  const oldIri = target.value;
  const newIri = uri;
  closeTooiSearch();
  state.tooiTargetNode = null;
  mutate(() => {
    if (newIri !== oldIri) renameNodeGraph(oldIri, newIri);
    setLabelValue(nn(newIri), state.lang, naam, false);
    if (draft) {
      draft.iri = newIri;
      draft.autoIri = false;
    }
  }, { select: newIri, toast: T('Organisatie gekozen.', 'Organization selected.') });
}

function showCreateNodeDialog(opts) {
  const o = typeof opts === 'string' ? { defaultType: opts } : (opts || {});
  return new Promise(resolve => {
    const dlg = document.getElementById('inspector-dialog');
    if (!dlg) { resolve(null); return; }
    const parentDraft = state.createDraft || null;
    const fallbackType = o.defaultType || (o.allowedTypes && o.allowedTypes[0] ? o.allowedTypes[0].value : '') || ODRL.Party.value;
    const base = o.baseIri || state.projectPrefix || (state.activePolicyIri || '') || projectIriBase();
    const iri = mintCreateIri(base, createDraftSlug(fallbackType), null);
    const beforeQuads = snapshotQuads();
    const before = {
      undo: state.undo.slice(),
      redo: state.redo.slice(),
      activePolicyIri: state.activePolicyIri,
      selectedIri: state.selectedIri,
      readObjectIri: state.readObjectIri,
      tab: state.tab,
      expanded: new Set(state.expanded),
      rawOpen: new Set(state.rawOpen)
    };
    const node = nn(iri);
    addQuad(node, RDF_TYPE, nn(fallbackType));
    if (isPolicyNode(node)) {
      addQuad(node, ODRL.uid, node);
      addQuad(node, SCHEMA_VALID_FROM, lit(todayIso(), XSD.date));
    }
    state.createDraft = {
      iri, title: o.title || T('Nieuw object', 'New object'),
      resolve, before, beforeQuads, autoIri: true, parentDraft, baseIri: o.baseIri || ''
    };
    state.selectedIri = iri;
    state.resetInspectorScroll = true;
    touchGraph();
    renderAll();
    if (!dlg.open) {
      if (typeof dlg.showModal === 'function') dlg.showModal();
      else dlg.setAttribute('open', '');
    }
    const first = dlg.querySelector('#inspector [data-edit="label"]');
    if (first) first.focus();
    updateDraftIriPreview();
  });
}

function confirmCreateDraft() {
  const draft = state.createDraft;
  if (!draft) return;
  let node = nn(draft.iri);
  let hasLabel = false;
  for (const p of [SKOS_PREF, RDFS_LABEL, DCT_TITLE]) {
    for (const l of literalsFor(node, p)) {
      if (l && l.value && String(l.value).trim()) { hasLabel = true; break; }
    }
    if (hasLabel) break;
  }
  if (!hasLabel) {
    showToast(T('Vul een naam in.', 'Enter a name.'));
    const first = document.querySelector('#inspector [data-edit="label"]');
    if (first) first.focus();
    return;
  }
  let finalIri = draft.iri;
  if (draft.autoIri) {
    const dataLabel = getLabelInData(node, state.lang);
    const base = draft.baseIri || state.projectPrefix || (state.activePolicyIri || '') || projectIriBase();
    const predicted = draftPredictedIri();
    const newIri = predicted || mintCreateIri(base, slugFromLabel(dataLabel ? dataLabel.value : ''), draft.iri);
    if (newIri !== draft.iri) {
      renameNodeGraph(draft.iri, newIri);
      finalIri = newIri;
      state.selectedIri = newIri;
    }
  }
  node = nn(finalIri);
  if (isPolicyNode(node) && !objectFirst(node, ODRL.uid)) addQuad(node, ODRL.uid, node);
  const parent = draft.parentDraft || null;
  if (parent) {
    state.createDraft = parent;
    state.selectedIri = parent.iri;
    draft.resolve({ iri: finalIri, type: ((policyTypeOf(node) || typesOf(node).find(isNamed) || {}).value) || '' });
    renderAll();
    return;
  }
  state.undo = draft.before.undo.slice();
  state.redo = draft.before.redo.slice();
  const change = diffQuads(draft.beforeQuads, snapshotQuads());
  if (!changeIsEmpty(change)) {
    state.undo.push(change);
    if (state.undo.length > 60) state.undo.shift();
  }
  state.createDraft = null;
  touchGraph();
  closeInspectorDialogOnly();
  draft.resolve({ iri: finalIri, type: ((policyTypeOf(node) || typesOf(node).find(isNamed) || {}).value) || '' });
  renderAll();
}

function cancelCreateDraft() {
  const draft = state.createDraft;
  if (!draft) return;
  const b = draft.before;
  state.createDraft = null;
  state.store = new N3.Store(draft.beforeQuads);
  invalidateGraphCaches();
  state.undo = b.undo.slice();
  state.redo = b.redo.slice();
  state.activePolicyIri = b.activePolicyIri;
  state.selectedIri = b.selectedIri;
  state.readObjectIri = b.readObjectIri;
  state.tab = b.tab;
  state.expanded = b.expanded;
  state.rawOpen = b.rawOpen;
  touchGraph();
  const parent = draft.parentDraft || null;
  if (parent) {
    state.createDraft = parent;
    state.selectedIri = parent.iri;
    draft.resolve(null);
    renderAll();
    return;
  }
  closeInspectorDialogOnly();
  draft.resolve(null);
  renderAll();
}

function inferReferenceType(predIri, role) {
  if (role === 'add-rel-value') return ODRL.Set;
  if (!predIri) return null;
  if (/^[a-zA-Z][a-zA-Z0-9+.-]*:/.test(predIri) && isFunctionPredicate(nn(predIri))) return ODRL.Party;
  const map = [
    [ODRL.assigner.value, ODRL.Party], [ODRL.assignee.value, ODRL.Party],
    [ODRL.assignerOf.value, ODRL.Party], [ODRL.assigneeOf.value, ODRL.Party],
    [ODRL.hasPolicy.value, ODRL.Set],
    [ODRL.target.value, ODRL.Asset], [ODRL.action.value, ODRL.Action],
    [ODRL.leftOperand.value, ODRL.LeftOperand], [ODRL.operator.value, ODRL.Operator],
    [ODRL.profile.value, ODRL.Profile], [PROV_SPECIALIZATION.value, PROV_ENTITY],
    [PROV_REVISION.value, PROV_ENTITY], [PROV_DERIVED.value, ODRL.Set]
  ];
  const hit = map.find(([iri]) => iri === predIri);
  return hit ? hit[1] : null;
}

function clearReferenceField(actionEl) {
  const row = actionEl.closest('.ref-input-row') || actionEl.closest('.field');
  const sel = row ? row.querySelector('select') : null;
  if (!sel) return;
  const subject = termFromSelection(sel.dataset.node);
  const predIri = sel.dataset.pred;
  if (!subject || !predIri) return;
  mutate(() => {
    removeQuad(subject, nn(predIri), null);
    cleanupUnreferencedBlanks();
  }, { select: state.selectedIri, toast: T('Verwijzing verwijderd.', 'Reference removed.') });
}

async function createSidebarObject() {
  const cat = sidebarCategory(state.sidebarView);
  if (!cat || !cat.creatable) return;
  const defaultType = cat.policy ? cat.policyType : (cat.defaultType || (cat.types && cat.types[0]) || null);
  const res = await showCreateNodeDialog({
    defaultType: defaultType ? defaultType.value : '',
    title: T(cat.createLabel.nl, cat.createLabel.en)
  });
  if (!res) return;
  const iri = res.iri;
  const nodeTerm = nn(iri);
  const isPolicy = isPolicyNode(nodeTerm);
  state.selectedIri = iri;
  if (isPolicy) {
    state.readObjectIri = null;
    state.activePolicyIri = iri;
    state.tab = 'policy';
    state.resetCanvasScroll = true;
    state.expanded.clear();
    state.rawOpen.clear();
  } else {
    state.readObjectIri = iri;
    state.tab = 'policy';
    state.resetCanvasScroll = true;
  }
  renderAll();
  showToast(T('Object aangemaakt.', 'Object created.'));
}

async function createObjectForSelect(selectEl) {
  const box = selectEl.closest('.ref-add');
  const subjectKey = selectEl.dataset.node || (box ? box.dataset.node : null);
  const subject = subjectKey ? termFromSelection(subjectKey) : null;
  const edit = selectEl.dataset.edit || '';
  const role = selectEl.dataset.role || '';
  let predIri = selectEl.dataset.pred || '';
  if (role === 'add-ref-value' && box) {
    const predInput = box.querySelector('[data-role="add-ref-pred"]');
    const predStr = predInput ? predInput.value.trim() : '';
    let resolved = predStr ? resolveIri(predStr) : '';
    if (predStr && (!resolved || !/^[a-zA-Z][a-zA-Z0-9+.-]*:/.test(resolved))) {
      const wanted = predStr.toLowerCase();
      const match = allPredicatesForDatalist().find(p => propertyLabel(p).toLowerCase() === wanted || compactIri(p.value).toLowerCase() === wanted);
      if (match) resolved = match.value;
    }
    if (!resolved || !/^[a-zA-Z][a-zA-Z0-9+.-]*:/.test(resolved)) {
      showToast(T('Vul eerst een geldig predicaat in.', 'Enter a valid predicate first.'));
      renderAll();
      return;
    }
    predIri = resolved;
  }
  if (!subject) { renderAll(); return; }
  const inferredType = inferReferenceType(predIri, role);
  const res = await showCreateNodeDialog({
    defaultType: inferredType ? inferredType.value : '',
    title: T('Nieuw object aanmaken', 'Create new object'),
    baseIri: subject && isNamed(subject) ? subject.value : ''
  });
  if (!res) { renderAll(); return; }
  const iri = res.iri;
  const nodeTerm = nn(iri);
  const selectKeyAfter = subjectKey || state.selectedIri;
  mutate(() => {
    if (role === 'add-rel-value') addQuad(subject, PROV_DERIVED, nodeTerm);
    else if (role === 'add-ref-value') addQuad(subject, nn(predIri), nodeTerm);
    else if (edit === 'iri-single' && predIri) setSingleNode(subject, nn(predIri), iri);
    else if (edit === 'constraint-left') setSingleNode(subject, ODRL.leftOperand, iri);
    else if (edit === 'constraint-right-named') setConstraintRightNamed(subject, iri);
  }, { select: selectKeyAfter, toast: T('Object aangemaakt.', 'Object created.') });
  if (selectKeyAfter) openInspector(selectKeyAfter);
}

function openInspector(nodeKey) {
  const sel = nodeKey || state.selectedIri || state.activePolicyIri || '';
  if (state.createDraft && sel && sel !== state.createDraft.iri) {
    showToast(T('Rond eerst het aanmaken af.', 'Finish creating first.'));
    return;
  }
  if (state.blankTurtleNode && state.blankTurtleNode !== sel) {
    state.blankTurtleNode = null;
    state.blankTurtleScope = '';
    state.blankTurtleText = '';
    state.blankTurtleError = null;
  }
  if (sel && isKnownNodeValue(sel)) state.selectedIri = sel;
  state.resetInspectorScroll = true;
  renderAll();
  const dlg = document.getElementById('inspector-dialog');
  if (dlg && !dlg.open) {
    if (typeof dlg.showModal === 'function') dlg.showModal();
    else dlg.setAttribute('open', '');
  }
}

function closeInspectorDialogOnly() {
  const dlg = document.getElementById('inspector-dialog');
  if (!dlg) return;
  if (typeof dlg.close === 'function' && dlg.open) dlg.close();
  else dlg.removeAttribute('open');
}

function closeInspector() {
  if (state.createDraft) { cancelCreateDraft(); return; }
  closeInspectorDialogOnly();
}

function handleClick(e) {
  if (state.projectFilesOpen && !e.target.closest('.project-files-link') && !e.target.closest('#project-files-popover')) {
    state.projectFilesOpen = false;
    updateActiveDocumentIndicator();
  }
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
    if (action === 'project-settings') { editProjectPrefix(); return; }
    if (action === 'show-project-files') { state.projectFilesOpen = true; updateActiveDocumentIndicator(); return; }
    if (action === 'close-project-files') { state.projectFilesOpen = false; updateActiveDocumentIndicator(); return; }
    if (action === 'new-policy') { createNewPolicyDocument(); return; }
    if (action === 'create-sidebar-object') { createSidebarObject(); return; }
    if (action === 'create-node-confirm') { confirmCreateDraft(); return; }
    if (action === 'create-node-cancel') { cancelCreateDraft(); return; }
    if (action === 'add-rule') { addRule(actionEl.dataset.ruleKind || 'permission'); return; }
    if (action === 'delete-rule') { removeRuleFromPolicy(actionEl.dataset.rule); return; }
    if (action === 'delete-node') { deleteSelectedNode(actionEl); return; }
    if (action === 'rename-node') { renameSelectedNode(actionEl); return; }
    if (action === 'add-triple') { addTripleFromForm(actionEl); return; }
    if (action === 'delete-triple') { deleteTripleFromRow(actionEl); return; }
    if (action === 'delete-reference') { deleteReferenceFromRow(actionEl); return; }
    if (action === 'edit-reference-target') {
      const key = actionEl.dataset.object;
      if (key && isKnownNodeValue(key)) openInspector(key);
      return;
    }
    if (action === 'add-reference') { addReferenceFromForm(actionEl); return; }
    if (action === 'add-policy-relation') { addPolicyRelation(actionEl); return; }
    if (action === 'reference-create') {
      const wrap = actionEl.closest('.ref-input-row');
      const sel = wrap ? wrap.querySelector('select') : null;
      if (sel) createObjectForSelect(sel);
      return;
    }
    if (action === 'reference-clear') { clearReferenceField(actionEl); return; }
    if (action === 'new-version') { createNewVersion(); return; }
    if (action === 'add-constraint') { addConstraintToRule(nn(actionEl.dataset.rule)); return; }
    if (action === 'remove-constraint') { removeConstraintFromRule(actionEl.dataset.rule, actionEl.dataset.constraint); return; }
    if (action === 'add-logical-constraint') { addLogicalConstraintToRule(termFromSelection(actionEl.dataset.rule)); return; }
    if (action === 'add-logical-operand') { addLogicalOperandFromForm(actionEl); return; }
    if (action === 'new-logical-operand') { addNewConstraintOperand(termFromSelection(actionEl.dataset.node)); return; }
    if (action === 'new-nested-logical') { addNestedLogicalOperand(termFromSelection(actionEl.dataset.node)); return; }
    if (action === 'remove-logical-operand') { removeLogicalOperand(termFromSelection(actionEl.dataset.node), actionEl.dataset.operand); return; }
    if (action === 'add-relation') { addRelationFromForm(actionEl); return; }
    if (action === 'add-function') { addFunctionFromForm(actionEl); return; }
    if (action === 'add-party-policy-link') { addPartyPolicyLinkFromForm(actionEl); return; }
    if (action === 'add-has-policy') { addHasPolicyLinkFromForm(actionEl); return; }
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
    if (action === 'edit-open') { openInspector(actionEl.dataset.node); return; }
    if (action === 'edit-close') { closeInspector(); return; }
    if (action === 'tooi-search-open') { openTooiSearch(actionEl.dataset.node); return; }
    if (action === 'tooi-search-close') { closeTooiSearch(); return; }
    if (action === 'tooi-select') { applyTooiOrganization(actionEl.dataset.uri, actionEl.dataset.naam); return; }
    if (action === 'blank-turtle-open') {
      const nodeKey = actionEl.dataset.node || state.selectedIri;
      const scope = actionEl.dataset.scope || '';
      const node = nodeKey ? termFromSelection(nodeKey) : null;
      if (!node || !isBlank(node)) return;
      state.blankTurtleNode = nodeKey;
      state.blankTurtleScope = scope;
      state.blankTurtleText = '';
      state.blankTurtleError = null;
      renderAll();
      serializeBlankNodeSubgraph(node, { forwardOnly: scope === 'constraint' }).then(txt => {
        if (state.blankTurtleNode !== nodeKey) return;
        state.blankTurtleText = txt;
        const ta = document.getElementById('blank-turtle-editor');
        if (ta) ta.value = txt;
      }).catch(err => {
        state.blankTurtleError = T('Turtle kon niet worden opgebouwd: ' + (err && err.message ? err.message : String(err)), 'Turtle could not be built: ' + (err && err.message ? err.message : String(err)));
        renderAll();
      });
      return;
    }
    if (action === 'blank-turtle-close') {
      state.blankTurtleNode = null;
      state.blankTurtleScope = '';
      state.blankTurtleText = '';
      state.blankTurtleError = null;
      renderAll();
      return;
    }
    if (action === 'blank-turtle-apply') { applyBlankTurtleText(); return; }
    if (action === 'open-policy') {
      const iri = actionEl.dataset.policy;
      if (!iri || !isKnownNodeValue(iri)) return;
      closeInspector();
      state.activePolicyIri = iri;
      state.selectedIri = iri;
      state.tab = 'policy';
      state.readObjectIri = null;
      state.resetCanvasScroll = true;
      state.groupingDims = new Set();
      state.expanded.clear();
      state.rawOpen.clear();
      renderAll();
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
  const inRuleProps = e.target.closest('.rule-props');
  if (inRuleProps && !e.target.closest('button, a, input, select, textarea')) return;
  const selectEl = e.target.closest('[data-select]');
  if (selectEl) {
    if (state.createDraft) return;
    const sel = selectEl.dataset.select;
    const knownSel = sel && isKnownNodeValue(sel) ? sel : null;
    const selNode = knownSel ? termFromSelection(knownSel) : null;
    const fromSidebar = !!selectEl.closest('.sidebar');
    const policyIri = selectEl.dataset.policy || (selNode && isPolicyNode(selNode) ? knownSel : null);
    state.groupingDims = new Set();
    if (policyIri) {
      state.activePolicyIri = policyIri;
      state.tab = 'policy';
      state.readObjectIri = null;
      state.resetCanvasScroll = true;
      state.expanded.clear();
      state.rawOpen.clear();
    }
    state.selectedIri = knownSel;
    ensureSelections();
    state.resetInspectorScroll = true;
    if (!policyIri && state.selectedIri) {
      if (fromSidebar) {
        state.readObjectIri = state.selectedIri;
        state.tab = 'policy';
        state.resetCanvasScroll = true;
        renderAll();
        return;
      }
      openInspector(state.selectedIri);
      return;
    }
    renderAll();
    return;
  }
}

function handleChange(e) {
  const el = e.target;
  if (el.id === 'tooi-type-select') {
    state.tooiType = el.value;
    const input = document.getElementById('tooi-name-search');
    if (input) {
      input.disabled = !state.tooiType;
      if (state.tooiType) input.focus();
    }
    updateTooiSearchResults();
    return;
  }
  if (el.id === 'sidebar-view') {
    state.sidebarView = SIDEBAR_VIEWS.some(c => c.key === el.value) ? el.value : 'sets';
    renderAll();
    return;
  }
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
  if (el.tagName === 'SELECT' && el.value === '__new__') {
    createObjectForSelect(el);
    return;
  }
  if (el.matches('[data-rename-input]')) {
    renameNodeFromInput(el);
    return;
  }
  if (el.matches('[data-edit]')) {
    handleEdit(el);
  }
}

function handleInput(e) {
  const el = e.target;
  if (el.id === 'tooi-name-search') {
    state.tooiQuery = el.value;
    updateTooiSearchResults();
    return;
  }
  if (el.id === 'object-search') {
    state.objectQuery = el.value;
    renderObjectSearchResults();
    return;
  }
  if (el.matches && el.matches('[data-edit="label"]') && state.createDraft) {
    setLabelValue(termFromSelection(el.dataset.node), el.dataset.lang || '', el.value, el.dataset.preferTitle === '1');
    updateDraftIriPreview();
    return;
  }
  if (el.id === 'blank-turtle-editor') {
    state.blankTurtleText = el.value;
    state.blankTurtleError = null;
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
  if (e.key === 'Enter' && target && target.matches && target.matches('[data-rename-input]')) {
    e.preventDefault();
    target.blur();
    return;
  }
  if (e.key === 'Escape') {
    if (state.projectFilesOpen) {
      state.projectFilesOpen = false;
      updateActiveDocumentIndicator();
      return;
    }
    closeInspector();
  }
}

function syncTopbarHeight() {
  const tb = document.querySelector('.topbar');
  if (!tb) return;
  const h = Math.round(tb.getBoundingClientRect().height);
  if (h > 0) document.documentElement.style.setProperty('--topbar-height', h + 'px');
}

const SIDEBAR_WIDTH_KEY = 'odrl-sidebar-width';
const SIDEBAR_DEFAULT_WIDTH = 420;
const SIDEBAR_MIN_WIDTH = 220;
const SIDEBAR_MAX_WIDTH = 760;

function sidebarMaxWidth(wb) {
  const total = wb ? wb.clientWidth : window.innerWidth;
  return Math.max(SIDEBAR_MIN_WIDTH, Math.min(SIDEBAR_MAX_WIDTH, total - 320));
}

function applySidebarWidth(width) {
  const wb = document.querySelector('.workbench');
  if (!wb) return SIDEBAR_DEFAULT_WIDTH;
  const max = sidebarMaxWidth(wb);
  const w = Math.round(Math.max(SIDEBAR_MIN_WIDTH, Math.min(max, width)));
  wb.style.setProperty('--sidebar-width', w + 'px');
  const resizer = document.getElementById('sidebar-resizer');
  if (resizer) {
    resizer.setAttribute('aria-valuenow', String(w));
    resizer.setAttribute('aria-valuemin', String(SIDEBAR_MIN_WIDTH));
    resizer.setAttribute('aria-valuemax', String(max));
  }
  return w;
}

function initSidebarResizer() {
  const resizer = document.getElementById('sidebar-resizer');
  const wb = document.querySelector('.workbench');
  if (!resizer || !wb) return;
  let width = SIDEBAR_DEFAULT_WIDTH;
  try {
    const saved = parseInt(localStorage.getItem(SIDEBAR_WIDTH_KEY) || '', 10);
    if (saved > 0) width = saved;
  } catch (err) { /* ignore */ }
  width = applySidebarWidth(width);

  let dragging = false;
  resizer.addEventListener('pointerdown', (e) => {
    if (e.button !== 0) return;
    dragging = true;
    document.body.classList.add('sidebar-resizing');
    if (resizer.setPointerCapture) resizer.setPointerCapture(e.pointerId);
    e.preventDefault();
  });
  window.addEventListener('pointermove', (e) => {
    if (!dragging) return;
    width = applySidebarWidth(e.clientX - wb.getBoundingClientRect().left);
  });
  const endDrag = () => {
    if (!dragging) return;
    dragging = false;
    document.body.classList.remove('sidebar-resizing');
    try { localStorage.setItem(SIDEBAR_WIDTH_KEY, String(width)); } catch (err) { /* ignore */ }
  };
  window.addEventListener('pointerup', endDrag);
  window.addEventListener('pointercancel', endDrag);
  resizer.addEventListener('keydown', (e) => {
    const step = e.shiftKey ? 48 : 16;
    if (e.key === 'ArrowLeft') { width = applySidebarWidth(width - step); e.preventDefault(); }
    else if (e.key === 'ArrowRight') { width = applySidebarWidth(width + step); e.preventDefault(); }
    else if (e.key === 'Home') { width = applySidebarWidth(SIDEBAR_DEFAULT_WIDTH); e.preventDefault(); }
  });
  window.addEventListener('resize', () => { width = applySidebarWidth(width); });
}

function bindEvents() {
  document.addEventListener('click', handleClick);
  document.addEventListener('change', handleChange);
  document.addEventListener('input', handleInput);
  document.addEventListener('keydown', handleKeydown);
  document.addEventListener('mouseover', (e) => {
    if (!state.projectFilesOpen && e.target && e.target.closest && e.target.closest('.project-files-link')) {
      state.projectFilesOpen = true;
      updateActiveDocumentIndicator();
    }
  });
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
  const inspDialog = document.getElementById('inspector-dialog');
  if (inspDialog) {
    inspDialog.addEventListener('click', (e) => { if (e.target === inspDialog) closeInspector(); });
    inspDialog.addEventListener('cancel', (e) => {
      if (state.createDraft) { e.preventDefault(); cancelCreateDraft(); }
    });
  }
  const tooiDialog = document.getElementById('tooi-search-dialog');
  if (tooiDialog) {
    tooiDialog.addEventListener('click', (e) => { if (e.target === tooiDialog) closeTooiSearch(); });
    tooiDialog.addEventListener('cancel', (e) => { e.preventDefault(); closeTooiSearch(); });
    tooiDialog.addEventListener('close', () => { state.tooiTargetNode = null; });
  }
  initSidebarResizer();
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
  state.projectFilesOpen = false;
  state.projectActive = false;
  state.projectPrefix = null;
  state.projectPrefixName = null;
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
