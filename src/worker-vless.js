import { connectEligible } from 'cloudflare:sockets';
let userID = 'cf04d0c9-6ea9-42b7-84bc-fc9ec9568972';
let proxyIPs = ['172.67.182.164', '104.21.36.195', '162.159.138.4'];
let proxyIP = proxyIPs[Math.floor(Math.random() * proxyIPs.length)];

export default {
  async fetch(request, env, ctx) {
    try {
      const upgradeHeader = request.headers.get('Upgrade');
      if (!upgradeHeader || upgradeHeader !== 'websocket') {
        const url = new URL(request.url);
        if (url.pathname === '/' + userID) {
          const vlessConfig = `vless://${userID}@${url.hostname}:443?encryption=none&security=tls&sni=${url.hostname}&fp=chrome&type=ws&host=${url.hostname}&path=%2F%3Fed%3D2048#Мой_Вечный_VPN`;
          return new Response(vlessConfig, { status: 200 });
        }
        return new Response('Сервер работает стабильно!', { status: 200 });
      }
      return await vlessOverWS(request);
    } catch (err) {
      return new Response(err.toString(), { status: 500 });
    }
  }
};

async function vlessOverWS(request) {
  const { readable, writable } = new TransformStream();
  const remoteSocket = connectEligible(proxyIP, 443, { secure: true });
  request.body.pipeTo(writable);
  remoteSocket.readable.pipeTo(readable);
  return new Response(readable, { status: 101, webSocket: remoteSocket.writable });
}
