export interface HelpSection {
  heading: string;
  content: string;
}

export interface HelpCategory {
  title: string;
  sections: HelpSection[];
}

export const HELP_CONTENT = {
  import: {
    title: 'Import & Data Processing',
    sections: [
      {
        heading: 'Getting Started',
        content:
          'Click "Import New Period" on the home screen, upload your Excel file containing loan data from CBS, select the sheet with loan records, map the columns to required fields, review the validation report, and create the period to view aging analysis.',
      },
      {
        heading: 'Required Fields',
        content:
          'Loan ID (unique identifier), Member Name (borrower name), Product Code (loan product type), Disbursement Date (when loan was disbursed), Maturity Date (when loan is due), Installment Amount (regular payment amount), Outstanding Principal (current principal balance). Overdue Days is optional and will be calculated if not provided.',
      },
      {
        heading: 'Excel File Format',
        content:
          'Supported formats: .xlsx (Excel 2007+) and .xls (Excel 97-2003). Your file should contain a header row with column names, one row per loan record, and consistent data types in each column. Multiple header rows, total rows, and blank rows are automatically detected and skipped.',
      },
      {
        heading: 'Field Mapping',
        content:
          'The application uses fuzzy matching to automatically detect columns by matching common column names and handling variations in naming. If automatic detection fails, manually select the correct column from dropdowns. You can save frequently used mappings as presets and load them for similar files.',
      },
      {
        heading: 'Auto-Skipped Rows',
        content:
          'The application automatically skips non-data rows including product names and section headers (heading rows), subtotals and grand totals (total rows), and empty or separator rows (blank rows). These are not counted as data rows and do not affect validation.',
      },
    ],
  },
  metrics: {
    title: 'Aging Analysis & Metrics',
    sections: [
      {
        heading: 'Aging Buckets',
        content:
          'Loans are categorized by days overdue: Current (0 days), 1-30 days (early delinquency), 31-60 days (moderate delinquency), 61-90 days (serious delinquency), and 90+ days (severe delinquency).',
      },
      {
        heading: 'Key Metrics',
        content:
          'Total Outstanding: Sum of all principal balances. Overdue Amount: Principal balance of overdue loans. Overdue Rate: Percentage of portfolio overdue. Average Overdue Days: Mean days past due for overdue loans.',
      },
      {
        heading: 'Visualizations',
        content:
          'View aging distribution in bar charts showing bucket breakdown, track changes over time with trend analysis, and compare performance by product type with product analysis charts.',
      },
      {
        heading: 'Exporting Results',
        content:
          'Export aging reports to Excel including detailed loan-level data and summary statistics. Reports can be used for regulatory compliance, board presentations, and portfolio management.',
      },
      {
        heading: 'Privacy & Security',
        content:
          'All data stays on your device in encrypted browser IndexedDB storage. No data is sent to external servers, no cloud sync, and no tracking or analytics. Data is isolated per browser and clearing browser data removes all records.',
      },
    ],
  },
  dates: {
    title: 'Nepali Date (Bikram Sambat) Handling',
    sections: [
      {
        heading: 'Date Format Support',
        content:
          'The application automatically detects and converts BS dates (2081/02/15, 2081-02-15), AD dates (2024/05/28, 2024-05-28), and Excel date numbers. Date validation ensures disbursement date is before maturity date and flags suspicious dates for review.',
      },
      {
        heading: 'Lenient Mode (Default)',
        content:
          'Lenient BS Date Mode is enabled by default to handle CBS exports. Accepts BS-like dates from Excel even if they do not match the official calendar, including day=32 values that are common in CBS exports. Day=32 dates are normalized deterministically to valid dates and flagged with warnings (non-blocking). Automatically adjusts other invalid dates to the nearest valid date. Use when working with CBS exports that may use non-standard date formats.',
      },
      {
        heading: 'Strict Mode',
        content:
          'Validates BS dates against the official Bikram Sambat calendar. Blocks import if dates do not match the calendar (e.g., 2081/02/32 when month 02 only has 31 days). Ensures maximum accuracy with official BS calendar rules. Use when data accuracy is critical and you can fix invalid dates in the source file. Toggle off Lenient Mode on the Validation Report screen to enable strict validation.',
      },
      {
        heading: 'Day=32 Handling',
        content:
          'CBS exports often contain day=32 values in BS dates (e.g., 2081/02/32, 2081/12/32). In Lenient Mode (default), these are automatically accepted and normalized: if the month has 32 days in the BS calendar, day=32 is used; otherwise, the last valid day of that month is used. This ensures consistent, deterministic conversion. Day=32 dates generate warnings (non-blocking) so you can review them, but they will not prevent import.',
      },
      {
        heading: 'When to Use Strict Mode',
        content:
          'Disable Lenient Mode (enable Strict Mode) if you need exact BS calendar compliance, your data source follows official BS calendar rules precisely, you want to identify and fix all date inconsistencies in the source file, or calendar accuracy is more important than import convenience. Toggle Lenient Mode off on the Validation Report screen.',
      },
      {
        heading: 'Understanding BS Calendar',
        content:
          'In Bikram Sambat, each month has 29 to 32 days, but the exact last day changes every year. The official calendar data is built into the application for years 2070-2090 BS. Dates outside this range or with invalid month/day combinations will be flagged in strict mode or adjusted in lenient mode.',
      },
    ],
  },
  followup: {
    title: 'Follow-up Workflow',
    sections: [
      {
        heading: 'Overview',
        content:
          'The Follow-up feature helps you manage collections tasks and track high-risk loans requiring immediate attention. Create follow-up items from the Dashboard, set statuses and due dates, log activities, and receive guidance on next steps based on aging severity.',
      },
      {
        heading: 'Creating Follow-ups',
        content:
          'From the Dashboard "Top Borrowers" section, click the "Follow-up" button next to any loan to add it to your queue. The system automatically pre-fills loan details including member name, loan ID, outstanding principal, overdue days, and product code. Duplicate detection prevents creating multiple follow-ups for the same loan in the same period.',
      },
      {
        heading: 'Follow-up Statuses',
        content:
          'Track progress with five statuses: New (just created), In Progress (actively working on it), Promised to Pay (borrower committed to payment), Escalated (requires management attention), and Closed (resolved or completed). Update status as you work through each case.',
      },
      {
        heading: 'Queue Management',
        content:
          'Filter follow-ups by status, search by member name or loan ID, and sort by due date (soonest first) or severity (highest overdue days and principal first). The queue shows key information at a glance including outstanding amount, overdue days, risk category, and next action.',
      },
      {
        heading: 'Activity Logging',
        content:
          'Document every interaction with borrowers in the activity log. Record phone calls, meetings, letters sent, and payment promises. Each entry is timestamped automatically. This creates an audit trail and helps team members understand the case history.',
      },
      {
        heading: 'Due Dates and Reminders',
        content:
          'Set due dates for follow-up actions to stay organized. Overdue items are highlighted in red in the queue. All reminders are on-screen only within the app—no external notifications or emails are sent to maintain privacy and offline operation.',
      },
      {
        heading: 'Suggested Next Steps',
        content:
          'The Follow-up page includes general guidance based on aging severity: 1-30 days (friendly reminders), 31-60 days (in-person meetings), 61-90 days (formal notices and escalation), 90+ days (legal proceedings). This guidance is informational only and does not constitute legal advice—always follow your institution\'s policies.',
      },
      {
        heading: 'Local Storage',
        content:
          'All follow-up data is stored locally in your browser\'s IndexedDB alongside loan data. No data is sent to external servers. Follow-ups persist across sessions and are protected by the same encryption settings as your loan data. Clearing browser data will remove all follow-ups.',
      },
    ],
  },
};
