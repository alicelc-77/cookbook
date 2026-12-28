// The invitation somebody gets by email. The app shows it, and api/invite.js sends it, so both always look the same.
// Mail programs know little: tables, styles on the element itself, and PNG pictures from a full address.
const letter = ({ from, book, home, link, base = "" }) => {
  const e = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`), who = e(from), font = "font-family:'Baloo Bhaijaan 2','Trebuchet MS',Verdana,sans-serif;";
  const subject = `${from} invited you to Cook Book`, first = home ? `${from} wants to cook together with you at home.` : book ? `${from} wants to share the cook book “${book}” with you.` : `${from} wants to swap recipes with you.`;
  const then = home ? "Share your recipes, cook books, week and one shopping list. You each keep your own profile and notes." : "Keep the recipes you love, plan your week and write one shopping list together.", small = `The link works for 14 days. If you don't know ${from}, you can ignore this email.`;
  return { subject, text: `${first}\n\n${then}\n\nJoin here: ${link}\n\n${small}`,
    html: `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="light only"><title>${e(subject)}</title><style>@import url('https://fonts.googleapis.com/css2?family=Baloo+Bhaijaan+2:wght@500;800&display=swap');</style></head>
<body style="margin:0;padding:0;background:#ff6200"><div style="display:none;max-height:0;overflow:hidden">${e(first)}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="#ff6200" style="background:#ff6200"><tr><td align="center" style="padding:36px 16px 0">
<img src="${e(base)}assets/mail-logo.png" width="150" height="97" alt="Cook Book" style="display:block;border:0;margin:0 auto 26px">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="#ffffff" style="max-width:480px;background:#ffffff;border-radius:24px"><tr><td align="center" style="padding:40px 32px 34px;${font}color:#171717">
<h1 style="margin:0 0 14px;font-size:32px;line-height:1.12;font-weight:800;color:#171717;text-wrap:balance">${who} invited you to Cook&nbsp;Book</h1>
<p style="margin:0 0 6px;font-size:18px;line-height:1.45;font-weight:500;text-wrap:balance">${e(first)}</p><p style="margin:0 0 28px;font-size:18px;line-height:1.45;font-weight:500;text-wrap:balance">${then}</p>
<table role="presentation" cellpadding="0" cellspacing="0" border="0"><tr><td align="center" bgcolor="#000000" style="background:#000000;border-radius:12px"><a href="${e(link)}" style="display:inline-block;padding:17px 34px 14px;${font}font-size:20px;line-height:1;font-weight:800;color:#ffffff;text-decoration:none">Join ${who}</a></td></tr></table>
<p style="margin:28px 0 0;font-size:14px;line-height:1.5;color:#727272">${e(small)}</p>
</td></tr></table>
<img src="${e(base)}assets/mail-crew.png" width="400" alt="" style="display:block;border:0;width:100%;max-width:400px;height:auto;margin:34px auto 0">
</td></tr></table></body></html>` };
};
// A name goes into an email to a stranger, so it can't carry a link or a message.
const safeName = (s, most = 40) => String(s || "").replace(/https?:\/\/\S*|www\.\S*/gi, "").replace(/[<>/\\@:\r\n\t]/g, " ").replace(/\.(?=\S)/g, " ").replace(/\s+/g, " ").trim().slice(0, most);
if (typeof module !== "undefined") module.exports = { letter, safeName };
