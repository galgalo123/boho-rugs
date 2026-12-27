# Owner’s guide

## Looking after your rugs

Go to `/admin` on your website and sign in. It works the same on a phone and a computer.

**Add a rug.** Tap **Add a rug**. Fill in the name, price and size, choose your photos, and save. Leave the price empty and customers see "Ask for price". The first photo is the cover, and you can choose another.

**Mark a rug sold.** On **Your rugs**, tap **Mark as sold** beside it. It leaves the shop and joins the gallery. If you tapped by mistake, tap **Undo**.

**Hold a rug for someone.** Open the rug, change its status to **Reserved**, and save. Customers still see it but can't order it.

**Hide a rug.** Open it, change its status to **Hidden**, and save. Only you can see it.

**Sell a rug on the website.** Customers tap **Buy now** and pay with M-Pesa. The rug is held for them for 30 minutes. Once they pay, it moves to the gallery and shows under **Orders**. A rug with no price still sends people to WhatsApp.

**Change your WhatsApp number or page texts.** Open **Settings**. About, Rug care and Policies already have text, which you can change. Where a page has no text yet, you can start from our draft. Anything in [square brackets] is for you to fill in. Customers won't see that page's text until every bracket is filled in or removed.

## Orders

Payments are only pretend for now. On this computer, the order page shows a **Test payment** box where you choose what the customer does. No prompt is sent and no money moves. A test order does mark the rug as sold, so cancel the order afterwards to put the rug back in the shop.

**A rug from the shop.** The customer pays for the rug first. Agree the delivery fee with them, type it into the order and tap **Save fee**. The same link then takes the fee. **Mark as sent** appears once it is paid.

**A custom rug.**

1. Agree the design and price on WhatsApp.
2. Go to **Orders**, tap **New custom order** and fill it in.
3. Tap **Send payment link on WhatsApp**. The link asks for the 50% deposit. Don't start until the order says it is paid.
4. When the rug is finished, tap **Mark as packed**, and add the delivery fee if you haven't.
5. On the day of delivery, tap **Mark as sent**. The same link now asks for the balance. Keep the rider there until the order says **Paid in full**. The page changes by itself.

**Needs you.** This box appears on **Orders** when money needs sorting out by hand, for example when someone paid after the rug was gone. The website never sends refunds. Once you have dealt with it, open the order and tap **I've sorted this**.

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
