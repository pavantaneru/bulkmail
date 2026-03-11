# Bulk Email Sender

A web application to send bulk emails to contacts from an Excel file using Resend API.

## Features

- 📤 Upload Excel files with email addresses
- ✉️ Compose emails with subject and body
- 🎨 Support for both plain text and HTML content
- 📧 Send to all emails with company Outlook (hr@novetum.com)
- ✅ Real-time feedback on send status

## Prerequisites

- Node.js 18+
- Resend API Key (get from [resend.com](https://resend.com))

## Setup

### Option 1: Docker (Recommended - Single Command)

#### 1. Add your Resend API Key

Edit `.env.local`:
```bash
RESEND_API_KEY=your_actual_resend_api_key_here
```

#### 2. Start with Docker Compose

```bash
docker-compose up
```

That's it! Open [http://localhost:3000](http://localhost:3000) in your browser.

**Stop the app:**
```bash
docker-compose down
```

---

### Option 2: Local Development

#### 1. Add your Resend API Key

Edit `.env.local`:
```bash
RESEND_API_KEY=your_actual_resend_api_key_here
```

#### 2. Install Dependencies

```bash
npm install
```

#### 3. Run Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Usage

1. **Upload Excel File**: Drag and drop or click to upload an Excel file containing email addresses
2. **Enter Subject**: Type your email subject
3. **Compose Body**: Enter your email content
4. **Choose Format**:
   - Uncheck "HTML Format" for plain text emails
   - Check "HTML Format" for HTML formatted emails
5. **Send**: Click "Send Emails" button

## Excel File Format

Your Excel file can have email addresses in any column. The app will automatically extract all valid email addresses (cells containing @).

Example:
```
Email Addresses
john@example.com
jane@example.com
```

Or multiple columns:
```
Name          Email
John Doe      john@example.com
Jane Smith    jane@example.com
```

## HTML Email Format

When "HTML Format" is checked, you can use HTML tags:

```html
<h1>Welcome!</h1>
<p>This is a <strong>bold</strong> email.</p>
<a href="https://example.com">Click here</a>
```

## Build for Production

### Docker Production Build

```bash
docker-compose -f docker-compose.yml up -d
```

### Local Build

```bash
npm run build
npm start
```

## Notes

- Emails are sent from `hr@novetum.com`
- The app adds a small delay between emails to avoid rate limiting
- Check the Resend dashboard for email delivery status
- Failed emails will be reported with specific error messages

## Troubleshooting

**"Error reading file"**: Make sure your Excel file is in .xlsx or .xls format

**"RESEND_API_KEY is not set"**: Verify your `.env.local` file contains the API key

**Emails not sending**: Check your Resend API key is valid and has sufficient credits
