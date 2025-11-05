// OneDrive/SharePoint Bulk Downloader - Content Script

class OneDriveBulkDownloader {
  constructor() {
    this.selectedFiles = [];
    this.init();
  }

  init() {
    console.log('OneDrive Bulk Downloader initialized');
    this.injectDownloadButton();
    this.observeSelectionChanges();
  }

  // ダウンロードボタンをUIに追加
  injectDownloadButton() {
    console.log('[DEBUG] Injecting download button...');

    // 既にボタンが存在する場合は削除
    const existingButton = document.getElementById('bulk-download-btn');
    if (existingButton) {
      existingButton.remove();
      console.log('[DEBUG] Removed existing button');
    }

    // ダウンロードボタンを作成
    const button = document.createElement('button');
    button.id = 'bulk-download-btn';
    button.className = 'bulk-download-button';
    button.innerHTML = `
      <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
        <path d="M8 12L3 7h3V1h4v6h3l-5 5z"/>
        <path d="M14 14H2v-2h12v2z"/>
      </svg>
      <span>一括ダウンロード</span>
    `;
    button.title = '選択したファイルを個別にダウンロード';
    button.style.display = 'none';

    button.addEventListener('click', () => this.downloadSelectedFiles());

    // ボタンを配置（SharePoint/OneDriveのツールバーに追加を試みる）
    const toolbar = this.findToolbar();
    if (toolbar) {
      console.log('[DEBUG] Toolbar found, appending button to toolbar');
      toolbar.appendChild(button);
    } else {
      // ツールバーが見つからない場合は画面右下に固定表示
      console.log('[DEBUG] Toolbar not found, placing button at bottom-right');
      button.style.position = 'fixed';
      button.style.bottom = '20px';
      button.style.right = '20px';
      button.style.zIndex = '10000';
      document.body.appendChild(button);
    }

    this.downloadButton = button;
    console.log('[DEBUG] Button injected:', button);
  }

  // ツールバーを見つける
  findToolbar() {
    // SharePoint Onlineのツールバーのセレクタ
    const selectors = [
      '[data-automationid="CommandBar"]',
      '[role="toolbar"]',
      '.ms-CommandBar',
      '#O365_MainLink_NavMenu'
    ];

    for (const selector of selectors) {
      const toolbar = document.querySelector(selector);
      if (toolbar) {
        return toolbar;
      }
    }
    return null;
  }

  // 選択の変更を監視
  observeSelectionChanges() {
    // 定期的に選択状態をチェック
    setInterval(() => {
      this.updateSelectedFiles();
    }, 500);

    // DOMの変更を監視
    const observer = new MutationObserver(() => {
      this.updateSelectedFiles();
    });

    observer.observe(document.body, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ['class', 'aria-selected', 'data-selection-toggle']
    });
  }

  // 選択されたファイルを更新
  updateSelectedFiles() {
    const files = this.getSelectedFiles();

    console.log('[DEBUG] Found', files.length, 'selected files');

    if (files.length > 0 && files.length !== this.selectedFiles.length) {
      this.selectedFiles = files;
      console.log('[DEBUG] Showing download button for', files.length, 'files');
      if (this.downloadButton) {
        this.downloadButton.style.display = 'flex';
        const countSpan = this.downloadButton.querySelector('.count');
        if (countSpan) {
          countSpan.textContent = files.length;
        } else {
          const span = document.createElement('span');
          span.className = 'count';
          span.textContent = files.length;
          this.downloadButton.appendChild(span);
        }
      }
    } else if (files.length === 0 && this.selectedFiles.length > 0) {
      console.log('[DEBUG] Hiding download button (no files selected)');
      this.selectedFiles = [];
      if (this.downloadButton) {
        this.downloadButton.style.display = 'none';
      }
    }
  }

  // 選択されたファイルを取得
  getSelectedFiles() {
    const files = [];

    // SharePoint/OneDriveの選択されたアイテムを探す
    const selectedItems = document.querySelectorAll(
      '[data-selection-toggle="true"], ' +
      '[aria-selected="true"][role="row"], ' +
      '[data-is-selected="true"], ' +
      '.ms-DetailsRow.is-selected, ' +
      '[class*="selected"][data-automationid*="DetailsRow"]'
    );

    console.log('[DEBUG] getSelectedFiles: found', selectedItems.length, 'selected items');

    selectedItems.forEach((item, index) => {
      try {
        // ファイル名を取得
        let fileName = this.getFileName(item);
        console.log(`[DEBUG] Item ${index}: fileName="${fileName}"`);

        // フォルダは除外
        if (this.isFolder(item)) {
          console.log(`[DEBUG] Item ${index}: Skipping (folder)`);
          return;
        }

        // ダウンロードリンクを取得
        let downloadUrl = this.getDownloadUrl(item);
        console.log(`[DEBUG] Item ${index}: downloadUrl="${downloadUrl}"`);

        if (fileName && downloadUrl) {
          files.push({
            name: fileName,
            url: downloadUrl,
            element: item
          });
          console.log(`[DEBUG] Item ${index}: Added to download list`);
        } else {
          console.log(`[DEBUG] Item ${index}: Skipped (missing fileName or downloadUrl)`);
        }
      } catch (error) {
        console.error(`[DEBUG] Error processing item ${index}:`, error);
      }
    });

    console.log('[DEBUG] getSelectedFiles: returning', files.length, 'files');
    return files;
  }

  // ファイル名を取得
  getFileName(element) {
    // 複数のセレクタでファイル名を探す
    const nameSelectors = [
      '[data-automationid="FieldValue-name"] a',
      '[role="gridcell"] a[draggable="true"]',
      '.ms-List-cell a',
      '[data-automationid="Item-name"]',
      'a.ms-Link'
    ];

    for (const selector of nameSelectors) {
      const nameElement = element.querySelector(selector);
      if (nameElement) {
        const name = nameElement.textContent.trim() || nameElement.getAttribute('aria-label');
        console.log(`[DEBUG] getFileName: Found via "${selector}": "${name}"`);
        return name;
      }
    }

    // aria-labelから取得を試みる
    const ariaLabel = element.getAttribute('aria-label');
    if (ariaLabel) {
      console.log(`[DEBUG] getFileName: Trying aria-label: "${ariaLabel}"`);
      // "ファイル名.txt, Modified..." のようなフォーマットから抽出
      const match = ariaLabel.match(/^([^,]+)/);
      if (match) {
        const name = match[1].trim();
        console.log(`[DEBUG] getFileName: Extracted from aria-label: "${name}"`);
        return name;
      }
    }

    console.log('[DEBUG] getFileName: Could not find file name');
    return null;
  }

  // フォルダかどうかを判定
  isFolder(element) {
    const folderIndicators = [
      '[data-icon-name="Folder"]',
      '[data-icon-name="FolderHorizontal"]',
      'i[role="presentation"][data-icon-name*="Folder"]'
    ];

    for (const selector of folderIndicators) {
      if (element.querySelector(selector)) {
        return true;
      }
    }

    // aria-labelでチェック
    const ariaLabel = element.getAttribute('aria-label');
    if (ariaLabel && (ariaLabel.includes('フォルダー') || ariaLabel.includes('Folder'))) {
      return true;
    }

    return false;
  }

  // ダウンロードURLを取得
  getDownloadUrl(element) {
    // リンク要素を探す
    const link = element.querySelector('a[draggable="true"]');
    if (link) {
      const href = link.getAttribute('href');
      if (href) {
        // SharePointの相対URLを絶対URLに変換
        let absoluteUrl = href;
        if (href.startsWith('/')) {
          absoluteUrl = window.location.origin + href;
        }

        // ダウンロード用URLに変換
        return this.convertToDirectDownloadUrl(absoluteUrl);
      }
    }

    return null;
  }

  // 直接ダウンロードURLに変換
  convertToDirectDownloadUrl(url) {
    try {
      const urlObj = new URL(url);

      // SharePointの場合
      if (urlObj.hostname.includes('sharepoint.com')) {
        // ?id=パラメータがある場合
        const fileId = urlObj.searchParams.get('id');
        if (fileId) {
          // /_layouts/15/download.aspx を使用
          return `${urlObj.origin}/_layouts/15/download.aspx?SourceUrl=${encodeURIComponent(fileId)}`;
        }
      }

      // OneDriveの場合
      if (urlObj.hostname.includes('onedrive.live.com') || urlObj.hostname.includes('-my.sharepoint.com')) {
        // download=1パラメータを追加
        urlObj.searchParams.set('download', '1');
        return urlObj.toString();
      }

      // デフォルトでdownloadパラメータを追加
      urlObj.searchParams.set('download', '1');
      return urlObj.toString();
    } catch (error) {
      console.error('Error converting URL:', error);
      return url;
    }
  }

  // 選択されたファイルをダウンロード
  async downloadSelectedFiles() {
    if (this.selectedFiles.length === 0) {
      alert('ファイルが選択されていません');
      return;
    }

    const confirmed = confirm(
      `${this.selectedFiles.length}個のファイルを個別にダウンロードします。よろしいですか？`
    );

    if (!confirmed) {
      return;
    }

    // background scriptにメッセージを送信
    try {
      const files = this.selectedFiles.map(f => ({
        name: f.name,
        url: f.url
      }));

      chrome.runtime.sendMessage({
        action: 'downloadFiles',
        files: files
      }, (response) => {
        if (response && response.success) {
          alert(`${files.length}個のファイルのダウンロードを開始しました`);
        } else {
          alert('ダウンロードの開始に失敗しました');
        }
      });
    } catch (error) {
      console.error('Error sending download message:', error);
      alert('ダウンロードの開始に失敗しました: ' + error.message);
    }
  }
}

// ページ読み込み時に初期化
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', () => {
    new OneDriveBulkDownloader();
  });
} else {
  new OneDriveBulkDownloader();
}
