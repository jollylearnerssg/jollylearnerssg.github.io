# Putting Jolly Learners online with GitHub Pages

GitHub Pages hosts the website for free. Your address will be **https://YOUR-USERNAME.github.io**. You can add your own address (like jollylearners.com) later.

The site's files will be public on GitHub. They're public on the website anyway, and your `backups` folder and the full-size art originals on your Desktop are never uploaded.

---

## Step 1: Create the GitHub account (you)
1. Go to **github.com/signup**.
2. Use your **Jolly Learners Gmail** (jollylearnerssg@gmail.com).
3. Choose a password (save it in your password manager).
4. **Username:** this becomes your web address, so pick it carefully. Try **`jollylearners`** first. If it's taken, **`jollylearnerssg`** is a good second choice.
5. Finish the puzzle, then enter the code GitHub emails you.
6. If asked about plans, choose **Free**.
7. Recommended: turn on two-factor sign-in (GitHub → your picture → **Settings** → **Password and authentication**). GitHub asks most accounts to do this anyway.

## Step 2: Connect this Mac to the new account (you, about 2 minutes)
This lets Claude upload the website for you. Your existing GitHub account stays connected too.

1. Open the **Terminal** app (or the Terminal panel in the Claude app).
2. Type this and press Return:
   ```
   gh auth login
   ```
3. Answer the questions with the arrow keys and Return:
   - *Where do you use GitHub?* → **GitHub.com**
   - *Preferred protocol?* → **HTTPS**
   - *Authenticate Git with your GitHub credentials?* → **Yes**
   - *How would you like to authenticate?* → **Login with a web browser**
4. It shows a one-time code. Press Return, and a browser page opens. **Make sure you're signed in as the new Jolly Learners account** (not your other one), enter the code, and click **Authorize**.
5. Back in Terminal you should see "Logged in as jollylearners" (or your chosen name).

## Step 3: Publish (Claude)
Tell Claude: **"I've made the account, please publish the site."** Claude will:
- create a public repository called `jollylearnerssg.github.io`,
- upload the website (without the `backups` folder),
- turn on GitHub Pages,
- update the link-preview tags and sitemap if your username isn't `jollylearners`,
- check the live site once it's up (usually 1–5 minutes).

## Updating the live site later
Make your changes as usual (Edit mode, or ask Claude). Then tell Claude **"publish my changes"**. The live site updates within a few minutes.

Edit mode only works on your own computer. Visitors to the live site never see the Edit button, and they can't change your pages.

---

## After it's live: help Google find you
1. Go to **search.google.com/search-console** and sign in with your Jolly Learners Gmail.
2. Click **Add property**, choose **URL prefix**, and enter your address (e.g. `https://jollylearnerssg.github.io/`).
3. For verification, choose **HTML tag**. Copy the tag it shows and send it to Claude to add to the Home page, then publish. Then click **Verify**.
4. In the left menu, open **Sitemaps**, type `sitemap.xml`, and click **Submit**.

Google usually starts listing a new site within a few days to a couple of weeks.

## Optional: your own web address
If you buy a name like `jollylearners.com`, Claude can connect it to GitHub Pages. You'd change a few settings at the company you bought it from, and the GitHub address keeps working as a backup.
