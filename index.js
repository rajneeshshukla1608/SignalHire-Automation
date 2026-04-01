const axios = require("axios");
const { google } = require("googleapis");

const SIGNALHIRE_API_KEY = process.env.SIGNALHIRE_API_KEY;
const SHEET_ID = process.env.SHEET_ID;

async function fetchContacts() {
  const res = await axios.get("https://api.signalhire.com/v1/contacts", {
    headers: {
      Authorization: `Bearer ${SIGNALHIRE_API_KEY}`
    }
  });

  console.log("📡 Contacts:", res.data);
  return res.data;
}

async function writeToSheet(contacts) {
  const auth = new google.auth.GoogleAuth({
    credentials: JSON.parse(process.env.GOOGLE_CREDENTIALS),
    scopes: ["https://www.googleapis.com/auth/spreadsheets"]
  });

  const sheets = google.sheets({ version: "v4", auth });

  const values = contacts.map(c => [
    c.name || "",
    c.email || "",
    c.position || "",
    c.company || "",
    "NEW"
  ]);

  await sheets.spreadsheets.values.append({
    spreadsheetId: SHEET_ID,
    range: "Sheet1!A:E",
    valueInputOption: "USER_ENTERED",
    requestBody: { values }
  });

  console.log("✅ Written to sheet");
}

async function main() {
  const contacts = await fetchContacts();
  if (!contacts.length) {
    console.log("😴 No contacts");
    return;
  }

  await writeToSheet(contacts);
}

main();
