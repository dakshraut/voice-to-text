# Quick Start Guide

## Setup Instructions

### 1. Get Deepgram API Key
- Go to https://deepgram.com
- Sign up for a free account
- Create an API key in your dashboard
- Copy the key

### 2. Configure Environment
Edit the `.env` file and replace `your_deepgram_api_key_here` with your actual API key:
```
VITE_DEEPGRAM_API_KEY=your_actual_api_key_here
```

### 3. Install Dependencies
```bash
npm install
```

### 4. Run Development Server
```bash
npm run dev
```

The app will open at `http://localhost:5173`

### 5. Start Using
- Click "Start Recording" to begin capturing audio
- Speak clearly into your microphone
- Click "Stop Recording" when done
- Your transcription will appear automatically

## Features Overview

### Recording Controls
- **Start Recording**: Begin capturing audio from your microphone
- **Stop Recording**: Save the audio and start transcription
- **Cancel**: Stop recording without transcribing

### Transcription Section
- Shows your current transcription
- Copy button to clipboard
- Clear to remove current text

### History
- All previous transcriptions saved automatically
- Shows timestamp for each transcription
- Clear All button to remove history

## Troubleshooting

### "Microphone access denied"
- Check browser permissions
- Allow microphone access when prompted
- Restart the application

### "Invalid Deepgram API key"
- Verify you copied the API key correctly
- Check .env file has the correct key
- Ensure no extra spaces or quotes

### No transcription appears
- Ensure audio quality is good
- Try speaking more clearly
- Check API key has available credits
- Check browser console for errors

## Tips for Best Results

✓ Use a quiet environment
✓ Speak clearly and at normal pace
✓ Use headphones to avoid feedback
✓ Keep recordings under 5 minutes
✓ Test microphone before recording

## Next Steps

- Read the full README.md for comprehensive documentation
- Explore the source code in the `src/` folder
- Customize UI in `App.css`
- Add new features as needed

Enjoy transcribing! 🎉
