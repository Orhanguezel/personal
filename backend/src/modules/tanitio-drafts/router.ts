import { createHash } from 'node:crypto';
import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import type { FastifyInstance, FastifyRequest } from 'fastify';
import { pickUploadsRoot } from '@/app.helpers';
import { hasValidImageSignature } from '../gzl-crm-content/contract';
import { origins } from '../shared-content/address';
import { enabled, isWriter } from '../shared-content/config';
import { DraftError, MAX_COVER_BYTES, parseCommand } from './contract';
import { runCommand } from './service';
import * as store from './store';

const extensions = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp' } as const;
const isCoverType = (type: string): type is keyof typeof extensions => Object.hasOwn(extensions, type);

async function readBody(request: FastifyRequest) {
  if (!request.isMultipart()) throw new DraftError('gecersiz_istek', 422);
  const fields: Record<string, string> = {};
  let cover: { bytes: Buffer; type: string } | null = null;
  try {
    for await (const part of request.parts({ limits: { files: 1, fields: 1, fileSize: MAX_COVER_BYTES, fieldSize: 1_100_000 } })) {
      if (part.type === 'file') {
        if (part.fieldname !== 'cover') throw new DraftError('gecersiz_istek', 422);
        cover = { bytes: await part.toBuffer(), type: part.mimetype };
      } else fields[part.fieldname] = String(part.value ?? '');
    }
  } catch (error) {
    if (error instanceof DraftError) throw error;
    throw new DraftError((error as { code?: string }).code === 'FST_REQ_FILE_TOO_LARGE' ? 'kapak_cok_buyuk' : 'gecersiz_istek', 422);
  }
  return { command: parseCommand(fields), cover };
}

// The name is the hash of the bytes: the same image is stored once and never overwritten by another one.
async function storeCover({ bytes, type }: { bytes: Buffer; type: string }) {
  if (!isCoverType(type) || !hasValidImageSignature(bytes, type)) throw new DraftError('gecersiz_kapak_turu', 422);
  const name = `blog/${createHash('sha256').update(bytes).digest('hex').slice(0, 32)}.${extensions[type]}`;
  const file = path.join(pickUploadsRoot(), name);
  await mkdir(path.dirname(file), { recursive: true });
  await writeFile(file, bytes, { flag: 'wx', mode: 0o644 }).catch((error: NodeJS.ErrnoException) => {
    if (error.code !== 'EEXIST') throw error;
  });
  return { url: '/media/shared/' + name };
}

export async function registerTanitioDrafts(app: FastifyInstance) {
  app.setErrorHandler((error, request, reply) => {
    if (error instanceof DraftError) return reply.code(error.statusCode).send({ error: error.message });
    const { statusCode, code } = error as { statusCode?: number; code?: string };
    if (statusCode === 429) return reply.code(429).send({ error: 'cok_fazla_istek' });
    if (statusCode === 409 || code === 'ER_DUP_ENTRY') return reply.code(409).send({ error: 'blog_adresi_zaten_var' });
    request.log.error({ event: 'tanitio_draft_failed', err: error, requestId: request.id }, 'tanitio_draft_failed');
    return reply.code(503).send({ error: 'hizmet_kullanilamiyor' });
  });

  app.post('/', {
    schema: {
      tags: ['integrations'], consumes: ['multipart/form-data'],
      summary: 'Tanitio: site yazılarının taslak, okuma onayı ve yayın zamanı işlemleri',
      response: { 200: { type: 'object', additionalProperties: true } },
    },
    config: { rateLimit: { max: 240, timeWindow: '1 minute' } },
  }, async (request, reply) => {
    reply.header('cache-control', 'no-store');
    if (!enabled || !isWriter) throw new DraftError('bulunamadi', 404);
    const token = /^Bearer ([\w-]{32,256})$/i.exec(request.headers.authorization ?? '')?.[1];
    const client = token ? await store.clientByToken(createHash('sha256').update(token).digest('hex')) : null;
    if (!client) throw new DraftError('yetkisiz', 401);
    const { command, cover } = await readBody(request);
    if (cover && command.action !== 'draft') throw new DraftError('gecersiz_istek', 422);
    return runCommand(store, command, {
      client, origin: origins[client.site], requestId: String(request.id), cover: cover && await storeCover(cover),
    });
  });
}
