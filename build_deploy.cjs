const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

const root = __dirname;
const releaseDir = path.join(root, 'deploy_package');
const distDir = path.join(root, 'dist');
const apiDir = path.join(root, 'api');
const configDir = path.join(root, 'config');
const zipFile = path.join(root, 'deploy_evento.zip');

if (fs.existsSync(releaseDir)) {
  fs.rmSync(releaseDir, { recursive: true, force: true });
}
fs.mkdirSync(releaseDir, { recursive: true });

// Filter to exclude database files and private environment secrets from automatic packaging
const filterExcludeSecretsAndDb = (src) => {
  const base = path.basename(src).toLowerCase();

  // Explicitly allow .env.example template inside api/
  if (base === '.env.example') {
    return true;
  }

  // Exclude private .env files
  if (base === '.env' || base === '.env.local' || (base.startsWith('.env.') && !base.endsWith('.example'))) {
    return false;
  }

  // Exclude SQLite database files
  return !base.endsWith('.sqlite') && !base.endsWith('.sqlite-journal') && !base.endsWith('.sqlite-wal');
};

// 1. Copy all contents of dist to releaseDir
fs.cpSync(distDir, releaseDir, { recursive: true });

// 2. Copy config (including deadline.json) to releaseDir and dist
if (fs.existsSync(configDir)) {
  fs.cpSync(configDir, path.join(releaseDir, 'config'), { recursive: true });
  fs.cpSync(configDir, path.join(distDir, 'config'), { recursive: true });
}

// 3. Copy api to releaseDir/api (including api/.env.example, strictly excluding database.sqlite and api/.env)
fs.cpSync(apiDir, path.join(releaseDir, 'api'), { 
  recursive: true,
  filter: filterExcludeSecretsAndDb
});

// Ensure api/data folder exists in release package without containing database.sqlite
const releaseDataDir = path.join(releaseDir, 'api', 'data');
if (!fs.existsSync(releaseDataDir)) {
  fs.mkdirSync(releaseDataDir, { recursive: true });
}

// 4. Clean dist/api and copy api without database.sqlite and private .env
const distApiDir = path.join(distDir, 'api');
if (fs.existsSync(distApiDir)) {
  fs.rmSync(distApiDir, { recursive: true, force: true });
}
fs.cpSync(apiDir, distApiDir, { 
  recursive: true,
  filter: filterExcludeSecretsAndDb
});
const distDataDir = path.join(distApiDir, 'data');
if (!fs.existsSync(distDataDir)) {
  fs.mkdirSync(distDataDir, { recursive: true });
}

// 4. Create zip with powershell Compress-Archive
if (fs.existsSync(zipFile)) {
  fs.unlinkSync(zipFile);
}

execSync(`powershell -Command "Compress-Archive -Path '${releaseDir}/*' -DestinationPath '${zipFile}' -Force"`);

const stats = fs.statSync(zipFile);
console.log('DEPLOY ZIP CREATED SUCCESSFULLY (DATABASE EXCLUDED)!');
console.log('Path:', zipFile);
console.log('Size:', (stats.size / (1024 * 1024)).toFixed(2), 'MB');
console.log('Note: database.sqlite is protected and must be transferred manually.');
