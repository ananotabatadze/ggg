document.addEventListener('DOMContentLoaded', async function() {
    if (!API.getToken()) {
        window.location.href = 'index.html';
        return;
    }

    const currentUser = JSON.parse(localStorage.getItem('currentUser'));
    if (currentUser) {
        const initials = currentUser.name.split(' ').map(n => n[0]).join('').toUpperCase();
        document.getElementById('userInitials').textContent = initials;
    }

    document.getElementById('logoutBtn').addEventListener('click', function() {
        API.removeToken();
        localStorage.removeItem('currentUser');
        localStorage.removeItem('rememberMe');
        showToast('წარმატებით გამოხვედით სისტემიდან', 'success');
        setTimeout(() => {
            window.location.href = 'index.html';
        }, 1000);
    });

    const jobsGrid = document.getElementById('jobsGrid');
    const loadingSkeleton = document.getElementById('loadingSkeleton');
    const noResults = document.getElementById('noResults');
    const jobCountElement = document.getElementById('jobCount');

    await loadFavorites();

    async function loadFavorites() {
        try {
            loadingSkeleton.style.display = 'grid';
            jobsGrid.style.display = 'none';
            noResults.style.display = 'none';

            const response = await API.getFavorites();
            const jobs = response.data;

            loadingSkeleton.style.display = 'none';
            jobCountElement.textContent = `${jobs.length} შენახული ვაკანსია`;

            if (jobs.length === 0) {
                noResults.style.display = 'flex';
                noResults.style.flexDirection = 'column';
                noResults.style.alignItems = 'center';
                return;
            }

            renderJobs(jobs);
        } catch (error) {
            console.error('Error loading favorites:', error);
            loadingSkeleton.style.display = 'none';
            showToast(error.message || 'შენახული ვაკანსიების ჩატვირთვა ვერ მოხერხდა', 'error');
        }
    }

    function renderJobs(jobs) {
        jobsGrid.style.display = 'grid';
        jobsGrid.innerHTML = '';

        jobs.forEach((job, index) => {
            const jobCard = createJobCard(job);
            jobCard.style.animationDelay = `${index * 0.05}s`;
            jobsGrid.appendChild(jobCard);
        });
    }

    function createJobCard(job) {
        const card = document.createElement('div');
        card.className = 'job-card';
        card.dataset.jobId = job.id;

        const companyInitial = job.company.charAt(0);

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
                <button class="btn-apply" data-job-id="${job.id}">განაცხადის გაგზავნა</button>
                <button class="btn-favorite active" data-job-id="${job.id}">
                    <svg class="heart-icon" width="20" height="20" viewBox="0 0 24 24" fill="white">
                        <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
                    </svg>
                </button>
            </div>
        `;

        card.addEventListener('click', function(e) {
            if (!e.target.closest('.btn-apply') && !e.target.closest('.btn-favorite')) {
                window.location.href = `job-detail.html?id=${job.id}`;
            }
        });

        card.querySelector('.btn-apply').addEventListener('click', async function(e) {
            e.stopPropagation();
            await handleApply(job.id);
        });

        card.querySelector('.btn-favorite').addEventListener('click', async function(e) {
            e.stopPropagation();
            await toggleFavorite(job.id, card);
        });

        return card;
    }

    async function handleApply(jobId) {
        try {
            const statusResponse = await API.checkApplicationStatus(jobId);

            if (statusResponse.data.hasApplied) {
                showToast('თქვენ უკვე გაგზავნილი გაქვთ განაცხადი ამ ვაკანსიაზე', 'error');
                return;
            }

            await API.submitApplication({ jobId });
            showToast('განაცხადი წარმატებით გაიგზავნა!', 'success');
        } catch (error) {
            console.error('Error applying to job:', error);
            showToast(error.message || 'განაცხადის გაგზავნა ვერ მოხერხდა', 'error');
        }
    }

    async function toggleFavorite(jobId, card) {
        try {
            const response = await API.toggleFavorite(jobId);
            const isFavorite = response.data.isFavorite;

            if (!isFavorite) {
                card.remove();
                const remaining = jobsGrid.querySelectorAll('.job-card').length;
                jobCountElement.textContent = `${remaining} შენახული ვაკანსია`;

                if (remaining === 0) {
                    jobsGrid.style.display = 'none';
                    noResults.style.display = 'flex';
                    noResults.style.flexDirection = 'column';
                    noResults.style.alignItems = 'center';
                }

                showToast('ამოიშალა რჩეულებიდან', 'success');
            }
        } catch (error) {
            console.error('Error toggling favorite:', error);
            showToast(error.message || 'რჩეულის განახლება ვერ მოხერხდა', 'error');
        }
    }
});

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
