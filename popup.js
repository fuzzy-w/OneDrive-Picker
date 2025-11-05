// OneDrive Bulk Downloader - Popup Script

document.addEventListener('DOMContentLoaded', () => {
  loadSettings();

  // 設定保存ボタン
  document.getElementById('saveSettings').addEventListener('click', saveSettings);
});

// 設定を読み込む
function loadSettings() {
  chrome.storage.sync.get({
    downloadDelay: 500,
    autoRename: true
  }, (settings) => {
    document.getElementById('downloadDelay').value = settings.downloadDelay;
    document.getElementById('autoRename').checked = settings.autoRename;
  });
}

// 設定を保存する
function saveSettings() {
  const downloadDelay = parseInt(document.getElementById('downloadDelay').value);
  const autoRename = document.getElementById('autoRename').checked;

  // バリデーション
  if (isNaN(downloadDelay) || downloadDelay < 0 || downloadDelay > 5000) {
    showStatus('ダウンロード間隔は0〜5000の範囲で指定してください', 'error');
    return;
  }

  const settings = {
    downloadDelay: downloadDelay,
    autoRename: autoRename
  };

  chrome.storage.sync.set(settings, () => {
    showStatus('設定を保存しました', 'success');

    // 3秒後にステータスメッセージを非表示
    setTimeout(() => {
      hideStatus();
    }, 3000);
  });
}

// ステータスメッセージを表示
function showStatus(message, type) {
  const statusElement = document.getElementById('status');
  statusElement.textContent = message;
  statusElement.className = 'status ' + type;
}

// ステータスメッセージを非表示
function hideStatus() {
  const statusElement = document.getElementById('status');
  statusElement.className = 'status';
}
