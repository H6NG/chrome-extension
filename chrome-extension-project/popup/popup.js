
function waitfor(duration){

    return new Promise(resolve => setTimeout(resolve, duration));

}

const PANELS = ['main-links', 'otherlinks-panel', 'settings-panel', 'search-panel', 'quick_notes', 'report_issues'];

// Shows one screen of the popup and hides every other one.
function showPanel(id) {

    PANELS.forEach(panel => {
        document.getElementById(panel).hidden = panel !== id;
    });

    // ✎ only makes sense on the two link screens
    document.getElementById('edit-links-btn').hidden = !(id in LINK_PANELS);

    fitPopupWidth();
}

// Only resolves for the published build: an unpacked (dev mode) copy gets a different id.
const STORE_URL = `https://chromewebstore.google.com/detail/${chrome.runtime.id}/reviews`;

const DEFAULT_SETTINGS = {
    language: "en",
    faculty: "general",
    program: "general",
    campus: "vancouver",
    darkMode: false
};

// Old versions saved the option text ("French", "Okanagan"...), so only accept values that exist.
function setSelect(id, value) {

    const select = document.getElementById(id);

    if ([...select.options].some(option => option.value === value)) {
        select.value = value;
    }
}

// Program choices depend on the faculty (Applied Science -> Computer Engineering, Civil...).
// Every program belongs to one faculty, so the list starts back at General.
function fillProgramOptions(faculty) {

    const select = document.getElementById('program');

    select.innerHTML = '';
    select.append(new Option(t('allGeneral'), 'general'));

    programsOf(faculty)
        .map(key => [key, t(key)])
        .sort((a, b) => a[1].localeCompare(b[1], currentLang))
        .forEach(([key, label]) => select.append(new Option(label, key)));

    select.disabled = select.options.length === 1;
}

function fillSettingsForm(settings) {

    setSelect('language', settings.language);
    setSelect('faculty', settings.faculty);
    fillProgramOptions(settings.faculty);
    setSelect('program', settings.program);
    setSelect('campus', settings.campus);
    document.getElementById('darkMode').checked = !!settings.darkMode;
}

function applySettings(settings) {

    applyLanguage(settings.language);
    applyCampus(settings.campus);
    applyFaculty(settings.faculty);
    applyProgram(settings.faculty, settings.program);
    applyCoop(settings.faculty);
    updateColumnBottoms();
    document.body.classList.toggle('dark', !!settings.darkMode);
}

document.addEventListener('DOMContentLoaded', function() {

    const searchInput = document.getElementById('searchInput');

    initCustomize();

    // button id -> screen it opens
    const navigation = {
        'searchbar': 'search-panel',
        'otherlinks-btn': 'otherlinks-panel',
        'settings-btn': 'settings-panel',
        'notetaker': 'quick_notes',
        'report_issue_button': 'report_issues'
    };

    Object.entries(navigation).forEach(([buttonId, panel]) => {

        document.getElementById(buttonId).addEventListener('click', function(e) {
            e.preventDefault();
            showPanel(panel);
        });
    });

    document.querySelectorAll('.back-to-main').forEach(button => {
        button.addEventListener('click', (e) => {
            e.preventDefault();
            showPanel('main-links');
        });
    });

    document.querySelectorAll('.back-to-other').forEach(button => {
        button.addEventListener('click', (e) => {
            e.preventDefault();
            showPanel('otherlinks-panel');
        });
    });

    document.getElementById('searchbar').addEventListener('click', () => {
        searchInput.focus();
    });

    document.getElementById('rateUBCChromeExtension').addEventListener('click', function(e) {
        e.preventDefault();
        chrome.tabs.create({ url: STORE_URL });
    });


    //we load on startup
    chrome.storage.local.get(DEFAULT_SETTINGS, function(settings) {
        fillSettingsForm(settings);
        applySettings(settings);
    });

    // Reopening settings drops any change that wasn't saved with Done.
    document.getElementById('settings-btn').addEventListener('click', function() {
        chrome.storage.local.get(DEFAULT_SETTINGS, fillSettingsForm);
    });

    document.getElementById('faculty').addEventListener('change', function() {
        fillProgramOptions(this.value);
    });

    document.getElementById('settings-done-btn').addEventListener('click', function() {

        const settings = {
            language: document.getElementById('language').value,
            faculty: document.getElementById('faculty').value,
            program: document.getElementById('program').value,
            campus: document.getElementById('campus').value,
            darkMode: document.getElementById('darkMode').checked
        };

        chrome.storage.local.set(settings, function() {
            applySettings(settings);
            showPanel('main-links');
        });
    });


    const warning = document.getElementById("warning");

    chrome.storage.local.get(["ubcDisclaimerAccepted"], (result) => {
        warning.hidden = !!result.ubcDisclaimerAccepted;
    });

    document.getElementById("understood-button").addEventListener("click", () => {

        chrome.storage.local.set({ ubcDisclaimerAccepted: true }, () => {
            warning.hidden = true;
        });
    })


    const text_area = document.getElementById("text_area");
    const savedLabel = document.getElementById("isSaved");

    document.getElementById("notetaker").addEventListener("click", function () {

        savedLabel.textContent = "";

        chrome.storage.local.get("quickNote", (result) => {
            text_area.value = result.quickNote || "";
        });

    })

    // Saved as typed (even empty), otherwise a cleared note comes back next time.
    text_area.addEventListener("input", () => {

        chrome.storage.local.set({ quickNote: text_area.value }, () => {

            savedLabel.textContent = t("saved");

        });

    })


    const messageInput = document.getElementById("reportMessage");
    const charCount = document.getElementById("charCount");

    messageInput.addEventListener("input", () => {
        charCount.textContent = `${messageInput.value.length} / 200`;
    });

    const send_report_button = document.getElementById("send-btn");
    const email_report = document.getElementById("email_report");
    const subject_report = document.getElementById("subject_report");
    const message_report = document.getElementById("reportMessage");

    send_report_button.addEventListener('click', async function(e) {

        e.preventDefault();

        let hasError = false;

        email_report.style.borderColor = "";
        subject_report.style.borderColor = "";
        message_report.style.borderColor = "";

        const email_value = email_report.value.trim();
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
        if(!emailRegex.test(email_value)){
            email_report.style.borderColor = "red";
            email_report.value = "";
            email_report.placeholder = t("invalidEmail");
            hasError = true;
        }
        if(!subject_report.value.trim()){
            subject_report.style.borderColor = "red";
            subject_report.placeholder = t("missingSubject");
            hasError = true;
        }
        if(!message_report.value.trim()){

            message_report.style.borderColor = "red";
            message_report.placeholder = t("missingMessage");
            hasError = true;

        }
        if(hasError) return;

        // Render's free tier can take close to a minute to wake up.
        const controller = new AbortController();
        const timeout = setTimeout(() => controller.abort(), 60000);
        let succeeded = false;

        try {
            send_report_button.disabled = true;
            send_report_button.textContent = t("sending");

            const response = await fetch("https://ubcece.onrender.com/report", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({
                    email: email_value,
                    subject: subject_report.value,
                    message: message_report.value,
                }),
                signal: controller.signal,
            });

            const data = await response.json().catch(() => ({}));

            if (!response.ok) {
                throw new Error(data.error || "failed to send report");
            }

            succeeded = true;
            send_report_button.textContent = t("sent");
            send_report_button.style.backgroundColor = "green";

            email_report.value = "";
            subject_report.value = "";
            message_report.value = "";
            charCount.textContent = "0 / 200";

        } catch (err) {

            console.error(err);
            send_report_button.textContent = t("failed");
            send_report_button.style.backgroundColor = "red";

        } finally {

            clearTimeout(timeout);

            // keep "Sent" / "Failed" visible for a moment before resetting
            await waitfor(succeeded ? 6000 : 3000);

            send_report_button.disabled = false;
            send_report_button.style.backgroundColor = "";
            send_report_button.textContent = t("send");
        }

    })

});
