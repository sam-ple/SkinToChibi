# 開発履歴・検証記録 / Development history

過去の変更内容・当時の検証結果を保存しています。現行仕様は [README](../README.md) を参照してください。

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

## v0.0.16（2026-12-14）

- 透過背景の場合だけ、画像コピー時の余白削除を任意で有効にできる（初期値OFF）。合成後の非ゼロアルファ画素の外接矩形を使用し、輪郭線・薄い影も保持。リサイズなし。空画像・全面に画素がある画像は元のサイズを維持する。
- PNG保存・通常コピー・3Dプレビューは従来どおり。単色・円形背景では余白削除は適用しない。
- READMEを現行仕様中心に整理し、過去の変更内容・検証結果は本ファイルに移動。ユーザー名取得の検討結果は `TECHNICAL-NOTES.md` に記録。外部API連携は未実装。
- 検証：Node.js v22.16.0で全JSの構文検査と全7本の単体テスト（body-types, joints, outline, pose-tools, presets, shadow, trim）に成功。新規テストは3解像度、薄い半透明画素、空画像・全画面・1画素、切り抜き座標を検証。Canvasの切り抜き呼び出しはモックで検査した。ブラウザ上の実描画、クリップボード、Canvaへの貼り付け、モバイルUIは今回未検証。

## v0.0.17（2026-12-14）

- 最新GitHub main（`98ddce996589ddcc01b541df52e50b7e19e26b53`）を基準に、フッターとREADMEへ運営・開発者「くろかど / Crocado」、GitHub（@sam-ple）、お問い合わせ先（X @96ru）を日英で追加。メールアドレスは公開しない。外部リンクは利用者の操作で開く通常のリンクのみ。
- スキン読み込み直下の既存の利用権に関する注意文をマゼンタ（#C02668）、太字（700）、12pxに変更。日英で共通のスタイルを使用。READMEは日英とも太字で強調。確認操作は追加しない。
- Mojang / Microsoftによる承認を受けていない非公式ツールである旨を日英で明確化。元のMITライセンス・BlockTuberへのクレジット・`.nojekyll` は維持。描画、ポーズ、画像処理、保存・コピー、プライバシー方針は変更なし。
- 検証：Node.js v22.16.0で全JSの構文検査と既存7本の単体テストに成功。HTMLの翻訳キー・外部リンク・README・強調スタイルを静的検査し、白背景に対する文字色のコントラスト比は約5.65:1。Chromiumの実行はGPU初期化エラーとタイムアウトにより未確認。実機の表示・言語切替・リンク先の受信設定・Minecraft利用ガイドラインへの適合性は未確認。

## v0.0.18（2026-12-14）

- ポーズ欄に「ポーズを保存」「ポーズを読み込む」を追加。任意の名前を付けて `SkinToChibi-pose.json` として保存し、読み込みで現在の編集ポーズのみ置き換える。プリセットの自動追加・サーバーへの送信は行わない。
- `js/pose-file.js` に独立したJSON形式（`format: SkinToChibi-pose`, `version: 1`）を追加。6パーツの回転（-180～180度）、位置（-12～12モデル単位）、肘・膝（0～135度、ON/OFFを含む）、任意の名前のみ保存。スキン、体型、腕モデル、カメラ、外観、利用者IDは含めない。体型が違うと見た目も異なる場合がある。
- 最大16 KiB、UTF-8、キー・型・有限数・範囲・バージョンを検証。形式不正・余計なキー・範囲外のデータは適用前に拒否。JSONとして解析するのみでコードは実行しない。日英のUI・エラー表示に対応。
- READMEに共有方法と投稿の採用条件（自作ポーズ、収録・改変・MITでの再配布の許可、希望者へのクレジット、運営者の審査）を記載。自動投稿やオンライン共有機能は未実装。
- 検証：Node.js v22.16.0で全JS構文検査・全8本の単体テストに成功。新規テストは60プリセット＋各左右反転の計120状態の往復、境界値、関節OFF時の値保持、任意名、形式・型・範囲・容量・余計なキー・プロトタイプ汚染を試みる入力の拒否を検査。HTMLの新規IDと日英翻訳キーを静的検査。Chromiumのブラウザテストは `ERR_BLOCKED_BY_ADMINISTRATOR` によりページを開けず、実際のファイル保存・選択・適用・描画・モバイルUIは未確認。

## v0.0.19（2026-12-14）

- ポーズJSONの保存ファイル名を `SkinToChibi-pose-YYYYMMDD-HHMMSS.json` に変更。端末のローカル日時を使用し、日付・時刻はゼロ埋め。ポーズ名は既存どおりJSON内のみ。UI、JSON形式v1、読み込み処理、描画処理は変更なし。同一秒の複数保存ではファイル名が同じになる場合がある。
- 検証：Node.js v22.16.0で全JS構文検査・全8本の単体テスト成功。日時のゼロ埋め、年境界、既存JSONスキーマ維持を確認。Asia/Tokyo と America/Los_Angeles の両タイムゾーンでもポーズファイルテスト成功。ブラウザでの実際のダウンロード操作は未検証。

## v0.0.20（2026-12-15）

- スキン紹介画像βの初期試作を追加。既存描画エンジンを利用した固定レイアウト、PNG保存・コピー、ページ間ナビゲーションを実装。ユーザーの公開サイトで試作画像の表示を確認。

## v0.0.21（2026-12-15）

- 通常ページ・紹介ページの腕モデルをワイド/スリムの手動2択に変更（初期値ワイド、読み込み時の自動選択なし）。ライティング初期値はフラット、陰影ありも維持。
- 紹介ページは4頭身固定、左メイン＋右縦3カット。各カットで6視点（正面、斜め、背面、右側面、左側面、真上）と60ポーズを独立選択。初期値は斜め/正面/背面/右側面、基本ポーズ。各カットの設定以外は共通。
- 輪郭線と影の既存UIを `effects-controls.js` に共通化。紹介ページでは白外周線3px・やわらかい影が初期値。リセットはOFF。日英辞書も共通化し、ナビゲーションの翻訳に対応。背景色はパネルに反映、画像内のSkinToChibi文字を削除。
- WebGLコンテキストを1つに削減し順次描画。選択した解像度で合成、透明画素の範囲を検出し各枠へ縦横比を維持して収める。再描画中の保存・コピーを無効にし、連続変更をまとめて描画。既存レンダラー・ライセンス・Cloudflare設定は変更なし。
- 検証：全JS構文検査、既存8本＋新規レイアウト単体テスト成功。Chromiumでの実動作検査は `ERR_BLOCKED_BY_ADMINISTRATOR` により未実施。描画の見た目、処理負荷、実際のPNG保存・クリップボード、スマートフォン表示は要実機確認。

### テスト実行 / Run tests

Node.js 22以降で、リポジトリのルートから実行：

```sh
for f in js/*.js; do node --check "$f" || exit 1; done
for f in tests/*.test.mjs; do node "$f" || exit 1; done
```


## v0.0.22（2026-12-15）
- 紹介ページに2/3/4カット切替（初期値4）。4枠の状態は保持し、必要な枠だけ表示・描画。2カットは均等幅、3/4カットは左65%。
- 紹介ページの白い外周線初期値3→6px（512px基準）。通常ページの初期値は変更なし。
- 両ページで端末の画像共有、PNG保存＋X投稿画面、ページURL共有を追加。X APIや画像のサーバー保存はなし。
- 固定OGP、Xカード、canonical、favicon。OGPは同梱サンプルを使用した説明用イラスト。
- ブラウザ検証はローカルアクセス制限のため未完了。実機で描画・PNG・共有を確認すること。

## v0.0.23（2026-12-15）
- 通常ページにもβ版表示（ヘッダー下のナビと導入部、日英対応）。頭身表示は維持。
- Xへの画像付き投稿を専用ダイアログに変更。PNGコピー/保存と、投稿文・URL入りの投稿画面の起動を独立したユーザー操作に分離。画像は手動で貼り付けまたは添付。端末共有機能は別ボタンに維持し、投稿の完了は保証しない。X API・サーバー送信なし。
- 検証：全JS構文検査・単体テスト、両HTMLの共有UIのID/翻訳キーを検査。実際のXアプリ、ブラウザでのクリップボード・共有操作は未検証。

## v0.0.24（2026-12-15）
- 両ページにJava版ユーザー名からの任意のスキン取得を追加。共通の `js/skin-input.js` を利用し、外部通信は取得時のみ。日英の注意文・入力エラー・取得状態・MCHeadsクレジットを追加。PNG読み込みと従来の腕モデル手動設定を維持。
- 取得失敗時は以前の画像を維持。実サービスとの通信は検証環境のDNS制限で未確認。

- 検証：全11本の単体テスト（取得処理はモック応答）とJS構文検査に成功。Chromiumでのローカルページ表示は管理ポリシーにより拒否され、実描画・実通信は未検証。

## v0.0.25（2026-12-15）
- `terms.html`・`privacy.html` を追加。日英の静的本文と既存言語設定を使う `js/legal.js`、両編集ページのフッターリンクを追加。JavaScriptなしでも両言語の本文を閲覧可能。
- クレジット、MIT、Minecraft非公式表示を維持。外部通信、Cloudflare、LocalStorage、共有、素材の権利、β版の注意を記載。描画・取得・共有の処理とCloudflare設定は変更なし。
- 問い合わせは既存のXのみ。Minecraft公式ガイドラインの連絡方法要件に適合するか未確認。公開前に連絡手段・Cloudflareのログ/解析設定・法的文面を確認すること。


## v0.1.0（2026-12-15）
- 提供されたGitHub mainのスナップショット（`9afa5df255429353c1c3f68a4d11e3764e351949`、v0.0.25）を基準に更新。両編集ページ・規約ページ・READMEをv0.1.0へ。β表記は維持。
- 2層目の厚みの初期値を両ページで0にし、0～6を指定可能にした。紹介ページにも全カット共通の厚み調整を追加。0は模様を残した平面外層（深度競合防止の微小な0.02モデル単位の間隔）とし、正の値は従来のボクセル立体化を使用。通常ページの2層目非表示と立体化OFFは従来どおり。
- `thick || 3` によって0が3に置き換わる問題を解消。英語訳の空文字列がキー名として表示される問題を修正。PNGのIHDRを読み取り、対応寸法以外をデコード前に拒否（ローカルPNGとMCHeads取得の共通処理）。
- READMEにCloudflare Workersの現行公開手順を追加。規約本文・OGP・ライセンス・共有処理・公開設定は維持。
- 検証：全12本のNode.js単体テスト・JS構文検査、HTMLリンク・バージョン整合性、ZIP整合性。ブラウザによる実描画の検証は管理ポリシーによるナビゲーション拒否（ERR_BLOCKED_BY_ADMINISTRATOR）で未実施。実機の0厚表示、PNG出力、MCHeads実通信、X共有は要確認。


## v0.1.1（2026-12-15）
- 両編集ページのプレビューをライブ表示と設定に分離。幅780px以下かつ高さ480px以上でライブプレビューをsticky表示し、設定・共有・フッターは通常のページスクロールを維持。ヘッダーと導入文はスクロールで画面外へ。高さの短い画面では従来レイアウト。
- モバイル時は既存のコピー・PNG保存ボタンとステータスをライブ表示の下へ移動。画面幅を戻した際は元の位置へ復元。拡大・縮小ボタンは日英対応。svhを利用してブラウザバーの変化による表示サイズの揺れを抑制。
- 描画エンジン・コピー・共有・OGP・Cloudflare設定は変更なし。
- 検証：既存12本＋モバイルUIの単体テスト、JS構文検査、HTMLの構造・ID・バージョン確認。実ブラウザ検証はローカルナビゲーションが管理ポリシーで拒否され未実施。iPhone実機で固定位置、拡大、キーボード表示、横向き、出力を確認すること。


## v0.1.2（2026-12-15）
- X投稿文・端末共有文を「作成メッセージ→ページURL→空行→#SkinToChibi」の日英共通構成に変更。X Web IntentではURLを本文に含め、別パラメータで重複させない。
- スマホ固定プレビューに端末共有メニューとX画像付き投稿のボタンを移動し、コピー/保存と合わせて2行に配置。PC幅・短い画面に戻すと元の位置へ復元。
- プレビュー上のピンチアウト/インで既存の拡大/縮小表示を切替。2段階の表示サイズのみ変更し、ポーズ、カメラ、出力画像は変更しない。複数指操作中は通常ページのドラッグ/タップを抑止し、指がすべて離れるまで抑止を継続。
- 共有方法・コピー処理・描画エンジン・OGP・Cloudflare設定は維持。
- 検証：Node.js単体テストとJS構文検査、ZIP整合性。実機でのピンチ・固定配置・X投稿文の表示は未検証。

## v0.1.3（2026-12-15）

- モバイルのプレビュー枠の拡大・縮小ボタンおよび2段階切替を廃止。固定プレビューと4つの出力ボタンは維持。
- 通常ページは2本指の距離の比率によりカメラの拡大率を15〜140の範囲で連続調整。モデルの基準中心位置を保持し、カメラ設定と画像出力に反映。複数指操作後は全指が離れるまでタップ・回転を抑止。
- スキン紹介ページは固定レイアウト・自動フィットのまま。ピンチによる構図の変更は行わない。

- 検証：全14本のNode.js単体テスト、JS構文検査、ZIP整合性検査。Chromiumでの実描画・タッチ検証はローカルアクセスが管理ポリシーで拒否されたため未実施。iPhoneで実際のピンチ操作を確認すること。

## v0.1.4（2026-12-15）

- モバイルのプレビュー枠の拡大・縮小ボタンを両ページに復活。ボタンは表示サイズのみ変更し、カメラや保存画像の構図を変更しない。
- 通常ページの2本指操作はv0.1.3のキャラクター拡大率調整を維持。プレビュー枠の切替とは独立。紹介ページは自動配置を維持。
- X投稿・端末共有の文言にβ版とページ名を追加。ページ固有URLと末尾のハッシュタグを維持。
- 固定の4つの出力ボタン、描画・取得処理、公開設定は維持。
- 検証：全14本の単体テスト、JS構文検査、ZIP整合性検査。iPhoneでの実際のタッチ操作・共有先アプリでの投稿は未検証。

## v0.1.5（2026-12-15）

- 幅780px以下ではPNG保存と端末共有を「画像を保存・共有」に統合。画像のみをWeb Share APIへ渡し、ファイル共有非対応時はPNGダウンロード。共有キャンセル時はダウンロードしない。X投稿ダイアログの保存ボタンも同様。PC表示とX投稿文は維持。
- `js/settings.js` にページ別・バージョン付きの編集設定保存と検証を追加。ポーズ、カメラ、描画設定、出力、背景、紹介レイアウト（非表示のカットも含む）、プレビュー枠サイズを復元。画像・ID・ポーズ名は対象外。保存失敗・不正データは安全に処理。
- 両ページに編集設定リセットを追加。現在のスキンと言語は維持。プライバシーポリシーの日英本文を更新。
- 検証：全16本のNode.js単体テスト（設定保存・モバイル共有の模擬テストを追加）、全JS構文、HTMLのID・ローカルリンク・バージョン、ZIP整合性。Chromiumのローカルアクセスは管理ポリシーで拒否されたため、実描画・iPhoneの写真保存および復元操作は未検証。

## v0.1.6（2026-12-15）

- 両ページの外周線を0～30px（512px出力基準、1px刻み）に拡張。白・黒・灰で共通。パーツ境界線は0～10pxのまま。初期値・既存の保存設定・リセット仕様は維持。
- 調整UIとLocalStorageの検証に共通の上限値を使用。既存のアウトライン描画方式は変更せず、512/1024/2048pxの出力と設定復元のテストを更新。

- 検証：全16本のNode.js単体テスト、全JS構文検査、ZIP整合性検査。実際のブラウザ描画は未確認。
