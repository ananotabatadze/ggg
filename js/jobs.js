// Jobs Listing JavaScript
document.addEventListener('DOMContentLoaded', async function() {
    // Check authentication
    if (!API.getToken()) {
        window.location.href = 'index.html';
        return;
    }

    // Set user initials
    const currentUser = JSON.parse(localStorage.getItem('currentUser'));
    if (currentUser) {
        const initials = currentUser.name.split(' ').map(n => n[0]).join('').toUpperCase();
        document.getElementById('userInitials').textContent = initials;
    }

    // Logout functionality
    document.getElementById('logoutBtn').addEventListener('click', function() {
        API.removeToken();
        localStorage.removeItem('currentUser');
        localStorage.removeItem('rememberMe');
        showToast('წარმატებით გამოხვედით სისტემიდან', 'success');
        setTimeout(() => {
            window.location.href = 'index.html';
        }, 1000);
    });

    // Filter state
    let currentFilters = {
        search: '',
        category: '',
        location: '',
        type: '',
        experience: '',
        sortBy: 'recent'
    };

    // Get DOM elements
    const searchInput = document.getElementById('searchInput');
    const searchBtn = document.getElementById('searchBtn');
    const categoryFilter = document.getElementById('categoryFilter');
    const locationFilter = document.getElementById('locationFilter');
    const jobTypeFilter = document.getElementById('jobTypeFilter');
    const experienceFilter = document.getElementById('experienceFilter');
    const clearFiltersBtn = document.getElementById('clearFilters');
    const sortBySelect = document.getElementById('sortBy');
    const jobsGrid = document.getElementById('jobsGrid');
    const loadingSkeleton = document.getElementById('loadingSkeleton');
    const noResults = document.getElementById('noResults');
    const activeFiltersDiv = document.getElementById('activeFilters');
    const jobCountElement = document.getElementById('jobCount');

    // Initial load
    await loadJobs();

    // Search functionality
    searchBtn.addEventListener('click', performSearch);
    searchInput.addEventListener('keypress', function(e) {
        if (e.key === 'Enter') {
            performSearch();
        }
    });

    async function performSearch() {
        currentFilters.search = searchInput.value.trim();
        await loadJobs();
    }

    // Filter change listeners
    categoryFilter.addEventListener('change', async function() {
        currentFilters.category = this.value;
        await loadJobs();
    });

    locationFilter.addEventListener('change', async function() {
        currentFilters.location = this.value;
        await loadJobs();
    });

    jobTypeFilter.addEventListener('change', async function() {
        currentFilters.type = this.value;
        await loadJobs();
    });

    experienceFilter.addEventListener('change', async function() {
        currentFilters.experience = this.value;
        await loadJobs();
    });

    // Clear filters
    clearFiltersBtn.addEventListener('click', async function() {
        currentFilters = {
            search: '',
            category: '',
            location: '',
            type: '',
            experience: '',
            sortBy: 'recent'
        };

        searchInput.value = '';
        categoryFilter.value = '';
        locationFilter.value = '';
        jobTypeFilter.value = '';
        experienceFilter.value = '';
        sortBySelect.value = 'recent';

        await loadJobs();
    });

    // Sort functionality
    sortBySelect.addEventListener('change', async function() {
        currentFilters.sortBy = this.value;
        await loadJobs();
    });

    // Load jobs from backend
    async function loadJobs() {
        try {
            // Show loading skeleton
            loadingSkeleton.style.display = 'grid';
            jobsGrid.style.display = 'none';
            noResults.style.display = 'none';

            // Prepare filters (remove empty values)
            const filters = {};
            if (currentFilters.search) filters.search = currentFilters.search;
            if (currentFilters.category) filters.category = currentFilters.category;
            if (currentFilters.location) filters.location = currentFilters.location;
            if (currentFilters.type) filters.type = currentFilters.type;
            if (currentFilters.experience) filters.experience = currentFilters.experience;
            if (currentFilters.sortBy) filters.sortBy = currentFilters.sortBy;

            // Fetch jobs from API
            const response = await API.getJobs(filters);
            const jobs = response.data;

            // Hide loading skeleton
            loadingSkeleton.style.display = 'none';

            // Update job count
            jobCountElement.textContent = `ნაპოვნია ${jobs.length} ვაკანსია`;

            if (jobs.length === 0) {
                noResults.style.display = 'flex';
                return;
            }

            // Render jobs
            renderJobs(jobs);
            updateActiveFilters();

        } catch (error) {
            console.error('Error loading jobs:', error);
            loadingSkeleton.style.display = 'none';
            showToast(error.message || 'ვაკანსიების ჩატვირთვა ვერ მოხერხდა', 'error');
        }
    }

    // Render jobs
    function renderJobs(jobs) {
        jobsGrid.style.display = 'grid';
        jobsGrid.innerHTML = '';

        jobs.forEach((job, index) => {
            const jobCard = createJobCard(job);
            jobCard.style.animationDelay = `${index * 0.05}s`;
            jobsGrid.appendChild(jobCard);
        });
    }

    // Create job card
    function createJobCard(job) {
        const card = document.createElement('div');
        card.className = 'job-card';

        const companyInitial = job.company.charAt(0);
        const isFavorite = job.isFavorite || false;

        card.innerHTML = `
            <div class="job-card-header">
                <div class="job-logo">${companyInitial}</div>
                <div class="job-card-title">
                    <h3>${job.title}</h3>
                    <div class="job-company">${job.company}</div>
                </div>
            </div>

            <div class="job-card-meta">
                <div class="meta-item">
                    <svg width="16" height="16" viewBox="0 0 20 20" fill="none">
                        <path d="M10 2L3 7v8a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V7l-7-5z" stroke="currentColor" stroke-width="2"/>
                    </svg>
                    ${job.location}
                </div>
                <div class="meta-item">
                    <svg width="16" height="16" viewBox="0 0 20 20" fill="none">
                        <circle cx="10" cy="10" r="8" stroke="currentColor" stroke-width="2"/>
                    </svg>
                    ${job.posted}
                </div>
            </div>

            <div class="job-badge">${job.type}</div>

            <p class="job-description">${job.description}</p>

            ${job.salary ? `<div class="job-salary">${job.salary}</div>` : ''}

            <div class="job-card-footer">
                <button class="btn-apply" data-job-id="${job.id}">Apply Now</button>
                <button class="btn-favorite ${isFavorite ? 'active' : ''}" data-job-id="${job.id}">
                    <svg class="heart-icon" width="20" height="20" viewBox="0 0 24 24" fill="${isFavorite ? 'white' : 'none'}">
                        <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
                    </svg>
                </button>
            </div>
        `;

        // Click on card to view details
        card.addEventListener('click', function(e) {
            if (!e.target.closest('.btn-apply') && !e.target.closest('.btn-favorite')) {
                window.location.href = `job-detail.html?id=${job.id}`;
            }
        });

        // Apply button
        card.querySelector('.btn-apply').addEventListener('click', async function(e) {
            e.stopPropagation();
            await handleApply(job.id);
        });

        // Favorite button
        card.querySelector('.btn-favorite').addEventListener('click', async function(e) {
            e.stopPropagation();
            await toggleFavorite(job.id, this);
        });

        return card;
    }

    // Handle apply
    async function handleApply(jobId) {
        try {
            // Check if already applied
            const statusResponse = await API.checkApplicationStatus(jobId);

            if (statusResponse.data.hasApplied) {
                showToast('თქვენ უკვე გაგზავნილი გაქვთ განაცხადი ამ ვაკანსიაზე', 'error');
                return;
            }

            // Submit application
            await API.submitApplication({ jobId });
            showToast('განაცხადი წარმატებით გაიგზავნა!', 'success');

        } catch (error) {
            console.error('Error applying to job:', error);
            showToast(error.message || 'განაცხადის გაგზავნა ვერ მოხერხდა', 'error');
        }
    }

    // Toggle favorite
    async function toggleFavorite(jobId, button) {
        try {
            const response = await API.toggleFavorite(jobId);
            const isFavorite = response.data.isFavorite;

            if (isFavorite) {
                button.classList.add('active');
                const heartIcon = button.querySelector('.heart-icon');
                heartIcon.setAttribute('fill', 'white');
                showToast('დაემატა რჩეულებში', 'success');
            } else {
                button.classList.remove('active');
                const heartIcon = button.querySelector('.heart-icon');
                heartIcon.setAttribute('fill', 'none');
                showToast('ამოიშალა რჩეულებიდან', 'success');
            }

        } catch (error) {
            console.error('Error toggling favorite:', error);
            showToast(error.message || 'რჩეულის განახლება ვერ მოხერხდა', 'error');
        }
    }

    // Update active filters chips
    function updateActiveFilters() {
        activeFiltersDiv.innerHTML = '';

        if (currentFilters.search) {
            addFilterChip('ძებნა', currentFilters.search, 'search');
        }
        if (currentFilters.category) {
            addFilterChip('კატეგორია', currentFilters.category, 'category');
        }
        if (currentFilters.location) {
            addFilterChip('მდებარეობა', currentFilters.location, 'location');
        }
        if (currentFilters.type) {
            addFilterChip('ტიპი', currentFilters.type, 'type');
        }
        if (currentFilters.experience) {
            addFilterChip('გამოცდილება', currentFilters.experience, 'experience');
        }
    }

    function addFilterChip(label, value, filterKey) {
        const chip = document.createElement('div');
        chip.className = 'filter-chip';
        chip.innerHTML = `
            <span>${label}: ${value}</span>
            <button data-filter="${filterKey}">
                <svg width="14" height="14" viewBox="0 0 20 20" fill="none">
                    <path d="M15 5L5 15M5 5l10 10" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
                </svg>
            </button>
        `;

        chip.querySelector('button').addEventListener('click', async function() {
            currentFilters[filterKey] = '';
            if (filterKey === 'search') {
                searchInput.value = '';
            } else if (filterKey === 'type') {
                jobTypeFilter.value = '';
            } else {
                document.getElementById(`${filterKey}Filter`).value = '';
            }
            await loadJobs();
        });

        activeFiltersDiv.appendChild(chip);
    }
});

// Toast notification function
function showToast(message, type = 'success') {
    const toast = document.getElementById('toast');
    const toastMessage = toast.querySelector('.toast-message');

    toast.className = 'toast';
    toast.classList.add(type);
    toastMessage.textContent = message;

    setTimeout(() => {
        toast.classList.add('show');
    }, 100);

    setTimeout(() => {
        toast.classList.remove('show');
    }, 3000);
}
