# アイコンの準備

この拡張機能を使用するには、以下のサイズのアイコン画像（PNG形式）が必要です：

- `icon16.png` (16x16ピクセル)
- `icon48.png` (48x48ピクセル)
- `icon128.png` (128x128ピクセル)

## アイコンの作成方法

### オプション1: オンラインツールを使用

1. [Canva](https://www.canva.com/) や [Figma](https://www.figma.com/) などのデザインツールを使用
2. ダウンロード矢印のアイコンを作成（青い背景に白い下向き矢印など）
3. 各サイズでエクスポート

### オプション2: ImageMagickを使用（コマンドライン）

ImageMagickがインストールされている場合：

```bash
# プレースホルダーアイコンを生成
convert -size 16x16 xc:#0078d4 -gravity center -pointsize 10 -fill white -annotate +0+0 "↓" icon16.png
convert -size 48x48 xc:#0078d4 -gravity center -pointsize 30 -fill white -annotate +0+0 "↓" icon48.png
convert -size 128x128 xc:#0078d4 -gravity center -pointsize 80 -fill white -annotate +0+0 "↓" icon128.png
```

### オプション3: 無料アイコンサイトを使用

以下のサイトから無料のダウンロードアイコンを入手：
- [Icons8](https://icons8.com/)
- [Flaticon](https://www.flaticon.com/)
- [Material Icons](https://material.io/resources/icons/)

## デザインガイドライン

- **カラー**: Microsoft OneDriveのブランドカラー (#0078d4) を推奨
- **シンボル**: 下向き矢印やダウンロードアイコンを使用
- **スタイル**: シンプルでわかりやすいデザイン
- **背景**: 透明または青色の背景
