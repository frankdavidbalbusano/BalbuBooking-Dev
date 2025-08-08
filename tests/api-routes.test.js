
// API Routes Testing Suite
// Test all API endpoints to ensure frontend-backend communication

class APITester {
  constructor(baseUrl = 'http://localhost:5000') {
    this.baseUrl = baseUrl;
    this.sessionId = null;
    this.testUser = null;
    this.results = [];
  }

  // Helper method to make API requests
  async request(endpoint, options = {}) {
    const url = `${this.baseUrl}${endpoint}`;
    const headers = {
      'Content-Type': 'application/json',
      ...options.headers
    };

    if (this.sessionId) {
      headers['x-session-id'] = this.sessionId;
    }

    try {
      const response = await fetch(url, {
        ...options,
        headers
      });

      const data = await response.json();
      return { status: response.status, data, ok: response.ok };
    } catch (error) {
      return { error: error.message, ok: false };
    }
  }

  // Log test results
  log(testName, result, details = '') {
    const status = result ? '✅ PASS' : '❌ FAIL';
    const message = `${status} ${testName}${details ? ' - ' + details : ''}`;
    console.log(message);
    this.results.push({ testName, result, details, message });
    return result;
  }

  // Test authentication endpoints
  async testAuthEndpoints() {
    console.log('\n🔐 TESTING AUTHENTICATION ENDPOINTS');
    
    // Test registration
    const registerData = {
      nombre: 'Test User',
      email: `test_${Date.now()}@example.com`,
      telefono: '1234567890',
      rol: 'cliente',
      password: 'testpass123'
    };

    const registerResult = await this.request('/api/auth/register', {
      method: 'POST',
      body: JSON.stringify(registerData)
    });

    this.log('Register User', registerResult.ok, `Status: ${registerResult.status}`);
    
    if (registerResult.ok) {
      this.sessionId = registerResult.data.sessionId;
      this.testUser = registerResult.data.user;
      this.log('Session ID Received', !!this.sessionId);
    }

    // Test login
    const loginResult = await this.request('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({
        email: registerData.email,
        password: registerData.password
      })
    });

    this.log('Login User', loginResult.ok, `Status: ${loginResult.status}`);

    // Test get current user
    const userResult = await this.request('/api/auth/user');
    this.log('Get Current User', userResult.ok, `Status: ${userResult.status}`);

    // Test logout
    const logoutResult = await this.request('/api/auth/logout', { method: 'POST' });
    this.log('Logout User', logoutResult.ok, `Status: ${logoutResult.status}`);

    // Login again for subsequent tests
    const reloginResult = await this.request('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({
        email: registerData.email,
        password: registerData.password
      })
    });
    
    if (reloginResult.ok) {
      this.sessionId = reloginResult.data.sessionId;
    }
  }

  // Test posts endpoints
  async testPostsEndpoints() {
    console.log('\n📝 TESTING POSTS ENDPOINTS');

    // Test get posts (should work without auth)
    const getPostsResult = await this.request('/api/posts');
    this.log('Get Posts', getPostsResult.ok, `Status: ${getPostsResult.status}`);

    // Create a business first (needed for posting)
    const businessData = {
      nombre: 'Test Business',
      descripcion: 'Test barbershop',
      direccion: 'Test Address',
      tipoServicio: 'fisico'
    };

    const businessResult = await this.request('/api/businesses', {
      method: 'POST',
      body: JSON.stringify(businessData)
    });

    // Update user role to barbero to test post creation
    if (this.testUser) {
      // For testing, we'll assume role change is needed
      console.log('Note: Post creation requires barbero/duenno role');
    }
  }

  // Test business endpoints
  async testBusinessEndpoints() {
    console.log('\n🏢 TESTING BUSINESS ENDPOINTS');

    // Test get all businesses
    const getAllBusinessesResult = await this.request('/api/businesses/all');
    this.log('Get All Businesses', getAllBusinessesResult.ok, `Status: ${getAllBusinessesResult.status}`);

    // Test get businesses with pagination
    const getBusinessesPagedResult = await this.request('/api/businesses/all?page=0&limit=5');
    this.log('Get Businesses Paged', getBusinessesPagedResult.ok, `Status: ${getBusinessesPagedResult.status}`);

    // Test search
    const searchResult = await this.request('/api/search?q=test');
    this.log('Search Businesses', searchResult.ok, `Status: ${searchResult.status}`);
  }

  // Test user endpoints
  async testUserEndpoints() {
    console.log('\n👤 TESTING USER ENDPOINTS');

    // Test get all users
    const getUsersResult = await this.request('/api/users');
    this.log('Get All Users', getUsersResult.ok, `Status: ${getUsersResult.status}`);

    if (this.testUser) {
      // Test get specific user
      const getUserResult = await this.request(`/api/users/${this.testUser.id}`);
      this.log('Get Specific User', getUserResult.ok, `Status: ${getUserResult.status}`);

      // Test update user profile
      const updateUserResult = await this.request('/api/auth/user', {
        method: 'PUT',
        body: JSON.stringify({
          nombre: 'Updated Test User',
          email: this.testUser.email,
          telefono: '9876543210'
        })
      });
      this.log('Update User Profile', updateUserResult.ok, `Status: ${updateUserResult.status}`);
    }
  }

  // Test notification endpoints
  async testNotificationEndpoints() {
    console.log('\n🔔 TESTING NOTIFICATION ENDPOINTS');

    // Test get notifications
    const getNotificationsResult = await this.request('/api/notifications');
    this.log('Get Notifications', getNotificationsResult.ok, `Status: ${getNotificationsResult.status}`);

    // Test get notification preferences
    const getPreferencesResult = await this.request('/api/notifications/preferences');
    this.log('Get Notification Preferences', getPreferencesResult.ok, `Status: ${getPreferencesResult.status}`);
  }

  // Test chat endpoints
  async testChatEndpoints() {
    console.log('\n💬 TESTING CHAT ENDPOINTS');

    // Test get conversations
    const getConversationsResult = await this.request('/api/chat/conversations-working');
    this.log('Get Conversations', getConversationsResult.ok, `Status: ${getConversationsResult.status}`);

    // Test get unread count
    const getUnreadCountResult = await this.request('/api/chat/unread-count');
    this.log('Get Unread Count', getUnreadCountResult.ok, `Status: ${getUnreadCountResult.status}`);

    // Test get pending requests
    const getPendingRequestsResult = await this.request('/api/chat/pending-requests');
    this.log('Get Pending Requests', getPendingRequestsResult.ok, `Status: ${getPendingRequestsResult.status}`);
  }

  // Test appointment endpoints
  async testAppointmentEndpoints() {
    console.log('\n📅 TESTING APPOINTMENT ENDPOINTS');

    // Test get appointments
    const getAppointmentsResult = await this.request('/api/appointments');
    this.log('Get Appointments', getAppointmentsResult.ok, `Status: ${getAppointmentsResult.status}`);
  }

  // Test debug endpoints
  async testDebugEndpoints() {
    console.log('\n🐛 TESTING DEBUG ENDPOINTS');

    // Test simple debug endpoint
    const simpleTestResult = await this.request('/api/simple-test');
    this.log('Simple Test Endpoint', simpleTestResult.ok, `Status: ${simpleTestResult.status}`);

    // Test storage debug endpoint
    const storageTestResult = await this.request('/api/debug-storage-test');
    this.log('Storage Debug Test', storageTestResult.ok, `Status: ${storageTestResult.status}`);
  }

  // Test server connectivity
  async testServerConnectivity() {
    console.log('\n🌐 TESTING SERVER CONNECTIVITY');

    try {
      const response = await fetch(this.baseUrl);
      this.log('Server Reachable', true, `Server is running on ${this.baseUrl}`);
    } catch (error) {
      this.log('Server Reachable', false, `Cannot reach server: ${error.message}`);
      return false;
    }
    return true;
  }

  // Run all tests
  async runAllTests() {
    console.log('🧪 STARTING COMPREHENSIVE API TESTS');
    console.log('=====================================');

    const serverReachable = await this.testServerConnectivity();
    if (!serverReachable) {
      console.log('❌ Cannot reach server. Tests aborted.');
      return;
    }

    await this.testAuthEndpoints();
    await this.testUserEndpoints();
    await this.testBusinessEndpoints();
    await this.testPostsEndpoints();
    await this.testNotificationEndpoints();
    await this.testChatEndpoints();
    await this.testAppointmentEndpoints();
    await this.testDebugEndpoints();

    this.printSummary();
  }

  // Print test summary
  printSummary() {
    console.log('\n📊 TEST SUMMARY');
    console.log('================');
    
    const totalTests = this.results.length;
    const passedTests = this.results.filter(r => r.result).length;
    const failedTests = totalTests - passedTests;
    
    console.log(`Total Tests: ${totalTests}`);
    console.log(`✅ Passed: ${passedTests}`);
    console.log(`❌ Failed: ${failedTests}`);
    console.log(`Success Rate: ${((passedTests / totalTests) * 100).toFixed(1)}%`);

    if (failedTests > 0) {
      console.log('\n❌ FAILED TESTS:');
      this.results.filter(r => !r.result).forEach(test => {
        console.log(`  - ${test.testName}: ${test.details}`);
      });
    }
  }
}

// Run tests if this file is executed directly
if (typeof window === 'undefined') {
  // Node.js environment
  const tester = new APITester();
  tester.runAllTests();
} else {
  // Browser environment
  window.APITester = APITester;
  window.runAPITests = async () => {
    const tester = new APITester();
    await tester.runAllTests();
  };
  
  console.log('🧪 API Tester loaded. Run tests with: runAPITests()');
}
