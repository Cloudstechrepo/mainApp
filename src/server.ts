import {
  AngularNodeAppEngine,
  createNodeRequestHandler,
  isMainModule,
  writeResponseToNodeResponse,
} from '@angular/ssr/node';
import express from 'express';
import { createHash } from 'node:crypto';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const browserDistFolder = join(import.meta.dirname, '../browser');

const app = express();
const angularApp = new AngularNodeAppEngine();

app.use(express.json());

function resolveCloudinaryUrl(): string {
  if (process.env['CLOUDINARY_URL']) {
    return process.env['CLOUDINARY_URL'];
  }
  const envPath = join(process.cwd(), '.env');
  if (existsSync(envPath)) {
    const line = readFileSync(envPath, 'utf8')
      .split(/\r?\n/)
      .find(l => l.trim().startsWith('CLOUDINARY_URL='));
    if (line) {
      return line.split('=').slice(1).join('=').trim().replace(/^['"]|['"]$/g, '');
    }
  }
  return '';
}

/**
 * Generates a signed Cloudinary upload signature using CLOUDINARY_URL
 * so apiSecret stays strictly on the server.
 */
app.post('/cloudinary/signature', (req, res) => {
  const cloudinaryUrl = resolveCloudinaryUrl();
  if (!cloudinaryUrl) {
    res.status(500).json({ message: 'CLOUDINARY_URL is not configured on the server.' });
    return;
  }

  try {
    const parsed = new URL(cloudinaryUrl);
    const apiKey = decodeURIComponent(parsed.username);
    const apiSecret = decodeURIComponent(parsed.password);
    const cloudName = parsed.hostname;

    if (!apiKey || !apiSecret || !cloudName) {
      res.status(500).json({ message: 'Invalid CLOUDINARY_URL format.' });
      return;
    }

    const timestamp = Math.floor(Date.now() / 1000);
    const folder = typeof req.body?.folder === 'string' ? req.body.folder.trim() : '';
    const uploadPreset =
      typeof req.body?.uploadPreset === 'string' ? req.body.uploadPreset.trim() : '';

    const signParams: Record<string, string | number> = { timestamp };
    if (folder) signParams['folder'] = folder;
    if (uploadPreset) signParams['upload_preset'] = uploadPreset;

    const toSign = Object.keys(signParams)
      .sort()
      .map(key => `${key}=${signParams[key]}`)
      .join('&');

    const signature = createHash('sha1').update(`${toSign}${apiSecret}`).digest('hex');

    res.json({
      signature,
      timestamp,
      apiKey,
      cloudName,
    });
  } catch {
    res.status(500).json({ message: 'Failed to generate Cloudinary signature.' });
  }
});

/**
 * Serve static files from /browser
 */
app.use(
  express.static(browserDistFolder, {
    maxAge: '1y',
    index: false,
    redirect: false,
  }),
);

/**
 * Handle all other requests by rendering the Angular application.
 */
app.use((req, res, next) => {
  angularApp
    .handle(req)
    .then((response) =>
      response ? writeResponseToNodeResponse(response, res) : next(),
    )
    .catch(next);
});

/**
 * Start the server if this module is the main entry point, or it is ran via PM2.
 * The server listens on the port defined by the `PORT` environment variable, or defaults to 4000.
 */
if (isMainModule(import.meta.url) || process.env['pm_id']) {
  const port = process.env['PORT'] || 4000;
  app.listen(port, (error) => {
    if (error) {
      throw error;
    }

    console.log(`Node Express server listening on http://localhost:${port}`);
  });
}

/**
 * Request handler used by the Angular CLI (for dev-server and during build) or Firebase Cloud Functions.
 */
export const reqHandler = createNodeRequestHandler(app);
