/**
 * Hotel Iyengar's Billing — Google Sheets sync backend.
 * Bind this Apps Script project to a private Google Sheet.
 * Run setup() ONCE. It creates separate READ and WRITE bearer tokens.
 * Never publish the tokens or share the WRITE token with viewers.
 */
function setup() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  if (!ss) throw new Error('Open Apps Script from Extensions > Apps Script inside your target Google Sheet.');
  let sh = ss.getSheetByName('_SYNC');
  if (!sh) sh = ss.insertSheet('_SYNC');
  sh.clear();
  sh.getRange(1, 1, 1, 3).setValues([['TABLE', 'ID', 'JSON']]);
  const readKey = makeToken_();
  const writeKey = makeToken_();
  const props = PropertiesService.getScriptProperties();
  props.setProperty('IYENGAR_READ_KEY', readKey);
  props.setProperty('IYENGAR_WRITE_KEY', writeKey);
  Logger.log('READ-ONLY TOKEN (enter on phone viewer): ' + readKey);
  Logger.log('OWNER WRITE TOKEN (enter on billing tablet): ' + writeKey);
  Logger.log('Spreadsheet: ' + ss.getUrl());
  Logger.log('IMPORTANT: setup() clears the _SYNC sheet and regenerates both tokens. Do not run it again after live data is stored.');
}

function makeToken_() {
  return Utilities.getUuid().replace(/-/g, '') + Utilities.getUuid().replace(/-/g, '');
}

function doGet(e) {
  const p = (e && e.parameter) || {};
  const supplied = String(p.token || '');
  const props = PropertiesService.getScriptProperties();
  const readKey = props.getProperty('IYENGAR_READ_KEY');
  const writeKey = props.getProperty('IYENGAR_WRITE_KEY');
  if (!supplied || (supplied !== readKey && supplied !== writeKey)) return output_({ error: 'unauthorized' }, p.callback);

  const sh = SpreadsheetApp.getActiveSpreadsheet().getSheetByName('_SYNC');
  if (!sh) return output_({ error: 'not_initialized' }, p.callback);
  const values = sh.getLastRow() > 1 ? sh.getRange(2, 1, sh.getLastRow() - 1, 3).getValues() : [];
  const state = { bills: [], products: [], expenses: [], salary: [], settings: {}, updatedAt: 0 };
  values.forEach(row => {
    try {
      const obj = JSON.parse(row[2]);
      if (row[0] === '_meta') state.updatedAt = Number(obj.clientUpdatedAt || obj.updatedAt) || 0;
      else if (row[0] === 'settings') state.settings = obj;
      else if (state[row[0]]) state[row[0]].push(obj);
    } catch (err) { /* ignore malformed rows; keep other records readable */ }
  });
  return output_({ state: state }, p.callback);
}

function doPost(e) {
  let body;
  try { body = JSON.parse((e && e.postData && e.postData.contents) || '{}'); }
  catch (err) { return ContentService.createTextOutput('bad_json'); }
  const expected = PropertiesService.getScriptProperties().getProperty('IYENGAR_WRITE_KEY');
  if (!expected || String(body.token || '') !== expected) return ContentService.createTextOutput('unauthorized');

  const state = body.state || {};
  ['bills', 'products', 'expenses', 'salary'].forEach(k => {
    if (state[k] !== undefined && !Array.isArray(state[k])) throw new Error('Invalid ' + k + ' payload');
  });
  const lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    const sh = SpreadsheetApp.getActiveSpreadsheet().getSheetByName('_SYNC');
    if (!sh) throw new Error('Run setup() before syncing.');
    const rows = [['TABLE', 'ID', 'JSON']];
    ['bills', 'products', 'expenses', 'salary'].forEach(k =>
      (state[k] || []).forEach(item => rows.push([k, String(item.id || ''), JSON.stringify(item)]))
    );
    rows.push(['settings', 'main', JSON.stringify(state.settings || {})]);
    rows.push(['_meta', 'main', JSON.stringify({ updatedAt: Date.now(), clientUpdatedAt: Number(state.updatedAt) || 0 })]);
    sh.clearContents();
    sh.getRange(1, 1, rows.length, 3).setValues(rows);
    return ContentService.createTextOutput('ok');
  } finally {
    lock.releaseLock();
  }
}

function output_(obj, callback) {
  const json = JSON.stringify(obj);
  if (callback && /^[a-zA-Z_$][\w$]*$/.test(callback)) {
    return ContentService.createTextOutput(callback + '(' + json + ')').setMimeType(ContentService.MimeType.JAVASCRIPT);
  }
  return ContentService.createTextOutput(json).setMimeType(ContentService.MimeType.JSON);
}
