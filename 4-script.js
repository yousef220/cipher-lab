/* =============================================================
   Cipher Lab - script.js
   1. Small helpers
   2. Caesar cipher
   3. Atbash cipher
   4. Base64
   5. The step list
   6. The buttons on the lab page
   7. The three boxes on the compare page
   8. Start the page
   ============================================================= */

/* ---------- 1. Small helpers ---------- */

function byId(id) {
    return document.getElementById(id);
}

/* Turns any text into safe HTML, so a message that contains < or & can never
   break the page when we print it back. */
function escapeHtml(text) {
    var safe = text.replace(/&/g, "&amp;");
    safe = safe.replace(/</g, "&lt;");
    safe = safe.replace(/>/g, "&gt;");
    safe = safe.replace(/"/g, "&quot;");
    return safe;
}

/* Two hex digits, used to show bytes as 4D 61 6E instead of raw numbers. */
function toHex(byte) {
    var hex = byte.toString(16).toUpperCase();
    if (hex.length < 2) {
        hex = "0" + hex;
    }
    return hex;
}

/* ---------- 2. Caesar cipher ---------- */

/* One letter moves "shift" steps forward in the alphabet and wraps around:
   Z with a shift of 1 becomes A. Anything that is not a letter is copied. */
function shiftLetter(letter, shift) {
    var code = letter.charCodeAt(0);

    if (code >= 65 && code <= 90) {
        return String.fromCharCode(((code - 65 + shift) % 26 + 26) % 26 + 65);
    }
    if (code >= 97 && code <= 122) {
        return String.fromCharCode(((code - 97 + shift) % 26 + 26) % 26 + 97);
    }

    return letter;
}

function caesar(text, shift) {
    var result = "";
    var i = 0;

    while (i < text.length) {
        result = result + shiftLetter(text.charAt(i), shift);
        i = i + 1;
    }

    return result;
}

/* ---------- 3. Atbash cipher ---------- */

/* Atbash is a mirror: A becomes Z, B becomes Y, C becomes X, and so on.
   The same function encrypts and decrypts, because the mirror runs both ways. */
function atbashLetter(letter) {
    var code = letter.charCodeAt(0);

    if (code >= 65 && code <= 90) {
        return String.fromCharCode(90 - (code - 65));
    }
    if (code >= 97 && code <= 122) {
        return String.fromCharCode(122 - (code - 97));
    }

    return letter;
}

function atbash(text) {
    var result = "";
    var i = 0;

    while (i < text.length) {
        result = result + atbashLetter(text.charAt(i));
        i = i + 1;
    }

    return result;
}

/* ---------- 4. Base64 ---------- */

var BASE64_CHARS = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";

/* Text is stored as bytes. TextEncoder turns a string into UTF-8 bytes, so
   Arabic letters and emoji get the same treatment as plain English. */
function textToBytes(text) {
    return new TextEncoder().encode(text);
}

function bytesToText(bytes) {
    return new TextDecoder().decode(bytes);
}

/* Three bytes are 24 bits. Base64 cuts those 24 bits into four pieces of
   6 bits, and every 6-bit piece is one character of the BASE64_CHARS list.
   When the last group is short, "=" pads it to four characters. */
function base64Encode(text) {
    var bytes = textToBytes(text);
    var result = "";
    var i = 0;

    while (i < bytes.length) {
        var b1 = bytes[i];
        var b2 = 0;
        var b3 = 0;
        var has2 = (i + 1 < bytes.length);
        var has3 = (i + 2 < bytes.length);

        if (has2) {
            b2 = bytes[i + 1];
        }
        if (has3) {
            b3 = bytes[i + 2];
        }

        result = result + BASE64_CHARS.charAt(b1 >> 2);
        result = result + BASE64_CHARS.charAt(((b1 & 3) << 4) | (b2 >> 4));
        result = result + (has2 ? BASE64_CHARS.charAt(((b2 & 15) << 2) | (b3 >> 6)) : "=");
        result = result + (has3 ? BASE64_CHARS.charAt(b3 & 63) : "=");

        i = i + 3;
    }

    return result;
}

/* Decoding removes anything that is not a Base64 character, then turns every
   4 characters back into 3 bytes. */
function cleanBase64(text) {
    var clean = "";
    var i = 0;

    while (i < text.length) {
        var letter = text.charAt(i);

        if (BASE64_CHARS.indexOf(letter) !== -1 || letter === "=") {
            clean = clean + letter;
        }

        i = i + 1;
    }

    while (clean.length % 4 !== 0) {
        clean = clean + "=";
    }

    return clean;
}

function base64Decode(text) {
    var clean = cleanBase64(text);
    var bytes = [];
    var i = 0;

    while (i < clean.length) {
        var c1 = clean.charAt(i);
        var c2 = clean.charAt(i + 1);
        var c3 = clean.charAt(i + 2);
        var c4 = clean.charAt(i + 3);

        var n1 = BASE64_CHARS.indexOf(c1);
        var n2 = BASE64_CHARS.indexOf(c2);
        var n3 = (c3 === "=") ? 0 : BASE64_CHARS.indexOf(c3);
        var n4 = (c4 === "=") ? 0 : BASE64_CHARS.indexOf(c4);

        if (n1 < 0 || n2 < 0) {
            i = i + 4;
            continue;
        }

        bytes.push((n1 << 2) | (n2 >> 4));

        if (c3 !== "=") {
            bytes.push(((n2 & 15) << 4) | (n3 >> 2));
        }
        if (c4 !== "=") {
            bytes.push(((n3 & 3) << 6) | n4);
        }

        i = i + 4;
    }

    return bytesToText(new Uint8Array(bytes));
}

/* ---------- 5. The step list ---------- */

/* Every method is explained the same way: one row per piece of the message,
   with what went in, the rule that was applied, and what came out. */

function caesarSteps(text, shift) {
    var steps = [];
    var i = 0;

    while (i < text.length) {
        var letter = text.charAt(i);
        var moved = shiftLetter(letter, shift);
        var rule;

        if (moved === letter) {
            rule = "not a letter, copied as it is";
        } else if (shift > 0) {
            rule = letter + " + " + shift + " steps";
        } else {
            rule = letter + " - " + (-shift) + " steps";
        }

        steps.push({ before: letter, rule: rule, after: moved });
        i = i + 1;
    }

    return steps;
}

function atbashSteps(text) {
    var steps = [];
    var i = 0;

    while (i < text.length) {
        var letter = text.charAt(i);
        var mirrored = atbashLetter(letter);
        var rule = (mirrored === letter) ? "not a letter, copied as it is" : "mirror of " + letter + " in A-Z";

        steps.push({ before: letter, rule: rule, after: mirrored });
        i = i + 1;
    }

    return steps;
}

/* For Base64 a step is a group of three bytes, not a single letter. */
function base64Steps(text) {
    var bytes = textToBytes(text);
    var steps = [];
    var i = 0;

    while (i < bytes.length) {
        var b1 = bytes[i];
        var b2 = (i + 1 < bytes.length) ? bytes[i + 1] : 0;
        var b3 = (i + 2 < bytes.length) ? bytes[i + 2] : 0;
        var has2 = (i + 1 < bytes.length);
        var has3 = (i + 2 < bytes.length);

        var piece = "";
        var hex = "";

        var j = i;
        while (j < i + 3 && j < bytes.length) {
            if (bytes[j] >= 32 && bytes[j] < 127) {
                piece = piece + String.fromCharCode(bytes[j]);
            } else {
                piece = piece + "?";
            }
            hex = hex + toHex(bytes[j]) + " ";
            j = j + 1;
        }

        var out = BASE64_CHARS.charAt(b1 >> 2)
            + BASE64_CHARS.charAt(((b1 & 3) << 4) | (b2 >> 4))
            + (has2 ? BASE64_CHARS.charAt(((b2 & 15) << 2) | (b3 >> 6)) : "=")
            + (has3 ? BASE64_CHARS.charAt(b3 & 63) : "=");

        var rule = "bytes " + hex.trim() + " cut into 6-bit pieces";

        steps.push({ before: piece, rule: rule, after: out });
        i = i + 3;
    }

    return steps;
}

function base64DecodeSteps(text) {
    var clean = cleanBase64(text);
    var steps = [];
    var i = 0;

    while (i < clean.length) {
        var group = clean.substr(i, 4);
        var n1 = BASE64_CHARS.indexOf(group.charAt(0));
        var n2 = BASE64_CHARS.indexOf(group.charAt(1));
        var c3 = group.charAt(2);
        var c4 = group.charAt(3);
        var n3 = (c3 === "=") ? 0 : BASE64_CHARS.indexOf(c3);
        var n4 = (c4 === "=") ? 0 : BASE64_CHARS.indexOf(c4);

        var bytes = [];
        if (n1 >= 0 && n2 >= 0) {
            bytes.push((n1 << 2) | (n2 >> 4));
            if (c3 !== "=") {
                bytes.push(((n2 & 15) << 4) | (n3 >> 2));
            }
            if (c4 !== "=") {
                bytes.push(((n3 & 3) << 6) | n4);
            }
        }

        var piece = "";
        var k = 0;
        while (k < bytes.length) {
            piece = piece + ((bytes[k] >= 32 && bytes[k] < 127) ? String.fromCharCode(bytes[k]) : "?");
            k = k + 1;
        }

        steps.push({ before: group, rule: "4 characters back into 3 bytes", after: piece });
        i = i + 4;
    }

    return steps;
}

/* The rows are written into the table on the lab page. Long messages are cut
   at 80 rows so the page stays quick; the note under the table says so. */
var STEP_LIMIT = 80;

function showSteps(steps, animate) {
    var body = byId("stepRows");
    var note = byId("stepNote");
    var shown = steps.length;
    var html = "";
    var i = 0;

    if (steps.length === 0) {
        body.innerHTML = "<tr><td colspan=\"4\" class=\"step-empty\">Nothing to show yet.</td></tr>";
        note.textContent = "";
        return;
    }

    if (steps.length > STEP_LIMIT) {
        shown = STEP_LIMIT;
    }

    while (i < shown) {
        var step = steps[i];
        var delay = animate ? " style=\"animation-delay: " + (i * 25) + "ms\"" : "";

        html = html
            + "<tr class=\"step-row\"" + delay + ">"
            + "<td class=\"step-number\">" + (i + 1) + "</td>"
            + "<td class=\"step-in\">" + escapeHtml(step.before) + "</td>"
            + "<td class=\"step-rule\">" + escapeHtml(step.rule) + "</td>"
            + "<td class=\"step-out\">" + escapeHtml(step.after) + "</td>"
            + "</tr>";

        i = i + 1;
    }

    body.innerHTML = html;

    if (steps.length > STEP_LIMIT) {
        note.textContent = "Showing the first " + STEP_LIMIT + " steps of " + steps.length + ". The full result is in the box above.";
    } else {
        note.textContent = steps.length + " step" + (steps.length === 1 ? "" : "s") + ".";
    }
}

/* ---------- 6. The buttons on the lab page ---------- */

function chosenMethod() {
    var buttons = document.getElementsByName("method");
    var i = 0;

    while (i < buttons.length) {
        if (buttons[i].checked) {
            return buttons[i].value;
        }
        i = i + 1;
    }

    return "caesar";
}

function chosenShift() {
    var value = Number(byId("shift").value);

    if (isNaN(value)) {
        return 3;
    }
    if (value < 1) {
        return 1;
    }
    if (value > 25) {
        return 25;
    }

    return Math.round(value);
}

function methodName(method) {
    if (method === "atbash") {
        return "Atbash";
    }
    if (method === "base64") {
        return "Base64";
    }
    return "Caesar";
}

function runLab(direction) {
    var text = byId("message").value;
    var method = chosenMethod();
    var shift = chosenShift();
    var animate = byId("animateSteps").checked;
    var output = byId("result");
    var note = byId("resultNote");

    if (text.length === 0) {
        output.textContent = "Type a message first.";
        note.textContent = "";
        showSteps([], false);
        return;
    }

    var result = "";
    var steps = [];

    if (method === "caesar") {
        var realShift = (direction === "decode") ? -shift : shift;
        result = caesar(text, realShift);
        steps = caesarSteps(text, realShift);
    } else if (method === "atbash") {
        result = atbash(text);
        steps = atbashSteps(text);
    } else if (direction === "decode") {
        result = base64Decode(text);
        steps = base64DecodeSteps(text);
    } else {
        result = base64Encode(text);
        steps = base64Steps(text);
    }

    output.textContent = result;

    if (method === "base64") {
        note.textContent = methodName(method) + " " + direction + "d. "
            + "Base64 changes the bytes, not the letters, so the text gets longer by about a third.";
    } else if (method === "atbash") {
        note.textContent = "Atbash " + direction + "d. The mirror runs both ways, so decoding is the same step as encoding.";
    } else {
        note.textContent = methodName(method) + " " + direction + "d with a shift of " + shift + ". Letters only: spaces, numbers and punctuation stay where they are.";
    }

    showSteps(steps, animate);
}

/* Copies the answer into the message box, so the same text can be run back
   through Decode and the round trip can be checked in one click. */
function useResultAsInput() {
    var output = byId("result").textContent;

    if (output.length === 0 || output === "The result will appear here." || output === "Type a message first.") {
        return;
    }

    byId("message").value = output;
    byId("resultNote").textContent = "The result is now in the message box. Press Decode to turn it back into the original.";
}

function clearLab() {
    byId("message").value = "";
    byId("result").textContent = "The result will appear here.";
    byId("resultNote").textContent = "";
    byId("stepRows").innerHTML = "<tr><td colspan=\"4\" class=\"step-empty\">Type a message and press Encode to see every step here.</td></tr>";
    byId("stepNote").textContent = "";
    byId("message").focus();
}

/* The slider and the number box are the same setting, so they follow each other. */
function syncShiftFromSlider() {
    byId("shift").value = byId("shiftRange").value;
    updateShiftLabel();
}

function syncShiftFromNumber() {
    byId("shiftRange").value = chosenShift();
    updateShiftLabel();
}

function updateShiftLabel() {
    byId("shiftValue").textContent = byId("shift").value;
}

/* The shift only matters for Caesar, so the field is hidden for the other two. */
function showShiftField() {
    var field = byId("shiftField");
    var method = chosenMethod();

    if (method === "caesar") {
        field.className = "field-group";
    } else {
        field.className = "field-group is-hidden";
    }
}

/* ---------- 7. The three boxes on the compare page ---------- */

function runCompare(event) {
    if (event) {
        event.preventDefault();
    }

    var text = byId("compareInput").value;
    var note = byId("compareNote");

    if (text.length === 0) {
        byId("compareCaesar").textContent = "-";
        byId("compareAtbash").textContent = "-";
        byId("compareBase64").textContent = "-";
        note.textContent = "Type a message first.";
        return;
    }

    byId("compareCaesar").textContent = caesar(text, 3);
    byId("compareAtbash").textContent = atbash(text);
    byId("compareBase64").textContent = base64Encode(text);
    note.textContent = "Same message, three methods. Caesar uses a shift of 3 here.";
}

/* ---------- 8. Start the page ---------- */

/* Each page has its own parts, so the code checks that a part exists before
   it wires it up. The lab page has the lab, the compare page has the boxes. */
function startPage() {
    if (byId("labForm")) {
        byId("labForm").addEventListener("submit", function (event) {
            event.preventDefault();
            runLab("encode");
        });

        byId("decodeBtn").addEventListener("click", function () {
            runLab("decode");
        });

        byId("swapBtn").addEventListener("click", useResultAsInput);
        byId("clearBtn").addEventListener("click", clearLab);

        byId("shift").addEventListener("input", syncShiftFromNumber);
        byId("shiftRange").addEventListener("input", syncShiftFromSlider);

        var methods = document.getElementsByName("method");
        var i = 0;
        while (i < methods.length) {
            methods[i].addEventListener("change", showShiftField);
            i = i + 1;
        }

        updateShiftLabel();
        showShiftField();
    }

    if (byId("compareForm")) {
        byId("compareForm").addEventListener("submit", runCompare);
        byId("compareClear").addEventListener("click", function () {
            byId("compareInput").value = "";
            byId("compareCaesar").textContent = "-";
            byId("compareAtbash").textContent = "-";
            byId("compareBase64").textContent = "-";
            byId("compareNote").textContent = "";
        });
    }
}

document.addEventListener("DOMContentLoaded", startPage);
