# CVR仕掛け図鑑 · CVR Patterns

[公開ギャラリー](https://cvr-patterns.sakimyto.com/) · [English gallery](https://cvr-patterns.sakimyto.com/?lang=en)

LPやSaaSでユーザーが判断に迷う場面から選べる、日英24件の動作見本です。見本を試し、計測する行動・採用を見直す条件・単独で動く参照HTMLをまとめて持ち帰れます。

| ID | 探せる仕掛け |
| --- | --- |
| 001–008 | 時間・料金の試算、条件別デモ、作業の変更前後、現状コスト、ミニサンドボックス、比較表、時間比較バー |
| 009–016 | 導入診断、自己診断、職種別タブ、段階フォーム、プレビュー、懸念別FAQ、障壁の解消、フォーム完了度 |
| 017–024 | スクラッチ、理解確認、目標進捗、初期設定、次の一手、任意の離脱質問、結果カード、復帰できるスタンプ帳 |

全件のIDと説明は [静的カタログ](https://cvr-patterns.sakimyto.com/api/v1/catalog.json) からも取得できます。

## Skillを追加する

```sh
npx skills add sakimyto/cvr-patterns --skill cvr-patterns
```

## 手元で触る

Node.js 22以上を使用します。ギャラリーとCLIは無依存です。

```sh
node scripts/cvr.mjs gallery --open
```

ブラウザを自分で選ぶ場合は `--open` を省き、表示されたURLを開きます。仕掛けを選択し、トレイから移植仕様をコピーできます。共有用リンクは同じギャラリーの候補IDを開きます。ローカルURLの有効範囲は起動中の同じ端末です。通常のギャラリーは Ctrl+C で終了します。

## AIへ選択を渡す

```sh
node scripts/cvr.mjs pick --ids 001,009 --lang ja
```

表示されたURLで見本を試し、「この仕掛けを選ぶ」→「AIに選択を渡す」と進むと、選んだ仕様とメモが標準出力に戻ります。待受はループバック上で1回の受信または10分で終了します。公開ギャラリー向けの静的ファイルと選択時のローカルギャラリーは同じデータから生成します。

エージェント向けの入口はルートの [SKILL.md](SKILL.md) です。ローカルで組み込むときはこのディレクトリをひとつのSkillとして読み込み、`scripts/` と `assets/` を一緒に配置します。

```sh
node scripts/cvr.mjs list --lang en
node scripts/cvr.mjs search 試運転
node scripts/cvr.mjs get 009
node scripts/cvr.mjs prompt --ids 020,001
node scripts/cvr.mjs info
```

## 静的配信とテスト

```sh
node scripts/build.mjs
node --test tests/*.test.mjs
```

`dist/` にギャラリー、`api/v1/catalog.json`、日英の `catalog.tsv`、個別仕様 `p/<id>.txt`、単独で動く `demo/<id>.html` を生成します。ギャラリーはHTTP配信を前提とします。コピー用の仕様末尾には、見本と同じHTMLが入ります。

ブラウザ検証にはBunとChrome for TestingまたはPlaywrightのChromiumを使います。

```sh
bun install --frozen-lockfile
CVR_CHROME_PATH="/path/to/chrome" bun run test:browser
```

`playwright-core install chromium` で既定のChromiumを準備している場合は、環境変数を省略できます。ブラウザ検証は24件すべての日英で、結果から次の行動へ進み、計測が重複しないことを確認します。代表例では診断8通り、チェックリスト8状態、試算の全41入力、キーボード・狭幅画面、実際のCLIへの引き渡しを確認します。

同じ架空の料金ページへ001を移植した比較では、通常指示が6/8、Skill付きが8/8でした。差は計測の重複と記録内容でした。[比較条件と実測結果](tests/transfer/protocol.md)

本番はCloudflare Workersの静的アセットで配信しています。対象アカウントの認証を確認した環境で `wrangler deploy` を実行すると、設定内のビルドが `dist/` を生成し、専用サブドメインへ配備します。
