const SHEET_NAME = "Sheet1";
const STATUS_HEADER = "status";

function doOptions() {
  return buildJsonResponse({
    ok: true,
    message: "CORS preflight accepted"
  });
}

function doPost(e) {
  try {
    const payload = JSON.parse(e.postData.contents || "{}");
    const rowNumber = Number(payload.rowNumber || 0);
    const nextStatus = String(payload.status || "").trim();

    if (!rowNumber || rowNumber < 2) {
      return buildJsonResponse({
        ok: false,
        error: "rowNumber invalido"
      });
    }

    if (!nextStatus) {
      return buildJsonResponse({
        ok: false,
        error: "status vacio"
      });
    }

    const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(SHEET_NAME);

    if (!sheet) {
      return buildJsonResponse({
        ok: false,
        error: `No existe la hoja ${SHEET_NAME}`
      });
    }

    const headers = sheet.getRange(1, 1, 1, sheet.getLastColumn()).getValues()[0];
    const statusColumnIndex = headers.findIndex((header) =>
      String(header).trim().toLowerCase() === STATUS_HEADER
    );

    if (statusColumnIndex === -1) {
      return buildJsonResponse({
        ok: false,
        error: `No existe la columna ${STATUS_HEADER}`
      });
    }

    const targetCell = sheet.getRange(rowNumber, statusColumnIndex + 1);
    targetCell.setValue(nextStatus);

    return buildJsonResponse({
      ok: true,
      rowNumber,
      status: nextStatus
    });
  } catch (error) {
    return buildJsonResponse({
      ok: false,
      error: error.message
    });
  }
}

function buildJsonResponse(payload) {
  return ContentService
    .createTextOutput(JSON.stringify(payload))
    .setMimeType(ContentService.MimeType.JSON);
}
