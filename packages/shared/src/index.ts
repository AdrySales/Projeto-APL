/**
 * @apl/shared — contrato único entre API, site público e configurador.
 *
 * Tudo o que trafega pela API é validado pelos schemas daqui:
 * a API valida a entrada, o configurador valida os formulários
 * e o site usa os tipos para renderizar.
 */
export * from './schemas/common';
export * from './schemas/media';
export * from './schemas/settings';
export * from './schemas/pages';
export * from './schemas/chairs';
export * from './schemas/members';
export * from './schemas/presidents';
export * from './schemas/boards';
export * from './schemas/insignias';
export * from './schemas/timeline';
export * from './schemas/news';
export * from './schemas/slug';
export * from './schemas/albums';
export * from './schemas/acervo';
export * from './schemas/books';
export * from './schemas/auth';
export * from './routes';
export * from './format';
