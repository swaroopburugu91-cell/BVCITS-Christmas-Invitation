import { pbkdf2Sync, randomBytes } from 'node:crypto';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const workerDirectory = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const username = 'admin';
const rotatingPassword = process.argv.includes('--rotate');
let password = '';
if (rotatingPassword) {
  for await (const chunk of process.stdin) password += chunk;
  password = password.replace(/[\r\n]+$/, '');
  if (password.length < 8 || password.length > 200) {
    throw new Error('Provide a password between 8 and 200 characters on standard input.');
  }
} else {
  password = randomBytes(24).toString('base64url');
}
const salt = randomBytes(16).toString('hex');
const passwordHash = pbkdf2Sync(password, salt, 100000, 32, 'sha256').toString('hex');
const wranglerScript = path.join(workerDirectory, 'node_modules', 'wrangler', 'bin', 'wrangler.js');

function putSecret(name, value) {
  return new Promise((resolve, reject) => {
    const child = spawn(process.execPath, [wranglerScript, 'secret', 'put', name], {
      cwd: workerDirectory,
      stdio: ['pipe', 'inherit', 'inherit']
    });
    child.once('error', reject);
    child.once('close', (code) => {
      if (code === 0) resolve();
      else reject(new Error(`Cloudflare rejected secret ${name} (exit code ${code}).`));
    });
    child.stdin.end(value);
  });
}

if (!rotatingPassword) await putSecret('ADMIN_USERNAME', username);
await putSecret('ADMIN_PASSWORD_SALT', salt);
await putSecret('ADMIN_PASSWORD_HASH', passwordHash);

if (rotatingPassword) {
  console.log('Administrator password rotated. The new password was not printed or stored in the repository.');
} else {
  console.log(`Administrator ID: ${username}`);
  console.log(`Initial password: ${password}`);
  console.log('Save this password now. It is not stored in the repository.');
}
