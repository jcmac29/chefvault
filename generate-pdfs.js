const puppeteer = require('puppeteer');
const fs = require('fs');
const path = require('path');

const RECIPES_DIR = path.join(__dirname, 'recipes');
const PDF_DIR = path.join(__dirname, 'pdfs');

// Ensure PDF directory exists
if (!fs.existsSync(PDF_DIR)) {
  fs.mkdirSync(PDF_DIR, { recursive: true });
}

async function generatePDFs() {
  // Use Brave browser
  const browser = await puppeteer.launch({
    headless: 'new',
    executablePath: '/Applications/Brave Browser.app/Contents/MacOS/Brave Browser',
    args: ['--no-sandbox', '--disable-setuid-sandbox']
  });
  const page = await browser.newPage();

  // Get all HTML files (excluding CSS)
  const files = fs.readdirSync(RECIPES_DIR)
    .filter(f => f.endsWith('.html'));

  console.log(`Found ${files.length} recipes to convert...`);

  for (const file of files) {
    const htmlPath = path.join(RECIPES_DIR, file);
    const pdfPath = path.join(PDF_DIR, file.replace('.html', '.pdf'));

    console.log(`Converting ${file}...`);

    await page.goto(`file://${htmlPath}`, { waitUntil: 'networkidle0' });

    await page.pdf({
      path: pdfPath,
      format: 'A4',
      printBackground: true,
      margin: { top: 0, right: 0, bottom: 0, left: 0 }
    });

    console.log(`  → Created ${file.replace('.html', '.pdf')}`);
  }

  await browser.close();
  console.log(`\n✓ Generated ${files.length} PDFs in ${PDF_DIR}`);
}

generatePDFs().catch(console.error);
