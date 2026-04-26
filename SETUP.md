# X Clone セットアップ手順

## 1. Node.js のインストール

https://nodejs.org からLTS版をダウンロードしてインストール。

## 2. Supabase のセットアップ

1. https://supabase.com にアクセスしてプロジェクトを作成
2. **SQL Editor** を開き、`supabase_setup.sql` の内容をすべてコピーして実行
3. **Settings > API** から以下の値をコピー:
   - `Project URL`
   - `anon / public` キー

## 3. 環境変数の設定

```bash
# プロジェクトルートで実行
cp .env.local.example .env.local
```

`.env.local` を開いて値を入力:

```
NEXT_PUBLIC_SUPABASE_URL=https://あなたのプロジェクトID.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=あなたのanonキー
```

> ⚠️ `.env.local` は `.gitignore` に含まれているので GitHub にはアップロードされません！

## 4. ローカルで動かす

```bash
npm install
npm run dev
```

http://localhost:3000 で確認。

## 5. GitHub にアップロード

```bash
git init
git add .
git commit -m "initial commit"
```

GitHub で新しいリポジトリを作成（Public または Private）:

```bash
git remote add origin https://github.com/あなたのユーザー名/x-clone.git
git branch -M main
git push -u origin main
```

## 6. Vercel へのデプロイ（推奨）

1. https://vercel.com にアクセスして GitHub でサインイン
2. **New Project** → GitHub リポジトリを選択
3. **Environment Variables** に `.env.local` の値を入力:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
4. **Deploy** をクリック

> ✅ Vercel の環境変数はダッシュボードで管理されるため GitHub には含まれません。

## Supabase Auth の設定

Supabase ダッシュボード > **Authentication > URL Configuration** で:
- **Site URL**: `https://あなたのVercelドメイン.vercel.app`
- **Redirect URLs**: `https://あなたのVercelドメイン.vercel.app/**`

を設定してください。
