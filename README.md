
  <h1>Line Reader</h1>
  <p class="muted small">A minimal Chrome extension that draws a horizontal guide line following your cursor to help track long lines of text.</p>

  <p class="badges">
    <a href="#" title="Chrome Web Store">Chrome Web Store</a>
    · <a href="./PRIVACY-POLICY.md">Privacy Policy</a>
    · <a href="./LICENSE">License</a>
  </p>

  <h2>Features</h2>
  <ul>
    <li>Horizontal guide that follows the mouse cursor</li>
    <li>Adjustable height, opacity, and color</li>
    <li>Works on most websites; toggle anytime</li>
    <li>No analytics, no remote calls</li>
  </ul>

  <h2>Install</h2>
  <h3>From Chrome Web Store</h3>
  <p>Open the <a href="#" rel="noopener">Chrome Web Store listing</a> and click <em>Add to Chrome</em>.</p>

  <h3>Developer install</h3>
  <ol>
    <li>Download or clone this repository.</li>
    <li>Open <code>chrome://extensions</code>, enable <em>Developer mode</em>.</li>
    <li>Click <em>Load unpacked</em> and select the project folder.</li>
  </ol>

  <h2>Usage</h2>
  <ol>
    <li>Click the extension icon to open the popup.</li>
    <li>Set line height, opacity, and color.</li>
    <li>Move the mouse to read with the guide line.</li>
  </ol>

  <h2>Permissions</h2>
  <ul>
    <li><strong>storage</strong> — stores your preferences locally via <code>chrome.storage</code>.</li>
    <li><strong>tabs</strong> — used only to target the active tab and send a toggle/message. No page content or history is read.</li>
    <li><strong>Content scripts / host access</strong> — injects the guide into pages you visit. Processing stays in the browser.</li>
  </ul>

  <h2>Privacy</h2>
  <p>Line Reader does not collect, transmit, or sell personal data. Settings are stored locally. See the <a href="./PRIVACY-POLICY.md">Privacy Policy</a>.</p>

  <h2>File layout</h2>
  <ul>
    <li><code>manifest.json</code> — MV3 manifest</li>
    <li><code>content.js</code> — draws and updates the guide line</li>
    <li><code>popup.html</code>, <code>popup.js</code> — UI for settings</li>
    <li><code>icon16.png</code>, <code>icon32.png</code>, <code>icon48.png</code>, <code>icon128.png</code> — extension icons</li>
    <li><code>PRIVACY-POLICY.md</code>, <code>LICENSE</code></li>
  </ul>

  <h2>Build and development</h2>
  <p>No build step required. Edit files and reload the extension at <code>chrome://extensions</code>.</p>

  <h2>Troubleshooting</h2>
  <ul>
    <li>Guide not visible: check the popup toggle and opacity.</li>
    <li>Overlapping site UI: reduce height or opacity in settings.</li>
  </ul>

  <h2>License</h2>
  <p>MIT. See <a href="./LICENSE">LICENSE</a>. You may apply a different license to icons/branding if needed.</p>

  <hr />
  <p class="small muted">Copyright © 2025. Line Reader.</p>

