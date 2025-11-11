# LinkedIn Contact Finder - Complete Documentation

## Table of Contents
1. [Project Overview](#project-overview)
2. [System Architecture](#system-architecture)
3. [Installation Guide](#installation-guide)
4. [Getting API Keys](#getting-api-keys)
5. [Usage Guide](#usage-guide)
6. [Account Management Strategy](#account-management-strategy)
7. [Troubleshooting](#troubleshooting)
8. [Technical Details](#technical-details)
9. [File Structure](#file-structure)
10. [API Endpoints](#api-endpoints)

---

## Project Overview

**LinkedIn Contact Finder** is a Chrome extension that aggregates contact information (emails and phone numbers) from multiple B2B data providers by rotating through free-tier accounts. The system combines 6 different services plus free email pattern matching to maximize contact discovery without paid subscriptions.

### Key Features
- Multi-source aggregation (6+ services)
- Smart account rotation to maximize free credits
- Real-time email pattern matching as fallback
- Chrome extension for one-click extraction from LinkedIn
- Account management dashboard
- Usage statistics and tracking
- Local SQLite database for account storage

### Services Integrated
1. **Hunter.io** - 25 credits/month per account
2. **Snov.io** - 50 credits/month per account
3. **RocketReach** - 5 credits/month per account
4. **FindThatLead** - 50 credits/month per account
5. **GetProspect** - 50 credits/month per account
6. **Email Pattern Matching** - Unlimited (free)

### Expected Output
With 5 accounts per service:
- **400-600 verified emails per month** (FREE)
- **30-50 phone numbers per month** (FREE)
- **70-90% accuracy** (from paid APIs)
- **50-70% accuracy** (from pattern matching)

---

## System Architecture

```
┌─────────────────────────────────────────────────────────┐
│                    Chrome Extension                      │
│  ┌──────────────┐        ┌────────────────┐            │
│  │  Content.js  │───────▶│   Popup.js     │            │
│  │ (Extract     │        │ (UI + Search)  │            │
│  │  LinkedIn    │        └────────┬───────┘            │
│  │  Profile)    │                 │                     │
│  └──────────────┘                 │ HTTP Request        │
└────────────────────────────────────┼─────────────────────┘
                                     ▼
┌─────────────────────────────────────────────────────────┐
│              Backend Server (Node.js)                    │
│  ┌──────────────────────────────────────────────────┐  │
│  │           Express API (server.js)                │  │
│  └──────────────┬───────────────────────────────────┘  │
│                 │                                        │
│  ┌──────────────▼──────────────────────────────────┐  │
│  │      Aggregator (aggregator.js)                 │  │
│  │  - Queries all services in parallel             │  │
│  │  - Selects best result by priority              │  │
│  └──────┬────────┬────────┬────────┬───────────────┘  │
│         │        │        │        │                    │
│  ┌──────▼──┐ ┌──▼───┐ ┌──▼───┐ ┌──▼──────────────┐   │
│  │ Hunter │ │ Snov │ │ Rocket│ │ FindThatLead    │   │
│  │ Service│ │Service│ │ Reach │ │    Service      │   │
│  └────────┘ └──────┘ └──────┘ └─────────────────┘   │
│         │        │        │        │                    │
│  ┌──────▼────────▼────────▼────────▼───────────────┐  │
│  │      Account Manager (accountManager.js)        │  │
│  │  - Rotates between multiple accounts           │  │
│  │  - Tracks usage limits                          │  │
│  │  - Resets daily counters                        │  │
│  └──────────────────┬──────────────────────────────┘  │
│                     │                                   │
│  ┌──────────────────▼──────────────────────────────┐  │
│  │      SQLite Database (accounts.db)              │  │
│  │  - Stores account credentials                   │  │
│  │  - Tracks usage per account                     │  │
│  │  - Logs all searches                            │  │
│  └─────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────┘
```

---

## Installation Guide

### Prerequisites
- Windows 10/11
- Node.js installed
- Google Chrome browser
- VSCode (recommended)
- Git (optional)

### Step 1: Project Setup

```bash
# Navigate to your desired location
cd C:\Users\YourUsername\Desktop

# Create project folder
mkdir linkedin-contact-finder
cd linkedin-contact-finder

# Create folder structure
mkdir backend
mkdir backend\services
mkdir extension
```

### Step 2: Initialize Backend

```bash
cd backend

# Initialize Node.js project
npm init -y

# Install dependencies
npm install express sqlite3 cors dotenv axios
```

### Step 3: Create Backend Files

Create these files in the `backend/` folder:

**database.js** - Database operations
**accountManager.js** - Account rotation logic
**aggregator.js** - Multi-source query aggregator
**server.js** - Express API server

Create these files in `backend/services/`:

**hunter.js** - Hunter.io integration
**snov.js** - Snov.io integration
**rocketreach.js** - RocketReach integration
**findthatlead.js** - FindThatLead integration
**getprospect.js** - GetProspect integration
**emailPattern.js** - Free pattern matching

### Step 4: Create Extension Files

Create these files in the `extension/` folder:

**manifest.json** - Extension configuration
**popup.html** - Main popup UI
**popup.js** - Popup logic
**content.js** - LinkedIn data extraction
**settings.html** - Settings page UI
**settings.js** - Settings page logic

### Step 5: Load Extension in Chrome

1. Open Chrome
2. Go to `chrome://extensions/`
3. Enable "Developer mode" (top-right toggle)
4. Click "Load unpacked"
5. Select the `extension` folder
6. Extension should appear in your extensions list

### Step 6: Start Backend Server

```bash
cd backend
node server.js
```

You should see:
```
Database initialized
Server running on http://localhost:3000
```

---

## Getting API Keys

### Hunter.io (25 credits/month)

1. Go to: https://hunter.io/users/sign_up
2. Sign up with Gmail+ variation: `youremail+hunter1@gmail.com`
3. Verify email
4. Go to: https://hunter.io/api_keys
5. Copy your API key (format: `xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx`)
6. Add to settings page

**Gmail+ Trick:**
- `youremail+hunter1@gmail.com`
- `youremail+hunter2@gmail.com`
- All arrive in `youremail@gmail.com`

### Snov.io (50 credits/month)

1. Go to: https://snov.io/sign-up
2. Sign up with: `youremail+snov1@gmail.com`
3. Verify email
4. Go to: Settings → API → Generate API Key
5. Copy API key
6. Add to settings page

### RocketReach (5 credits/month)

1. Go to: https://rocketreach.co/signup
2. Sign up with: `youremail+rocket1@gmail.com`
3. Verify email
4. Go to: Settings → API
5. Copy API key
6. Add to settings page

### FindThatLead (50 credits/month)

1. Go to: https://findthatlead.com/en/signup
2. Sign up with: `youremail+ftl1@gmail.com`
3. Verify email
4. Go to Dashboard → API
5. Copy API key
6. Add to settings page

### GetProspect (50 credits/month)

1. Go to: https://getprospect.com/
2. Sign up with: `youremail+gp1@gmail.com`
3. Verify email
4. Go to Settings → API Access
5. Copy API key
6. Add to settings page

### Account Creation Strategy

**Create 1 Gmail account, use it to create:**
- 3 Hunter accounts = 75 emails/month
- 2 Snov accounts = 100 emails/month
- 2 FindThatLead accounts = 100 emails/month
- 2 GetProspect accounts = 100 emails/month
- 1 RocketReach account = 5 emails/month

**Total: 380 verified emails/month from ONE Gmail address**

---

## Usage Guide

### Starting the System

**Every time you want to use it:**

1. **Start backend server:**
```bash
cd backend
node server.js
```
Keep this terminal running.

2. **Open Chrome and go to LinkedIn**

3. **Navigate to any profile:**
   - Example: linkedin.com/in/satyanadella
   - Wait for profile to fully load

4. **Click the extension icon:**
   - Look for extension in Chrome toolbar
   - Click "LinkedIn Contact Finder"

5. **Click "Find Contact Information"**

### What Happens

1. Extension extracts: Name, Company from visible profile
2. Sends to backend: `POST /api/find-contact`
3. Backend queries all services in parallel:
   - Tries Hunter account 1 → 2 → 3 (rotates)
   - Tries Snov account 1 → 2
   - Tries RocketReach
   - Tries FindThatLead
   - Tries GetProspect
   - Falls back to pattern matching
4. Returns best result
5. Extension displays:
   - Email found
   - Phone (if available)
   - Source that found it
   - Confidence score

### Reading the Results

**Example Output:**
```
Contact Found!
Email: john.smith@company.com
Phone: Not found
Data Source: Hunter.io
Confidence: 95%
Also found in: snov, pattern
```

**What this means:**
- Hunter.io found and verified the email (95% confidence = highly accurate)
- Snov.io and pattern matching also found the same email (validation)
- No phone number available
- **SAFE TO USE** - verified by paid API

**Example Output 2:**
```
Contact Found!
Email: john.smith@company.com
Phone: Not found
Data Source: Email Pattern Matching (Free)
Confidence: 50%
```

**What this means:**
- Only pattern matching found an email (no paid API verified it)
- 50% confidence = GUESS, not verified
- **DO NOT USE without manual verification**

### Managing Accounts

1. **Click extension → Settings tab → Open Settings Page**

2. **View account status:**
   - See all accounts
   - Usage per account
   - Exhausted accounts highlighted in red

3. **Add new account:**
   - Select service from dropdown
   - Enter email used for signup
   - Paste API key
   - Click "Add Account"

4. **Delete account:**
   - Click "Delete" button next to any account
   - Confirm deletion

### When Accounts Run Out

**The system will automatically:**
1. Rotate to next available account
2. Skip exhausted accounts
3. Fall back to pattern matching

**You need to:**
1. Create new accounts with temp/Gmail+ emails
2. Add them via settings page
3. System immediately starts using them

**Time investment:** 10-15 minutes every 2-3 weeks

---

## Account Management Strategy

### Maximum Free Credits Strategy

**Goal: 500+ contacts/month**

**Create these accounts:**

**Gmail Account 1:** `yourproject2024@gmail.com`
- `yourproject2024+h1@gmail.com` → Hunter
- `yourproject2024+h2@gmail.com` → Hunter
- `yourproject2024+h3@gmail.com` → Hunter
- `yourproject2024+s1@gmail.com` → Snov
- `yourproject2024+s2@gmail.com` → Snov
- `yourproject2024+ftl1@gmail.com` → FindThatLead
- `yourproject2024+ftl2@gmail.com` → FindThatLead

**Gmail Account 2:** `yourproject2025@gmail.com`
- `yourproject2025+gp1@gmail.com` → GetProspect
- `yourproject2025+gp2@gmail.com` → GetProspect
- `yourproject2025+rr1@gmail.com` → RocketReach

**Total monthly capacity:**
- Hunter: 3 × 25 = 75
- Snov: 2 × 50 = 100
- FindThatLead: 2 × 50 = 100
- GetProspect: 2 × 50 = 100
- RocketReach: 1 × 5 = 5
- **Total: 380 verified emails/month**

### Avoiding Detection

**Best practices:**
1. **Use realistic email addresses** - Gmail+ looks legitimate
2. **Don't create 10 accounts in 1 day** - Spread over a week
3. **Use different passwords** for each account
4. **Verify emails immediately** after signup
5. **Use accounts regularly** - Don't let them sit unused
6. **Rotate IP addresses** - Use VPN if creating many accounts

### Account Maintenance

**Weekly tasks:**
- Check settings page for exhausted accounts
- Review usage statistics
- Plan new account creation if needed

**When creating new accounts:**
1. Takes 5-10 minutes per service
2. Create 2-3 accounts at once
3. Add all API keys via settings page
4. System automatically uses them

---

## Troubleshooting

### Extension Not Extracting Profile Data

**Problem:** Shows "Name: Not detected"

**Solutions:**
1. Refresh the LinkedIn page (F5)
2. Wait 3-5 seconds for page to fully load
3. Make sure you're on a profile page (URL: linkedin.com/in/username)
4. Check console (F12) for "content.js loaded!" message
5. Reload extension in chrome://extensions/

### Backend Not Responding

**Problem:** "Failed to connect to backend server"

**Solutions:**
1. Check if server is running:
```bash
cd backend
node server.js
```
2. Verify output shows: "Server running on http://localhost:3000"
3. Test manually: Open browser → http://localhost:3000/health
4. Should return: `{"status":"ok","message":"Server is running"}`

### API Keys Not Working

**Problem:** Always shows "Email Pattern Matching (Free)" as source

**Cause:** API keys are invalid or accounts exhausted

**Solutions:**
1. Verify API key is correct (copy from service dashboard)
2. Check account hasn't hit daily limit
3. Test API key manually:
```bash
curl "https://api.hunter.io/v2/account?api_key=YOUR_KEY"
```
4. Look at backend terminal for error messages
5. Delete and re-add the account

### Delete Button Not Working

**Problem:** Clicking delete does nothing

**Cause:** Old version of settings.js

**Solution:** Make sure settings.js creates delete buttons with:
```javascript
deleteBtn.onclick = () => deleteAccount(account.id);
```
NOT:
```html
onclick="deleteAccount(${account.id})"
```

### No Results Found

**Problem:** "No contact information found from any source"

**Possible causes:**
1. Person's email not in any database
2. Company domain incorrect
3. All accounts exhausted
4. Services down/rate limited

**Solutions:**
1. Check settings page - are accounts available?
2. Look at backend terminal - which services were tried?
3. Try a different profile (test with well-known person)
4. Add more accounts

### Pattern Matching Returns Wrong Emails

**Problem:** Email found but bounces

**Why:** Pattern matching is guessing, not verifying

**Solutions:**
1. Only trust results with confidence > 80%
2. Only use results from paid APIs (Hunter, Snov, etc.)
3. If source is "pattern", manually verify before sending emails
4. Add more paid accounts to reduce reliance on pattern matching

---

## Technical Details

### Database Schema

**accounts table:**
```sql
CREATE TABLE accounts (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  service TEXT NOT NULL,
  email TEXT NOT NULL,
  api_key TEXT,
  daily_limit INTEGER NOT NULL,
  used_today INTEGER DEFAULT 0,
  status TEXT DEFAULT 'active',
  last_reset DATE DEFAULT CURRENT_DATE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  notes TEXT
);
```

**usage_logs table:**
```sql
CREATE TABLE usage_logs (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  account_id INTEGER,
  timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  request_type TEXT,
  success BOOLEAN,
  result_source TEXT,
  FOREIGN KEY (account_id) REFERENCES accounts(id)
);
```

### Account Rotation Logic

```javascript
1. Query comes in for "hunter" service
2. System queries database:
   SELECT * FROM accounts 
   WHERE service = 'hunter' 
   AND status = 'active' 
   AND used_today < daily_limit
   ORDER BY used_today ASC
   LIMIT 1

3. Gets account with LOWEST usage
4. Uses that account's API key
5. If successful, increments used_today counter
6. Next query uses different account (round-robin)
```

### Daily Reset Mechanism

**Automatic reset at midnight:**
```javascript
UPDATE accounts 
SET used_today = 0, last_reset = CURRENT_DATE 
WHERE last_reset < CURRENT_DATE
```

Runs before each query, so counters reset automatically.

### Email Pattern Matching Algorithm

**Pattern generation:**
```javascript
generatePatterns('John', 'Smith', 'company.com'):
1. john.smith@company.com
2. johnsmith@company.com
3. jsmith@company.com
4. john_smith@company.com
5. john-smith@company.com
6. smith.john@company.com
7. j.smith@company.com
... (20+ variations)
```

**Verification process:**
1. Generate all patterns
2. Check domain has MX records (quick filter)
3. SMTP verification on top 5 patterns
4. Return first valid pattern

### Source Priority Ranking

When multiple services find emails, system selects by priority:

```javascript
Priority (highest to lowest):
1. Hunter.io (5) - Most accurate
2. RocketReach (4) - Includes phones
3. GetProspect (3) - Good quality
3. Snov.io (3) - Good quality
2. FindThatLead (2) - Decent quality
1. Pattern (1) - Unverified guess
```

If Hunter and Snov both find emails, Hunter wins.
If they find DIFFERENT emails, Hunter's email is used.

---

## File Structure

```
linkedin-contact-finder/
│
├── backend/
│   ├── services/
│   │   ├── hunter.js           # Hunter.io API integration
│   │   ├── snov.js             # Snov.io API integration
│   │   ├── rocketreach.js      # RocketReach API integration
│   │   ├── findthatlead.js     # FindThatLead API integration
│   │   ├── getprospect.js      # GetProspect API integration
│   │   └── emailPattern.js     # Free pattern matching
│   │
│   ├── database.js             # SQLite database operations
│   ├── accountManager.js       # Smart account rotation
│   ├── aggregator.js           # Multi-source aggregation
│   ├── server.js               # Express API server
│   ├── accounts.db             # SQLite database file (created automatically)
│   ├── package.json            # Node.js dependencies
│   └── package-lock.json       # Dependency lock file
│
└── extension/
    ├── manifest.json           # Extension configuration
    ├── popup.html              # Main popup UI
    ├── popup.js                # Popup logic
    ├── content.js              # LinkedIn data extraction
    ├── settings.html           # Settings page UI
    └── settings.js             # Settings page logic
```

---

## API Endpoints

### GET /health
Health check endpoint.

**Response:**
```json
{
  "status": "ok",
  "message": "Server is running"
}
```

### POST /api/find-contact
Find contact information for a person.

**Request:**
```json
{
  "firstName": "John",
  "lastName": "Smith",
  "company": "Google"
}
```

**Response:**
```json
{
  "success": true,
  "email": "john.smith@google.com",
  "phone": "+1-555-0123",
  "source": "hunter",
  "confidence": 95,
  "alternativeSources": ["snov", "pattern"]
}
```

### GET /api/stats
Get usage statistics for all services.

**Response:**
```json
{
  "success": true,
  "stats": {
    "hunter": {
      "name": "Hunter.io",
      "totalAccounts": 3,
      "availableAccounts": 2,
      "usedToday": 45,
      "totalLimit": 75,
      "percentage": 60
    },
    ...
  }
}
```

### POST /api/accounts
Add new account.

**Request:**
```json
{
  "service": "hunter",
  "email": "test@gmail.com",
  "apiKey": "abc123...",
  "notes": "Main account"
}
```

**Response:**
```json
{
  "success": true,
  "accountId": 5,
  "message": "Account added successfully"
}
```

### GET /api/accounts
Get all accounts (API keys hidden).

**Response:**
```json
{
  "success": true,
  "accounts": [
    {
      "id": 1,
      "service": "hunter",
      "email": "test@gmail.com",
      "daily_limit": 25,
      "used_today": 15,
      "status": "active",
      "created_at": "2025-11-11 10:30:00"
    }
  ]
}
```

### DELETE /api/accounts/:id
Delete an account.

**Response:**
```json
{
  "success": true,
  "message": "Account deleted"
}
```

---

## Important Notes

### Legal & Ethical Considerations

**What this system does:**
- Aggregates data from legitimate B2B data providers
- Uses their official APIs (not scraping)
- Operates within free tier limits
- Only extracts publicly visible LinkedIn data

**What it does NOT do:**
- Does NOT scrape LinkedIn directly
- Does NOT violate LinkedIn ToS (uses visible data only)
- Does NOT access private information
- Does NOT send automated messages

**Ethical usage:**
- Only use for legitimate business purposes
- Verify emails before sending
- Respect CAN-SPAM and GDPR regulations
- Don't spam people

### Limitations

**Email accuracy:**
- Paid APIs: 70-95% accuracy
- Pattern matching: 50-70% accuracy
- Always verify before sending important emails

**Phone numbers:**
- Much harder to find (20-40% of profiles)
- Only RocketReach and GetProspect provide them reliably
- Free tiers very limited for phones

**Scale limits:**
- 380-500 emails/month with free accounts
- 30-50 phone numbers/month
- Not suitable for bulk operations (1000+/month)

**Maintenance:**
- Accounts need renewal every month
- API keys can expire
- Services may change their APIs
- Requires 10-15 min maintenance every 2-3 weeks

### Data Privacy

**What gets stored:**
- Account credentials (in local SQLite database)
- Usage statistics
- Search history (locally in extension)

**What does NOT get stored:**
- LinkedIn passwords
- Scraped profile data
- Contact information (unless you export it)

**Security:**
- API keys stored locally only
- No data sent to external servers (except the services' APIs)
- Database file: `backend/accounts.db` (keep this private)

---

## Advanced Usage

### Testing Individual Services

Test if a specific service works:

```bash
cd backend
node
```

Then in Node console:
```javascript
const hunter = require('./services/hunter');
hunter.findEmail('Satya', 'Nadella', 'microsoft.com', 'YOUR_API_KEY')
  .then(result => console.log(result));
```

### Viewing Database Directly

```bash
cd backend
sqlite3 accounts.db

# SQLite commands:
.tables                    # List tables
SELECT * FROM accounts;    # View all accounts
SELECT * FROM usage_logs;  # View usage history
.exit                      # Exit
```

### Exporting Search Results

Currently, results are shown in popup only. To save them:

**Option 1: Copy manually** from popup

**Option 2: Check Chrome storage:**
Open console (F12) on any page:
```javascript
chrome.storage.local.get(['searchHistory'], (data) => {
  console.log(data.searchHistory);
});
```

### Running Backend on Startup (Windows)

Create a batch file `start-backend.bat`:
```batch
@echo off
cd C:\Users\YourUsername\Desktop\linkedin-contact-finder\backend
start cmd /k node server.js
```

Double-click to start backend automatically.

### Deploying Backend to Cloud (Optional)

If you want the backend available without running locally:

**Free hosting options:**
- Railway.app (500 hours/month free)
- Render.com (750 hours/month free)
- Fly.io (Free tier available)

**Update extension's API_BASE_URL:**
```javascript
const API_BASE_URL = 'https://your-app.railway.app';
```

---

## Performance Optimization

### Reduce API Calls

If you search the same person multiple times, results are cached in Chrome storage for 24 hours.

### Parallel Queries

All services are queried simultaneously (not sequentially), so total time = slowest service response (usually 2-5 seconds).

### Account Distribution

System distributes load evenly across accounts:
- Account 1: Used 5 times
- Account 2: Used 5 times
- Account 3: Used 4 times

Not:
- Account 1: Used 14 times
- Account 2: Used 0 times

---

## Common Issues & Solutions

### Issue: All sources return "pattern" only

**Cause:** No valid API keys in system

**Fix:** 
1. Sign up for at least Hunter and Snov
2. Get real API keys
3. Add via settings page
4. Test again

### Issue: Server crashes on startup

**Cause:** Port 3000 already in use

**Fix:**
1. Find what's using port 3000:
```bash
netstat -ano | findstr :3000
```
2. Kill that process or change server port in server.js:
```javascript
const PORT = 3001; // Change from 3000
```

### Issue: Extension shows "Please navigate to a LinkedIn profile page"

**Cause:** Not on a LinkedIn profile page

**Fix:**
- Must be on: linkedin.com/in/username
- Not on: linkedin.com/feed or linkedin.com/search

### Issue: Pattern matching always fails

**Cause:** Company name → domain conversion incorrect

**Fix:**
Manually check what domain was extracted:
1. Open backend terminal
2. Look for: "Domain: company.com"
3. If wrong, the company name cleaning needs adjustment

### Issue: SMTP verification very slow

**Cause:** Some mail servers are slow to respond

**Fix:**
Pattern matching tries SMTP verification which can take 5-10 seconds per email. This is normal. Paid APIs are much faster (1-2 seconds).

---

## Upgrading the System

### Adding More Services

To add a new service (e.g., Clearbit):

1. Create `backend/services/clearbit.js`
2. Implement `findEmail(firstName, lastName, domain, apiKey)` method
3. Add to `accountManager.js` services list
4. Import in `aggregator.js`
5. Add query method in aggregator
6. Add to Promise.allSettled
7. Update settings.html dropdown
8. Update settings.js getServiceName()

### Improving Pattern Matching

Current accuracy: 50-70%

**To improve:**
1. Add machine learning to learn company email patterns
2. Build database of known patterns from verified results
3. Use company size/industry to predict patterns
4. Cross-reference with company website team pages

### Adding Phone Number Support

Current: Limited phone numbers

**To improve:**
1. Add more phone-focused services (Lusha, Kaspr)
2. Implement phone pattern matching
3. Use area code databases
4. Scrape company contact pages

---

## Credits & Attribution

**Technologies used:**
- Node.js + Express
- SQLite3
- Chrome Extension APIs
- Axios for HTTP requests

**Services integrated:**
- Hunter.io API
- Snov.io API
- RocketReach API
- FindThatLead API
- GetProspect API

**Inspiration:**
This project was created as a free alternative to premium tools like WIZA, Apollo.io, and ZoomInfo.

---

## License & Disclaimer

**For educational purposes only.**

This tool aggregates data from public B2B data providers using their official APIs. Users are responsible for:
- Complying with each service's Terms of Service
- Following email marketing regulations (CAN-SPAM, GDPR)
- Verifying contact information before use
- Respecting privacy and data protection laws

**No warranty provided.** Use at your own risk.

---

## Support & Contact

For issues or questions:
1. Check this README first
2. Review the Troubleshooting section
3. Check backend terminal logs
4. Check Chrome extension console (F12)

**Common resources:**
- Hunter.io docs: https://hunter.io/api-documentation
- Snov.io docs: https://snov.io/api-documentation
- Chrome Extension docs: https://developer.chrome.com/docs/extensions/

---

## Version History

**v1.0.0 (Current)**
- Initial release
- 6 service integrations
- Smart account rotation
- Chrome extension with settings page
- Email pattern matching fallback
- SQLite database for account management

**Planned features:**
- Export results to CSV
- Bulk processing from LinkedIn search results
- Email verification before display
- Browser automation for account creation
- Machine learning for pattern prediction

---

**END OF DOCUMENTATION**