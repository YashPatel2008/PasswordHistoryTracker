// console.js
const readline = require('readline');
const axios = require('axios');

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

async function authenticateUser(username, password) {
  try {
    const response = await axios.post('http://localhost:5000/login', { username, password });
    console.log('Login successful:', response.data);
  } catch (error) {
    console.error('Error logging in:', error.response?.data?.message || error.message);
  }
}

function askCredentials() {
  rl.question('Enter your username: ', (username) => {
    rl.question('Enter your password: ', (password) => {
      authenticateUser(username, password);
      rl.close();
    });
  });
}

module.exports = askCredentials;
