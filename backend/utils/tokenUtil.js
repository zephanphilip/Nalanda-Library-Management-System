const jwt = require('jsonwebtoken');
const crypto = require('crypto');

const JWT_SECRET = process.env.JWT_SECRET;
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || '7d';
const AES_SECRET = process.env.AES_SECRET || '01234567890123456789012345678901';

if (!JWT_SECRET) throw new Error('JWT_SECRET not set in env');
if (!AES_SECRET || AES_SECRET.length !== 32) {
  throw new Error('AES_SECRET must be set in env and be 32 characters (for AES-256).');
}

const encrypt = (text) => {
  const iv = crypto.randomBytes(16);
  const cipher = crypto.createCipheriv('aes-256-cbc', Buffer.from(AES_SECRET), iv);
  let encrypted = cipher.update(text);
  encrypted = Buffer.concat([encrypted, cipher.final()]);
  return iv.toString('hex') + ':' + encrypted.toString('hex');
};

const decrypt = (text) => {
  const [ivHex, encryptedHex] = text.split(':');
  const iv = Buffer.from(ivHex, 'hex');
  const encryptedText = Buffer.from(encryptedHex, 'hex');
  const decipher = crypto.createDecipheriv('aes-256-cbc', Buffer.from(AES_SECRET), iv);
  let decrypted = decipher.update(encryptedText);
  decrypted = Buffer.concat([decrypted, decipher.final()]);
  return decrypted.toString();
};

const signAndEncrypt = (payload) => {
  const token = jwt.sign(payload, JWT_SECRET, { expiresIn: JWT_EXPIRES_IN });
  return encrypt(token);
};

const decryptAndVerify = (encryptedToken) => {
  try {
    const token = decrypt(encryptedToken);
    const data = jwt.verify(token, JWT_SECRET);
    return data;
  } catch (err) {
    throw err;
  }
};

module.exports = { signAndEncrypt, decryptAndVerify };
