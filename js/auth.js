// Authentication JavaScript
document.addEventListener('DOMContentLoaded', function() {
    // Check if user is already logged in
    if (API.getToken() && localStorage.getItem('currentUser')) {
        window.location.href = 'jobs.html';
        return;
    }

    // Form elements
    const loginForm = document.getElementById('loginForm');
    const registerForm = document.getElementById('registerForm');
    const showRegisterBtn = document.getElementById('showRegister');
    const showLoginBtn = document.getElementById('showLogin');

    // Toggle between login and register forms
    showRegisterBtn.addEventListener('click', function(e) {
        e.preventDefault();
        loginForm.classList.remove('active');
        setTimeout(() => {
            registerForm.classList.add('active');
        }, 100);
    });

    showLoginBtn.addEventListener('click', function(e) {
        e.preventDefault();
        registerForm.classList.remove('active');
        setTimeout(() => {
            loginForm.classList.add('active');
        }, 100);
    });

    // Login Form Submission
    loginForm.addEventListener('submit', async function(e) {
        e.preventDefault();

        const email = document.getElementById('loginEmail').value;
        const password = document.getElementById('loginPassword').value;
        const rememberMe = document.getElementById('rememberMe').checked;

        // Clear previous errors
        clearErrors(loginForm);

        // Validate
        let isValid = true;

        if (!validateEmail(email)) {
            showError('loginEmail', 'გთხოვთ შეიყვანოთ სწორი ელ. ფოსტა');
            isValid = false;
        }

        if (password.length < 6) {
            showError('loginPassword', 'პაროლი უნდა იყოს მინიმუმ 6 სიმბოლო');
            isValid = false;
        }

        if (!isValid) return;

        // Show loading state
        const submitBtn = loginForm.querySelector('button[type="submit"]');
        submitBtn.classList.add('loading');

        try {
            // Call backend API
            const response = await API.login({ email, password });

            // Store user data
            localStorage.setItem('currentUser', JSON.stringify(response.data.user));

            if (rememberMe) {
                localStorage.setItem('rememberMe', 'true');
            }

            showToast('წარმატებით შეხვედით სისტემაში! გადამისამართება...', 'success');

            setTimeout(() => {
                window.location.href = 'jobs.html';
            }, 1000);

        } catch (error) {
            submitBtn.classList.remove('loading');
            showToast(error.message || 'შესვლა ვერ მოხერხდა', 'error');
            showError('loginPassword', error.message || 'არასწორი მონაცემები');
        }
    });

    // Register Form Submission
    registerForm.addEventListener('submit', async function(e) {
        e.preventDefault();

        const name = document.getElementById('registerName').value;
        const email = document.getElementById('registerEmail').value;
        const password = document.getElementById('registerPassword').value;
        const confirmPassword = document.getElementById('confirmPassword').value;

        // Clear previous errors
        clearErrors(registerForm);

        // Validate
        let isValid = true;

        if (name.trim().length < 2) {
            showError('registerName', 'სახელი უნდა იყოს მინიმუმ 2 სიმბოლო');
            isValid = false;
        }

        if (!validateEmail(email)) {
            showError('registerEmail', 'გთხოვთ შეიყვანოთ სწორი ელ. ფოსტა');
            isValid = false;
        }

        if (password.length < 8) {
            showError('registerPassword', 'პაროლი უნდა იყოს მინიმუმ 8 სიმბოლო');
            isValid = false;
        }

        if (password !== confirmPassword) {
            showError('confirmPassword', 'პაროლები არ ემთხვევა');
            isValid = false;
        }

        if (!isValid) return;

        // Show loading state
        const submitBtn = registerForm.querySelector('button[type="submit"]');
        submitBtn.classList.add('loading');

        try {
            // Call backend API
            const response = await API.register({ name, email, password });

            // Store user data
            localStorage.setItem('currentUser', JSON.stringify(response.data.user));

            showToast('ანგარიში წარმატებით შეიქმნა! გადამისამართება...', 'success');

            setTimeout(() => {
                window.location.href = 'jobs.html';
            }, 1000);

        } catch (error) {
            submitBtn.classList.remove('loading');
            showToast(error.message || 'რეგისტრაცია ვერ მოხერხდა', 'error');

            // Show specific error on the relevant field
            if (error.message.includes('email')) {
                showError('registerEmail', error.message);
            } else {
                showError('registerPassword', error.message);
            }
        }
    });

    // Validation helpers
    function validateEmail(email) {
        const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return re.test(email);
    }

    function showError(inputId, message) {
        const input = document.getElementById(inputId);
        const formGroup = input.closest('.form-group');
        const errorMessage = formGroup.querySelector('.error-message');

        input.classList.add('error');
        errorMessage.textContent = message;
    }

    function clearErrors(form) {
        const inputs = form.querySelectorAll('input');
        inputs.forEach(input => {
            input.classList.remove('error');
            const formGroup = input.closest('.form-group');
            const errorMessage = formGroup?.querySelector('.error-message');
            if (errorMessage) {
                errorMessage.textContent = '';
            }
        });
    }

    // Real-time validation
    const inputs = document.querySelectorAll('input');
    inputs.forEach(input => {
        input.addEventListener('input', function() {
            if (this.classList.contains('error')) {
                this.classList.remove('error');
                const formGroup = this.closest('.form-group');
                const errorMessage = formGroup.querySelector('.error-message');
                if (errorMessage) {
                    errorMessage.textContent = '';
                }
            }
        });
    });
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
