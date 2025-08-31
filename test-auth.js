// Test script to debug authentication issues
// Run this in the browser console to test API calls

async function testAuth() {
    console.log('=== Testing Authentication ===');
    
    // Check localStorage
    const token = localStorage.getItem('authToken');
    const loggedIn = localStorage.getItem('adminLoggedIn');
    
    console.log('Auth Token:', token ? 'Present' : 'Missing');
    console.log('Admin Logged In:', loggedIn);
    
    if (!token) {
        console.error('No auth token found!');
        return;
    }
    
    // Test API base URL
    const API_BASE = (window.location.protocol !== 'file:' && window.location.origin && window.location.origin.startsWith('http'))
        ? `${window.location.origin.replace(/\/$/, '')}/api`
        : 'http://localhost:3001/api';
    
    console.log('API Base URL:', API_BASE);
    
    // Test profile endpoint
    try {
        console.log('Testing profile endpoint...');
        const response = await fetch(`${API_BASE}/profile`, {
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });
        
        console.log('Profile Response Status:', response.status);
        console.log('Profile Response Headers:', Object.fromEntries(response.headers.entries()));
        
        if (response.ok) {
            const data = await response.json();
            console.log('Profile Data:', data);
        } else {
            const errorText = await response.text();
            console.error('Profile Error:', errorText);
        }
    } catch (error) {
        console.error('Profile Request Failed:', error);
    }
    
    // Test dashboard stats endpoint
    try {
        console.log('Testing dashboard stats endpoint...');
        const response = await fetch(`${API_BASE}/dashboard/stats`, {
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });
        
        console.log('Stats Response Status:', response.status);
        console.log('Stats Response Headers:', Object.fromEntries(response.headers.entries()));
        
        if (response.ok) {
            const data = await response.json();
            console.log('Stats Data:', data);
        } else {
            const errorText = await response.text();
            console.error('Stats Error:', errorText);
        }
    } catch (error) {
        console.error('Stats Request Failed:', error);
    }
}

// Run the test
testAuth();
