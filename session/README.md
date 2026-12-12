# 👻 Phantom-MD Session Configuration

This folder is used to restore your Phantom-MD WhatsApp connection without scanning a new QR code or requesting a new pairing code every time the bot restarts.

## 🔑 Method 1: Configure Using a Session ID (Recommended)

1. Generate your Phantom-MD Session ID using the official Phantom-MD pairing method.
2. Copy the **complete Session ID** exactly as generated.
3. Open the `SESSION_ID` file inside this `session` folder.
4. Paste your Session ID after `SESSION_ID=`.

   Example:

   ```env
   SESSION_ID=PHANTOM-MD:YOUR_COMPLETE_SESSION_ID
   ```

5. Save the file.
6. Restart Phantom-MD.

**Important:** Your Session ID must begin with `PHANTOM-MD:`. Do not remove the prefix, modify the ID, or leave out any part of it.

## 📦 Method 2: Configure Using an Exported Session

If you already have an exported Phantom-MD session bundle:


1. Locate the `creds.json` file on your whatsapp or you can also download it in the pairing website after pairing.
2. Download the file
3. Upload the exported `creds.json` file inside this `session` folder.
4. Make sure the file is named exactly `creds.json`.
5. Restart Phantom-MD.

**Note:** Use a `creds.json` exported in Phantom-MD's supported session format. An ordinary authentication file from another bot setup may not be compatible.

## ☁️ Hosting Configuration

If you are deploying Phantom-MD on a hosting platform:

1. Open your service's environment variables.
2. Add a variable named `SESSION_ID`.
3. Paste your complete Phantom-MD Session ID as its value.
4. Save the changes and restart or redeploy your service.

The environment variable can be used instead of the local `session/SESSION_ID` file.

## 🔒 Session Security

- Never share your Session ID with anyone.

## ⚠️ Troubleshooting

**Bot is not connecting?**
- Confirm that the Session ID is complete.
- Confirm that it starts with `PHANTOM-MD:`.
- Check that you have not added unnecessary spaces or quotation marks.
- Confirm that your hosting environment variable is named exactly `SESSION_ID`.
- Check the hosting logs for session restoration errors.

---

**PHANTOM-MD | OFFICIAL**

*Your session. Your connection. Your Phantom experience.*
