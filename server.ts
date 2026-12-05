import 'dotenv/config';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import express, {
  type NextFunction,
  type Request,
  type Response,
} from 'express';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const DEFAULT_N8N_WEBHOOK_URL =
  'https://dispute.app.n8n.cloud/webhook/ea8ca296-72ee-44e4-badf-5896b83bcbf6';

const ALLOWED_TREATMENTS = new Set<string>([
  'Routine Checkup & Cleaning',
  'Teeth Whitening & Polish',
  'Cavity Filling & Restorative Care',
  'Orthodontic & Aligner Consultation',
  'Root Canal or Crown Care',
  'Emergency Toothache Assessment',
  'Other Dental Inquiry',
]);

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

interface CheckupPayload {
  name: string;
  email: string;
  phone: string;
  treatmentType: string;
  preferredDate: string;
  notes: string;
}

function resolveWebhookUrl(): {url?: string; error?: string} {
  const configured = process.env.N8N_WEBHOOK_URL?.trim();
  if (!configured) {
    return {url: DEFAULT_N8N_WEBHOOK_URL};
  }

  let parsed: URL;
  try {
    parsed = new URL(configured);
  } catch {
    return {error: 'Server configuration error: N8N_WEBHOOK_URL is not a valid URL.'};
  }

  if (parsed.protocol !== 'https:') {
    return {error: 'Server configuration error: N8N_WEBHOOK_URL must use HTTPS.'};
  }

  const host = parsed.hostname.toLowerCase();
  const isPrivateOrLocal =
    host === 'localhost' ||
    host === '127.0.0.1' ||
    host === '::1' ||
    host.startsWith('10.') ||
    host.startsWith('192.168.') ||
    host.startsWith('169.254.') ||
    /^172\.(1[6-9]|2\d|3[0-1])\./.test(host);

  if (isPrivateOrLocal) {
    return {
      error: 'Server configuration error: N8N_WEBHOOK_URL cannot target a private or local host.',
    };
  }

  return {url: parsed.toString()};
}

function validateInquiryBody(body: unknown): {
  data?: CheckupPayload;
  error?: string;
  fieldErrors?: Record<string, string>;
} {
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return {error: 'Invalid request payload.'};
  }

  const raw = body as Record<string, unknown>;
  const name = typeof raw.name === 'string' ? raw.name.trim() : '';
  const email = typeof raw.email === 'string' ? raw.email.trim() : '';
  const phone = typeof raw.phone === 'string' ? raw.phone.trim() : '';
  const treatmentType =
    typeof raw.treatmentType === 'string' ? raw.treatmentType.trim() : '';
  const preferredDate =
    typeof raw.preferredDate === 'string' ? raw.preferredDate.trim() : '';
  const notes = typeof raw.notes === 'string' ? raw.notes.trim() : '';

  const fieldErrors: Record<string, string> = {};

  if (name.length < 2 || name.length > 120) {
    fieldErrors.name = 'Please enter your full name (2 to 120 characters).';
  }

  if (!email || email.length > 180 || !EMAIL_PATTERN.test(email)) {
    fieldErrors.email = 'Please enter a valid email address.';
  }

  const phoneDigits = phone.replace(/\D/g, '');
  if (phone.length > 30 || phoneDigits.length < 7 || phoneDigits.length > 15) {
    fieldErrors.phone = 'Please enter a valid phone number (7 to 15 digits).';
  }

  if (!ALLOWED_TREATMENTS.has(treatmentType)) {
    fieldErrors.treatmentType = 'Please select a valid treatment type.';
  }

  if (preferredDate && !/^\d{4}-\d{2}-\d{2}$/.test(preferredDate)) {
    fieldErrors.preferredDate = 'Please choose a valid date.';
  }

  if (notes.length > 1000) {
    fieldErrors.notes = 'Notes must be 1,000 characters or fewer.';
  }

  if (Object.keys(fieldErrors).length > 0) {
    return {
      error: 'Please review the highlighted fields and try again.',
      fieldErrors,
    };
  }

  return {
    data: {
      name,
      email,
      phone,
      treatmentType,
      preferredDate,
      notes,
    },
  };
}

function generateReferenceId(): string {
  const token = crypto.randomBytes(3).toString('hex').toUpperCase();
  return `DC-${token}`;
}

async function startServer() {
  const app = express();
  const parsedPort = Number(process.env.PORT);
  const port =
    Number.isInteger(parsedPort) && parsedPort > 0 ? parsedPort : 3000;

  app.disable('x-powered-by');
  app.set('trust proxy', 1);

  app.use(express.json({limit: '16kb'}));

  app.get('/api/health', (_req: Request, res: Response) => {
    res.status(200).json({ok: true});
  });

  app.post('/api/checkup-inquiry', async (req: Request, res: Response) => {
    const validated = validateInquiryBody(req.body);
    if (!validated.data) {
      res.status(400).json({
        ok: false,
        error: validated.error,
        fieldErrors: validated.fieldErrors ?? {},
      });
      return;
    }

    const webhookConfig = resolveWebhookUrl();
    if (!webhookConfig.url) {
      console.error(webhookConfig.error);
      res.status(500).json({
        ok: false,
        error:
          'Appointment booking is temporarily unavailable due to a server configuration issue. Please contact the administrator.',
      });
      return;
    }

    const referenceId = generateReferenceId();
    const submittedAt = new Date().toISOString();

    const outboundPayload = {
      referenceId,
      name: validated.data.name,
      email: validated.data.email,
      phone: validated.data.phone,
      treatmentType: validated.data.treatmentType,
      preferredDate: validated.data.preferredDate || null,
      notes: validated.data.notes || null,
      submittedAt,
      source: 'Dental Care Website',
    };

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 15_000);

    try {
      const n8nResponse = await fetch(webhookConfig.url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify(outboundPayload),
        signal: controller.signal,
      });

      clearTimeout(timeoutId);

      if (!n8nResponse.ok) {
        const message =
          n8nResponse.status === 404
            ? 'The booking webhook endpoint is currently inactive (HTTP 404). Please ensure the n8n workflow is active and published, then try again.'
            : `Unable to deliver your appointment request right now (HTTP ${n8nResponse.status}). Please try again shortly.`;

        res.status(502).json({
          ok: false,
          error: message,
        });
        return;
      }

      res.status(200).json({
        ok: true,
        referenceId,
        submittedAt,
      });
    } catch (error) {
      clearTimeout(timeoutId);
      const isAbort = error instanceof Error && error.name === 'AbortError';
      res.status(504).json({
        ok: false,
        error: isAbort
          ? 'The request timed out while connecting to the appointment service. Please try again.'
          : 'Could not reach the appointment service right now. Please check your connection and try again.',
      });
    }
  });

  // Ensure unknown API routes never fall through to the frontend SPA HTML
  app.all('/api/*', (_req: Request, res: Response) => {
    res.status(404).json({
      ok: false,
      error: 'API route not found.',
    });
  });

  const isDevelopment =
    process.env.NODE_ENV === 'development' && process.env.RENDER !== 'true';

  if (isDevelopment) {
    const {createServer: createViteServer} = await import('vite');
    const vite = await createViteServer({
      server: {middlewareMode: true},
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    const indexFile = path.join(distDir, 'index.html');

    app.use(express.static(distDir, {index: false}));

    app.get('*', (_req: Request, res: Response) => {
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res
          .status(503)
          .type('text/plain')
          .send('Production build not found. Run "npm run build" before starting.');
      }
    });

    app.use((_req: Request, res: Response) => {
      res.status(404).json({
        ok: false,
        error: 'Route not found.',
      });
    });
  }

  // Production-safe JSON error handler (e.g., malformed JSON or oversized body)
  app.use(
    (
      err: Error & {status?: number; type?: string},
      _req: Request,
      res: Response,
      _next: NextFunction,
    ) => {
      if (err.type === 'entity.too.large') {
        res.status(413).json({
          ok: false,
          error: 'Request payload is too large.',
        });
        return;
      }

      if (err.status === 400 || err instanceof SyntaxError) {
        res.status(400).json({
          ok: false,
          error: 'Invalid JSON request body.',
        });
        return;
      }

      console.error('Unhandled server error:', err.message);
      res.status(500).json({
        ok: false,
        error: 'Internal server error.',
      });
    },
  );

  app.listen(port, '0.0.0.0', () => {
    const mode = isDevelopment ? 'development' : 'production';
    console.log(`Dental Care server (${mode}) listening on http://0.0.0.0:${port}`);
  });
}

startServer();
