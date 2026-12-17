# 開発記録

## Phase 1 — 調査

- `Hachiwarele/book` の main を取得。基点は `754b51a`。Pages は main のルートをソースに指定済み。
- 指定の10リポジトリと MONO の公開先は HTTPS の GET で HTTP 200。確認したソースのリビジョンは下表。
- 9件の README と現在のソースを確認。`poko` の main に README はない。English の現行タイトルは「ラミィの単語帳」、fridge-partner の公開ページ名は「冷蔵庫パートナー」で、背表紙には指定の英語表記を採用。
- MONO の React 構成と SVG、CSS 3D、Web Audio の用途を確認。機能ごとに技術を選ぶ設計を参考にする。
- 参考画像の側板、木口、斜めの光、金属プレート、布目、縦組み、表紙横の紹介を主要要素とする。

| リポジトリ | ソース | Pages |
| --- | --- | --- |
| gohan | 7553e1f | [公開](https://hachiwarele.github.io/gohan/) |
| - | c32cd3e | [公開](https://hachiwarele.github.io/-/) |
| dinner-roulette | 715cb32 | [公開](https://hachiwarele.github.io/dinner-roulette/) |
| meal-partner | 3948d2c | [公開](https://hachiwarele.github.io/meal-partner/) |
| English | 81733f8 | [公開](https://hachiwarele.github.io/English/) |
| Free | 57117b3 | [公開](https://hachiwarele.github.io/Free/) |
| fridge-partner | 05fd022 | [公開](https://hachiwarele.github.io/fridge-partner/) |
| Chiikawa | 7750bd2 | [公開](https://hachiwarele.github.io/Chiikawa/) |
| animal-friend | 9d37c02 | [公開](https://hachiwarele.github.io/animal-friend/) |
| poko | 83a4e08 | [公開](https://hachiwarele.github.io/poko/) |
| MONO | 02cf160 | [公開](https://hachiwarele.github.io/makeofAI/) |

## Phase 2 — 設計

- CSS 3D と Web Animations API で本の面と蝶番を動かす。常時描画が不要で、タッチ・キーボード・拡大表示にも同じ HTML で対応できる。Three.js / WebGL は奥行きやライティングの自由度が高い一方、この冊数と視点では描画負荷と DOM との座標同期が増える。単純な画面遷移は立体表現が弱いため不採用。
- 独立した木材・布・革・紙の質感と、本ごとの描画データを使用。iPhoneでは縦組みの本と操作部を中心に、PCでは二段を維持しながら横方向に余白を増やす。
- 起動先は同じタブで直に開く。本棚の選択は URL とブラウザ履歴で復元。お気に入り、履歴、表示設定、並び順は端末内に保存する。

## 次の作業

書籍と本棚の実装、実画面の掲載、操作の検証、GitHub Pages の公開確認。

## Phase 3–4 — 本棚と立体演出

- 10冊の本、同一タブ起動、履歴、検索、お気に入り、カテゴリ、並び替え、タッチとキーボードの操作を実装。
- 取り出しは背表紙から表紙への奥行き付き回転、起動は蝶番、紙の束、曲がる紙の端、見開きへのズーム。戻すときは取り出しを逆方向に再生。連続操作とブラウザ履歴に合わせて途中の演出を破棄できる。
- 公開画面のキャプチャを確認し、個人データが写らない新規ブラウザ環境で撮影。ガチャ手帳とぽこ図鑑は第三者のキャラクター画像を含まない範囲を使用。
- Image Deck は公開HTMLへ遷移可能。公開の `manifest.csv` は ZIP 形式のファイルが返り、画像データ読み込みに失敗する。起動先の事情として詳細画面に明記。

## Phase 5 — ブラウザレビュー 1回目

- Chromium で 320 / 390 / 1440px の本棚と詳細を撮影。10冊の収まり、タップ領域、2書体の読み込み、往復を確認。
- 背表紙の縦組みを独立した列として中央配置。330px 前後でも書名が図柄に被りにくくした。
- 紹介画面の横長プレビューでは上端だけが目立ったため、実画面を複数掲載できる縦型の書見本に変更。表紙横の文字組みと照明も調整。

## Phase 6–7 — 操作の改善と検証

- 2回目は Chromium で全冊の選択とプレビュー、検索、カテゴリ、保存、タッチの長押し、矢印での移動、テスト用の10リンク、オフラインを確認。開くボタンの連打が戻る操作を起こす問題を再現した。動作中の背景クリックを受け付けず、戻るボタンと Escape を有効にした。
- 3回目は実際の公開先10件への同一タブ遷移と戻ったときの復元を確認。全件 HTTP 200。オフライン、320 / 390 / 768 / 1440px の幅確認、選択と戻しの14回反復、アニメーション途中の取消、コンソールエラーの確認を実施。
- ローカルの Chromium でコールド表示を計測。390×844 で初回描画 FCP 320ms・453,161バイト、1440×900 で FCP 340ms・450,385バイト。端末・回線により変動する。
- CSP を設定し、入力は検索用文字列として扱い、外部への遷移先は収録データ内の公開 HTTPS URL に限定。キャッシュ対象は本棚のスコープの静的ファイルのみ。
- 次の確認は公開版の応答、WebKit の検証と、iPhone 実機のホーム画面から既存アプリを開いたときの OS の挙動。
