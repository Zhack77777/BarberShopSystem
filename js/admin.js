document.addEventListener('DOMContentLoaded', function() {
    const firebaseServices = window.firebaseServices || {};
    
    // Check if user is authenticated (simple check for demo)
    // In production, you'd want proper session management
    checkAuthentication();
    
    // Load current live status
    loadLiveStatus();
});

function checkAuthentication() {
    // Simple authentication check - in production, use proper session management
    const isLoggedIn = sessionStorage.getItem('adminLoggedIn');
    if (!isLoggedIn) {
        // Redirect to login page or show login modal
        window.location.href = 'index.html';
    }
}

function loadLiveStatus() {
    const firebaseServices = window.firebaseServices || {};
    
    // Try to load from Firebase first
    if (firebaseServices.rtdb && firebaseServices.get) {
        firebaseServices.get(firebaseServices.ref(firebaseServices.rtdb, 'liveStatus'))
            .then((snapshot) => {
                const statusData = snapshot.val();
                if (statusData) {
                    updateStatusDisplay(statusData.status, statusData.message, statusData.availableSeats);
                } else {
                    // Set default status if none exists
                    updateStatusDisplay('open', '', 5);
                }
            })
            .catch((error) => {
                console.warn('Firebase permissions may need to be updated for live status:', error);
                // Use default status if Firebase fails
                updateStatusDisplay('open', '', 5);
            });
    } else {
        // Use default status if Firebase not available
        updateStatusDisplay('open', '', 5);
    }
}

function updateStatusDisplay(status, message, seats) {
    const statusSelect = document.getElementById('statusSelect');
    const statusMessage = document.getElementById('statusMessage');
    const availableSeats = document.getElementById('availableSeats');
    const statusIndicator = document.getElementById('statusIndicator');
    const statusDot = document.getElementById('statusDot');
    const statusText = document.getElementById('statusText');
    
    // Update form fields
    if (statusSelect) statusSelect.value = status;
    if (statusMessage) statusMessage.value = message || '';
    if (availableSeats) availableSeats.value = seats || 5;
    
    // Update visual indicator
    if (statusIndicator && statusDot && statusText) {
        const statusConfig = getStatusConfig(status);
        
        // Update border color and text color
        statusIndicator.className = `inline-flex items-center gap-3 rounded-full border px-6 py-3 text-lg font-semibold ${statusConfig.borderColor} ${statusConfig.textColor}`;
        
        // Update dot color
        statusDot.className = `h-4 w-4 rounded-full ${statusConfig.dotColor}`;
        
        // Update text with seats information
        let displayText = statusConfig.label;
        if (status === 'open' && seats !== undefined && seats !== null) {
            displayText += ` (${seats} seats)`;
        }
        statusText.textContent = displayText;
    }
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

// Live Status Update Function
function updateLiveStatus() {
    const statusSelect = document.getElementById('statusSelect');
    const statusMessage = document.getElementById('statusMessage');
    const availableSeats = document.getElementById('availableSeats');
    const firebaseServices = window.firebaseServices || {};
    
    const status = statusSelect ? statusSelect.value : 'open';
    const message = statusMessage ? statusMessage.value : '';
    const seats = availableSeats ? parseInt(availableSeats.value) : 5;
    
    // Show loading state
    const updateButton = document.querySelector('button[onclick="updateLiveStatus()"]');
    if (updateButton) {
        updateButton.disabled = true;
        updateButton.innerHTML = '<i class="fas fa-spinner fa-spin mr-2"></i>Updating...';
    }
    
    // Try to save to Firebase
    if (firebaseServices.rtdb && firebaseServices.set) {
        firebaseServices.set(firebaseServices.ref(firebaseServices.rtdb, 'liveStatus'), {
            status: status,
            message: message,
            availableSeats: seats,
            updatedAt: firebaseServices.serverTimestamp ? firebaseServices.serverTimestamp() : new Date().toISOString()
        })
        .then(() => {
            console.log('Live status updated successfully');
            updateStatusDisplay(status, message, seats);
            
            // Trigger event to notify other pages of the update
            const statusData = {
                status: status,
                message: message,
                availableSeats: seats,
                updatedAt: firebaseServices.serverTimestamp ? firebaseServices.serverTimestamp() : new Date().toISOString()
            };
            
            // Dispatch custom event for same-window updates
            window.dispatchEvent(new CustomEvent('statusUpdated', { detail: statusData }));
            
            // Save to localStorage for cross-tab communication
            localStorage.setItem('liveStatusUpdate', JSON.stringify(statusData));
            
            // Show success feedback
            if (updateButton) {
                updateButton.innerHTML = '<i class="fas fa-check mr-2"></i>Status Updated!';
                setTimeout(() => {
                    updateButton.disabled = false;
                    updateButton.innerHTML = '<i class="fas fa-sync-alt mr-2"></i>Update Status';
                }, 2000);
            }
        })
        .catch((error) => {
            console.warn('Firebase permissions may need to be updated for live status:', error);
            // Continue with local update even if Firebase fails
            updateStatusDisplay(status, message, seats);
            
            // Trigger event to notify other pages of the update
            const statusData = {
                status: status,
                message: message,
                availableSeats: seats,
                updatedAt: new Date().toISOString()
            };
            
            // Dispatch custom event for same-window updates
            window.dispatchEvent(new CustomEvent('statusUpdated', { detail: statusData }));
            
            // Save to localStorage for cross-tab communication
            localStorage.setItem('liveStatusUpdate', JSON.stringify(statusData));
            
            // Show success feedback (but note Firebase issue)
            if (updateButton) {
                updateButton.innerHTML = '<i class="fas fa-check mr-2"></i>Status Updated (Local)';
                setTimeout(() => {
                    updateButton.disabled = false;
                    updateButton.innerHTML = '<i class="fas fa-sync-alt mr-2"></i>Update Status';
                }, 3000);
            }
        });
    } else {
        // Simulate update if Firebase not available
        console.warn('Firebase not available, updating status locally only');
        updateStatusDisplay(status, message, seats);
        
        // Trigger event to notify other pages of the update
        const statusData = {
            status: status,
            message: message,
            availableSeats: seats,
            updatedAt: new Date().toISOString()
        };
        
        // Dispatch custom event for same-window updates
        window.dispatchEvent(new CustomEvent('statusUpdated', { detail: statusData }));
        
        // Save to localStorage for cross-tab communication
        localStorage.setItem('liveStatusUpdate', JSON.stringify(statusData));
        
        if (updateButton) {
            updateButton.innerHTML = '<i class="fas fa-check mr-2"></i>Status Updated (Local)';
            setTimeout(() => {
                updateButton.disabled = false;
                updateButton.innerHTML = '<i class="fas fa-sync-alt mr-2"></i>Update Status';
            }, 3000);
        }
    }
}

// Logout function
function logout() {
    sessionStorage.removeItem('adminLoggedIn');
    window.location.href = 'index.html';
}

// Set login session when successfully logged in
document.addEventListener('DOMContentLoaded', function() {
    // This will be called from the login page after successful login
    if (window.location.pathname.includes('admin.html')) {
        sessionStorage.setItem('adminLoggedIn', 'true');
    }
});
