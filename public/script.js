

let currentUserId = localStorage.getItem("currentUserId");

// 1. User Registration
document.getElementById("registerForm").addEventListener("submit", function(event) {
    event.preventDefault();

    const name = document.getElementById("name").value;
    const email = document.getElementById("email").value;
    const password = document.getElementById("password").value;

    fetch("/register", {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify({ name, email, password })
    })
    .then(response => response.text())
    .then(data => {
        document.getElementById("message").innerText = data;
    });
});


// 2. User Login
document.getElementById("loginForm").addEventListener("submit", function(event) {
    event.preventDefault();

    const email = document.getElementById("loginEmail").value;
    const password = document.getElementById("loginPassword").value;

    fetch("/login", {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify({ email, password })
    })
    .then(response => response.json())
    .then(data => {

        document.getElementById("message").innerText = data.message;

        if (data.message === "Login successful") {
            currentUserId = String(data.userId);

            localStorage.setItem("currentUserId", currentUserId);
            localStorage.setItem("currentUserEmail", data.email);

            loadUsers();
        }
    });
});


// 3. Load All Users
function loadUsers() {

    fetch("/users")
    .then(response => response.json())
    .then(users => {

        const userList = document.getElementById("userList");
        userList.innerHTML = "";

        users.forEach(user => {

            const isCurrentUser = String(user.id) === String(currentUserId);

            const row = document.createElement("tr");

            row.innerHTML = `
                <td>
                    <input
                        type="checkbox"
                        class="userCheckbox"
                        value="${user.email}"
                        data-user-id="${user.id}"
                        ${isCurrentUser ? "disabled" : ""}
                    >
                </td>
                <td>${user.id}</td>
                <td>${user.name}</td>
                <td>${user.email}</td>
                <td>${user.status}</td>
                <td>
                    <button onclick="blockUser('${user.email}')">Block</button>
                    <button onclick="unblockUser('${user.email}')">Unblock</button>
                    <button onclick="deleteUser('${user.email}')">Delete</button>
                </td>
            `;

            userList.appendChild(row);

        });

    });
}

loadUsers();


// 4. Block Individual User
function blockUser(email) {

    const isCurrentUser = email === localStorage.getItem("currentUserEmail");

    fetch("/block-user", {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify({ email })
    })
    .then(response => response.text())
    .then(data => {

        alert(data);

        if (isCurrentUser) {
            logoutUser();
        } else {
            loadUsers();
        }
    });
}


// 5. Unblock Individual User
function unblockUser(email) {

    fetch("/unblock-user", {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify({ email })
    })
    .then(response => response.text())
    .then(data => {
        alert(data);
        loadUsers();
    });
}


// 6. Delete Individual User
function deleteUser(email) {

    if (confirm("Are you sure you want to delete this user?")) {

        const isCurrentUser = email === localStorage.getItem("currentUserEmail");

        fetch("/delete-user", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({ email })
        })
        .then(response => response.text())
        .then(data => {

            alert(data);

            if (isCurrentUser) {
                logoutUser();
            } else {
                loadUsers();
            }
        });
    }
}


// 7. Select All Users (Including Current User)
function selectAllUsers() {

    const checkboxes = document.querySelectorAll(".userCheckbox");

    checkboxes.forEach(checkbox => {
        checkbox.disabled = false;
        checkbox.checked = true;
    });

}


// 8. Block Selected Users
function blockSelectedUsers() {

    const checkboxes = document.querySelectorAll(".userCheckbox:checked");

    if (checkboxes.length === 0) {
        alert("Please select at least one user.");
        return;
    }

    const emails = [];
    let currentUserSelected = false;

    checkboxes.forEach(checkbox => {

        emails.push(checkbox.value);

        if (String(checkbox.dataset.userId) === String(currentUserId)) {
            currentUserSelected = true;
        }
    });

    fetch("/block-selected-users", {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify({ emails })
    })
    .then(response => response.text())
    .then(data => {

        alert(data);

        if (currentUserSelected) {
            logoutUser();
        } else {
            loadUsers();
        }
    });
}


// 9. Unblock Selected Users
function unblockSelectedUsers() {

    const checkboxes = document.querySelectorAll(".userCheckbox:checked");

    if (checkboxes.length === 0) {
        alert("Please select at least one user.");
        return;
    }

    const emails = [];

    checkboxes.forEach(checkbox => {
        emails.push(checkbox.value);
    });

    fetch("/unblock-selected-users", {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify({ emails })
    })
    .then(response => response.text())
    .then(data => {
        alert(data);
        loadUsers();
    });
}


// 10. Logout and Redirect to Login
function logoutUser() {

    localStorage.removeItem("currentUserId");
    localStorage.removeItem("currentUserEmail");

    currentUserId = null;

    window.location.href = "/#loginForm";
}
