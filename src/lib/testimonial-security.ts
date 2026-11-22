import { createCipheriv, createDecipheriv, createHash, randomBytes } from 'node:crypto';

function secretMaterial() {
  const configuredKey = process.env.TESTIMONIAL_ENCRYPTION_KEY;
  const value = (configuredKey && configuredKey !== '[SENSITIVE]' ? configuredKey : undefined)
    ?? process.env.SUPABASE_SECRET_KEY
    ?? process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!value) throw new Error('Testimonial encryption key is not configured.');
  return createHash('sha256').update(value).digest();
}

export function encryptTestimonial(value: string) {
  const iv = randomBytes(12);
  const cipher = createCipheriv('aes-256-gcm', secretMaterial(), iv);
  const ciphertext = Buffer.concat([cipher.update(value, 'utf8'), cipher.final()]);
  return { ciphertext: ciphertext.toString('base64'), iv: iv.toString('base64'), authTag: cipher.getAuthTag().toString('base64') };
}

export function decryptTestimonial(ciphertext: string, iv: string, authTag: string) {
  const decipher = createDecipheriv('aes-256-gcm', secretMaterial(), Buffer.from(iv, 'base64'));
  decipher.setAuthTag(Buffer.from(authTag, 'base64'));
  return Buffer.concat([decipher.update(Buffer.from(ciphertext, 'base64')), decipher.final()]).toString('utf8');
}

export function createSecureToken() { return randomBytes(32).toString('hex'); }
export function hashSecurityValue(value: string) { return createHash('sha256').update(value).digest('hex'); }
export function hashVisitorIp(ip: string) { return createHash('sha256').update(`${ip}:${secretMaterial().toString('hex')}`).digest('hex'); }

