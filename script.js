/**
 * INTERACTIVE RECIPE CARD - JAVASCRIPT BEHAVIOR
 * Handles Collapsible Ingredients, Guided Cooking Mode, Progress Bar,
 * Countdown Timer, Modal Dialogs, and Print Triggers.
 * Built By Saranaeswar
 */

document.addEventListener('DOMContentLoaded', () => {
  // --- DOM Elements ---
  const ingredientsSection = document.getElementById('ingredients-section');
  const toggleIngredientsBtn = document.getElementById('toggle-ingredients-btn');
  const toggleIngredientsText = document.getElementById('toggle-ingredients-text');
  
  const startCookingBtn = document.getElementById('start-cooking-btn');
  const printRecipeBtn = document.getElementById('print-recipe-btn');
  
  const cookingPanel = document.getElementById('cooking-panel');
  const exitCookingBtn = document.getElementById('exit-cooking-btn');
  const cookingProgressBar = document.getElementById('cooking-progress-bar');
  const progressText = document.getElementById('progress-text');
  
  const timerDisplay = document.getElementById('timer-display');
  const timerToggleBtn = document.getElementById('timer-toggle-btn');
  const timerToggleText = document.getElementById('timer-toggle-text');
  const timerPlayIcon = timerToggleBtn.querySelector('.icon-play');
  const timerPauseIcon = timerToggleBtn.querySelector('.icon-pause');
  const timerResetBtn = document.getElementById('timer-reset-btn');
  
  const stepItems = document.querySelectorAll('.step-item');
  const cookingNavigation = document.getElementById('cooking-navigation');
  const prevStepBtn = document.getElementById('prev-step-btn');
  const nextStepBtn = document.getElementById('next-step-btn');
  
  const congratsModal = document.getElementById('congrats-modal');
  const closeModalBtn = document.getElementById('close-modal-btn');

  // --- State Variables ---
  let isCookingMode = false;
  let currentStepIndex = -1; // 0 to totalSteps - 1
  const totalSteps = stepItems.length;
  
  const INITIAL_TIMER_SECONDS = 45 * 60; // 45 minutes
  let timerSecondsRemaining = INITIAL_TIMER_SECONDS;
  let timerIntervalId = null;
  let isTimerRunning = false;

  // --- Init ---
  initEventListeners();

  function initEventListeners() {
    // Ingredients Toggle
    toggleIngredientsBtn.addEventListener('click', () => {
      const isExpanded = ingredientsSection.classList.contains('expanded');
      toggleIngredients(!isExpanded);
    });

    // Start Cooking
    startCookingBtn.addEventListener('click', startGuidedCooking);
    
    // Exit Cooking
    exitCookingBtn.addEventListener('click', exitGuidedCooking);
    
    // Step Navigation
    prevStepBtn.addEventListener('click', navigatePreviousStep);
    nextStepBtn.addEventListener('click', navigateNextStep);

    // Timer Controls
    timerToggleBtn.addEventListener('click', toggleTimer);
    timerResetBtn.addEventListener('click', resetTimer);

    // Print Recipe
    printRecipeBtn.addEventListener('click', () => {
      window.print();
    });

    // Close Modal
    closeModalBtn.addEventListener('click', () => {
      hideModal();
      exitGuidedCooking();
    });
  }

  // --- Toggle Ingredients Section ---
  function toggleIngredients(expand) {
    if (expand) {
      ingredientsSection.classList.add('expanded');
      ingredientsSection.setAttribute('aria-hidden', 'false');
      toggleIngredientsBtn.setAttribute('aria-expanded', 'true');
      toggleIngredientsText.textContent = 'Hide Ingredients';
    } else {
      ingredientsSection.classList.remove('expanded');
      ingredientsSection.setAttribute('aria-hidden', 'true');
      toggleIngredientsBtn.setAttribute('aria-expanded', 'false');
      toggleIngredientsText.textContent = 'Show Ingredients';
    }
  }

  // --- Guided Cooking Mode ---
  function startGuidedCooking() {
    isCookingMode = true;
    currentStepIndex = 0;
    
    // Display Guided Cooking Panel and step navigation controls
    cookingPanel.style.display = 'block';
    cookingNavigation.classList.remove('hidden');
    
    // Auto-expand ingredients list when starting cooking (per questionnaire answer)
    toggleIngredients(true);
    
    // Update step highlighted state and progress bar
    updateCookingFlowState();

    // Start timer automatically (per questionnaire answer)
    startTimer();

    // Smoothly scroll to the cooking panel
    cookingPanel.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  function exitGuidedCooking() {
    isCookingMode = false;
    currentStepIndex = -1;

    // Hide panel & navigation
    cookingPanel.style.display = 'none';
    cookingNavigation.classList.add('hidden');

    // Reset all instruction step classes
    stepItems.forEach(item => {
      item.classList.remove('active-step', 'dimmed-step');
    });

    // Reset progress bar
    cookingProgressBar.style.width = '0%';
    cookingProgressBar.setAttribute('aria-valuenow', '0');
    progressText.textContent = 'Step 0 of 6 (0%)';

    // Stop and Reset timer
    stopTimer();
    timerSecondsRemaining = INITIAL_TIMER_SECONDS;
    updateTimerDisplay();
  }

  function navigateNextStep() {
    if (!isCookingMode) return;

    if (currentStepIndex < totalSteps - 1) {
      currentStepIndex++;
      updateCookingFlowState();
    } else {
      // Completed last step! Trigger completion modal
      showCongratsModal();
    }
  }

  function navigatePreviousStep() {
    if (!isCookingMode) return;

    if (currentStepIndex > 0) {
      currentStepIndex--;
      updateCookingFlowState();
    }
  }

  function updateCookingFlowState() {
    if (currentStepIndex < 0 || currentStepIndex >= totalSteps) return;

    // Highlight current active step and dim other steps
    stepItems.forEach((item, index) => {
      if (index === currentStepIndex) {
        item.classList.add('active-step');
        item.classList.remove('dimmed-step');
        item.setAttribute('aria-current', 'step');
        
        // Scroll step into view smoothly
        item.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      } else {
        item.classList.remove('active-step');
        
        if (index < currentStepIndex) {
          // Dim previous steps for clear visual guidance
          item.classList.add('dimmed-step');
        } else {
          item.classList.remove('dimmed-step');
        }
        item.removeAttribute('aria-current');
      }
    });

    // Update Navigation Buttons States
    prevStepBtn.disabled = (currentStepIndex === 0);
    
    if (currentStepIndex === totalSteps - 1) {
      // Last step: Change next button label to indicate completion
      nextStepBtn.innerHTML = `
        <span>Finish Recipe</span>
        <svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
          <polyline points="20 6 9 17 4 12"></polyline>
        </svg>
      `;
    } else {
      // Normal step
      nextStepBtn.innerHTML = `
        <span>Next Step</span>
        <svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
          <polyline points="9 18 15 12 9 6"></polyline>
        </svg>
      `;
    }

    // Update Progress Bar
    const progressPercent = Math.round((currentStepIndex / (totalSteps - 1)) * 100);
    cookingProgressBar.style.width = `${progressPercent}%`;
    cookingProgressBar.setAttribute('aria-valuenow', progressPercent.toString());
    progressText.textContent = `Step ${currentStepIndex + 1} of ${totalSteps} (${progressPercent}%)`;
  }

  // --- Cooking Timer Logic ---
  function toggleTimer() {
    if (isTimerRunning) {
      pauseTimer();
    } else {
      startTimer();
    }
  }

  function startTimer() {
    if (isTimerRunning) return;
    
    isTimerRunning = true;
    timerToggleText.textContent = 'Pause';
    timerPlayIcon.classList.add('hidden');
    timerPauseIcon.classList.remove('hidden');

    timerIntervalId = setInterval(() => {
      if (timerSecondsRemaining > 0) {
        timerSecondsRemaining--;
        updateTimerDisplay();
      } else {
        // Timer reached 00:00!
        handleTimerEnd();
      }
    }, 1000);
  }

  function pauseTimer() {
    if (!isTimerRunning) return;
    stopTimer();
    timerToggleText.textContent = 'Resume';
    timerPlayIcon.classList.remove('hidden');
    timerPauseIcon.classList.add('hidden');
  }

  function stopTimer() {
    isTimerRunning = false;
    if (timerIntervalId) {
      clearInterval(timerIntervalId);
      timerIntervalId = null;
    }
  }

  function resetTimer() {
    stopTimer();
    timerSecondsRemaining = INITIAL_TIMER_SECONDS;
    updateTimerDisplay();
    
    // Reset controls
    timerToggleText.textContent = 'Start';
    timerPlayIcon.classList.remove('hidden');
    timerPauseIcon.classList.add('hidden');
    timerDisplay.classList.remove('warning');
  }

  function updateTimerDisplay() {
    const minutes = Math.floor(timerSecondsRemaining / 60);
    const seconds = timerSecondsRemaining % 60;
    
    // Format MM:SS
    const formattedMinutes = String(minutes).padStart(2, '0');
    const formattedSeconds = String(seconds).padStart(2, '0');
    
    timerDisplay.textContent = `${formattedMinutes}:${formattedSeconds}`;

    // Under 1 minute warning
    if (timerSecondsRemaining > 0 && timerSecondsRemaining <= 60) {
      timerDisplay.classList.add('warning');
    } else if (timerSecondsRemaining > 60) {
      timerDisplay.classList.remove('warning');
    }
  }

  function handleTimerEnd() {
    stopTimer();
    timerDisplay.textContent = "00:00";
    timerDisplay.classList.add('warning');
    
    // Re-verify the control state
    timerToggleText.textContent = 'Start';
    timerPlayIcon.classList.remove('hidden');
    timerPauseIcon.classList.add('hidden');

    // Visual Alert for timer completion
    let flashCount = 0;
    const flashInterval = setInterval(() => {
      timerDisplay.style.visibility = (timerDisplay.style.visibility === 'hidden') ? 'visible' : 'hidden';
      flashCount++;
      if (flashCount >= 10) {
        clearInterval(flashInterval);
        timerDisplay.style.visibility = 'visible';
      }
    }, 300);
  }

  // --- Celebratory Completion Modal ---
  function showCongratsModal() {
    congratsModal.classList.remove('hidden');
    congratsModal.focus(); // Focus modal for screen reader accessibility
    
    // Trap tab key focus inside modal (accessibility best practice)
    document.addEventListener('keydown', trapModalFocus);
  }

  function hideModal() {
    congratsModal.classList.add('hidden');
    document.removeEventListener('keydown', trapModalFocus);
  }

  function trapModalFocus(e) {
    if (e.key === 'Tab') {
      const focusableElements = congratsModal.querySelectorAll('button');
      const firstElement = focusableElements[0];
      const lastElement = focusableElements[focusableElements.length - 1];

      if (e.shiftKey) { // Shift + Tab
        if (document.activeElement === firstElement) {
          lastElement.focus();
          e.preventDefault();
        }
      } else { // Tab
        if (document.activeElement === lastElement) {
          firstElement.focus();
          e.preventDefault();
        }
      }
    }
  }
});
