# Voice to Text App

A powerful, modern voice-to-text application built with React and Deepgram API. Transcribe your voice into text with high accuracy using state-of-the-art AI.

## Features

- 🎤 **Real-time Voice Recording** - Crystal clear audio capture with noise suppression
- 🤖 **AI-Powered Transcription** - Uses Deepgram's Nova-2 model for accurate transcription
- 📜 **Transcription History** - Keep track of all your previous transcriptions
- � **Persistent Database** - All transcriptions and custom commands saved locally with SQLite
- 📋 **One-Click Copy** - Easily copy transcriptions to clipboard
- 🎨 **Modern UI** - Beautiful, responsive design with dark theme
- ⚡ **Fast Processing** - Quick audio processing and transcription
- 🔒 **Secure** - Uses secure API authentication, all data stored locally

## Prerequisites

Before you begin, ensure you have:

- Node.js (v16 or higher)
- npm or yarn package manager
- A Deepgram API key (free tier available at [deepgram.com](https://deepgram.com))

## Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd voice-to-text-app
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Configure API Key**
   - Create a `.env` file in the root directory
   - Add your Deepgram API key:
     ```
     VITE_DEEPGRAM_API_KEY=your_deepgram_api_key_here
     VITE_DEEPGRAM_API_URL=https://api.deepgram.com/v1
     ```

## Getting a Deepgram API Key

1. Visit [deepgram.com](https://deepgram.com)
2. Sign up for a free account
3. Go to the API section in your dashboard
4. Generate a new API key
5. Copy the key and paste it in your `.env` file

## Development

Run the development server:

```bash
npm run dev
```

The application will be available at `http://localhost:5173`

### Desktop App (Tauri)

To run the desktop version with database support:

```bash
npm run tauri:dev
```

This requires Rust to be installed. See [DATABASE.md](./DATABASE.md) for detailed instructions.

## Database

This app includes **SQLite database** for persistent storage of:
- ✅ All transcriptions with timestamps
- ✅ Custom voice commands
- ✅ Recording history with duration

**Quick Start**: See [DATABASE_QUICKSTART.md](./DATABASE_QUICKSTART.md)
**Full Guide**: See [DATABASE.md](./DATABASE.md)
**Examples**: See [DATABASE_EXAMPLES.js](./DATABASE_EXAMPLES.js)

## Building

Create a production build:

```bash
npm run build
```

## Usage

1. **Start Recording** - Click the "Start Recording" button to begin capturing audio
2. **Stop Recording** - Click "Stop Recording" when you're done speaking
3. **View Transcription** - Your transcription will appear in the current transcription section
4. **Copy Text** - Use the "Copy" button to copy the transcription to your clipboard
5. **View History** - All previous transcriptions are saved in the history section
6. **Clear History** - Click "Clear All" to remove all saved transcriptions

## Project Structure

```
voice-to-text-app/
├── src/
│   ├── components/          # React components
│   │   ├── Header.jsx
│   │   ├── RecordingControls.jsx
│   │   ├── StatusIndicator.jsx
│   │   └── TranscriptionDisplay.jsx
│   ├── services/           # API and service functions
│   │   ├── deepgram.js     # Deepgram API integration
│   │   ├── audioService.js # Audio recording functionality
│   │   ├── voiceCommands.js # Voice command detection
│   │   └── databaseService.js # Database operations (NEW)
│   ├── utils/              # Helper functions
│   │   └── helpers.js
│   ├── App.jsx            # Main app component
│   ├── App.css            # Global styles
│   └── main.jsx           # App entry point
├── src-tauri/             # Tauri desktop app
│   ├── src/
│   │   ├── main.rs        # Tauri backend
│   │   └── db.rs          # SQLite database (NEW)
│   └── Cargo.toml
├── DATABASE.md            # Database documentation (NEW)
├── DATABASE_QUICKSTART.md # Quick start guide (NEW)
├── DATABASE_EXAMPLES.js   # Code examples (NEW)
├── DATABASE_ARCHITECTURE.md # Architecture docs (NEW)
├── index.html
├── package.json
├── .env                    # Environment variables
└── README.md
```

## API Reference

### Deepgram API

The app uses Deepgram's `listen` endpoint for transcription:

- **Endpoint**: `POST https://api.deepgram.com/v1/listen`
- **Model**: Nova-2 (latest and most accurate)
- **Language**: English (can be configured)
- **Features**:
  - Echo cancellation
  - Noise suppression
  - Auto gain control

## Troubleshooting

### Microphone not working
- Check browser permissions for microphone access
- Ensure no other application is using the microphone
- Try refreshing the page

### Transcription errors
- Verify your Deepgram API key is correct
- Check that you have available API credits
- Ensure audio quality is good (speak clearly)

### No transcription text appears
- Check browser console for errors
- Verify .env file contains correct API key
- Try recording again with a longer recording

## Browser Support

- Chrome/Chromium: ✅ Full support
- Firefox: ✅ Full support
- Safari: ✅ Full support (macOS 14.1+)
- Edge: ✅ Full support

## Performance Tips

- Use a quiet environment for better transcription accuracy
- Speak clearly and at a normal pace
- Keep recording sessions under 5 minutes for optimal processing
- Use headphones to prevent audio feedback

## Security

- API keys are stored locally in `.env`
- Never commit `.env` file to version control
- Use Deepgram's authentication tokens for API calls
- Consider using environment-specific configurations for production

## Limitations

- Maximum recording duration depends on your browser
- Deepgram API has rate limits based on your plan
- Audio quality affects transcription accuracy
- Browser microphone access required

## Contributing

Feel free to submit issues and enhancement requests!

## License

This project is open source and available under the MIT License.

## Support

For issues related to:
- **Deepgram API**: Visit [deepgram.com/docs](https://deepgram.com/docs)
- **React**: Visit [react.dev](https://react.dev)
- **This App**: Check the GitHub issues section

## Changelog

### Version 1.0.0
- Initial release
- Core recording and transcription functionality
- Transcription history
- Modern UI with responsive design

---

**Made with ❤️ for voice-to-text enthusiasts**
