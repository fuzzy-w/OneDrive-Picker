#!/usr/bin/env python3
"""
シンプルなアイコン画像を生成するスクリプト
PIL/Pillowが必要です: pip install Pillow
"""

try:
    from PIL import Image, ImageDraw, ImageFont
except ImportError:
    print("Error: Pillow library is not installed.")
    print("Please install it with: pip install Pillow")
    exit(1)

def create_icon(size, filename):
    """
    ダウンロードアイコンを生成
    """
    # 青い背景の画像を作成
    img = Image.new('RGB', (size, size), color='#0078d4')
    draw = ImageDraw.Draw(img)

    # 白い下向き矢印を描画
    arrow_color = 'white'

    # 矢印のサイズを計算
    padding = size // 4
    arrow_width = size - (padding * 2)
    arrow_height = size - (padding * 2)

    # 矢印の頂点を計算
    center_x = size // 2
    top_y = padding
    bottom_y = size - padding

    # 矢印の軸（縦棒）
    shaft_width = max(2, size // 8)
    shaft_left = center_x - shaft_width // 2
    shaft_right = center_x + shaft_width // 2
    shaft_bottom = bottom_y - arrow_width // 3

    draw.rectangle(
        [shaft_left, top_y, shaft_right, shaft_bottom],
        fill=arrow_color
    )

    # 矢印の先端（三角形）
    arrow_head_width = max(4, size // 3)
    points = [
        (center_x - arrow_head_width, shaft_bottom),  # 左上
        (center_x + arrow_head_width, shaft_bottom),  # 右上
        (center_x, bottom_y)                           # 下中央
    ]
    draw.polygon(points, fill=arrow_color)

    # 保存
    img.save(filename, 'PNG')
    print(f"Created: {filename} ({size}x{size})")

def main():
    """
    3つのサイズのアイコンを生成
    """
    create_icon(16, 'icons/icon16.png')
    create_icon(48, 'icons/icon48.png')
    create_icon(128, 'icons/icon128.png')
    print("\nAll icons created successfully!")
    print("You can now load the extension in Chrome.")

if __name__ == '__main__':
    main()
