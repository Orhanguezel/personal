import { enabled, isWriter, workspaceSchema } from './config';
import { getContentPool } from './routing';
import { byKind, type ContentKind } from './definitions';
import { verify } from './routes';
import { publishDue } from '../tanitio-drafts/service';
import * as draftStore from '../tanitio-drafts/store';
import type { FastifyBaseLogger } from 'fastify';
let running = false;
export async function deliverPending() {
  if (running || !enabled || !isWriter) return;
  running = true;
  try {
    const [rows]: any = await getContentPool().query(
      'SELECT o.* FROM `' +
        workspaceSchema +
        '`.content_outbox o WHERE delivered_at IS NULL ORDER BY attempts,id LIMIT 10',
    );
    for (const row of rows) {
      const d = byKind.get(row.kind as ContentKind);
      if (!d) continue;
      const [[latest]]: any = await getContentPool().query(
        'SELECT revision,published_revision,state FROM `' +
          workspaceSchema +
          '`.content_entries WHERE kind=? AND entity_id=?',
        [row.kind, row.entity_id],
      );
      const state = ['withdrawn', 'deleted'].includes(latest.state) ? 'withdraw' : 'publish';
      const revision =
        state === 'withdraw' ? Number(latest.revision) : Number(latest.published_revision);
      const results = await verify(d, row.entity_id, revision, state);
      const good = results.every((r) => r.state === 'verified');
      await getContentPool().query(
        'UPDATE `' +
          workspaceSchema +
          '`.content_outbox SET attempts=attempts+1,last_error=?,delivered_at=? WHERE id=?',
        [good ? null : 'origin_verification_pending', good ? new Date() : null, row.id],
      );
    }
  } catch {
  } finally {
    running = false;
  }
}
let publishing = false;
/** Publishes scheduled articles; the outbox then checks that both sites show them. */
async function publishScheduled(log: FastifyBaseLogger) {
  if (publishing) return;
  publishing = true;
  try {
    for (const { slug, result } of await publishDue(draftStore))
      if (result !== 'skipped') log.info({ event: 'scheduled_article', slug, result }, 'scheduled_article');
  } catch (err) {
    log.error({ event: 'scheduled_article_failed', err }, 'scheduled_article_failed');
  } finally {
    publishing = false;
  }
}
export function startContentWorker(log: FastifyBaseLogger) {
  if (!enabled || !isWriter || process.env.CONTENT_WORKER_ENABLED === '0') return () => {};
  const run = () => void publishScheduled(log).then(deliverPending);
  const timer = setInterval(run, 15000);
  timer.unref();
  run();
  return () => clearInterval(timer);
}
