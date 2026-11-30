# CVR仕掛け図鑑 · CVR Patterns

LPやSaaSでユーザーが判断に迷う場面から、移植できる操作例を探すローカル試作です。日英の見本、計測する行動、採用を見直す条件を一緒に持ち帰れます。

| ID | 仕掛け | 想定する場面 |
| --- | --- | --- |
| 001 | 節約時間の試算器 | 製品でどれだけ時間が戻るかを自分の作業件数で確かめたい |
| 009 | 3問で選ぶ導入ガイド | 目的と使える時間に合う最初の一歩を決めたい |
| 020 | 初期設定チェックリスト | 最初の試運転までに残っている準備を確認したい |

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

`playwright-core install chromium` で既定のChromiumを準備している場合は、環境変数を省略できます。ブラウザ検証は日英の操作、診断8通り、チェックリスト8状態、試算の全41入力、キーボード・狭幅画面、実際のCLIへの引き渡しを確認します。

同じ架空の料金ページへ001を移植した比較では、通常指示が6/8、Skill付きが8/8でした。差は計測の重複と記録内容でした。[比較条件と実測結果](tests/transfer/protocol.md)
