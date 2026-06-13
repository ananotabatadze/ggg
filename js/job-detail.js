// Job Detail JavaScript
document.addEventListener('DOMContentLoaded', async function() {
    // Check authentication
    if (!API.getToken()) {
        window.location.href = 'index.html';
        return;
    }
          // Slider functionality
    let currentSlide = 0;
    let slidesPerView = 3;
    let totalSlides = 0;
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

    // Get job ID from URL
    const urlParams = new URLSearchParams(window.location.search);
    const jobId = parseInt(urlParams.get('id'));

    if (!jobId) {
        window.location.href = 'jobs.html';
        return;
    }

    // Load job details and similar jobs
    await loadJobDetails(jobId);

    // Load job details from backend
    async function loadJobDetails(jobId) {
        try {
            // Fetch job details from API
            const response = await API.getJobById(jobId);
            const job = response.data;
            console.log(response)
            // Hide skeleton and show content
            document.getElementById('detailSkeleton').style.display = 'none';
            document.getElementById('jobDetailContent').style.display = 'block';

            // Populate job details
            populateJobDetails(job);

            // Load similar jobs
            await loadSimilarJobs(jobId);

        } catch (error) {
            console.error('Error loading job details:', error);
            showToast(error.message || 'ვაკანსიის დეტალების ჩატვირთვა ვერ მოხერხდა', 'error');
            setTimeout(() => {
                window.location.href = 'jobs.html';
            }, 2000);
        }
    }

    // Populate job details
    function populateJobDetails(job) {
        // Company logo
        const companyInitial = job.company.charAt(0);
        document.getElementById('companyInitial').textContent = companyInitial;

        // Basic info
        document.getElementById('jobTitle').textContent = job.title;
        document.getElementById('companyName').textContent = job.company;
        document.getElementById('jobLocation').textContent = job.location;
        document.getElementById('jobPosted').textContent = job.posted;
        document.getElementById('jobType').textContent = job.type;
        document.getElementById('experienceLevel').textContent = `${job.experience} Level`;
        if (job.salary) {
            document.getElementById('salaryRange').textContent = job.salary;
        } else {
            document.getElementById('salaryRange').style.display = 'none';
        }

        // Full description
        document.getElementById('jobDescription').innerHTML = job.fullDescription || job.description;

        // Requirements
        const requirementsList = document.getElementById('jobRequirements');
        requirementsList.innerHTML = '';
        if (job.requirements && job.requirements.length > 0) {
            job.requirements.forEach(req => {
                const li = document.createElement('li');
                li.textContent = req;
                requirementsList.appendChild(li);
            });
        } else {
            const li = document.createElement('li');
            li.textContent = 'მოთხოვნები განიხილება გასაუბრების პროცესში';
            requirementsList.appendChild(li);
        }

        // Benefits
        const benefitsList = document.getElementById('jobBenefits');
        benefitsList.innerHTML = '';
        if (job.benefits && job.benefits.length > 0) {
            job.benefits.forEach(benefit => {
                const li = document.createElement('li');
                li.textContent = benefit;
                benefitsList.appendChild(li);
            });
        } else {
            const li = document.createElement('li');
            li.textContent = 'კონკურენტული შეღავათების პაკეტი';
            benefitsList.appendChild(li);
        }

        // Company info
        document.getElementById('companyInfo').innerHTML = job.companyInfo || `
            <p>${job.company} არის წამყვანი ორგანიზაცია ${job.category} ინდუსტრიაში.</p>
            <p>ჩვენ ვართ მიძღვნილნი ინოვაციას, სრულყოფილებას და ღირებულების შექმნას ჩვენი კლიენტებისა და თანამშრომლებისთვის.</p>
        `;

        // Sidebar info
        document.getElementById('sidebarPosted').textContent = job.posted;
        document.getElementById('applicationCount').textContent = `${job.applications || job.applicationsCount || 0} განაცხადი`;
        document.getElementById('remoteOption').textContent = job.type.includes('Remote') ? 'სრულად დისტანციური' : 'ჰიბრიდული';

        // Set favorite state
        const favoriteBtn = document.getElementById('favoriteBtn');
        if (job.isFavorite) {
            favoriteBtn.classList.add('active');
            favoriteBtn.querySelector('.heart-icon').setAttribute('fill', 'currentColor');
        }
    }

    // Favorite button
    document.getElementById('favoriteBtn').addEventListener('click', async function() {
        try {
            const response = await API.toggleFavorite(jobId);
            const isFavorite = response.data.isFavorite;

            if (isFavorite) {
                this.classList.add('active');
                this.querySelector('.heart-icon').setAttribute('fill', 'currentColor');
                showToast('დაემატა რჩეულებში', 'success');
            } else {
                this.classList.remove('active');
                this.querySelector('.heart-icon').setAttribute('fill', 'none');
                showToast('ამოიშალა რჩეულებიდან', 'success');
            }

        } catch (error) {
            console.error('Error toggling favorite:', error);
            showToast(error.message || 'რჩეულის განახლება ვერ მოხერხდა', 'error');
        }
    });

    // Apply buttons
    document.getElementById('applyBtn').addEventListener('click', handleApply);
    document.getElementById('quickApplyBtn').addEventListener('click', handleApply);

    async function handleApply(e) {
        const btn = e.target.closest('button');
        btn.classList.add('loading');

        try {
            // Check if already applied
            const statusResponse = await API.checkApplicationStatus(jobId);

            if (statusResponse.data.hasApplied) {
                btn.classList.remove('loading');
                showToast('თქვენ უკვე გაგზავნილი გაქვთ განაცხადი ამ ვაკანსიაზე', 'error');
                return;
            }

            // Submit application
            await API.submitApplication({ jobId });

            btn.classList.remove('loading');
            showToast('განაცხადი წარმატებით გაიგზავნა!', 'success');

        } catch (error) {
            btn.classList.remove('loading');
            console.error('Error submitting application:', error);
            showToast(error.message || 'განაცხადის გაგზავნა ვერ მოხერხდა', 'error');
        }
    }

    // Load similar jobs
    async function loadSimilarJobs(jobId) {
        try {
            // Hardcoded Georgian dummy similar jobs
            const similarJobs = [
                {
                    id: 101,
                    title: 'Frontend დეველოპერი',
                    company: 'TBC ბანკი',
                    location: 'თბილისი',
                    type: 'სრული განაკვეთი',
                    description: 'ვეძებთ გამოცდილ Frontend დეველოპერს React-ის ცოდნით. თანამედროვე ტექნოლოგიებთან მუშაობის შესაძლებლობა.',
                    salary: '3000₾ - 5000₾'
                },
                {
                    id: 102,
                    title: 'UI/UX დიზაინერი',
                    company: 'BOG',
                    location: 'თბილისი',
                    type: 'ჰიბრიდული',
                    description: 'ვეძებთ კრეატიულ UI/UX დიზაინერს, რომელსაც აქვს Figma-სა და Adobe XD-ს გამოყენების გამოცდილება.',
                    salary: '2500₾ - 4000₾'
                },
                {
                    id: 103,
                    title: 'Backend დეველოპერი',
                    company: 'SPACE International',
                    location: 'თბილისი',
                    type: 'სრული განაკვეთი',
                    description: 'მოვითხოვთ Node.js და Express-ის ღრმა ცოდნას. PostgreSQL და MongoDB ბაზების გამოცდილება სასურველია.',
                    salary: '3500₾ - 6000₾'
                },
                {
                    id: 104,
                    title: 'Full Stack დეველოპერი',
                    company: 'Silknet',
                    location: 'თბილისი',
                    type: 'სრული განაკვეთი',
                    description: 'ვეძებთ Full Stack დეველოპერს React და Node.js ტექნოლოგიების ცოდნით. მუშაობა სტარტაპულ გარემოში.',
                    salary: '4000₾ - 7000₾'
                },
                {
                    id: 105,
                    title: 'Mobile დეველოპერი (React Native)',
                    company: 'Magti',
                    location: 'თბილისი',
                    type: 'დისტანციური',
                    description: 'შევქმნათ ერთად ინოვაციური მობილური აპლიკაციები. React Native გამოცდილება აუცილებელია.',
                    salary: '3000₾ - 5500₾'
                },
                {
                    id: 106,
                    title: 'DevOps ინჟინერი',
                    company: 'Redberry',
                    location: 'თბილისი',
                    type: 'ჰიბრიდული',
                    description: 'ვეძებთ DevOps ინჟინერს AWS, Docker და Kubernetes-ის ცოდნით. CI/CD პროცესების გამართვა.',
                    salary: '4500₾ - 7500₾'
                },
                {
                    id: 107,
                    title: 'QA ინჟინერი',
                    company: 'Geocell',
                    location: 'თბილისი',
                    type: 'სრული განაკვეთი',
                    description: 'ავტომატიზებული ტესტირების გამოცდილება. Selenium, Jest და Cypress-ის ცოდნა სასურველია.',
                    salary: '2000₾ - 3500₾'
                },
                {
                    id: 108,
                    title: 'Product Manager',
                    company: 'Wolt Georgia',
                    location: 'თბილისი',
                    type: 'სრული განაკვეთი',
                    description: 'ვეძებთ პროდუქტის მენეჯერს ციფრული პროდუქტების მართვის გამოცდილებით. Agile მეთოდოლოგიის ცოდნა.',
                    salary: '3500₾ - 6000₾'
                },
                {
                    id: 109,
                    title: 'Data Analyst',
                    company: 'Georgian Airways',
                    location: 'თბილისი',
                    type: 'ჰიბრიდული',
                    description: 'მონაცემთა ანალიზის გამოცდილება, SQL და Python ცოდნა. Power BI და Tableau-ს გამოყენება.',
                    salary: '2500₾ - 4500₾'
                },
                {
                    id: 110,
                    title: 'Scrum Master',
                    company: 'TeamWork',
                    location: 'თბილისი',
                    type: 'სრული განაკვეთი',
                    description: 'ვეძებთ გამოცდილ Scrum Master-ს Agile გუნდების მართვის გამოცდილებით. სერტიფიკაცია სასურველია.',
                    salary: '3000₾ - 5000₾'
                }
            ];

            const slider = document.getElementById('similarJobsSlider');
            slider.innerHTML = '';
            console.log(similarJobs.length)
            if (similarJobs.length === 0) {
                document.querySelector('.similar-jobs-section').style.display = 'none';
                return;
            }

            similarJobs.forEach(job => {
                const card = createSimilarJobCard(job);
                slider.appendChild(card);
            });

            // Initialize slider
            initializeSlider(similarJobs.length);

        } catch (error) {
            console.error('Error loading similar jobs:', error);
            document.querySelector('.similar-jobs-section').style.display = 'none';
        }
    }

    // Create similar job card
    function createSimilarJobCard(job) {
        const card = document.createElement('div');
        card.className = 'slider-card';

        const companyInitial = job.company.charAt(0);

        card.innerHTML = `
            <div class="job-card-header">
                <div class="job-logo">${companyInitial}</div>
                <div class="job-card-title">
                    <h3 style="font-size: 1rem;">${job.title}</h3>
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
            </div>

            <div class="job-badge">${job.type}</div>

            <p class="job-description" style="font-size: 0.9rem;">${job.description}</p>

            ${job.salary ? `<div class="job-salary" style="font-size: 0.95rem;">${job.salary}</div>` : ''}
        `;

        card.addEventListener('click', function() {
            window.location.href = `job-detail.html?id=${job.id}`;
        });

        return card;
    }

  

    function initializeSlider(jobCount) {
        totalSlides = jobCount;
        updateSlidesPerView();
        updateSliderPosition();
        updateSliderButtons();

        // Window resize handler
        window.addEventListener('resize', function() {
            updateSlidesPerView();
            currentSlide = 0;
            updateSliderPosition();
            updateSliderButtons();
        });
    }

    function updateSlidesPerView() {
        const width = window.innerWidth;
        if (width < 768) {
            slidesPerView = 1;
        } else if (width < 1024) {
            slidesPerView = 2;
        } else {
            slidesPerView = 3;
        }
    }

    // Slider controls
    document.getElementById('sliderPrev').addEventListener('click', function() {
        if (currentSlide > 0) {
            currentSlide--;
            updateSliderPosition();
            updateSliderButtons();
        }
    });

    document.getElementById('sliderNext').addEventListener('click', function() {
        const maxSlide = Math.max(0, totalSlides - slidesPerView);
        if (currentSlide < maxSlide) {
            currentSlide++;
            updateSliderPosition();
            updateSliderButtons();
        }
    });

    function updateSliderPosition() {
        const slider = document.getElementById('similarJobsSlider');
        const cardWidth = slider.children[0]?.offsetWidth || 0;
        const gap = 24; // 1.5rem
        const translateX = -(currentSlide * (cardWidth + gap));
        slider.style.transform = `translateX(${translateX}px)`;
    }

    function updateSliderButtons() {
        const prevBtn = document.getElementById('sliderPrev');
        const nextBtn = document.getElementById('sliderNext');
        const maxSlide = Math.max(0, totalSlides - slidesPerView);

        prevBtn.disabled = currentSlide === 0;
        nextBtn.disabled = currentSlide >= maxSlide;
    }

    // Auto-scroll (optional)
    let autoScrollInterval;

    function startAutoScroll() {
        autoScrollInterval = setInterval(function() {
            const maxSlide = Math.max(0, totalSlides - slidesPerView);
            if (currentSlide < maxSlide) {
                currentSlide++;
            } else {
                currentSlide = 0;
            }
            updateSliderPosition();
            updateSliderButtons();
        }, 5000);
    }

    function stopAutoScroll() {
        clearInterval(autoScrollInterval);
    }

    // Start auto-scroll
    startAutoScroll();

    // Pause on hover
    const sliderContainer = document.querySelector('.slider-container');
    sliderContainer.addEventListener('mouseenter', stopAutoScroll);
    sliderContainer.addEventListener('mouseleave', startAutoScroll);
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
