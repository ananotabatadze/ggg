const STATUS_LABELS = {
    pending: 'მიმდინარე',
    reviewed: 'განხილული',
    accepted: 'მიღებული',
    rejected: 'უარყოფილი'
};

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

    const applicationsList = document.getElementById('applicationsList');
    const loadingSkeleton = document.getElementById('loadingSkeleton');
    const noResults = document.getElementById('noResults');
    const applicationCountElement = document.getElementById('applicationCount');

    await loadApplications();

    async function loadApplications() {
        try {
            loadingSkeleton.style.display = 'flex';
            applicationsList.style.display = 'none';
            noResults.style.display = 'none';

            const response = await API.getUserApplications();
            const applications = response.data;

            loadingSkeleton.style.display = 'none';
            applicationCountElement.textContent = `${applications.length} განაცხადი`;

            if (applications.length === 0) {
                noResults.style.display = 'flex';
                noResults.style.flexDirection = 'column';
                noResults.style.alignItems = 'center';
                return;
            }

            renderApplications(applications);
        } catch (error) {
            console.error('Error loading applications:', error);
            loadingSkeleton.style.display = 'none';
            showToast(error.message || 'განაცხადების ჩატვირთვა ვერ მოხერხდა', 'error');
        }
    }

    function renderApplications(applications) {
        applicationsList.style.display = 'flex';
        applicationsList.innerHTML = '';

        applications.forEach((application, index) => {
            const card = createApplicationCard(application);
            card.style.animationDelay = `${index * 0.05}s`;
            applicationsList.appendChild(card);
        });
    }

    function createApplicationCard(application) {
        const card = document.createElement('div');
        card.className = 'application-card';
        card.dataset.applicationId = application.id;

        const job = application.job || {};
        const companyInitial = (job.company || '?').charAt(0);
        const statusLabel = STATUS_LABELS[application.status] || application.status;

        card.innerHTML = `
            <div class="application-card-main">
                <div class="application-logo">${companyInitial}</div>
                <div class="application-info">
                    <div class="application-title-row">
                        <h3 class="application-title">${job.title || 'ვაკანსია'}</h3>
                        <span class="status-badge status-${application.status}">${statusLabel}</span>
                    </div>
                    <div class="application-company">${job.company || ''}</div>
                    <div class="application-meta">
                        ${job.location ? `
                            <span class="meta-item">
                                <svg width="14" height="14" viewBox="0 0 20 20" fill="none">
                                    <path d="M10 2L3 7v8a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V7l-7-5z" stroke="currentColor" stroke-width="2"/>
                                </svg>
                                ${job.location}
                            </span>
                        ` : ''}
                        ${job.type ? `<span class="job-badge">${job.type}</span>` : ''}
                        ${job.salary ? `<span class="job-salary-inline">${job.salary}</span>` : ''}
                    </div>
                    <div class="application-date">გაგზავნილია: ${application.appliedAgo}</div>
                </div>
            </div>
            <div class="application-card-actions">
                <button class="btn btn-secondary btn-view-job" data-job-id="${application.jobId}">ვაკანსიის ნახვა</button>
                <button class="btn-withdraw" data-application-id="${application.id}">გაუქმება</button>
            </div>
        `;

        card.querySelector('.btn-view-job').addEventListener('click', function() {
            window.location.href = `job-detail.html?id=${application.jobId}`;
        });

        card.querySelector('.btn-withdraw').addEventListener('click', async function() {
            if (!confirm('ნამდვილად გსურთ განაცხადის გაუქმება?')) {
                return;
            }
            await handleWithdraw(application.id, card);
        });

        return card;
    }

    async function handleWithdraw(applicationId, card) {
        try {
            await API.withdrawApplication(applicationId);
            card.remove();

            const remaining = applicationsList.querySelectorAll('.application-card').length;
            applicationCountElement.textContent = `${remaining} განაცხადი`;

            if (remaining === 0) {
                applicationsList.style.display = 'none';
                noResults.style.display = 'flex';
                noResults.style.flexDirection = 'column';
                noResults.style.alignItems = 'center';
            }

            showToast('განაცხადი წარმატებით გაუქმდა', 'success');
        } catch (error) {
            console.error('Error withdrawing application:', error);
            showToast(error.message || 'განაცხადის გაუქმება ვერ მოხერხდა', 'error');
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
