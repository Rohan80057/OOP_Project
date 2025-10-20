document.addEventListener('DOMContentLoaded', () => {
    const API_BASE_URL = 'http://localhost:7071';
    const form = document.getElementById('registerForm');

    form.addEventListener('submit', (e) => {
        e.preventDefault();
        const email = document.getElementById('emailField').value.trim();
        const password = document.getElementById('pwField').value.trim();
        const confirmPassword = document.getElementById('confirmPwField').value.trim();

        if (!email || !password) {
            return alert('Please fill out all fields.');
        }
        if (password !== confirmPassword) {
            return alert('Passwords do not match.');
        }

        fetch(`${API_BASE_URL}/api/register`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email, password })
        })
        .then(response => {
            if (!response.ok) {
                return response.text().then(text => { throw new Error(text) });
            }
            return response.text();
        })
        .then(message => {
            alert('Registration successful! Redirecting to login page.');
            window.location.href = 'index.html'; // Redirect to login
        })
        .catch(error => {
            console.error("DETAILED REGISTRATION ERROR:", error); // Log the full error
            alert(`Registration failed: ${error.message}`);
        })
    }
}
