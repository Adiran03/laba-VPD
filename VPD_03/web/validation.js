"use strict";

const groupPattern = /^М3О-\d{3}БВ-\d{2}$/u;
const phonePattern = /^\+7 \(\d{3}\) \d{3}-\d{2}-\d{2}$/;
const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const datePattern = /^\d{4}-\d{2}-\d{2}$/;
const uriPattern = /^(?<scheme>https?):\/\/(?<host>[^:/?#@\s]+)(?::(?<port>\d+))?(?<path>\/[^?#]*)?(?:\?(?<query>[^#]*))?(?:#(?<fragment>.*))?$/i;
const sampleGroup = "М3О-304БВ-26";
const sampleUri = "https://example.org:8443/api/v1/student-profile?id=304&group=%D0%9C3%D0%9E-304%D0%91%D0%92-26#results";

function dateProblem(value) {
  if (!datePattern.test(value))
    return "Введите дату в формате YYYY-MM-DD.";
  const date = new Date(value + "T00:00:00Z");
  if (value.startsWith("0000") || Number.isNaN(date.getTime()) || date.toISOString().slice(0, 10) !== value)
    return "Формат верный, но такой календарной даты нет.";
  return "";
}

function parseWebUrl(value) {
  if (!/^https?:\/\//i.test(value) || /\s/u.test(value) || /%(?![0-9a-f]{2})/i.test(value))
    return null;
  try {
    const url = new URL(value);
    return url.hostname ? url : null;
  } catch {
    return null;
  }
}

function describeUri(value, url) {
  const match = uriPattern.exec(value);
  const fields = {
    "Схема": url.protocol.slice(0, -1),
    "Хост": url.hostname,
    "Порт": url.port,
    "Путь": url.pathname,
    "Запрос": url.search.slice(1),
    "Фрагмент": url.hash.slice(1),
  };
  const lines = ["Регулярное выражение"];
  if (match) {
    const labels = Object.keys(fields);
    const parts = ["scheme", "host", "port", "path", "query", "fragment"];
    parts.forEach((name, index) => lines.push(labels[index] + ": " + (match.groups[name] || "—")));
  } else {
    lines.push("Введённый URL выходит за рамки учебного шаблона.");
  }
  lines.push("", "Парсер URL");
  for (const [label, part] of Object.entries(fields))
    lines.push(label + ": " + (part || "—"));
  for (const [key, val] of url.searchParams)
    lines.push(key + " = " + val);
  return lines.join("\n");
}

function startForm() {
  const form = document.getElementById("student-form");
  const status = document.getElementById("form-status");
  const result = document.getElementById("uri-result");
  const components = document.getElementById("uri-components");
  const encoded = encodeURIComponent(sampleGroup);
  document.getElementById("percent-demo").textContent =
    [sampleGroup, encoded, decodeURIComponent(encoded)].join("\n");

  const valid = {
    fullName: "Иванов Иван Иванович", group: sampleGroup, phone: "+7 (999) 123-45-67",
    email: "student@example.org", date: "2024-02-29", uri: sampleUri,
  };
  const invalid = {
    ...valid, group: "M3O-304БВ-26", phone: "89991234567", email: "student@",
    date: "2026-02-31", uri: "https://example.org:99999/",
  };

  function setError(input, message) {
    input.setAttribute("aria-invalid", String(Boolean(message)));
    document.getElementById(input.name + "-error").textContent = message;
  }

  function loadExample(example) {
    for (const [name, value] of Object.entries(example)) {
      const field = form.elements.namedItem(name);
      field.value = value;
      setError(field, "");
    }
    status.textContent = "";
    result.hidden = true;
  }

  document.getElementById("valid-example").addEventListener("click", () => loadExample(valid));
  document.getElementById("invalid-example").addEventListener("click", () => loadExample(invalid));
  form.addEventListener("input", (event) => {
    if (event.target instanceof HTMLInputElement)
      setError(event.target, "");
    status.textContent = "";
    result.hidden = true;
  });

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const data = Object.fromEntries(new FormData(form));
    const uri = parseWebUrl(data.uri);
    const errors = {
      fullName: data.fullName.trim() ? "" : "Введите ФИО.",
      group: groupPattern.test(data.group) ? "" : "Образец: М3О-304БВ-26. М и О кириллические.",
      phone: phonePattern.test(data.phone) ? "" : "Используйте формат +7 (999) 123-45-67.",
      email: emailPattern.test(data.email) ? "" : "Образец: student@example.org.",
      date: dateProblem(data.date),
      uri: uri ? "" : "Введите абсолютный HTTP(S)-адрес с допустимым портом.",
    };

    for (const [name, message] of Object.entries(errors))
      setError(form.elements.namedItem(name), message);

    const firstInvalid = Object.keys(errors).find((name) => errors[name]);
    result.hidden = Boolean(firstInvalid);
    status.textContent = firstInvalid ? "Исправьте выделенные поля." : "Все поля прошли проверку.";
    if (firstInvalid)
      form.elements.namedItem(firstInvalid).focus();
    else
      components.textContent = describeUri(data.uri, uri);
  });
}

if (typeof document !== "undefined")
  startForm();
if (typeof module !== "undefined")
  module.exports = { groupPattern, phonePattern, emailPattern, datePattern, dateProblem, parseWebUrl, describeUri, sampleGroup, sampleUri };
