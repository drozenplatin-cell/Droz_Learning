import serverModule from './server.cjs';

const { createApp } = serverModule;

let appPromise;

export default async function handler(req, res) {
  appPromise ??= createApp();
  const app = await appPromise;
  return app(req, res);
}
