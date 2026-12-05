
// FileSure CIN & LLPIN Checker

const input = document.getElementById("numberInput");
const validateBtn = document.getElementById("validateBtn");
const clearBtn = document.getElementById("clearBtn");
const downloadBtn = document.getElementById("downloadBtn");

const resultsSection = document.getElementById("resultsSection");
const resultsBody = document.getElementById("resultsBody");

let latestResults = [];

// 1. State code information
const states = {
  AN: "Andaman and Nicobar Islands",
  AP: "Andhra Pradesh",
  AR: "Arunachal Pradesh",
  AS: "Assam",
  BR: "Bihar",
  CH: "Chandigarh",
  CT: "Chhattisgarh",
  DD: "Daman and Diu",
  DL: "Delhi",
  DN: "Dadra and Nagar Haveli",
  GA: "Goa",
  GJ: "Gujarat",
  HR: "Haryana",
  HP: "Himachal Pradesh",
  JK: "Jammu and Kashmir",
  JH: "Jharkhand",
  KA: "Karnataka",
  KL: "Kerala",
  LD: "Lakshadweep",
  MP: "Madhya Pradesh",
  MH: "Maharashtra",
  MN: "Manipur",
  ML: "Meghalaya",
  MZ: "Mizoram",
  NL: "Nagaland",
  OR: "Odisha",
  PY: "Puducherry",
  PB: "Punjab",
  RJ: "Rajasthan",
  SK: "Sikkim",
  TN: "Tamil Nadu",
  TG: "Telangana",
  TR: "Tripura",
  UP: "Uttar Pradesh",
  UR: "Uttarakhand",
  WB: "West Bengal"
};

// 2. Company type information
const companyTypes = {
  PLC: "Public Limited Company",
  PTC: "Private Limited Company",
  OPC: "One Person Company",
  GOI: "Union Government Company",
  SGC: "State Government Company",
  FLC: "Foreign Public Company",
  FTC: "Foreign Private Company",
  NPL: "Section 8 / Not-for-Profit Company",
  GAP: "Guarantee and Association - Public",
  GAT: "Guarantee and Association - Private",
  ULL: "Unlimited Liability - Public",
  ULT: "Unlimited Liability - Private"
};

// 3. Update the number of input lines
input.addEventListener("input", () => {
  const lines = input.value
    .split(/\r?\n/)
    .filter(line => line.trim() !== "");

  document.getElementById("lineCount").textContent =
    `${lines.length} entries`;
});

// 4. Main validation function
function validateNumber(value) {

  const number = value.trim().toUpperCase();

  // Empty input
  if (!number) {
    return {
      number,
      type: "Unknown",
      valid: false,
      listing: "—",
      state: "—",
      year: "—",
      companyType: "—",
      details: "Input is empty"
    };
  }

  // Check LLPIN
  if (/^[A-Z]{3}-\d{4}$/.test(number)) {
    return {
      number,
      type: "LLPIN",
      valid: true,
      listing: "Not applicable",
      state: "Not encoded",
      year: "Not encoded",
      companyType: "Limited Liability Partnership",
      details: "Valid LLPIN format only; MCA existence not verified"
    };
  }

  // Possible LLPIN with incorrect format
  if (number.includes("-") || /^[A-Z]{3}\d{4}$/.test(number)) {
    return {
      number,
      type: "LLPIN",
      valid: false,
      listing: "—",
      state: "—",
      year: "—",
      companyType: "—",
      details: "Invalid LLPIN. Expected 3 uppercase letters, hyphen and 4 digits."
    };
  }

  // Check CIN length
  if (number.length !== 21) {
    return {
      number,
      type: "Unknown",
      valid: false,
      listing: "—",
      state: "—",
      year: "—",
      companyType: "—",
      details: `Incorrect length: ${number.length} characters. CIN must have 21 characters.`
    };
  }

  // Divide CIN into six parts
  const listingCode = number.substring(0, 1);
  const industryCode = number.substring(1, 6);
  const stateCode = number.substring(6, 8);
  const yearCode = number.substring(8, 12);
  const typeCode = number.substring(12, 15);
  const registrationNumber = number.substring(15, 21);

  const errors = [];

  // Validate listing code
  if (!["L", "U"].includes(listingCode)) {
    errors.push("First character must be L or U");
  }

  // Validate industry code
  if (!/^\d{5}$/.test(industryCode)) {
    errors.push("Industry code must contain 5 digits");
  }

  // Validate state code
  if (!/^[A-Z]{2}$/.test(stateCode)) {
    errors.push("State code must contain 2 letters");
  } else if (!states[stateCode]) {
    errors.push(`Unknown state code: ${stateCode}`);
  }

  // Validate year
  const currentYear = new Date().getFullYear();

  if (!/^\d{4}$/.test(yearCode)) {
    errors.push("Year must contain 4 digits");
  } else if (
    Number(yearCode) < 1850 ||
    Number(yearCode) > currentYear
  ) {
    errors.push("Incorporation year is outside the accepted range");
  }

  // Validate company type
  if (!/^[A-Z]{3}$/.test(typeCode)) {
    errors.push("Company type must contain 3 letters");
  } else if (!companyTypes[typeCode]) {
    errors.push(`Unknown company type code: ${typeCode}`);
  }

  // Validate registration number
  if (!/^\d{6}$/.test(registrationNumber)) {
    errors.push("Registration number must contain 6 digits");
  }

  const valid = errors.length === 0;

  return {
    number,
    type: "CIN",
    valid,
    listing: valid
      ? listingCode === "L" ? "Listed" : "Unlisted"
      : "—",
    state: valid ? states[stateCode] : "—",
    year: valid ? yearCode : "—",
    companyType: valid ? companyTypes[typeCode] : "—",
    details: valid
      ? "Valid CIN format only; MCA existence not verified"
      : errors.join("; ")
  };
}

// 5. Display validation results
function displayResults(results) {

  latestResults = results;

  resultsBody.innerHTML = "";

  results.forEach(result => {

    const row = document.createElement("tr");

    const values = [
      result.number || "—",
      result.type,
      result.valid ? "Valid format" : "Invalid",
      result.listing,
      result.state,
      result.year,
      result.companyType,
      result.details
    ];

    values.forEach((value, index) => {

      const cell = document.createElement("td");

      if (index === 2) {

        const badge = document.createElement("span");

        badge.className = result.valid
          ? "status valid"
          : "status invalid";

        badge.textContent = value;
        cell.appendChild(badge);

      } else {

        cell.textContent = value;

      }

      row.appendChild(cell);
    });

    resultsBody.appendChild(row);
  });

  const validCount = results.filter(r => r.valid).length;
  const invalidCount = results.length - validCount;

  document.getElementById("totalCount").textContent =
    results.length;

  document.getElementById("validCount").textContent =
    validCount;

  document.getElementById("invalidCount").textContent =
    invalidCount;

  document.getElementById("summaryText").textContent =
    `${validCount} valid formats and ${invalidCount} invalid entries`;

  resultsSection.hidden = false;
}

// 6. Validate button
validateBtn.addEventListener("click", () => {

  const lines = input.value
    .split(/\r?\n/)
    .map(line => line.trim())
    .filter(line => line !== "");

  if (lines.length === 0) {
    displayResults([{
      number: "",
      type: "Unknown",
      valid: false,
      listing: "—",
      state: "—",
      year: "—",
      companyType: "—",
      details: "Please enter at least one identification number."
    }]);

    return;
  }

  const results = lines.map(validateNumber);

  displayResults(results);
});

// 7. Clear all inputs
clearBtn.addEventListener("click", () => {

  input.value = "";
  latestResults = [];
  resultsBody.innerHTML = "";
  resultsSection.hidden = true;

  document.getElementById("lineCount").textContent =
    "0 entries";
});

// 8. Download CSV
downloadBtn.addEventListener("click", () => {

  if (latestResults.length === 0) return;

  const headers = [
    "Identification Number",
    "Type",
    "Valid Format",
    "Listing",
    "State",
    "Year",
    "Company Type",
    "Details"
  ];

  const rows = latestResults.map(r => [
    r.number,
    r.type,
    r.valid ? "Valid" : "Invalid",
    r.listing,
    r.state,
    r.year,
    r.companyType,
    r.details
  ]);

  function escapeCSV(value) {
    const text = String(value ?? "");
    return `"${text.replace(/"/g, '""')}"`;
  }

  const csv = [headers, ...rows]
    .map(row => row.map(escapeCSV).join(","))
    .join("\r\n");

  const blob = new Blob(
    ["\uFEFF" + csv],
    { type: "text/csv;charset=utf-8;" }
  );

  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");

  link.href = url;
  link.download = "filesure-validation-results.csv";
  link.click();

  URL.revokeObjectURL(url);
});
