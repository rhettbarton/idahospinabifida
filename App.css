/**
 * "Update website now" menu for the content Sheet.
 * Calls the AWS Amplify incoming build webhook.
 *
 * Setup:
 *   1. In the Sheet: Extensions -> Apps Script, paste this file.
 *   2. Project Settings (gear icon) -> Script properties -> Add:
 *        AMPLIFY_WEBHOOK_URL = <your Amplify incoming webhook URL>
 *   3. Save, then reload the Sheet. An "Website" menu appears.
 *   4. First click asks for permission (to contact an external service).
 *      Whoever installs the script should click it once to authorize.
 *
 * The webhook URL is stored in Script properties, not in the code or the
 * Sheet, so editors can't see it.
 */

var COOLDOWN_SECONDS = 120; // blocks accidental double-clicks / spamming

function onOpen() {
  SpreadsheetApp.getUi()
    .createMenu("Website")
    .addItem("Update website now", "triggerRebuild")
    .addToUi();
}

function triggerRebuild() {
  var ui = SpreadsheetApp.getUi();
  var props = PropertiesService.getScriptProperties();
  var url = props.getProperty("AMPLIFY_WEBHOOK_URL");

  if (!url) {
    ui.alert("Not set up yet", "The website webhook URL hasn't been configured. Please contact the site administrator.", ui.ButtonSet.OK);
    return;
  }

  var confirm = ui.alert(
    "Update website?",
    "This publishes the latest Resources, Calendar events, and photos. It takes about 3-5 minutes to appear on the site.",
    ui.ButtonSet.OK_CANCEL
  );
  if (confirm !== ui.Button.OK) return;

  // Cooldown across all users of the script
  var lock = LockService.getScriptLock();
  lock.waitLock(5000);
  try {
    var last = Number(props.getProperty("LAST_TRIGGER") || 0);
    var elapsed = (Date.now() - last) / 1000;
    if (elapsed < COOLDOWN_SECONDS) {
      ui.alert("Already updating", "An update was started less than " + Math.ceil(COOLDOWN_SECONDS / 60) + " minutes ago. Please wait a few minutes and check the site.", ui.ButtonSet.OK);
      return;
    }

    var response = UrlFetchApp.fetch(url, {
      method: "post",
      contentType: "application/json",
      payload: "{}",
      muteHttpExceptions: true,
    });

    var code = response.getResponseCode();
    if (code >= 200 && code < 300) {
      props.setProperty("LAST_TRIGGER", String(Date.now()));
      ui.alert("Update started", "The website is rebuilding. Changes should be live in about 3-5 minutes.", ui.ButtonSet.OK);
    } else {
      console.error("Webhook failed: " + code + " " + response.getContentText());
      ui.alert("Something went wrong", "The update could not be started (error " + code + "). Please try again, or contact the site administrator.", ui.ButtonSet.OK);
    }
  } finally {
    lock.releaseLock();
  }
}
