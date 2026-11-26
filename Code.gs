// Google Apps Script: contact form ka data Google Sheet mein save karta hai.
// Sheet se: Extensions > Apps Script mein paste karein.

var SHEET_NAME = "Contacts"; // sheet ka tab naam (na ho to khud ban jayega)

function doPost(e) {
  var lock = LockService.getScriptLock();
  try {
    lock.waitLock(10000);

    var p = (e && e.parameter) ? e.parameter : {};

    // honeypot: agar bot ne bhara ho to ignore
    if (p.website) return reply({ result: "ignored" });

    var ss = SpreadsheetApp.getActiveSpreadsheet();
    var sheet = ss.getSheetByName(SHEET_NAME) || ss.insertSheet(SHEET_NAME);

    // pehli baar: heading row banao
    if (sheet.getLastRow() === 0) {
      sheet.appendRow(["Date & Time", "Name", "Email", "Message", "Page"]);
      sheet.getRange(1, 1, 1, 5)
        .setFontWeight("bold")
        .setBackground("#183b32")
        .setFontColor("#ffffff");
      sheet.setFrozenRows(1);
    }

    var when = Utilities.formatDate(new Date(), "Asia/Karachi", "dd-MMM-yyyy HH:mm:ss");

    sheet.appendRow([
      when,
      clean(p.name),
      clean(p.email),
      clean(p.message),
      clean(p.page)
    ]);

    return reply({ result: "success" });
  } catch (err) {
    return reply({ result: "error", error: String(err) });
  } finally {
    lock.releaseLock();
  }
}

// browser mein URL kholne par test ke liye
function doGet() {
  return reply({ status: "Contact form endpoint is running" });
}

// Sheet formulas (=, +, -, @ se shuru) se bachao + length limit
function clean(v) {
  var s = String(v || "").trim().substring(0, 2000);
  if (/^[=+\-@]/.test(s)) s = "'" + s;
  return s;
}

function reply(obj) {
  return ContentService
    .createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}
