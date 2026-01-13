// ===== Card Slider App ===== 
class CardSlider {
    constructor() {
        // DOM Elements
        this.cardsTrack = document.querySelector('.cards-track');
        this.cards = document.querySelectorAll('.card');
        this.prevBtn = document.querySelector('.prev-btn');
        this.nextBtn = document.querySelector('.next-btn');
        this.dots = document.querySelectorAll('.dot');
        this.playBtn = document.querySelector('.play-btn');
        this.pauseBtn = document.querySelector('.pause-btn');

        // State
        this.currentIndex = 0;
        this.cardWidth = 0;
        this.gapSize = 20;
        this.autoPlayInterval = null;
        this.isAutoPlaying = false;
        this.touchStartX = 0;
        this.touchEndX = 0;

        // Initialize
        this.init();
    }

    init() {
        this.setupEventListeners();
        this.updateCardWidth();
        this.addScrollSnap();
        window.addEventListener('resize', () => this.updateCardWidth());
    }

    setupEventListeners() {
        // Navigation buttons
        this.prevBtn.addEventListener('click', () => this.prev());
        this.nextBtn.addEventListener('click', () => this.next());

        // Dots
        this.dots.forEach((dot, index) => {
            dot.addEventListener('click', () => this.goToSlide(index));
        });

        // Play/Pause buttons
        this.playBtn.addEventListener('click', () => this.startAutoPlay());
        this.pauseBtn.addEventListener('click', () => this.stopAutoPlay());

        // Keyboard navigation
        document.addEventListener('keydown', (e) => this.handleKeyboard(e));

        // Touch support
        this.cardsTrack.addEventListener('touchstart', (e) => this.handleTouchStart(e), false);
        this.cardsTrack.addEventListener('touchend', (e) => this.handleTouchEnd(e), false);

        // Add to cart buttons
        document.querySelectorAll('.btn-add').forEach(btn => {
            btn.addEventListener('click', (e) => this.handleAddToCart(e));
        });

        // Pause auto-play on user interaction
        this.cardsTrack.addEventListener('mouseenter', () => {
            if (this.isAutoPlaying) {
                this.stopAutoPlay();
            }
        });

        this.cardsTrack.addEventListener('mouseleave', () => {
            if (!this.isAutoPlaying) {
                // Resume if it was playing before
            }
        });
    }

    updateCardWidth() {
        // Calculate responsive card width
        const containerWidth = this.cardsTrack.parentElement.offsetWidth;
        const visibleCards = this.getVisibleCards();
        this.cardWidth = (containerWidth - (visibleCards - 1) * this.gapSize) / visibleCards;
    }

    getVisibleCards() {
        if (window.innerWidth <= 480) return 1;
        if (window.innerWidth <= 768) return 2;
        if (window.innerWidth <= 1024) return 3;
        return 4;
    }

    addScrollSnap() {
        this.cardsTrack.style.scrollSnapType = 'x mandatory';
        this.cards.forEach(card => {
            card.style.scrollSnapAlign = 'start';
        });
    }

    updateSliderPosition() {
        const visibleCards = this.getVisibleCards();
        const distance = this.currentIndex * (this.cardWidth + this.gapSize);
        this.cardsTrack.style.transform = `translateX(-${distance}px)`;
        this.updateDots();
    }

    updateDots() {
        this.dots.forEach((dot, index) => {
            dot.classList.toggle('active', index === this.currentIndex);
        });
    }

    next() {
        const maxIndex = this.cards.length - this.getVisibleCards();
        if (this.currentIndex < maxIndex) {
            this.currentIndex++;
        } else {
            this.currentIndex = 0; // Loop back to start
        }
        this.updateSliderPosition();
    }

    prev() {
        if (this.currentIndex > 0) {
            this.currentIndex--;
        } else {
            this.currentIndex = this.cards.length - this.getVisibleCards(); // Loop to end
        }
        this.updateSliderPosition();
    }

    goToSlide(index) {
        this.currentIndex = Math.min(index, this.cards.length - this.getVisibleCards());
        this.updateSliderPosition();
    }

    startAutoPlay() {
        if (this.isAutoPlaying) return;

        this.isAutoPlaying = true;
        this.playBtn.classList.remove('active');
        this.pauseBtn.classList.add('active');

        this.autoPlayInterval = setInterval(() => {
            this.next();
        }, 4000); // Change slide every 4 seconds
    }

    stopAutoPlay() {
        if (!this.isAutoPlaying) return;

        this.isAutoPlaying = false;
        this.playBtn.classList.add('active');
        this.pauseBtn.classList.remove('active');

        if (this.autoPlayInterval) {
            clearInterval(this.autoPlayInterval);
            this.autoPlayInterval = null;
        }
    }

    handleKeyboard(e) {
        if (e.key === 'ArrowLeft') {
            this.prev();
        } else if (e.key === 'ArrowRight') {
            this.next();
        }
    }

    handleTouchStart(e) {
        this.touchStartX = e.changedTouches[0].screenX;
    }

    handleTouchEnd(e) {
        this.touchEndX = e.changedTouches[0].screenX;
        this.handleSwipe();
    }

    handleSwipe() {
        const difference = this.touchStartX - this.touchEndX;
        const threshold = 50; // Minimum distance for swipe

        if (Math.abs(difference) > threshold) {
            if (difference > 0) {
                // Swiped left - next slide
                this.next();
            } else {
                // Swiped right - previous slide
                this.prev();
            }
        }
    }

    handleAddToCart(e) {
        const btn = e.currentTarget;
        const card = btn.closest('.card');
        const title = card.querySelector('.card-title').textContent;

        // Visual feedback
        const originalContent = btn.innerHTML;
        btn.innerHTML = '<i class="fas fa-check"></i> Added!';
        btn.style.background = 'linear-gradient(135deg, #10b981, #34d399)';

        // Create floating notification
        this.showNotification(`"${title}" added to cart!`);

        // Reset button after 1.5 seconds
        setTimeout(() => {
            btn.innerHTML = originalContent;
            btn.style.background = '';
        }, 1500);

        console.log(`Added to cart: ${title}`);
    }

    showNotification(message) {
        const notification = document.createElement('div');
        notification.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            background: linear-gradient(135deg, #10b981, #34d399);
            color: white;
            padding: 16px 24px;
            border-radius: 8px;
            box-shadow: 0 8px 16px rgba(0, 0, 0, 0.3);
            z-index: 1000;
            animation: slideInNotification 0.3s ease;
            font-weight: 600;
        `;
        notification.textContent = message;

        // Add animation
        const style = document.createElement('style');
        if (!document.getElementById('notification-style')) {
            style.id = 'notification-style';
            style.textContent = `
                @keyframes slideInNotification {
                    from {
                        opacity: 0;
                        transform: translateX(100px);
                    }
                    to {
                        opacity: 1;
                        transform: translateX(0);
                    }
                }

                @keyframes slideOutNotification {
                    from {
                        opacity: 1;
                        transform: translateX(0);
                    }
                    to {
                        opacity: 0;
                        transform: translateX(100px);
                    }
                }
            `;
            document.head.appendChild(style);
        }

        document.body.appendChild(notification);

        // Remove after 3 seconds
        setTimeout(() => {
            notification.style.animation = 'slideOutNotification 0.3s ease';
            setTimeout(() => {
                notification.remove();
            }, 300);
        }, 3000);
    }
}

// ===== Initialize when DOM is ready =====
document.addEventListener('DOMContentLoaded', () => {
    const slider = new CardSlider();

    // Optional: Start auto-play by default (commented out)
    // slider.startAutoPlay();

    // Expose slider instance to window for debugging
    window.cardSlider = slider;
});
