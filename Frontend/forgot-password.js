document.addEventListener('DOMContentLoaded', () => {
    const API_BASE_URL = 'http://localhost:7071';
    const form = document.getElementById('resetForm');

    form.addEventListener('submit', (e) => {
        e.preventDefault();
        const email = document.getElementById('emailField').value.trim();
        const newPassword = document.getElementById('newPwField').value.trim();
        const confirmNewPassword = document.getElementById('confirmNewPwField').value.trim();

        if (!email || !newPassword) {
            return alert('Please fill out all fields.');
        }
        if (newPassword !== confirmNewPassword) {
            return alert('New passwords do not match.');
        }

        fetch(`${API_BASE_URL}/api/reset-password`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email, password: newPassword }) // We send the new password
        })
        .then(response => {
            if (!response.ok) {
                return response.text().then(text => { throw new Error(text) });
            }
            return response.text();
        })
        .then(message => {
            alert('Password reset successful! You can now log in with your new password.');
            window.location.href = 'index.html'; // Redirect to login
        })
        .catch(error => {
            alert(`Password reset failed: ${error.message}`);
        });
    });
});