
// Every external link of the popup, keyed by its i18n label key.
// "ok" is used instead of "url" when the campus setting is Okanagan.

const LINKS = {

    ubcCard: { url: "https://ubccard.ubc.ca/" },
    downloadApp: { url: "https://www.download.ubc.ca" },
    coursePlanner: { url: "https://www.ubcplanner.com/" },
    courseFinder: { url: "https://www.ubcfinder.com/" },
    subreddit: { url: "https://www.reddit.com/r/UBC/" },
    discord: { url: "https://discord.gg/YhUHKKP" },

    homepage: { url: "https://www.ubc.ca/", ok: "https://ok.ubc.ca/" },
    ssc: { url: "https://students.ubc.ca/", ok: "https://students.ok.ubc.ca/" },
    workday: { url: "https://wd10.myworkday.com/wday/authgwy/ubc/login-saml2.htmld" },
    canvas: { url: "https://canvas.ubc.ca/" },
    library: { url: "https://www.library.ubc.ca/", ok: "https://library.ok.ubc.ca/" },
    map: { url: "https://www.maps.ubc.ca/", ok: "https://maps.ok.ubc.ca/" },
    housing: { url: "https://vancouver.housing.ubc.ca/", ok: "https://okanagan.housing.ubc.ca/" },
    bookstore: { url: "https://bookstore.ubc.ca/" },
    mealPlan: { url: "https://food.ubc.ca/meal-plans/residence-meal-plan-all-access-dining/", ok: "https://food.ok.ubc.ca/" },
    wiki: { url: "https://ubcwiki.ca/" },

    membership: { url: "https://recreation.ubc.ca/fitness/memberships/", ok: "https://recreation.ok.ubc.ca/" },
    workLearn: { url: "https://students.ubc.ca/career/work-learn-program/", ok: "https://students.ok.ubc.ca/career-experience/get-experience/work-study/" },
    jobPostings: { url: "https://students.ubc.ca/career/co-op/", ok: "https://students.ok.ubc.ca/career-experience/get-experience/co-op/" },
    calendar: { url: "https://www.calendar.ubc.ca/vancouver/", ok: "https://okanagan.calendar.ubc.ca/" },
    myAccount: { url: "https://www.myaccount.ubc.ca/" },
    news: { url: "https://news.ubc.ca/", ok: "https://news.ok.ubc.ca/" },
    upass: { url: "https://upassbc.translink.ca/" },
    piazza: { url: "https://piazza.com/" },
    prairieLearn: { url: "https://us.prairielearn.com/" },
    lockedIn: { url: "https://www.youtube.com/watch?v=dQw4w9WgXcQ&list=RDdQw4w9WgXcQ&start_radio=1" },

    foodMenu: { url: "https://ubc.nutrislice.com/menu", ok: "https://ubco.nutrislice.com/menu" },
    courseReserves: { url: "https://courses.library.ubc.ca/" },
    grades: { url: "https://students.ubc.ca/enrolment/courses/grades/" },
    careerPortal: { url: "https://ubc-csm.symplicity.com/students/app/home" },
    campusTours: { url: "https://you.ubc.ca/tours-events/campus-tours/", ok: "https://ok.ubc.ca/about/maps-directions-tours/" },

    coopEngineering: { url: "https://pdportal.apsc.ubc.ca/students/student-login.htm" },
    coopScience: { url: "https://scope.sciencecoop.ubc.ca/students/cwl-current-student-login.htm" },
    coopArts: { url: "https://arts-ubc-csm.symplicity.com/students/index.php" },
    coopSauder: { url: "https://sauder-ubc.12twenty.com/" },
    coopForestry: { url: "https://hub.forestrycoop.ubc.ca/" },
}

// Co-op portal -> Faculty settings that use it (Land and Food Systems co-op is run by Science Co-op).
// Vancouver only: Okanagan co-op is central and already behind "Job Postings".
const COOP_FACULTIES = {
    coopEngineering: ["apsc"],
    coopScience: ["science", "lfs"],
    coopArts: ["arts"],
    coopSauder: ["business"],
    coopForestry: ["forestry"],
}

// Faculty setting value -> faculty website. Faculties that only exist in Vancouver have no "ok".
const FACULTY_LINKS = {
    apsc: { url: "https://apsc.ubc.ca/", ok: "https://engineering.ok.ubc.ca/" },
    arts: { url: "https://www.arts.ubc.ca/", ok: "https://fass.ok.ubc.ca/" },
    law: { url: "https://allard.ubc.ca/" },
    business: { url: "https://www.sauder.ubc.ca/", ok: "https://management.ok.ubc.ca/" },
    dentistry: { url: "https://www.dentistry.ubc.ca/" },
    education: { url: "https://educ.ubc.ca/", ok: "https://education.ok.ubc.ca/" },
    forestry: { url: "https://forestry.ubc.ca/" },
    grad: { url: "https://www.grad.ubc.ca/", ok: "https://gradstudies.ok.ubc.ca/" },
    lfs: { url: "https://www.landfood.ubc.ca/" },
    medicine: { url: "https://www.med.ubc.ca/" },
    pharm: { url: "https://pharmsci.ubc.ca/" },
    science: { url: "https://science.ubc.ca/", ok: "https://science.ok.ubc.ca/" },
}

// Program setting value (also its i18n label key) -> department / program website and the Faculty it belongs to.
// Programs without "ok" aren't offered at UBC Okanagan, so My Program is hidden there.
const UBCO_ENGINEERING = "https://engineering.ok.ubc.ca/";
const UBCO_CMPS = "https://cmps.ok.ubc.ca/";
const UBCO_EPP = "https://epp.ok.ubc.ca/";

const PROGRAMS = {
    progArchitecture: { faculty: "apsc", url: "https://sala.ubc.ca/" },
    progBiomedicalEng: { faculty: "apsc", url: "https://sbme.ubc.ca/" },
    progChemicalEng: { faculty: "apsc", url: "https://chbe.ubc.ca/" },
    progCivilEng: { faculty: "apsc", url: "https://civil.ubc.ca/", ok: UBCO_ENGINEERING },
    progComputerEng: { faculty: "apsc", url: "https://ece.ubc.ca/", ok: UBCO_ENGINEERING },
    progElectricalEng: { faculty: "apsc", url: "https://ece.ubc.ca/", ok: UBCO_ENGINEERING },
    progEngPhysics: { faculty: "apsc", url: "https://www.engphys.ubc.ca/" },
    progEnvironmentalEng: { faculty: "apsc", url: "https://environmental.engineering.ubc.ca/" },
    progGeologicalEng: { faculty: "apsc", url: "https://www.eoas.ubc.ca/undergrads/degrees/geological-engineering" },
    progManufacturingEng: { faculty: "apsc", url: "https://manufacturing.engineering.ubc.ca/", ok: UBCO_ENGINEERING },
    progMaterialsEng: { faculty: "apsc", url: "https://mtrl.ubc.ca/" },
    progMechanicalEng: { faculty: "apsc", url: "https://mech.ubc.ca/", ok: UBCO_ENGINEERING },
    progMiningEng: { faculty: "apsc", url: "https://mining.ubc.ca/" },
    progNursing: { faculty: "apsc", url: "https://macisaacnursing.ubc.ca/", ok: "https://nursing.ok.ubc.ca/" },

    progAnthropology: { faculty: "arts", url: "https://anth.ubc.ca/" },
    progArtHistory: { faculty: "arts", url: "https://ahva.ubc.ca/" },
    progEconomics: { faculty: "arts", url: "https://economics.ubc.ca/", ok: UBCO_EPP },
    progEnglish: { faculty: "arts", url: "https://english.ubc.ca/" },
    progGeography: { faculty: "arts", url: "https://geog.ubc.ca/" },
    progHistory: { faculty: "arts", url: "https://history.ubc.ca/" },
    progLinguistics: { faculty: "arts", url: "https://linguistics.ubc.ca/" },
    progMusic: { faculty: "arts", url: "https://music.ubc.ca/" },
    progPhilosophy: { faculty: "arts", url: "https://philosophy.ubc.ca/", ok: UBCO_EPP },
    progPoliticalScience: { faculty: "arts", url: "https://politics.ubc.ca/", ok: UBCO_EPP },
    progPsychology: { faculty: "arts", url: "https://psych.ubc.ca/", ok: "https://psych.ok.ubc.ca/" },
    progSocialWork: { faculty: "arts", url: "https://socialwork.ubc.ca/", ok: "https://socialwork.ok.ubc.ca/" },
    progSociology: { faculty: "arts", url: "https://sociology.ubc.ca/" },
    progTheatreFilm: { faculty: "arts", url: "https://theatrefilm.ubc.ca/" },

    progBiochemistry: { faculty: "science", url: "https://biochem.ubc.ca/" },
    progBiology: { faculty: "science", url: "https://www.biology.ubc.ca/", ok: "https://biology.ok.ubc.ca/" },
    progChemistry: { faculty: "science", url: "https://www.chem.ubc.ca/", ok: "https://chemistry.ok.ubc.ca/" },
    progComputerScience: { faculty: "science", url: "https://www.cs.ubc.ca/", ok: "https://cs.ok.ubc.ca/" },
    progEarthOcean: { faculty: "science", url: "https://www.eoas.ubc.ca/", ok: "https://eesc.ok.ubc.ca/" },
    progMathematics: { faculty: "science", url: "https://www.math.ubc.ca/", ok: UBCO_CMPS },
    progMicrobiology: { faculty: "science", url: "https://mbim.ubc.ca/" },
    progPhysics: { faculty: "science", url: "https://phas.ubc.ca/", ok: UBCO_CMPS },
    progStatistics: { faculty: "science", url: "https://www.stat.ubc.ca/", ok: UBCO_CMPS },

    progKinesiology: { faculty: "education", url: "https://kin.educ.ubc.ca/", ok: "https://hes.ok.ubc.ca/" },
    progTeacherEd: { faculty: "education", url: "https://teach.educ.ubc.ca/" },

    progConservation: { faculty: "forestry", url: "https://forestry.ubc.ca/future-students/undergraduate/bsc-in-natural-resources/conservation/" },
    progForestSciences: { faculty: "forestry", url: "https://forestry.ubc.ca/future-students/undergraduate/bsc-in-natural-resources/forest-sciences/" },
    progForestManagement: { faculty: "forestry", url: "https://forestry.ubc.ca/future-students/undergraduate/bsc-in-natural-resources/forest-management/" },
    progWoodProducts: { faculty: "forestry", url: "https://forestry.ubc.ca/future-students/undergraduate/bsc-in-natural-resources/wood-products/" },
    progUrbanForestry: { faculty: "forestry", url: "https://forestry.ubc.ca/future-students/undergraduate/urban-forestry/" },

    progAppliedBiology: { faculty: "lfs", url: "https://www.landfood.ubc.ca/future/future-undergraduate/applied-biology/" },
    progFoodEconomics: { faculty: "lfs", url: "https://www.landfood.ubc.ca/future/future-undergraduate/food-and-resource-economics/" },
    progFoodNutrition: { faculty: "lfs", url: "https://www.landfood.ubc.ca/future/future-undergraduate/food-nutrition-and-health/" },
    progGlobalResource: { faculty: "lfs", url: "https://www.landfood.ubc.ca/future/future-undergraduate/global-resource-systems/" },
}

let currentCampus = "vancouver";

function programsOf(faculty) {
    return Object.keys(PROGRAMS).filter(key => PROGRAMS[key].faculty === faculty);
}

function linkFor(entry) {

    if (!entry) return null;

    return (currentCampus === "okanagan" && entry.ok) || entry.url;
}

// Points every <a data-link="key"> at the right url for the campus.
function applyCampus(campus) {

    currentCampus = campus || "vancouver";

    document.querySelectorAll("[data-link]").forEach(a => {

        const url = linkFor(LINKS[a.dataset.link]);

        if (url) {
            a.href = url;
            a.target = "_blank";
        }
    });
}

function applyFaculty(faculty) {

    const myFaculty = document.getElementById("myFaculty");
    const url = linkFor(FACULTY_LINKS[faculty]);

    myFaculty.hidden = !url;
    if (url) myFaculty.href = url;
}

// Only shown when the program belongs to the chosen faculty and exists on the chosen campus.
function applyProgram(faculty, program) {

    const myProgram = document.getElementById("myProgram");
    const entry = PROGRAMS[program];
    const url = entry?.faculty === faculty && (currentCampus === "okanagan" ? entry.ok : entry.url);

    myProgram.hidden = !url;
    if (url) myProgram.href = url;
}

// No faculty chosen -> every co-op portal; otherwise only that faculty's (possibly none).
function applyCoop(faculty) {

    const showAll = !FACULTY_LINKS[faculty];
    let shown = 0;

    document.querySelectorAll("[data-coop]").forEach(a => {

        a.hidden = currentCampus === "okanagan" || !(showAll || COOP_FACULTIES[a.dataset.link].includes(faculty));
        if (!a.hidden) shown++;
    });

    document.getElementById("coopHeading").hidden = shown === 0;
}
