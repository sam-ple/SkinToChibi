# SkinToChibi

**Your Skin. Your Chibi.**  
自分のスキンを、ミニキャラに。

Minecraftスキンから2.4頭身の3Dミニキャラ画像を作る、無料・ログイン不要のブラウザツールです。

## 機能
- 64×64 / 64×32 / 128×128 / 128×64 PNGスキンの読み込み、腕モデル自動判定と手動切替
- 2.4頭身固定、頭・胴体・左右の腕と脚をそれぞれ3軸で回転
- 6種類のポーズプリセット、視点・ズーム・配置調整
- 立体的なスキン外層、厚み、陰影の切替
- 透過・単色・円形背景、512 / 1024 / 2048 px の正方形PNG保存
- 日本語 / English、レスポンシブUI

スキンと出力画像はブラウザ内で処理し、サーバーへ送信しません。外部ライブラリ・API・バックエンドは不要です。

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

## Credit / License

SkinToChibi is an independent fan-made project, not affiliated with Mojang or Microsoft.

The WebGL rendering and skin normalization code is adapted from [BlockTuber](https://github.com/rikeigakaridev-crypto/blocktuber), originally developed by shin_rikeigakari (MIT License). The original copyright notice and license are retained in `LICENSE` and `js/renderer.js`. The editor interface and pose/export functionality are developed separately for SkinToChibi. The included sample skin is an original sample for this project.

MIT License. See [LICENSE](LICENSE).

## 初期版について

自由なポーズ編集ではパーツの交差や重なりが起きる場合があります。物理的な衝突制限はありません。スキン編集・アニメーション・ユーザー名からのスキン取得は含みません。

English: Create a 3D chibi profile picture from your Minecraft skin. Run the local HTTP server above, or deploy the static files to GitHub Pages. No account or image upload to a server is required.

### 検証状況

JavaScriptの構文検査は完了しています。作成環境ではChromiumのWebGLが利用できず、3D描画・PNG出力の実機確認は未完了です。公開前にMacのSafari / Chromeで、スキン読み込み・左右各パーツの回転・透過PNG出力・スマートフォン表示を確認してください。
