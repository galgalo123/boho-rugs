# Owner’s guide

## Looking after your rugs

Go to `/admin` on your website and sign in. It works the same on a phone and a computer.

**Add a rug.** Tap **Add a rug**. Fill in the name, price and size, choose your photos, and save. Leave the price empty and customers see "Ask for price". The first photo is the cover, and you can choose another.

**Mark a rug sold.** On **Your rugs**, tap **Mark as sold** beside it. It leaves the shop and joins the gallery. If you tapped by mistake, tap **Undo**.

**Hold a rug for someone.** Open the rug, change its status to **Reserved**, and save. Customers still see it but can't order it.

**Hide a rug.** Open it, change its status to **Hidden**, and save. Only you can see it.

**Change your WhatsApp number or page texts.** Open **Settings**. About, Rug care and Policies already have text, which you can change. Where a page has no text yet, you can start from our draft. Anything in [square brackets] is for you to fill in. Customers won't see that page's text until every bracket is filled in or removed.

## Resetting your password

You need the computer this folder is on. Stop the website first (press Ctrl+C where it is running), then run:

```powershell
npm run set-password
```

Nothing shows while you type. That is normal. This changes the password for the website on this computer. For the live website, see [Putting it online](launch.md).

## Seeing the website on this computer

```powershell
npm run dev
```

Then open http://localhost:3000. Only one copy can run at a time.

Your rugs are saved in the `.data` folder. **Copy that folder somewhere safe now and then**, with the website stopped first (Ctrl+C). It is not backed up anywhere else.
