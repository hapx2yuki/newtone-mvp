import type { SKU, ContentItem, BrandRule, ChannelTemplate, ApprovalQueueItem, ReviewHistory, TrendDataPoint, ActivityItem } from "./types";

function daysAgo(n: number): string {
  const d = new Date();
  d.setDate(d.getDate() - n);
  return d.toISOString();
}

function hoursAgo(n: number): string {
  const d = new Date();
  d.setHours(d.getHours() - n);
  return d.toISOString();
}

export const skus: SKU[] = [
  { id: "sku-001", sku_code: "SND-DR-001", product_name: "シルクブレンド ワンピース", category: "ファッション", brand: "Sandro", description: "上質なシルクブレンド生地を使用したエレガントなワンピース。オフィスからディナーまで幅広いシーンに対応。", price_jpy: 52800, attributes: { color: "ネイビー", size: "S/M/L", material: "シルク65% ポリエステル35%", season: "春夏" }, completeness_score: 95, missing_attributes: [], status: "active", imported_at: daysAgo(30), created_at: daysAgo(30), updated_at: daysAgo(2) },
  { id: "sku-002", sku_code: "SND-JK-002", product_name: "ツイードジャケット", category: "ファッション", brand: "Sandro", description: "クラシカルなツイード素材のショートジャケット。金ボタンがアクセント。", price_jpy: 68200, attributes: { color: "ピンク", size: "S/M/L", material: "ウール50% アクリル50%", season: "秋冬" }, completeness_score: 100, missing_attributes: [], status: "active", imported_at: daysAgo(28), created_at: daysAgo(28), updated_at: daysAgo(5) },
  { id: "sku-003", sku_code: "MJ-SK-001", product_name: "プリーツミディスカート", category: "ファッション", brand: "Maje", description: "繊細なプリーツ加工を施したミディ丈スカート。軽やかな揺れ感が特徴。", price_jpy: 41800, attributes: { color: "ブラック", size: "34/36/38/40", material: "ポリエステル100%", season: "オールシーズン" }, completeness_score: 88, missing_attributes: ["着用イメージ"], status: "active", imported_at: daysAgo(25), created_at: daysAgo(25), updated_at: daysAgo(3) },
  { id: "sku-004", sku_code: "MJ-BG-002", product_name: "レザーミニバッグ", category: "ファッション", brand: "Maje", description: "上質な牛革を使用したコンパクトなショルダーバッグ。取り外し可能なストラップ付き。", price_jpy: 55000, attributes: { color: "キャメル", material: "牛革", season: "オールシーズン" }, completeness_score: 82, missing_attributes: ["サイズ詳細", "重量"], status: "active", imported_at: daysAgo(22), created_at: daysAgo(22), updated_at: daysAgo(4) },
  { id: "sku-005", sku_code: "CP-BL-001", product_name: "フリルブラウス", category: "ファッション", brand: "Claudie Pierlot", description: "首元のフリルディテールが印象的なブラウス。柔らかなコットン素材で快適な着心地。", price_jpy: 33000, attributes: { color: "ホワイト", size: "XS/S/M/L", material: "コットン100%", season: "春夏" }, completeness_score: 92, missing_attributes: [], status: "active", imported_at: daysAgo(20), created_at: daysAgo(20), updated_at: daysAgo(1) },
  { id: "sku-006", sku_code: "DPT-CN-001", product_name: "フィロソフィー キャンドル 190g", category: "ビューティー", brand: "Diptyque", description: "洗練されたフローラルノートが広がるラグジュアリーキャンドル。約60時間の燃焼時間。", price_jpy: 12100, attributes: { fragrance: "ローズ", weight: "190g", burn_time: "60時間" }, completeness_score: 100, missing_attributes: [], status: "active", imported_at: daysAgo(18), created_at: daysAgo(18), updated_at: daysAgo(6) },
  { id: "sku-007", sku_code: "DPT-PF-002", product_name: "オードパルファン ド ソン", category: "ビューティー", brand: "Diptyque", description: "白檀とアンバーの深みのある香り。東洋的な神秘性を纏うフレグランス。", price_jpy: 19800, attributes: { volume: "75ml", fragrance_family: "オリエンタル" }, completeness_score: 78, missing_attributes: ["成分表", "使用方法"], status: "active", imported_at: daysAgo(15), created_at: daysAgo(15), updated_at: daysAgo(7) },
  { id: "sku-008", sku_code: "DPT-HC-003", product_name: "ハンドクリーム ベルベット", category: "ビューティー", brand: "Diptyque", description: "シアバターとホホバオイル配合の濃厚なハンドクリーム。乾燥した手肌に潤いを与える。", price_jpy: 5500, attributes: { volume: "45ml", ingredients: "シアバター、ホホバオイル" }, completeness_score: 85, missing_attributes: ["全成分"], status: "active", imported_at: daysAgo(14), created_at: daysAgo(14), updated_at: daysAgo(3) },
  { id: "sku-009", sku_code: "LR-CU-001", product_name: "リネンクッションカバー 45×45cm", category: "ホームグッズ", brand: "La Redoute", description: "天然リネン100%のクッションカバー。洗いざらしの風合いがナチュラルな空間を演出。", price_jpy: 4400, attributes: { color: "ナチュラル", size: "45×45cm", material: "リネン100%", care: "洗濯機可" }, completeness_score: 100, missing_attributes: [], status: "active", imported_at: daysAgo(12), created_at: daysAgo(12), updated_at: daysAgo(2) },
  { id: "sku-010", sku_code: "LR-TW-002", product_name: "オーガニックコットン バスタオル", category: "ホームグッズ", brand: "La Redoute", description: "GOTS認証オーガニックコットン使用の厚手バスタオル。吸水性と肌触りに優れる。", price_jpy: 6600, attributes: { color: "グレー", size: "70×140cm", material: "オーガニックコットン100%", certification: "GOTS" }, completeness_score: 96, missing_attributes: [], status: "active", imported_at: daysAgo(10), created_at: daysAgo(10), updated_at: daysAgo(1) },
  { id: "sku-011", sku_code: "SND-KN-003", product_name: "カシミヤブレンドニット", category: "ファッション", brand: "Sandro", description: "カシミヤ混紡の上質なクルーネックニット。リラックスフィットで重ね着にも最適。", price_jpy: 44000, attributes: { color: "ベージュ", size: "S/M/L/XL", material: "カシミヤ30% ウール70%", season: "秋冬" }, completeness_score: 90, missing_attributes: ["モデル着用画像"], status: "active", imported_at: daysAgo(8), created_at: daysAgo(8), updated_at: daysAgo(1) },
  { id: "sku-012", sku_code: "CP-PT-002", product_name: "ハイウエストパンツ", category: "ファッション", brand: "Claudie Pierlot", description: "美しいシルエットのハイウエストテーパードパンツ。オフィスカジュアルの必需品。", price_jpy: 38500, attributes: { color: "チャコール", size: "34/36/38/40/42", material: "ウール70% ポリエステル30%", season: "秋冬" }, completeness_score: 94, missing_attributes: [], status: "active", imported_at: daysAgo(7), created_at: daysAgo(7), updated_at: daysAgo(1) },
  { id: "sku-013", sku_code: "LR-LP-003", product_name: "テーブルランプ マーブル", category: "ホームグッズ", brand: "La Redoute", description: "大理石ベースのモダンなテーブルランプ。リネンシェードが柔らかな光を演出。", price_jpy: 18700, attributes: { material: "大理石、リネン", height: "42cm" }, completeness_score: 72, missing_attributes: ["ワット数", "電球タイプ", "コード長"], status: "active", imported_at: daysAgo(5), created_at: daysAgo(5), updated_at: daysAgo(1) },
  { id: "sku-014", sku_code: "MJ-AC-003", product_name: "チェーンネックレス", category: "ファッション", brand: "Maje", description: "繊細なゴールドチェーンにクリスタルチャームを配したネックレス。デイリーからパーティーまで。", price_jpy: 22000, attributes: { material: "真鍮（ゴールドメッキ）", length: "42cm+5cm調整" }, completeness_score: 88, missing_attributes: ["アレルギー情報"], status: "active", imported_at: daysAgo(4), created_at: daysAgo(4), updated_at: daysAgo(1) },
  { id: "sku-015", sku_code: "DPT-DF-004", product_name: "ルームディフューザー バジル", category: "ビューティー", brand: "Diptyque", description: "フレッシュなバジルの香りが空間を満たすリードディフューザー。約3ヶ月持続。", price_jpy: 14300, attributes: { volume: "200ml", duration: "約3ヶ月" }, completeness_score: 80, missing_attributes: ["成分", "使用上の注意"], status: "active", imported_at: daysAgo(3), created_at: daysAgo(3), updated_at: daysAgo(1) },
];

export const brandRules: BrandRule[] = [
  { id: "br-001", rule_name: "Sandro トーンガイド", brand: "Sandro", tone_description: "パリジェンヌの洗練された日常を体現する、親しみやすくも上品なトーン。過度な装飾表現を避け、素材と着心地の良さを強調する。", preferred_expressions: ["洗練された", "エフォートレス", "パリスタイル", "上質な素材"], forbidden_expressions: ["激安", "爆安", "コスパ最強", "今だけ"], fixed_text_blocks: [{ label: "返品ポリシー", text: "商品到着後14日以内であれば、未使用品に限り返品・交換を承ります。" }], category_scope: "ファッション", is_active: true, priority: 1, created_at: daysAgo(60), updated_at: daysAgo(5) },
  { id: "br-002", rule_name: "Maje ブランドボイス", brand: "Maje", tone_description: "若々しく遊び心のある、フレンチシックのブランドボイス。トレンド感と個性の融合を意識し、自己表現としてのファッションを提案する。", preferred_expressions: ["フレンチシック", "遊び心", "個性的", "トレンド"], forbidden_expressions: ["激安", "処分価格", "在庫一掃", "緊急値下げ"], fixed_text_blocks: [{ label: "景表法表示", text: "※価格は全て税込表示です。送料は別途550円（税込）を頂戴します。" }], category_scope: "ファッション", is_active: true, priority: 1, created_at: daysAgo(58), updated_at: daysAgo(4) },
  { id: "br-003", rule_name: "Claudie Pierlot スタイルガイド", brand: "Claudie Pierlot", tone_description: "ロマンティックでフェミニンな世界観を表現する。花やリボンなどのモチーフを活かしつつ、モダンな解釈を加えたスタイリング提案を行う。", preferred_expressions: ["フェミニン", "ロマンティック", "繊細なディテール", "モダン"], forbidden_expressions: ["投げ売り", "最安値", "底値", "大幅値下げ"], fixed_text_blocks: [], category_scope: "ファッション", is_active: true, priority: 1, created_at: daysAgo(55), updated_at: daysAgo(3) },
  { id: "br-004", rule_name: "Diptyque ラグジュアリートーン", brand: "Diptyque", tone_description: "アートと香りの融合を語る、知的で詩的なトーン。素材の産地やクラフトマンシップへの言及を重視し、五感に訴えかける表現を用いる。", preferred_expressions: ["洗練された香り", "クラフトマンシップ", "アーティスティック", "五感"], forbidden_expressions: ["お買い得", "セール", "割引", "ポイント還元"], fixed_text_blocks: [{ label: "薬機法表示", text: "※本商品は化粧品です。肌に異常がある場合は使用を中止してください。" }], category_scope: "ビューティー", is_active: true, priority: 2, created_at: daysAgo(50), updated_at: daysAgo(2) },
  { id: "br-005", rule_name: "La Redoute ライフスタイル", brand: "La Redoute", tone_description: "フランスの日常美を伝える、温かみのあるライフスタイルトーン。持続可能性と品質の両立を自然体で表現する。", preferred_expressions: ["フレンチスタイル", "サステナブル", "日常を彩る", "ナチュラル"], forbidden_expressions: ["最安値保証", "他店対抗", "限定特価", "緊急入荷"], fixed_text_blocks: [{ label: "特商法表示", text: "販売者: 株式会社ラ・ルドゥート・ジャポン / 東京都渋谷区" }], category_scope: null, is_active: true, priority: 1, created_at: daysAgo(48), updated_at: daysAgo(1) },
  { id: "br-006", rule_name: "共通 禁止表現辞書", brand: "全ブランド共通", tone_description: "景品表示法・特定商取引法・薬機法に抵触する可能性のある表現を一律禁止する共通ルール。", preferred_expressions: [], forbidden_expressions: ["日本一", "世界初", "絶対", "確実に", "必ず効果", "医師推奨", "芸能人愛用", "全額返金保証"], fixed_text_blocks: [], category_scope: null, is_active: true, priority: 10, created_at: daysAgo(60), updated_at: daysAgo(1) },
  { id: "br-007", rule_name: "楽天向けSEOルール", brand: "全ブランド共通", tone_description: "楽天市場での検索最適化を意識したキーワード配置ルール。タイトルに主要キーワードを含め、説明文にもSEO対策を施す。", preferred_expressions: ["送料無料", "ギフト対応", "正規品", "即日発送"], forbidden_expressions: [], fixed_text_blocks: [], category_scope: null, is_active: true, priority: 3, created_at: daysAgo(45), updated_at: daysAgo(2) },
  { id: "br-008", rule_name: "Amazon出品ガイドライン", brand: "全ブランド共通", tone_description: "Amazonの出品ガイドラインに準拠した表現ルール。商品タイトルのフォーマット規定と禁止表現を定義。", preferred_expressions: ["正規品", "ブランド直営"], forbidden_expressions: ["最安値", "ランキング1位", "★★★★★", "期間限定"], fixed_text_blocks: [], category_scope: null, is_active: true, priority: 3, created_at: daysAgo(44), updated_at: daysAgo(3) },
  { id: "br-009", rule_name: "ファッション用語統一", brand: "全ブランド共通", tone_description: "ファッションカテゴリにおける用語表記の統一ルール。英語表記とカタカナ表記の使い分けを定義。", preferred_expressions: ["ワンピース（ドレスではなく）", "パンプス（ヒールではなく）", "トップス"], forbidden_expressions: [], fixed_text_blocks: [], category_scope: "ファッション", is_active: true, priority: 2, created_at: daysAgo(40), updated_at: daysAgo(5) },
  { id: "br-010", rule_name: "ホームグッズ 安全表示", brand: "La Redoute", tone_description: "ホームグッズカテゴリの安全表示に関するルール。消費生活用製品安全法に基づく表示義務を遵守。", preferred_expressions: ["品質保証", "安全基準適合"], forbidden_expressions: ["絶対安全", "事故ゼロ"], fixed_text_blocks: [{ label: "安全表示", text: "本製品はPSCマーク対象外製品です。使用上の注意を必ずお読みください。" }], category_scope: "ホームグッズ", is_active: true, priority: 2, created_at: daysAgo(35), updated_at: daysAgo(2) },
  { id: "br-011", rule_name: "季節コレクション表現", brand: "全ブランド共通", tone_description: "季節コレクションの表現における統一ルール。シーズン名の表記とトレンドワードの使用基準を定義。", preferred_expressions: ["2026春夏コレクション", "新作", "シーズン限定"], forbidden_expressions: ["売れ残り", "型落ち", "アウトレット品"], fixed_text_blocks: [], category_scope: "ファッション", is_active: false, priority: 1, created_at: daysAgo(30), updated_at: daysAgo(10) },
];

export const channelTemplates: ChannelTemplate[] = [
  { id: "ct-001", template_name: "楽天市場 標準商品ページ", channel: "rakuten", max_title_length: 120, max_body_length: 5000, required_attributes: ["商品名", "価格", "送料", "ブランド名", "素材"], forbidden_patterns: ["他店リンク", "外部URL"], html_allowed: true, format_template: "【ブランド名】商品名 | カラー | サイズ | 送料無料", is_active: true, created_at: daysAgo(60), updated_at: daysAgo(5) },
  { id: "ct-002", template_name: "Amazon 商品詳細ページ", channel: "amazon", max_title_length: 200, max_body_length: 2000, required_attributes: ["商品名", "ブランド", "サイズ", "素材", "原産国"], forbidden_patterns: ["楽天", "Yahoo!", "自社サイト"], html_allowed: false, format_template: "ブランド名 商品名 カラー サイズ 素材", is_active: true, created_at: daysAgo(58), updated_at: daysAgo(4) },
  { id: "ct-003", template_name: "自社EC 商品詳細", channel: "own_ec", max_title_length: 80, max_body_length: 10000, required_attributes: ["商品名", "価格", "ブランドストーリー", "スタイリング提案"], forbidden_patterns: [], html_allowed: true, format_template: "商品名 - ブランド名 | ブランドストーリー + 詳細説明 + スタイリング提案", is_active: true, created_at: daysAgo(55), updated_at: daysAgo(3) },
];

export const contentItems: ContentItem[] = [
  { id: "ci-001", sku_id: "sku-001", channel_template_id: "ct-001", brand_rule_id: "br-001", title: "【Sandro】シルクブレンド ワンピース | ネイビー | 送料無料", body: "パリの洗練されたスタイルを体現するシルクブレンドワンピース。上質なシルク65%ポリエステル35%の生地が、エレガントなドレープを生み出します。オフィスからディナーまで、シーンを選ばない一着。Sandroらしいエフォートレスな着こなしをお楽しみください。", generated_body: null, channel: "rakuten", status: "published", version: 3, compliance_score: 98, violation_count: 0, word_count: 120, published_at: daysAgo(3), created_at: daysAgo(20), updated_at: daysAgo(3) },
  { id: "ci-002", sku_id: "sku-001", channel_template_id: "ct-002", brand_rule_id: "br-001", title: "Sandro シルクブレンド ワンピース ネイビー S/M/L", body: "Sandro（サンドロ）のシルクブレンドワンピース。エレガントなシルエットと上質な素材感が特徴。オフィスからディナーまで幅広いシーンに対応する一着です。素材：シルク65%、ポリエステル35%。", generated_body: null, channel: "amazon", status: "approved", version: 2, compliance_score: 95, violation_count: 0, word_count: 85, published_at: null, created_at: daysAgo(18), updated_at: daysAgo(5) },
  { id: "ci-003", sku_id: "sku-002", channel_template_id: "ct-001", brand_rule_id: "br-001", title: "【Sandro】ツイードジャケット | ピンク | 金ボタン | 送料無料", body: "クラシカルなツイード素材にモダンなエッセンスを加えたショートジャケット。ゴールドのボタンがアクセントとなり、フェミニンな装いを完成させます。ウール50%アクリル50%の温かみある素材感。", generated_body: null, channel: "rakuten", status: "pending_review", version: 1, compliance_score: 90, violation_count: 1, word_count: 95, published_at: null, created_at: daysAgo(10), updated_at: daysAgo(2) },
  { id: "ci-004", sku_id: "sku-003", channel_template_id: "ct-003", brand_rule_id: "br-002", title: "プリーツミディスカート - Maje", body: "Majeのプリーツミディスカートは、フレンチシックの真髄。繊細なプリーツ加工が生む軽やかな揺れ感は、歩くたびに美しいシルエットを描きます。ブラックカラーでありながら、プリーツの陰影が奥行きを与え、シンプルなトップスと合わせるだけでスタイリングが完成。遊び心を忘れないMajeらしい一着です。", generated_body: null, channel: "own_ec", status: "in_review", version: 1, compliance_score: 92, violation_count: 0, word_count: 150, published_at: null, created_at: daysAgo(8), updated_at: daysAgo(1) },
  { id: "ci-005", sku_id: "sku-005", channel_template_id: "ct-001", brand_rule_id: "br-003", title: "【Claudie Pierlot】フリルブラウス | ホワイト | コットン100% | 送料無料", body: "ロマンティックなフリルディテールが印象的なブラウス。柔らかなコットン100%素材で、一日中快適な着心地を実現。首元のフリルが顔周りを華やかに彩ります。Claudie Pierlotの繊細なデザインセンスが光る、フェミニンな一着。", generated_body: null, channel: "rakuten", status: "approved", version: 2, compliance_score: 96, violation_count: 0, word_count: 110, published_at: null, created_at: daysAgo(12), updated_at: daysAgo(2) },
  { id: "ci-006", sku_id: "sku-006", channel_template_id: "ct-003", brand_rule_id: "br-004", title: "フィロソフィー キャンドル 190g - Diptyque", body: "Diptyqueのフィロソフィーキャンドルは、洗練されたローズの香りが空間を包み込む逸品。パリのアトリエで一つひとつ手作りされるキャンドルは、約60時間の燃焼時間を誇ります。天然ワックスを使用し、クリーンで穏やかな炎が、日常に特別なひとときを演出。アーティスティックなガラス容器は、使用後もインテリアとしてお楽しみいただけます。", generated_body: null, channel: "own_ec", status: "published", version: 3, compliance_score: 100, violation_count: 0, word_count: 160, published_at: daysAgo(5), created_at: daysAgo(15), updated_at: daysAgo(5) },
  { id: "ci-007", sku_id: "sku-007", channel_template_id: "ct-002", brand_rule_id: "br-004", title: "Diptyque オードパルファン ド ソン 75ml", body: "白檀とアンバーの深みのある香りが特徴のDiptyqueオードパルファン。東洋的な神秘性と洗練されたモダニティが調和する、唯一無二のフレグランスです。75ml。", generated_body: null, channel: "amazon", status: "rejected", version: 1, compliance_score: 72, violation_count: 3, word_count: 70, published_at: null, created_at: daysAgo(7), updated_at: daysAgo(2) },
  { id: "ci-008", sku_id: "sku-009", channel_template_id: "ct-001", brand_rule_id: "br-005", title: "【La Redoute】リネンクッションカバー 45×45cm | ナチュラル | 送料無料", body: "フランスの日常美を届けるLa Redouteのリネンクッションカバー。天然リネン100%の洗いざらしの風合いが、ナチュラルで心地よい空間を演出します。サステナブルな素材選びで、暮らしと環境に優しい選択を。洗濯機で気軽にお手入れ可能です。", generated_body: null, channel: "rakuten", status: "draft", version: 1, compliance_score: null, violation_count: 0, word_count: 100, published_at: null, created_at: daysAgo(5), updated_at: daysAgo(1) },
  { id: "ci-009", sku_id: "sku-010", channel_template_id: "ct-003", brand_rule_id: "br-005", title: "オーガニックコットン バスタオル - La Redoute", body: "GOTS認証オーガニックコットン100%使用のプレミアムバスタオル。厚手でありながら軽やかな質感は、毎日のバスタイムを特別な時間に変えます。70×140cmの大判サイズで、身体全体を包み込む安心感。フレンチスタイルのナチュラルな暮らしを提案するLa Redouteならではの品質です。", generated_body: null, channel: "own_ec", status: "pending_review", version: 1, compliance_score: 88, violation_count: 1, word_count: 130, published_at: null, created_at: daysAgo(4), updated_at: daysAgo(1) },
  { id: "ci-010", sku_id: "sku-004", channel_template_id: "ct-002", brand_rule_id: "br-002", title: "Maje レザーミニバッグ キャメル 牛革", body: "Majeのレザーミニバッグ。上質な牛革を使用したコンパクトなショルダーバッグです。取り外し可能なストラップ付きで、ショルダーとハンドバッグの2WAY使用が可能。フレンチシックなスタイルに欠かせないアイテム。", generated_body: null, channel: "amazon", status: "pending_review", version: 1, compliance_score: 85, violation_count: 0, word_count: 80, published_at: null, created_at: daysAgo(3), updated_at: daysAgo(1) },
  { id: "ci-011", sku_id: "sku-011", channel_template_id: "ct-001", brand_rule_id: "br-001", title: "【Sandro】カシミヤブレンドニット | ベージュ | S-XL | 送料無料", body: "カシミヤ30%ウール70%の贅沢なブレンドニット。Sandroらしい洗練されたシルエットとリラックスフィットで、エフォートレスなスタイルを実現。重ね着にも一枚でも、上質な素材感が際立つ一着です。", generated_body: null, channel: "rakuten", status: "draft", version: 1, compliance_score: null, violation_count: 0, word_count: 90, published_at: null, created_at: daysAgo(2), updated_at: daysAgo(1) },
  { id: "ci-012", sku_id: "sku-012", channel_template_id: "ct-003", brand_rule_id: "br-003", title: "ハイウエストパンツ - Claudie Pierlot", body: "Claudie Pierlotのハイウエストテーパードパンツ。美しいシルエットが脚を長く見せ、ウエスト位置を高く設定することでスタイルアップ効果を発揮。ウール70%ポリエステル30%の上質な生地感で、オフィスカジュアルからデートまで幅広く活躍する一着。", generated_body: null, channel: "own_ec", status: "in_review", version: 2, compliance_score: 94, violation_count: 0, word_count: 115, published_at: null, created_at: daysAgo(6), updated_at: daysAgo(1) },
  { id: "ci-013", sku_id: "sku-013", channel_template_id: "ct-001", brand_rule_id: "br-005", title: "【La Redoute】テーブルランプ マーブル | 大理石 | 送料無料", body: "大理石ベースのモダンなテーブルランプ。天然大理石の重厚感とリネンシェードの柔らかな光のコントラストが、洗練された空間を演出します。高さ42cmで、デスクやベッドサイドに最適なサイズ感。", generated_body: null, channel: "rakuten", status: "pending_review", version: 1, compliance_score: 82, violation_count: 1, word_count: 88, published_at: null, created_at: daysAgo(2), updated_at: daysAgo(1) },
  { id: "ci-014", sku_id: "sku-014", channel_template_id: "ct-003", brand_rule_id: "br-002", title: "チェーンネックレス - Maje", body: "Majeの繊細なゴールドチェーンネックレス。クリスタルチャームが光を受けて美しく輝き、デイリーからパーティーシーンまで華やかさを添えます。42cm+5cm調整チェーンで、レイヤードスタイルにも対応。遊び心あるフレンチジュエリー。", generated_body: null, channel: "own_ec", status: "approved", version: 2, compliance_score: 97, violation_count: 0, word_count: 100, published_at: null, created_at: daysAgo(5), updated_at: daysAgo(1) },
  { id: "ci-015", sku_id: "sku-015", channel_template_id: "ct-002", brand_rule_id: "br-004", title: "Diptyque ルームディフューザー バジル 200ml", body: "Diptyqueのリードディフューザー。フレッシュなバジルの香りが空間に広がり、約3ヶ月間持続。パリのメゾンが生み出す洗練されたホームフレグランス。200ml。", generated_body: null, channel: "amazon", status: "draft", version: 1, compliance_score: null, violation_count: 0, word_count: 65, published_at: null, created_at: daysAgo(1), updated_at: daysAgo(1) },
  { id: "ci-016", sku_id: "sku-008", channel_template_id: "ct-001", brand_rule_id: "br-004", title: "【Diptyque】ハンドクリーム ベルベット 45ml | 送料無料", body: "シアバターとホホバオイルを贅沢に配合したDiptyqueのハンドクリーム。濃厚なテクスチャーが乾燥した手肌に深い潤いを与え、ベルベットのような滑らかさを実現。Diptyqueのクラフトマンシップが生んだ、手元のラグジュアリー。", generated_body: null, channel: "rakuten", status: "published", version: 2, compliance_score: 99, violation_count: 0, word_count: 95, published_at: daysAgo(1), created_at: daysAgo(10), updated_at: daysAgo(1) },
  { id: "ci-017", sku_id: "sku-002", channel_template_id: "ct-002", brand_rule_id: "br-001", title: "Sandro ツイードジャケット ピンク 金ボタン S/M/L", body: "Sandro（サンドロ）のツイードジャケット。クラシカルなツイード素材にゴールドボタンがアクセント。ウール50%アクリル50%。秋冬コレクション。", generated_body: null, channel: "amazon", status: "pending_review", version: 1, compliance_score: 88, violation_count: 0, word_count: 55, published_at: null, created_at: daysAgo(3), updated_at: daysAgo(1) },
  { id: "ci-018", sku_id: "sku-005", channel_template_id: "ct-002", brand_rule_id: "br-003", title: "Claudie Pierlot フリルブラウス ホワイト コットン100%", body: "Claudie Pierlot（クロディ・ピエルロ）のフリルブラウス。ロマンティックなフリルディテールとコットン100%の快適な着心地。XS/S/M/L展開。春夏コレクション。", generated_body: null, channel: "amazon", status: "rejected", version: 1, compliance_score: 68, violation_count: 2, word_count: 60, published_at: null, created_at: daysAgo(9), updated_at: daysAgo(4) },
  { id: "ci-019", sku_id: "sku-006", channel_template_id: "ct-001", brand_rule_id: "br-004", title: "【Diptyque】フィロソフィー キャンドル 190g | ローズ | 送料無料", body: "パリのメゾン Diptyque が手がけるフィロソフィーキャンドル。洗練されたローズの香りが空間を優雅に包み込みます。天然ワックス使用、約60時間の燃焼時間。ハンドメイドのアーティスティックなガラス容器。", generated_body: null, channel: "rakuten", status: "approved", version: 3, compliance_score: 100, violation_count: 0, word_count: 85, published_at: null, created_at: daysAgo(14), updated_at: daysAgo(2) },
  { id: "ci-020", sku_id: "sku-010", channel_template_id: "ct-002", brand_rule_id: "br-005", title: "La Redoute オーガニックコットン バスタオル グレー 70×140cm", body: "La RedouteのGOTS認証オーガニックコットン100%バスタオル。厚手で吸水性に優れ、肌に優しい質感。サステナブルな暮らしを提案する、フレンチスタイルのプレミアムタオル。70×140cm。", generated_body: null, channel: "amazon", status: "pending_review", version: 1, compliance_score: 90, violation_count: 0, word_count: 72, published_at: null, created_at: daysAgo(2), updated_at: daysAgo(1) },
];

export const approvalQueueItems: ApprovalQueueItem[] = [
  { id: "aq-001", content_item_id: "ci-003", assignee_name: "田中美咲", queue_status: "pending", priority: "high", submitted_at: daysAgo(2), reviewed_at: null, reviewer_name: null, review_comment: null, rejection_reason: null, created_at: daysAgo(2), updated_at: daysAgo(2) },
  { id: "aq-002", content_item_id: "ci-004", assignee_name: "佐藤健一", queue_status: "in_review", priority: "normal", submitted_at: daysAgo(3), reviewed_at: null, reviewer_name: "佐藤健一", review_comment: null, rejection_reason: null, created_at: daysAgo(3), updated_at: daysAgo(1) },
  { id: "aq-003", content_item_id: "ci-009", assignee_name: "高橋裕子", queue_status: "pending", priority: "normal", submitted_at: daysAgo(1), reviewed_at: null, reviewer_name: null, review_comment: null, rejection_reason: null, created_at: daysAgo(1), updated_at: daysAgo(1) },
  { id: "aq-004", content_item_id: "ci-010", assignee_name: "田中美咲", queue_status: "pending", priority: "high", submitted_at: daysAgo(1), reviewed_at: null, reviewer_name: null, review_comment: null, rejection_reason: null, created_at: daysAgo(1), updated_at: daysAgo(1) },
  { id: "aq-005", content_item_id: "ci-012", assignee_name: "鈴木花子", queue_status: "in_review", priority: "normal", submitted_at: daysAgo(2), reviewed_at: null, reviewer_name: "鈴木花子", review_comment: null, rejection_reason: null, created_at: daysAgo(2), updated_at: daysAgo(1) },
  { id: "aq-006", content_item_id: "ci-013", assignee_name: "山田太郎", queue_status: "pending", priority: "low", submitted_at: daysAgo(1), reviewed_at: null, reviewer_name: null, review_comment: null, rejection_reason: null, created_at: daysAgo(1), updated_at: daysAgo(1) },
  { id: "aq-007", content_item_id: "ci-001", assignee_name: "田中美咲", queue_status: "approved", priority: "high", submitted_at: daysAgo(10), reviewed_at: daysAgo(8), reviewer_name: "田中美咲", review_comment: "品質基準を満たしています。公開可。", rejection_reason: null, created_at: daysAgo(10), updated_at: daysAgo(8) },
  { id: "aq-008", content_item_id: "ci-007", assignee_name: "佐藤健一", queue_status: "rejected", priority: "normal", submitted_at: daysAgo(5), reviewed_at: daysAgo(3), reviewer_name: "佐藤健一", review_comment: "薬機法表示が不足。ブランドルール違反3箇所。", rejection_reason: "薬機法に関する表示が不足しています。「必ず効果がある」という表現は薬機法に抵触する可能性があります。修正後に再提出してください。", created_at: daysAgo(5), updated_at: daysAgo(3) },
  { id: "aq-009", content_item_id: "ci-017", assignee_name: "高橋裕子", queue_status: "pending", priority: "normal", submitted_at: daysAgo(1), reviewed_at: null, reviewer_name: null, review_comment: null, rejection_reason: null, created_at: daysAgo(1), updated_at: daysAgo(1) },
  { id: "aq-010", content_item_id: "ci-018", assignee_name: "田中美咲", queue_status: "rejected", priority: "high", submitted_at: daysAgo(6), reviewed_at: daysAgo(4), reviewer_name: "田中美咲", review_comment: "文字数不足。Amazon出品ガイドライン準拠確認要。", rejection_reason: "文字数が推奨基準を下回っています。また、ブランドルール違反が2箇所確認されました。内容を充実させた上で再提出してください。", created_at: daysAgo(6), updated_at: daysAgo(4) },
  { id: "aq-011", content_item_id: "ci-020", assignee_name: "鈴木花子", queue_status: "pending", priority: "normal", submitted_at: hoursAgo(6), reviewed_at: null, reviewer_name: null, review_comment: null, rejection_reason: null, created_at: hoursAgo(6), updated_at: hoursAgo(6) },
  { id: "aq-012", content_item_id: "ci-006", assignee_name: "高橋裕子", queue_status: "approved", priority: "normal", submitted_at: daysAgo(8), reviewed_at: daysAgo(6), reviewer_name: "高橋裕子", review_comment: "ブランドトーン適合。薬機法表示も問題なし。", rejection_reason: null, created_at: daysAgo(8), updated_at: daysAgo(6) },
];

export const reviewHistories: ReviewHistory[] = [
  { id: "rh-001", approval_queue_item_id: "aq-007", action: "submitted", actor_name: "山田太郎", comment: "楽天向けSandroワンピースの商品説明文を提出します。", diff_summary: null, acted_at: daysAgo(10), created_at: daysAgo(10) },
  { id: "rh-002", approval_queue_item_id: "aq-007", action: "approved", actor_name: "田中美咲", comment: "品質基準を満たしています。ブランドトーンも適切。公開承認します。", diff_summary: "ブランドルール違反: 0件", acted_at: daysAgo(8), created_at: daysAgo(8) },
  { id: "rh-003", approval_queue_item_id: "aq-008", action: "submitted", actor_name: "山田太郎", comment: "Amazon向けDiptyqueオードパルファンの説明文を提出します。", diff_summary: null, acted_at: daysAgo(5), created_at: daysAgo(5) },
  { id: "rh-004", approval_queue_item_id: "aq-008", action: "rejected", actor_name: "佐藤健一", comment: "薬機法に関する表示が不足しています。「必ず効果がある」という表現は薬機法に抵触する可能性があります。また、成分表記と使用上の注意の追記が必要です。修正後に再提出してください。", diff_summary: "ブランドルール違反: 3件（禁止表現「必ず効果」「確実に」「医師推奨」）", acted_at: daysAgo(3), created_at: daysAgo(3) },
  { id: "rh-005", approval_queue_item_id: "aq-010", action: "submitted", actor_name: "鈴木花子", comment: "Amazon向けClodie Pierlotフリルブラウスの説明文を提出します。", diff_summary: null, acted_at: daysAgo(6), created_at: daysAgo(6) },
  { id: "rh-006", approval_queue_item_id: "aq-010", action: "rejected", actor_name: "田中美咲", comment: "文字数が推奨基準60文字を下回っています。Amazonの商品説明は最低100文字以上を推奨します。ブランドルール違反もあるため、内容を見直してください。", diff_summary: "文字数: 60文字（推奨100文字以上）、ブランドルール違反: 2件", acted_at: daysAgo(4), created_at: daysAgo(4) },
  { id: "rh-007", approval_queue_item_id: "aq-012", action: "submitted", actor_name: "山田太郎", comment: "自社EC向けDiptyqueキャンドルの商品説明文を提出します。", diff_summary: null, acted_at: daysAgo(8), created_at: daysAgo(8) },
  { id: "rh-008", approval_queue_item_id: "aq-012", action: "approved", actor_name: "高橋裕子", comment: "ブランドトーンが非常に適切です。五感に訴えかける表現が効果的。薬機法表示も問題ありません。承認します。", diff_summary: "ブランドルール違反: 0件、コンプライアンススコア: 100", acted_at: daysAgo(6), created_at: daysAgo(6) },
  { id: "rh-009", approval_queue_item_id: "aq-001", action: "submitted", actor_name: "鈴木花子", comment: "楽天向けSandroツイードジャケットの説明文を提出します。ブランドルール違反1件がありますが、許容範囲と判断しました。", diff_summary: null, acted_at: daysAgo(2), created_at: daysAgo(2) },
  { id: "rh-010", approval_queue_item_id: "aq-002", action: "submitted", actor_name: "山田太郎", comment: "自社EC向けMajeプリーツスカートの説明文を提出します。", diff_summary: null, acted_at: daysAgo(3), created_at: daysAgo(3) },
  { id: "rh-011", approval_queue_item_id: "aq-002", action: "comment", actor_name: "佐藤健一", comment: "レビュー開始しました。ブランドボイスの確認とチャネルテンプレート準拠を確認中です。", diff_summary: null, acted_at: daysAgo(1), created_at: daysAgo(1) },
  { id: "rh-012", approval_queue_item_id: "aq-003", action: "submitted", actor_name: "山田太郎", comment: "自社EC向けLa Redouteバスタオルの説明文を提出します。GOTS認証の表記を含めました。", diff_summary: null, acted_at: daysAgo(1), created_at: daysAgo(1) },
  { id: "rh-013", approval_queue_item_id: "aq-004", action: "submitted", actor_name: "鈴木花子", comment: "Amazon向けMajeレザーバッグの説明文です。2WAY仕様の訴求を強化しました。", diff_summary: null, acted_at: daysAgo(1), created_at: daysAgo(1) },
  { id: "rh-014", approval_queue_item_id: "aq-005", action: "submitted", actor_name: "山田太郎", comment: "自社EC向けClodie Pierlotパンツの説明文（v2）です。前回のフィードバックを反映しました。", diff_summary: "文字数: 95文字→115文字。スタイルアップ効果の記述追加。", acted_at: daysAgo(2), created_at: daysAgo(2) },
  { id: "rh-015", approval_queue_item_id: "aq-005", action: "comment", actor_name: "鈴木花子", comment: "レビュー中です。ブランドトーンの確認が取れました。シルエット表現が適切です。", diff_summary: null, acted_at: daysAgo(1), created_at: daysAgo(1) },
  { id: "rh-016", approval_queue_item_id: "aq-006", action: "submitted", actor_name: "高橋裕子", comment: "楽天向けLa Redouteテーブルランプの説明文を提出します。", diff_summary: null, acted_at: daysAgo(1), created_at: daysAgo(1) },
  { id: "rh-017", approval_queue_item_id: "aq-009", action: "submitted", actor_name: "山田太郎", comment: "Amazon向けSandroツイードジャケットの説明文を提出します。", diff_summary: null, acted_at: daysAgo(1), created_at: daysAgo(1) },
  { id: "rh-018", approval_queue_item_id: "aq-011", action: "submitted", actor_name: "鈴木花子", comment: "Amazon向けLa Redouteバスタオルの説明文を提出します。", diff_summary: null, acted_at: hoursAgo(6), created_at: hoursAgo(6) },
];

export function generateTrendData(days: number): TrendDataPoint[] {
  const data: TrendDataPoint[] = [];
  for (let i = days - 1; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    data.push({
      date: `${d.getMonth() + 1}/${d.getDate()}`,
      approved_count: Math.floor(Math.random() * 5) + 2,
      published_count: Math.floor(Math.random() * 4) + 1,
    });
  }
  return data;
}

export function getRecentActivity(): ActivityItem[] {
  const sorted = [...reviewHistories].sort(
    (a, b) => new Date(b.acted_at).getTime() - new Date(a.acted_at).getTime()
  );
  return sorted.slice(0, 5).map((rh) => {
    const aq = approvalQueueItems.find((a) => a.id === rh.approval_queue_item_id);
    const ci = aq ? contentItems.find((c) => c.id === aq.content_item_id) : null;
    return {
      id: rh.id,
      action: rh.action,
      actor_name: rh.actor_name,
      content_title: ci?.title ?? "不明なコンテンツ",
      acted_at: rh.acted_at,
    };
  });
}

export function getChannelDistribution() {
  const dist: Record<string, number> = {};
  for (const ci of contentItems) {
    const label = ci.channel === "rakuten" ? "楽天市場" : ci.channel === "amazon" ? "Amazon" : "自社EC";
    dist[label] = (dist[label] ?? 0) + 1;
  }
  return Object.entries(dist).map(([channel, count]) => ({ channel, count }));
}

export function getDashboardKPIs() {
  const pendingCount = approvalQueueItems.filter((a) => a.queue_status === "pending").length;
  const total30d = contentItems.filter((c) => {
    const created = new Date(c.created_at);
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
    return created >= thirtyDaysAgo;
  });
  const publishedCount = total30d.filter((c) => c.status === "published").length;
  const publishRate = total30d.length > 0 ? Math.round((publishedCount / total30d.length) * 1000) / 10 : 0;
  const completedQueue = approvalQueueItems.filter((a) => a.reviewed_at);
  const avgReviewHours = completedQueue.length > 0 ? Math.round(completedQueue.reduce((sum, a) => {
    const submitted = new Date(a.submitted_at).getTime();
    const reviewed = new Date(a.reviewed_at!).getTime();
    return sum + (reviewed - submitted) / (1000 * 60 * 60);
  }, 0) / completedQueue.length * 10) / 10 : 0;
  const activeSkus = skus.filter((s) => s.status === "active").length;
  const coveredSkus = new Set(contentItems.filter((c) => ["approved", "published"].includes(c.status)).map((c) => c.sku_id)).size;
  const skuCoverage = activeSkus > 0 ? Math.round((coveredSkus / activeSkus) * 1000) / 10 : 0;
  const completedAll = approvalQueueItems.filter((a) => ["approved", "rejected"].includes(a.queue_status));
  const rejectedCount = completedAll.filter((a) => a.queue_status === "rejected").length;
  const rejectionRate = completedAll.length > 0 ? Math.round((rejectedCount / completedAll.length) * 1000) / 10 : 0;
  return {
    pending_count: pendingCount, pending_trend: -2,
    publish_rate: publishRate, publish_rate_trend: 3.5,
    avg_review_hours: avgReviewHours, avg_review_trend: -1.2,
    sku_coverage: skuCoverage, sku_coverage_trend: 5.0,
    rejection_rate: rejectionRate, rejection_rate_trend: -2.1,
  };
}

export function getSparklineData(metric: string): number[] {
  const values: Record<string, number[]> = {
    publish_rate: [12, 15, 14, 18, 16, 20, 19],
    avg_review_hours: [48, 45, 42, 38, 40, 36, 34],
    sku_coverage: [25, 28, 30, 32, 35, 38, 40],
    rejection_rate: [35, 32, 28, 25, 22, 20, 18],
  };
  return values[metric] ?? [0, 0, 0, 0, 0, 0, 0];
}
