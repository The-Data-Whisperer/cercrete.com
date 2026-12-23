# Cercrete Global Solutions website

Static website (no build step). Open `index.html` locally, or host it on GitHub Pages.

## Publish on GitHub Pages
1. Create a **public** repository (for example `cercrete-website`) and upload everything in this folder, with `index.html` at the top level.
2. Repository **Settings > Pages**: Source = "Deploy from a branch", Branch = `main`, folder `/ (root)`.
3. Custom domain: in Settings > Pages enter your domain, tick "Enforce HTTPS" once it is available, and add a file named `CNAME` containing only the domain (for example `www.yourdomain.com`).

## DNS records at the domain registrar (Network Solutions)
For the root domain, add four A records:
185.199.108.153, 185.199.109.153, 185.199.110.153, 185.199.111.153

For `www`, add a CNAME record pointing to `<github-username>.github.io`.

DNS changes can take from a few minutes to 48 hours to take effect.
