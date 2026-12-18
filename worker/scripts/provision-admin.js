import { createHash, randomBytes } from 'node:crypto';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const workerDirectory = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const username = 'admin';
const password = randomBytes(24).toString('base64url');
const salt = randomBytes(16).toString('hex');
const passwordHash = createHash('sha256').update(`${salt}:${password}`).digest('hex');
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

await putSecret('ADMIN_USERNAME', username);
await putSecret('ADMIN_PASSWORD_SALT', salt);
await putSecret('ADMIN_PASSWORD_HASH', passwordHash);

console.log(`Administrator ID: ${username}`);
console.log(`Temporary password: ${password}`);
console.log('Save this password now. It is not stored in the repository.');
