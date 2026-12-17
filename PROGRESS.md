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
