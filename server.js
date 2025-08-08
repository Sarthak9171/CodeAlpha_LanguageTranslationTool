const express = require('express');
const axios = require('axios');
const cors = require('cors');

const app = express();
const PORT = 5000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static('public'));

// New translation API endpoint (no key required)
const TRANSLATE_API_URL = 'https://api.mymemory.translated.net/get';

// Translation endpoint
app.post('/translate', async (req, res) => {
    try {
        const { text, source, target } = req.body;
        
        // Handle auto-detection (default to English)
        const sourceLang = source === 'auto' ? 'en' : source;
        
        // Make request to the translation API
        const response = await axios.get(
            `${TRANSLATE_API_URL}?q=${encodeURIComponent(text)}&langpair=${sourceLang}|${target}`
        );
        
        // Extract translated text
        const translatedText = response.data.responseData.translatedText;
        
        // Return the translated text
        res.json({ translatedText });
        
    } catch (error) {
        console.error('Translation error:', error.message);
        res.status(500).json({ 
            error: 'Translation failed - try again later',
            details: error.message
        });
    }
});

// Start server
app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
    console.log('Using MyMemory API for translations');
});