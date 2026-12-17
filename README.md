# SkinToChibi

v0.1.10

**Your Skin. Your Chibi.**  
自分のスキンを、ミニキャラに。

Minecraftスキンから2.4頭身の3Dミニキャラ画像や通常の4頭身のキャラクター画像を作る、無料・広告なし・ログイン不要・透かしなしのブラウザツールです。プロフィール画像やYouTubeのサムネイル素材などに利用できます。

[使い方・操作イメージ / Demo video (YouTube)](https://www.youtube.com/watch?v=9oCMzmi1sfw)

## UIデザイン / Interface theme

- セージグリーンとアイボリーの配色、丸みのあるボタン、選択中の項目と主要操作が明確なコントラスト。
- 本文・説明文・操作ボタンは読みやすい端末標準のゴシック体に統一。ブランド名と編集ページの大見出しだけ Zen Kaku Gothic New（700）を使用します。UI用WOFF2サブセットを自サイトから配信し、Google Fonts APIには接続しません。収録外の文字は端末フォントにフォールバックします。
- 描画・保存画像・操作・既存設定は変更していません。

The interface uses a sage-green and ivory theme and uses system fonts for body copy and controls, with locally hosted Zen Kaku Gothic New Bold for the brand and main editor titles. No external font request is made. Rendering and export behavior are unchanged.

## 機能（β版）
- 64×64 / 64×32 / 128×128 / 128×64 PNGスキンの読み込み、腕モデル（ワイド・スリム）の手動切替、初期値ワイド
- 両ページでJava版ユーザー名（半角英数字とアンダースコア3〜16文字）から任意でスキンを取得。取得ボタンまたはEnterで実行します。MCHeadsの返す画像を読み込み、入力IDは保存しません。腕モデルは手動選択です。
- 2.4頭身（初期値）・通常4頭身の切替、頭・胴体・左右の腕と脚をそれぞれ3軸で回転・位置調整（詳細設定）
- 60種類のポーズプリセット（実験版）、オプションの肘・膝の関節（0～135°）、ポーズの左右反転、6種類の視点プリセット、視点・ズーム・配置調整（クリックでモデル中心を移動、ドラッグで回転、スクロールで拡大縮小、位置リセット）
- ポーズのJSON保存・読み込み（任意の名前、6パーツの回転・位置、肘・膝の設定のみ）。スキン・体型・カメラ・外観は含まない。
- 立体的なスキン外層（厚み0～6、初期値0。0は2層目の模様を残して凹凸なし）、ライティング（初期値フラット・陰影あり）の切替
- 透過・単色・円形背景、カラーチャート（84色）・自由なカラーピッカー
- 正方形／円形プレビュー（通常のPNG保存は正方形）、小 512 / 中 1024（初期値）/ 大 2048 px のPNG保存
- 外周線（0～30px）とパーツ境界線（0～10px）を独立調整（白・黒・灰、初期値0、512px出力基準）
- ドロップシャドウ（なし・やわらかい、4方向、濃さ・距離・ぼかし）と足元の影（濃さ）を独立して設定、初期値OFF。足元の影はポーズに追従する2Dの簡易影。
- 画像コピー（PNG、選択した解像度と背景・輪郭線・影を反映）。HTTPSまたはlocalhost、対応ブラウザが必要です。貼り付け先によって透過が維持されない場合があります。透過背景の場合はコピー時のみ透明な余白を削除できます（任意・初期値OFF）。輪郭線や影の半透明部分を含む範囲で切り抜き、拡大縮小は行いません。PNG保存は従来どおり正方形です。
- 日本語 / English、レスポンシブUI。スマートフォンの縦長画面ではプレビュー・コピー・画像を保存／共有・Xへの画像付き投稿を上部に固定し、設定は通常のページスクロールで操作。両ページで拡大・縮小ボタンによりプレビュー枠のみ2段階で変更できます。通常ページではプレビュー枠のサイズを変えずに、2本指のピンチでキャラクターの拡大率を連続調整できます（カメラ・配置の拡大率と連動し、出力画像にも反映）。紹介ページは自動配置のままです。PC・高さの短い画面は従来表示。

スキンと出力画像の描画・編集はブラウザ内で行います。PNG読み込みは外部API不要です。任意のJava版ユーザー名によるスキン取得時のみ、外部サービス [MCHeads](https://mc-heads.net/) を利用します。独自のバックエンドや外部ライブラリは不要です。

自由なポーズ編集ではパーツの重なりや分離が可能です。関節を大きく曲げると角張りや交差が発生する場合があります。プリセットは実験段階です。

## スキン紹介画像 β / Skin showcase

- `showcase.html`：4頭身のキャラクターを左のメイン1枚と右の縦1〜3枚に配置する2・3・4カットの固定レイアウト（初期値4、2カットは左右均等）。切り替え時は非表示の視点・ポーズも保持。各カットで6方向の視点と全60種類のポーズを独立して選択できます。初期値は左が斜め、右が上から正面・背面・右側面、全カット基本ポーズ。
- 腕モデル、ライティング、2層目の厚み（0～6、初期値0）、背景色、輪郭線、影は全カット共通。ワイド・フラットが初期値。白い外周線6px、やわらかいドロップシャドウが初期値で、通常ページと同じ調整UIを利用できます。輪郭線・影のリセットは通常ページと同様にOFFへ戻します。
- 512 / 1024 / 2048 px の正方形PNG保存・コピー。各カットの描画は選択解像度に合わせて行い、透明領域を詰めてパネル内に収めます。画像にロゴや透かしは入りません。
- 編集設定はページ別にLocalStorageへ自動保存し、次回復元します。スキン、ID、生成画像、ポーズ名は保存しません。設定リセットは現在のスキンと言語を維持します。ブラウザの保存が制限されている場合は保存されません。
- スマホ（幅780px以下）の「画像を保存・共有」は画像のみを端末の共有メニューに渡します。共有機能が非対応の場合はPNGダウンロードに切り替えます。共有先によって写真保存の表示は異なります。PCのボタンは従来どおりです。
- ページ間で言語設定を共有します。スキンやポーズ・外観の編集状態はページ間で共有しません。紹介ページには文字入れ・自由レイアウト編集はありません。

Two to four independently selectable camera views and poses, normal proportions only, shared arm model, flat/shaded lighting, outer-layer thickness (0–6, default 0), background, outlines and shadows. The selectable two-, three- or four-panel layout exports square PNGs at 512/1024/2048 px without a watermark. Skin and editing state are not transferred between pages; language preference is shared.

## 画像・ページの共有 / Image & page sharing

- 投稿文はβ版表記と利用した機能名（キャラクター作成／スキン紹介画像）、ページURL、末尾の #SkinToChibi を含みます。

- 端末の共有メニュー：対応端末の共有メニューに現在のPNGと投稿文・ページURLを渡します。Xが選べるか、文章と画像が両方渡るかは端末・アプリに依存します。実際の投稿は利用者が確認します。
- Xに画像付きで投稿：専用ダイアログで現在のPNGをコピーまたは保存してから、投稿文・ページURL入りのX投稿画面を開きます。画像は貼り付け（対応環境）または保存ファイルの手動添付が必要です。
- ページ下部にページをXで共有・URLコピー。画像・スキンは本ツールからサーバーへ送信しません。画像共有は選択した共有先へ渡す操作です。
- 各ページの固定OGP（1200×630 PNG）、Xカード、canonical、faviconを追加。OGPは既存のサンプルスキンによる説明用イラストであり、実際の描画結果のスクリーンショットではありません。

Share the current PNG with the device share menu when supported, or copy/save the PNG in the X sharing dialog and open X with a prefilled caption and page URL. Paste or manually attach the PNG in X. No server-side upload or X API integration. Each page has a static social preview and canonical URL.

## ポーズの保存・共有 / Pose exchange

「ポーズを保存」で現在のポーズをJSONファイルに保存し、「ポーズを読み込む」で現在のスキン・体型・外観を維持したまま適用できます。名前は任意です。ファイル名には端末のローカル保存日時が自動で付きます（例：`SkinToChibi-pose-20261214-170105.json`、YYYYMMDD-HHMMSS）。JSON内部には日時を追加しません。体型や腕モデルが異なると見た目も変わることがあります。読み込みは現在のポーズを置き換えますが、プリセット一覧には追加しません。JSONはブラウザ内で処理し、サーバーへ送信しません。対応形式は SkinToChibi pose v1、最大16 KiBです。

Save and load your current pose as JSON (optional name, rotations, offsets and joint settings). The current skin, proportions, arm model, camera and appearance are not changed. Loading replaces the current pose without adding a preset. Files are processed locally. The filename includes the local save date and time (YYYYMMDD-HHMMSS, e.g. `SkinToChibi-pose-20261214-170105.json`); no timestamp is stored inside the JSON. Supported format: SkinToChibi pose v1, up to 16 KiB.

作成したポーズは、[X (@96ru)](https://x.com/96ru) などで運営者に共有できます。公開プリセットへの採用は任意・個別確認となります。採用を希望する場合は、収録・改変・MITライセンスでの再配布を許可できる自作のポーズをご提供ください。クレジット掲載の希望もお知らせください。採用は保証されません。JSONの内容をテキストとして共有することもできます。

To suggest a community preset, contact the maintainer via [X (@96ru)](https://x.com/96ru). Submit only poses you created and can permit to be included, adapted and redistributed under the MIT License; let us know if you want attribution. Inclusion is subject to review and is not guaranteed. You can share the JSON as text. There is no automatic submission or upload.

## 利用規約・プライバシーポリシー / Terms & Privacy

- [利用規約 / Terms of Use](https://skintochibi.crocado.workers.dev/terms.html)
- [プライバシーポリシー / Privacy Policy](https://skintochibi.crocado.workers.dev/privacy.html)

両ページは日本語・英語対応。外部サービス、権利、β版、ホスティングの通信情報、問い合わせについて記載。現時点の問い合わせ先はX。Minecraft利用ガイドラインの連絡手段要件との適合性、Cloudflare管理画面のログ・解析設定、外部サービスの保持期間は別途運営者による確認が必要です。

## 利用上の注意 / Usage notes

**ご自身が作成したスキン、または利用許可を得ているなど、使用する権利のあるスキン画像のみご使用ください。**

生成した画像は、元のスキンの利用条件に従って、プロフィール画像やサムネイルなどにご使用ください。第三者の権利を侵害する利用は禁止します。

PNGから読み込んだスキンと生成画像はブラウザ内で処理し、当ツールのサーバーへの送信・保存は行いません。画像共有を選択した場合は、選択した共有先に画像が渡されます。

Java版ユーザー名による取得時のみ、入力した名前とIPアドレス等の通信情報がMCHeadsに送信されます。MCHeadsのサイトにはユーザー名ごとの検索・リクエスト統計が掲載されています。取得先のログ保存期間等は未確認です。公開スキンであっても利用権があるとは限りません。キャッシュ（公式案内は24時間）、サービス停止、別の画像や初期スキンが返る可能性を考慮し、取得した画像をご確認ください。ログインやパスワードは不要です。PNG読み込みは引き続き利用できます。

**Please use only skin images you have the right to use, such as skins you created or have permission to use.**

You may use generated images for profile pictures, thumbnails, and other purposes, subject to the usage terms of the original skin. Do not infringe upon the rights of others.

Local PNG skins and generated images are processed in your browser and are not uploaded to or stored on this tool’s server. If you choose to share an image, it is passed to the selected destination. Optional Java Edition username lookup sends the username and connection information, including your IP address, to MCHeads only on submission. MCHeads may process and publish per-username request statistics; its data retention details have not been verified. The retrieved image may be cached or a fallback skin. Check the result and only use skins you have rights to use. No password or account login is needed. PNG loading remains available.

プログラムのMITライセンスは、読み込むスキンや生成画像に含まれる第三者の素材の利用許可を与えるものではありません。

The software’s MIT license does not grant permission to use third-party skins or other third-party content in generated images.

## ローカル開発

```sh
cd SkinToChibi
python3 -m http.server 8000
```

`http://localhost:8000/` を開いてください。ES modules を使用しているため、HTMLを直接ファイルとして開くのではなくローカルHTTPサーバーで起動します。

## Cloudflare Workers（公開環境）

公開URL: https://skintochibi.crocado.workers.dev/

リポジトリのルートに `wrangler.jsonc` と `.assetsignore` を含めます。CloudflareのGit連携で本番ブランチ `main`、ビルドコマンドなし、デプロイコマンド `npx wrangler deploy` を使用します。Git連携が有効な場合、mainへのコミットで自動デプロイされます。

## GitHub Pages（任意）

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

SkinToChibiは、くろかど / Crocadoが企画・設計・開発・運営する独立したオープンソースのWebサービスです。スキン正規化とWebGL描画処理の一部は、shin_rikeigakari氏の [BlockTuber](https://github.com/rikeigakaridev-crypto/blocktuber)（MIT License）を継承し、SkinToChibi向けに改変・拡張しています。編集UI、ポーズ、画像出力、スキン紹介画像などは本プロジェクト向けに開発しています。BlockTuberの開発者に感謝いたします。

SkinToChibi is an independent open-source web service conceived, designed, developed and maintained by Crocado. Parts of its skin normalization and WebGL rendering code are adapted and extended from [BlockTuber](https://github.com/rikeigakaridev-crypto/blocktuber) by shin_rikeigakari (MIT License). The editor interface, poses, image export and skin showcase features are developed for this project. Many thanks to the original BlockTuber developer.

- **SkinToChibi** — Crocado (企画・設計・開発・運営 / concept, design, development and maintenance)
- **Original rendering technology** — BlockTuber / shin_rikeigakari (MIT License)
- **Optional skin lookup** — [MCHeads](https://mc-heads.net/)

ソフトウェアはMITライセンスで公開しています。`LICENSE` と `js/renderer.js` に元の著作権表示・許諾文を保持し、Crocadoが権利を有する追加・改変部分についての著作権表示を追記しています。第三者のスキンや素材の権利はこのライセンスによって許諾されません。付属のサンプルスキンは本プロジェクト用のオリジナルサンプルです。

The software is released under the MIT License. The original copyright and permission notices are retained in `LICENSE` and `js/renderer.js`, with an additional notice for SkinToChibi additions and modifications to the extent of rights held by Crocado. This license does not grant rights to third-party skins or other third-party materials. The included sample skin is an original sample for this project.

MIT License. See [LICENSE](LICENSE).

付属フォント **Zen Kaku Gothic New** は The Zen Kaku Gothic Project Authors によるフォントで、別途 [SIL Open Font License 1.1](assets/fonts/OFL.txt) が適用されます。公式配布元：[Google Fonts / Zen Kaku Gothic New](https://github.com/google/fonts/tree/main/ofl/zenkakugothicnew)。UI用WOFF2サブセットを同梱しています。

The bundled Zen Kaku Gothic New font subset is licensed separately under the SIL Open Font License 1.1. The original copyright and license text are included in `assets/fonts/OFL.txt`.

## 開発資料 / Development

- [開発履歴・検証記録](docs/DEVELOPMENT.md)
- [技術検討メモ](docs/TECHNICAL-NOTES.md)
