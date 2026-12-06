// ==========================================
// PEOPLE DISCOVERY - RANDOM USER GENERATOR
// Fetch API | Async Await | JSON | DOM
// ==========================================

const userGrid = document.getElementById("userGrid");
const searchInput = document.getElementById("searchInput");

const filterButtons = document.querySelectorAll(".filter-btn");

const loadMoreBtn = document.getElementById("loadMoreBtn");
const refreshBtn = document.getElementById("refreshBtn");

const loadingMore = document.getElementById("loadingMore");
const emptyState = document.getElementById("emptyState");

const totalUsers = document.getElementById("totalUsers");
const maleUsers = document.getElementById("maleUsers");
const femaleUsers = document.getElementById("femaleUsers");

const resultsCount = document.getElementById("resultsCount");

const userModal = document.getElementById("userModal");
const modalBody = document.getElementById("modalBody");
const closeModal = document.getElementById("closeModal");
const modalOverlay = document.getElementById("modalOverlay");

let users = [];
let currentFilter = "all";
let isLoading = false;

const API_URL = "https://randomuser.me/api/";

// ==========================================
// FETCH USERS FROM API
// ==========================================

async function fetchUsers(count = 12, replace = false) {

    if (isLoading) return;

    isLoading = true;

    if (replace) {
        userGrid.innerHTML = `
            <div class="initial-loading">
                <div class="spinner"></div>
                <p>Discovering new people...</p>
            </div>
        `;
    } else {
        loadingMore.hidden = false;
    }

    loadMoreBtn.disabled = true;
    emptyState.hidden = true;

    try {

        const response = await fetch(
            `${API_URL}?results=${count}&nat=us,gb,au,ca,de,fr`
        );

        if (!response.ok) {
            throw new Error("API request failed");
        }

        const data = await response.json();

        if (!data.results || data.results.length === 0) {
            throw new Error("No users received");
        }

        if (replace) {
            users = data.results;
        } else {
            users = [...users, ...data.results];
        }

        updateStatistics();
        renderUsers();

    } catch (error) {

        console.error("Fetch Error:", error);

        if (replace && users.length === 0) {
            userGrid.innerHTML = `
                <div class="initial-loading">
                    <p>Unable to connect to API.</p>
                    <p>Please check your internet connection.</p>
                </div>
            `;
        } else {
            alert("Unable to load users. Please try again.");
        }

    } finally {

        isLoading = false;
        loadingMore.hidden = true;
        loadMoreBtn.disabled = false;

    }
}

// ==========================================
// UPDATE STATISTICS
// ==========================================

function updateStatistics() {

    const males = users.filter(
        user => user.gender === "male"
    ).length;

    const females = users.filter(
        user => user.gender === "female"
    ).length;

    totalUsers.textContent = users.length;
    maleUsers.textContent = males;
    femaleUsers.textContent = females;

}

// ==========================================
// DISPLAY USERS
// ==========================================

function renderUsers() {

    const searchValue = searchInput.value
        .trim()
        .toLowerCase();

    const filteredUsers = users.filter(user => {

        const fullName =
            `${user.name.first} ${user.name.last}`.toLowerCase();

        const email = user.email.toLowerCase();

        const country = user.location.country.toLowerCase();

        const matchesSearch =
            fullName.includes(searchValue) ||
            email.includes(searchValue) ||
            country.includes(searchValue);

        const matchesGender =
            currentFilter === "all" ||
            user.gender === currentFilter;

        return matchesSearch && matchesGender;

    });

    resultsCount.textContent =
        `Showing ${filteredUsers.length} of ${users.length} users`;

    if (filteredUsers.length === 0) {

        userGrid.innerHTML = "";
        emptyState.hidden = false;
        loadMoreBtn.hidden = searchValue !== "" ||
            currentFilter !== "all";

        return;

    }

    emptyState.hidden = true;
    loadMoreBtn.hidden = false;

    userGrid.innerHTML = filteredUsers.map((user, index) => {

        const fullName =
            `${user.name.first} ${user.name.last}`;

        const location =
            `${user.location.city}, ${user.location.country}`;

        return `

            <article class="user-card">

                <div class="user-card-top">

                    <span class="user-number">
                        PROFILE #${String(index + 1).padStart(3, "0")}
                    </span>

                    <span class="gender-tag">
                        ${user.gender}
                    </span>

                </div>

                <img
                    class="user-avatar"
                    src="${user.picture.large}"
                    alt="${fullName}"
                    loading="lazy"
                >

                <h3>${fullName}</h3>

                <p class="user-location">
                    ${location}
                </p>

                <p class="user-email">
                    ${user.email}
                </p>

                <button
                    class="details-btn"
                    data-user-id="${encodeURIComponent(user.login.uuid)}"
                >
                    View Full Details →
                </button>

            </article>

        `;

    }).join("");

}

// ==========================================
// VIEW FULL USER DETAILS
// ==========================================

function showUserDetails(userId) {

    const user = users.find(
        item => item.login.uuid === userId
    );

    if (!user) return;

    const fullName =
        `${user.name.first} ${user.name.last}`;

    const fullLocation =
        `${user.location.street.number} ${user.location.street.name},
        ${user.location.city}, ${user.location.state},
        ${user.location.country}`;

    const birthDate =
        new Date(user.dob.date).toLocaleDateString(
            "en-US",
            {
                year: "numeric",
                month: "long",
                day: "numeric"
            }
        );

    const registrationDate =
        new Date(user.registered.date).toLocaleDateString(
            "en-US",
            {
                year: "numeric",
                month: "long",
                day: "numeric"
            }
        );

    modalBody.innerHTML = `

        <div class="modal-profile">

            <img
                src="${user.picture.large}"
                alt="${fullName}"
            >

            <h2>${fullName}</h2>

            <p>${user.email}</p>

            <div class="detail-list">

                <div class="detail-row">
                    <small>GENDER</small>
                    <strong>${user.gender}</strong>
                </div>

                <div class="detail-row">
                    <small>PHONE NUMBER</small>
                    <strong>${user.phone}</strong>
                </div>

                <div class="detail-row">
                    <small>COUNTRY</small>
                    <strong>${user.location.country}</strong>
                </div>

                <div class="detail-row">
                    <small>FULL ADDRESS</small>
                    <strong>${fullLocation}</strong>
                </div>

                <div class="detail-row">
                    <small>DATE OF BIRTH</small>
                    <strong>${birthDate}</strong>
                </div>

                <div class="detail-row">
                    <small>REGISTERED ON</small>
                    <strong>${registrationDate}</strong>
                </div>

            </div>

        </div>

    `;

    userModal.hidden = false;
    document.body.style.overflow = "hidden";

}

// ==========================================
// CLOSE MODAL
// ==========================================

function hideModal() {

    userModal.hidden = true;
    document.body.style.overflow = "";

}

closeModal.addEventListener("click", hideModal);

modalOverlay.addEventListener("click", hideModal);

document.addEventListener("keydown", event => {

    if (event.key === "Escape") {
        hideModal();
    }

});

// ==========================================
// SEARCH USERS
// ==========================================

searchInput.addEventListener("input", renderUsers);

// ==========================================
// FILTER USERS
// ==========================================

filterButtons.forEach(button => {

    button.addEventListener("click", () => {

        filterButtons.forEach(btn => {
            btn.classList.remove("active");
        });

        button.classList.add("active");

        currentFilter = button.dataset.filter;

        renderUsers();

    });

});

// ==========================================
// LOAD MORE USERS
// ==========================================

loadMoreBtn.addEventListener("click", () => {

    fetchUsers(12, false);

});

// ==========================================
// REFRESH USERS
// ==========================================

refreshBtn.addEventListener("click", () => {

    searchInput.value = "";

    currentFilter = "all";

    filterButtons.forEach(button => {

        button.classList.toggle(
            "active",
            button.dataset.filter === "all"
        );

    });

    fetchUsers(12, true);

});

// ==========================================
// USER CARD BUTTON EVENT
// ==========================================

userGrid.addEventListener("click", event => {

    const button = event.target.closest(".details-btn");

    if (!button) return;

    const userId = decodeURIComponent(
        button.dataset.userId
    );

    showUserDetails(userId);

});

// ==========================================
// INITIAL API REQUEST
// ==========================================

fetchUsers(12, true);
