/** Hotel Iyengar's Billing cloud sync backend. Bind this script to a new Google Sheet. */
function setup() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sh = ss.getSheetByName('_SYNC');
  if (!sh) sh = ss.insertSheet('_SYNC');
  sh.clear(); sh.getRange(1,1,1,3).setValues([['TABLE','ID','JSON']]);
  const key = Utilities.getUuid().replace(/-/g,'') + Utilities.getUuid().replace(/-/g,'');
  PropertiesService.getScriptProperties().setProperty('IYENGAR_API_KEY', key);
  Logger.log('API KEY (copy into cloud-config.js): ' + key);
  Logger.log('Spreadsheet: ' + ss.getUrl());
}
function doGet(e) {
  const key = (e.parameter.key || '');
  if (key !== PropertiesService.getScriptProperties().getProperty('IYENGAR_API_KEY')) return output_({error:'unauthorized'}, e.parameter.callback);
  const sh = SpreadsheetApp.getActiveSpreadsheet().getSheetByName('_SYNC');
  const values = sh.getLastRow() > 1 ? sh.getRange(2,1,sh.getLastRow()-1,3).getValues() : [];
  const state = {bills:[],products:[],expenses:[],salary:[],settings:{},updatedAt:0};
  values.forEach(r => { try { const obj=JSON.parse(r[2]); if(r[0]==='settings') state.settings=obj; else if(state[r[0]]) state[r[0]].push(obj); } catch(err){} });
  return output_({state:state}, e.parameter.callback);
}
function doPost(e) {
  const body = JSON.parse(e.postData.contents || '{}');
  if (body.key !== PropertiesService.getScriptProperties().getProperty('IYENGAR_API_KEY')) return ContentService.createTextOutput('unauthorized');
  const lock = LockService.getScriptLock(); lock.waitLock(20000);
  try {
    const sh = SpreadsheetApp.getActiveSpreadsheet().getSheetByName('_SYNC');
    const s = body.state || {}; const rows = [['TABLE','ID','JSON']];
    ['bills','products','expenses','salary'].forEach(k => (s[k] || []).forEach(x => rows.push([k, String(x.id || ''), JSON.stringify(x)])));
    rows.push(['settings','main',JSON.stringify(s.settings || {})]);
    sh.clearContents(); sh.getRange(1,1,rows.length,3).setValues(rows);
    return ContentService.createTextOutput('ok');
  } finally { lock.releaseLock(); }
}
function output_(obj, callback) {
  const json = JSON.stringify(obj);
  if (callback && /^[a-zA-Z_$][\w$]*$/.test(callback)) return ContentService.createTextOutput(callback+'('+json+')').setMimeType(ContentService.MimeType.JAVASCRIPT);
  return ContentService.createTextOutput(json).setMimeType(ContentService.MimeType.JSON);
}
