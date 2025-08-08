document.addEventListener('DOMContentLoaded', function() {
    const sourceText = document.getElementById('source-text');
    const translatedText = document.getElementById('translated-text');
    const sourceLang = document.getElementById('source-lang');
    const targetLang = document.getElementById('target-lang');
    const translateBtn = document.getElementById('translate-btn');
    const swapBtn = document.getElementById('swap-languages');
    const sourceCharCount = document.getElementById('source-char-count');
    const targetCharCount = document.getElementById('target-char-count');
    const translationHistory = document.getElementById('translation-history');
    
    // Initialize character counters
    updateCharCount();
    
    // Event listeners
    sourceText.addEventListener('input', updateCharCount);
    translateBtn.addEventListener('click', translateText);
    swapBtn.addEventListener('click', swapLanguages);
    
    // Update character count
    function updateCharCount() {
        const text = sourceText.value;
        sourceCharCount.textContent = `${text.length} characters`;
        
        if (translatedText.textContent) {
            targetCharCount.textContent = `${translatedText.textContent.length} characters`;
        }
    }
    
    // Swap languages
    function swapLanguages() {
        const tempLang = sourceLang.value;
        sourceLang.value = targetLang.value;
        targetLang.value = tempLang;
        
        // Also swap text content if available
        if (sourceText.value && translatedText.textContent) {
            const tempText = sourceText.value;
            sourceText.value = translatedText.textContent;
            translatedText.textContent = tempText;
            updateCharCount();
        }
    }
    
    // Translate text
    async function translateText() {
        const text = sourceText.value.trim();
        const source = sourceLang.value;
        const target = targetLang.value;
        
        if (!text) {
            alert('Please enter some text to translate');
            return;
        }
        
        // Show loading state
        translateBtn.innerHTML = '<span class="spinner"></span> Translating...';
        translateBtn.disabled = true;
        
        try {
            const response = await fetch('/translate', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    text: text,
                    source: source,
                    target: target
                })
            });
            
            if (!response.ok) {
                throw new Error('Translation failed');
            }
            
            const data = await response.json();
            translatedText.textContent = data.translatedText;
            targetCharCount.textContent = `${data.translatedText.length} characters`;
            
            // Add to history
            addToHistory(text, data.translatedText, source, target);
            
        } catch (error) {
            console.error('Error:', error);
            translatedText.textContent = 'Translation failed. Please try again later.';
        } finally {
            // Restore button state
            translateBtn.innerHTML = '<i class="fas fa-exchange-alt"></i> Translate';
            translateBtn.disabled = false;
        }
    }
    
    // Add translation to history
    function addToHistory(sourceText, targetText, sourceLangCode, targetLangCode) {
        // Get language names from codes
        const langNames = {
            'auto': 'Auto',
            'en': 'English',
            'es': 'Spanish',
            'fr': 'French',
            'de': 'German',
            'zh': 'Chinese',
            'ja': 'Japanese',
            'ar': 'Arabic',
            'hi': 'Hindi'
        };
        
        const sourceLangName = langNames[sourceLangCode] || sourceLangCode;
        const targetLangName = langNames[targetLangCode] || targetLangCode;
        
        const historyItem = document.createElement('div');
        historyItem.classList.add('translation-item');
        
        historyItem.innerHTML = `
            <div class="source">${sourceText}</div>
            <div class="target">${targetText}</div>
            <div class="languages">
                <span>${sourceLangName} → ${targetLangName}</span>
                <span>${new Date().toLocaleTimeString()}</span>
            </div>
        `;
        
        // Add to top of history
        if (translationHistory.firstChild) {
            translationHistory.insertBefore(historyItem, translationHistory.firstChild);
        } else {
            translationHistory.appendChild(historyItem);
        }
        
        // Limit history to 10 items
        if (translationHistory.children.length > 10) {
            translationHistory.removeChild(translationHistory.lastChild);
        }
    }
    
    // Load sample translation on page load
    sourceText.value = "Hello, world! Welcome to the translation tool.";
    setTimeout(translateText, 1000);
});
