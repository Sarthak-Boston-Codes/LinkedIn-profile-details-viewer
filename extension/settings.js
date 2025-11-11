const API_BASE_URL = 'http://localhost:3000';

let accounts = [];

document.addEventListener('DOMContentLoaded', () => {
  loadAccounts();
  loadStats();
});

document.getElementById('addAccountForm').addEventListener('submit', async (e) => {
  e.preventDefault();
  
  const service = document.getElementById('service').value;
  const email = document.getElementById('email').value;
  const apiKey = document.getElementById('apiKey').value;
  const notes = document.getElementById('notes').value;
  
  const addBtn = document.getElementById('addBtn');
  addBtn.disabled = true;
  addBtn.textContent = 'Adding...';
  
  try {
    const response = await fetch(`${API_BASE_URL}/api/accounts`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        service,
        email,
        apiKey,
        notes
      })
    });
    
    const data = await response.json();
    
    if (data.success) {
      showMessage('Account added successfully!', 'success');
      document.getElementById('addAccountForm').reset();
      loadAccounts();
      loadStats();
    } else {
      showMessage('Failed to add account: ' + (data.error || 'Unknown error'), 'error');
    }
    
  } catch (error) {
    console.error('Add account error:', error);
    showMessage('Failed to connect to backend server. Make sure it is running.', 'error');
  } finally {
    addBtn.disabled = false;
    addBtn.textContent = 'Add Account';
  }
});

async function loadAccounts() {
  try {
    const response = await fetch(`${API_BASE_URL}/api/accounts`);
    const data = await response.json();
    
    if (data.success) {
      accounts = data.accounts;
      displayAccounts(accounts);
    } else {
      showMessage('Failed to load accounts', 'error');
    }
    
  } catch (error) {
    console.error('Load accounts error:', error);
    document.getElementById('accountsList').innerHTML = 
      '<div class="empty-state">Failed to connect to backend server.<br>Make sure it is running on http://localhost:3000</div>';
  }
}

function displayAccounts(accountsList) {
  const container = document.getElementById('accountsList');
  
  if (accountsList.length === 0) {
    container.innerHTML = '<div class="empty-state">No accounts added yet.<br>Add your first account using the form above.</div>';
    return;
  }
  
  const grouped = {};
  accountsList.forEach(acc => {
    if (!grouped[acc.service]) {
      grouped[acc.service] = [];
    }
    grouped[acc.service].push(acc);
  });
  
  container.innerHTML = '';
  
  for (const [service, accs] of Object.entries(grouped)) {
    const serviceHeader = document.createElement('h3');
    serviceHeader.style.cssText = 'margin-top: 20px; color: #666; font-size: 14px;';
    serviceHeader.textContent = getServiceName(service);
    container.appendChild(serviceHeader);
    
    accs.forEach(account => {
      const usagePercent = (account.used_today / account.daily_limit) * 100;
      const usageClass = usagePercent > 80 ? 'danger' : usagePercent > 50 ? 'warning' : '';
      
      const card = document.createElement('div');
      card.className = 'account-card';
      
      const infoDiv = document.createElement('div');
      infoDiv.className = 'account-info';
      infoDiv.innerHTML = `
        <div class="account-service">${account.email}</div>
        <div class="account-usage">
          Used: ${account.used_today} / ${account.daily_limit} (${Math.round(usagePercent)}%)
        </div>
        <div class="usage-bar">
          <div class="usage-fill ${usageClass}" style="width: ${usagePercent}%"></div>
        </div>
        <div style="font-size: 11px; color: #999; margin-top: 5px;">
          Added: ${new Date(account.created_at).toLocaleDateString()}
        </div>
      `;
      
      const actionsDiv = document.createElement('div');
      actionsDiv.className = 'account-actions';
      
      const deleteBtn = document.createElement('button');
      deleteBtn.className = 'danger';
      deleteBtn.textContent = 'Delete';
      deleteBtn.onclick = () => deleteAccount(account.id);
      
      actionsDiv.appendChild(deleteBtn);
      card.appendChild(infoDiv);
      card.appendChild(actionsDiv);
      container.appendChild(card);
    });
  }
}

async function deleteAccount(accountId) {
  if (!confirm('Are you sure you want to delete this account?')) {
    return;
  }
  
  try {
    const response = await fetch(`${API_BASE_URL}/api/accounts/${accountId}`, {
      method: 'DELETE'
    });
    
    const data = await response.json();
    
    if (data.success) {
      showMessage('Account deleted successfully', 'success');
      loadAccounts();
      loadStats();
    } else {
      showMessage('Failed to delete account', 'error');
    }
    
  } catch (error) {
    console.error('Delete account error:', error);
    showMessage('Failed to connect to backend server', 'error');
  }
}

async function loadStats() {
  try {
    const response = await fetch(`${API_BASE_URL}/api/stats`);
    const data = await response.json();
    
    if (data.success) {
      const stats = data.stats;
      
      let totalAccounts = 0;
      let activeAccounts = 0;
      let usageToday = 0;
      
      for (const service in stats) {
        totalAccounts += stats[service].totalAccounts;
        activeAccounts += stats[service].availableAccounts;
        usageToday += stats[service].usedToday;
      }
      
      document.getElementById('totalAccounts').textContent = totalAccounts;
      document.getElementById('activeAccounts').textContent = activeAccounts;
      document.getElementById('usageToday').textContent = usageToday;
    }
    
  } catch (error) {
    console.error('Load stats error:', error);
  }
}

function showMessage(text, type) {
  const messageDiv = document.getElementById('messageDiv');
  messageDiv.innerHTML = `<div class="message ${type}">${text}</div>`;
  
  setTimeout(() => {
    messageDiv.innerHTML = '';
  }, 5000);
}

function getServiceName(service) {
  const names = {
    'hunter': 'Hunter.io',
    'snov': 'Snov.io',
    'findthatlead': 'FindThatLead',
    'rocketreach': 'RocketReach',
    'getprospect': 'GetProspect',
    'kaspr': 'Kaspr',
    'signalhire': 'SignalHire'
  };
  return names[service] || service;
}