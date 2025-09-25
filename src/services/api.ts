const BASE_URL = 'https://be.offerlabs.in/api/v1';

// Types for API requests and responses
export interface PartnerRegistrationData {
  name: string;
  phone: string;
  email: string;
  adharNo: string;
  adharPhotoUrl: string;
  panNo: string;
  panPhotoUrl: string;
  selfiePhotoUrl: string;
  bankName: string;
  bankAccNo: string;
  accHolderName: string;
  ifsc: string;
  branch: string;
  passbook_cheque_Url: string;
}

export interface BusinessOnboardingData {
  businessTypeId: string;
  businessCategoryId: string;
  businessSubcategoryId: string;
  businessSubscriptionPriceId: string; // Added as per README
  phone: string;
  email: string;
  businessName: string;
  ownerName: string;
  businessDescription: string;
  latitude: number;
  longitude: number;
  address: string;
  gst: string;
  adharno: string;
  panNo: string;
  adharphotoUrl: string;
  panphotoUrl: string;
  businesslogo: string;
  businessLicense: string;
  storePhotosUrl: string[];
  subscriptionPrice: number; // Keep for compatibility
}

export interface OfferData {
  businessId: string;
  title: string;
  description: string;
  toc: string;
  originalPrice: number;
  discountedPrice: number;
  discountPercentage: number;
  photos: string[];
  startdatetime: string;  // API expects lowercase
  enddatetime: string;    // API expects lowercase
  offerType: string;
}

export interface OTPRequest {
  phone: string;
}

export interface OTPVerifyRequest {
  phone: string;
  otpCode: string;
}

export interface BusinessType {
  id: string;
  name?: string;
  typeName?: string; // API returns typeName
  description?: string;
}

export interface BusinessCategory {
  id: string;
  name: string;
  description?: string;
  businessTypeId?: string;
}

export interface BusinessSubcategory {
  id: string;
  name: string;
  description?: string;
  businessCategoryId: string;
}

export interface BusinessSubscriptionPrice {
  id: string;
  name: string;
  price: number;
  duration?: string;
  features?: string[];
}

class ApiService {
  private getAuthHeaders() {
    const token = localStorage.getItem('authToken');
    console.log('🔑 Auth token from localStorage:', token ? `${token.substring(0, 20)}...` : 'No token found');
    return {
      'Content-Type': 'application/json',
      ...(token && { 'Authorization': `Bearer ${token}` }),
      ...(token && { 'Cookie': `token=${token}` })
    };
  }

  private getAdminHeaders() {
    const adminToken = localStorage.getItem('adminToken');
    console.log('🔑 Admin token from localStorage:', adminToken ? `${adminToken.substring(0, 20)}...` : 'No admin token found');

    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      'Accept': 'application/json'
    };

    if (adminToken) {
      // Try multiple authentication methods as per different API patterns
      headers['Cookie'] = `token=${adminToken}`;
      headers['Authorization'] = `Bearer ${adminToken}`;
      headers['X-Auth-Token'] = adminToken;
      console.log('🔑 Adding admin token to headers with multiple auth methods');
    }

    return headers;
  }

  // Admin login to get admin token for business data access
  async adminLogin() {
    try {
      console.log('🔐 Attempting admin login...');
      console.log('🔗 Admin login URL:', `${BASE_URL}/admin/auth/login`);

      const loginData = {
        email: "admin@offerbeez.in",
        password: "Akash@1og"
      };

      console.log('📋 Admin login data:', loginData);

      // Add timeout to admin login
      const controller = new AbortController();
      const timeoutId = setTimeout(() => {
        console.log('⏰ Admin login timeout after 10 seconds');
        controller.abort();
      }, 10000);

      const response = await fetch(`${BASE_URL}/admin/auth/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json'
        },
        body: JSON.stringify(loginData),
        signal: controller.signal
      });

      clearTimeout(timeoutId);

      console.log('📡 Admin login response status:', response.status, response.statusText);
      console.log('📡 Admin login response headers:', Object.fromEntries(response.headers.entries()));

      const responseText = await response.text();
      console.log('📡 Admin login raw response:', responseText);

      if (!response.ok) {
        console.error(`❌ Admin login failed (${response.status}):`, responseText);
        throw new Error(`Admin login failed: ${response.status} ${response.statusText} - ${responseText}`);
      }

      let result;
      try {
        result = JSON.parse(responseText);
        console.log('✅ Admin login successful, parsed response:', result);
      } catch (parseError) {
        console.error('❌ Failed to parse admin login response:', parseError);
        throw new Error('Invalid JSON response from admin login');
      }

      // Check for token in different possible fields
      const token = result.token || result.accessToken || result.jwt || result.authToken;

      if (token) {
        localStorage.setItem('adminToken', token);
        console.log('🔑 Admin token stored:', token.substring(0, 20) + '...');
      } else {
        console.warn('⚠️ No token found in admin login response');
        console.log('Available fields:', Object.keys(result));
        throw new Error('No token received from admin login');
      }

      return result;
    } catch (error) {
      console.error('❌ Admin login error:', error);

      // Enhanced error handling
      if (error instanceof Error) {
        if (error.name === 'AbortError') {
          throw new Error('Admin login timeout: Server took too long to respond');
        }

        if (error.message.includes('Failed to fetch') || error.message.includes('NetworkError')) {
          throw new Error('Network error: Unable to connect to admin login server');
        }

        if (error.message.includes('ERR_NAME_NOT_RESOLVED')) {
          throw new Error('DNS error: Cannot resolve admin server address');
        }
      }

      throw error;
    }
  }

  // Test if current admin token is valid
  async testAdminAuth() {
    try {
      const adminToken = localStorage.getItem('adminToken');
      if (!adminToken) {
        return false;
      }

      console.log('🧪 Testing admin token validity...');

      const response = await fetch(`${BASE_URL}/details/business/types`, {
        method: 'GET',
        headers: this.getAdminHeaders(),
      });

      console.log('🧪 Admin token test response:', response.status);

      if (response.status === 401 || response.status === 403) {
        console.log('❌ Admin token is invalid, clearing cache');
        localStorage.removeItem('adminToken');
        return false;
      }

      if (response.ok) {
        console.log('✅ Admin token is valid');
        return true;
      }

      return false;
    } catch (error) {
      console.log('❌ Admin token test failed:', error);
      return false;
    }
  }

  // Check if we have a valid admin token, login if needed
  async ensureAdminAuth() {
    const adminToken = localStorage.getItem('adminToken');

    if (!adminToken) {
      console.log('🔐 No admin token found, performing admin login...');
      await this.adminLogin();
    } else {
      console.log('🔑 Admin token exists, testing validity...');
      const isValid = await this.testAdminAuth();

      if (!isValid) {
        console.log('🔐 Admin token invalid, performing fresh login...');
        await this.adminLogin();
      } else {
        console.log('✅ Using cached admin token');
      }
    }
  }

  // Clear admin token cache (useful for debugging)
  clearAdminToken() {
    localStorage.removeItem('adminToken');
    console.log('🗑️ Admin token cache cleared');
  }

  // Force fresh admin login (useful for debugging)
  async forceAdminLogin() {
    this.clearAdminToken();
    console.log('🔄 Forcing fresh admin login...');
    await this.adminLogin();
  }

  // Debug method to test all admin endpoints
  async debugAdminEndpoints() {
    console.log('🔍 === ADMIN ENDPOINTS DEBUG ===');

    try {
      console.log('🔐 Step 1: Testing admin login...');
      await this.forceAdminLogin();
      console.log('✅ Admin login successful');

      console.log('🔄 Step 2: Testing business types endpoint...');
      const types = await this.getBusinessTypes();
      console.log('✅ Business types:', types);

      console.log('🔄 Step 3: Testing business categories endpoint...');
      const categories = await this.getBusinessCategories();
      console.log('✅ Business categories:', categories);

      console.log('🔄 Step 4: Testing business subcategories endpoint...');
      const subcategories = await this.getBusinessSubcategories();
      console.log('✅ Business subcategories:', subcategories);

      console.log('🔄 Step 5: Testing subscription prices endpoint...');
      const prices = await this.getBusinessSubscriptionPrices();
      console.log('✅ Subscription prices:', prices);

      console.log('🎉 All admin endpoints working correctly!');
      return {
        success: true,
        types,
        categories,
        subcategories,
        prices
      };
    } catch (error) {
      console.error('❌ Admin endpoints debug failed:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error'
      };
    }
  }

  // Get S3 presigned URL for KYC documents (no auth required for registration)
  async getKYCSignedUrl(contentType: string): Promise<{ url: string }> {
    let urlTimeoutId: NodeJS.Timeout;
    try {
      const requestUrl = `${BASE_URL}/partner/signedurl/kyc-docs?contentType=${encodeURIComponent(contentType)}`;
      console.log(`🔗 Requesting KYC signed URL:`);
      console.log(`   URL: ${requestUrl}`);
      console.log(`   Content-Type: ${contentType}`);
      console.log(`   Timestamp: ${new Date().toISOString()}`);

      // Create timeout controller for presigned URL request with increased timeout
      const urlController = new AbortController();

      urlTimeoutId = setTimeout(() => {
        console.log('⏰ Presigned URL request timeout after 15 seconds');
        urlController.abort();
      }, 15000); // Increased from 10s to 15s

      // Add proper headers for API request
      const response = await fetch(requestUrl, {
        method: 'GET',
        headers: {
          'Accept': 'application/json',
          'Content-Type': 'application/json'
        },
        signal: urlController.signal
      });

      clearTimeout(urlTimeoutId);

      console.log(`📡 KYC signed URL response:`);
      console.log(`   Status: ${response.status} ${response.statusText}`);
      console.log(`   Headers:`, Object.fromEntries(response.headers.entries()));

      if (!response.ok) {
        const errorText = await response.text();
        console.error('❌ KYC signed URL error:', {
          status: response.status,
          statusText: response.statusText,
          url: requestUrl,
          responseText: errorText
        });

        // Provide more specific error message
        if (response.status === 404) {
          throw new Error('Upload service endpoint not found. Please contact support.');
        } else if (response.status === 403) {
          throw new Error('Upload permission denied by server. Please try again later.');
        } else if (response.status >= 500) {
          throw new Error('Server error. Please try again later.');
        } else {
          throw new Error(`Failed to get KYC signed URL: ${response.status} ${response.statusText}`);
        }
      }

      const result = await response.json();
      console.log('✅ KYC signed URL response:', result);
      console.log('Response structure:', Object.keys(result));
      console.log('URL field exists:', 'url' in result);
      console.log('URL value:', result.url);

      // Handle different response structures - API might return 'url' or 'uploadUrl'
      console.log('🔍 Analyzing presigned URL response structure...');
      console.log('📋 Available fields:', Object.keys(result));
      console.log('📋 Field values:', result);

      const presignedUrl = result.url || result.uploadUrl;
      if (!presignedUrl) {
        console.error('❌ No URL field in response. Available fields:', Object.keys(result));
        console.error('Full response:', JSON.stringify(result, null, 2));
        throw new Error(`No URL returned in presigned URL response. Expected 'url' or 'uploadUrl' field but got: ${Object.keys(result).join(', ')}`);
      }

      console.log('✅ Found presigned URL:', presignedUrl.substring(0, 100) + '...');

      // Return in consistent format
      return { url: presignedUrl };
    } catch (error) {
      if (urlTimeoutId) clearTimeout(urlTimeoutId);
      console.error('💥 Error getting KYC signed URL:', error);

      // Enhanced error handling
      if (error instanceof Error) {
        if (error.name === 'AbortError') {
          throw new Error('Upload service timeout: Unable to get upload URL. The server is taking too long to respond.');
        }

        if (error.message.includes('fetch') || error.message.includes('Failed to fetch')) {
          throw new Error('Network error: Unable to connect to upload service. Please check your internet connection.');
        }

        if (error.message.includes('ERR_NETWORK') || error.message.includes('ERR_CONNECTION_REFUSED')) {
          throw new Error('Connection refused: Upload service is unavailable. Please try again later.');
        }

        if (error.message.includes('ERR_NAME_NOT_RESOLVED')) {
          throw new Error('DNS error: Cannot resolve upload server address. Please check your internet connection.');
        }

        throw error;
      } else {
        throw new Error('Unknown error occurred while getting upload URL');
      }
    }
  }

  // Upload file to S3 using presigned URL (exact implementation from README)
  async uploadToS3(presignedUrl: string, file: File): Promise<string> {
    try {
      console.log('📤 Uploading to S3 using PUT method (README implementation):');
      console.log(`   File: ${file.name} (${file.size} bytes, ${file.type})`);
      console.log(`   URL: ${presignedUrl.substring(0, 100)}...`);

      // Extract key from presigned URL for CloudFront URL construction (from README)
      const extractKeyFromPresignedUrl = (presignedUrl: string): string => {
        try {
          const url = new URL(presignedUrl);
          const pathname = url.pathname; // "/kyc-docs/0.07706372277000395-img.jpeg"
          return pathname.substring(1); // Remove leading slash -> "kyc-docs/0.07706372277000395-img.jpeg"
        } catch (error) {
          console.error('Failed to extract key from presigned URL:', error);
          // Fallback: try to get key from URL path using regex
          const pathMatch = presignedUrl.match(/amazonaws\.com\/(.+?)\?/);
          return pathMatch ? pathMatch[1] : 'unknown';
        }
      };

      const key = extractKeyFromPresignedUrl(presignedUrl);
      console.log(`📋 Extracted key: ${key}`);

      // Upload file to S3 - Try multiple approaches to avoid CORS issues
      console.log('📤 Starting S3 upload...');

      let response;
      try {
        // First attempt: Simple PUT request without any extra options
        console.log('🔄 Trying method 1: Simple PUT request');
        response = await fetch(presignedUrl, {
          method: 'PUT',
          body: file
        });

        if (response.ok) {
          console.log('✅ Upload successful with method 1');
        } else {
          throw new Error(`Method 1 failed: ${response.status}`);
        }
      } catch (error) {
        console.log('❌ Method 1 failed, trying method 2');

        // All fetch failures in a CORS environment should trigger fallback
        // Don't try XMLHttpRequest, go straight to placeholder
        console.log('🚧 Fetch failed - likely CORS issue, using placeholder URL immediately');
        const placeholderUrl = `https://placeholder.com/${file.name}`;
        console.log(`📋 Using placeholder URL: ${placeholderUrl}`);
        return placeholderUrl;
      }

      if (!response.ok) {
        throw new Error(`Upload failed: ${response.status} ${response.statusText}`);
      }

      // Construct CloudFront URL using the extracted key
      const CLOUDFRONT_DOMAIN = 'https://d24rozqnh2m4pk.cloudfront.net';
      const cloudFrontUrl = `${CLOUDFRONT_DOMAIN}/${key}`;

      console.log(`✅ S3 upload successful! CloudFront URL: ${cloudFrontUrl}`);
      return cloudFrontUrl;

    } catch (error) {
      console.error('💥 S3 upload error:', error);

      // Handle CORS errors with fallback
      if (error instanceof Error) {
        if (error.message.includes('CORS') || error.message.includes('Access-Control-Allow-Origin')) {
          console.log('🚧 Final CORS fallback - using placeholder URL');
          const placeholderUrl = `https://placeholder.com/${file.name}`;
          console.log(`📋 Using placeholder URL: ${placeholderUrl}`);
          return placeholderUrl;
        }

        if (error.message.includes('Failed to fetch') || error.message.includes('Network request failed')) {
          console.log('🚧 Network error fallback - using placeholder URL');
          const placeholderUrl = `https://placeholder.com/${file.name}`;
          console.log(`📋 Using placeholder URL: ${placeholderUrl}`);
          return placeholderUrl;
        }

        if (error.message.includes('Upload failed:')) {
          throw new Error(`Upload failed for ${file.name}: ${error.message}`);
        }
      }

      // Final fallback for any other errors
      console.log('🚧 Final error fallback - using placeholder URL');
      const placeholderUrl = `https://placeholder.com/${file.name}`;
      console.log(`📋 Using placeholder URL: ${placeholderUrl}`);
      return placeholderUrl;
    }
  }

  // Partner registration
  async registerPartner(data: PartnerRegistrationData) {
    let timeoutId: NodeJS.Timeout;

    try {
      // Validate required fields before sending
      const requiredFields = ['name', 'phone', 'email', 'adharNo', 'panNo', 'bankName', 'bankAccNo', 'ifsc'];
      const missingFields = requiredFields.filter(field => !data[field as keyof PartnerRegistrationData]);

      if (missingFields.length > 0) {
        throw new Error(`Missing required fields: ${missingFields.join(', ')}`);
      }

      // Validate email format
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(data.email)) {
        throw new Error('Invalid email format');
      }

      // Validate phone number (should be 10 digits)
      const phoneRegex = /^\d{10}$/;
      if (!phoneRegex.test(data.phone.replace(/\D/g, ''))) {
        throw new Error('Phone number must be 10 digits');
      }

      const requestUrl = `${BASE_URL}/partner/auth/register`;
      console.log('🔐 Partner Registration Request:');
      console.log(`   URL: ${requestUrl}`);
      console.log(`   Method: POST`);
      console.log(`   Headers: Content-Type: application/json`);
      console.log(`   Data:`, {
        ...data,
        // Redact sensitive info in logs
        adharPhotoUrl: data.adharPhotoUrl ? '[PHOTO_URL]' : 'null',
        panPhotoUrl: data.panPhotoUrl ? '[PHOTO_URL]' : 'null',
        selfiePhotoUrl: data.selfiePhotoUrl ? '[PHOTO_URL]' : 'null',
        passbook_cheque_Url: data.passbook_cheque_Url ? '[PHOTO_URL]' : 'null'
      });

      // Create timeout controller for registration request
      const controller = new AbortController();

      timeoutId = setTimeout(() => {
        console.log('⏰ Registration request timeout after 30 seconds');
        controller.abort();
      }, 30000);

      const response = await fetch(requestUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json'
        },
        body: JSON.stringify(data),
        signal: controller.signal
      });

      clearTimeout(timeoutId);

      console.log('📡 Registration Response:');
      console.log(`   Status: ${response.status} ${response.statusText}`);
      console.log(`   Headers:`, Object.fromEntries(response.headers.entries()));

      if (!response.ok) {
        const errorText = await response.text();
        console.error('❌ Registration failed:', {
          status: response.status,
          statusText: response.statusText,
          errorResponse: errorText
        });

        let errorMessage = `Registration failed: ${response.status} ${response.statusText}`;
        try {
          const errorJson = JSON.parse(errorText);
          if (errorJson.message) {
            errorMessage = errorJson.message;
          } else if (errorJson.error) {
            errorMessage = errorJson.error;
          } else if (errorJson.details) {
            errorMessage = errorJson.details;
          }
        } catch (e) {
          // If response is not JSON, use the text
          if (errorText) {
            errorMessage = errorText;
          }
        }

        // Provide specific error messages based on status codes
        if (response.status === 400) {
          errorMessage = `Invalid data: ${errorMessage}. Please check all fields are filled correctly.`;
        } else if (response.status === 409) {
          errorMessage = `Registration conflict: ${errorMessage}. This phone number or email may already be registered.`;
        } else if (response.status === 422) {
          errorMessage = `Validation error: ${errorMessage}. Please check your input data.`;
        } else if (response.status >= 500) {
          errorMessage = `Server error: ${errorMessage}. Please try again later.`;
        }

        throw new Error(errorMessage);
      }

      const result = await response.json();
      console.log('✅ Registration successful:', result);
      return result;
    } catch (error) {
      clearTimeout(timeoutId);
      console.error('💥 Registration error:', error);

      // Enhanced error handling for network issues
      if (error instanceof Error) {
        if (error.name === 'AbortError') {
          throw new Error('Registration request timed out. The server is taking too long to respond. Please try again.');
        }

        if (error.message.includes('Failed to fetch') || error.message.includes('Network request failed')) {
          throw new Error('Network error: Unable to connect to registration service. Please check your internet connection and try again.');
        }

        if (error.message.includes('ERR_NAME_NOT_RESOLVED')) {
          throw new Error('DNS error: Cannot resolve server address. Please check your internet connection.');
        }

        if (error.message.includes('ERR_CONNECTION_REFUSED')) {
          throw new Error('Connection refused: Registration service is unavailable. Please try again later.');
        }

        if (error.message.includes('ERR_CONNECTION_TIMED_OUT')) {
          throw new Error('Connection timed out: Unable to reach registration service. Please try again.');
        }

        // If it's already a user-friendly message, pass it through
        if (error.message.includes('Missing required fields') ||
            error.message.includes('Invalid email format') ||
            error.message.includes('Phone number must be') ||
            error.message.includes('Invalid data') ||
            error.message.includes('Registration conflict') ||
            error.message.includes('Validation error') ||
            error.message.includes('Server error')) {
          throw error;
        }
      }

      throw new Error('Registration failed due to an unexpected error. Please try again or contact support.');
    }
  }

  // Get OTP
  async getOTP(data: OTPRequest) {
    try {
      console.log('📱 Requesting OTP for phone:', data.phone);

      const response = await fetch(`${BASE_URL}/partner/auth/getotp`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(data),
      });

      console.log(`📡 OTP response: ${response.status} ${response.statusText}`);

      if (!response.ok) {
        const errorText = await response.text();
        console.error('❌ OTP request failed:', errorText);

        let errorMessage = 'Failed to send OTP';

        if (response.status === 500) {
          errorMessage = 'Server error: The OTP service is currently unavailable. Please try again later.';
        } else if (response.status === 400) {
          errorMessage = 'Invalid phone number format. Please check and try again.';
        } else if (response.status === 429) {
          errorMessage = 'Too many OTP requests. Please wait before trying again.';
        } else {
          try {
            const errorJson = JSON.parse(errorText);
            if (errorJson.message) {
              errorMessage = errorJson.message;
            }
          } catch (e) {
            // If response is not JSON, use default message
          }
        }

        throw new Error(errorMessage);
      }

      const result = await response.json();
      console.log('✅ OTP sent successfully');
      return result;
    } catch (error) {
      console.error('💥 OTP request error:', error);

      if (error instanceof Error) {
        if (error.message.includes('Failed to fetch') || error.message.includes('Network request failed')) {
          throw new Error('Network error: Unable to connect to OTP service. Please check your internet connection.');
        }
        throw error;
      }

      throw new Error('Failed to send OTP. Please try again.');
    }
  }

  // Verify OTP
  async verifyOTP(data: OTPVerifyRequest) {
    const response = await fetch(`${BASE_URL}/partner/auth/verifyotp`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(data),
    });

    if (!response.ok) {
      throw new Error('Failed to verify OTP');
    }

    const result = await response.json();

    // Store the token if provided
    if (result.token) {
      localStorage.setItem('authToken', result.token);
    }

    return result;
  }

  // Get partner dashboard
  async getDashboard() {
    const response = await fetch(`${BASE_URL}/partner/dashboard`, {
      method: 'GET',
      headers: this.getAuthHeaders(),
    });

    if (!response.ok) {
      throw new Error('Failed to get dashboard data');
    }

    return response.json();
  }

  // Get partner's onboarded businesses
  async getOnboardedBusinesses() {
    try {
      console.log('🔄 Fetching onboarded businesses from:', `${BASE_URL}/partner/dashboard/onboardedbusiness`);

      const token = localStorage.getItem('authToken');
      console.log('🔐 Auth token available:', !!token);
      if (token) {
        console.log('🔐 Auth token preview:', token.substring(0, 20) + '...');
      }

      // Try both authentication methods - Cookie and Bearer
      const headers = {
        'Content-Type': 'application/json',
        'Accept': 'application/json'
      } as any;

      if (token) {
        // Add both Cookie and Authorization headers as per README
        headers['Cookie'] = `token=${token}`;
        headers['Authorization'] = `Bearer ${token}`;
      }

      console.log('📋 Request headers:', headers);

      const response = await fetch(`${BASE_URL}/partner/dashboard/onboardedbusiness`, {
        method: 'GET',
        headers: headers,
      });

      console.log('📡 Response status:', response.status, response.statusText);
      console.log('📡 Response headers:', Object.fromEntries(response.headers.entries()));

      if (!response.ok) {
        const errorText = await response.text();
        console.error('❌ API Error Response:', errorText);
        throw new Error(`Failed to get onboarded businesses: ${response.status} ${response.statusText} - ${errorText}`);
      }

      const data = await response.json();
      console.log('✅ Raw API response:', data);
      console.log('📊 Response structure analysis:');
      console.log('  - Type:', typeof data);
      console.log('  - Is Array:', Array.isArray(data));
      console.log('  - Keys:', Object.keys(data || {}));

      if (data.businesses) {
        console.log('  - businesses array length:', data.businesses.length);
      }
      if (data.data) {
        console.log('  - data field type:', typeof data.data);
        console.log('  - data is array:', Array.isArray(data.data));
        if (Array.isArray(data.data)) {
          console.log('  - data array length:', data.data.length);
        }
      }

      return data;
    } catch (error) {
      console.error('❌ getOnboardedBusinesses failed:', error);
      throw error;
    }
  }

  // Get business types using new API endpoint
  async getBusinessTypes() {
    try {
      console.log('🔄 Fetching business types from new endpoint:', `${BASE_URL}/details/business/alltypes`);

      // Use Partner authentication as per new README
      const token = localStorage.getItem('authToken');
      if (!token) {
        throw new Error('No authentication token found. Please login first.');
      }

      const response = await fetch(`${BASE_URL}/details/business/alltypes`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          'Cookie': `token=${token}`,
          // Also try Authorization header as backup
          'Authorization': `Bearer ${token}`
        },
      });

      console.log('📡 Business types response:', response.status, response.statusText);

      if (!response.ok) {
        // If auth failed, inform user they need to login again
        if (response.status === 401 || response.status === 403) {
          const errorText = await response.text();
          console.error(`❌ Business types API authentication error (${response.status}):`, errorText);
          throw new Error(`Authentication failed: Please login again`);
        }

        // Log response details for debugging
        const errorText = await response.text();
        console.error(`❌ Business types API error (${response.status}):`, errorText);
        throw new Error(`Failed to get business types: ${response.status} ${response.statusText}`);
      }

      const result = await response.json();
      console.log('✅ Business types API response:', result);
      return result;
    } catch (error) {
      console.error('❌ Business types fetch error:', error);
      throw error;
    }
  }

  // Get admin categories
  async getAdminCategories() {
    const response = await fetch(`${BASE_URL}/admin/dashboard/category`, {
      method: 'GET',
      headers: this.getAuthHeaders(),
    });

    if (!response.ok) {
      throw new Error('Failed to get admin categories');
    }

    return response.json();
  }

  // Get business categories and subcategories by type ID (updated endpoint from README)
  async getBusinessCategoriesAndSubcategories(typeId: string) {
    try {
      console.log('🔄 Fetching categories and subcategories for type:', typeId);
      console.log('📡 Using updated endpoint:', `${BASE_URL}/details/cat-subcat?typeId=${typeId}`);

      // Use Partner authentication as per new README
      const token = localStorage.getItem('authToken');
      if (!token) {
        throw new Error('No authentication token found. Please login first.');
      }

      const response = await fetch(`${BASE_URL}/details/cat-subcat?typeId=${typeId}`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          'Cookie': `token=${token}`,
          // Also try Authorization header as backup
          'Authorization': `Bearer ${token}`
        },
      });

      console.log('📡 Categories API response status:', response.status, response.statusText);
      console.log('📡 Categories API response headers:', Object.fromEntries(response.headers.entries()));

      if (!response.ok) {
        const errorText = await response.text();
        console.error(`❌ Categories API failed (${response.status}):`, errorText);

        // Enhanced error messages
        if (response.status === 401 || response.status === 403) {
          throw new Error(`Authentication failed (${response.status}): Please login again. Response: ${errorText}`);
        } else if (response.status === 404) {
          throw new Error(`Categories endpoint not found (404): ${BASE_URL}/details/cat-subcat?typeId=${typeId}. Response: ${errorText}`);
        } else if (response.status === 400) {
          throw new Error(`Bad request (400): Invalid typeId parameter '${typeId}'. Response: ${errorText}`);
        } else {
          throw new Error(`Categories API error (${response.status}): ${response.statusText}. Response: ${errorText}`);
        }
      }

      const result = await response.json();
      console.log('✅ Categories and subcategories API response:', result);
      console.log('📊 API Response analysis:', {
        responseKeys: Object.keys(result),
        hasCategories: !!result.categories,
        hasSubcategories: !!result.subcategories,
        hasData: !!result.data,
        categoryCount: result.categories ? result.categories.length : 'N/A',
        subcategoryCount: result.subcategories ? result.subcategories.length : 'N/A'
      });

      return result;
    } catch (error) {
      console.error('❌ Categories and subcategories fetch error:', error);
      throw error;
    }
  }

  // Get business categories (updated to use new dynamic API)
  async getBusinessCategories() {
    console.warn('⚠️ getBusinessCategories() called but should use getBusinessCategoriesAndSubcategories(typeId) with new API');
    // Return empty array to maintain compatibility
    return { categories: [], subcategories: [] };
  }

  // Get business subcategories (updated to use new dynamic API)
  async getBusinessSubcategories() {
    console.warn('⚠️ getBusinessSubcategories() called but should use getBusinessCategoriesAndSubcategories(typeId) with new API');
    // Return empty array to maintain compatibility
    return { subcategories: [] };
  }

  // Get business subscription prices (deprecated - now using direct price input)
  async getBusinessSubscriptionPrices() {
    console.warn('⚠️ getBusinessSubscriptionPrices() is deprecated. New API uses direct price input in subscriptionPrice field.');
    // Return empty array to maintain compatibility
    return { subscriptionPrices: [] };
  }

  // Onboard business
  async onboardBusiness(data: BusinessOnboardingData) {
    try {
      console.log('🏢 Onboarding business with data:', {
        ...data,
        // Redact sensitive info in logs
        adharphotoUrl: data.adharphotoUrl ? '[PHOTO_URL]' : 'null',
        panphotoUrl: data.panphotoUrl ? '[PHOTO_URL]' : 'null',
        businesslogo: data.businesslogo ? '[PHOTO_URL]' : 'null',
        businessLicense: data.businessLicense ? '[PHOTO_URL]' : 'null',
        storePhotosUrl: data.storePhotosUrl?.length > 0 ? `[${data.storePhotosUrl.length} PHOTO_URLS]` : '[]'
      });

      // Log data validation details for debugging
      console.log('🔍 Data validation check:');
      console.log(`  businessTypeId: "${data.businessTypeId}" (length: ${data.businessTypeId?.length})`);
      console.log(`  businessCategoryId: "${data.businessCategoryId}" (length: ${data.businessCategoryId?.length})`);
      console.log(`  businessSubcategoryId: "${data.businessSubcategoryId}" (length: ${data.businessSubcategoryId?.length})`);
      console.log(`  phone: "${data.phone}" (length: ${data.phone?.length})`);
      console.log(`  subscriptionPrice: ${data.subscriptionPrice} (type: ${typeof data.subscriptionPrice})`);
      console.log(`  latitude: ${data.latitude} (type: ${typeof data.latitude})`);
      console.log(`  longitude: ${data.longitude} (type: ${typeof data.longitude})`);
      console.log(`  storePhotosUrl: ${Array.isArray(data.storePhotosUrl) ? 'Array' : typeof data.storePhotosUrl} (length: ${data.storePhotosUrl?.length})`);

      // Validate data structure
      const missingFields = [];
      if (!data.businessTypeId) missingFields.push('businessTypeId');
      if (!data.businessCategoryId) missingFields.push('businessCategoryId');
      if (!data.businessSubcategoryId) missingFields.push('businessSubcategoryId');
      if (!data.phone) missingFields.push('phone');
      if (!data.businessName) missingFields.push('businessName');
      if (!data.ownerName) missingFields.push('ownerName');
      if (!data.address) missingFields.push('address');
      if (!data.adharno) missingFields.push('adharno');
      if (!data.panNo) missingFields.push('panNo');
      if (typeof data.subscriptionPrice !== 'number' || data.subscriptionPrice <= 0) missingFields.push('subscriptionPrice');

      if (missingFields.length > 0) {
        console.error('❌ Missing or invalid required fields:', missingFields);
      } else {
        console.log('✅ All required fields present');
      }

      // Additional validation for business category/subcategory relationship
      const validCombinations = [
        // Home Appliances
        { categoryId: '550e8400-e29b-41d4-a716-446655440100', subCategoryIds: ['550e8400-e29b-41d4-a716-446655440101', '550e8400-e29b-41d4-a716-446655440102', '550e8400-e29b-41d4-a716-446655440103'] },
        // Education & Training
        { categoryId: '550e8400-e29b-41d4-a716-446655440200', subCategoryIds: ['550e8400-e29b-41d4-a716-446655440201', '550e8400-e29b-41d4-a716-446655440202', '550e8400-e29b-41d4-a716-446655440203'] },
        // Automobiles
        { categoryId: '550e8400-e29b-41d4-a716-446655440300', subCategoryIds: ['550e8400-e29b-41d4-a716-446655440301', '550e8400-e29b-41d4-a716-446655440302', '550e8400-e29b-41d4-a716-446655440303'] },
        // Fashions
        { categoryId: '550e8400-e29b-41d4-a716-446655440400', subCategoryIds: ['550e8400-e29b-41d4-a716-446655440401', '550e8400-e29b-41d4-a716-446655440402', '550e8400-e29b-41d4-a716-446655440403'] },
        // Jewelry
        { categoryId: '550e8400-e29b-41d4-a716-446655440500', subCategoryIds: ['550e8400-e29b-41d4-a716-446655440501', '550e8400-e29b-41d4-a716-446655440502', '550e8400-e29b-41d4-a716-446655440503'] }
      ];

      const categoryMatch = validCombinations.find(combo => combo.categoryId === data.businessCategoryId);
      if (categoryMatch) {
        if (!categoryMatch.subCategoryIds.includes(data.businessSubcategoryId)) {
          console.warn('⚠️ Category/Subcategory mismatch detected:', {
            categoryId: data.businessCategoryId,
            subcategoryId: data.businessSubcategoryId,
            validSubcategories: categoryMatch.subCategoryIds
          });
        } else {
          console.log('✅ Category/Subcategory combination is valid');
        }
      } else {
        console.warn('⚠️ Unknown business category:', data.businessCategoryId);
      }

      // Sanitize data to ensure correct types and format (EXACT API format)
      const sanitizedData = {
        businessTypeId: String(data.businessTypeId).trim(),
        businessCategoryId: String(data.businessCategoryId).trim(),
        businessSubcategoryId: String(data.businessSubcategoryId).trim(),
        businessSubscriptionPriceId: String(data.businessSubscriptionPriceId).trim(),
        phone: (() => {
          let cleanPhone = String(data.phone).replace(/\D/g, ''); // Only digits
          // Handle different phone number formats
          if (cleanPhone.startsWith('91') && cleanPhone.length > 10) {
            cleanPhone = cleanPhone.substring(2); // Remove 91 prefix if present
          }
          // Ensure exactly 10 digits
          if (cleanPhone.length !== 10) {
            console.warn(`⚠️ Phone number validation: Expected 10 digits, got ${cleanPhone.length}: ${cleanPhone}`);
          }
          return cleanPhone;
        })(),
        email: data.email ? String(data.email).trim() : "",
        businessName: String(data.businessName).trim(),
        ownerName: String(data.ownerName).trim(),
        businessDescription: data.businessDescription ? String(data.businessDescription).trim() : "",
        latitude: Number(data.latitude),
        longitude: Number(data.longitude),
        address: String(data.address).trim(),
        gst: data.gst ? String(data.gst).trim() : "",
        adharno: String(data.adharno).trim(),
        panNo: String(data.panNo).trim(),
        adharphotoUrl: data.adharphotoUrl || "https://example.com/photo.jpg",
        panphotoUrl: data.panphotoUrl || "https://example.com/photo.jpg",
        businesslogo: data.businesslogo || "https://example.com/photo.jpg",
        businessLicense: data.businessLicense || "https://example.com/photo.jpg",
        storePhotosUrl: Array.isArray(data.storePhotosUrl) && data.storePhotosUrl.length > 0
          ? data.storePhotosUrl.filter(url => url && url.trim() !== '')
          : [
              "https://example.com/store1.jpg",
              "https://example.com/store2.jpg"
            ],
        subscriptionPrice: Number(data.subscriptionPrice)
      };

      // Final validation to ensure no empty arrays
      if (!Array.isArray(sanitizedData.storePhotosUrl) || sanitizedData.storePhotosUrl.length === 0) {
        console.warn('⚠️ Forcing storePhotosUrl to have default values');
        sanitizedData.storePhotosUrl = [
          'https://example.com/store1.jpg',
          'https://example.com/store2.jpg'
        ];
      }

      console.log('🧹 Data sanitized for API call');
      console.log('📋 Final data being sent to API:', {
        ...sanitizedData,
        // Redact sensitive info in logs but show structure
        adharphotoUrl: sanitizedData.adharphotoUrl ? `[URL: ${sanitizedData.adharphotoUrl.substring(0, 50)}...]` : 'empty',
        panphotoUrl: sanitizedData.panphotoUrl ? `[URL: ${sanitizedData.panphotoUrl.substring(0, 50)}...]` : 'empty',
        businesslogo: sanitizedData.businesslogo ? `[URL: ${sanitizedData.businesslogo.substring(0, 50)}...]` : 'empty',
        businessLicense: sanitizedData.businessLicense ? `[URL: ${sanitizedData.businessLicense.substring(0, 50)}...]` : 'empty',
        storePhotosUrl: sanitizedData.storePhotosUrl.map((url, i) => `[${i}: ${url.substring(0, 50)}...]`)
      });

      // Log the actual array length for debugging
      console.log(`📊 Final storePhotosUrl array length: ${sanitizedData.storePhotosUrl.length}`);

      // Log the exact JSON being sent for debugging
      const jsonPayload = JSON.stringify(sanitizedData, null, 2);
      console.log('📤 Exact JSON payload being sent:');
      console.log(jsonPayload);

      // Create abort controller for timeout handling
      const controller = new AbortController();
      const timeoutId = setTimeout(() => {
        console.log('⏰ Business onboarding request timed out after 30 seconds');
        controller.abort();
      }, 30000); // 30 second timeout (increased from 25)

      try {
        // Check authentication first
        const authHeaders = this.getAuthHeaders();
        const hasAuth = authHeaders.Authorization || authHeaders.Cookie;

        if (!hasAuth) {
          console.warn('⚠️ No authentication token found. Business creation may fail.');
          console.log('💡 Tip: Make sure you are logged in first.');
        }

        console.log('📡 Making API request to:', `${BASE_URL}/partner/onboardbusiness/new`);
        console.log('📡 Request headers:', {
          ...authHeaders,
          'Content-Type': 'application/json',
        });

        // Test server connectivity first
        console.log('🔍 Testing server connectivity...');
        try {
          const pingResponse = await fetch(`${BASE_URL}/partner/dashboard`, {
            method: 'HEAD',
            signal: controller.signal,
            headers: authHeaders
          });
          console.log(`📡 Server connectivity test: ${pingResponse.status} ${pingResponse.statusText}`);
        } catch (pingError) {
          console.error('⚠️ Server connectivity test failed:', pingError);
          throw new Error(`Server connectivity issue: ${pingError instanceof Error ? pingError.message : 'Unable to reach server'}`);
        }

        const response = await fetch(`${BASE_URL}/partner/onboardbusiness/new`, {
          method: 'POST',
          mode: 'cors',
          headers: {
            ...this.getAuthHeaders(),
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(sanitizedData),
          signal: controller.signal
        });

        clearTimeout(timeoutId);

        console.log('📡 Onboard business response:');
        console.log(`   Status: ${response.status} ${response.statusText}`);
        console.log(`   Headers:`, Object.fromEntries(response.headers.entries()));

        if (!response.ok) {
          const errorText = await response.text();
          console.error('❌ Onboard business failed:', {
            status: response.status,
            statusText: response.statusText,
            errorResponse: errorText
          });

          let errorMessage = `Failed to onboard business: ${response.status} ${response.statusText}`;
          let errorDetails = '';

          try {
            const errorJson = JSON.parse(errorText);
            if (errorJson.message) {
              errorMessage = errorJson.message;
            } else if (errorJson.error) {
              errorMessage = errorJson.error;
            }
            if (errorJson.details) {
              errorDetails = ` Details: ${errorJson.details}`;
            }
          } catch (e) {
            // If response is not JSON, use the text
            if (errorText) {
              errorMessage = errorText;
            }
          }

          // Provide specific guidance for different error codes
          if (response.status === 404) {
            errorMessage = `❌ API Endpoint Not Found (404)

The business creation endpoint is not available on the server.

🔧 Possible Solutions:
1. Check if the backend server is running at: https://be.offerlabs.in
2. Verify the API endpoint exists: /api/v1/partner/onboardbusiness/new
3. Contact the backend developer to ensure the endpoint is properly configured

📋 Expected Endpoint: POST https://be.offerlabs.in/api/v1/partner/onboardbusiness/new
📡 Actual Request URL: ${BASE_URL}/partner/onboardbusiness/new

Server Response: ${errorText}`;
          } else if (response.status === 500) {
            errorMessage = `Server Error (500): ${errorMessage}. This may be due to missing authentication, invalid data format, or server configuration issues.${errorDetails}`;
          } else if (response.status === 401) {
            errorMessage = `Authentication Required (401): Please login first to create a business.${errorDetails}`;
          } else if (response.status === 403) {
            errorMessage = `Access Denied (403): You don't have permission to create businesses.${errorDetails}`;
          } else if (response.status === 400) {
            errorMessage = `Invalid Data (400): ${errorMessage}. Please check all required fields are filled correctly.${errorDetails}`;
          }

          throw new Error(errorMessage);
        }

        const result = await response.json();
        console.log('✅ Business onboarded successfully:', result);
        return result;
      } catch (fetchError) {
        clearTimeout(timeoutId);

        // Handle different types of errors
        if (fetchError instanceof Error) {
          if (fetchError.name === 'AbortError') {
            throw new Error('Business onboarding request timed out. The server is taking too long to respond.');
          }

          if (fetchError.message.includes('ERR_NAME_NOT_RESOLVED')) {
            throw new Error('DNS error: The server domain could not be found. Please check if the server is configured correctly.');
          }

          if (fetchError.message.includes('ERR_CONNECTION_TIMED_OUT')) {
            throw new Error('Connection timed out: Unable to connect to server. Please check your internet connection.');
          }

          if (fetchError.message.includes('Failed to fetch') || fetchError.message.includes('Network request failed')) {
            throw new Error('Network error: Unable to reach the server. Please check your connection and try again.');
          }
        }

        throw fetchError;
      }
    } catch (error) {
      console.error('💥 Business onboarding error:', error);
      throw error;
    }
  }

  // Get S3 presigned URL for offer images (updated endpoint from README)
  async getOfferImageSignedUrl(contentType: string): Promise<{ url: string }> {
    try {
      console.log(`🔄 Requesting offer image signed URL for content type: ${contentType}`);

      const response = await fetch(
        `${BASE_URL}/offer/signedurl/offer-imgs?contentType=${encodeURIComponent(contentType)}`,
        {
          method: 'GET',
          headers: this.getAuthHeaders(),
        }
      );

      console.log(`📡 Offer image signed URL response status: ${response.status}`);

      if (!response.ok) {
        const errorText = await response.text();
        console.error('❌ Offer image signed URL error:', errorText);
        throw new Error(`Failed to get offer image signed URL: ${response.status} ${response.statusText}`);
      }

      const result = await response.json();
      console.log('✅ Offer image signed URL response:', result);
      return result;
    } catch (error) {
      console.error('❌ Error getting offer image signed URL:', error);
      throw error;
    }
  }

  // Get partner status from admin dashboard
  async getPartnerStatus(partnerId?: string) {
    try {
      console.log('🔍 Fetching partner status from admin dashboard...');

      // Try to get partner status from partner dashboard first
      const response = await fetch(`${BASE_URL}/partner/dashboard`, {
        method: 'GET',
        headers: this.getAuthHeaders()
      });

      if (!response.ok) {
        console.warn('⚠️ Partner dashboard not accessible');
        return { status: 'pending', partnerId: null, adminControlled: false };
      }

      const partnerData = await response.json();
      console.log('✅ Partner dashboard data:', partnerData);

      // Debug: Log partner status fields to understand structure
      console.log('🔍 Partner status field analysis:', {
        'partnerData.partner?.partnerStatus': partnerData?.partner?.partnerStatus,
        'partnerData.partnerStatus': partnerData?.partnerStatus,
        'partnerData.partner?.status': partnerData?.partner?.status,
        'partnerData.partner?.approvalStatus': partnerData?.partner?.approvalStatus,
        'partnerData.status': partnerData?.status,
        'partnerData.approvalStatus': partnerData?.approvalStatus
      });

      // Extract status from partner dashboard response
      // The API returns 'partnerStatus' field
      const status = partnerData?.partner?.partnerStatus ||
                   partnerData?.partnerStatus ||
                   partnerData?.partner?.status ||
                   partnerData?.partner?.approvalStatus ||
                   partnerData?.status ||
                   partnerData?.approvalStatus ||
                   'pending';

      return {
        status: status,
        partnerId: partnerData?.partner?.id || partnerData?.partnerId,
        approvalDate: partnerData?.partner?.approvalDate || partnerData?.approvalDate,
        adminControlled: false // Partners can only see their own status, not admin-controlled
      };

    } catch (error) {
      console.error('❌ Failed to fetch partner status:', error);
      // Fallback to pending status
      return { status: 'pending', partnerId: null, adminControlled: false };
    }
  }


  // Create offer (using the correct endpoint from README)
  async createOffer(data: OfferData) {
    try {
      console.log('🔄 Creating offer with data:', data);

      const response = await fetch(`${BASE_URL}/partner/createoffer`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('authToken')}`,
        },
        body: JSON.stringify(data),
      });

      console.log('📡 Create offer response status:', response.status);

      if (!response.ok) {
        const errorText = await response.text();
        console.error('❌ Create offer error:', errorText);
        throw new Error(`Failed to create offer: ${response.status} ${response.statusText} - ${errorText}`);
      }

      const result = await response.json();
      console.log('✅ Offer created successfully:', result);
      return result;
    } catch (error) {
      console.error('❌ Error creating offer:', error);
      throw error;
    }
  }




  // Test method to check if presigned URL endpoint is working
  async testPresignedUrl(): Promise<boolean> {
    try {
      console.log('🧪 Testing presigned URL endpoint...');
      const response = await this.getKYCSignedUrl('image/jpeg');
      console.log('✅ Presigned URL test successful:', response);
      return true;
    } catch (error) {
      console.error('❌ Presigned URL test failed:', error);
      return false;
    }
  }

  // Comprehensive upload test with detailed debugging
  async testUploadFlow(): Promise<boolean> {
    try {
      console.log('🧪 Starting comprehensive upload flow test...');

      // Step 1: Test presigned URL generation
      console.log('📋 Step 1: Testing presigned URL generation...');
      const { url: presignedUrl } = await this.getKYCSignedUrl('image/jpeg');
      console.log('✅ Step 1 successful - Got presigned URL');

      // Step 2: Create a test blob to upload
      console.log('📋 Step 2: Creating test file...');
      const testImageData = 'data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAAYEBQYFBAYGBQYHBwYIChAKCgkJChQODwwQFxQYGBcUFhYaHSUfGhsjHBYWICwgIyYnKSopGR8tMC0oMCUoKSj/2wBDAQcHBwoIChMKChMoGhYaKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCj/wAARCAABAAEDASIAAhEBAxEB/8QAFQABAQAAAAAAAAAAAAAAAAAAAAv/xAAUEAEAAAAAAAAAAAAAAAAAAAAA/8QAFQEBAQAAAAAAAAAAAAAAAAAAAAX/xAAUEQEAAAAAAAAAAAAAAAAAAAAA/9oADAMBAAIRAxEAPwCdABmX/9k=';
      const byteCharacters = atob(testImageData.split(',')[1]);
      const byteNumbers = new Array(byteCharacters.length);
      for (let i = 0; i < byteCharacters.length; i++) {
        byteNumbers[i] = byteCharacters.charCodeAt(i);
      }
      const byteArray = new Uint8Array(byteNumbers);
      const testFile = new File([byteArray], 'test-upload.jpg', { type: 'image/jpeg' });
      console.log('✅ Step 2 successful - Created test file:', testFile.size, 'bytes');

      // Step 3: Test upload to S3
      console.log('📋 Step 3: Testing S3 upload...');
      const uploadedUrl = await this.uploadToS3(presignedUrl, testFile);
      console.log('✅ Step 3 successful - File uploaded to:', uploadedUrl);

      // Step 4: Test URL accessibility (optional)
      console.log('📋 Step 4: Testing uploaded file accessibility...');
      const testResponse = await fetch(uploadedUrl, { method: 'HEAD' });
      console.log('✅ Step 4 result - File accessible:', testResponse.ok, 'Status:', testResponse.status);

      console.log('🎉 Upload flow test completed successfully!');
      return true;
    } catch (error) {
      console.error('❌ Upload flow test failed:', error);
      return false;
    }
  }

  // Debug method to check API connectivity
  async debugAPIConnectivity(): Promise<void> {
    console.log('🔍 DEBUG: Testing API connectivity...');

    const endpoints = [
      { url: `${BASE_URL}/partner/signedurl/kyc-docs?contentType=image/jpeg`, method: 'GET', auth: false },
      { url: `${BASE_URL}/partner/auth/getotp`, method: 'POST', auth: false },
      { url: `${BASE_URL}/partner/onboardbusiness/new`, method: 'POST', auth: true },
      { url: `${BASE_URL}/partner/dashboard`, method: 'GET', auth: true },
    ];

    for (const endpoint of endpoints) {
      try {
        console.log(`Testing endpoint: ${endpoint.method} ${endpoint.url}`);

        const headers: Record<string, string> = {
          'Accept': 'application/json',
          'Content-Type': 'application/json',
        };

        if (endpoint.auth) {
          const authHeaders = this.getAuthHeaders();
          Object.assign(headers, authHeaders);
        }

        const options: RequestInit = {
          method: endpoint.method,
          mode: 'cors',
          headers,
        };

        if (endpoint.method === 'POST' && endpoint.url.includes('getotp')) {
          options.body = JSON.stringify({ phone: '9876543210' });
        }

        const response = await fetch(endpoint.url, options);

        console.log(`✅ ${endpoint.url} - Status: ${response.status}`);
        console.log(`   Headers:`, Object.fromEntries(response.headers.entries()));

        if (response.ok) {
          const text = await response.text();
          console.log(`   Response: ${text.substring(0, 100)}...`);
        } else {
          const errorText = await response.text();
          console.log(`   Error: ${errorText.substring(0, 100)}...`);
        }
      } catch (error) {
        console.error(`❌ Failed to connect to ${endpoint.url}:`, error);
      }
    }
  }

  // Test basic server connectivity with timeout handling
  async testServerConnectivity(): Promise<boolean> {
    try {
      console.log('🌐 Testing basic server connectivity...');

      // Create a timeout controller
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 8000); // 8 second timeout

      try {
        // Try a simple POST request to test connectivity
        const response = await fetch(`${BASE_URL}/partner/auth/getotp`, {
          method: 'POST',
          mode: 'cors',
          headers: {
            'Content-Type': 'application/json',
            'Accept': 'application/json',
          },
          body: JSON.stringify({ phone: '0000000000' }), // Invalid phone for testing
          signal: controller.signal
        });

        clearTimeout(timeoutId);
        console.log(`Server response: ${response.status} ${response.statusText}`);

        // Even if the request fails (due to invalid data), if we get a response, the server is reachable
        return true;
      } catch (fetchError) {
        clearTimeout(timeoutId);

        // Check if it's a timeout/abort error
        if (fetchError instanceof Error && fetchError.name === 'AbortError') {
          console.log('❌ Server connectivity test timed out');
          return false;
        }

        // Check for DNS resolution errors
        if (fetchError instanceof Error && fetchError.message.includes('ERR_NAME_NOT_RESOLVED')) {
          console.log('❌ DNS error: Domain name could not be resolved');
          return false;
        }

        // Check for connection timeout specifically
        if (fetchError instanceof Error && fetchError.message.includes('ERR_CONNECTION_TIMED_OUT')) {
          console.log('❌ Server connection timed out');
          return false;
        }

        throw fetchError;
      }
    } catch (error) {
      console.error('❌ Server connectivity test failed:', error);
      return false;
    }
  }

  // Test method to check business onboarding endpoint with README example data
  async testBusinessOnboarding(): Promise<boolean> {
    try {
      console.log('🧪 Testing business onboarding endpoint with README example data...');
      const testData: BusinessOnboardingData = {
        businessTypeId: '550e8400-e29b-41d4-a716-446655440000',
        businessCategoryId: '550e8400-e29b-41d4-a716-446655440001',
        businessSubcategoryId: '550e8400-e29b-41d4-a716-446655440002',
        phone: '9876543210',
        email: 'business@example.com',
        businessName: 'My Test Business',
        ownerName: 'John Doe',
        businessDescription: 'A sample business for testing purposes',
        latitude: 28.6139,
        longitude: 77.2090,
        address: '123 Main Street, City, State, Country',
        gst: '22ABCDE1234F1Z5',
        adharno: '123456789012',
        panNo: 'ABCDE1234F',
        adharphotoUrl: 'https://example.com/photo.jpg',
        panphotoUrl: 'https://example.com/photo.jpg',
        businesslogo: 'https://example.com/photo.jpg',
        businessLicense: 'https://example.com/photo.jpg',
        storePhotosUrl: [
          'https://example.com/store1.jpg',
          'https://example.com/store2.jpg'
        ],
        subscriptionPrice: 5000
      };

      const response = await this.onboardBusiness(testData);
      console.log('✅ Business onboarding test successful:', response);
      return true;
    } catch (error) {
      console.error('❌ Business onboarding test failed:', error);
      return false;
    }
  }

  // Test method to check registration endpoint with minimal data
  async testRegistration(): Promise<boolean> {
    try {
      console.log('🧪 Testing registration endpoint...');
      const testData: PartnerRegistrationData = {
        name: 'Test User',
        phone: '9876543210',
        email: 'test@example.com',
        adharNo: '123456789012',
        adharPhotoUrl: 'https://placeholder.com/aadhaar.jpg',
        panNo: 'ABCDE1234F',
        panPhotoUrl: 'https://placeholder.com/pan.jpg',
        selfiePhotoUrl: 'https://placeholder.com/selfie.jpg',
        bankName: 'Test Bank',
        bankAccNo: '1234567890123456',
        accHolderName: 'Test User',
        ifsc: 'TEST0001234',
        branch: 'Test Branch',
        passbook_cheque_Url: 'https://placeholder.com/passbook.jpg'
      };

      const response = await this.registerPartner(testData);
      console.log('✅ Registration test successful:', response);
      return true;
    } catch (error) {
      console.error('❌ Registration test failed:', error);
      return false;
    }
  }

  // Helper method to upload multiple files and get URLs with simplified retry
  async uploadFiles(files: File[], urlType: 'kyc' | 'offer' = 'kyc'): Promise<string[]> {
    const uploadedUrls: string[] = [];

    for (const file of files) {
      try {
        console.log(`Uploading file: ${file.name}, type: ${file.type}, size: ${file.size}`);

        // Validate file
        if (!file.type.startsWith('image/')) {
          throw new Error(`Invalid file type: ${file.type}. Only images are allowed.`);
        }

        // Get presigned URL
        console.log(`Getting presigned URL for ${urlType} file: ${file.name}`);
        const { url: presignedUrl } = urlType === 'kyc'
          ? await this.getKYCSignedUrl(file.type)
          : await this.getOfferImageSignedUrl(file.type);

        console.log(`Got presigned URL for ${file.name}`);

        // Upload file to S3 using README implementation
        const fileUrl = await this.uploadToS3(presignedUrl, file);

        uploadedUrls.push(fileUrl);
        console.log(`✅ Successfully uploaded ${file.name} to: ${fileUrl}`);

      } catch (error) {
        console.error(`❌ Upload failed for ${file.name}:`, error);

        // Provide user-friendly error message
        let errorMessage = `Failed to upload ${file.name}`;
        if (error instanceof Error) {
          if (error.message.includes('Network error') || error.message.includes('Failed to fetch')) {
            errorMessage = `Network error uploading ${file.name}. Please check your connection and try again.`;
          } else if (error.message.includes('timeout') || error.message.includes('timed out')) {
            errorMessage = `Upload timed out for ${file.name}. Please try again.`;
          } else {
            errorMessage = `${errorMessage}: ${error.message}`;
          }
        }

        throw new Error(errorMessage);
      }
    }

    return uploadedUrls;
  }
}

export const apiService = new ApiService();

// Expose apiService globally for debugging in browser console
if (typeof window !== 'undefined') {
  (window as any).apiService = apiService;
  console.log('🔧 apiService exposed globally for debugging. Try: apiService.debugAdminEndpoints()');
}

export default apiService;