/**
 * FasterTest UI Panel Server
 * Express.js server for managing and running k6 load tests via web UI
 * @module server
 */

// Load environment variables before importing modules that read process.env.
import 'dotenv/config';

import express from 'express';
import { createServer } from 'http';
import { WebSocketServer } from 'ws';
import { randomUUID } from 'crypto';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import { existsSync } from 'fs';
import cors from 'cors';
import helmet from 'helmet';
import { TestManager } from './testManager.js';
import { apiRouter } from './routes/api.js';
import { findById, getAllUsers } from './userStore.js';
import { getGlobalLoginBan } from './accessControlStore.js';
import { initStorage, useMysqlStorage, pingPool, closePool } from './db/index.js';
import { wsRoutine, wsWarn, wsError } from '../utils/wsLog.js';
import { logger } from '../utils/logger.js';
import { getK6Info } from './k6Info.js';
import { consumeWsTicket } from './security/wsTicketStore.js';
import { getClientIp } from './security/clientIp.js';
import { apiRateLimit } from './security/rateLimit.js';
import { WorkerRegistry } from './worker/registry.js';
import { JobQueue } from './worker/jobQueue.js';
import { internalWorkersRouter } from './routes/internalWorkers.js';
import { acquireControlPlaneLock, releaseControlPlaneLock } from './instanceLock.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
