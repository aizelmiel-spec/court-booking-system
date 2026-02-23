# Elite Courts Booking System Setup Guide

This guide will walk you through setting up your court booking system.

## 1. Google Sheets Setup
1. Create a new Google Sheet.
2. Name it "Elite Courts Bookings".
3. **Important**: Copy the Spreadsheet ID from the URL (the long string between `/d/` and `/edit`).
4. You don't need to add columns; the script will do it for you.

## 2. Google Apps Script Deployment
1. Go to [script.google.com](https://script.google.com).
2. Click **New Project**.
3. Delete the default `Code.gs` content and paste the code from `GoogleAppsScript.gs` (provided in this folder).
4. In the code, find the line `const SPREADSHEET_ID = '...';` and paste your Spreadsheet ID there.
5. Click **Save** (disk icon) and name the project "Elite Courts Backend".

### 3. Initialize the Spreadsheet
1. In the Apps Script editor, look at the toolbar at the top. Select the function **`setup`** from the dropdown menu.
2. Click **Run**.
3. It will ask for permissions. Click **Review Permissions**, select your account, then click **Advanced** -> **Go to Elite Courts Backend (unsafe)** -> **Allow**.
   *Note: This is "unsafe" only because you haven't verified it with Google yet; since it's your own code, it's safe.*
4. Check your Google Sheet; it should now have header rows.

### 4. Deploy as a Web App
1. Click the blue **Deploy** button at the top right.
2. Select **New deployment**.
3. Click the gear icon (Select type) and choose **Web app**.
4. Description: "Final Build".
5. **Execute as**: Me (your email).
6. **Who has access**: **Anyone**. (This is critical so the website can send data to it).
7. Click **Deploy**.
8. **Copy the Web App URL**. It looks like `https://script.google.com/macros/s/.../exec`.

## 5. Connect Frontend to Backend
1. Open the `app.js` file in your local folder.
2. Find the `CONFIG` object at the top:
   ```javascript
   const CONFIG = {
       SCRIPT_URL: 'PASTE_YOUR_WEB_APP_URL_HERE'
   };
   ```
3. Paste the URL you copied in the previous step.
4. Save the file.

## 6. Local Testing and SEO
1. You can now open `index.html` in your browser.
2. Fill out the form and submit.
3. Check your Google Sheet – the new booking should appear!
4. Check [calendar.google.com](https://calendar.google.com) – a new calendar named "Elite Courts Booking" should be created with your event.

## 7. Hosting (Optional)
To make the website public, you can host these files on:
- **GitHub Pages** (Free)
- **Netlify** (Free)
- **Vercel** (Free)
Just upload `index.html`, `admin.html`, `style.css`, and `app.js`.

---
### Technical Notes & Support
- **Double Booking**: The system automatically checks the sheet for existing entries with the same date/court/time before saving.
- **Admin**: Access `admin.html` to see the dashboard. It uses the same API to pull data from the sheet.
- **Support**: If the form fails to submit, ensure the Google Apps Script is deployed with access set to "Anyone".
