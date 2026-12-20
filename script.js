const API_URL = "https://jsonplaceholder.typicode.com/posts";

const form = document.getElementById("admissionForm");
const submitBtn = document.getElementById("submitBtn");
const resultBox = document.getElementById("result");
const resultMessage = document.getElementById("resultMessage");
const resultJson = document.getElementById("resultJson");

function showError(key, message) {
  document.getElementById("error-" + key).textContent = message;
  document.getElementById("field-" + key).classList.add("invalid");
}

function clearError(key) {
  document.getElementById("error-" + key).textContent = "";
  document.getElementById("field-" + key).classList.remove("invalid");
}

function getValues() {
  return {
    fullName: form.fullName.value.trim(),
    rollNumber: form.rollNumber.value.trim(),
    email: form.email.value.trim(),
    mobile: form.mobile.value.trim(),
    dob: form.dob.value,
    course: form.course.value,
    gender: (form.querySelector('input[name="gender"]:checked') || {}).value || "",
    interests: Array.from(form.querySelectorAll('input[name="interests"]:checked')).map(c => c.value),
    statement: form.statement.value.trim(),
    password: form.password.value,
    confirmPassword: form.confirmPassword.value,
    terms: form.terms.checked
  };
}

function isAtLeast16(dobString) {
  const dob = new Date(dobString);
  const cutoff = new Date();
  cutoff.setFullYear(cutoff.getFullYear() - 16);
  return dob <= cutoff;
}

const rules = {
  fullName(v) {
    if (v.fullName === "") return "Full name is required.";
    if (!/^[A-Za-z ]+$/.test(v.fullName)) return "Use letters and spaces only.";
    return "";
  },
  rollNumber(v) {
    if (v.rollNumber === "") return "Roll number is required.";
    if (!/^\d+$/.test(v.rollNumber)) return "Roll number must contain digits only.";
    return "";
  },
  email(v) {
    if (v.email === "") return "Email is required.";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.email)) return "Enter a valid email address.";
    return "";
  },
  mobile(v) {
    if (!/^\d+$/.test(v.mobile)) return "Mobile number must contain digits only.";
    if (v.mobile.length !== 11) return "Mobile number must be exactly 11 digits.";
    return "";
  },
  dob(v) {
    if (v.dob === "") return "Select your date of birth.";
    if (!isAtLeast16(v.dob)) return "You must be at least 16 years old.";
    return "";
  },
  course(v) {
    return v.course === "" ? "Please select a course." : "";
  },
  gender(v) {
    return v.gender === "" ? "Select a gender." : "";
  },
  interests(v) {
    return v.interests.length === 0 ? "Select at least one interest." : "";
  },
  statement(v) {
    if (v.statement === "") return "This field is required.";
    if (v.statement.length < 20) return "Write at least 20 characters.";
    return "";
  },
  password(v) {
    return v.password.length < 8 ? "Password must be at least 8 characters." : "";
  },
  confirmPassword(v) {
    return v.confirmPassword !== v.password ? "Passwords do not match." : "";
  },
  terms(v) {
    return v.terms ? "" : "You must accept the terms and conditions.";
  }
};

function validateField(key) {
  const message = rules[key](getValues());
  if (message) showError(key, message);
  else clearError(key);
  return message === "";
}

function validateAll() {
  let allValid = true;
  let firstInvalid = null;
  for (const key of Object.keys(rules)) {
    if (!validateField(key)) {
      allValid = false;
      if (!firstInvalid) firstInvalid = key;
    }
  }
  if (firstInvalid) {
    const el = document.getElementById("field-" + firstInvalid);
    el.scrollIntoView({ behavior: "smooth", block: "center" });
  }
  return allValid;
}

const watch = {
  fullName: ["fullName"], rollNumber: ["rollNumber"], email: ["email"],
  mobile: ["mobile"], dob: ["dob"], course: ["course"],
  statement: ["statement"], password: ["password", "confirmPassword"],
  confirmPassword: ["confirmPassword"], terms: ["terms"]
};
for (const [inputName, keys] of Object.entries(watch)) {
  const el = form.elements[inputName];
  const evt = (el.type === "checkbox" || el.tagName === "SELECT") ? "change" : "input";
  el.addEventListener(evt, () => {
    keys.forEach(k => {
      if (document.getElementById("field-" + k).classList.contains("invalid")) validateField(k);
    });
  });
}
form.querySelectorAll('input[name="gender"]').forEach(r =>
  r.addEventListener("change", () => validateField("gender")));
form.querySelectorAll('input[name="interests"]').forEach(c =>
  c.addEventListener("change", () => validateField("interests")));

function showResult(ok, message, data) {
  resultBox.hidden = false;
  resultBox.className = "result " + (ok ? "success" : "failure");
  resultMessage.textContent = message;
  resultJson.textContent = data ? JSON.stringify(data, null, 2) : "";
}

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  resultBox.hidden = true;

  if (!validateAll()) return;

  const values = getValues();
  delete values.confirmPassword;

  submitBtn.disabled = true;
  submitBtn.textContent = "Submitting...";

  try {
    const response = await fetch(API_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(values)
    });

    if (!response.ok) {
      throw new Error("Server responded with status " + response.status);
    }

    const data = await response.json();
    showResult(true,
      "Success! Form submitted (HTTP " + response.status + " " + (response.statusText || "Created") + ").",
      data);
  } catch (error) {
    showResult(false, "Submission failed: " + error.message);
  } finally {
    submitBtn.disabled = false;
    submitBtn.textContent = "Submit";
  }
});

form.addEventListener("reset", () => {
  Object.keys(rules).forEach(clearError);
  resultBox.hidden = true;
  resultJson.textContent = "";
  resultMessage.textContent = "";
});