# OneDrive Bulk Downloader

OneDrive for BusinessやSharePointから複数のファイルを個別に一括ダウンロードできるChrome拡張機能です。

## 特徴

- ✅ OneDrive for Business / SharePoint Onlineに対応
- ✅ 複数ファイルを個別にダウンロード（zipではなく、個別のファイルとして）
- ✅ ダウンロード間隔のカスタマイズ可能
- ✅ ファイル名の自動リネーム（重複回避）
- ✅ シンプルで使いやすいUI

## インストール方法

### 1. リポジトリをクローン

```bash
git clone https://github.com/yourusername/OneDrive-Picker.git
cd OneDrive-Picker
```

### 2. アイコンを準備

`icons` ディレクトリを作成し、以下のサイズのアイコン画像を配置してください：

```bash
mkdir icons
```

以下のサイズのPNG画像が必要です：
- `icons/icon16.png` (16x16px)
- `icons/icon48.png` (48x48px)
- `icons/icon128.png` (128x128px)

アイコンは以下のツールで作成できます：
- [Canva](https://www.canva.com/)
- [Figma](https://www.figma.com/)
- オンラインアイコンジェネレーター

または、以下のコマンドでプレースホルダーアイコンを生成できます（ImageMagickが必要）：

```bash
# ImageMagickを使用してプレースホルダーアイコンを生成
convert -size 16x16 xc:#0078d4 -gravity center -pointsize 10 -fill white -annotate +0+0 "↓" icons/icon16.png
convert -size 48x48 xc:#0078d4 -gravity center -pointsize 30 -fill white -annotate +0+0 "↓" icons/icon48.png
convert -size 128x128 xc:#0078d4 -gravity center -pointsize 80 -fill white -annotate +0+0 "↓" icons/icon128.png
```

### 3. Chrome拡張機能として読み込む

1. Chromeで `chrome://extensions/` を開く
2. 右上の「デベロッパーモード」をONにする
3. 「パッケージ化されていない拡張機能を読み込む」をクリック
4. このリポジトリのフォルダを選択

## 使い方

### 基本的な使い方

1. **OneDrive for Business または SharePoint Online にアクセス**
   - 例: `https://yourcompany.sharepoint.com/`
   - または: `https://yourcompany-my.sharepoint.com/`

2. **ファイルを選択**
   - ダウンロードしたいファイルにチェックを入れて選択
   - 複数ファイルを同時に選択可能
   - フォルダは除外されます（ファイルのみ対象）

3. **「一括ダウンロード」ボタンをクリック**
   - ページ上に表示される青い「一括ダウンロード」ボタンをクリック
   - 確認ダイアログで「OK」を選択

4. **ダウンロード開始**
   - 各ファイルが個別にダウンロードされます
   - ブラウザのデフォルトダウンロードフォルダに保存されます

### 設定のカスタマイズ

拡張機能のアイコンをクリックして設定パネルを開きます：

#### ダウンロード間隔
- 各ファイルのダウンロード間の待機時間（ミリ秒）
- デフォルト: 500ms
- 推奨範囲: 500-1000ms
- サーバー負荷を避けるため、0msは非推奨

#### 自動リネーム
- ONにすると、同名ファイルがある場合に自動的に番号を付加
- 例: `document.pdf` → `document_1.pdf`, `document_2.pdf`
- デフォルト: ON

## トラブルシューティング

### ダウンロードボタンが表示されない

1. **ページを再読み込み**
   - F5キーまたはブラウザの更新ボタンをクリック

2. **拡張機能が有効か確認**
   - `chrome://extensions/` で拡張機能が有効になっているか確認

3. **対応サイトか確認**
   - SharePoint Online (`*.sharepoint.com`)
   - OneDrive for Business (`*-my.sharepoint.com`)
   - Office 365 (`*.office.com`)

### ダウンロードが失敗する

1. **ダウンロード権限を確認**
   - SharePoint/OneDriveでファイルのダウンロード権限があるか確認

2. **ダウンロード間隔を調整**
   - 間隔を1000ms以上に設定してみる

3. **ブラウザコンソールを確認**
   - F12キーで開発者ツールを開き、エラーメッセージを確認

### 一部のファイルだけダウンロードされない

- **ファイル形式の制限**
  - 一部のファイル形式は組織のポリシーでダウンロードが制限されている場合があります

- **ファイルサイズ**
  - 非常に大きなファイルはタイムアウトする可能性があります

## 技術仕様

### 対応ブラウザ
- Google Chrome (Manifest V3対応)
- Microsoft Edge (Chromiumベース)
- その他Chromiumベースのブラウザ

### 権限
この拡張機能は以下の権限を使用します：
- `downloads`: ファイルのダウンロード
- `storage`: 設定の保存
- `activeTab`: 現在のタブへのアクセス
- `scripting`: コンテンツスクリプトの挿入
- SharePoint/OneDriveドメインへのアクセス

### ファイル構成

```
OneDrive-Picker/
├── manifest.json          # 拡張機能のマニフェスト
├── content.js             # OneDrive/SharePointページに挿入されるスクリプト
├── background.js          # バックグラウンドサービスワーカー
├── popup.html             # 設定パネルのHTML
├── popup.js               # 設定パネルのスクリプト
├── styles.css             # UIスタイル
├── icons/                 # アイコン画像
│   ├── icon16.png
│   ├── icon48.png
│   └── icon128.png
└── README.md              # このファイル
```

## セキュリティとプライバシー

- この拡張機能はファイルのダウンロードのみを行います
- ファイルの内容を読み取ったり、外部サーバーに送信したりすることはありません
- すべての処理はローカル（ブラウザ内）で完結します
- SharePoint/OneDriveの認証情報にアクセスすることはありません

## ライセンス

MIT License

## 貢献

バグ報告や機能リクエストは、GitHubのIssuesでお願いします。

プルリクエストも歓迎します！

## 既知の制限事項

- フォルダの一括ダウンロードには対応していません（ファイルのみ）
- OneDrive Personal（個人用）には対応していません（Business版のみ）
- SharePoint Serverのオンプレミス版には対応していません（Online版のみ）

## 更新履歴

### v1.0.0 (2025-11-05)
- 初回リリース
- OneDrive for Business / SharePoint Onlineに対応
- 複数ファイルの個別一括ダウンロード機能
- ダウンロード間隔のカスタマイズ
- 自動リネーム機能

## サポート

問題が発生した場合は、以下の情報を添えてIssueを作成してください：

1. 使用しているブラウザとバージョン
2. OneDrive/SharePointのURL（機密情報は削除）
3. エラーメッセージ（ブラウザコンソールから）
4. 再現手順

---

Made with ❤️ for productivity
