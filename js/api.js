// API Configuration and Helper Functions
const API_BASE_URL = (window.location.port && window.location.port !== '3000')
    ? `${window.location.protocol}//${window.location.hostname}:3000/api`
    : '/api';


class API {
    // Get auth token from localStorage
    static getToken() {
        return localStorage.getItem('authToken');
    }

    // Set auth token in localStorage
    static setToken(token) {
        localStorage.setItem('authToken', token);
    }

    // Remove auth token
    static removeToken() {
        localStorage.removeItem('authToken');
    }

    // Generic API request handler
    static async request(endpoint, options = {}) {
        const url = `${API_BASE_URL}${endpoint}`;

        const config = {
            headers: {
                'Content-Type': 'application/json',
                ...options.headers
            },
            ...options
        };

        // Add auth token if available
        const token = this.getToken();
        if (token) {
            config.headers['Authorization'] = `Bearer ${token}`;
        }

        try {
            const response = await fetch(url, config);
            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || 'Something went wrong');
            }

            return data;
        } catch (error) {
            console.error('API Error:', error);
            throw error;
        }
    }

    // GET request
    static async get(endpoint) {
        return this.request(endpoint, {
            method: 'GET'
        });
    }

    // POST request
    static async post(endpoint, body) {
        return this.request(endpoint, {
            method: 'POST',
            body: JSON.stringify(body)
        });
    }

    // PUT request
    static async put(endpoint, body) {
        return this.request(endpoint, {
            method: 'PUT',
            body: JSON.stringify(body)
        });
    }

    // DELETE request
    static async delete(endpoint) {
        return this.request(endpoint, {
            method: 'DELETE'
        });
    }

    // Authentication APIs
    static async register(userData) {
        const response = await this.post('/auth/register', userData);
        if (response.data.token) {
            this.setToken(response.data.token);
        }
        return response;
    }

    static async login(credentials) {
        const response = await this.post('/auth/login', credentials);
        if (response.data.token) {
            this.setToken(response.data.token);
        }
        return response;
    }

    static async getProfile() {
        return this.get('/auth/profile');
    }

    static async updateProfile(userData) {
        return this.put('/auth/profile', userData);
    }

    // Job APIs
    static async getJobs(filters = {}) {
        const params = new URLSearchParams();

        if (filters.category) params.append('category', filters.category);
        if (filters.location) params.append('location', filters.location);
        if (filters.type) params.append('type', filters.type);
        if (filters.experience) params.append('experience', filters.experience);
        if (filters.search) params.append('search', filters.search);
        if (filters.sortBy) params.append('sortBy', filters.sortBy);

        const queryString = params.toString();
        return this.get(`/jobs${queryString ? '?' + queryString : ''}`);
    }

    static async getJobById(jobId) {
        return this.get(`/jobs/${jobId}`);
    }

    static async searchJobs(query) {
        return this.get(`/jobs/search?q=${encodeURIComponent(query)}`);
    }

    static async getSimilarJobs(jobId) {
        return this.get(`/jobs/${jobId}/similar`);
    }

    static async toggleFavorite(jobId) {
        return this.post(`/jobs/${jobId}/favorite`);
    }

    static async getFavorites() {
        return this.get('/jobs/favorites/all');
    }

    // Application APIs
    static async submitApplication(applicationData) {
        return this.post('/applications', applicationData);
    }

    static async getUserApplications() {
        return this.get('/applications');
    }

    static async checkApplicationStatus(jobId) {
        return this.get(`/applications/check/${jobId}`);
    }

    static async withdrawApplication(applicationId) {
        return this.delete(`/applications/${applicationId}`);
    }
}

// Export for use in other files
window.API = API;
