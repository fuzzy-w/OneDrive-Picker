// OneDrive/SharePoint Bulk Downloader - Background Service Worker

// メッセージリスナー
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === 'downloadFiles') {
    downloadFiles(request.files)
      .then(() => {
        sendResponse({ success: true });
      })
      .catch((error) => {
        console.error('Download error:', error);
        sendResponse({ success: false, error: error.message });
      });
    return true; // 非同期レスポンスを示す
  }

  if (request.action === 'getSettings') {
    chrome.storage.sync.get(['downloadDelay', 'autoRename'], (settings) => {
      sendResponse(settings);
    });
    return true;
  }

  if (request.action === 'saveSettings') {
    chrome.storage.sync.set(request.settings, () => {
      sendResponse({ success: true });
    });
    return true;
  }
});

// ファイルをダウンロード
async function downloadFiles(files) {
  if (!files || files.length === 0) {
    throw new Error('No files to download');
  }

  // 設定を取得
  const settings = await chrome.storage.sync.get({
    downloadDelay: 500, // デフォルト: 500ms
    autoRename: true    // デフォルト: 自動リネーム有効
  });

  const delay = settings.downloadDelay;
  let successCount = 0;
  let failCount = 0;

  console.log(`Starting download of ${files.length} files with ${delay}ms delay`);

  for (let i = 0; i < files.length; i++) {
    const file = files[i];

    try {
      // ファイル名の重複を避けるため、必要に応じてリネーム
      let filename = file.name;
      if (settings.autoRename && files.filter(f => f.name === file.name).length > 1) {
        const ext = filename.lastIndexOf('.') > 0
          ? filename.substring(filename.lastIndexOf('.'))
          : '';
        const nameWithoutExt = ext
          ? filename.substring(0, filename.lastIndexOf('.'))
          : filename;
        filename = `${nameWithoutExt}_${i + 1}${ext}`;
      }

      // ダウンロードを開始
      await downloadFile(file.url, filename);
      successCount++;

      console.log(`Downloaded ${i + 1}/${files.length}: ${filename}`);

      // 次のダウンロードまで待機（最後のファイル以外）
      if (i < files.length - 1) {
        await sleep(delay);
      }
    } catch (error) {
      console.error(`Failed to download ${file.name}:`, error);
      failCount++;
    }
  }

  console.log(`Download complete: ${successCount} succeeded, ${failCount} failed`);

  // 通知を表示
  chrome.notifications.create({
    type: 'basic',
    iconUrl: 'icons/icon48.png',
    title: 'ダウンロード完了',
    message: `${successCount}個のファイルをダウンロードしました${failCount > 0 ? `（${failCount}個失敗）` : ''}`
  });
}

// 単一ファイルをダウンロード
function downloadFile(url, filename) {
  return new Promise((resolve, reject) => {
    chrome.downloads.download(
      {
        url: url,
        filename: filename,
        conflictAction: 'uniquify', // ファイル名が重複する場合は自動でリネーム
        saveAs: false // ダウンロードダイアログを表示しない
      },
      (downloadId) => {
        if (chrome.runtime.lastError) {
          reject(new Error(chrome.runtime.lastError.message));
          return;
        }

        if (downloadId === undefined) {
          reject(new Error('Download failed: no download ID returned'));
          return;
        }

        // ダウンロードの完了を監視
        const listener = (delta) => {
          if (delta.id === downloadId && delta.state) {
            if (delta.state.current === 'complete') {
              chrome.downloads.onChanged.removeListener(listener);
              resolve(downloadId);
            } else if (delta.state.current === 'interrupted') {
              chrome.downloads.onChanged.removeListener(listener);
              reject(new Error('Download interrupted'));
            }
          }
        };

        chrome.downloads.onChanged.addListener(listener);

        // タイムアウト処理（60秒）
        setTimeout(() => {
          chrome.downloads.onChanged.removeListener(listener);
          reject(new Error('Download timeout'));
        }, 60000);
      }
    );
  });
}

// スリープ関数
function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

// インストール時の処理
chrome.runtime.onInstalled.addListener((details) => {
  if (details.reason === 'install') {
    console.log('OneDrive Bulk Downloader installed');

    // デフォルト設定を保存
    chrome.storage.sync.set({
      downloadDelay: 500,
      autoRename: true
    });
  } else if (details.reason === 'update') {
    console.log('OneDrive Bulk Downloader updated');
  }
});
