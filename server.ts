import 'dotenv/config';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import express, {type Request, type Response} from 'express';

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

function resolveWebhookUrl(): string {
  const configured = process.env.N8N_WEBHOOK_URL?.trim();
  if (!configured) {
    return DEFAULT_N8N_WEBHOOK_URL;
  }

  let parsed: URL;
  try {
    parsed = new URL(configured);
  } catch {
    return DEFAULT_N8N_WEBHOOK_URL;
  }

  if (parsed.protocol !== 'https:') {
    return DEFAULT_N8N_WEBHOOK_URL;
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
    return DEFAULT_N8N_WEBHOOK_URL;
  }

  return parsed.toString();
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
  const port = Number(process.env.PORT) || 3000;

  app.use(express.json({limit: '16kb'}));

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

    const referenceId = generateReferenceId();
    const submittedAt = new Date().toISOString();
    const webhookUrl = resolveWebhookUrl();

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
      const n8nResponse = await fetch(webhookUrl, {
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

  if (process.env.NODE_ENV !== 'production') {
    const {createServer: createViteServer} = await import('vite');
    const vite = await createViteServer({
      server: {middlewareMode: true},
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req: Request, res: Response) => {
      const indexFile = path.join(distDir, 'index.html');
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(404).send('Build output not found.');
      }
    });
  }

  app.listen(port, '0.0.0.0', () => {
    console.log(`Dental Care server listening on http://0.0.0.0:${port}`);
  });
}

startServer();
