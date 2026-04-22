/* ==========================================
   LIVE CURRENCY CONVERTER - JAVASCRIPT
   Professional ES6+ Implementation
   ========================================== */

// ==========================================
// CURRENCY FLAGS MAPPING
// ==========================================
const currencyFlags = {
    USD: '🇺🇸',
    EUR: '🇪🇺',
    GBP: '🇬🇧',
    INR: '🇮🇳',
    JPY: '🇯🇵',
    CAD: '🇨🇦',
    AUD: '🇦🇺',
    CHF: '🇨🇭',
    CNY: '🇨🇳',
    AED: '🇦🇪',
    SAR: '🇸🇦',
    MXN: '🇲🇽',
    BRL: '🇧🇷',
    ZAR: '🇿🇦',
    SGD: '🇸🇬'
};

// ==========================================
// API CONFIGURATION
// ==========================================
const API_CONFIG = {
    baseURL: 'https://api.exchangerate-api.com/v4/latest',
    timeout: 10000
};

// ==========================================
// DOM ELEMENTS
// ==========================================
const elements = {
    amount: document.getElementById('amount'),
    fromCurrency: document.getElementById('fromCurrency'),
    toCurrency: document.getElementById('toCurrency'),
    convertBtn: document.getElementById('convertBtn'),
    swapBtn: document.getElementById('swapBtn'),
    loader: document.getElementById('loader'),
    resultSection: document.getElementById('resultSection'),
    errorMessage: document.getElementById('errorMessage'),
    resultAmount: document.getElementById('resultAmount'),
    resultCurrency: document.getElementById('resultCurrency'),
    rateFromCurrency: document.getElementById('rateFromCurrency'),
    rateValue: document.getElementById('rateValue'),
    rateToCurrency: document.getElementById('rateToCurrency'),
    conversionTime: document.getElementById('conversionTime'),
    themeToggle: document.getElementById('themeToggle'),
    fromFlag: document.getElementById('fromFlag')
};

// ==========================================
// UTILITY FUNCTIONS
// ==========================================

/**
 * Format a number with appropriate decimal places
 * @param {number} value - The number to format
 * @param {number} decimals - Number of decimal places
 * @returns {string} Formatted number string
 */
function formatNumber(value, decimals = 2) {
    return parseFloat(value).toLocaleString('en-US', {
        minimumFractionDigits: decimals,
        maximumFractionDigits: decimals
    });
}

/**
 * Get current time in readable format
 * @returns {string} Formatted time string
 */
function getCurrentTime() {
    const now = new Date();
    return now.toLocaleTimeString('en-US', {
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit'
    });
}

/**
 * Validate user input
 * @returns {object} Validation result
 */
function validateInput() {
    const amount = parseFloat(elements.amount.value);
    const from = elements.fromCurrency.value;
    const to = elements.toCurrency.value;

    // Check if amount is valid
    if (!amount || amount <= 0 || isNaN(amount)) {
        return {
            isValid: false,
            error: 'Please enter a valid amount (greater than 0)'
        };
    }

    // Check if currencies are selected
    if (!from || !to) {
        return {
            isValid: false,
            error: 'Please select both currencies'
        };
    }

    // Check if currencies are the same
    if (from === to) {
        return {
            isValid: false,
            error: 'Please select different currencies'
        };
    }

    return { isValid: true };
}

/**
 * Show loading state
 */
function showLoader() {
    elements.loader.classList.add('active');
    elements.resultSection.style.display = 'none';
    elements.errorMessage.style.display = 'none';
    elements.errorMessage.classList.remove('active');
    elements.convertBtn.disabled = true;
    elements.swapBtn.disabled = true;
}

/**
 * Hide loading state
 */
function hideLoader() {
    elements.loader.classList.remove('active');
    elements.convertBtn.disabled = false;
    elements.swapBtn.disabled = false;
}

/**
 * Display error message
 * @param {string} message - Error message to display
 */
function showError(message) {
    hideLoader();
    elements.resultSection.style.display = 'none';
    elements.errorMessage.textContent = message;
    elements.errorMessage.classList.add('active');
    elements.errorMessage.style.display = 'flex';
}

/**
 * Hide error message
 */
function hideError() {
    elements.errorMessage.classList.remove('active');
    elements.errorMessage.style.display = 'none';
}

/**
 * Update currency flag
 */
function updateFlag() {
    const fromCurrency = elements.fromCurrency.value;
    elements.fromFlag.textContent = currencyFlags[fromCurrency] || '💱';
}

/**
 * Display result
 * @param {number} convertedAmount - The converted amount
 * @param {number} rate - Exchange rate
 */
function displayResult(convertedAmount, rate) {
    hideLoader();
    hideError();

    const from = elements.fromCurrency.value;
    const to = elements.toCurrency.value;

    elements.resultAmount.textContent = formatNumber(convertedAmount, 2);
    elements.resultCurrency.textContent = to;
    elements.rateFromCurrency.textContent = from;
    elements.rateValue.textContent = formatNumber(rate, 4);
    elements.rateToCurrency.textContent = to;
    elements.conversionTime.textContent = getCurrentTime();

    elements.resultSection.style.display = 'block';
}

// ==========================================
// API FUNCTIONS
// ==========================================

/**
 * Fetch exchange rate from API with timeout
 * @param {string} fromCurrency - Source currency code
 * @param {string} toCurrency - Target currency code
 * @returns {Promise<object>} Conversion result
 */
async function fetchExchangeRate(fromCurrency, toCurrency) {
    try {
        // Create abort controller for timeout
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), API_CONFIG.timeout);

        // Construct API URL
        const url = `${API_CONFIG.baseURL}/${fromCurrency}`;

        // Fetch data
        const response = await fetch(url, {
            signal: controller.signal,
            headers: {
                'Accept': 'application/json'
            }
        });

        clearTimeout(timeoutId);

        // Check response status
        if (!response.ok) {
            throw new Error(`API Error: ${response.status} ${response.statusText}`);
        }

        const data = await response.json();

        // Check if target currency exists in response
        if (!data.rates || !data.rates[toCurrency]) {
            throw new Error(`Currency ${toCurrency} not found`);
        }

        return {
            success: true,
            rate: data.rates[toCurrency],
            timestamp: data.time_last_updated || new Date().toISOString()
        };

    } catch (error) {
        // Handle different types of errors
        if (error.name === 'AbortError') {
            return {
                success: false,
                error: 'Request timeout. Please try again.'
            };
        }

        if (!navigator.onLine) {
            return {
                success: false,
                error: 'No internet connection. Please check your network.'
            };
        }

        return {
            success: false,
            error: `Failed to fetch exchange rate: ${error.message}`
        };
    }
}

// ==========================================
// CONVERSION LOGIC
// ==========================================

/**
 * Perform currency conversion
 */
async function convertCurrency() {
    // Validate input
    const validation = validateInput();
    if (!validation.isValid) {
        showError(validation.error);
        return;
    }

    // Show loading state
    showLoader();

    // Get input values
    const amount = parseFloat(elements.amount.value);
    const fromCurrency = elements.fromCurrency.value;
    const toCurrency = elements.toCurrency.value;

    // Fetch exchange rate
    const result = await fetchExchangeRate(fromCurrency, toCurrency);

    if (!result.success) {
        showError(result.error);
        return;
    }

    // Calculate converted amount
    const convertedAmount = amount * result.rate;

    // Display result
    displayResult(convertedAmount, result.rate);
}

/**
 * Swap currencies
 */
function swapCurrencies() {
    const temp = elements.fromCurrency.value;
    elements.fromCurrency.value = elements.toCurrency.value;
    elements.toCurrency.value = temp;

    updateFlag();

    // If result is already displayed, update it
    if (elements.resultSection.style.display !== 'none') {
        convertCurrency();
    }
}

// ==========================================
// THEME MANAGEMENT
// ==========================================

/**
 * Initialize theme from localStorage or system preference
 */
function initializeTheme() {
    const savedTheme = localStorage.getItem('currency-converter-theme');
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;

    if (savedTheme === 'dark' || (!savedTheme && prefersDark)) {
        document.body.classList.add('dark-mode');
        updateThemeIcon('light');
    } else {
        updateThemeIcon('dark');
    }
}

/**
 * Toggle dark mode
 */
function toggleTheme() {
    document.body.classList.toggle('dark-mode');
    const isDarkMode = document.body.classList.contains('dark-mode');

    // Save preference
    localStorage.setItem('currency-converter-theme', isDarkMode ? 'dark' : 'light');

    // Update icon
    updateThemeIcon(isDarkMode ? 'light' : 'dark');
}

/**
 * Update theme toggle icon
 * @param {string} mode - Current theme mode
 */
function updateThemeIcon(mode) {
    const icon = elements.themeToggle.querySelector('i');
    if (mode === 'dark') {
        icon.className = 'fas fa-moon';
    } else {
        icon.className = 'fas fa-sun';
    }
}

// ==========================================
// EVENT LISTENERS
// ==========================================

document.addEventListener('DOMContentLoaded', () => {
    // Initialize
    initializeTheme();
    updateFlag();

    // Event listeners
    elements.convertBtn.addEventListener('click', convertCurrency);
    elements.swapBtn.addEventListener('click', swapCurrencies);
    elements.themeToggle.addEventListener('click', toggleTheme);

    // Allow conversion with Enter key
    elements.amount.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            convertCurrency();
        }
    });

    // Update flag when from currency changes
    elements.fromCurrency.addEventListener('change', updateFlag);

    // Clear error when user starts typing/selecting
    elements.amount.addEventListener('input', hideError);
    elements.fromCurrency.addEventListener('change', hideError);
    elements.toCurrency.addEventListener('change', hideError);

    // Format amount input in real-time
    elements.amount.addEventListener('blur', () => {
        if (elements.amount.value) {
            const num = parseFloat(elements.amount.value);
            if (!isNaN(num)) {
                elements.amount.value = num;
            }
        }
    });

    console.log('✅ Currency Converter initialized successfully');
});

// ==========================================
// RESPONSIVE BEHAVIOR
// ==========================================

// Handle orientation change
window.addEventListener('orientationchange', () => {
    console.log('Device orientation changed');
});

// Handle online/offline status
window.addEventListener('online', () => {
    console.log('✅ Back online');
    hideError();
});

window.addEventListener('offline', () => {
    showError('You are currently offline. Please check your internet connection.');
});
