// @ts-nocheck
console.log("JS LOADED");

const campusData = {
    "MAIN-CAMPUS": {
        "MCA": ["Dr. J. FRANK RUBAN JEBARAJ","Rev. J. JOHN JEYA KAMARAJ","Mrs. T. SUGANYA","Er. N. THIRUPATHI RAJAN"],
        "BCA": ["Mrs. T. SUGANYA", "Dr. K. SUMATHI","Mrs. A.K.R.S. ANUSHA","Mr. D. STANLEY","Mrs. S.S. SARMILA","Dr. S. SHAIK PARVEEN","Dr. A. INDRAPANDI","Mrs. K. VIJAYA LAKSHMI","Ms. P. LUNA JEBASRI","Mrs. C. PRINCY"],
        "UG Computer Science": ["Rev. J. JOHN JEYA KAMARAJ", "Dr. M. GIRIJA","Mrs. R. PRABHA","Mrs. J. REENA JULIE","Dr. R. CATHERINE JUNIA","Mrs. J. MARY MONICA","Mrs. M. LYDIYA PACKIAM METTILDA","Mrs. C. SULOCHANA","Mr. S. JOHN LIVINGSTONE","Dr. M. VASUMATHY","Mrs. A. KAVEENA REBECCA","Mrs. B. FATHIMA JOSEPIN PRASANA","Mr. A. MANOJ","Ms. P. ROSHLIN"],
        "PG Data Science": ["Dr. J. FRANK RUBAN JEBARAJ","Dr. D. SENTHILKUMAR","Dr. S. NAVIN PRASAD","Ms. A. DHANALAKSHMI"],
        "UG Data Science": ["Dr. A. JOHN SANJEEV KUMAR","Ms. A. PUNITHA ROSLINE","Mrs. B. SEEMA"]
    },
    "SAT-CAMPUS": {
        "BCA": ["Dr. C. MOHAN", "Mrs. M. SAROJA","Mr. B. VIGNESH","Mrs. J. UMA","Mrs. M. HOSANA"],
        "UG & PG Computer Science": ["Mr. K. BRITTO ALEX", "Mrs. K. SANKARESWARI","Dr. K. BERLIN","Ms. V. BACKIYALAKSHMI","Ms. P. MALARVIZHI","Ms. D. SINDHIYA GRAHAM","Mr. M. SILVANUS MANUEL"],
        "Computer Science(AI)": ["Dr. T. JOHN PAUL ANTONY","Dr. K. P. SUBIKSHA","Mrs. K. SAROJINI","Mrs. J. CHRISTY JEEVA RATNA DEVI","Ms. N. GAYATHRI","Mr. J. S. JOHN GLADSON PRABHU","Dr. T. PUSHPARAJ","Ms. T. SHUNMUGA PRIYA","Mrs. C. SUGANYA","Dr. A. ROSLIN DEEPA","Ms. J. JAKKULIN JOSHI","Ms. R. RUTH BELINA"]
    }
};

let allComments = [];
let currentChart = null;
let selectedDepartment = ""; // Store selected department

function login() {
    const campus = document.getElementById("campus").value;
    const password = document.getElementById("password").value;

    fetch("/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ campus, password })
    })
    .then(res => {
        if (!res.ok) throw new Error('Network error');
        return res.json();
    })
    .then(data => {
        if (data.status === "success") {
            document.getElementById("loginBox").classList.add("hidden");
            document.getElementById("feedbackBox").classList.remove("hidden");
            loadDepartments(campus);
        } else {
            document.getElementById("loginMsg").innerText = "Invalid Login!";
        }
    })
    .catch(error => {
        console.error('Error:', error);
        document.getElementById("loginMsg").innerText = "Connection failed. Try again.";
    });
}

function loadDepartments(campus) {
    const dept = document.getElementById("department");
    dept.innerHTML = "<option>Select Department</option>";

    Object.keys(campusData[campus]).forEach(d => {
        dept.innerHTML += `<option value="${d}">${d}</option>`;
    });
}

function loadTeachers() {
    const campus = document.getElementById("campus").value;
    const dept = document.getElementById("department").value;
    const teacher = document.getElementById("teacher");

    // Store the selected department
    selectedDepartment = dept;

    teacher.innerHTML = "";
    campusData[campus][dept].forEach(t => {
        teacher.innerHTML += `<option>${t}</option>`;
    });
}

function submitFeedback() {
    const rate = document.querySelector('input[name="rate"]:checked');
    const student = document.getElementById("studentName").value.trim();
    const teacher = document.getElementById("teacher").value;
    const comment = document.getElementById("comment").value.trim();
    const department = document.getElementById("department").value;

    // Validation
    if (!rate || !student) {
        alert("Enter student name and rating");
        return;
    }

    if (comment.length > 500) {
        alert("Comment too long (max 500 characters)");
        return;
    }

    if (comment.length < 10) {
        alert("Please write at least 10 characters");
        return;
    }

    fetch("/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
            student,
            teacher,
            rating: rate.value,
            comment,
            department  // Send department to backend
        })
    })
    .then(res => {
        if (!res.ok) throw new Error('Network error');
        return res.json();
    })
    .then(() => {
        alert("Feedback submitted successfully!");
        document.getElementById("studentName").value = "";
        document.getElementById("comment").value = "";
        document.querySelectorAll('input[name="rate"]').forEach(r => r.checked = false);
    })
    .catch(error => {
        console.error('Error:', error);
        alert("Failed to submit feedback. Try again.");
    });
}

function viewReport() {
    fetch("/report")
    .then(res => {
        if (!res.ok) throw new Error('Network error');
        return res.json();
    })
    .then(data => {
        document.getElementById("feedbackBox").classList.add("hidden");
        document.getElementById("reportBox").classList.remove("hidden");

        allComments = data.comments;

        const teacherSelect = document.getElementById("reportTeacher");
        teacherSelect.innerHTML = "<option>Select Teacher</option>";

        // Filter teachers by the selected department only
        const departmentTeachers = [...new Set(
            allComments
                .filter(c => c.department === selectedDepartment)
                .map(c => c.teacher)
        )];

        departmentTeachers.forEach(t => {
            teacherSelect.innerHTML += `<option>${t}</option>`;
        });
        
        // Reset dropdown to "Select Teacher" option
        teacherSelect.selectedIndex = 0;
        
        // Clear the chart and comment list
        if (currentChart) {
            currentChart.destroy();
            currentChart = null;
        }
        document.getElementById("commentList").innerHTML = "";
    })
    .catch(error => {
        console.error('Error:', error);
        alert("Failed to load reports. Try again.");
    });
}

function loadTeacherReport() {
    const teacher = document.getElementById("reportTeacher").value;
    const filtered = allComments.filter(c => c.teacher === teacher && c.department === selectedDepartment);

    // Count ratings properly
    const ratingCounts = {};
    filtered.forEach(c => {
        ratingCounts[c.rating] = (ratingCounts[c.rating] || 0) + 1;
    });

    const labels = Object.keys(ratingCounts);
    const values = Object.values(ratingCounts);

    if (currentChart) currentChart.destroy();

    currentChart = new Chart(document.getElementById("reportChart"), {
        type: "pie",
        data: {
            labels: labels,
            datasets: [{
                data: values,
                backgroundColor: [
                    '#28a745', // Excellent - Green
                    '#17a2b8', // Good - Blue
                    '#ffc107', // Neutral - Yellow
                    '#fd7e14', // Bad - Orange
                    '#dc3545'  // Very Poor - Red
                ]
            }]
        },
        options: {
            responsive: true,
            plugins: {
                legend: {
                    position: 'bottom'
                }
            }
        }
    });

    const list = document.getElementById("commentList");
    list.innerHTML = "";

    filtered.forEach(c => {
        const li = document.createElement("li");
        li.innerText = `${c.student} (${c.rating}): ${c.comment}`;
        list.appendChild(li);
    });
}

function back() {
    document.getElementById("reportBox").classList.add("hidden");
    document.getElementById("feedbackBox").classList.remove("hidden");
}

function logout() {
    location.reload();
}

// Toggle password visibility
function togglePassword() {
    const passwordField = document.getElementById("password");
    const eyeIcon = event.target;
    
    if (passwordField.type === "password") {
        passwordField.type = "text";
        eyeIcon.innerText = "🙈"; // Change to closed eye
    } else {
        passwordField.type = "password";
        eyeIcon.innerText = "👁️"; // Change to open eye
    }
}