import * as crypto from 'crypto';
import {ec as EC} from 'elliptic';
import {createHash, createCipheriv, randomBytes, publicEncrypt, createPublicKey} from "crypto";
import { Buffer } from 'buffer';
import { NativeModules, Platform } from 'react-native'
import Aes from 'react-native-aes-crypto'

const PIN_INTERVAL = 5;
const VESTPIN_PUBKEY = atob("MIIBIjANBgkqhkiG9w0BAQEFAAOCAQ8AMIIBCgK" +
    "CAQEAjhLb3pZrbaT3PVwqoJ9GoExKVEqUVS0IM6f0pg3EfIahAYyIJ4qpQJKaLeG8nUImjvl0EPWtkmcvjpQe" +
    "42p8Ciyc0SsRarWupurSET9xIk6ohvgA7jiwB0UGOHipyWPPoq6Ou6ShDGo6Bg/iZnRhZuL322ui1pniOWdnB" +
    "I1z8aKQazNmx9/aykhnWMmNwhRjJeBMsfR+xhB+Q1qtbjHd20/lROvhxEUxmetUkvSFee1SnD2LQLRRm2AJwn" +
    "sDkOo0IYbhWmz3LZRq8IKl97XszcRPKj4l9CIhfuPyqepeuCW+E9aOgdjUNzaza5OidPae7rF21n79adVFeMK" +
    "XSHjiVQIDAQAB")


function obfuscatePin(pin: Uint8Array, interval: number): Uint8Array {
    return new Uint8Array(pin.map(ch => ch + interval));
}

function deriveEccKey(rid: Uint8Array, obfuscatedPin: Uint8Array, seed: Uint8Array): EC.KeyPair {
    const curve = new EC('p256');
    let data = Buffer.concat([obfuscatedPin, seed, rid]);

    for (let i = 0; i < 209; i++) {
        data = crypto.createHash('sha256').update(data).digest();
    }

    let w = BigInt('0x' + data.toString('hex'));
    w |= BigInt(1) << BigInt(255);

    const keyData = Buffer.from(w.toString(16).padStart(64, '0'), 'hex');

    return curve.keyFromPrivate(keyData);
}

function eccSignData(key: EC.KeyPair, data: Uint8Array): string {
    const msgHash = crypto.createHash('sha256').update(data).digest();
    const signature = key.sign(msgHash, { canonical: true });
    return signature.toDER('hex');
}


function derivePinKey(randData: Buffer): Buffer {
    const COUNT = 1;

    let t = randData[(2 * COUNT + 1) % randData.length];
    t += randData[(3 * COUNT + 1) % randData.length];
    t += 1;

    for (let i = 0; i < t; i++) {
        randData = createHash('sha256').update(randData).digest();
    }
    return randData;
}

// function encryptPin(key: Buffer, obfPin: Buffer): Buffer {
//     const iv = Buffer.from("1234567890123456", 'utf-8');
//     const aes = createCipheriv('aes-128-cbc', key, iv);
//     const paddedPin = Buffer.concat([obfPin, Buffer.alloc(16 - obfPin.length, '\n')]);
//     return Buffer.concat([aes.update(paddedPin), aes.final()]);
// }

async function encryptPin(key: Buffer, obfPin: Buffer): Promise<Buffer> {
    // obfPin을 16바이트로 패딩
    const paddedPin = Buffer.alloc(16);
    obfPin.copy(paddedPin);
    for (let i = obfPin.length; i < 16; i++) {
        paddedPin[i] = 0x0A; // '\n'의 ASCII 코드
    }

    const iv = Buffer.from("1234567890123456", 'utf-8');

    // Base64 인코딩
    const keyBase64 = key.toString('base64');
    const ivBase64 = iv.toString('base64');
    const dataBase64 = paddedPin.toString('base64');

    return Aes.encrypt(dataBase64, keyBase64, ivBase64)
        .then((encryptedBase64: string) => {
            // Base64로 인코딩된 결과를 Buffer로 변환
            return Buffer.from(encryptedBase64, 'base64');
        });
}

function getEncSeed(seed: Buffer): string {
    seed = Buffer.concat([
        seed.subarray(0, 8),
        randomBytes(4),
        seed.subarray(8, 16),
        randomBytes(4),
        seed.subarray(16, 24),
        randomBytes(4),
        seed.subarray(24, 32),
        randomBytes(4),
    ]);

    const publicKey = createPublicKey(VESTPIN_PUBKEY);
    const encryptedSeed = publicEncrypt(publicKey, seed);
    return encryptedSeed.toString('hex');
}

export {
    PIN_INTERVAL,
    obfuscatePin, deriveEccKey, eccSignData, derivePinKey, encryptPin, getEncSeed
};