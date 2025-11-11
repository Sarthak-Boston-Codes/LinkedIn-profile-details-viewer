// content.js - Extracts data from LinkedIn profile pages
console.log('LinkedIn Contact Finder: content.js loaded!');

function extractProfileData() {
  const data = {
    firstName: '',
    lastName: '',
    company: '',
    title: '',
    location: ''
  };

  try {
    // Method 1: Extract name from main heading
    let nameElement = document.querySelector('h1');
    
    if (nameElement) {
      const fullName = nameElement.textContent.trim();
      const nameParts = fullName.split(' ').filter(p => p.length > 0);
      if (nameParts.length > 0) {
        data.firstName = nameParts[0];
        data.lastName = nameParts.slice(1).join(' ');
      }
    }

    // Method 2: Extract title (current position)
    let titleElement = document.querySelector('.text-body-medium.break-words');
    
    if (!titleElement) {
      titleElement = document.querySelector('.pv-text-details__left-panel .text-body-medium');
    }
    
    if (titleElement) {
      data.title = titleElement.textContent.trim();
    }

    // Method 3: Extract company from title
    // LinkedIn often shows "Position at Company"
    if (data.title && data.title.includes(' at ')) {
      const parts = data.title.split(' at ');
      data.company = parts[1].trim();
    }

    // Method 4: Try to get company from experience section
    if (!data.company) {
      const experienceHeadings = document.querySelectorAll('.pvs-entity__path-node');
      if (experienceHeadings.length > 0) {
        const firstCompany = experienceHeadings[0].textContent.trim();
        if (firstCompany) {
          data.company = firstCompany;
        }
      }
    }

    // Method 5: Extract location
    const locationElement = document.querySelector('.text-body-small.inline.t-black--light.break-words');
    if (locationElement) {
      data.location = locationElement.textContent.trim();
    }

    console.log('Extracted LinkedIn data:', data);
    return data;

  } catch (error) {
    console.error('Error extracting LinkedIn data:', error);
    return data;
  }
}

// Wait for page to fully load before extracting
function waitForPageLoad() {
  return new Promise((resolve) => {
    if (document.readyState === 'complete') {
      resolve();
    } else {
      window.addEventListener('load', resolve);
    }
  });
}

// Listen for messages from popup
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  console.log('Message received:', request);
  
  if (request.action === 'extractProfile') {
    console.log('Extracting profile on demand...');
    
    setTimeout(() => {
      const profileData = extractProfileData();
      console.log('Sending response:', profileData);
      sendResponse(profileData);
    }, 1000);
    
    return true; // Keep channel open for async response
  }
});

// Auto-extract when page loads (background storage)
waitForPageLoad().then(() => {
  setTimeout(() => {
    const profileData = extractProfileData();
    if (profileData.firstName) {
      chrome.storage.local.set({ currentProfile: profileData });
      console.log('Profile data saved to storage:', profileData);
    }
  }, 3000); // Wait 3 seconds for LinkedIn to fully render
});