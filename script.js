// ------------------------------
// PRODUCT DATA
// ------------------------------
const product = {
  id: 1,
  name: "Valenso Watch",
  price: 75000,
  image: "watch.jpg",
};

// ------------------------------
// CART SYSTEM
// ------------------------------
let cart = JSON.parse(localStorage.getItem("cart")) || [];

// ------------------------------
// QUANTITY CONTROL
// ------------------------------
let qty = 1;

const qtyValue = document.getElementById("qtyValue");
const plusBtn = document.getElementById("plusBtn");
const minusBtn = document.getElementById("minusBtn");

// ------------------------------
// PRICE ELEMENTS
// ------------------------------
const totalPrice = document.getElementById("totalPrice");
const addToCartBtn = document.querySelector(".add-cart-btn");
const cartCount = document.getElementById("cart-count");

// ------------------------------
// UPDATE UI FUNCTION
// ------------------------------
function updateUI() {
  const total = product.price * qty;

  if (qtyValue) {
    qtyValue.textContent = qty;
  }

  if (totalPrice) {
    totalPrice.textContent = `₦${total.toLocaleString()}`;
  }
}

// ------------------------------
// RESET QUANTITY (NEW)
// ------------------------------
function resetQuantity() {
  qty = 1;
  updateUI();
}

// ------------------------------
// QUANTITY EVENTS
// ------------------------------
plusBtn?.addEventListener("click", () => {
  qty++;
  updateUI();
});

minusBtn?.addEventListener("click", () => {
  if (qty > 1) {
    qty--;
    updateUI();
  }
});

// ------------------------------
// ADD TO CART
// ------------------------------
function addToCart() {
  const existing = cart.find((item) => item.id === product.id);

  if (existing) {
    existing.qty += qty;
  } else {
    cart.push({
      ...product,
      qty: qty,
    });
  }

  localStorage.setItem("cart", JSON.stringify(cart));

  updateCartCount();

  // ✅ RESET QUANTITY AFTER ADDING TO CART
  resetQuantity();

  // optional feedback
  if (addToCartBtn) {
    const originalText = "Add to Cart";

    addToCartBtn.textContent = "Added ✓";

    setTimeout(() => {
      addToCartBtn.textContent = originalText;
    }, 1000);
  }
}

// attach add to cart button
addToCartBtn?.addEventListener("click", (e) => {
  e.preventDefault();
  addToCart();
});

// ------------------------------
// CART COUNT UPDATE
// ------------------------------
function updateCartCount() {
  const count = cart.reduce((sum, item) => sum + item.qty, 0);

  if (cartCount) {
    cartCount.textContent = count;
  }
}

// ------------------------------
// INITIAL UI SETUP
// ------------------------------
function initUI() {
  qty = 1;
  updateUI();
  updateCartCount();
}

// ------------------------------
// FAQ ACCORDION
// ------------------------------
function initFaq() {
  const faqItems = document.querySelectorAll(".faq-item");

  faqItems.forEach((item) => {
    const question = item.querySelector(".faq-question");

    question?.addEventListener("click", () => {
      item.classList.toggle("active");

      const icon = item.querySelector(".faq-icon i");

      if (!icon) return;

      icon.classList.toggle("fa-plus");
      icon.classList.toggle("fa-minus");
    });
  });
}

// ------------------------------
// CAROUSEL
// ------------------------------
function initCarousel() {
  const carousel = document.getElementById("reviewsCarousel");
  const prevBtn = document.getElementById("prevBtn");
  const nextBtn = document.getElementById("nextBtn");
  const dotsContainer = document.getElementById("carouselDots");

  if (!carousel || !prevBtn || !nextBtn || !dotsContainer) return;

  let currentIndex = 0;
  let slidesToShow = 3;
  const totalSlides = document.querySelectorAll(".review-card").length;

  function updateSlides() {
    if (window.innerWidth <= 768) slidesToShow = 1;
    else if (window.innerWidth <= 968) slidesToShow = 2;
    else slidesToShow = 3;

    updateCarousel();
    createDots();
  }

  function updateCarousel() {
    const slide = document.querySelector(".review-card");
    const width = slide ? slide.offsetWidth : 0;
    const gap = 30;

    carousel.style.transform = `translateX(${
      -currentIndex * (width + gap)
    }px)`;

    updateDots();
  }

  function createDots() {
    const dots = Math.ceil(totalSlides / slidesToShow);
    dotsContainer.innerHTML = "";

    for (let i = 0; i < dots; i++) {
      const dot = document.createElement("div");
      dot.classList.add("carousel-dot");

      dot.addEventListener("click", () => {
        currentIndex = i * slidesToShow;
        updateCarousel();
      });

      dotsContainer.appendChild(dot);
    }

    updateDots();
  }

  function updateDots() {
    const dots = document.querySelectorAll(".carousel-dot");
    const active = Math.floor(currentIndex / slidesToShow);

    dots.forEach((dot, i) => {
      dot.classList.toggle("active", i === active);
    });
  }

  nextBtn.addEventListener("click", () => {
    if (currentIndex + slidesToShow < totalSlides) {
      currentIndex += slidesToShow;
    }
    updateCarousel();
  });

  prevBtn.addEventListener("click", () => {
    if (currentIndex - slidesToShow >= 0) {
      currentIndex -= slidesToShow;
    }
    updateCarousel();
  });

  window.addEventListener("resize", updateSlides);

  updateSlides();
}

// ------------------------------
// INIT EVERYTHING
// ------------------------------
document.addEventListener("DOMContentLoaded", () => {
  initUI();
  initFaq();
  initCarousel();
});