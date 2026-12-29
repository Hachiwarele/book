// Public landing pages were checked in a clean browser. Add a book here,
// give its binding a theme in styles.css, and include preview paths in the cache manifest.
export const books = [
  {
    id: 'image-deck', repo: 'gohan', title: 'Image Deck', spine: ['Image', 'Deck'], theme: 'album',
    category: '暮らし', description: '画像を条件で絞り込み、ランダムに1枚を引いたり、カタログで探したりできます。',
    features: ['条件付き抽選', '画像カタログ'], screen: 'Image Deckの公開画面', notice: '公開版では現在、画像データのCSVを読み込めません。', keywords: 'イメージデッキ しゃしん',
    url: 'https://hachiwarele.github.io/gohan/',
  },
  {
    id: 'money', appIcon: true, repo: '-', title: 'ふたりのお金管理', spine: ['ふたりの', 'お金管理'], theme: 'ledger',
    category: '暮らし', description: 'ふたりの貸し借りを共有スペースにまとめ、立て替えたお金や返済の履歴を確認できます。',
    features: ['共有スペース', '取引と返済の記録', '収支・履歴'], screen: '収支と取引登録', extraScreens: [['money-history', '取引履歴']], sampleScreens: true, keywords: 'ふたりのおかねかんり せいさん 会計',
    url: 'https://hachiwarele.github.io/-/',
  },
  {
    id: 'dinner', repo: 'dinner-roulette', title: '夕飯ルーレット', spine: ['夕飯', 'ルーレット'], theme: 'cookbook',
    category: '暮らし', description: '「今夜なに食べる？」をダーツの抽選で決めるアプリです。主食やメニューの候補を編集できます。',
    features: ['夕飯の抽選', '候補の編集', '夕飯ルーム'], screen: '夕飯ルーレット', extraScreens: [['dinner-edit', '候補の編集']], keywords: 'ゆうはん ゆうめし 今夜なに食べる 食事',
    url: 'https://hachiwarele.github.io/dinner-roulette/',
  },
  {
    id: 'meal', appIcon: true, repo: 'meal-partner', title: 'MEAL PARTNER', spine: ['MEAL', 'PARTNER'], theme: 'journal',
    category: '暮らし', description: '食べたものや体重を記録し、食事の履歴や栄養の目安を振り返れます。',
    features: ['食事・写真の記録', '栄養の振り返り', '体重記録'], screen: '今日の記録', extraScreens: [['meal-log', '食事の入力']], keywords: 'ミールパートナー みーるぱーとなー',
    url: 'https://hachiwarele.github.io/meal-partner/',
  },
  {
    id: 'lammy', appIcon: true, repo: 'English', title: 'ラミィの単語帳', spine: ['ラミィの', '単語帳'], theme: 'lammy',
    category: '学び', description: '英語と日本語の4択クイズで単語を覚え、苦手な単語を復習できます。',
    features: ['英単語の4択クイズ', '苦手な単語の復習', '単語帳'], screen: '学習ホーム', extraScreens: [['lammy-quiz', '4択クイズ'], ['lammy-dictionary', '単語帳']], keywords: 'ラミー 単語 たんごちょう 英語 えいご english',
    url: 'https://hachiwarele.github.io/English/',
  },
  {
    id: 'night', appIcon: true, repo: 'Free', title: 'よなよな遊び場', spine: ['よなよな', '遊び場'], theme: 'midnight',
    category: '遊び', description: '友達を部屋に招待して、2〜6人で遊ぶオンラインミニゲーム集です。',
    features: ['みんなの答え合わせ', 'ひらめきメーター', 'じゃんけん'], screen: 'オンラインロビー', keywords: 'よなよなあそびば ゲーム',
    url: 'https://hachiwarele.github.io/Free/',
  },
  {
    id: 'fridge', appIcon: true, repo: 'fridge-partner', title: 'FRIDGE PARTNER', spine: ['FRIDGE', 'PARTNER'], theme: 'pantry',
    category: '暮らし', description: '冷蔵庫にある食材から献立を探し、分量に応じた栄養の目安を確認できます。',
    features: ['食材から献立を検索', '在庫管理', 'おつかいメモ'], screen: '献立の検索', extraScreens: [['fridge-stock', '冷蔵庫メモ']], keywords: '冷蔵庫パートナー れいぞうこ フリッジパートナー',
    url: 'https://hachiwarele.github.io/fridge-partner/',
  },
  {
    id: 'gacha', appIcon: true, repo: 'Chiikawa', title: 'ちいかわ ガチャ手帳', spine: ['ちいかわ', 'ガチャ', '手帳'], theme: 'gingham',
    category: '収集', description: 'ガチャの商品や種類を探し、持っているものや欲しいものを手帳に記録できます。',
    features: ['ガチャ一覧', '所持・欲しいものの記録', 'リクエスト'], screen: '所持リスト', extraScreens: [['gacha-variants', '種類ごとの記録']], sampleScreens: true, keywords: 'ちいかわがちゃてちょう がちゃ コレクション',
    url: 'https://hachiwarele.github.io/Chiikawa/',
  },
  {
    id: 'island', appIcon: true, repo: 'animal-friend', title: 'こもれび島', spine: ['こもれび島'], theme: 'island',
    category: '遊び', description: '島を散策しながら魚釣りや虫取りを楽しみ、集めた生きものを図鑑で眺められます。',
    features: ['魚釣り・虫取り', '着せ替え', '生きもの図鑑'], screen: '島での暮らし', extraScreens: [['island-settings', '島の設定']], keywords: 'こもれびじま こもれびとう さかな',
    url: 'https://hachiwarele.github.io/animal-friend/',
  },
  {
    id: 'poko', appIcon: true, repo: 'poko', title: 'ぽこ図鑑', spine: ['ぽこ図鑑'], theme: 'field',
    category: '収集', description: '集めたポケモンを図鑑に登録し、記録を検索したり、バックアップを書き出したりできます。',
    features: ['図鑑への登録', '検索と絞り込み', 'バックアップ'], screen: '図鑑の検索画面', keywords: 'ぽこずかん ポケモン コレクション',
    url: 'https://hachiwarele.github.io/poko/',
  },
];

export const categories = [...new Set(books.map(book => book.category))];
