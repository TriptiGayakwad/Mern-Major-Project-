// this is my dictionary app! 
const API_URL = 'https://api.dictionaryapi.dev/api/v2/entries/en/';

//  all the HTML elements 
const wordInput = document.getElementById('wordInput');
const searchBtn = document.getElementById('searchBtn');
const errorMessage = document.getElementById('errorMessage');
const loadingMessage = document.getElementById('loadingMessage');
const wordResult = document.getElementById('wordResult');

// adding click events - learned this from tutorial!
searchBtn.addEventListener('click', searchWord);
wordInput.addEventListener('keypress', function(event) {
    if (event.key === 'Enter') {
        searchWord(); // Call search when user presses Enter
    }
});

// this function runs when user clicks search button
function searchWord() {
    const word = wordInput.value.trim(); // Remove extra spaces
    
    // make sure user typed something
    if (word === '') {
        showError('Please enter a word to search!');
        return; // Stop here if empty
    }
    
    // show loading message and hide old results
    showLoading(true);
    hideError();
    hideResult();
    
    // get word data from internet
    fetchWordData(word);
}

// this function gets data from the dictionary API
async function fetchWordData(word) {
    try {
        const response = await fetch(API_URL + word); // Call the API
        
        if (!response.ok) {
            throw new Error('Word not found'); // If API says no
        }
        
        const data = await response.json(); // Convert to JavaScript object
        showLoading(false); // Hide loading
        displayWordData(data[0]); // Show the first result
        
    } catch (error) {
        console.log('Error:', error); // For debugging
        showLoading(false);
        showError('Word not found. Please try another word.');
    }
}

// This function shows the word information on screen
function displayWordData(wordData) {
    wordResult.innerHTML = ''; // Clear old content first
    
    // Create the word title
    const wordTitle = document.createElement('h2');
    wordTitle.className = 'word-title';
    wordTitle.textContent = wordData.word;
    wordResult.appendChild(wordTitle);
    
    // Add pronunciation 
    addPhoneticSection(wordData);
    
    // Add the meaning 
    if (wordData.meanings && wordData.meanings.length > 0) {
        addMeaningsSection(wordData.meanings[0]);
    }
    
    
    showResult();
}

// Function to add pronunciation section
function addPhoneticSection(wordData) {
    const phoneticDiv = document.createElement('div');
    phoneticDiv.className = 'phonetic';
    
    
    let phoneticText = '';
    if (wordData.phonetics && wordData.phonetics.length > 0) {
        for (let phonetic of wordData.phonetics) {
            if (phonetic.text) {
                phoneticText = phonetic.text;
                break; 
            }
        }
    }
    
    // Show phonetic spelling if we found it
    if (phoneticText) {
        const phoneticTextElement = document.createElement('div');
        phoneticTextElement.className = 'phonetic-text';
        phoneticTextElement.textContent = phoneticText;
        phoneticDiv.appendChild(phoneticTextElement);
    }
    
    // Look for audio file
    let audioUrl = '';
    if (wordData.phonetics && wordData.phonetics.length > 0) {
        for (let phonetic of wordData.phonetics) {
            if (phonetic.audio) {
                audioUrl = phonetic.audio;
                break; // Found audio, stop looking
            }
        }
    }
    
    // Add play button if we have audio
    if (audioUrl) {
        const audioBtn = document.createElement('button');
        audioBtn.className = 'audio-btn';
        audioBtn.textContent = '🔊 Play Audio';
        audioBtn.addEventListener('click', function() {
            playAudio(audioUrl); // Play the sound
        });
        phoneticDiv.appendChild(audioBtn);
    }
    
    wordResult.appendChild(phoneticDiv);
}

// Function to show word meaning and part of speech
function addMeaningsSection(meaning) {
    const meaningDiv = document.createElement('div');
    meaningDiv.className = 'meaning-section';
    
    // Show what type of word it is (noun, verb, etc.)
    if (meaning.partOfSpeech) {
        const partOfSpeech = document.createElement('span');
        partOfSpeech.className = 'part-of-speech';
        partOfSpeech.textContent = meaning.partOfSpeech;
        meaningDiv.appendChild(partOfSpeech);
    }
    
    // Show the definition
    if (meaning.definitions && meaning.definitions.length > 0) {
        const definition = document.createElement('div');
        definition.className = 'definition';
        definition.textContent = meaning.definitions[0].definition;
        meaningDiv.appendChild(definition);
        
        // example sentence
        addExampleSection(meaning.definitions[0], meaningDiv);
    }
    
    wordResult.appendChild(meaningDiv);
}

// function to add example sentence
function addExampleSection(definition, parentElement) {
    const exampleDiv = document.createElement('div');
    exampleDiv.className = 'example-section';
    
    const exampleTitle = document.createElement('div');
    exampleTitle.className = 'example-title';
    exampleTitle.textContent = 'Example:';
    exampleDiv.appendChild(exampleTitle);
    
    const exampleText = document.createElement('div');
    exampleText.className = 'example-text';
    
    // Check if example exists
    if (definition.example) {
        exampleText.textContent = `"${definition.example}"`;
    } else {
        exampleText.textContent = 'Example not available'; // No example found
        exampleText.style.color = '#999';
    }
    
    exampleDiv.appendChild(exampleText);
    parentElement.appendChild(exampleDiv);
}

// Function to play the pronunciation audio
function playAudio(audioUrl) {
    const audio = new Audio(audioUrl);
    audio.play().catch(function(error) {
        console.log('Error playing audio:', error);
        alert('Could not play audio. Please try again.'); // Tell user if audio fails
    });
}

// Helper functions to show and hide different parts
function showError(message) {
    errorMessage.textContent = message;
    errorMessage.style.display = 'block'; // Make it visible
}

function hideError() {
    errorMessage.style.display = 'none'; // Hide it
}

function showLoading(show) {
    if (show) {
        loadingMessage.style.display = 'block'; // Show loading
    } else {
        loadingMessage.style.display = 'none'; // Hide loading
    }
}

function showResult() {
    wordResult.style.display = 'block'; // Show the word result
}

function hideResult() {
    wordResult.style.display = 'none'; // Hide the word result
}

// Function to clear everything
function clearSearch() {
    wordInput.value = ''; // Clear the input box
    hideError();
    hideResult();
}