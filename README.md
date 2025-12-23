# InstaBox 📬

> بريدك المؤقت الفوري • Your Instant Temporary Inbox

## 🌟 Features

- ⚡ **Instant Email** - Get a temporary email in one click
- 📨 **Real Reception** - Receive actual emails via 1secmail API
- 🔄 **Auto Refresh** - Automatic inbox refresh every 5 seconds
- 📋 **Easy Copy** - One-click copy to clipboard
- 🌙 **Premium Design** - Glassmorphism dark theme
- 💰 **AdSense Ready** - 4 pre-configured ad slots
- 📱 **Responsive** - Works on all devices
- 🌐 **Bilingual** - Arabic & English support

## 🚀 Quick Start

1. Open `index.html` in your browser
2. A temporary email is generated automatically
3. Copy the email and use it anywhere
4. Wait for messages - they appear automatically!

## 📢 AdSense Integration

Replace the placeholder code in `index.html` with your AdSense code:

```html
<!-- Find these comments and replace with your AdSense code -->
<ins class="adsbygoogle"
     data-ad-client="ca-pub-YOUR_PUB_ID"
     data-ad-slot="YOUR_SLOT_ID">
</ins>
```

### Ad Slot Locations:
| Slot ID | Location | Recommended Size |
|---------|----------|------------------|
| `ad-header` | Top banner | 728x90 |
| `ad-sidebar` | Right sidebar | 300x250 |
| `ad-footer` | Bottom banner | 728x90 |
| `ad-in-content` | Between messages | 336x280 |

## 🌐 GitHub Pages Deployment

1. Create a new GitHub repository
2. Upload these files: `index.html`, `style.css`, `script.js`
3. Go to Settings → Pages
4. Select source: main branch
5. Your site is live!

## 📁 Project Structure

```
InstaBox/
├── index.html    # Main HTML structure
├── style.css     # Premium CSS styles
├── script.js     # API & functionality
└── README.md     # Documentation
```

## 🔧 API Reference

This project uses the free 1secmail API:

- `getDomainList` - Get available domains
- `genRandomMailbox` - Generate random email
- `getMessages` - Check inbox
- `readMessage` - Read message content

No API key required! 🎉

## 📄 License

MIT License - Free for personal and commercial use.

---

Made with ❤️ by InstaBox Team
