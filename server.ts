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

const REQUEST_TIMEOUT_MS = 15_000;

const APPS_SCRIPT_PATH_PATTERN =
  /^\/(?:a\/macros\/[^/]+\/)?macros\/s\/[^/]+\/(?:exec|dev)\/?$/i;

interface CheckupPayload {
  name: string;
  email: string;
  phone: string;
  treatmentType: string;
  preferredDate: string;
  notes: string;
}

interface OutboundAppointmentPayload {
  referenceId: string;
  name: string;
  email: string;
  phone: string;
  treatmentType: string;
  preferredDate: string | null;
  notes: string | null;
  submittedAt: string;
  source: string;
}

interface DeliveryOutcome {
  ok: boolean;
  isTimeout: boolean;
  isConfigError?: boolean;
  reason?: string;
}

function stripSurroundingQuotes(value: string): string {
  const trimmed = value.trim();
  if (
    trimmed.length >= 2 &&
    ((trimmed.startsWith('"') && trimmed.endsWith('"')) ||
      (trimmed.startsWith("'") && trimmed.endsWith("'")))
  ) {
    return trimmed.slice(1, -1).trim();
  }
  return trimmed;
}

function resolveWebhookUrl(): {url?: string; error?: string} {
  const configured = process.env.N8N_WEBHOOK_URL
    ? stripSurroundingQuotes(process.env.N8N_WEBHOOK_URL)
    : '';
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

function resolveAppsScriptUrl(): {url?: string; error?: string} {
  const configured = process.env.APPS_SCRIPT_URL
    ? stripSurroundingQuotes(process.env.APPS_SCRIPT_URL)
    : '';
  if (!configured) {
    return {error: 'Server configuration error: APPS_SCRIPT_URL is not configured.'};
  }

  let parsed: URL;
  try {
    parsed = new URL(configured);
  } catch {
    return {error: 'Server configuration error: APPS_SCRIPT_URL is not a valid URL.'};
  }

  if (parsed.protocol !== 'https:') {
    return {error: 'Server configuration error: APPS_SCRIPT_URL must use HTTPS.'};
  }

  if (parsed.hostname.toLowerCase() !== 'script.google.com') {
    return {
      error:
        'Server configuration error: APPS_SCRIPT_URL must be hosted on script.google.com.',
    };
  }

  if (!APPS_SCRIPT_PATH_PATTERN.test(parsed.pathname)) {
    return {
      error:
        'Server configuration error: APPS_SCRIPT_URL must be a valid Google Apps Script Web App deployment URL.',
    };
  }

  return {url: parsed.toString()};
}

async function postToN8nUrl(
  url: string,
  payload: OutboundAppointmentPayload,
  signal: AbortSignal,
): Promise<{ok: boolean; status: number; detail?: string}> {
  const response = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json',
    },
    body: JSON.stringify(payload),
    signal,
  });

  if (response.ok) {
    return {ok: true, status: response.status};
  }

  let detail: string | undefined;
  try {
    const bodyText = await response.text();
    const parsed = JSON.parse(bodyText) as {message?: unknown; hint?: unknown};
    if (typeof parsed.message === 'string' && parsed.message.trim()) {
      detail = parsed.message.trim().slice(0, 160);
    }
  } catch {
    // Ignore non-JSON error responses
  }

  return {ok: false, status: response.status, detail};
}

async function sendToN8n(
  payload: OutboundAppointmentPayload,
): Promise<DeliveryOutcome> {
  const webhookConfig = resolveWebhookUrl();
  if (!webhookConfig.url) {
    return {
      ok: false,
      isTimeout: false,
      isConfigError: true,
      reason: webhookConfig.error,
    };
  }

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

  try {
    let targetUrl = webhookConfig.url;
    let attempt = await postToN8nUrl(targetUrl, payload, controller.signal);

    if (attempt.ok) {
      return {ok: true, isTimeout: false};
    }

    // If a test webhook URL (/webhook-test/) returned 404, fall back to the production /webhook/ URL
    if (attempt.status === 404 && targetUrl.includes('/webhook-test/')) {
      targetUrl = targetUrl.replace('/webhook-test/', '/webhook/');
      attempt = await postToN8nUrl(targetUrl, payload, controller.signal);
      if (attempt.ok) {
        return {ok: true, isTimeout: false};
      }
    }

    // Retry once on transient n8n Cloud wake-up / redeploy status codes
    if (
      attempt.status === 404 ||
      attempt.status === 502 ||
      attempt.status === 503 ||
      attempt.status === 504
    ) {
      await new Promise((resolve) => setTimeout(resolve, 1000));
      attempt = await postToN8nUrl(targetUrl, payload, controller.signal);
      if (attempt.ok) {
        return {ok: true, isTimeout: false};
      }
    }

    const detailSuffix = attempt.detail ? ` (${attempt.detail})` : '';
    return {
      ok: false,
      isTimeout: false,
      reason: `HTTP ${attempt.status}${detailSuffix}`,
    };
  } catch (error) {
    const isAbort = error instanceof Error && error.name === 'AbortError';
    return {
      ok: false,
      isTimeout: isAbort,
      reason: isAbort ? 'request timed out' : 'network request failed',
    };
  } finally {
    clearTimeout(timeoutId);
  }
}

async function sendToAppsScript(
  payload: OutboundAppointmentPayload,
): Promise<DeliveryOutcome> {
  const appsScriptConfig = resolveAppsScriptUrl();
  if (!appsScriptConfig.url) {
    return {
      ok: false,
      isTimeout: false,
      isConfigError: true,
      reason: appsScriptConfig.error,
    };
  }

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

  try {
    const response = await fetch(appsScriptConfig.url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify(payload),
      redirect: 'follow',
      signal: controller.signal,
    });

    if (!response.ok) {
      console.error(
        `[appsScript] Delivery failed for ${payload.referenceId} with HTTP ${response.status}.`,
      );
      return {ok: false, isTimeout: false};
    }

    const rawText = await response.text();
    let parsedBody: unknown;
    try {
      parsedBody = JSON.parse(rawText);
    } catch {
      console.error(
        `[appsScript] Delivery failed for ${payload.referenceId}: response body was not valid JSON.`,
      );
      return {ok: false, isTimeout: false};
    }

    const isSuccess =
      Boolean(parsedBody) &&
      typeof parsedBody === 'object' &&
      !Array.isArray(parsedBody) &&
      (parsedBody as {success?: unknown}).success === true;

    if (!isSuccess) {
      const scriptError =
        parsedBody &&
        typeof parsedBody === 'object' &&
        typeof (parsedBody as {error?: unknown}).error === 'string'
          ? (parsedBody as {error: string}).error
          : 'response did not include success: true';
      console.error(
        `[appsScript] Delivery rejected for ${payload.referenceId}: ${scriptError}.`,
      );
      return {ok: false, isTimeout: false};
    }

    return {ok: true, isTimeout: false};
  } catch (error) {
    const isAbort = error instanceof Error && error.name === 'AbortError';
    console.error(
      `[appsScript] Delivery error for ${payload.referenceId}: ${
        isAbort ? 'request timed out' : 'network request failed'
      }.`,
    );
    return {ok: false, isTimeout: isAbort};
  } finally {
    clearTimeout(timeoutId);
  }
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

    const referenceId = generateReferenceId();
    const submittedAt = new Date().toISOString();

    const outboundPayload: OutboundAppointmentPayload = {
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

    const [n8nSettled, appsScriptSettled] = await Promise.allSettled([
      sendToN8n(outboundPayload),
      sendToAppsScript(outboundPayload),
    ]);

    const n8nOutcome: DeliveryOutcome =
      n8nSettled.status === 'fulfilled'
        ? n8nSettled.value
        : {ok: false, isTimeout: false, reason: 'unexpected delivery error'};

    const appsScriptOutcome: DeliveryOutcome =
      appsScriptSettled.status === 'fulfilled'
        ? appsScriptSettled.value
        : {ok: false, isTimeout: false, reason: 'unexpected delivery error'};

    const delivery = {
      n8n: n8nOutcome.ok,
      appsScript: appsScriptOutcome.ok,
    };

    if (delivery.n8n || delivery.appsScript) {
      if (!delivery.n8n) {
        console.warn(
          `[n8n] Secondary delivery skipped/failed for ${referenceId}: ${n8nOutcome.reason ?? 'unknown error'}.`,
        );
      }
      if (!delivery.appsScript && !appsScriptOutcome.isConfigError) {
        console.warn(
          `[appsScript] Secondary delivery failed for ${referenceId}: ${appsScriptOutcome.reason ?? 'unknown error'}.`,
        );
      }
      res.status(200).json({
        ok: true,
        referenceId,
        submittedAt,
        delivery,
      });
      return;
    }

    console.error(
      `[checkup-inquiry] All delivery channels failed for ${referenceId}. n8n: ${n8nOutcome.reason ?? 'failed'}; appsScript: ${appsScriptOutcome.reason ?? 'failed'}.`,
    );

    const bothConfigErrors =
      Boolean(n8nOutcome.isConfigError) &&
      Boolean(appsScriptOutcome.isConfigError);
    const anyTimeout = n8nOutcome.isTimeout || appsScriptOutcome.isTimeout;

    if (bothConfigErrors) {
      res.status(500).json({
        ok: false,
        error:
          'Appointment booking is temporarily unavailable due to a server configuration issue. Please try again later.',
        delivery,
      });
      return;
    }

    if (anyTimeout) {
      res.status(504).json({
        ok: false,
        error:
          'The request timed out while connecting to the appointment service. Please try again.',
        delivery,
      });
      return;
    }

    res.status(502).json({
      ok: false,
      error:
        'Unable to deliver your appointment request right now. Please try again shortly.',
      delivery,
    });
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
