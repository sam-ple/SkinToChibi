# SkinToChibi

v0.0.17

**Your Skin. Your Chibi.**  
自分のスキンを、ミニキャラに。

Minecraftスキンから2.4頭身の3Dミニキャラ画像や通常の4頭身のキャラクター画像を作る、無料・広告なし・ログイン不要・透かしなしのブラウザツールです。プロフィール画像やYouTubeのサムネイル素材などに利用できます。

## 機能
- 64×64 / 64×32 / 128×128 / 128×64 PNGスキンの読み込み、腕モデル自動判定と手動切替
- 2.4頭身（初期値）・通常4頭身の切替、頭・胴体・左右の腕と脚をそれぞれ3軸で回転・位置調整（詳細設定）
- 60種類のポーズプリセット（実験版）、オプションの肘・膝の関節（0～135°）、ポーズの左右反転、6種類の視点プリセット、視点・ズーム・配置調整（クリックでモデル中心を移動、ドラッグで回転、スクロールで拡大縮小、位置リセット）
- 立体的なスキン外層、厚み、陰影の切替
- 透過・単色・円形背景、カラーチャート（84色）・自由なカラーピッカー
- 正方形／円形プレビュー（通常のPNG保存は正方形）、小 512 / 中 1024（初期値）/ 大 2048 px のPNG保存
- 外周線とパーツ境界線を独立調整（白・黒・灰、0～10px、初期値0）
- ドロップシャドウ（なし・やわらかい、4方向、濃さ・距離・ぼかし）と足元の影（濃さ）を独立して設定、初期値OFF。足元の影はポーズに追従する2Dの簡易影。
- 画像コピー（PNG、選択した解像度と背景・輪郭線・影を反映）。HTTPSまたはlocalhost、対応ブラウザが必要です。貼り付け先によって透過が維持されない場合があります。透過背景の場合はコピー時のみ透明な余白を削除できます（任意・初期値OFF）。輪郭線や影の半透明部分を含む範囲で切り抜き、拡大縮小は行いません。PNG保存は従来どおり正方形です。
- 日本語 / English、レスポンシブUI

スキンと出力画像はブラウザ内で処理し、サーバーへ送信しません。外部ライブラリ・API・バックエンドは不要です。

自由なポーズ編集ではパーツの重なりや分離が可能です。関節を大きく曲げると角張りや交差が発生する場合があります。プリセットは実験段階です。

## 利用上の注意 / Usage notes

**ご自身が作成したスキン、または利用許可を得ているなど、使用する権利のあるスキン画像のみご使用ください。**

生成した画像は、元のスキンの利用条件に従って、プロフィール画像やサムネイルなどにご使用ください。第三者の権利を侵害する利用は禁止します。

スキン画像および生成画像はブラウザ内で処理され、本ツールからサーバーへの送信・保存は行いません。

**Please use only skin images you have the right to use, such as skins you created or have permission to use.**

You may use generated images for profile pictures, thumbnails, and other purposes, subject to the usage terms of the original skin. Do not infringe upon the rights of others.

Skin images and generated images are processed locally in your browser. This tool does not upload or store them on a server.

プログラムのMITライセンスは、読み込むスキンや生成画像に含まれる第三者の素材の利用許可を与えるものではありません。

The software’s MIT license does not grant permission to use third-party skins or other third-party content in generated images.

## ローカル開発

```sh
cd SkinToChibi
python3 -m http.server 8000
```

`http://localhost:8000/` を開いてください。ES modules を使用しているため、HTMLを直接ファイルとして開くのではなくローカルHTTPサーバーで起動します。

## GitHub Pages

1. GitHubで新規Publicリポジトリ `SkinToChibi` を作成（README等の初期生成は不要）。
2. このフォルダ内のファイルをルートに配置して `main` へpush。
3. Settings → Pages → Build and deployment → Deploy from a branch → `main` / `(root)` → Save。

静的ファイルなので、他の静的ホスティングでも利用できます。

## 運営・お問い合わせ / Maintainer & contact

- 運営・開発 / Developed and maintained by: くろかど / Crocado ([GitHub @sam-ple](https://github.com/sam-ple))
- お問い合わせ / Contact: [X (@96ru)](https://x.com/96ru)

## Credit / License

Minecraftの非公式ファンメイドツールです。MojangおよびMicrosoftによる承認を受けたものではなく、両社とは関係ありません。

SkinToChibi is an independent fan-made tool for Minecraft, not approved by or affiliated with Mojang or Microsoft.

The WebGL rendering and skin normalization code is adapted from [BlockTuber](https://github.com/rikeigakaridev-crypto/blocktuber), originally developed by shin_rikeigakari (MIT License). The original copyright notice and license are retained in `LICENSE` and `js/renderer.js`. The editor interface and pose/export functionality are developed separately for SkinToChibi. The included sample skin is an original sample for this project.

MIT License. See [LICENSE](LICENSE).

## 開発資料 / Development

- [開発履歴・検証記録](docs/DEVELOPMENT.md)
- [技術検討メモ](docs/TECHNICAL-NOTES.md)
