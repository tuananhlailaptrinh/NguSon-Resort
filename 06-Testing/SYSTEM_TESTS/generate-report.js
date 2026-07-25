/**
 * generate-report.js
 * Reads playwright-results.json and generates PLAYWRIGHT_TEST_REPORT.md
 */
const fs = require('fs');
const path = require('path');

const REPORT_DIR = path.join(__dirname, '..', '..', '06-Testing', 'TEST_REPORTS');
const JSON_REPORT = path.join(REPORT_DIR, 'playwright-results.json');
const MD_REPORT = path.join(REPORT_DIR, 'PLAYWRIGHT_TEST_REPORT.md');
const RAW_TXT = path.join(REPORT_DIR, 'playwright-raw.txt');

function formatDuration(ms) {
  if (!ms) return '0s';
  if (ms < 1000) return `${ms}ms`;
  return `${(ms / 1000).toFixed(1)}s`;
}

function statusEmoji(status) {
  switch (status) {
    case 'passed': return '✅';
    case 'failed': return '❌';
    case 'skipped': return '⏭️';
    case 'timedOut': return '⏰';
    default: return '❓';
  }
}

function generateReport() {
  const now = new Date();
  const dateStr = now.toLocaleString('vi-VN', { timeZone: 'Asia/Ho_Chi_Minh' });

  let jsonData = null;
  let rawText = '';

  // Read JSON results
  if (fs.existsSync(JSON_REPORT)) {
    try {
      jsonData = JSON.parse(fs.readFileSync(JSON_REPORT, 'utf-8'));
    } catch (e) {
      console.error('Failed to parse JSON report:', e.message);
    }
  }

  // Read raw text
  if (fs.existsSync(RAW_TXT)) {
    rawText = fs.readFileSync(RAW_TXT, 'utf-8');
  }

  // Calculate stats
  let totalTests = 0;
  let passed = 0;
  let failed = 0;
  let skipped = 0;
  let duration = 0;
  let suites = [];

  if (jsonData) {
    duration = jsonData.stats?.duration || 0;
    
    // Walk suites recursively
    function walkSuite(suite) {
      if (suite.specs) {
        for (const spec of suite.specs) {
          for (const test of (spec.tests || [])) {
            totalTests++;
            const status = test.results?.[0]?.status || 'skipped';
            const testDuration = test.results?.[0]?.duration || 0;
            if (status === 'passed') passed++;
            else if (status === 'failed' || status === 'timedOut') failed++;
            else skipped++;
          }
        }
      }
      if (suite.suites) {
        for (const child of suite.suites) {
          walkSuite(child);
        }
      }
    }

    if (jsonData.suites) {
      for (const suite of jsonData.suites) {
        walkSuite(suite);
      }
    }
  } else {
    // Parse from raw text if JSON not available
    const passMatch = rawText.match(/(\d+) passed/);
    const failMatch = rawText.match(/(\d+) failed/);
    const skipMatch = rawText.match(/(\d+) skipped/);
    if (passMatch) passed = parseInt(passMatch[1]);
    if (failMatch) failed = parseInt(failMatch[1]);
    if (skipMatch) skipped = parseInt(skipMatch[1]);
    totalTests = passed + failed + skipped;
  }

  const passRate = totalTests > 0 ? ((passed / totalTests) * 100).toFixed(1) : '0';

  // ─── Generate Markdown ─────────────────────────────────────────────────
  let md = `# 📊 Playwright E2E Test Report
**Hệ thống:** SMMS - Ngũ Sơn Resort & Spa Management System  
**Ngày chạy:** ${dateStr}  
**Môi trường:** http://localhost:5173 (Vite Dev Server)  
**Công cụ:** Playwright ${getPlaywrightVersion()} | Chromium Browser  

---

## 📈 Tổng quan kết quả

| Chỉ số | Giá trị |
|--------|---------|
| ✅ Passed | **${passed}** |
| ❌ Failed | **${failed}** |
| ⏭️ Skipped | **${skipped}** |
| 📊 Tổng cộng | **${totalTests}** |
| 🎯 Pass Rate | **${passRate}%** |
| ⏱️ Thời gian | **${formatDuration(duration)}** |

${failed === 0 && totalTests > 0 ? '> 🎉 **TẤT CẢ TESTS ĐÃ PASS!**' : failed > 0 ? `> ⚠️ **${failed} test(s) cần được xem xét.**` : '> ℹ️ Không có dữ liệu test.'}

---

## 📋 Chi tiết theo Test Suite

`;

  // Parse suites from JSON
  if (jsonData && jsonData.suites) {
    function renderSuite(suite, depth = 0) {
      if (!suite.title && !suite.specs && !suite.suites) return '';
      let out = '';
      
      const title = suite.title || 'Root';
      if (depth === 0 && title) {
        out += `\n### ${title}\n\n`;
        out += `| Test Case | Status | Duration | Error |\n`;
        out += `|-----------|--------|----------|-------|\n`;
      }

      if (suite.specs) {
        for (const spec of suite.specs) {
          for (const test of (spec.tests || [])) {
            const status = test.results?.[0]?.status || 'skipped';
            const dur = test.results?.[0]?.duration || 0;
            const err = test.results?.[0]?.error?.message || '';
            const errShort = err.replace(/\n/g, ' ').substring(0, 80);
            out += `| ${statusEmoji(status)} ${spec.title} | ${status} | ${formatDuration(dur)} | ${errShort ? `\`${errShort}\`` : '-'} |\n`;
          }
        }
      }

      if (suite.suites) {
        for (const child of suite.suites) {
          out += renderSuite(child, depth + 1);
        }
      }

      return out;
    }

    for (const suite of jsonData.suites) {
      md += renderSuite(suite);
    }
  } else {
    // Fallback: show raw output
    md += `\n\`\`\`\n${rawText.substring(0, 3000)}\n\`\`\`\n`;
  }

  md += `
---

## 📁 Các file Test Spec

| File | Mô tả | Số Test Cases |
|------|-------|---------------|
| [\`auth_flow.spec.ts\`](./e2e/auth_flow.spec.ts) | Authentication & Access Control | 13 |
| [\`public_pages.spec.ts\`](./e2e/public_pages.spec.ts) | Public Pages Navigation | 18 |
| [\`staff_admin_flow.spec.ts\`](./e2e/staff_admin_flow.spec.ts) | Staff/Admin Dashboard | 18 |

---

## 🔧 Cấu hình Test

- **Config:** \`playwright.config.ts\`
- **Base URL:** \`http://localhost:5173\`
- **Browser:** Chromium (Headless)
- **Timeout:** 30s per test | 8s per assertion
- **Retry:** 1 lần
- **Viewport:** 1280×720

---

## 📂 Artifacts

- [Raw Output](./playwright-raw.txt)
- [JSON Report](./playwright-results.json)
- [HTML Report](./playwright-html/index.html)

---

*Generated by Playwright Test Runner | SMMS Auto Testing Pipeline*
`;

  fs.writeFileSync(MD_REPORT, md, 'utf-8');
  console.log(`[OK] Report generated: ${MD_REPORT}`);
}

function getPlaywrightVersion() {
  try {
    const pkg = JSON.parse(fs.readFileSync(path.join(__dirname, 'node_modules/@playwright/test/package.json'), 'utf-8'));
    return `v${pkg.version}`;
  } catch {
    return '';
  }
}

generateReport();
