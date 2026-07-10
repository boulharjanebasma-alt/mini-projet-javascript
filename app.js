const API_URL = "https://670ed5b73e7151861655eaa3.mockapi.io/Stagiaire";
let loginAttempts = 0;
let isDarkMode = false;

document.addEventListener("DOMContentLoaded", () => {
    const user = JSON.parse(sessionStorage.getItem("currentUser"));
    if (user) {
        showLayout(user);
    } else {
        showLoginPage();
    }

    if (localStorage.getItem("rememberedUser")) {
        document.getElementById("login-username").value = localStorage.getItem("rememberedUser");
        document.getElementById("login-remember").checked = true;
    }
});

function showLoginPage() {
    document.getElementById("page-login").classList.remove("hidden");
    document.getElementById("page-register").classList.add("hidden");
    document.getElementById("main-layout").classList.add("hidden");
}

function showRegisterPage() {
    document.getElementById("page-login").classList.add("hidden");
    document.getElementById("page-register").classList.remove("hidden");
    document.getElementById("main-layout").classList.add("hidden");
}

async function handleLogin() {
    const usernameInput = document.getElementById("login-username").value.trim();
    const passwordInput = document.getElementById("login-password").value;
    const errorUl = document.getElementById("login-errors");

    errorUl.innerHTML = ""; 

    if (!usernameInput || !passwordInput) {
        appendError(errorUl, "Le nom d'utilisateur et le mot de passe sont obligatoires.");
        return;
    }

    const btn = document.getElementById("btn-login");
    btn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Connexion...';
    btn.disabled = true;

    try {
        const response = await fetch(API_URL);
        const users = await response.json();

        const user = users.find(u => (u.pseudo === usernameInput || u.email === usernameInput) && u.MotDePasse === passwordInput);

        if (user) {
            loginAttempts = 0;
            if (document.getElementById("login-remember").checked) {
                localStorage.setItem("rememberedUser", usernameInput);
            } else {
                localStorage.removeItem("rememberedUser");
            }
            sessionStorage.setItem("currentUser", JSON.stringify(user));
            showLayout(user);
        } else {
            loginAttempts++;
            appendError(errorUl, "Identifiants invalides.");

            if (loginAttempts >= 3) {
                document.getElementById("btn-login").disabled = true;
                appendError(errorUl, "Bouton désactivé après 3 tentatives.");
            }
        }
    } catch (err) {
        appendError(errorUl, "Erreur de connexion à l'API.");
    } finally {
        btn.innerHTML = '<i class="fas fa-sign-in-alt"></i> Se connecter';
        btn.disabled = loginAttempts >= 3;
    }
}

async function handleRegister() {
    const errorUl = document.getElementById("register-errors");
    errorUl.innerHTML = "";

    const nom = document.getElementById("reg-nom").value.trim();
    const prenom = document.getElementById("reg-prenom").value.trim();
    const age = document.getElementById("reg-age").value;
    const pseudo = document.getElementById("reg-pseudo").value.trim();
    const email = document.getElementById("reg-email").value.trim();
    const password = document.getElementById("reg-password").value;
    const confirmPassword = document.getElementById("reg-confirm-password").value;
    const pays = document.getElementById("reg-pays").value;
    const isAdmin = document.getElementById("reg-admin").checked;

    if (!nom || !prenom || !age || !pseudo || !email || !password || !pays) {
        appendError(errorUl, "Tous les champs sont obligatoires.");
        return;
    }

    const pwdRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/;
    if (!pwdRegex.test(password)) {
        appendError(errorUl, "Le mot de passe doit contenir 8 caractères, une majuscule, une minuscule, un chiffre et un caractère spécial.");
        return;
    }

    if (password !== confirmPassword) {
        appendError(errorUl, "La confirmation du mot de passe ne correspond pas.");
        return;
    }

    const newUser = {
        nom, prenom, age: parseInt(age), admin: isAdmin,
        MotDePasse: password, pseudo, couleur: "maroon",
        Devise: "DH", Pays: pays, email,
        avatar: "https://cloudflare-ipfs.com/ipfs/Qmd3W5DuhgHirLHGVixi6V76LhCkZUz6pnFt5AJBiyvHye/avatar/831.jpg",
        photo: "https://loremflickr.com/640/480/people"
    };

    try {
        const res = await fetch(API_URL, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(newUser)
        });

        if (res.ok) {
            alert("Compte créé avec succès !");
            showLoginPage();
        } else {
            appendError(errorUl, "Erreur lors de l'inscription.");
        }
    } catch (err) {
        appendError(errorUl, "Erreur Réseau.");
    }
}

// ✅ FONCTION AVATAR — Canvas 100% offline
function generateAvatar(name, size = 128) {
    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d');

    const gradient = ctx.createLinearGradient(0, 0, size, size);
    gradient.addColorStop(0, '#667eea');
    gradient.addColorStop(1, '#764ba2');

    ctx.beginPath();
    ctx.arc(size/2, size/2, size/2, 0, Math.PI * 2);
    ctx.closePath();
    ctx.fillStyle = gradient;
    ctx.fill();

    ctx.strokeStyle = 'rgba(255,255,255,0.3)';
    ctx.lineWidth = size * 0.03;
    ctx.stroke();

    const initials = name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
    ctx.fillStyle = 'white';
    ctx.font = `bold ${size * 0.45}px 'Poppins', Arial, sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(initials, size/2, size/2 + size * 0.05);

    return canvas.toDataURL('image/png');
}

function getAvatarUrl(user, size = 128) {
    let url = user.avatar || user.photo;
    if (!url || url === "" || url.includes("Invalid")) {
        return generateAvatar(`${user.nom} ${user.prenom}`, size);
    }
    return url;
}

function showLayout(user) {
    document.getElementById("page-login").classList.add("hidden");
    document.getElementById("page-register").classList.add("hidden");
    document.getElementById("main-layout").classList.remove("hidden");

    document.getElementById("header-user-name").innerText = `${user.nom} ${user.prenom}`;
    document.getElementById("header-user-role").innerText = user.admin ? 'Admin' : 'Visiteur';

    const avatarUrl = getAvatarUrl(user, 128);
    const img = document.getElementById("header-user-avatar");
    img.src = avatarUrl;

    img.onerror = function() {
        this.src = generateAvatar(`${user.nom} ${user.prenom}`, 128);
        this.onerror = null;
    };

    // Charger le thème sauvegardé
    const savedTheme = localStorage.getItem("theme") || "light";
    applyTheme(savedTheme);

    loadContent('accueil');
}

function loadContent(pageName) {
    const content = document.getElementById("content-section");
    const user = JSON.parse(sessionStorage.getItem("currentUser"));

    document.querySelectorAll('.nav-item').forEach(item => item.classList.remove('active'));
    const activeNav = document.querySelector(`[onclick="loadContent('${pageName}')"]`);
    if (activeNav) activeNav.classList.add('active');

    if (pageName === 'accueil') {
        content.innerHTML = `
            <h1><i class="fas fa-home"></i> Accueil</h1>
            <p>Bienvenue sur l'application OFPPT, <strong>${user.prenom}</strong> !</p>
            <div class="dashboard-grid">
                <div class="dashboard-card">
                    <i class="fas fa-book"></i>
                    <h3>Mes Cours</h3>
                    <p>Accédez à vos modules de formation en ligne.</p>
                </div>
                <div class="dashboard-card">
                    <i class="fas fa-calendar-check"></i>
                    <h3>Présences</h3>
                    <p>Consultez votre taux de présence.</p>
                </div>
                <div class="dashboard-card">
                    <i class="fas fa-chart-line"></i>
                    <h3>Notes</h3>
                    <p>Suivez vos résultats et progrès.</p>
                </div>
                <div class="dashboard-card">
                    <i class="fas fa-briefcase"></i>
                    <h3>Stage</h3>
                    <p>Gérez votre stage en entreprise.</p>
                </div>
            </div>
        `;
    } else if (pageName === 'profile') {
        const avatarUrl = getAvatarUrl(user, 256);
        content.innerHTML = `
            <h1><i class="fas fa-user"></i> Mon Profil</h1>
            <div class="profile-card">
                <div class="profile-header">
                    <img src="${avatarUrl}" alt="Avatar" class="profile-avatar" 
                         onerror="this.src='${generateAvatar(`${user.nom} ${user.prenom}`, 256)}'">
                    <div>
                        <h2>${user.nom} ${user.prenom}</h2>
                        <span class="user-role">${user.admin ? 'Administrateur' : 'Stagiaire'}</span>
                    </div>
                </div>
                <div class="profile-info-row">
                    <span class="profile-label">Nom</span>
                    <span class="profile-value">${user.nom}</span>
                </div>
                <div class="profile-info-row">
                    <span class="profile-label">Prénom</span>
                    <span class="profile-value">${user.prenom}</span>
                </div>
                <div class="profile-info-row">
                    <span class="profile-label">Pseudo</span>
                    <span class="profile-value">${user.pseudo}</span>
                </div>
                <div class="profile-info-row">
                    <span class="profile-label">Email</span>
                    <span class="profile-value">${user.email}</span>
                </div>
                <div class="profile-info-row">
                    <span class="profile-label">Âge</span>
                    <span class="profile-value">${user.age} ans</span>
                </div>
                <div class="profile-info-row">
                    <span class="profile-label">Pays</span>
                    <span class="profile-value">${user.Pays}</span>
                </div>
                <div class="profile-info-row">
                    <span class="profile-label">Devise</span>
                    <span class="profile-value">${user.Devise}</span>
                </div>
            </div>
        `;
    } else if (pageName === 'modifier-couleur') {
        const currentTheme = localStorage.getItem("theme") || "light";
        content.innerHTML = `
            <h1><i class="fas fa-palette"></i> Thème</h1>
            <p>Choisissez votre mode d'affichage :</p>
            <div class="theme-toggle-container">
                <div class="theme-option ${currentTheme === 'light' ? 'selected' : ''}" onclick="toggleTheme('light')">
                    <i class="fas fa-sun"></i>
                    <span>Clair</span>
                </div>
                <div class="theme-option ${currentTheme === 'dark' ? 'selected' : ''}" onclick="toggleTheme('dark')">
                    <i class="fas fa-moon"></i>
                    <span>Sombre</span>
                </div>
            </div>
        `;
    } else if (pageName === 'settings') {
        content.innerHTML = `
            <h1><i class="fas fa-cog"></i> Paramètres</h1>
            <div class="dashboard-card">
                <h3>Paramètres du compte</h3>
                <p>Les options de configuration seront disponibles prochainement.</p>
            </div>
        `;
    }
}

// ✅ FONCTION TOGGLE THEME — Clair / Sombre
function toggleTheme(theme) {
    localStorage.setItem("theme", theme);
    applyTheme(theme);

    // Maj l'affichage si on est sur la page thème
    const user = JSON.parse(sessionStorage.getItem("currentUser"));
    if (user) {
        loadContent('modifier-couleur');
    }
}

// ✅ FONCTION APPLIQUER THEME
function applyTheme(theme) {
    const body = document.body;
    const sidebar = document.querySelector('.sidebar');
    const mainContent = document.querySelector('.main-content');
    const topHeader = document.querySelector('.top-header');
    const contentArea = document.querySelector('.content-area');

    if (theme === 'dark') {
        isDarkMode = true;
        body.classList.add('dark-mode');
        if (sidebar) sidebar.classList.add('dark-mode');
        if (mainContent) mainContent.classList.add('dark-mode');
        if (topHeader) topHeader.classList.add('dark-mode');
        if (contentArea) contentArea.classList.add('dark-mode');
    } else {
        isDarkMode = false;
        body.classList.remove('dark-mode');
        if (sidebar) sidebar.classList.remove('dark-mode');
        if (mainContent) mainContent.classList.remove('dark-mode');
        if (topHeader) topHeader.classList.remove('dark-mode');
        if (contentArea) contentArea.classList.remove('dark-mode');
    }
}

function handleLogout() {
    sessionStorage.removeItem("currentUser");
    showLoginPage();
}

function appendError(ul, msg) {
    const li = document.createElement("li");
    li.innerText = msg;
    ul.appendChild(li);
}

function togglePassword(inputId, btn) {
    const input = document.getElementById(inputId);
    const icon = btn.querySelector('i');
    if (input.type === 'password') {
        input.type = 'text';
        icon.classList.remove('fa-eye');
        icon.classList.add('fa-eye-slash');
    } else {
        input.type = 'password';
        icon.classList.remove('fa-eye-slash');
        icon.classList.add('fa-eye');
    }
}

function toggleSidebar() {
    document.querySelector('.sidebar').classList.toggle('open');
}