const { app, BrowserWindow, ipcMain, net, shell } = require('electron');
const { execFile, spawn } = require('child_process');
const fs = require('fs');
const os = require('os');
const path = require('path');

const GITHUB_OWNER = 'Eagle0904dev';
const GITHUB_REPO = 'felicita-app';

function compareSemver(a, b) {
  const pa = a.replace(/^v/i, '').split('.').map((n) => parseInt(n, 10) || 0);
  const pb = b.replace(/^v/i, '').split('.').map((n) => parseInt(n, 10) || 0);
  for (let i = 0; i < 3; i++) {
    if ((pa[i] || 0) > (pb[i] || 0)) return 1;
    if ((pa[i] || 0) < (pb[i] || 0)) return -1;
  }
  return 0;
}

function getCurrentAppBundlePath() {
  if (!app.isPackaged) return null;
  // process.execPath is .../AppName.app/Contents/MacOS/AppName
  const bundlePath = path.resolve(process.execPath, '../../..');
  if (!bundlePath.endsWith('.app')) return null;
  // If running from read-only DMG (/Volumes) or macOS AppTranslocation, install to /Applications
  if (
    bundlePath.startsWith('/Volumes/') ||
    bundlePath.includes('/AppTranslocation/')
  ) {
    return path.join('/Applications', path.basename(bundlePath));
  }
  return bundlePath;
}

function createWindow() {
  const mainWindow = new BrowserWindow({
    width: 1400,
    height: 900,
    minWidth: 1024,
    minHeight: 700,
    title: 'Felicità — Travel Planner',
    backgroundColor: '#FAF8F5',
    webPreferences: {
      contextIsolation: true,
      nodeIntegration: false,
      preload: path.join(__dirname, 'preload.cjs'),
    },
  });

  // Open external links (e.g. Google Drive) in the default macOS browser
  mainWindow.webContents.setWindowOpenHandler(({ url }) => {
    if (url.startsWith('http://') || url.startsWith('https://')) {
      shell.openExternal(url);
    }
    return { action: 'deny' };
  });

  mainWindow.loadFile(path.join(__dirname, '../dist/index.html'));
}

ipcMain.handle('updater:version', () => app.getVersion());

ipcMain.handle('updater:check', async () => {
  try {
    const apiUrl = `https://api.github.com/repos/${GITHUB_OWNER}/${GITHUB_REPO}/releases/latest`;
    const res = await net.fetch(apiUrl, {
      headers: {
        Accept: 'application/vnd.github+json',
        'User-Agent': 'Felicita-Travel-Planner',
      },
    });
    if (!res.ok) {
      return { available: false };
    }
    const release = await res.json();
    const latestTag = String(release.tag_name || '').replace(/^v/i, '');
    const currentVersion = app.getVersion();

    if (!latestTag || compareSemver(latestTag, currentVersion) <= 0) {
      return { available: false, currentVersion };
    }

    const assets = Array.isArray(release.assets) ? release.assets : [];
    const zipAsset = assets.find(
      (a) =>
        typeof a.name === 'string' &&
        a.name.toLowerCase().endsWith('.zip') &&
        a.browser_download_url
    );

    if (!zipAsset) {
      return { available: false, currentVersion };
    }

    return {
      available: true,
      currentVersion,
      latestVersion: latestTag,
      downloadUrl: zipAsset.browser_download_url,
      releaseUrl: release.html_url,
    };
  } catch (err) {
    console.error('Update check failed:', err);
    return { available: false };
  }
});

ipcMain.handle('updater:install', async (_event, downloadUrl) => {
  const targetAppPath = getCurrentAppBundlePath();
  if (!targetAppPath) {
    return { ok: false, error: 'Mise à jour disponible uniquement dans l’app installée.' };
  }

  try {
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'felicita-update-'));
    const zipPath = path.join(tmpDir, 'update.zip');
    const extractDir = path.join(tmpDir, 'extracted');
    fs.mkdirSync(extractDir, { recursive: true });

    const res = await net.fetch(downloadUrl, {
      headers: { 'User-Agent': 'Felicita-Travel-Planner' },
    });
    if (!res.ok) {
      throw new Error(`Téléchargement impossible (${res.status})`);
    }
    const buffer = Buffer.from(await res.arrayBuffer());
    fs.writeFileSync(zipPath, buffer);

    await new Promise((resolve, reject) => {
      execFile('ditto', ['-xk', zipPath, extractDir], (err) => {
        if (err) reject(err);
        else resolve();
      });
    });

    const entries = fs.readdirSync(extractDir);
    const appName = entries.find((e) => e.endsWith('.app'));
    if (!appName) {
      throw new Error('Archive de mise à jour invalide (.app introuvable).');
    }

    const newAppPath = path.join(extractDir, appName);
    const scriptPath = path.join(tmpDir, 'apply-update.sh');
    const pid = process.pid;

    const script = `#!/bin/bash
exec > /tmp/felicita-update.log 2>&1
echo "Waiting for PID ${pid}..."
while kill -0 ${pid} 2>/dev/null; do
  sleep 0.3
done
sleep 1
echo "Replacing ${targetAppPath}..."
rm -rf "${targetAppPath}.old" 2>/dev/null || true
mv "${targetAppPath}" "${targetAppPath}.old" 2>/dev/null || rm -rf "${targetAppPath}"
ditto "${newAppPath}" "${targetAppPath}"
rm -rf "${targetAppPath}.old" 2>/dev/null || true
xattr -cr "${targetAppPath}" 2>/dev/null || true
echo "Launching ${targetAppPath}..."
open -n "${targetAppPath}"
rm -rf "${tmpDir}"
`;
    fs.writeFileSync(scriptPath, script, { mode: 0o755 });

    const child = spawn('bash', [scriptPath], {
      detached: true,
      stdio: 'ignore',
    });
    child.unref();

    setTimeout(() => {
      app.quit();
    }, 200);

    return { ok: true };
  } catch (err) {
    console.error('Update install failed:', err);
    return {
      ok: false,
      error: err instanceof Error ? err.message : 'Erreur lors de la mise à jour',
    };
  }
});

app.whenReady().then(() => {
  createWindow();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow();
    }
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});
