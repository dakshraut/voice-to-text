import axios from 'axios';

const API_KEY = import.meta.env.VITE_DEEPGRAM_API_KEY;
const API_URL = import.meta.env.VITE_DEEPGRAM_API_URL;

export const transcribeAudio = async (audioData) => {
  try {
    if (!API_KEY) {
      throw new Error('Deepgram API key not configured. Please set VITE_DEEPGRAM_API_KEY in .env');
    }

    if (!audioData) {
      throw new Error('No audio data provided');
    }

    const response = await axios.post(
      `${API_URL}/listen?model=nova-2&language=en`,
      audioData,
      {
        headers: {
          Authorization: `Token ${API_KEY}`,
          'Content-Type': 'audio/webm',
        },
      }
    );

    // Extract transcribed text from Deepgram response
    const transcript = response.data.results?.channels[0]?.alternatives[0]?.transcript || '';
    
    if (!transcript) {
      throw new Error('No transcription returned from Deepgram');
    }

    return transcript;
  } catch (error) {
    console.error('Transcription error:', error);
    
    if (error.response?.status === 401) {
      throw new Error('Invalid Deepgram API key. Please check your .env configuration.');
    }
    
    if (error.response?.status === 400) {
      throw new Error('Invalid audio format. Please ensure audio is properly encoded.');
    }

    throw new Error(error.message || 'Failed to transcribe audio');
  }
};

export const validateApiKey = () => {
  return !!API_KEY && API_KEY !== 'your_deepgram_api_key_here';
};
