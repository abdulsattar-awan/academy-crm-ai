// Academy CRM - AI Lead Scoring
const MODEL = "gemini-3.6-flash";

function scoreLeads() {
  const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName("Sheet1");
  const apiKey = PropertiesService.getScriptProperties().getProperty("GEMINI_API_KEY");
  const data = sheet.getDataRange().getValues();

  // Row 1 heading hai, is liye i = 1 se shuru
  for (let i = 1; i < data.length; i++) {
    const course = data[i][4];   // Column E
    const message = data[i][5];  // Column F
    const score = data[i][7];    // Column H

    // Khali message ya pehle se score ho to chhor do
    if (!message || score) continue;

    const newScore = askGemini(apiKey, course, message);
    sheet.getRange(i + 1, 8).setValue(newScore); // Column H
    Utilities.sleep(1000); // 1 second ruk jao (rate limit se bachne ke liye)
  }
}


  
 function onOpen() {
  SpreadsheetApp.getUi()
    .createMenu("🤖 AI Tools")
    .addItem("Score New Leads", "scoreLeads")
    .addItem("Write AI Replies", "writeReplies")
    .addItem("Send Approved Emails", "sendApproved")
    .addToUi();
}

function writeReplies() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const sheet = ss.getSheetByName("Sheet1");
  const info = ss.getSheetByName("Academy Info").getRange("A1").getValue();
  const apiKey = PropertiesService.getScriptProperties().getProperty("GEMINI_API_KEY");
  const data = sheet.getDataRange().getValues();

  for (let i = 1; i < data.length; i++) {
    const name = data[i][1];     // Column B
    const course = data[i][4];   // Column E
    const message = data[i][5];  // Column F
    const score = data[i][7];    // Column H
    const reply = data[i][8];    // Column I

    // Sirf Hot/Warm leads, aur jin ka reply pehle se na ho
    if ((score !== "Hot" && score !== "Warm") || reply) continue;

    const prompt =
      "You are the friendly front desk of a tuition academy.\n" +
      "Academy information: " + info + "\n\n" +
      "Write a short, polite reply (3-4 sentences) to this inquiry.\n" +
      "Use ONLY the academy information above. Do not invent fees or facts.\n" +
      "Reply in the same language style as the message (Roman Urdu or English).\n" +
      "End by inviting them for the free demo class.\n\n" +
      "Name: " + name + "\nCourse: " + course + "\nMessage: " + message;

    const newReply = callGemini(apiKey, prompt);
    sheet.getRange(i + 1, 9).setValue(newReply); // Column I
    Utilities.sleep(1000);
  }
}

function callGemini(apiKey, prompt) {
  const url = "https://generativelanguage.googleapis.com/v1beta/models/" + MODEL + ":generateContent";
  const options = {
    method: "post",
    contentType: "application/json",
    headers: { "x-goog-api-key": apiKey },
    payload: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }] }),
    muteHttpExceptions: true
  };
  try {
    const response = UrlFetchApp.fetch(url, options);
    const result = JSON.parse(response.getContentText());
    if (!result.candidates) return "Error: " + response.getResponseCode();
    return result.candidates[0].content.parts[0].text.trim();
  } catch (e) {
    return "Error";
  }
} 
function sendApproved() {
  const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName("Sheet1");
  const data = sheet.getDataRange().getValues();

  // K1 mein heading na ho to likh do
  if (!data[0][10]) sheet.getRange(1, 11).setValue("Sent At");

  let count = 0;
  for (let i = 1; i < data.length; i++) {
    const name = data[i][1];      // Column B
    const email = data[i][3];     // Column D
    const reply = data[i][8];     // Column I
    const approved = data[i][9];  // Column J (checkbox)
    const sentAt = data[i][10];   // Column K

    // Sirf tick wali, reply wali, aur pehle na bheji gayi
    if (approved !== true || !reply || !email || sentAt) continue;

    GmailApp.sendEmail(email, "Bright Future Academy - Your Inquiry", reply);
    sheet.getRange(i + 1, 11).setValue(new Date());   // Column K: kab bheji
    sheet.getRange(i + 1, 7).setValue("Contacted");   // Column G: Status
    count++;
  }
  SpreadsheetApp.getUi().alert(count + " email(s) sent.");
}
function handleForm(e) {
  const v = e.values; // [Timestamp, Name, Phone, Email, Course, Message]
  const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName("Sheet1");

  // Column B (Name) mein pehli khali row dhoondo
  const names = sheet.getRange("B1:B1000").getValues();
  let row = 2;
  while (row <= names.length && names[row - 1][0] !== "") row++;

  const date = Utilities.formatDate(new Date(), "Asia/Karachi", "yyyy-MM-dd");
  sheet.getRange(row, 1, 1, 7).setValues([[
    date,
    v[1],          // Name
    "'" + v[2],    // Phone (shuru ka 0 bachane ke liye ')
    v[3],          // Email
    v[4],          // Course
    v[5],          // Message
    "New"          // Status
  ]]);

  scoreLeads(); // AI se foran score
}
  writeReplies(); // Hot/Warm ke liye jawab bhi likh do
  function askGemini(apiKey, course, message) {
  const prompt =
    "You are a lead scorer for a tuition academy in Lahore.\n" +
    "Classify this inquiry as exactly one word: Hot, Warm, Cold, or Spam.\n" +
    "Hot = ready to join or visit soon. Warm = asking fee/details, interested.\n" +
    "Cold = only general info, joining later. Spam = prize, links, ads, not a real inquiry.\n\n" +
    "Course: " + course + "\nMessage: " + message + "\n\nAnswer with one word only.";
  return callGemini(apiKey, prompt);
}

function callGemini(apiKey, prompt) {
  const url = "https://generativelanguage.googleapis.com/v1beta/models/" + MODEL + ":generateContent";
  const options = {
    method: "post",
    contentType: "application/json",
    headers: { "x-goog-api-key": apiKey },
    payload: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }] }),
    muteHttpExceptions: true
  };

  // 3 dafa koshish: 2s, 4s, 8s ruk kar
  for (let attempt = 1; attempt <= 3; attempt++) {
    try {
      const response = UrlFetchApp.fetch(url, options);
      const result = JSON.parse(response.getContentText());
      if (result.candidates) return result.candidates[0].content.parts[0].text.trim();
      console.log("Attempt " + attempt + " failed: " + response.getResponseCode());
    } catch (e) {
      console.log("Attempt " + attempt + " error: " + e);
    }
    Utilities.sleep(2000 * Math.pow(2, attempt - 1));
  }
  return ""; // khali chhor do, agli dafa phir koshish hogi
}


