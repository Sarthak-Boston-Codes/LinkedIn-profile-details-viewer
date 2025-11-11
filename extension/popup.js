const API_BASE_URL = 'http://localhost:3000';

// Tab switching
document.querySelectorAll('.tab').forEach(tab => {
  tab.addEventListener('click', () => {
    const tabName = tab.dataset.tab;
    
    // Update tab buttons
    document.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
    tab.classList.add('active');
    
    // Update tab content
    document.querySelectorAll('.tab-content').forEach(content => {
      content.classList.remove('active');
    });
    document.getElementById(`${tabName}-tab`).classList.add('active');
  });
});

// Load profile data when popup opens
document.addEventListener('DOMContentLoaded', async () => {
  try {
    // Get current tab
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    
    if (!tab.url.includes('linkedin.com')) {
      showError('Please navigate to a LinkedIn profile page');
      return;
    }

    // Extract profile data from page
    chrome.tabs.sendMessage(tab.id, { action: 'extractProfile' }, (response) => {
      if (chrome.runtime.lastError) {
        console.error('Error:', chrome.runtime.lastError);
        showError('Unable to extract profile data. Please refresh the LinkedIn page.');
        return;
      }

      if (response && response.firstName) {
        displayProfileInfo(response);
        window.currentProfile = response;
      } else {
        showError('Could not detect profile information. Make sure you are on a LinkedIn profile page.');
      }
    });

  } catch (error) {
    console.error('Error loading profile:', error);
    showError('An error occurred while loading the profile');
  }
});

// Display profile information
function displayProfileInfo(profile) {
  const nameSpan = document.getElementById('profileName');
  const companySpan = document.getElementById('profileCompany');
  
  nameSpan.textContent = `${profile.firstName} ${profile.lastName}`;
  companySpan.textContent = profile.company || 'Not available';
}

// Search button click handler
document.getElementById('searchBtn').addEventListener('click', async () => {
  if (!window.currentProfile || !window.currentProfile.firstName) {
    showError('No profile data available. Please refresh and try again.');
    return;
  }

  const { firstName, lastName, company } = window.currentProfile;

  if (!company) {
    showError('Company information is required but not available on this profile.');
    return;
  }

  // Show loading
  document.getElementById('searchBtn').disabled = true;
  document.getElementById('loadingDiv').style.display = 'block';
  document.getElementById('resultDiv').style.display = 'none';

  try {
    // Call backend API
    const response = await fetch(`${API_BASE_URL}/api/find-contact`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        firstName,
        lastName,
        company
      })
    });

    const data = await response.json();

    // Hide loading
    document.getElementById('loadingDiv').style.display = 'none';
    document.getElementById('searchBtn').disabled = false;

    // Display results
    displayResults(data);

    // Save to history
    saveToHistory(firstName, lastName, company, data);

  } catch (error) {
    console.error('API Error:', error);
    document.getElementById('loadingDiv').style.display = 'none';
    document.getElementById('searchBtn').disabled = false;
    showError('Failed to connect to backend server. Make sure it is running on http://localhost:3000');
  }
});

// Display search results
function displayResults(data) {
  const resultDiv = document.getElementById('resultDiv');
  resultDiv.style.display = 'block';

  if (data.success) {
    let alternativesHtml = '';
    if (data.alternativeSources && data.alternativeSources.length > 0) {
      alternativesHtml = `
        <div class="result-item">
          <span class="result-label">Also found in:</span>
          <span class="result-value">${data.alternativeSources.join(', ')}</span>
        </div>
      `;
    }

    resultDiv.className = 'result success';
    resultDiv.innerHTML = `
      <h3 style="margin-top: 0; color: #4caf50;">Contact Found!</h3>
      <div class="result-item">
        <span class="result-label">Email:</span>
        <span class="result-value" style="font-weight: 600;">${data.email || 'Not found'}</span>
      </div>
      <div class="result-item">
        <span class="result-label">Phone:</span>
        <span class="result-value">${data.phone || 'Not found'}</span>
      </div>
      <div class="result-item">
        <span class="result-label">Data Source:</span>
        <span class="result-value" style="color: #0077B5; font-weight: 600;">${getSourceDisplayName(data.source)}</span>
      </div>
      <div class="result-item">
        <span class="result-label">Confidence:</span>
        <span class="result-value">${data.confidence || 0}%</span>
      </div>
      ${alternativesHtml}
      <div style="margin-top: 12px; padding: 10px; background: #fff3cd; border-radius: 4px; font-size: 12px; color: #856404;">
        <strong>Important:</strong> Always verify contact information before sending emails.
      </div>
    `;
  } else {
    resultDiv.className = 'result error';
    resultDiv.innerHTML = `
      <h3 style="margin-top: 0; color: #f44336;">No Contact Found</h3>
      <p>${data.message || data.error || 'Unable to find contact information for this profile.'}</p>
      <p style="font-size: 12px; color: #666; margin-top: 8px;">
        Try adding more accounts in the Settings tab to improve results.
      </p>
    `;
  }
}

function getSourceDisplayName(source) {
  const names = {
    'hunter': 'Hunter.io',
    'snov': 'Snov.io',
    'findthatlead': 'FindThatLead',
    'rocketreach': 'RocketReach',
    'getprospect': 'GetProspect',
    'kaspr': 'Kaspr',
    'signalhire': 'SignalHire',
    'pattern': 'Email Pattern Matching (Free)'
  };
  return names[source] || source;
}

// Save to search history
function saveToHistory(firstName, lastName, company, result) {
  chrome.storage.local.get(['searchHistory'], (data) => {
    const history = data.searchHistory || [];
    
    history.unshift({
      firstName,
      lastName,
      company,
      email: result.email,
      phone: result.phone,
      source: result.source,
      timestamp: new Date().toISOString()
    });

    // Keep only last 50 searches
    if (history.length > 50) {
      history.pop();
    }

    chrome.storage.local.set({ searchHistory: history });
  });
}

// Settings button
document.getElementById('openSettings').addEventListener('click', () => {
  chrome.tabs.create({ url: 'settings.html' });
});