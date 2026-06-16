/** Legacy static salt for backward compatibility with existing encrypted data. */
const LEGACY_STATIC_SALT = "fintech-secure-salt-constant-9999";

async function deriveAesKey(passphrase: string, salt: Uint8Array): Promise<CryptoKey> {
  const enc = new TextEncoder();
  const keyMaterial = await crypto.subtle.importKey(
    "raw",
    enc.encode(passphrase),
    "PBKDF2",
    false,
    ["deriveBits", "deriveKey"]
  );
  return await crypto.subtle.deriveKey(
    {
      name: "PBKDF2",
      salt: salt as any,
      iterations: 100000,
      hash: "SHA-256"
    },
    keyMaterial,
    { name: "AES-GCM", length: 256 },
    false,
    ["encrypt", "decrypt"]
  );
}

/**
 * Encrypts cleartext using AES-GCM (256-bit) with a random per-operation salt.
 * Returns the combined base64-encoded string: "saltBase64:ivBase64:ciphertextBase64".
 */
export async function encryptAES(text: string, passphrase: string): Promise<string> {
  if (!text) return "";
  const encoder = new TextEncoder();
  const data = encoder.encode(text);
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const key = await deriveAesKey(passphrase, salt);
  const iv = crypto.getRandomValues(new Uint8Array(12));
  
  const encrypted = await crypto.subtle.encrypt(
    { name: "AES-GCM", iv },
    key,
    data
  );
  
  const saltBase64 = btoa(String.fromCharCode(...salt));
  const ivBase64 = btoa(String.fromCharCode(...iv));
  const encryptedBase64 = btoa(String.fromCharCode(...new Uint8Array(encrypted)));
  return `${saltBase64}:${ivBase64}:${encryptedBase64}`;
}

/**
 * Decrypts a combined base64 AES-GCM ciphertext.
 * Supports both new format (salt:iv:ciphertext) and legacy format (iv:ciphertext with static salt).
 */
export async function decryptAES(cipherTextWithIv: string, passphrase: string): Promise<string> {
  if (!cipherTextWithIv) return "";
  const parts = cipherTextWithIv.split(":");

  let salt: Uint8Array;
  let ivBase64: string;
  let encryptedBase64: string;

  if (parts.length === 3) {
    // New format: salt:iv:ciphertext
    salt = new Uint8Array(atob(parts[0]).split("").map((c) => c.charCodeAt(0)));
    ivBase64 = parts[1];
    encryptedBase64 = parts[2];
  } else if (parts.length === 2) {
    // Legacy format: iv:ciphertext (uses static salt)
    salt = new TextEncoder().encode(LEGACY_STATIC_SALT);
    ivBase64 = parts[0];
    encryptedBase64 = parts[1];
  } else {
    throw new Error("Invalid encrypted format");
  }
  
  const iv = new Uint8Array(
    atob(ivBase64).split("").map((c) => c.charCodeAt(0))
  );
  const encryptedData = new Uint8Array(
    atob(encryptedBase64).split("").map((c) => c.charCodeAt(0))
  );
  
  const key = await deriveAesKey(passphrase, salt);
  const decrypted = await crypto.subtle.decrypt(
    { name: "AES-GCM", iv },
    key,
    encryptedData
  );
  
  const decoder = new TextDecoder();
  return decoder.decode(decrypted);
}

/**
 * Generates an ephemeral RSA-PSS keypair for banking-grade telemetry signatures.
 */
export async function generateSignatureKeyPair(): Promise<CryptoKeyPair> {
  return await crypto.subtle.generateKey(
    {
      name: "RSA-PSS",
      modulusLength: 2048,
      publicExponent: new Uint8Array([1, 0, 1]),
      hash: "SHA-256",
    },
    true,
    ["sign", "verify"]
  );
}

/**
 * Signs payload data with the private key using RSA-PSS.
 */
export async function signPayload(payload: string, privateKey: CryptoKey): Promise<string> {
  const encoder = new TextEncoder();
  const data = encoder.encode(payload);
  const signature = await crypto.subtle.sign(
    {
      name: "RSA-PSS",
      saltLength: 32,
    },
    privateKey,
    data
  );
  return btoa(String.fromCharCode(...new Uint8Array(signature)));
}

/**
 * Verifies a signature against the payload using the public key.
 */
export async function verifyPayload(
  payload: string,
  signatureBase64: string,
  publicKey: CryptoKey
): Promise<boolean> {
  const encoder = new TextEncoder();
  const data = encoder.encode(payload);
  const signatureBytes = new Uint8Array(
    atob(signatureBase64).split("").map((c) => c.charCodeAt(0))
  );
  return await crypto.subtle.verify(
    {
      name: "RSA-PSS",
      saltLength: 32,
    },
    publicKey,
    signatureBytes,
    data
  );
}
