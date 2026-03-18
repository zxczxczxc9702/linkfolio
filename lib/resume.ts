import chromium from "@sparticuz/chromium";

import { renderResumeHtml } from "@/components/portfolio/resume-document";
import type { PortfolioBundle } from "@/lib/types";
import { sanitizeUsername } from "@/lib/utils";

async function launchBrowser() {
  if (process.env.VERCEL) {
    const puppeteerCore = await import("puppeteer-core");

    return puppeteerCore.default.launch({
      args: chromium.args,
      defaultViewport: chromium.defaultViewport,
      executablePath: await chromium.executablePath(),
      headless: chromium.headless
    });
  }

  const puppeteer = await import("puppeteer");
  return puppeteer.default.launch({
    headless: true,
    executablePath: process.env.PUPPETEER_EXECUTABLE_PATH || undefined
  });
}

export async function buildResumePdfResponse(bundle: PortfolioBundle) {
  if (bundle.user.plan !== "pro") {
    return new Response("Resume downloads are available on the Pro plan.", { status: 403 });
  }

  const html = renderResumeHtml(bundle);
  const browser = await launchBrowser();

  try {
    const page = await browser.newPage();
    await page.setContent(html, { waitUntil: "networkidle0" });
    const pdf = await page.pdf({
      format: "A4",
      printBackground: true,
      margin: {
        top: "20px",
        right: "20px",
        bottom: "20px",
        left: "20px"
      }
    });

    const filename = `${sanitizeUsername(bundle.user.username)}-resume.pdf`;
    const pdfBuffer = new ArrayBuffer(pdf.byteLength);
    new Uint8Array(pdfBuffer).set(pdf);

    return new Response(pdfBuffer, {
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `attachment; filename="${filename}"`,
        "Cache-Control": "no-store"
      }
    });
  } finally {
    await browser.close();
  }
}
