const settings = require('../settings');
const fs = require('fs');
const path = require('path');

async function helpCommand(sock, chatId, message, channelLink = global.channelLink) {
    const helpMessage = `
╭━━━〔 ✦ ━━━━━━━━━━━╮
   *꧁༺ 𝙋𝙃𝘼𝙉𝙏𝙊𝙈-𝙈𝘿 ༻꧂*  
   Version: *${settings.version || '3.0.0'}*
   by ${settings.botOwner || 'Phantom-MD'}
   YT : ${global.ytch}
╰━━━━━━━━━━━━━━━━━━━╯

*✦ 𝘼𝙑𝘼𝙄𝙇𝘼𝘽𝙇𝙀 𝘾𝙊𝙈𝙈𝘼𝙉𝘿𝙎 ✦*

╭━━━〔 ✦ ━━━━━━━━━━━╮
🌐 *𝙂𝙀𝙉𝙀𝙍𝘼𝙇 𝘾𝙊𝙈𝙈𝘼𝙉𝘿𝙎*:
║ ➤ .help or .menu
║ ➤ .ping
║ ➤ .alive
║ ➤ .tts <text>
║ ➤ .owner
║ ➤ .joke
║ ➤ .quote
║ ➤ .fact
║ ➤ .weather <city>
║ ➤ .news\n║ ➤ .reminder
║ ➤ .attp <text>
║ ➤ .lyrics <song_title>
║ ➤ .8ball <question>
║ ➤ .groupinfo
║ ➤ .staff or .admins 
║ ➤ .vv
║ ➤ .trt <text> <lang>
║ ➤ .ss <link>
║ ➤ .jid
║ ➤ .url
╰━━━━━━━━━━━━━━━━━━━╯ 

╭━━━〔 ✦ ━━━━━━━━━━━╮
👮‍♂️ *𝘼𝘿𝙈𝙄𝙉 𝘾𝙊𝙈𝙈𝘼𝙉𝘿𝙎*:
║ ➤ .ban @user
║ ➤ .promote @user
║ ➤ .demote @user
║ ➤ .mute <minutes>
║ ➤ .unmute
║ ➤ .delete or .del
║ ➤ .kick @user
║ ➤ .warnings @user
║ ➤ .warn @user
║ ➤ .antilink
║ ➤ .antibadword
║ ➤ .clear
║ ➤ .tag <message>
║ ➤ .tagall
║ ➤ .tagnotadmin
║ ➤ .hidetag <message>
║ ➤ .chatbot
║ ➤ .resetlink
║ ➤ .antitag <on/off>
║ ➤ .welcome <on/off>
║ ➤ .goodbye <on/off>
║ ➤ .setgdesc <description>
║ ➤ .setgname <new name>
║ ➤ .setgpp (reply to image)
╰━━━━━━━━━━━━━━━━━━━╯

╭━━━〔 ✦ ━━━━━━━━━━━╮
🔒 *𝙊𝙒𝙉𝙀𝙍 𝘾𝙊𝙈𝙈𝘼𝙉𝘿𝙎*:
║ ➤ .mode <public/private>
║ ➤ .clearsession
║ ➤ .antidelete
║ ➤ .cleartmp
║ ➤ .update
║ ➤ .settings
║ ➤ .setpp <reply to image>
║ ➤ .autoreact <on/off>
║ ➤ .autostatus <on/off>
║ ➤ .autostatus react <on/off>
║ ➤ .savestatus (reply to a status)
║ ➤ .savestatus <on/off> (auto-save)
║ ➤ .autotyping <on/off>
║ ➤ .autoread <on/off>
║ ➤ .anticall <on/off>
║ ➤ .pmblocker <on/off/status>
║ ➤ .pmblocker setmsg <text>
║ ➤ .setmention <reply to msg>
║ ➤ .mention <on/off>
╰━━━━━━━━━━━━━━━━━━━╯

╭━━━〔 ✦ ━━━━━━━━━━━╮
🎨 *𝙄𝙈𝘼𝙂𝙀 / 𝙎𝙏𝙄𝘾𝙆𝙀𝙍 𝘾𝙊𝙈𝙈𝘼𝙉𝘿𝙎*:
║ ➤ .blur <image>
║ ➤ .simage <reply to sticker>
║ ➤ .sticker <reply to image>
║ ➤ .removebg
║ ➤ .remini
║ ➤ .crop <reply to image>
║ ➤ .tgsticker <Link>
║ ➤ .meme
║ ➤ .take <packname> 
║ ➤ .emojimix <emj1>+<emj2>
║ ➤ .igs <insta link>
║ ➤ .igsc <insta link>
╰━━━━━━━━━━━━━━━━━━━╯  

╭━━━〔 ✦ ━━━━━━━━━━━╮
🖼️ *𝙋𝙄𝙀𝙎 𝘾𝙊𝙈𝙈𝘼𝙉𝘿𝙎*:
║ ➤ .pies <country>
║ ➤ .china 
║ ➤ .indonesia 
║ ➤ .japan 
║ ➤ .korea 
║ ➤ .hijab
╰━━━━━━━━━━━━━━━━━━━╯

╭━━━〔 ✦ ━━━━━━━━━━━╮
🎮 *𝙂𝘼𝙈𝙀 𝘾𝙊𝙈𝙈𝘼𝙉𝘿𝙎*:
║ ➤ .tictactoe @user
║ ➤ .hangman
║ ➤ .guess <letter>
║ ➤ .trivia
║ ➤ .answer <answer>
║ ➤ .truth
║ ➤ .dare
╰━━━━━━━━━━━━━━━━━━━╯

╭━━━〔 ✦ ━━━━━━━━━━━╮
🤖 *𝘼𝙄 𝘾𝙊𝙈𝙈𝘼𝙉𝘿𝙎*:
║ ➤ .gpt <question>
║ ➤ .gemini <question>
║ ➤ .imagine <prompt>
║ ➤ .flux <prompt>
║ ➤ .sora <prompt>
╰━━━━━━━━━━━━━━━━━━━╯

╭━━━〔 ✦ ━━━━━━━━━━━╮
🎯 *𝙁𝙐𝙉 𝘾𝙊𝙈𝙈𝘼𝙉𝘿𝙎*:
║ ➤ .compliment @user
║ ➤ .insult @user
║ ➤ .flirt 
║ ➤ .shayari
║ ➤ .goodnight
║ ➤ .roseday
║ ➤ .character @user
║ ➤ .wasted @user
║ ➤ .ship @user
║ ➤ .simp @user
║ ➤ .stupid @user [text]
╰━━━━━━━━━━━━━━━━━━━╯

╭━━━〔 ✦ ━━━━━━━━━━━╮
🔤 *𝙏𝙀𝙓𝙏𝙈𝘼𝙆𝙀𝙍*:
║ ➤ .metallic <text>
║ ➤ .ice <text>
║ ➤ .snow <text>
║ ➤ .impressive <text>
║ ➤ .matrix <text>
║ ➤ .light <text>
║ ➤ .neon <text>
║ ➤ .devil <text>
║ ➤ .purple <text>
║ ➤ .thunder <text>
║ ➤ .leaves <text>
║ ➤ .1917 <text>
║ ➤ .arena <text>
║ ➤ .hacker <text>
║ ➤ .sand <text>
║ ➤ .blackpink <text>
║ ➤ .glitch <text>
║ ➤ .fire <text>
╰━━━━━━━━━━━━━━━━━━━╯

╭━━━〔 ✦ ━━━━━━━━━━━╮
📥 *𝘿𝙊𝙒𝙉𝙇𝙊𝘼𝘿𝙀𝙍*:
║ ➤ .play <song_name>
║ ➤ .song <song_name>
║ ➤ .spotify <query>
║ ➤ .instagram <link>
║ ➤ .facebook <link>
║ ➤ .tiktok <link>
║ ➤ .video <song name>
║ ➤ .ytmp4 <Link>
╰━━━━━━━━━━━━━━━━━━━╯

╭━━━〔 ✦ ━━━━━━━━━━━╮
🧩 *𝙈𝙄𝙎𝘾*:
║ ➤ .heart
║ ➤ .horny
║ ➤ .circle
║ ➤ .lgbt
║ ➤ .lolice
║ ➤ .its-so-stupid
║ ➤ .namecard 
║ ➤ .oogway
║ ➤ .tweet
║ ➤ .ytcomment 
║ ➤ .comrade 
║ ➤ .gay 
║ ➤ .glass 
║ ➤ .jail 
║ ➤ .passed 
║ ➤ .triggered
╰━━━━━━━━━━━━━━━━━━━╯

╭━━━〔 ✦ ━━━━━━━━━━━╮
🖼️ *𝘼𝙉𝙄𝙈𝙀*:
║ ➤ .nom 
║ ➤ .poke 
║ ➤ .cry 
║ ➤ .kiss 
║ ➤ .pat 
║ ➤ .hug 
║ ➤ .wink 
║ ➤ .facepalm 
╰━━━━━━━━━━━━━━━━━━━╯

╭━━━〔 ✦ ━━━━━━━━━━━╮
💻 *𝙂𝙄𝙏𝙃𝙐𝘽 𝘾𝙊𝙈𝙈𝘼𝙉𝘿𝙎*:
║ ➤ .git
║ ➤ .github
║ ➤ .sc
║ ➤ .script
║ ➤ .repo
╰━━━━━━━━━━━━━━━━━━━╯

Join our channel for updates:\n${channelLink || 'https://whatsapp.com/channel/0029VbF1pVnInlqWtDAR6O0Q'}`;

    try {
        const imagePath = path.join(__dirname, '../assets/bot_image.png');
        
        if (fs.existsSync(imagePath)) {
            const imageBuffer = fs.readFileSync(imagePath);
            
            await sock.sendMessage(chatId, {
                image: imageBuffer,
                caption: helpMessage,
                contextInfo: {
                    forwardingScore: 1,
                    isForwarded: true,
                    forwardedNewsletterMessageInfo: {
                        newsletterJid: '120363432540825616@newsletter',
                        newsletterName: 'Phantom-MD',
                        serverMessageId: -1
                    }
                }
            },{ quoted: message });
        } else {
            console.error('Bot image not found at:', imagePath);
            await sock.sendMessage(chatId, { 
                text: helpMessage,
                contextInfo: {
                    forwardingScore: 1,
                    isForwarded: true,
                    forwardedNewsletterMessageInfo: {
                        newsletterJid: '120363432540825616@newsletter',
                        newsletterName: 'Phantom-MD',
                        serverMessageId: -1
                    } 
                }
            });
        }
    } catch (error) {
        console.error('Error in help command:', error);
        await sock.sendMessage(chatId, { text: helpMessage });
    }
}


// Compact menu preview. The full command list is opened only after the
// user taps the MAIN MENU button.
async function menuCommand(sock, chatId, message) {
    const uptimeSeconds = Math.floor(process.uptime());
    const days = Math.floor(uptimeSeconds / 86400);
    const hours = Math.floor((uptimeSeconds % 86400) / 3600);
    const minutes = Math.floor((uptimeSeconds % 3600) / 60);
    const seconds = uptimeSeconds % 60;
    const uptime = `${days}d ${hours}h ${minutes}m ${seconds}s`;
    const commandDir = path.join(__dirname);
    const commandCount = fs.readdirSync(commandDir)
        .filter(file => file.endsWith('.js')).length;
    const timestamp = Number(message?.messageTimestamp || 0);
    const ping = timestamp > 0
        ? `${Math.max(0, Date.now() - timestamp * 1000)} ms`
        : 'N/A';
    const now = new Date();
    const date = now.toLocaleDateString('en-GB', {
        day: '2-digit', month: 'short', year: 'numeric'
    });
    const time = now.toLocaleTimeString('en-GB', {
        hour: '2-digit', minute: '2-digit', second: '2-digit'
    });

    const caption = `
꧁༺ *PHANTOM-MD* ༻꧂

👑 Owner: *${settings.botOwner || 'Elvis'}*
📅 Date: *${date}*
🕒 Time: *${time}*

⚡ Ping: *${ping}*
⏱️ Uptime: *${uptime}*
📦 Version: *${settings.version || '1.0.0'}*
🧩 Commands: *${commandCount}*

_Tap below to explore all commands._`;

    const imagePath = path.join(__dirname, '../assets/bot_image.png');
    const messageContent = {
        caption,
        buttons: [{
            buttonId: '.phantom_main_menu',
            buttonText: { displayText: 'MAIN MENU' },
            type: 1
        }],
        headerType: 4,
        contextInfo: {
            forwardingScore: 1,
            isForwarded: true,
            forwardedNewsletterMessageInfo: {
                newsletterJid: '120363432540825616@newsletter',
                newsletterName: 'Phantom-MD',
                serverMessageId: -1
            }
        }
    };

    if (fs.existsSync(imagePath)) {
        messageContent.image = fs.readFileSync(imagePath);
    } else {
        messageContent.text = caption;
        delete messageContent.caption;
        delete messageContent.headerType;
    }

    await sock.sendMessage(chatId, messageContent, { quoted: message });
}

module.exports = helpCommand;
module.exports.menuCommand = menuCommand;
