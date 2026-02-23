/**
 * ELITE COURTS - GOOGLE APPS SCRIPT BACKEND
 * 
 * Features:
 * 1. Overlap Prevention (Double Booking Check)
 * 2. Google Sheets Integration
 * 3. Google Calendar Integration
 * 4. Admin API for Dashboard
 */

// --- CONFIGURATION ---
const SPREADSHEET_ID = 'YOUR_SPREADSHEET_ID_HERE'; // User replaces this
const SHEET_NAME = 'Bookings';
const CALENDAR_NAME = 'Elite Courts Booking'; // It will create this if doesn't exist

/**
 * Handle HTTP GET Requests (Admin Dashboard)
 */
function doGet(e) {
  const action = e.parameter.action;
  
  if (action === 'getBookings') {
    const bookings = getBookingsFromSheet();
    return ContentService.createTextOutput(JSON.stringify({ bookings: bookings }))
      .setMimeType(ContentService.MimeType.JSON);
  }
  
  return ContentService.createTextOutput("Elite Courts API is active.");
}

/**
 * Handle HTTP POST Requests (Booking Submissions)
 */
function doPost(e) {
  const data = JSON.parse(e.postData.contents);
  const action = e.parameter.action;
  
  if (action === 'addBooking') {
    return handleAddBooking(data);
  } else if (action === 'cancelBooking') {
    return handleCancelBooking(data.id);
  }
}

/**
 * Core Logic: Add New Booking
 */
function handleAddBooking(data) {
  const sheet = SpreadsheetApp.openById(SPREADSHEET_ID).getSheetByName(SHEET_NAME);
  
  // 1. Check for Conflicts
  if (isOverlapping(data.court, data.date, data.startTime, data.endTime)) {
    return ContentService.createTextOutput(JSON.stringify({ status: 'error', message: 'Double booking detected!' }))
      .setMimeType(ContentService.MimeType.JSON);
  }
  
  // 2. Generate Unique ID
  const bookingId = Utilities.getUuid();
  const timestamp = new Date();
  
  // 3. Save to Google Sheets
  sheet.appendRow([
    bookingId,
    timestamp,
    data.fullName,
    data.contactNumber,
    data.email,
    data.sport,
    data.court,
    data.date,
    data.startTime,
    data.endTime
  ]);
  
  // 4. Create Google Calendar Event
  createCalendarEvent(data);
  
  return ContentService.createTextOutput(JSON.stringify({ status: 'success', id: bookingId }))
    .setMimeType(ContentService.MimeType.JSON);
}

/**
 * Check for Overlapping Reservations
 */
function isOverlapping(court, date, newStart, newEnd) {
  const sheet = SpreadsheetApp.openById(SPREADSHEET_ID).getSheetByName(SHEET_NAME);
  const data = sheet.getDataRange().getValues();
  
  // Columns: ID(0), Time(1), Name(2), Contact(3), Email(4), Sport(5), Court(6), Date(7), Start(8), End(9)
  for (let i = 1; i < data.length; i++) {
    const row = data[i];
    const existingCourt = row[6];
    const existingDate = formatDate(row[7]); // Need to normalize date format
    const existingStart = row[8];
    const existingEnd = row[9];
    
    if (existingCourt === court && existingDate === date) {
      // Overlap logic: (StartA < EndB) and (EndA > StartB)
      if (newStart < existingEnd && newEnd > existingStart) {
        return true;
      }
    }
  }
  return false;
}

/**
 * Create Google Calendar Event
 */
function createCalendarEvent(data) {
  let calendar = CalendarApp.getCalendarsByName(CALENDAR_NAME)[0];
  if (!calendar) {
    calendar = CalendarApp.createCalendar(CALENDAR_NAME);
  }
  
  const start = new Date(data.date + 'T' + data.startTime);
  const end = new Date(data.date + 'T' + data.endTime);
  
  calendar.createEvent(
    `Elite Courts: ${data.court} - ${data.fullName}`,
    start,
    end,
    {
      description: `Sport: ${data.sport}\nContact: ${data.contactNumber}\nEmail: ${data.email}`,
      location: 'Elite Courts Facility'
    }
  );
}

/**
 * Read Bookings for Admin
 */
function getBookingsFromSheet() {
  const sheet = SpreadsheetApp.openById(SPREADSHEET_ID).getSheetByName(SHEET_NAME);
  const data = sheet.getDataRange().getValues();
  const results = [];
  
  for (let i = 1; i < data.length; i++) {
    const row = data[i];
    results.push({
      id: row[0],
      timestamp: row[1],
      name: row[2],
      contact: row[3],
      email: row[4],
      sport: row[5],
      court: row[6],
      date: formatDate(row[7]),
      startTime: row[8],
      endTime: row[9]
    });
  }
  return results;
}

/**
 * Helper to normalize dates (Sheets returns objects, we need YYYY-MM-DD)
 */
function formatDate(date) {
  if (date instanceof Date) {
    return Utilities.formatDate(date, Session.getScriptTimeZone(), "yyyy-MM-dd");
  }
  return date;
}

/**
 * Basic Cancellation
 */
function handleCancelBooking(id) {
  const sheet = SpreadsheetApp.openById(SPREADSHEET_ID).getSheetByName(SHEET_NAME);
  const data = sheet.getDataRange().getValues();
  
  for (let i = 1; i < data.length; i++) {
    if (data[i][0] === id) {
      sheet.deleteRow(i + 1);
      break;
    }
  }
  return ContentService.createTextOutput(JSON.stringify({ status: 'success' }))
    .setMimeType(ContentService.MimeType.JSON);
}

/**
 * Initial Setup Helper (Run once manually in Apps Script editor)
 */
function setup() {
  const ss = SpreadsheetApp.openById(SPREADSHEET_ID);
  let sheet = ss.getSheetByName(SHEET_NAME);
  if (!sheet) {
    sheet = ss.insertSheet(SHEET_NAME);
    sheet.appendRow([
      'Booking ID', 'Timestamp', 'Full Name', 'Contact Number', 'Email', 
      'Sport', 'Court', 'Date', 'Start Time', 'End Time'
    ]);
    sheet.getRange(1, 1, 1, 10).setFontWeight('bold').setBackground('#f3f3f3');
  }
  Logger.log('Setup complete. Spreadsheet is ready.');
}
