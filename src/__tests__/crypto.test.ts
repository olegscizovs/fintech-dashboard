import { encryptAES, decryptAES, generateSignatureKeyPair, signPayload, verifyPayload } from '../lib/crypto';

describe('Cryptographic Utilities', () => {
  const secretData = 'Secret banking data: $1,234,567.89';
  const customPassphrase = 'my-super-secret-passphrase';

  test('Symmetric Encryption: should encrypt and decrypt successfully with a key', async () => {
    const testKey = 'test-key-12345';
    const encrypted = await encryptAES(secretData, testKey);
    expect(encrypted).toContain(':');
    const decrypted = await decryptAES(encrypted, testKey);
    expect(decrypted).toBe(secretData);
  });

  test('Symmetric Encryption: should encrypt and decrypt successfully with custom key', async () => {
    const encrypted = await encryptAES(secretData, customPassphrase);
    const decrypted = await decryptAES(encrypted, customPassphrase);
    expect(decrypted).toBe(secretData);
  });

  test('Symmetric Encryption: should fail decryption with invalid/incorrect key', async () => {
    const encrypted = await encryptAES(secretData, customPassphrase);
    await expect(decryptAES(encrypted, 'wrong-key')).rejects.toThrow();
  });

  test('Symmetric Encryption: should fail decryption for malformed ciphertext format', async () => {
    await expect(decryptAES('malformed-string', 'some-passphrase')).rejects.toThrow('Invalid encrypted format');
  });

  test('Asymmetric Signatures: should generate keypair, sign, and verify successfully', async () => {
    const payload = 'telemetry-log-payload';
    const keyPair = await generateSignatureKeyPair();
    const signature = await signPayload(payload, keyPair.privateKey);
    expect(signature).toBeDefined();

    const isValid = await verifyPayload(payload, signature, keyPair.publicKey);
    expect(isValid).toBe(true);
  });

  test('Asymmetric Signatures: should fail verification for altered payloads', async () => {
    const payload = 'telemetry-log-payload';
    const keyPair = await generateSignatureKeyPair();
    const signature = await signPayload(payload, keyPair.privateKey);

    const isValid = await verifyPayload('altered-payload', signature, keyPair.publicKey);
    expect(isValid).toBe(false);
  });
});
