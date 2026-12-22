
"use strict";

const menuToggle = document.querySelector(".menu-toggle");
const navigation = document.querySelector(".site-nav");
const mobileNavigation = window.matchMedia("(max-width: 900px)");

function setMenuOpen(open) {
    menuToggle.setAttribute("aria-expanded", String(open));
    navigation.dataset.collapsed = String(!open);
}

menuToggle.addEventListener("click", () => {
    setMenuOpen(menuToggle.getAttribute("aria-expanded") !== "true");
});
document.addEventListener("keydown", event => {
    if (event.key === "Escape" && menuToggle.getAttribute("aria-expanded") === "true") {
        setMenuOpen(false);
        menuToggle.focus();
    }
});
function syncMenu() {
    if (!mobileNavigation.matches && document.activeElement === menuToggle) {
        navigation.querySelector("a").focus();
    }
    if (mobileNavigation.matches && navigation.contains(document.activeElement)) {
        menuToggle.hidden = false;
        menuToggle.focus();
    }
    menuToggle.hidden = !mobileNavigation.matches;
    setMenuOpen(false);
}
mobileNavigation.addEventListener("change", syncMenu);
syncMenu();

if (document.body.classList.contains("guide-page")) {
    const oldFestivalLinks = ["#festival-guides", "#festival-calendar", "#sangai-festival", "#shirui-lily-festival"];

    function redirectFestivalLink() {
        const anchor = window.location.hash;
        if (oldFestivalLinks.includes(anchor)) {
            window.location.replace("festivals.html" + anchor);
        }
    }

    window.addEventListener("hashchange", redirectFestivalLink);
    redirectFestivalLink();
}

function setPressed(buttons, selectedButton) {
    buttons.forEach(button => {
        button.setAttribute("aria-pressed", String(button === selectedButton));
    });
}

const filters = document.querySelector("[data-destination-filters]");
if (filters) {
    const filterButtons = [...filters.querySelectorAll("button")];
    const destinations = [...document.querySelectorAll("[data-category]")];
    const groups = document.querySelectorAll("[data-destination-group]");
    const filterStatus = document.querySelector("[data-filter-status]");

    function filterDestinations(selectedButton) {
        const category = selectedButton.dataset.filter;
        let visibleCount = 0;
        setPressed(filterButtons, selectedButton);
        destinations.forEach(destination => {
            destination.hidden = category !== "all" && destination.dataset.category !== category;
            if (!destination.hidden) visibleCount += 1;
        });
        groups.forEach(group => {
            group.hidden = !group.querySelector("[data-category]:not([hidden])");
        });
        filterStatus.textContent = visibleCount === 1 ? "1 destination shown." : visibleCount + " destinations shown.";
    }

    filterButtons.forEach(button => button.addEventListener("click", () => filterDestinations(button)));
    window.addEventListener("hashchange", () => {
        const target = document.getElementById(window.location.hash.slice(1));
        if (target?.hidden && target.matches("[data-category], [data-destination-group]")) {
            filterDestinations(filterButtons[0]);
            target.scrollIntoView();
        }
    });
    document.querySelector("[data-parks-link]").addEventListener("click", () => {
        if (document.getElementById("parks").hidden) filterDestinations(filterButtons[0]);
    });
    filters.hidden = false;
}

const itineraryControls = document.querySelector("[data-itinerary-controls]");
if (itineraryControls) {
    const durationButtons = itineraryControls.querySelectorAll("button");
    const itineraryDays = document.querySelectorAll("[data-itinerary-day]");

    function setDuration(selectedButton) {
        const duration = Number(selectedButton.dataset.days);
        setPressed(durationButtons, selectedButton);
        itineraryDays.forEach(day => {
            day.hidden = Number(day.dataset.itineraryDay) > duration;
        });
    }

    durationButtons.forEach(button => button.addEventListener("click", () => setDuration(button)));
    setDuration(itineraryControls.querySelector('[aria-pressed="true"]'));
    itineraryControls.hidden = false;
}

const checklist = document.querySelector("[data-checklist]");
if (checklist) {
    const storageKey = "explore-manipur-trip-checklist";
    const note = document.querySelector("[data-checklist-note]");
    const progressBar = document.querySelector("#trip-progress");
    const progressCount = document.querySelector("[data-checklist-count]");
    const reset = document.querySelector("[data-checklist-reset]");
    const items = [...checklist.querySelectorAll("input[type=checkbox]")];

    function selectedItems() {
        return items.filter(item => item.checked).map(item => item.name);
    }

    function updateProgress() {
        const count = selectedItems().length;
        progressBar.value = count;
        progressCount.textContent = count + " of " + items.length + " complete";
        reset.disabled = count === 0;
    }

    function saveChecklist() {
        updateProgress();
        try {
            localStorage.setItem(storageKey, JSON.stringify(selectedItems()));
            note.textContent = "Your progress is saved in this browser.";
        } catch {
            note.textContent = "Your progress is available for this visit.";
        }
    }

    try {
        const savedItems = JSON.parse(localStorage.getItem(storageKey));
        items.forEach(item => {
            item.checked = Array.isArray(savedItems) && savedItems.includes(item.name);
        });
        note.textContent = "Your progress is saved in this browser.";
    } catch {
        note.textContent = "Tick off each item as you prepare.";
    }

    checklist.addEventListener("change", saveChecklist);
    reset.addEventListener("click", () => {
        items.forEach(item => { item.checked = false; });
        saveChecklist();
        items[0].focus();
    });
    updateProgress();
    reset.hidden = false;
    document.querySelector("[data-checklist-progress]").hidden = false;
}

const monthSelector = document.querySelector("[data-months]");
if (monthSelector) {
    const monthButtons = monthSelector.querySelectorAll("button");
    const monthInfo = document.querySelector("#month-info");
    const festivalPhoto = document.querySelector("#festival-photo");
    const monthGuides = document.querySelectorAll("[data-month-guide]");

    // IMAGE SLOTS: Set image to a path relative to festivals.html, such as "yaoshang.jpg".
    // Add a short alt description. Leave image empty to skip the photo. A caption is optional.
    const festivals = {
        jan: { image: "", alt: "" },
        feb: { image: "", alt: "" },
        mar: {
            description: "Yaoshang is a five-day spring festival with sports, colors and Thabal Chongba dancing.",
            image: "",
            alt: ""
        },
        apr: {
            description: "Cheiraoba marks the Manipuri New Year. Family meals and hill climbs are among its traditions.",
            image: "",
            alt: ""
        },
        may: {
            description: "Lai Haraoba honors local deities through rituals, music and Maibi dances. Dates vary by community.",
            image: "lai_haraoba.png",
            alt: "Performers at a Lai Haraoba celebration",
            caption: "Lai Haraoba"
        },
        jun: { image: "", alt: "" },
        jul: { image: "", alt: "" },
        aug: { image: "", alt: "" },
        sep: { image: "", alt: "" },
        oct: { image: "", alt: "" },
        nov: {
            description: "Ningol Chakouba brings married daughters back to their parental homes for a family meal. Confirm the date for the year of your visit.",
            image: "",
            alt: ""
        },
        dec: { image: "", alt: "" }
    };

    function showMonth(button) {
        const monthKey = button.dataset.month;
        const festival = festivals[monthKey];
        const month = button.getAttribute("aria-label");
        const description = festival.description ?? "Check Manipur Tourism for festivals and events this month.";
        setPressed(monthButtons, button);
        monthInfo.textContent = month + " · " + description;
        monthGuides.forEach(link => {
            link.hidden = link.dataset.monthGuide !== monthKey;
        });

        festivalPhoto.hidden = true;
        festivalPhoto.replaceChildren();
        if (!festival.image) return;

        const image = document.createElement("img");
        image.alt = festival.alt;
        image.addEventListener("load", () => {
            if (image.parentNode === festivalPhoto) festivalPhoto.hidden = false;
        }, { once: true });
        image.src = festival.image;
        festivalPhoto.append(image);
        if (festival.caption) {
            const caption = document.createElement("figcaption");
            caption.textContent = festival.caption;
            festivalPhoto.append(caption);
        }
    }

    const currentMonth = new Intl.DateTimeFormat("en-US", {
        month: "short",
        timeZone: "Asia/Kolkata"
    }).format(new Date()).toLowerCase();
    monthButtons.forEach(button => button.addEventListener("click", () => showMonth(button)));
    showMonth(monthSelector.querySelector('[data-month="' + currentMonth + '"]'));
    monthSelector.hidden = false;
    monthInfo.hidden = false;
}

const quizButton = document.querySelector("#quiz-submit");
if (quizButton) {
    const answers = { q1: "loktak", q2: "rasleela", q3: "sangai" };
    const quizResult = document.querySelector("#quiz-result");

    quizButton.addEventListener("click", () => {
        const score = Object.entries(answers).filter(([question, answer]) =>
            document.querySelector('input[name="' + question + '"]:checked')?.value === answer
        ).length;
        quizResult.textContent = "You scored " + score + " out of " + Object.keys(answers).length + ".";
    });
    quizButton.hidden = false;
}

const weather = document.querySelector("[data-weather]");
if (weather) {
    const weatherIcon = weather.querySelector("[data-weather-icon]");
    const temperature = weather.querySelector("[data-weather-temp]");
    const condition = weather.querySelector("[data-weather-condition]");
    const localTime = weather.querySelector("[data-weather-time]");
    const humidity = weather.querySelector("[data-weather-humidity]");
    const wind = weather.querySelector("[data-weather-wind]");
    const retry = weather.querySelector("[data-weather-retry]");
    const refreshInterval = 15 * 60 * 1000;
    let refreshTimer;

    const apiUrl = new URL("https://api.open-meteo.com/v1/forecast");
    apiUrl.search = new URLSearchParams({
        latitude: "24.817",
        longitude: "93.936",
        current: "temperature_2m,relative_humidity_2m,weather_code,wind_speed_10m,is_day",
        timezone: "Asia/Kolkata",
        timeformat: "unixtime",
        temperature_unit: "celsius",
        wind_speed_unit: "kmh"
    });

    const conditions = new Map();
    for (const [codes, description, icon] of [
        [[1], "Mainly clear", "☀"],
        [[2], "Partly cloudy", "⛅"],
        [[3], "Overcast", "☁"],
        [[45, 48], "Fog", "≋"],
        [[51, 53, 55, 56, 57], "Drizzle", "☂"],
        [[61, 63, 65, 66, 67], "Rain", "☂"],
        [[71, 73, 75, 77, 85, 86], "Snow", "❄"],
        [[80, 81, 82], "Rain showers", "☂"],
        [[95, 96, 99], "Thunderstorms", "ϟ"]
    ]) {
        codes.forEach(code => conditions.set(code, [description, icon]));
    }

    const timeFormat = new Intl.DateTimeFormat("en-IN", {
        day: "numeric",
        month: "short",
        hour: "numeric",
        minute: "2-digit",
        timeZone: "Asia/Kolkata",
        timeZoneName: "short"
    });

    async function loadWeather() {
        window.clearTimeout(refreshTimer);
        retry.hidden = true;
        weather.dataset.weatherState = "loading";
        condition.textContent = "Loading conditions…";
        const controller = new AbortController();
        const timeout = window.setTimeout(() => controller.abort(), 8000);

        try {
            const response = await fetch(apiUrl, { signal: controller.signal });
            if (!response.ok) throw new Error("Weather request failed");
            const { current } = await response.json();
            if (!current || !Number.isFinite(current.temperature_2m) || !Number.isFinite(current.time)) {
                throw new Error("Current weather is missing");
            }

            const [description, icon] = current.weather_code === 0
                ? ["Clear", current.is_day === 0 ? "☾" : "☀"]
                : conditions.get(current.weather_code) ?? ["Conditions unavailable", "☁"];

            weatherIcon.textContent = current.weather_code === 1 && current.is_day === 0 ? "☾" : icon;
            temperature.textContent = Math.round(current.temperature_2m) + "°C";
            localTime.textContent = timeFormat.format(current.time * 1000);
            humidity.textContent = Number.isFinite(current.relative_humidity_2m) ? Math.round(current.relative_humidity_2m) + "%" : "—";
            wind.textContent = Number.isFinite(current.wind_speed_10m) ? Math.round(current.wind_speed_10m) + " km/h" : "—";
            weather.dataset.weatherState = "ready";
            condition.textContent = description;
        } catch {
            weatherIcon.textContent = "☁";
            temperature.textContent = "—";
            humidity.textContent = "—";
            wind.textContent = "—";
            condition.textContent = "Live weather unavailable";
            localTime.textContent = "Use the local forecast";
            weather.dataset.weatherState = "unavailable";
            retry.hidden = false;
        } finally {
            window.clearTimeout(timeout);
            refreshTimer = window.setTimeout(loadWeather, refreshInterval);
        }
    }

    retry.addEventListener("click", loadWeather);
    loadWeather();
}
