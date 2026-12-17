# Tally setup

Five files, all in the same folder (the repo root):

```
index.html   style.css   app.js   schema.sql   README.md
```

`schema.sql` and `README.md` are only for you. The site itself uses the first three.

## 1. Create the database (Supabase, free)

1. Sign up at supabase.com and click **New project**. Pick any name, set a database password, choose the closest region.
2. When the project is ready, open **SQL Editor > New query**, paste everything from `schema.sql`, and press **Run**. This creates one private row of data per user, locked down so nobody can read anyone else's budget.
3. Open **Project Settings > API**. Copy the **Project URL** and the **anon public** key.
4. Open `app.js` and replace `YOUR_SUPABASE_URL` and `YOUR_SUPABASE_ANON_KEY` at the top with those two values. The anon key is safe to publish because the row-level security policy protects the data.

## 2. Configure sign-in

In Supabase, open **Authentication > Sign In / Providers > Email**.

- For personal use, turn off **Confirm email** so new accounts work instantly. Leave it on if you want email verification.
- After you know your site address (step 3), open **Authentication > URL Configuration** and set **Site URL** to it, for example `https://yourname.github.io/tally/`.

## 3. Host it on GitHub Pages (free)

1. Create a GitHub account if you don't have one, then click **New repository**. Name it `tally`, set it to Public, and create it.
2. Click **uploading an existing file**, drag in `index.html`, `style.css`, and `app.js` (with your keys filled in), and commit.
3. Go to **Settings > Pages**. Under **Build and deployment**, choose **Deploy from a branch**, select `main` and `/ (root)`, and save.
4. After a minute your app is live at `https://YOURNAME.github.io/tally/`.

To update the app later, edit a file on GitHub (pencil icon) or upload a new copy. The site refreshes in about a minute.

## Test locally first (optional)

In the project folder run `python3 -m http.server 8000` and open `http://localhost:8000`.

## How the numbers work

- **Account balance** = the balance you entered + every transaction on that account.
- **Left to budget** = income this month minus the sum of planned amounts.
- **Envelope available** = planned + money moved in - money moved out - spending, for the selected month.
- Account transfers create two linked transactions (one on each account). Envelope moves are listed under your default account and don't change its balance.
- Everything is saved to Supabase automatically a moment after each change.

## Not included yet

Editing an existing transaction (delete and re-add for now), rollover of unspent envelope money between months, recurring bills, and CSV import.
