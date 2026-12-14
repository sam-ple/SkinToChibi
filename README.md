# SkinToChibi

v0.0.15

**Your Skin. Your Chibi.**  
自分のスキンを、ミニキャラに。

Minecraftスキンから2.4頭身の3Dミニキャラ画像や通常の4頭身のキャラクター画像を作る、無料・ログイン不要のブラウザツールです。プロフィール画像やYouTubeのサムネイル素材などに利用できます。

## 機能
- 64×64 / 64×32 / 128×128 / 128×64 PNGスキンの読み込み、腕モデル自動判定と手動切替
- 2.4頭身（初期値）・通常4頭身の切替、頭・胴体・左右の腕と脚をそれぞれ3軸で回転・位置調整（詳細設定）
- 60種類のポーズプリセット（実験版）、ポーズの左右反転、6種類の視点プリセット、視点・ズーム・配置調整（クリックでモデル中心を移動、ドラッグで回転、スクロールで拡大縮小、位置リセット）
- 立体的なスキン外層、厚み、陰影の切替
- 透過・単色・円形背景、カラーチャート（84色）・自由なカラーピッカー
- 正方形／円形プレビュー（出力は常に正方形）、小 512 / 中 1024（初期値）/ 大 2048 px のPNG保存
- 外周線とパーツ境界線を独立調整（白・黒・灰、0～10px、初期値0）
- ドロップシャドウ（なし・やわらかい、4方向、濃さ・距離・ぼかし）と足元の影（濃さ）を独立して設定、初期値OFF。足元の影はポーズに追従する2Dの簡易影。
- 画像コピー（PNG、選択した解像度と背景・輪郭線・影を反映）。HTTPSまたはlocalhost、対応ブラウザが必要です。貼り付け先によって透過が維持されない場合があります。
- 日本語 / English、レスポンシブUI

スキンと出力画像はブラウザ内で処理し、サーバーへ送信しません。外部ライブラリ・API・バックエンドは不要です。

## 利用上の注意 / Usage notes

ご自身が作成したスキン、または利用許可を得ているなど、使用する権利のあるスキン画像のみご使用ください。

生成した画像は、元のスキンの利用条件に従って、プロフィール画像やサムネイルなどにご使用ください。第三者の権利を侵害する利用は禁止します。

スキン画像および生成画像はブラウザ内で処理され、本ツールからサーバーへの送信・保存は行いません。

Please use only skin images you have the right to use, such as skins you created or have permission to use.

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

## Credit / License

SkinToChibi is an independent fan-made project, not affiliated with Mojang or Microsoft.

The WebGL rendering and skin normalization code is adapted from [BlockTuber](https://github.com/rikeigakaridev-crypto/blocktuber), originally developed by shin_rikeigakari (MIT License). The original copyright notice and license are retained in `LICENSE` and `js/renderer.js`. The editor interface and pose/export functionality are developed separately for SkinToChibi. The included sample skin is an original sample for this project.

MIT License. See [LICENSE](LICENSE).

## v0.0.3について

自由なポーズ編集ではパーツの交差や重なりが起きる場合があります。物理的な衝突制限はありません。位置調整は各パーツ個別で、胴体の回転は従来通り頭と腕にも連動します。プリセット選択・全体リセットで個別位置調整も初期化されます。スキン編集・アニメーション・ユーザー名からのスキン取得は含みません。

English: Create a 3D chibi profile picture from your Minecraft skin. Run the local HTTP server above, or deploy the static files to GitHub Pages. No account or image upload to a server is required.

### v0.0.3の変更点

- 背景色は84色のカラーチャートと任意の色を選べるカラーピッカーに変更。カラーコードは表示のみです。
- プレビュー上でクリックすると、モデルの基準中心がクリック位置へ移動します。5 CSS px以上の移動はドラッグとして扱います。タッチ操作も同じです。
- 位置リセットはカメラ角度と拡大率を保持し、モデル中心を画面中央へ戻します。縦位置スライダーの上限は、最大拡大時にも画面下端へ中心を移動できるよう170に拡張しました。
- 2.4頭身モデル・描画エンジン・各パーツの回転と移動・PNG出力サイズはv0.0.2のままです。

### 検証状況

v0.0.3: JavaScript構文検査、Chromiumでの編集UI操作（84色の選択・任意色・クリック位置移動・ドラッグ回転・ホイールズーム・位置リセット・英語切替・出力サイズ表示）を確認済み。検証環境の制約によりモジュールを一時的にインライン化してUIを検査しました。配布コードのWebGL描画・PNG出力・タッチ実機動作は未検証です。描画エンジンはv0.0.2と同一です。

### v0.0.4の変更点

- 外周線・パーツ境界線を独立して設定できます。色は白・黒・灰、太さは0～5（512px出力基準）です。0で無効、初期値は両方0です。
- 外周線は描画済みキャラクターのアルファマスクから生成します。パーツ境界線は深度テスト付きのIDマスクを使用し、見えている異なるパーツ間のみ描画します。同じパーツのスキン外層や模様は境界にしません。
- プレビューとPNG保存は同じ処理です。512 / 1024 / 2048px に合わせて線幅を比例調整します。画像端の外に出る線は切り取られます。
- 2.4頭身の形状、ポーズ、背景、カメラとクリック操作は維持しています。

### v0.0.4の検証状況

JavaScript構文検査、合成マスクを用いた輪郭処理の単体テスト（512 / 1024 / 2048px、線幅の比例、透明度、内部境界とIDの読み取り）、Chromium上での輪郭設定UI・リセット・英語表示を確認しました。検証環境はWebGLを利用できないため、実際の3DパーツID描画、PNG保存、操作中の描画速度は実機での確認が必要です。単体テストは Node.js 22 以降で `node tests/outline.test.mjs` を実行できます。

### v0.0.5の変更点

- 外周線・パーツ境界線ともに太さの調整範囲を0～10px（512px出力基準、1px刻み）に拡張しました。初期値は両方0px、色は白・黒・灰のままです。
- 最大設定時の外周線は512 / 1024 / 2048px出力でそれぞれ10 / 20 / 40pxです。描画・合成処理とその他の機能はv0.0.4から変更していません。
- 10px設定を含む合成マスクの単体テストを追加しました。実際のWebGL表示とPNG保存は実機確認が必要です。


## v0.0.6

- Experimental elbow and knee joints added as an optional feature.
- Joints are off by default, preserving the previous look.


## v0.0.7

- Fixed disconnected elbow/knee segments by clipping the original limb geometry at its midpoint, preserving its texture coordinates and dimensions.
- Unbent limbs use the original mesh even with joints enabled. Bent limbs retain the selected outer-layer rendering mode. Knees bend backward, elbows forward.
- Joint surfaces use neighboring skin colors; extreme bends can still show block-like creases or intersections.


## v0.0.8

- 20 original static pose presets (6 unchanged basic presets and 14 new poses using elbow/knee angles), grouped by purpose.
- Presets automatically enable joints when needed and reset prior joint angles and part offsets. The six original presets still disable joints. All pose values remain editable.
- Camera, background, outlines, export and renderer are unchanged from v0.0.7.
- Pose definitions live in `js/presets.js`. No official emote animation data is used.
- New pose angles are experimental and may need visual adjustment, particularly near the head or at large knee angles.
- Run `node tests/presets.test.mjs` (Node.js 22+) to validate preset ranges, reset behavior and the original presets.

- Verification: JavaScript syntax and preset, joint geometry, and outline unit tests passed. Browser navigation to the local test server was blocked in the test environment, so rendered appearance, UI interactions and PNG export remain to be checked on a real device.

## v0.0.9

- スキン設定に体型切替（2.4頭身／通常4頭身）を追加。初期値は2.4頭身。
- 体型切替時もポーズ・関節角度・パーツ位置・カメラ・背景・輪郭線を保持します。
- 両体型で同じスキンメッシュとUVを使用し、モデル寸法・関節位置・カメラ距離を体型に応じて計算します。
- 20種類のプリセットは既存の角度を共有します。体型によって見栄えは異なるため、必要に応じて調整してください。
- `node tests/body-types.test.mjs` で体型寸法と関節変換を検査できます。
- 検証：JavaScript構文検査、両体型の寸法・全20プリセットの変換行列・関節接続の単体テスト、従来の関節・輪郭線・プリセットテストは成功しました。ブラウザ実行は検証環境のアクセス制限により未確認です。実際の表示、操作、PNG保存は実機でご確認ください。

## v0.0.10

- スキン読み込み欄とフッターに日英の利用上の注意・画像処理に関する説明を追加。
- READMEにも同じ注意事項を記載。
- 背景は透過・単色・円形を維持。背景画像のアップロードは追加していません。
- 描画エンジン、関節、ポーズデータ、輪郭線、PNG出力処理は変更していません。


## v0.0.11 — ポーズ選別用実験版 / Pose selection experiment

- 既存20種類をそのまま残し、5カテゴリに40種類のオリジナル静止ポーズを追加（合計60種類・8カテゴリ、日英対応）。
- 関節は必要なプリセットだけ自動で有効化。既存の描画エンジンやUI、PNG出力は変更なし。
- 指の関節はないため、指差し・ハートなどは腕による近似ポーズです。両体型で見栄えを実機確認し、公開版で厳選する予定です。
- Added 40 original experimental static poses; preserved all 20 prior presets. Finger gestures are approximated by arm poses. Visual review is required on both body types.


## v0.0.12

Added independent drop and ground shadows (off by default) and PNG clipboard copy. Download and copy share one export compositor. Clipboard access requires a supported browser and secure context (HTTPS or localhost). Some destination apps may discard transparency.


## v0.0.13

- ドロップシャドウに「なし」「やわらかい」（濃さ30%、距離5px、ぼかし12px）「はっきり」（65%、8px、2px）のプリセットを追加。手動調整で数値が異なる場合はカスタム表示。
- 向きを右下（初期値）、左下、右上、左上から選択。従来の距離設定と同じく512px基準で各軸の移動量を指定します。
- プリセット選択は影の向きや足元の影を変更しません。なしを選ぶとドロップシャドウのみOFFになり、手動設定値は保持します。影全体のリセットは両方の影をOFFに戻します。
- プレビュー・PNG・画像コピーに同じ影の合成処理を使用。既存の60ポーズと3D描画は変更なし。
- Drop shadow presets (None, Soft, Crisp), four diagonal directions and manual adjustment; ground shadow is unchanged.
- 検証：JavaScript構文と全5本の単体テスト（影の4方向・3解像度を含む）は成功。ChromiumのローカルHTTPアクセスが制限されたため、ブラウザの実描画・操作・コピーは未確認です。


## v0.0.14

- 選択肢を常時表示するボタン式UIに変更：言語、腕モデル、体型、プレビュー形状、ライティング、背景、出力サイズ、影の向き。選択中の項目を強調表示します。
- ドロップシャドウのプリセットを「なし」「やわらかい」に整理。濃さ・距離・ぼかしの手動調整、カスタム表示、4方向、足元の影は維持。
- Replaced dropdowns with visible choice buttons and simplified drop shadow presets to None and Soft. Manual shadow adjustments and all 60 poses remain available.

## v0.0.15

- プレビュー下に正面・斜め・背面・右側面・左側面・真上の視点ボタンを追加。ズーム、位置、ポーズ、外観は維持。自由回転やスライダーと選択表示は連動します。
- ポーズの左右反転：腕と脚の左右を入れ替え、全パーツの回転・位置と肘・膝を鏡映します。スキンのテクスチャ自体は反転しません。もう一度押すと元のポーズに戻ります。
- View shortcuts and pose mirroring (not texture mirroring). All 60 presets and existing export features are retained.
- `node tests/pose-tools.test.mjs` で視点と左右反転の変換を検査できます。

- 検証：JavaScript構文、全6本の単体テストは成功。Chromiumでのページアクセスは管理者ポリシーにより拒否されたため、実際のUI・3D描画・PNG保存・コピーは未検証です。
