

/* =================================
   HERO IMAGE SLIDESHOW
================================= */

const heroImages = [
    "images/restaurant1.jpg",
    "images/restaurant2.png",
    "images/restaurant3.png",
    "images/restaurant4.png",
    "images/restaurant5.png",
    "images/restaurant6.png"
];

let heroIndex = 0;

const heroImage = document.getElementById("heroSlideImage");

function showHeroSlide(index) {

    heroIndex = (index + heroImages.length) % heroImages.length;

    // Remove previous animation
    heroImage.classList.remove("slide-left", "slide-right");

    // Change image
    heroImage.src = heroImages[heroIndex];

    // Alternate animation direction
    if (heroIndex % 2 === 0) {
        heroImage.classList.add("slide-left");
    } else {
        heroImage.classList.add("slide-right");
    }
}

// Automatic slideshow every 4 seconds
setInterval(function () {
    showHeroSlide(heroIndex + 1);
}, 4000);

/* =================================
   RESTAURANT TABLE RESERVATION
================================= */

// Table capacity
const tableCapacity = {
    T1: 2,
    T2: 2,
    T3: 4,
    T4: 4,
    T5: 6,
    T6: 6,
    T7: 8
};

// Load saved reservations
let reservations = JSON.parse(
    localStorage.getItem("tableBookReservations")
) || [];

// Get form elements
const bookingForm = document.getElementById("bookingForm");
const dateInput = document.getElementById("date");
const timeInput = document.getElementById("time");


// Set today's date as minimum date
const today = new Date();

const localToday =
    today.getFullYear() + "-" +
    String(today.getMonth() + 1).padStart(2, "0") + "-" +
    String(today.getDate()).padStart(2, "0");

dateInput.min = localToday;


// Check whether a table is already booked
function isTableBooked(table, date, time) {

    return reservations.some(function (reservation) {

        return reservation.table === table &&
               reservation.date === date &&
               reservation.time === time;

    });
}


// Display available tables
function displayTables() {

    const tableList = document.getElementById("tableList");

    const selectedDate = dateInput.value;
    const selectedTime = timeInput.value;

    tableList.innerHTML = "";

    for (let table in tableCapacity) {

        let status = "Select date and time";
        let statusClass = "";

        if (selectedDate && selectedTime) {

            if (isTableBooked(table, selectedDate, selectedTime)) {

                status = "Booked";
                statusClass = "booked";

            } else {

                status = "Available";
                statusClass = "available";

            }
        }

        tableList.innerHTML += `
            <div class="table-card">

                <h3>Table ${table}</h3>

                <p>Capacity: ${tableCapacity[table]} Guests</p>

                <p class="${statusClass}">${status}</p>

            </div>
        `;
    }
}


// Display saved reservations
function displayReservations() {

    const reservationList =
        document.getElementById("reservationList");

    reservationList.innerHTML = "";

    if (reservations.length === 0) {

        reservationList.innerHTML =
            '<p class="no-bookings">No reservations found. Book your table today!</p>';

        return;
    }

    reservations.forEach(function (reservation) {

        reservationList.innerHTML += `

            <div class="reservation-card">

                <h3>Reservation ${reservation.id}</h3>

                <p><strong>Name:</strong> ${reservation.name}</p>

                <p><strong>Mobile:</strong> ${reservation.phone}</p>

                <p><strong>Date:</strong> ${reservation.date}</p>

                <p><strong>Time:</strong> ${reservation.time}</p>

                <p><strong>Guests:</strong> ${reservation.guests}</p>

                <p><strong>Table:</strong> ${reservation.table}</p>

                <button class="cancel-btn"
                    onclick="cancelReservation('${reservation.id}')">

                    Cancel Reservation

                </button>

            </div>

        `;
    });
}


// Show success or error message
function showMessage(text, type) {

    const message = document.getElementById("message");

    message.textContent = text;

    message.style.color =
        type === "success" ? "green" : "red";
}


// Save reservation
bookingForm.addEventListener("submit", function (event) {

    event.preventDefault();

    const name = document.getElementById("name").value.trim();

    const phone = document.getElementById("phone").value.trim();

    const date = dateInput.value;

    const time = timeInput.value;

    const guests = Number(
        document.getElementById("guests").value
    );

    const table = document.getElementById("table").value;


    // Validate name
    if (name.length < 2) {

        showMessage("Please enter a valid name.", "error");

        return;
    }


    // Validate mobile number
    if (!/^[6-9][0-9]{9}$/.test(phone)) {

        showMessage(
            "Please enter a valid 10-digit mobile number.",
            "error"
        );

        return;
    }


    // Validate date
    if (!date || date < localToday) {

        showMessage(
            "Please select today or a future date.",
            "error"
        );

        return;
    }


    // Validate time and table selection
    if (!time || !table || !tableCapacity[table]) {

        showMessage(
            "Please select a time and table.",
            "error"
        );

        return;
    }


    // Validate guest capacity
    if (guests > tableCapacity[table] || guests < 1) {

        showMessage(
            "This table cannot accommodate the selected guests.",
            "error"
        );

        return;
    }


    // Check table availability
    if (isTableBooked(table, date, time)) {

        showMessage(
            "This table is already booked. Please select another table.",
            "error"
        );

        return;
    }


    // Create new reservation
    const newReservation = {

        id: "TB" + Date.now(),

        name: name,

        phone: phone,

        date: date,

        time: time,

        guests: guests,

        table: table

    };


    // Save reservation
    reservations.push(newReservation);

    localStorage.setItem(
        "tableBookReservations",
        JSON.stringify(reservations)
    );


    showMessage(
        "Your table has been reserved successfully!",
        "success"
    );


    // Reset form
    bookingForm.reset();

    dateInput.min = localToday;


    // Refresh tables and reservations
    displayTables();

    displayReservations();

});


// Cancel reservation
function cancelReservation(id) {

    const confirmCancel = confirm(
        "Are you sure you want to cancel this reservation?"
    );

    if (!confirmCancel) {
        return;
    }

    reservations = reservations.filter(function (reservation) {

        return reservation.id !== id;

    });


    localStorage.setItem(
        "tableBookReservations",
        JSON.stringify(reservations)
    );


    displayTables();

    displayReservations();
}


/* =================================
   SCROLL ANIMATIONS
================================= */

// Select all elements with scroll-animate class
const animatedElements = document.querySelectorAll(".scroll-animate");

// Observe elements when they enter or leave the screen
const observer = new IntersectionObserver(function (entries) {

    entries.forEach(function (entry) {

        if (entry.isIntersecting) {

            // Show animation
            entry.target.classList.add("show");

        } else {

            // Hide again when leaving screen
            entry.target.classList.remove("show");

        }

    });

}, {
    threshold: 0.15
});

// Start observing each element
animatedElements.forEach(function (element) {
    observer.observe(element);
});



// Update table availability when date or time changes
dateInput.addEventListener("change", displayTables);

timeInput.addEventListener("change", displayTables);


// Initial display
displayTables();

displayReservations();
