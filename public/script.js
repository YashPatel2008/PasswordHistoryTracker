// Toggle password visibility
function togglePasswordVisibility(inputId) {
  const inputField = document.getElementById(inputId);
  const type = inputField.type === 'password' ? 'text' : 'password';
  inputField.type = type;
}

// Login function to send a POST request to the server
function login(username, password) {
  fetch('http://localhost:5000/login', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ username, password })
  })
  .then(response => response.json())
  .then(data => {
    if (data.token) {
      // Successfully logged in, store the token and show logged-in screen
      token = data.token;
      currentUsername = username;
      document.getElementById('username-display').innerText = username;
      document.getElementById('login-screen').style.display = 'none';
      document.getElementById('logged-in-screen').style.display = 'block';
    } else {
      // Show error message
      document.getElementById('login-error').style.display = 'block';
    }
  })
  .catch(error => {
    console.error('Error during login:', error);
    document.getElementById('login-error').style.display = 'block';
  });
}

// Function to show the change password form
function showChangePasswordForm() {
  document.getElementById('change-password-form').style.display = 'block';
}

// Change password function to send a POST request to the server
function changePassword(username, currentPassword, newPassword) {
  fetch('http://localhost:5000/change-password', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      username,
      currentPassword,
      newPassword,
      token
    })
  })
  .then(response => response.json())
  .then(data => {
    if (data.message) {
      // Password changed successfully, hide the change password form
      document.getElementById('password-change-error').style.display = 'none';
      alert(data.message);
      document.getElementById('change-password-form').style.display = 'none';
    } else {
      // Show error message
      document.getElementById('password-change-error').innerText = data.error;
      document.getElementById('password-change-error').style.display = 'block';
    }
  })
  .catch(error => {
    console.error('Error changing password:', error);
    document.getElementById('password-change-error').innerText = 'Server error. Please try again later.';
    document.getElementById('password-change-error').style.display = 'block';
  });
}
