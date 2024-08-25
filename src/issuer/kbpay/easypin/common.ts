import {ec as EC} from 'elliptic';
import {Buffer} from 'buffer';
import QuickCrypto, { install } from 'react-native-quick-crypto';
install();

const PIN_INTERVAL = 5;
const VESTPIN_PUBKEY = Buffer.from(
  "MIIBIjANBgkqhkiG9w0BAQEFAAOCAQ8AMIIBCgK" +
  "CAQEAjhLb3pZrbaT3PVwqoJ9GoExKVEqUVS0IM6f0pg3EfIahAYyIJ4qpQJKaLeG8nUImjvl0EPWtkmcvjpQe" +
  "42p8Ciyc0SsRarWupurSET9xIk6ohvgA7jiwB0UGOHipyWPPoq6Ou6ShDGo6Bg/iZnRhZuL322ui1pniOWdnB" +
  "I1z8aKQazNmx9/aykhnWMmNwhRjJeBMsfR+xhB+Q1qtbjHd20/lROvhxEUxmetUkvSFee1SnD2LQLRRm2AJwn" +
  "sDkOo0IYbhWmz3LZRq8IKl97XszcRPKj4l9CIhfuPyqepeuCW+E9aOgdjUNzaza5OidPae7rF21n79adVFeMK" +
  "XSHjiVQIDAQAB", 'base64'
);

function obfuscatePin(pin: Uint8Array, interval: number): Uint8Array {
  return new Uint8Array(pin.map(ch => ch + interval));
}

function deriveEccKey(rid: Uint8Array, obfuscatedPin: Uint8Array, seed: Uint8Array): EC.KeyPair {
  const curve = new EC('p256');
  let data = Buffer.concat([obfuscatedPin, seed, rid]);

  for (let i = 0; i < 209; i++) {
    data = Buffer.from(QuickCrypto.createHash('sha256').update(data).digest());
  }

  let w = BigInt('0x' + data.toString('hex'));
  w |= BigInt(1) << BigInt(255);

  const keyData = Buffer.from(w.toString(16).padStart(64, '0'), 'hex');

  return curve.keyFromPrivate(keyData);
}

function eccSignData(key: EC.KeyPair, data: Uint8Array): string {
  const msgHash = QuickCrypto.createHash('sha256').update(Buffer.from(data)).digest();
  const signature = key.sign(msgHash, { canonical: true });
  return signature.toDER('hex');
}

function derivePinKey(randData: Buffer): Buffer {
  const COUNT = 1;

  let t = randData[(2 * COUNT + 1) % randData.length] ?? 0;
  t += randData[(3 * COUNT + 1) % randData.length] ?? 0;
  t += 1;

  for (let i = 0; i < t; i++) {
    randData = Buffer.from(QuickCrypto.createHash('sha256').update(randData).digest());
  }
  return randData;
}

function encryptPin(key: Buffer, obfPin: Buffer): Buffer {
  const iv = Buffer.from("1234567890123456", 'utf-8'); // IV 설정
  const cipher = QuickCrypto.createCipheriv('aes-128-cbc', key, iv); // QuickCrypto의 createCipheriv 사용
  const paddedPin = Buffer.concat([obfPin, Buffer.alloc(16 - obfPin.length, '\n')]); // 패딩 처리

  let encrypted = cipher.update(paddedPin); // 암호화 실행
  encrypted = Buffer.concat([encrypted, cipher.final()]); // 최종 데이터 결합

  return encrypted; // 암호화된 데이터를 반환
}

function getEncSeed(seed: Buffer): string {
  seed = Buffer.concat([
    seed.subarray(0, 8),
    QuickCrypto.randomBytes(4),
    seed.subarray(8, 16),
    QuickCrypto.randomBytes(4),
    seed.subarray(16, 24),
    QuickCrypto.randomBytes(4),
    seed.subarray(24, 32),
    QuickCrypto.randomBytes(4),
  ]);

  const publicKey = QuickCrypto.createPublicKey(VESTPIN_PUBKEY);
  // @ts-ignore
  const encryptedSeed = QuickCrypto.publicEncrypt(publicKey, seed);
  return encryptedSeed.toString('hex');
}

export {
  PIN_INTERVAL,
  obfuscatePin, deriveEccKey, eccSignData, derivePinKey, encryptPin, getEncSeed
};
