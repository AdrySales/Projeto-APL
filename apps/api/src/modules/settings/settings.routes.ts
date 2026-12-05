import type { FastifyPluginAsync } from 'fastify';
import { expandMedia } from '../../lib/media-expand';
import { getSettings, saveSettings } from './settings.service';

/** Configurações gerais (configurador). */
export const settingsRoutes: FastifyPluginAsync = async (app) => {
  app.get('/', async () => expandMedia(await getSettings()));
  app.put('/', async (req) => expandMedia(await saveSettings(req.body)));
};
