const gameSection = document.getElementById("game");
let isPointerOverGame = false;

if (gameSection) {
    gameSection.addEventListener("pointerenter", function () {
        isPointerOverGame = true;
    });

    gameSection.addEventListener("pointerleave", function () {
        isPointerOverGame = false;
    });
}

window.addEventListener("keydown", function (event) {
    if (!isPointerOverGame) return;

    if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", " "].includes(event.key)) {
        event.preventDefault();
    }
}, { passive: false });

document.addEventListener("DOMContentLoaded", function () {
    const track = document.getElementById("gameCarouselTrack");
    const prevBtn = document.getElementById("prevGameBtn");
    const nextBtn = document.getElementById("nextGameBtn");
    const indicator = document.getElementById("gameSlideIndicator");

    if (!track || !prevBtn || !nextBtn) return;

    const slides = track.querySelectorAll(".carousel-slide");
    let currentIndex = 0;

    function updateCarousel() {
        track.style.transform = `translateX(-${currentIndex * 100}%)`;
        if (indicator) {
            indicator.textContent = `Game ${currentIndex + 1} / ${slides.length}`;
        }
        if (typeof AOS !== "undefined") {
            AOS.refresh();
        }
    }

    prevBtn.addEventListener("click", function () {
        currentIndex = (currentIndex - 1 + slides.length) % slides.length;
        updateCarousel();
    });

    nextBtn.addEventListener("click", function () {
        currentIndex = (currentIndex + 1) % slides.length;
        updateCarousel();
    });

    updateCarousel();
});