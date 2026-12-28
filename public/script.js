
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
        body: JSON.stringify({
            name: name,
            email: email,
            password: password
        })
    })
    .then(response => response.text())
    .then(data => {
        document.getElementById("message").innerText = data;
    });
});

document.getElementById("loginForm").addEventListener("submit", function(event) {
    event.preventDefault();

    const email = document.getElementById("loginEmail").value;
    const password = document.getElementById("loginPassword").value;

    fetch("/login", {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify({
            email: email,
            password: password
        })
    })
    .then(response => response.text())
    .then(data => {
        document.getElementById("message").innerText = data;
    });
});
function loadUsers() {

    fetch("/users")
    .then(response => response.json())
    .then(users => {

        const userList = document.getElementById("userList");

        userList.innerHTML = "";

        users.forEach(user => {

            const row = document.createElement("tr");

            row.innerHTML = `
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
function blockUser(email) {

    fetch("/block-user", {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify({ email: email })
    })
    .then(response => response.text())
    .then(data => {
        alert(data);
        loadUsers();
    });

}


function unblockUser(email) {

    fetch("/unblock-user", {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify({ email: email })
    })
    .then(response => response.text())
    .then(data => {
        alert(data);
        loadUsers();
    });

}


function deleteUser(email) {

    if (confirm("Are you sure you want to delete this user?")) {

        fetch("/delete-user", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({ email: email })
        })
        .then(response => response.text())
        .then(data => {
            alert(data);
            loadUsers();
        });

    }

}