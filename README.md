# Visual Studio Code - AI Web Browser Edition

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![Node Version](https://img.shields.io/badge/node-v22.20.0-green.svg)](https://nodejs.org)
[![Google AI Studio](https://img.shields.io/badge/AI-Google%20Gemini-blue.svg)](https://aistudio.google.com)

> A fork of Visual Studio Code with an integrated **AI Web Browser** built directly into the core editor.

---

## 📋 Table of Contents

- [Summary](#-summary)
- [Features](#-features)
- [Prerequisites](#-prerequisites)
- [Quick Start](#-quick-start)
- [How to Run](#-how-to-run)
- [Usage Guide](#-usage-guide)
- [Architecture](#-architecture)
- [Troubleshooting](#-troubleshooting)
- [Known Issues](#-known-issues)
- [Future Enhancements](#-future-enhancements)
- [Contributing](#-contributing)
- [License](#-license)

---

## 🎯 Summary

This project demonstrates how to modify **VSCode core** (not an extension) to integrate custom functionality. The **AI Web Browser** feature replaces the main editor area with a split-pane interface:

- **Left Panel (80%)**: Embedded web browser for loading external websites
- **Right Panel (20%)**: AI chat assistant powered by Google Gemini API

**Key Capabilities**:

- ✅ Load and browse any website directly in VSCode
- ✅ Click links and navigate naturally (like a real browser)
- ✅ Ask AI questions about the webpage you're viewing
- ✅ Smart context injection - AI only references URL when you ask about the page
- ✅ No auto-load on startup - clean UX
- ✅ Loading state feedback on buttons

---

## ✨ Features

### Embedded Browser

- **Secure Web Embedding**:

  - Electron: Uses `<webview>` tag with strict security settings
  - Web: Falls back to sandboxed `<iframe>`

- **Full Navigation Support**:

  - Click links and browse like a normal browser
  - URL bar automatically updates as you navigate
  - Back/forward navigation supported

- **Smart Loading**:

  - No auto-load on startup
  - "Load" button shows loading state
  - Error handling for failed loads

- **Tested Websites**:
  - ✅ vnexpress.net
  - ✅ rikkeisoft.com
  - ✅ google.com
  - ✅ Most modern websites

### AI Chat Assistant

- **Powered by Google Gemini API**:

  - FREE tier available (no credit card required)
  - Model: `gemini-2.5-flash`
  - Fast and accurate responses

- **Smart Context Awareness**:

  - Automatically detects when you're asking about the current webpage
  - Only includes URL context when relevant
  - General questions work without webpage context

- **Example Questions**:
  ```
  ✅ "Summarize this page"          → Includes URL context
  ✅ "What is this website about?"  → Includes URL context
  ✅ "Explain the article"          → Includes URL context
  ❌ "What is AI?"                  → No URL context (general question)
  ❌ "Tell me a joke"               → No URL context (general question)
  ```

---

## 📦 Prerequisites

| Requirement           | Version   | Notes                                           |
| --------------------- | --------- | ----------------------------------------------- |
| **Node.js**           | v22.20.0+ | For compiling TypeScript                        |
| **Python**            | 3.11+     | For native module compilation                   |
| **npm**               | Latest    | Comes with Node.js                              |
| **Google AI API Key** | FREE      | Get from https://aistudio.google.com/app/apikey |

**Operating Systems**:

- ✅ macOS (recommended)
- ✅ Linux
- ✅ Windows (with WSL or native)

**Important**: The embedded browser feature requires the **Electron desktop version**. Web version (`code-web.sh`) only supports chat functionality.

---

## ⚡ Quick Start

```bash
# 1. Clone the repository
git clone https://github.com/microsoft/vscode.git
cd vscode

# 2. Install dependencies
npm install

# 3. Compile TypeScript
npm run compile

# 4. Run VSCode (Electron desktop version)
./scripts/code.sh       # macOS/Linux
./scripts/code.bat      # Windows

# 5. Open AI Web Browser
# Press F1 → Type "Open AI Web Browser" → Enter
```

**Configure API Key**:

1. Open Settings: `Cmd+,` (macOS) or `Ctrl+,` (Windows/Linux)
2. Search: `aiWeb.googleAiApiKey`
3. Enter your Google AI Studio API key (get it from https://aistudio.google.com/app/apikey)

---

## 🚀 How to Run

### Step 1: Install Dependencies

```bash
cd /path/to/vscode
npm install
```

**Expected Output**:

```
added 1234 packages in 2m
```

---

### Step 2: Compile the Project

```bash
npm run compile
```

**Expected Output**:

```
Compilation complete. Watching for file changes.
```

**Alternatively**, use watch mode for development:

```bash
npm run watch
```

---

### Step 3: Configure Google AI Studio API Key

**Get FREE API Key**:

1. Visit: **https://aistudio.google.com/app/apikey**
2. Sign in with Google account
3. Click "Create API Key"
4. Copy the key (format: `AIza...`)

**Method 1: Via Settings UI (Recommended)**

1. Open VSCode Settings: `Cmd+,` (Mac) or `Ctrl+,` (Windows/Linux)
2. Search for: `aiWeb.googleAiApiKey`
3. Paste your API key

**Method 2: Via settings.json**

Add to your `settings.json`:

```json
{
	"aiWeb.googleAiApiKey": "AIza...your-key-here"
}
```

**Important**:

- ✅ FREE tier (no credit card needed)
- ✅ Generous quota: 60 requests/min, 1500/day
- ✅ Model: `gemini-2.5-flash`

---

### Step 4: Launch VSCode

**Desktop Version (Recommended)**:

```bash
./scripts/code.sh       # macOS/Linux
./scripts/code.bat      # Windows
```

**Web Version (Limited - Chat Only)**:

```bash
./scripts/code-web.sh   # Browser only supports chat, not web embedding
```

---

### Step 5: Open AI Web Browser

1. Press `F1` or `Cmd+Shift+P` (macOS) / `Ctrl+Shift+P` (Windows/Linux)
2. Type: **"Open AI Web Browser"**
3. Press `Enter`

---

### Step 6: Screenshots & Demo

#### **Main Interface**

![Screenshot of the full AI Web Browser interface showing split view](./docs/Screenshot%202025-11-10%20at%2008.18.48.png)

![Screenshot of the full AI Web Browser interface showing split view](./docs/Screenshot%202025-11-10%20at%2008.24.22.png)

_Caption: AI Web Browser with 80/20 split layout_

---

#### **Loading a Website**

![Screenshot showing URL input with "https://vnexpress.net" and Load button](./docs/Screenshot%202025-11-10%20at%2008.24.39.png)

![Screenshot showing URL input with "https://vnexpress.net" and Load button](./docs/Screenshot%202025-11-10%20at%2008.24.47.png)

_Caption: Enter URL and click Load button_

---

#### **Browser View with Website Loaded**

![Screenshot of vnexpress.net loaded in the left panel](./docs/Screenshot%202025-11-10%20at%2008.25.07.png)

_Caption: Website loads in the embedded browser (left panel)_

---

#### **AI Chat Assistant in Action**

![Screenshot of chat panel with user asking "Summarize this page" and AI response](./docs/Screenshot%202025-11-10%20at%2008.25.39.png)

_Caption: Ask questions about the webpage in the chat panel (right panel)_

---

#### **Loading State Feedback**

![Screenshot showing "Loading..." button state](./docs/Screenshot%202025-11-10%20at%2008.26.47.png)

_Caption: Button shows loading state while page loads_

---

#### **Navigation Example**

![Screenshot showing URL bar updated after clicking a link](./docs/Screenshot%202025-11-10%20at%2008.30.35.png)

_Caption: URL bar automatically updates as you navigate_

---

## 📖 Usage Guide

### Loading a Website

1. **Enter URL** in the input box at the top

   - Example: `https://vnexpress.net`
   - Protocol (`https://`) is automatically added if missing

2. **Click "Load" button** or press `Enter`

   - Button shows "Loading..." while page loads
   - Button returns to "Load" when complete

3. **Navigate naturally**
   - Click any link on the page
   - URL bar updates automatically
   - No need to manually reload or re-enter URLs

**Supported URL Formats**:

```
✅ https://vnexpress.net          → Loads directly
✅ vnexpress.net                  → Auto-adds https://
✅ google.com                     → Auto-adds https://
✅ https://github.com/microsoft   → Full paths supported
```

---

### Using the Chat Assistant

#### Example 1: Ask About the Current Webpage

```
1. Load: https://vnexpress.net
2. User: "Summarize this page"
3. AI: "Based on the URL vnexpress.net, this is a popular Vietnamese
   news website covering local and international news..."
```

**URL Context Included** ✅

---

#### Example 2: General Question (No URL Context)

```
1. User: "What is artificial intelligence?"
2. AI: "Artificial intelligence (AI) is the simulation of human
   intelligence processes by machines..."
```

**URL Context NOT Included** ❌

---

#### Example 3: Ask About Website Type

```
1. Load: https://rikkeisoft.com
2. User: "What kind of website is this?"
3. AI: "Based on the URL rikkeisoft.com, this appears to be a
   software development company website..."
```

**URL Context Included** ✅

---

### Smart Context Detection

The AI automatically detects when to include the current webpage URL based on your question:

| Question Pattern         | URL Context? | Example                       |
| ------------------------ | ------------ | ----------------------------- |
| "this page/site/website" | ✅ Yes       | "Summarize this page"         |
| "current page/article"   | ✅ Yes       | "Explain the current article" |
| "what is this website"   | ✅ Yes       | "What is this website about?" |
| "summarize/explain"      | ✅ Yes       | "Summarize the content"       |
| General questions        | ❌ No        | "What is React?"              |
| Jokes/stories            | ❌ No        | "Tell me a joke"              |

---

## 🏗️ Architecture

### Core Files

```
src/vs/workbench/contrib/aiWeb/
├── browser/
│   ├── aiWebEditorInput.ts          # Editor input definition
│   ├── aiWebEditorPane.ts           # Main UI implementation
│   └── aiWeb.contribution.ts        # Registration & commands
```

### File Responsibilities

#### `aiWebEditorInput.ts`

- Defines the editor input for AI Web Browser
- Manages editor instance identity
- Handles resource URIs

#### `aiWebEditorPane.ts` (Main Implementation)

- **Browser Component**:

  - Creates `<webview>` (Electron) or `<iframe>` (Web)
  - Handles URL loading and navigation
  - Tracks current URL for context
  - Error handling for failed loads

- **Chat Component**:

  - Chat UI with message history
  - Google Gemini API integration
  - Smart URL context injection
  - Markdown-like message formatting

- **Layout**:
  - SplitView with 80/20 ratio
  - Resizable panels
  - Responsive design

#### `aiWeb.contribution.ts`

- Registers editor pane with VSCode workbench
- Defines "Open AI Web Browser" command
- Registers configuration schema for API key

#### `src/vs/code/electron-main/app.ts` (Modified)

- **Critical Fix**: Allows navigation in webview content
- Prevents blocking of in-page navigation for webviews
- Lines ~414-426

---

### Security Features

#### Electron Webview Security

```typescript
nodeIntegration: false; // No Node.js access
contextIsolation: true; // Isolated from main process
sandbox: true; // Sandboxed environment
allowpopups: true; // Allow dynamic content
partition: persist: aiwebbrowser; // Persistent session
```

#### Web Iframe Security

```html
<iframe sandbox="allow-scripts allow-same-origin allow-forms"></iframe>
```

---

### API Integration

**Endpoint**: `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent`

**Authentication**:

```http
x-goog-api-key: YOUR_API_KEY
```

**Request Format**:

```json
{
	"contents": [
		{
			"parts": [
				{ "text": "System instruction..." },
				{ "text": "User message..." }
			]
		}
	]
}
```

**Response Format**:

```json
{
	"candidates": [
		{
			"content": {
				"parts": [{ "text": "AI response..." }]
			}
		}
	]
}
```

---

## 🐛 Troubleshooting

### Issue 1: Google AI API Errors

#### Problem: "Google AI API key not configured"

**Solution**:

1. Get FREE key from: https://aistudio.google.com/app/apikey
2. Open VSCode Settings (`Cmd+,`)
3. Search for `aiWeb.googleAiApiKey`
4. Enter your API key (starts with `AIza`)
5. Reload VSCode if needed

#### Problem: "API request failed: 401"

**Solution**:

- Your API key is invalid or expired
- Generate a new key at https://aistudio.google.com/app/apikey
- Update settings with new key

#### Problem: "API request failed: 429" (Rate Limit)

**Solution**:

- Free tier: 60 requests/min, 1500/day
- Wait a few seconds between requests
- Upgrade at https://console.cloud.google.com if needed

---

### Issue 2: Browser Not Loading

#### Problem: "Browser view is only available in Electron desktop version"

**Solution**:

- You're running the **web version** (`code-web.sh`)
- Use **desktop version** instead: `./scripts/code.sh`
- Web browsers block embedding external sites due to CSP

#### Problem: Website shows "refused to connect"

**Solution**:

1. Verify you're using Electron version (not web)
2. Check the website isn't blocking embedding (X-Frame-Options)
3. Try a different website (vnexpress.net is confirmed working)
4. Restart VSCode: `killall Electron && ./scripts/code.sh`

---

### Issue 3: Navigation Blocked

#### Problem: "webContents#will-navigate: Prevented webcontent navigation"

**Solution**:

- This is an old issue that has been fixed
- Make sure you compiled the latest code: `npm run compile`
- Restart VSCode after recompiling

---

### Issue 4: Build Errors

#### Problem: TypeScript compilation errors

**Solution**:

```bash
# Clean and reinstall
rm -rf node_modules out
npm install
npm run compile
```

#### Problem: "Cannot find module..."

**Solution**:

```bash
# Reinstall dependencies
npm ci
npm run compile
```

---

### Issue 5: URL Bar Not Updating

#### Problem: URL stays the same after clicking links

**Solution**:

- This is an old issue that has been fixed
- Ensure you're using the latest compiled code
- Check that navigation event listeners are registered

---

## ⚠️ Known Issues

### Limitations

1. **Electron Desktop Only**

   - Browser embedding requires Electron
   - Web version (`code-web.sh`) only supports chat

2. **AI Context Limited to URL**

   - AI cannot actually "see" webpage content
   - Responses are based on URL and general knowledge
   - For deep analysis, DOM extraction would be needed

3. **Some Websites Block Embedding**

   - Websites with `X-Frame-Options: DENY` cannot be loaded
   - Social media sites (Twitter, Facebook) may block embedding
   - Bank and payment sites often block embedding for security

4. **No DevTools Access**

   - Cannot inspect embedded webpage with DevTools
   - Console errors are logged but not displayed

5. **Chat History Not Persistent**
   - Chat resets when closing/reopening AI Web Browser
   - Future enhancement: save to workspace storage

---

## 🚀 Future Enhancements

### Short-term Improvements

- [ ] **Add Back/Forward buttons** to browser navigation bar
- [ ] **Add Refresh button** to reload current page
- [ ] **Show page title** alongside URL
- [ ] **Better error messages** for failed loads
- [ ] **Chat history persistence** across sessions

### Medium-term Features

- [ ] **DOM Content Extraction**

  - Extract visible text from webpage
  - Send to AI for accurate content analysis
  - Summarize actual page content, not just URL

- [ ] **Multiple Browser Tabs**

  - Open multiple websites in tabs
  - Switch between different pages
  - Chat context switches with active tab

- [ ] **Bookmarks**
  - Save frequently visited URLs
  - Quick access sidebar
  - Workspace-specific bookmarks

### Long-term Vision

- [ ] **Advanced AI Features**

  - Screenshot analysis (vision models)
  - Automatic form filling
  - Page interaction via AI commands

- [ ] **Developer Tools**

  - Built-in DevTools for debugging
  - Network request inspection
  - Performance profiling

- [ ] **Collaboration**
  - Share browsing sessions
  - Collaborative webpage annotation
  - Team chat about shared pages

---

## 🧪 Development

### Watch Mode (Recommended)

```bash
# Terminal 1: Watch and compile changes
npm run watch

# Terminal 2: Run VSCode
./scripts/code.sh
```

Any TypeScript changes will automatically recompile. Restart VSCode to see changes.

---

### Linting

```bash
# Run eslint
npm run eslint

# Auto-fix issues
npx eslint --fix .
```

---

### Testing Checklist

After making changes:

- [ ] Rebuild: `npm run compile`
- [ ] Launch: `./scripts/code.sh`
- [ ] Open AI Web Browser (F1 → "Open AI Web Browser")
- [ ] Test loading vnexpress.net
- [ ] Test clicking links (navigation should work)
- [ ] Test URL bar updates automatically
- [ ] Test chat with general question (no URL context)
- [ ] Test chat with "Summarize this page" (URL context included)
- [ ] Test "Load" button shows loading state
- [ ] Check no console errors in DevTools

---

## 🤝 Contributing

This is a demonstration fork showing how to modify VSCode core.

**For contributing to official VSCode**:

- Visit: https://github.com/microsoft/vscode
- Read: https://github.com/microsoft/vscode/wiki/How-to-Contribute

**For this fork**:

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request with detailed description

---

## 📄 License

MIT License

Copyright (c) Microsoft Corporation

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.

---

## 📚 Repository Information

### Package Info

| Property         | Value                 |
| ---------------- | --------------------- |
| **Name**         | vscode-ai-web-browser |
| **Version**      | 1.0.0                 |
| **Node Version** | v22.20.0              |
| **npm Version**  | 10.8.2+               |
| **TypeScript**   | 5.6.3+                |
| **Electron**     | Latest (via VSCode)   |

### Build Stats

- **Total Files**: ~6000+ TypeScript files
- **Compilation Time**: ~2-5 minutes (depends on hardware)
- **Watch Mode**: Incremental compilation in <10 seconds

---

## 🔗 Links

- **Google AI Studio**: https://aistudio.google.com/app/apikey
- **Original VSCode**: https://github.com/microsoft/vscode
- **VSCode Docs**: https://code.visualstudio.com/docs
- **Electron Docs**: https://www.electronjs.org/docs
- **Gemini API Docs**: https://ai.google.dev/gemini-api/docs

---

## ⭐ Credits

- **Based on**: [Microsoft Visual Studio Code](https://github.com/microsoft/vscode)
- **AI Powered by**: [Google Gemini API](https://ai.google.dev)
- **Created by**: AI Web Browser Team
- **Purpose**: Demonstration of VSCode core modification techniques

---

**⚡ Ready to start?** Run `npm install && npm run compile && ./scripts/code.sh` and open the AI Web Browser! 🚀
