document.addEventListener('DOMContentLoaded', function() {
    loadLiveStatus();
    
    // Set up real-time updates every 30 seconds (less aggressive since localStorage is primary)
    setInterval(loadLiveStatus, 30000);
    
    // Listen for updates from admin panel (same window)
    window.addEventListener('statusUpdated', function(event) {
        displayLiveStatus(event.detail);
    });
    
    // Listen for localStorage updates (cross-tab communication)
    window.addEventListener('storage', function(e) {
        if (e.key === 'liveStatusUpdate') {
            try {
                const statusData = JSON.parse(e.newValue);
                displayLiveStatus(statusData);
            } catch (error) {
                console.warn('Error parsing live status from localStorage:', error);
            }
        }
    });
});

function loadLiveStatus() {
    const firebaseServices = window.firebaseServices || {};
    
    // Show loading state
    showLoadingState();
    
    // First, try to get from localStorage (most reliable)
    const localStorageStatus = getLiveStatusFromLocalStorage();
    if (localStorageStatus) {
        displayLiveStatus(localStorageStatus);
        hideLoadingState();
        return;
    }
    
    // Try Firebase if no localStorage data
    if (firebaseServices.rtdb && firebaseServices.get) {
        firebaseServices.get(firebaseServices.ref(firebaseServices.rtdb, 'liveStatus'))
            .then((snapshot) => {
                const statusData = snapshot.val();
                if (statusData) {
                    displayLiveStatus(statusData);
                    // Save to localStorage for future use
                    saveLiveStatusToLocalStorage(statusData);
                } else {
                    // Set default status if none exists
                    displayDefaultStatus();
                }
            })
            .catch((error) => {
                console.warn('Firebase permissions may need to be updated for live status:', error);
                // Use default status if Firebase fails
                displayDefaultStatus();
            });
    } else {
        // Use default status if Firebase not available
        displayDefaultStatus();
    }
}

function getLiveStatusFromLocalStorage() {
    try {
        const stored = localStorage.getItem('liveStatusUpdate');
        if (stored) {
            const statusData = JSON.parse(stored);
            // Check if data is recent (within last 5 minutes)
            const updateTime = new Date(statusData.updatedAt).getTime();
            const now = Date.now();
            if (now - updateTime < 5 * 60 * 1000) { // 5 minutes
                return statusData;
            }
        }
    } catch (error) {
        console.warn('Error reading live status from localStorage:', error);
    }
    return null;
}

function saveLiveStatusToLocalStorage(statusData) {
    try {
        localStorage.setItem('liveStatusUpdate', JSON.stringify(statusData));
    } catch (error) {
        console.warn('Error saving live status to localStorage:', error);
    }
}

function displayLiveStatus(statusData) {
    hideLoadingState();
    
    // Save to localStorage for future use
    saveLiveStatusToLocalStorage(statusData);
    
    const statusIndicator = document.getElementById('statusIndicator');
    const statusDot = document.getElementById('statusDot');
    const statusText = document.getElementById('statusText');
    const statusMessage = document.getElementById('statusMessage');
    const statusMessageContainer = document.getElementById('statusMessageContainer');
    const availableSeatsContainer = document.getElementById('availableSeatsContainer');
    const seatCount = document.getElementById('seatCount');
    const lastUpdated = document.getElementById('lastUpdated');
    
    const status = statusData.status || 'open';
    const message = statusData.message || '';
    const seats = statusData.availableSeats || 5;
    const updatedAt = statusData.updatedAt;
    
    // Update status indicator
    if (statusIndicator && statusDot && statusText) {
        const statusConfig = getStatusConfig(status);
        
        // Update border color and text color
        statusIndicator.className = `inline-flex items-center gap-3 rounded-full border px-8 py-4 text-2xl font-semibold animate-pulse-slow ${statusConfig.borderColor} ${statusConfig.textColor}`;
        
        // Update dot color
        statusDot.className = `h-6 w-6 rounded-full ${statusConfig.dotColor}`;
        
        // Update text with seats information
        let displayText = statusConfig.label;
        if (status === 'open' && seats !== undefined && seats !== null) {
            displayText += ` (${seats} seats)`;
        }
        statusText.textContent = displayText;
    }
    
    // Update status message
    if (statusMessageContainer && statusMessage) {
        if (message && message.trim()) {
            statusMessage.textContent = message;
            statusMessageContainer.classList.remove('hidden');
        } else {
            statusMessageContainer.classList.add('hidden');
        }
    }
    
    // Update available seats
    if (availableSeatsContainer && seatCount) {
        if (status === 'open' && seats !== undefined && seats !== null) {
            seatCount.textContent = seats;
            availableSeatsContainer.classList.remove('hidden');
        } else {
            availableSeatsContainer.classList.add('hidden');
        }
    }
    
    // Update last updated time
    if (lastUpdated && updatedAt) {
        lastUpdated.textContent = formatTimeAgo(updatedAt);
    }
}

function displayDefaultStatus() {
    hideLoadingState();
    
    const defaultStatus = {
        status: 'open',
        message: '',
        availableSeats: 5,
        updatedAt: new Date().toISOString()
    };
    
    displayLiveStatus(defaultStatus);
}

function showLoadingState() {
    const loadingState = document.getElementById('loadingState');
    const statusDetails = document.getElementById('statusDetails');
    
    if (loadingState) loadingState.classList.remove('hidden');
    if (statusDetails) statusDetails.classList.add('hidden');
}

function hideLoadingState() {
    const loadingState = document.getElementById('loadingState');
    const statusDetails = document.getElementById('statusDetails');
    
    if (loadingState) loadingState.classList.add('hidden');
    if (statusDetails) statusDetails.classList.remove('hidden');
}

function getStatusConfig(status) {
    const configs = {
        open: {
            label: 'Open - Accepting Customers',
            borderColor: 'border-green-500',
            textColor: 'text-green-400',
            dotColor: 'bg-green-500'
        },
        busy: {
            label: 'Busy - Limited Availability',
            borderColor: 'border-yellow-500',
            textColor: 'text-yellow-400',
            dotColor: 'bg-yellow-500'
        },
        closed: {
            label: 'Closed - Not Accepting Customers',
            borderColor: 'border-red-500',
            textColor: 'text-red-400',
            dotColor: 'bg-red-500'
        },
        away: {
            label: 'Away - Will Return Soon',
            borderColor: 'border-blue-500',
            textColor: 'text-blue-400',
            dotColor: 'bg-blue-500'
        }
    };
    
    return configs[status] || configs.open;
}

function formatTimeAgo(timestamp) {
    if (!timestamp) return 'Just now';
    
    const now = Date.now();
    const time = timestamp.seconds ? timestamp.seconds * 1000 : new Date(timestamp).getTime();
    const diff = now - time;
    
    const minutes = Math.floor(diff / 60000);
    const hours = Math.floor(diff / 3600000);
    const days = Math.floor(diff / 86400000);
    
    if (minutes < 1) return 'Just now';
    if (minutes < 60) return `${minutes} minute${minutes > 1 ? 's' : ''} ago`;
    if (hours < 24) return `${hours} hour${hours > 1 ? 's' : ''} ago`;
    return `${days} day${days > 1 ? 's' : ''} ago`;
}

// Mobile menu toggle (same as main site)
document.addEventListener('DOMContentLoaded', function() {
    const menuToggle = document.querySelector('.menu-toggle');
    const navLinks = document.querySelector('.nav-links');
    
    if (menuToggle && navLinks) {
        menuToggle.addEventListener('click', function() {
            navLinks.classList.toggle('hidden');
        });
        
        // Close menu when clicking outside
        document.addEventListener('click', function(e) {
            if (!navLinks.contains(e.target) && !menuToggle.contains(e.target)) {
                navLinks.classList.add('hidden');
            }
        });
    }
});
