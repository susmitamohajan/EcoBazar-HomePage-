
// banner slider
$(document).ready(function () {
  $('.bannerSlider').slick({
    autoplay: true,
    autoplaySpeed: 2500,
    prevArrow: '#banner .leftArrow',
    nextArrow: '#banner .rightArrow',
    dots: true,
  });

  // Categories Dropdown click toggle
  $('#categoriesToggle').on('click', function (e) {
    if (!$(e.target).closest('.categoryList').length) {
      $(this).toggleClass('show-category');
    }
  });

  $(document).on('click', function (e) {
    if (!$(e.target).closest('#categoriesToggle').length) {
      $('#categoriesToggle').removeClass('show-category');
    }
  });

  // Product Tabs active state
  $('.productTabs a').on('click', function (e) {
    e.preventDefault();
    $('.productTabs a').removeClass('active');
    $(this).addClass('active');
  });

  // Testimonials Slider
  if ($('.testimonialSlider').length) {
    $('.testimonialSlider').slick({
      slidesToShow: 3,
      slidesToScroll: 1,
      autoplay: true,
      autoplaySpeed: 4000,
      arrows: false,
      dots: true,
      responsive: [
        {
          breakpoint: 992,
          settings: {
            slidesToShow: 2,
            slidesToScroll: 1
          }
        },
        {
          breakpoint: 768,
          settings: {
            slidesToShow: 1,
            slidesToScroll: 1
          }
        }
      ]
    });
  }

  // ==========================================
  // Live AJAX Search System (Navbar Auto-Suggest)
  // ==========================================
  const searchDatabase = [
    // Products
    { name: 'Green Apple', category: 'Fresh Fruits', price: '$14.99', oldPrice: '$20.99', type: 'Product', img: './assets/images/products/appleGreen.png', target: '#featuredProducts' },
    { name: 'Fresh Mango', category: 'Fresh Fruits', price: '$14.99', type: 'Product', img: './assets/images/products/mango.png', target: '#products' },
    { name: 'Red Tomato', category: 'Fresh Vegetables', price: '$14.99', type: 'Product', img: './assets/images/products/tomato.png', target: '#products' },
    { name: 'Fresh Cauliflower', category: 'Fresh Vegetables', price: '$14.99', type: 'Product', img: './assets/images/products/cauliflower.png', target: '#products' },
    { name: 'Green Lettuce', category: 'Fresh Vegetables', price: '$9.00', type: 'Product', img: './assets/images/products/lettuce.png', target: '#featuredProducts' },
    { name: 'Green Capsicum', category: 'Fresh Vegetables', price: '$14.99', type: 'Product', img: './assets/images/products/eggplant.png', target: '#products' },
    { name: 'Green Chilli', category: 'Fresh Vegetables', price: '$14.99', type: 'Product', img: './assets/images/products/chilli.png', target: '#products' },
    { name: 'Purple Eggplant', category: 'Fresh Vegetables', price: '$34.00', type: 'Product', img: './assets/images/products/eggplant 2.png', target: '#featuredProducts' },
    { name: 'Fresh Indian Malta', category: 'Fresh Fruits', price: '$20.00', type: 'Product', img: 'https://images.unsplash.com/photo-1611080626919-7cf5a9dbab5b?q=80&w=500&auto=format&fit=crop', target: '#featuredProducts' },
    { name: 'Chinese Cabbage', category: 'Fresh Vegetables', price: '$12.00', type: 'Product', img: 'https://images.unsplash.com/photo-1594282486552-05b4d80fbb9f?q=80&w=500&auto=format&fit=crop', target: '#featuredProducts' },

    // Categories & Menus across the site
    { name: 'Home', category: 'Main Menu', type: 'Menu', icon: 'solar:home-2-linear', target: '#banner' },
    { name: 'Shop All Products', category: 'Store Menu', type: 'Menu', icon: 'solar:shop-2-linear', target: '#products' },
    { name: 'Fresh Fruit', category: 'Category Menu', type: 'Category', icon: 'solar:bag-heart-linear', target: '#products' },
    { name: 'Vegetables', category: 'Category Menu', type: 'Category', icon: 'solar:leaf-linear', target: '#products' },
    { name: 'Meat & Fish', category: 'Category Menu', type: 'Category', icon: 'solar:fish-linear', target: '#products' },
    { name: '100% Fresh Cow Milk', category: 'Dairy Promo', price: 'From $14.99', type: 'Offer', icon: 'solar:cup-linear', target: '#promoBanners' },
    { name: 'Water & Soft Drink', category: 'Drink Sale', type: 'Offer', icon: 'solar:bottle-linear', target: '#promoBanners' },
    { name: 'Quick Breakfast', category: 'Organic Breakfast', type: 'Offer', icon: 'solar:sun-linear', target: '#promoBanners' },
    { name: 'Deal of the Month', category: 'Best Deals Clock', type: 'Offer', icon: 'solar:fire-bold', target: '#dealOfTheMonth' },
    { name: 'Featured Products', category: 'Highlights', type: 'Menu', icon: 'solar:star-bold', target: '#featuredProducts' },
    { name: 'Client Testimonials', category: 'What Clients Say', type: 'Menu', icon: 'bxs:quote-alt-left', target: '#testimonials' },
    { name: 'Organic Farm Video', category: 'Video Feature', type: 'Menu', icon: 'solar:play-bold', target: '#testimonials' },
    { name: 'Latest News & Articles', category: 'Blog Menu', type: 'Menu', icon: 'solar:document-text-linear', target: '#latestNews' },
    { name: 'Newsletter Subscription', category: 'Stay Updated', type: 'Menu', icon: 'solar:letter-linear', target: '#newsletter' },
    { name: 'About Shopery', category: 'Footer Info', type: 'Menu', icon: 'solar:info-circle-linear', target: '#footer' },
    { name: 'Customer Support 24/7', category: 'Support & Help', type: 'Menu', icon: 'solar:phone-calling-linear', target: '#service' },
    { name: 'Instagram Gallery', category: 'Social Photos', type: 'Menu', icon: 'ri:instagram-line', target: '#footer' }
  ];

  const $searchInput = $('#liveSearchInput');
  const $searchResults = $('#liveSearchResults');
  const $searchForm = $('#headerSearchForm');

  function escapeHtml(text) {
    return $('<div>').text(text).html();
  }

  function highlightMatch(text, query) {
    if (!query) return text;
    const regex = new RegExp(`(${query.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')})`, 'gi');
    return text.replace(regex, '<mark class="searchHighlight">$1</mark>');
  }

  function performSearch() {
    const rawVal = $searchInput.val();
    const query = (rawVal || '').trim().toLowerCase();

    if (query.length === 0) {
      $searchResults.removeClass('show').empty();
      return;
    }

    const matches = searchDatabase.filter(item => {
      return item.name.toLowerCase().includes(query) ||
             item.category.toLowerCase().includes(query) ||
             item.type.toLowerCase().includes(query);
    });

    if (matches.length === 0) {
      $searchResults.html(`
        <div class="searchEmpty">
          <iconify-icon icon="solar:sad-circle-linear"></iconify-icon>
          <h6>No matching items found</h6>
          <p>No results for "<strong>${escapeHtml(rawVal)}</strong>". Try searching for <em>Apple, Tomato, Fruit, Vegetables, Milk</em></p>
        </div>
      `).addClass('show');
      return;
    }

    const products = matches.filter(i => i.type === 'Product');
    const menus = matches.filter(i => i.type !== 'Product');

    let html = '';

    if (products.length > 0) {
      html += `<div class="searchGroupTitle"><span>Products</span><span>${products.length} found</span></div>`;
      products.forEach(p => {
        html += `
          <a href="${p.target}" class="searchResultItem" data-target="${p.target}" data-name="${p.name}">
            <div class="searchResultImg">
              <img src="${p.img}" alt="${p.name}">
            </div>
            <div class="searchResultDetails">
              <div class="searchResultName">${highlightMatch(p.name, query)}</div>
              <p class="searchResultCategory">${highlightMatch(p.category, query)}</p>
            </div>
            <div class="searchResultPrice">
              <span>${p.price}</span>
            </div>
          </a>
        `;
      });
    }

    if (menus.length > 0) {
      html += `<div class="searchGroupTitle"><span>Menus &amp; Categories</span><span>${menus.length} found</span></div>`;
      menus.forEach(m => {
        html += `
          <a href="${m.target}" class="searchResultItem" data-target="${m.target}" data-name="${m.name}">
            <div class="searchResultIcon">
              <iconify-icon icon="${m.icon || 'solar:menu-dots-linear'}"></iconify-icon>
            </div>
            <div class="searchResultDetails">
              <div class="searchResultName">${highlightMatch(m.name, query)}</div>
              <p class="searchResultCategory">${highlightMatch(m.category, query)}</p>
            </div>
            <span class="searchResultBadge">${m.type}</span>
          </a>
        `;
      });
    }

    html += `
      <div class="searchFooter">
        <span>Click item to navigate immediately</span>
        <span>${matches.length} total matches</span>
      </div>
    `;

    $searchResults.html(html).addClass('show');
  }

  // Live input typing with 120ms debounce
  let searchTimer = null;
  $searchInput.on('input focus', function () {
    clearTimeout(searchTimer);
    searchTimer = setTimeout(performSearch, 120);
  });

  // Smooth scroll and pulse highlight on result click
  $(document).on('click', '.searchResultItem', function (e) {
    e.preventDefault();
    const target = $(this).data('target');
    const name = $(this).data('name');

    $searchResults.removeClass('show');
    $searchInput.val(name);

    if (target && $(target).length) {
      $('html, body').animate({
        scrollTop: $(target).offset().top - 90
      }, 500);

      // Momentary pulse highlight effect on target element/section
      const $el = $(target);
      $el.css({
        'transition': 'all 0.4s ease',
        'box-shadow': '0 0 0 4px rgba(0, 178, 7, 0.45)'
      });
      setTimeout(() => {
        $el.css('box-shadow', '');
      }, 1800);
    }
  });

  // Form submit: triggers first result
  $searchForm.on('submit', function (e) {
    e.preventDefault();
    const firstResult = $searchResults.find('.searchResultItem').first();
    if (firstResult.length) {
      firstResult.trigger('click');
    } else {
      performSearch();
    }
  });

  // Close dropdown on click outside
  $(document).on('click', function (e) {
    if (!$(e.target).closest('.headerSearch').length) {
      $searchResults.removeClass('show');
    }
  });

  // Close dropdown on Escape key
  $(document).on('keydown', function (e) {
    if (e.key === 'Escape') {
      $searchResults.removeClass('show');
    }
  });
});

// Timmer / Countdown Clock
let days = document.getElementById("days");
let hours = document.getElementById("hours");
let mins = document.getElementById("mins");
let secs = document.getElementById("secs");

if (days && hours && mins && secs) {
  let countDownDate = new Date("August 31, 2027 23:59:59").getTime();

  function updateCountdown() {
    let now = new Date().getTime();
    let distance = countDownDate - now;

    if (distance < 0) {
      days.innerText = "00";
      hours.innerText = "00";
      mins.innerText = "00";
      secs.innerText = "00";
      return;
    }

    let hour = Math.floor((distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    let minute = Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60));
    let second = Math.floor((distance % (1000 * 60)) / 1000);

    days.innerText = "00"; // Days always stays 00 as requested
    hours.innerText = hour < 10 ? "0" + hour : hour;
    mins.innerText = minute < 10 ? "0" + minute : minute;
    secs.innerText = second < 10 ? "0" + second : second;
  }

  updateCountdown();
  let countdown = setInterval(updateCountdown, 1000);
}
