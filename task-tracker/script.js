// ==============================
// DOM REFERENCES (UI ELEMENTS)
// ==============================

// Finds the button by its ID so we can attach a click event
const taskAddButton = document.getElementById("taskAddBtn");

// Finds the input row wrapper (used to insert error messages below it)
const taskInputRow = document.querySelector(".task-input-row");

// Finds the text input where the user types a task
const taskInputField = document.querySelector(".task-input-field");

// Finds the container where tasks will be added
const taskListRoot = document.querySelector(".task-list-root");

// Finds all filter buttons (All, Done, Todo)
const taskFilterButtons = document.querySelectorAll(".task-filter-btn");

// Finds first bulk delete button = Delete Done Tasks
const bulkDeleteDoneButton = document.querySelectorAll(".task-bulk-delete-btn")[0];

// Finds second bulk delete button = Delete All Tasks
const bulkDeleteAllButton = document.querySelectorAll(".task-bulk-delete-btn")[1];


// ==============================
// RIPPLE EFFECT FOR BUTTONS
// ==============================

// This function attaches a ripple animation to any button you pass in
function attachRippleEffect(button) {

  // Runs whenever the button is clicked
  button.addEventListener("click", function (e) {

    // Creates a new <span> element for the ripple circle
    const ripple = document.createElement("span");

    // Adds class so CSS animation can apply
    ripple.classList.add("ripple-circle");

    // Gets button position and size on screen
    const rect = button.getBoundingClientRect();

    // Sets ripple X position based on click location inside the button
    ripple.style.left = `${e.clientX - rect.left}px`;

    // Sets ripple Y position based on click location inside the button
    ripple.style.top = `${e.clientY - rect.top}px`;

    // Adds ripple inside button so it becomes visible
    button.appendChild(ripple);

    // Removes ripple after animation finishes (600ms)
    setTimeout(() => ripple.remove(), 600);
  });
}

// Applies ripple effect to every element that has class "btn-ripple"
document.querySelectorAll(".btn-ripple").forEach(attachRippleEffect);


// ==============================
// ERROR MESSAGE HELPERS
// ==============================

// Shows validation error message under input field
function renderInlineError(message) {

  // Finds existing error if any
  const oldError = document.querySelector(".task-input-error");

  // Removes old error to prevent duplicates
  if (oldError) oldError.remove();

  // Builds HTML error paragraph
  const errorMarkup = `<p class="task-input-error">${message}</p>`;

  // Inserts error after input row
  taskInputRow.insertAdjacentHTML("afterend", errorMarkup);
}

// Removes error message if it exists
function clearInlineError() {

  // Finds existing error
  const oldError = document.querySelector(".task-input-error");

  // Removes it
  if (oldError) oldError.remove();
}


// ==============================
// EMPTY STATE UI (NO TASKS)
// ==============================

// Adds "No tasks." message if task list is empty
function syncEmptyStateMessage() {

  // Checks if at least one task exists
  const hasTasks = !!taskListRoot.querySelector(".task-item");

  // Finds empty state message if it already exists
  const emptyStateEl = taskListRoot.querySelector(".task-empty-state");

  // If there are no tasks and message doesn't exist, add it
  if (!hasTasks && !emptyStateEl) {
    taskListRoot.insertAdjacentHTML("beforeend", `<p class="task-empty-state">No tasks.</p>`);
  }

  // If there are tasks and message exists, remove it
  else if (hasTasks && emptyStateEl) {
    emptyStateEl.remove();
  }
}


// ==============================
// VALIDATION (TASK TITLE RULES)
// ==============================

// Returns an error message if invalid, otherwise returns empty string ""
function getTaskTitleValidationError(text) {

  if (text === "") return "Task cannot be empty"; // Disallow empty tasks
  if (text.length < 5) return "Task must be at least 5 characters long"; // Enforce minimum length
  if (!isNaN(text.charAt(0))) return "Task cannot start with a number"; // Prevent starting with digit
  return ""; // Valid task
}


// ==============================
// MODAL OVERLAY HELPERS
// ==============================

// Creates overlay (dark background behind modals)
function createModalOverlay() {

  const overlay = document.createElement("div"); // Creates a div
  overlay.className = "dialog-overlay"; // Gives overlay class for CSS styling
  document.body.appendChild(overlay); // Adds overlay to page
  return overlay; // Returns overlay reference
}

// Removes overlay (and modal inside it)
function removeModalOverlay(overlay) {
  overlay.remove(); // Removes overlay DOM element
}


// ==============================
// CONFIRMATION MODAL
// ==============================

// Creates modal that asks user to confirm (returns true/false)
function openConfirmDialog(title, message, confirmText = "Confirm", cancelText = "Cancel") {

  // Returns Promise so we can "await" user response
  return new Promise((resolve) => {

    const overlay = createModalOverlay(); // Create overlay

    const modal = document.createElement("div"); // Create modal container
    modal.className = "dialog-card dialog-pop"; // Apply styling + animation

    // Insert modal HTML
    modal.innerHTML = `
      <h3 class="dialog-title">${title}</h3>
      <p class="dialog-message">${message}</p>
      <div class="dialog-actions">
        <button class="dialog-btn dialog-btn-primary btn-ripple">${confirmText}</button>
        <button class="dialog-btn dialog-btn-danger btn-ripple">${cancelText}</button>
      </div>
    `;

    overlay.appendChild(modal); // Add modal to overlay
    modal.querySelectorAll(".btn-ripple").forEach(attachRippleEffect); // Apply ripple inside modal buttons

    const [okBtn, cancelBtn] = modal.querySelectorAll("button"); // Select the 2 buttons

    // Helper closes modal + resolves promise
    function cleanup(result) {
      removeModalOverlay(overlay); // Remove overlay and modal
      resolve(result); // Resolve Promise with user's choice
    }

    okBtn.addEventListener("click", () => cleanup(true)); // Confirm returns true
    cancelBtn.addEventListener("click", () => cleanup(false)); // Cancel returns false

    // If user clicks outside the modal, cancel
    overlay.addEventListener("click", (e) => {
      if (e.target === overlay) cleanup(false);
    });
  });
}


// ==============================
// PROMPT MODAL (EDIT TASK TEXT)
// ==============================

// Opens modal with input field, returns updated text or null if cancelled
function openPromptDialog(title, value = "", saveText = "Save", cancelText = "Cancel") {

  return new Promise((resolve) => {

    const overlay = createModalOverlay(); // Create overlay

    const modal = document.createElement("div"); // Create modal
    modal.className = "dialog-card dialog-pop"; // Apply styling + animation

    // Insert prompt modal HTML
    modal.innerHTML = `
      <h3 class="dialog-title">${title}</h3>
      <input class="dialog-input" type="text" value="${value.replace(/"/g, "&quot;")}">
      <p class="dialog-error"></p>
      <div class="dialog-actions">
        <button class="dialog-btn dialog-btn-primary btn-ripple">${saveText}</button>
        <button class="dialog-btn dialog-btn-danger btn-ripple">${cancelText}</button>
      </div>
    `;

    overlay.appendChild(modal); // Add modal to overlay
    modal.querySelectorAll(".btn-ripple").forEach(attachRippleEffect); // Ripple inside modal buttons

    const input = modal.querySelector(".dialog-input"); // Input field
    const errorEl = modal.querySelector(".dialog-error"); // Error label
    const [saveBtn, cancelBtn] = modal.querySelectorAll("button"); // Buttons

    input.focus(); // Automatically focus so user can type
    input.select(); // Highlight existing text so user can overwrite quickly

    // Helper shows error message inside modal
    function setDialogError(msg) {
      errorEl.textContent = msg || "";
    }

    // Helper closes modal and resolves result
    function cleanup(result) {
      removeModalOverlay(overlay);
      resolve(result);
    }

    // Validates and saves task rename
    function trySave() {
      const nextValue = input.value.trim(); // Gets input value without spaces
      const err = getTaskTitleValidationError(nextValue); // Validate

      if (err) { // If invalid
        setDialogError(err); // Show modal error
        return;
      }

      cleanup(nextValue); // Close and return new value
    }

    saveBtn.addEventListener("click", trySave); // Save button saves
    cancelBtn.addEventListener("click", () => cleanup(null)); // Cancel button returns null

    // Clicking outside modal cancels
    overlay.addEventListener("click", (e) => {
      if (e.target === overlay) cleanup(null);
    });

    // Clears modal error whenever user types
    input.addEventListener("input", () => setDialogError(""));

    // Keyboard support
    input.addEventListener("keydown", (e) => {
      if (e.key === "Enter") trySave(); // Enter saves
      if (e.key === "Escape") cleanup(null); // Escape cancels
    });
  });
}


// ==============================
// TASK CREATION (ADDS NEW TASK)
// ==============================

// Creates task HTML and appends into task list
function appendTaskItem(taskText) {

  const taskMarkup = `
    <div class="task-item task-fade-in">
      <p class="task-item-text">${taskText}</p>
      <div class="task-item-actions">
        <input class="task-item-checkbox" type="checkbox">
        <i class='bx bxs-pencil task-item-edit'></i>
        <i class='bx bxs-trash-alt task-item-delete'></i>
      </div>
    </div>
  `;

  taskListRoot.insertAdjacentHTML("beforeend", taskMarkup); // Add into list
}


// ==============================
// ADD NEW TASK EVENTS
// ==============================

// When user clicks the Add button
taskAddButton.addEventListener("click", () => {

  const newTaskTitle = taskInputField.value.trim(); // Get input text
  const err = getTaskTitleValidationError(newTaskTitle); // Validate input

  if (err) { // If validation failed
    renderInlineError(err); // Show error message
    return; // Stop function
  }

  appendTaskItem(newTaskTitle); // Add task to list
  taskInputField.value = ""; // Clear input
  clearInlineError(); // Remove error
  syncEmptyStateMessage(); // Update empty message
});

// When user presses Enter inside input field
taskInputField.addEventListener("keydown", (e) => {
  if (e.key === "Enter") taskAddButton.click(); // Trigger button click
});

// When user types, clear error immediately
taskInputField.addEventListener("input", clearInlineError);


// ==============================
// TASK LIST CLICK EVENTS (DELEGATION)
// ==============================

// One click listener for entire task list (handles checkbox/edit/delete)
taskListRoot.addEventListener("click", async (e) => {

  // If checkbox clicked
  if (e.target.classList.contains("task-item-checkbox")) {

    const item = e.target.closest(".task-item"); // Get task container

    if (e.target.checked) { // If marked done
      item.dataset.done = "1"; // Set done attribute
      item.classList.add("is-done"); // Apply done style
    } else { // If unmarked
      delete item.dataset.done; // Remove attribute
      item.classList.remove("is-done"); // Remove style
    }

    return; // Stop further code
  }

  // If edit icon clicked
  if (e.target.classList.contains("task-item-edit")) {

    const item = e.target.closest(".task-item"); // Get task container
    const textEl = item.querySelector(".task-item-text"); // Task text
    const current = textEl.textContent.trim(); // Current text

    const next = await openPromptDialog("Rename Task", current, "Save", "Cancel"); // Ask new name

    if (next === null) return; // Cancelled

    textEl.textContent = next.trim(); // Update task text
    return;
  }

  // If delete icon clicked
  if (e.target.classList.contains("task-item-delete")) {

    const item = e.target.closest(".task-item"); // Task element

    const ok = await openConfirmDialog("Delete Task", "Are you sure you want to delete this task?"); // Ask confirmation
    if (!ok) return; // Cancelled

    item.classList.add("task-fade-out"); // Animate delete
    setTimeout(() => { // Wait until animation ends
      item.remove(); // Remove task from DOM
      syncEmptyStateMessage(); // Update empty state message
    }, 350);

    return;
  }
});


// ==============================
// FILTER BUTTON EVENTS
// ==============================

// Loops through each filter button and attaches click
taskFilterButtons.forEach((btn) => {

  btn.addEventListener("click", () => {

    taskFilterButtons.forEach((b) => b.classList.remove("is-active")); // Remove active from all
    btn.classList.add("is-active"); // Add active to clicked button

    const mode = btn.textContent.trim().toLowerCase(); // Read filter mode
    const items = taskListRoot.querySelectorAll(".task-item"); // Get all tasks

    items.forEach((it) => {

      const isDone = it.dataset.done === "1"; // Detect done status

      if (mode === "all") it.style.display = ""; // Show all
      else if (mode === "done") it.style.display = isDone ? "" : "none"; // Show only done
      else it.style.display = isDone ? "none" : ""; // Show only todo
    });
  });
});


// ==============================
// BULK DELETE DONE
// ==============================

bulkDeleteDoneButton.addEventListener("click", async () => {

  const doneItems = taskListRoot.querySelectorAll('.task-item[data-done="1"]'); // Find done tasks

  if (!doneItems.length) { // If none
    await openConfirmDialog("Info", "There are no completed tasks.", "OK", "Close"); // Show info
    return;
  }

  const ok = await openConfirmDialog("Delete Done Tasks", "Delete all completed tasks?"); // Confirm
  if (!ok) return;

  doneItems.forEach((el) => { // Loop through done tasks
    el.classList.add("task-fade-out"); // Animate out
    setTimeout(() => el.remove(), 350); // Remove after animation
  });

  setTimeout(syncEmptyStateMessage, 400); // Update empty state after deletion
});


// ==============================
// BULK DELETE ALL
// ==============================

bulkDeleteAllButton.addEventListener("click", async () => {

  const allItems = taskListRoot.querySelectorAll(".task-item"); // Get all tasks

  if (!allItems.length) { // If none
    await openConfirmDialog("Info", "No tasks to delete.", "OK", "Close"); // Show info
    return;
  }

  const ok = await openConfirmDialog("Delete All Tasks", "Delete ALL tasks?"); // Confirm
  if (!ok) return;

  allItems.forEach((el) => { // Loop through tasks
    el.classList.add("task-fade-out"); // Animate out
    setTimeout(() => el.remove(), 350); // Remove after animation
  });

  setTimeout(syncEmptyStateMessage, 400); // Update empty state after deletion
});


// ==============================
// INITIAL RENDER
// ==============================

syncEmptyStateMessage(); // Ensure empty message shows on first load
