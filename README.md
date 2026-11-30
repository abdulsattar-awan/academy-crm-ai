# Academy CRM AI 🎓🤖

An AI-powered lead management system for tuition academies, built entirely inside **Google Sheets** with **Apps Script** and **Gemini AI**. No paid software needed.

## The Problem
Academies get many inquiries daily (fees, timings, admissions). Late replies mean lost students.

## What It Does
- 📝 **Google Form → CRM:** new inquiries land in the sheet automatically
- 🤖 **AI Lead Scoring:** every inquiry is scored as Hot, Warm, Cold or Spam
- ✍️ **AI Replies:** replies are written using the academy's real fees and timings
- ✅ **Human in the loop:** nothing is sent until the owner ticks "Approve"
- 📧 **Gmail sending:** approved replies are emailed and the status changes to "Contacted"
- 📱 **WhatsApp link:** one click opens WhatsApp with the reply already filled in
- 🔁 **Retry logic:** temporary AI errors are retried automatically

## Sheet Structure
| Column | Field |
|---|---|
| A | Date |
| B | Name |
| C | Phone |
| D | Email |
| E | Course |
| F | Message |
| G | Status (New, Contacted, Demo Class, Admitted, Lost) |
| H | AI Score |
| I | AI Reply |
| J | Approve (checkbox) |
| K | Sent At |
| L | WhatsApp link (formula) |

A second tab, **Academy Info**, holds the fees, timings and contact details. The owner can update it without touching code.

## Setup
1. Create the sheet with the columns above, plus an **Academy Info** tab (info in cell A1)
2. Open **Extensions → Apps Script** and paste `Code.gs`
3. In **Project Settings → Script Properties**, add `GEMINI_API_KEY`
4. Create a Google Form from the sheet (**Tools → Create a new form**)
5. Add a trigger: `handleForm` → From spreadsheet → On form submit
6. Reload the sheet and use the **🤖 AI Tools** menu

## Tech
Google Sheets · Google Apps Script · Gemini API · Gmail · Google Forms

## Note
The demo uses a sample academy ("Bright Future Academy") with test data.

## Author
**Abdul Sattar Awan**, Librarian & AI Automation learner, Lahore
[LinkedIn](https://linkedin.com/in/abdul-sattar-awan-50a8b017b)