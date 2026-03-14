// app.js

document.addEventListener("DOMContentLoaded", () => {
  // DOM 요소
  const roomScene = document.getElementById("room-scene");
  const invitationScene = document.getElementById("invitation-scene");
  const hotspotsContainer = document.getElementById("hotspots-container");
  const mainEnvelope = document.getElementById("main-envelope");
  const envelopeImg = document.getElementById("envelope-img");
  
  const clueCount = document.getElementById("clue-count");
  const clueTotal = document.getElementById("clue-total");
  
  const skipBtn = document.getElementById("skip-btn");
  const resetBtn = document.getElementById("reset-btn");
  const backToRoomBtn = document.getElementById("back-to-room-btn");
  const completionMessage = document.getElementById("completion-message");
  
  // 모달 요소
  const modal = document.getElementById("clue-modal");
  const closeClueBtn = document.getElementById("close-clue-btn");
  const clueTitle = document.getElementById("clue-title");
  const clueText = document.getElementById("clue-text");
  const clueHintText = document.getElementById("clue-hint-text");
  
  // 보드게임 카드 요소
  const cardFlipContainer = document.getElementById("card-flip-container");
  const flipCardBtn = document.getElementById("flip-card-btn");
  const clueBackText = document.getElementById("clue-back-text");

  // 진행 상태 관리
  let progress = {
    computer: false,
    wardrobe: false,
    dartboard: false,
    book: false,
    card: false
  };

  // 초기화 함수
  init();

  function init() {
    loadProgress();
    renderHotspots();
    populateInvitation();
    bindEvents();
    checkCompletion();
    
    // UI 텍스트 설정
    skipBtn.textContent = CONFIG.room.skipButton;
    resetBtn.textContent = CONFIG.room.resetButton;
    completionMessage.textContent = CONFIG.room.completionMessage;
  }

  function loadProgress() {
    const saved = localStorage.getItem('unwedding_progress');
    if (saved) {
      try {
        progress = JSON.parse(saved);
        updateProgressUI();
      } catch (e) {
        console.error("Failed to parse progress", e);
      }
    } else {
      updateProgressUI();
    }
  }

  function updateProgressUI() {
    const completed = Object.values(progress).filter(v => v === true).length;
    const total = Object.keys(progress).length;
    
    if (clueCount) clueCount.textContent = completed;
    if (clueTotal) clueTotal.textContent = total;

    // 봉투 점진적 변화 (0일 때 40% 투명도 ~ 4일 때 80% 투명도)
    if (completed < total) {
      const opacity = 0.4 + (completed * 0.1);
      const brightness = 0.9 + (completed * 0.05);
      mainEnvelope.style.opacity = opacity;
      mainEnvelope.style.filter = `grayscale(${80 - (completed * 20)}%) brightness(${brightness})`;
    } else {
      mainEnvelope.style.opacity = "";
      mainEnvelope.style.filter = "";
    }
  }

  function saveProgress() {
    localStorage.setItem('unwedding_progress', JSON.stringify(progress));
  }

  function renderHotspots() {
    hotspotsContainer.innerHTML = '';
    
    Object.keys(CONFIG.clues).forEach(key => {
      const clue = CONFIG.clues[key];
      const btn = document.createElement("button");
      btn.className = "hotspot";
      if (progress[key]) {
        btn.classList.add("found"); // 이미 찾은 단서는 연출 약하게
      }
      btn.id = clue.id;
      btn.style.left = clue.position.left + "%";
      btn.style.top = clue.position.top + "%";
      
      btn.addEventListener("click", () => openClue(key));
      hotspotsContainer.appendChild(btn);
    });
  }

  function openClue(key) {
    const clue = CONFIG.clues[key];
    
    clueTitle.textContent = clue.title;
    clueText.innerHTML = clue.content;
    clueHintText.textContent = clue.hint;
    
    // 보드게임 카드의 뒷면 퀴즈 처리
    if (key === 'card') {
      clueText.classList.add("hidden");
      cardFlipContainer.classList.remove("hidden");
      const frontText = document.getElementById("clue-card-front-text");
      const backText = document.getElementById("clue-back-text");
      if(frontText) frontText.innerHTML = clue.content;
      if(backText) backText.innerHTML = clue.backContent;
      
      const inner = document.getElementById("flip-card-inner");
      if (inner) inner.classList.remove("flipped");
    } else {
      clueText.classList.remove("hidden");
      cardFlipContainer.classList.add("hidden");
    }

    // 모달 표시
    modal.classList.remove("hidden");
    
    // 진행 상태 업데이트
    if (!progress[key]) {
      progress[key] = true;
      saveProgress();
      updateProgressUI();
      
      const btn = document.getElementById(clue.id);
      if (btn) btn.classList.add("found");
      
      checkCompletion();
    }
  }

  function closeModal() {
    modal.classList.add("hidden");
  }

  function checkCompletion() {
    const isComplete = Object.values(progress).every(v => v === true);
    
    if (isComplete) {
      // 봉투 활성화
      mainEnvelope.classList.remove("disabled");
      mainEnvelope.classList.add("active");
      envelopeImg.src = "assets/images/envelope_glow.svg";
      
      // 완료 메시지 표시
      completionMessage.classList.remove("hidden");
      
      // 버튼 상태 토글: 완료된 상태라면 두 버튼을 모두 명확히 노출
      skipBtn.classList.remove("hidden");
      resetBtn.classList.remove("hidden");
    }
  }

  function showInvitation() {
    // 트랜지션을 위한 간단한 딜레이나 클래스 교체
    roomScene.classList.add("hidden");
    invitationScene.classList.remove("hidden");
    window.scrollTo(0, 0);
  }

  function showRoom() {
    invitationScene.classList.add("hidden");
    roomScene.classList.remove("hidden");
  }

  function resetProgress() {
    if (confirm("탐색을 처음부터 다시 시작하시겠습니까?")) {
      progress = {
        computer: false,
        wardrobe: false,
        dartboard: false,
        book: false,
        card: false
      };
      saveProgress();
      updateProgressUI();
      
      mainEnvelope.classList.remove("active");
      mainEnvelope.classList.add("disabled");
      envelopeImg.src = "assets/images/envelope_idle.svg";
      completionMessage.classList.add("hidden");
      
      skipBtn.classList.remove("hidden");
      resetBtn.classList.add("hidden");
      
      renderHotspots(); // 핫스팟 상태 갱신
    }
  }

  function populateInvitation() {
    const inv = CONFIG.invitation;
    document.getElementById("groom-name").textContent = inv.groom;
    document.getElementById("bride-name").textContent = inv.bride;
    document.getElementById("invitation-date").textContent = inv.date;
    document.getElementById("greeting-text").textContent = inv.greeting;
    document.getElementById("location-name").textContent = inv.location.name;
    document.getElementById("location-address").textContent = inv.location.address;
    
    document.getElementById("groom-phone").href = "tel:" + inv.contacts.groomPhone;
    document.getElementById("bride-phone").href = "tel:" + inv.contacts.bridePhone;
    
    document.getElementById("groom-account").textContent = `신랑: ${inv.accounts.groom}`;
    document.getElementById("bride-account").textContent = `신부: ${inv.accounts.bride}`;
  }

  function bindEvents() {
    closeClueBtn.addEventListener("click", closeModal);
    
    modal.addEventListener("click", (e) => {
      // 모달 바깥 영역(배경) 클릭 시 닫기
      if (e.target === modal) closeModal();
    });

    const flipCardInner = document.getElementById("flip-card-inner");
    const flipCardBackBtn = document.getElementById("flip-card-back-btn");

    flipCardBtn.addEventListener("click", () => {
      if(flipCardInner) flipCardInner.classList.add("flipped");
    });

    if (flipCardBackBtn) {
      flipCardBackBtn.addEventListener("click", () => {
        if(flipCardInner) flipCardInner.classList.remove("flipped");
      });
    }

    mainEnvelope.addEventListener("click", () => {
      if (mainEnvelope.classList.contains("active")) {
        showInvitation();
      }
    });

    skipBtn.addEventListener("click", showInvitation);
    backToRoomBtn.addEventListener("click", showRoom);
    resetBtn.addEventListener("click", resetProgress);
  }
});
