document.getElementById('loginForm').addEventListener('submit', function(e) {
    e.preventDefault();
    const email = document.getElementById('email').value;
    const password = document.getElementById('password').value;

    // Dummy credentials
    if (email === "admin@moviehub.com" && password === "123456") {
        localStorage.setItem('currentUser', email);
        alert("✅ Login Successful!");
        window.location.href = "index.html";
    } else {
        alert("❌ Invalid email or password");
    }
});
